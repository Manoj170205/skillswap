import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import rateLimit from 'express-rate-limit'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { createServer } from 'node:http'
import { Server } from 'socket.io'

const app = express()
const httpServer = createServer(app)
const io = new Server(httpServer, { cors: { origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' } })
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))
app.use(express.json({ limit: '1mb' }))
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false }))

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, index: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  skillsTeach: [{ type: String, index: true }],
  skillsLearn: [{ type: String, index: true }],
  location: String,
  bio: String,
  avatar: String,
  xp: { type: Number, default: 0 }
}, { timestamps: true })
const RequestSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  teachingSkill: { type: String, required: true },
  learningSkill: { type: String, required: true },
  message: String,
  schedule: Date,
  status: { type: String, enum: ['pending', 'accepted', 'rejected', 'cancelled'], default: 'pending', index: true }
}, { timestamps: true })
const MessageSchema = new mongoose.Schema({ sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, text: { type: String, required: true }, conversation: { type: mongoose.Schema.Types.ObjectId, index: true } }, { timestamps: true })
const SessionSchema = new mongoose.Schema({ users: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], skill: String, date: Date, meetingLink: String, status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' } }, { timestamps: true })
const ReviewSchema = new mongoose.Schema({ from: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, to: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, rating: { type: Number, min: 1, max: 5 }, review: String, session: { type: mongoose.Schema.Types.ObjectId, ref: 'LearningSession' } }, { timestamps: true })
const ContactSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, match: /^\S+@\S+\.\S+$/ },
  subject: { type: String, required: true, trim: true, minlength: 2, maxlength: 150 },
  message: { type: String, required: true, trim: true, minlength: 10, maxlength: 3000 }
}, { timestamps: true })

const User = mongoose.model('User', UserSchema)
const ExchangeRequest = mongoose.model('ExchangeRequest', RequestSchema)
const Message = mongoose.model('Message', MessageSchema)
const LearningSession = mongoose.model('LearningSession', SessionSchema)
const Review = mongoose.model('Review', ReviewSchema)
const ContactSubmission = mongoose.model('ContactSubmission', ContactSchema)

const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'development-secret')
    next()
  } catch { res.status(401).json({ error: 'Authentication required' }) }
}

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body
    if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(email || '') || password?.length < 8) return res.status(400).json({ error: 'Valid name, email, and 8-character password required' })
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ error: 'Email already registered' })
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) })
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'development-secret', { expiresIn: '7d' })
    res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } })
  } catch (error) { res.status(500).json({ error: 'Registration failed' }) }
})

app.post('/api/auth/login', async (req, res) => {
  const user = await User.findOne({ email: req.body.email?.toLowerCase() }).select('+password')
  if (!user || !(await bcrypt.compare(req.body.password || '', user.password))) return res.status(401).json({ error: 'Invalid email or password' })
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'development-secret', { expiresIn: '7d' })
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } })
})

app.get('/api/users', auth, async (req, res) => {
  const { q, skill } = req.query
  const query = q ? { $or: [{ name: new RegExp(q, 'i') }, { skillsTeach: new RegExp(q, 'i') }] } : {}
  if (skill) query.skillsTeach = new RegExp(skill, 'i')
  res.json(await User.find(query).select('-password').limit(50))
})

app.patch('/api/users/profile', auth, async (req, res) => {
  const allowed = (({ name, location, bio, skillsTeach, skillsLearn, avatar }) => ({ name, location, bio, skillsTeach, skillsLearn, avatar }))(req.body)
  res.json(await User.findByIdAndUpdate(req.user.id, allowed, { new: true, runValidators: true }).select('-password'))
})

app.post('/api/requests', auth, async (req, res) => {
  const request = await ExchangeRequest.create({ ...req.body, sender: req.user.id })
  res.status(201).json(request)
})
app.get('/api/requests', auth, async (req, res) => res.json(await ExchangeRequest.find({ $or: [{ sender: req.user.id }, { receiver: req.user.id }] }).populate('sender receiver', 'name email avatar')))
app.patch('/api/requests/:id/:action', auth, async (req, res) => {
  if (!['accept', 'reject', 'cancel'].includes(req.params.action)) return res.status(400).json({ error: 'Invalid action' })
  const status = req.params.action === 'accept' ? 'accepted' : req.params.action === 'reject' ? 'rejected' : 'cancelled'
  const request = await ExchangeRequest.findByIdAndUpdate(req.params.id, { status }, { new: true })
  if (!request) return res.status(404).json({ error: 'Request not found' })
  res.json(request)
})

app.post('/api/sessions', auth, async (req, res) => res.status(201).json(await LearningSession.create(req.body)))
app.get('/api/sessions', auth, async (req, res) => res.json(await LearningSession.find({ users: req.user.id }).populate('users', 'name avatar')))
app.post('/api/reviews', auth, async (req, res) => res.status(201).json(await Review.create({ ...req.body, from: req.user.id })))

app.post('/api/contact', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }), async (req, res) => {
  const { name, email, subject, message } = req.body || {}
  if (typeof name !== 'string' || name.trim().length < 2 || name.length > 100) return res.status(400).json({ error: 'Enter a valid full name.' })
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email.trim()) || email.length > 254) return res.status(400).json({ error: 'Enter a valid email address.' })
  if (typeof subject !== 'string' || subject.trim().length < 2 || subject.length > 150) return res.status(400).json({ error: 'Enter a subject.' })
  if (typeof message !== 'string' || message.trim().length < 10 || message.length > 3000) return res.status(400).json({ error: 'Message must be at least 10 characters.' })
  try {
    const submission = await ContactSubmission.create({ name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim() })
    res.status(201).json({ success: true, id: submission.id })
  } catch (error) {
    res.status(400).json({ error: 'Could not submit your message.' })
  }
})

io.use((socket, next) => {
  try { socket.user = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET || 'development-secret'); next() } catch { next(new Error('Authentication required')) }
})
io.on('connection', socket => {
  socket.join(socket.user.id)
  socket.on('message', async payload => {
    if (!payload.receiver || !payload.text) return
    const message = await Message.create({ sender: socket.user.id, receiver: payload.receiver, text: payload.text, conversation: payload.conversation })
    io.to(payload.receiver).emit('message', message)
  })
  socket.on('typing', payload => io.to(payload.receiver).emit('typing', { sender: socket.user.id }))
})

app.use((error, req, res, next) => res.status(500).json({ error: error.message || 'Server error' }))

const port = process.env.PORT || 5000
async function start() {
  let mongoUri = process.env.MONGODB_URI
  let memoryServer
  if (!mongoUri) {
    try {
      memoryServer = await MongoMemoryServer.create()
      mongoUri = memoryServer.getUri()
      console.log('Using an in-memory MongoDB development database')
    } catch (error) {
      console.error('Could not start MongoDB:', error.message)
      process.exit(1)
    }
  }

  mongoose.connect(mongoUri)
    .then(() => httpServer.listen(port, () => console.log(`SkillSwap API running on http://localhost:${port}`)))
    .catch(error => { console.error('MongoDB connection failed:', error.message); process.exit(1) })

  const stop = async () => {
    await mongoose.disconnect()
    if (memoryServer) await memoryServer.stop()
    process.exit(0)
  }
  process.on('SIGINT', stop)
  process.on('SIGTERM', stop)
}
start()
