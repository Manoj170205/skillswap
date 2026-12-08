import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight, BadgeCheck, Bell, BriefcaseBusiness, CalendarDays, Check, ChevronDown,
  Code2, Compass, Crown, Globe2, Heart, Menu, MessageCircle, Moon, Palette,
  Search, Send, Star, Sun, Trophy, UserRound, Users, Video, X, Zap, Sparkles,
  Briefcase, Mail, FileText, BookOpen, ArrowLeft, Eye, EyeOff
} from 'lucide-react'
import './App.css'

const skills = [
  { name: 'Python', icon: '🐍', color: '#edf2ff', members: '1.8k' },
  { name: 'UI/UX Design', icon: '◉', color: '#fff1ea', members: '1.3k' },
  { name: 'Web Development', icon: '</>', color: '#edfaff', members: '2.4k' },
  { name: 'Digital Marketing', icon: '↗', color: '#effbf4', members: '980' },
  { name: 'Photography', icon: '◎', color: '#f7efff', members: '760' },
  { name: 'Spanish', icon: '¡!', color: '#fff4df', members: '640' },
]

const members = [
  { name: 'Maya Chen', skill: 'UI/UX Designer', want: 'Python', img: 'https://i.pravatar.cc/160?img=47', match: 96, rate: '4.9', location: 'San Francisco' },
  { name: 'Noah Williams', skill: 'Python Developer', want: 'Public Speaking', img: 'https://i.pravatar.cc/160?img=12', match: 92, rate: '5.0', location: 'Austin' },
  { name: 'Sofia Rodriguez', skill: 'Spanish Tutor', want: 'Photography', img: 'https://i.pravatar.cc/160?img=32', match: 89, rate: '4.8', location: 'Madrid' },
]

function Logo({ navigate }) {
  const goHome = () => navigate ? navigate('home') : window.location.hash = '/home'
  return <button className="logo" onClick={goHome}><span className="logo-mark"><ArrowRight size={18} /></span><span>Skill<span>Swap</span></span></button>
}

function Avatar({ src, size = 44, online = false }) {
  return <span className="avatar" style={{ width: size, height: size }}><img src={src} alt="" />{online && <i />}</span>
}

const AuthContext = createContext(null)

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = async () => {
    try {
      const response = await fetch('/api/auth/me', { credentials: 'include' })
      if (!response.ok) throw new Error('Session unavailable')
      const data = await response.json()
      setUser(data.user)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refreshUser() }, [])

  const login = async form => {
    const response = await fetch('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(form)
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.error || 'Login failed')
    setUser(data.user)
    return data.user
  }

  const register = async form => {
    const response = await fetch('/api/auth/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(form)
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.error || 'Registration failed')
    setUser(data.user)
    return data.user
  }

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {})
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>{children}</AuthContext.Provider>
}

function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

export default function App() {
  return <AuthProvider><SkillSwapApp /></AuthProvider>
}

function SkillSwapApp() {
  const getRoute = () => window.location.hash.replace('#/', '').replace('#', '') || 'home'
  const { user, loading: authLoading, login, register, logout } = useAuth()
  const [dark, setDark] = useState(false)
  const [menu, setMenu] = useState(false)
  const [auth, setAuth] = useState(null)
  const [activeView, setActiveView] = useState(getRoute)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All skills')
  const [sent, setSent] = useState([])
  const [toast, setToast] = useState('')

  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t) } }, [toast])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return members.filter(m => (!q || `${m.name} ${m.skill} ${m.want}`.toLowerCase().includes(q)) && (category === 'All skills' || m.skill.includes(category)))
  }, [search, category])

  const scrollTo = id => { setActiveView('home'); setMenu(false); setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 20) }

  const sendRequest = name => {
    setSent(s => s.includes(name) ? s : [...s, name]); setToast(`Exchange request sent to ${name}`)
  }

  const nav = [['Home', 'home'], ['Explore Skills', 'explore'], ['How it works', 'how'], ['About', 'about']]

  useEffect(() => {
    const protectedRoutes = new Set(['dashboard', 'profile', 'skills', 'requests', 'messages', 'settings'])
    const syncRoute = () => {
      const route = getRoute()
      if (!authLoading && !user && protectedRoutes.has(route)) {
        setAuth('login')
        setActiveView('home')
        window.location.hash = '/home'
        setToast('Please log in to access that page.')
        return
      }
      setActiveView(route)
    }
    window.addEventListener('hashchange', syncRoute)
    syncRoute()
    return () => window.removeEventListener('hashchange', syncRoute)
  }, [authLoading, user])

  const navigate = route => {
    setMenu(false)
    window.location.hash = `/${route}`
  }

  return (
    <div className="app">
      <header className="nav-wrap">
        <nav className="nav container">
          <Logo />
          <div className={`nav-links ${menu ? 'open' : ''}`}>
            {nav.map(([label, route]) => <button key={label} onClick={() => navigate(route)} className={activeView === route ? 'active' : ''}>{label}</button>)}
          </div>
          <div className="nav-actions">
            <button className="icon-btn" aria-label="Toggle theme" onClick={() => setDark(v => !v)}>{dark ? <Sun size={18}/> : <Moon size={18}/>}</button>
            {authLoading ? (
              <span className="auth-loading" aria-label="Loading authentication"><i/><i/><i/></span>
            ) : user ? (
              <div className="user-menu">
                <button className="user-menu-trigger" onClick={() => setMenu(v => !v)} aria-label="Open account menu">
                  <Avatar src={user.avatar || `https://i.pravatar.cc/160?u=${encodeURIComponent(user.username || user.email)}`} size={36} online />
                  <span>Welcome, {user.name?.split(' ')[0] || user.username}!</span>
                  <ChevronDown size={15}/>
                </button>
                {menu && <div className="user-dropdown">
                  <button onClick={() => navigate('dashboard')}>My Dashboard</button>
                  <button onClick={() => navigate('profile')}>My Profile</button>
                  <button onClick={() => navigate('skills')}>My Skills</button>
                  <button onClick={() => navigate('requests')}>Exchange Requests</button>
                  <button onClick={() => navigate('messages')}>Messages</button>
                  <button onClick={() => navigate('settings')}>Settings</button>
                  <button className="logout-link" onClick={async () => { await logout(); navigate('home'); setToast('Signed out successfully.') }}>Logout</button>
                </div>}
              </div>
            ) : (
              <>
                <button className="login" onClick={() => setAuth('login')}>Log in</button>
                <button className="btn btn-primary nav-signup" onClick={() => setAuth('signup')}>Sign up <ArrowRight size={16}/></button>
              </>
            )}
            <button className="icon-btn mobile-menu" aria-label="Menu" onClick={() => setMenu(v => !v)}>{menu ? <X/> : <Menu/>}</button>
          </div>
        </nav>
      </header>

      {activeView === 'home' ? <>
        <main id="top">
          <section className="hero-section">
            <div className="hero-glow one"/><div className="hero-glow two"/>
            <div className="container hero-grid">
              <motion.div className="hero-copy" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
                <div className="eyebrow"><Sparkles size={15}/> Community-powered learning</div>
                <h1>Don’t Buy Skills.<br/><span>Exchange Them.</span></h1>
                <p>Connect with people who have what you want to learn—and share what you know in return.</p>
                <div className="hero-actions">
                  <button className="btn btn-primary btn-lg" onClick={() => setAuth('signup')}>Start Swapping <ArrowRight size={18}/></button>
                  <button className="btn btn-outline btn-lg" onClick={() => scrollTo('explore')}><Search size={18}/> Explore Skills</button>
                </div>
                <div className="social-proof"><div className="mini-avatars">{members.map(m => <Avatar key={m.name} src={m.img} size={34}/>)}</div><div><div className="stars"><Star fill="currentColor"/><Star fill="currentColor"/><Star fill="currentColor"/><Star fill="currentColor"/><Star fill="currentColor"/></div><b>4.9</b> from 2,000+ swappers</div></div>
              </motion.div>

              <motion.div className="exchange-card" initial={{ opacity: 0, scale:.94 }} animate={{ opacity:1, scale:1 }} transition={{ delay:.15 }}>
                <div className="exchange-head"><span><span className="live-dot"/> Live swap</span><button aria-label="More options"><ChevronDown size={18}/></button></div>
                <div className="swap-profile">
                  <Avatar src={members[0].img} size={68} online/><div><h3>Maya Chen <BadgeCheck size={17} fill="#6574ff" color="white"/></h3><p>UI/UX Designer</p><span><Star size={13} fill="#ffb648" color="#ffb648"/> 4.9 · San Francisco</span></div>
                </div>
                <div className="skill-route">
                  <div><small>I can teach</small><strong><Palette size={17}/> UI/UX Design</strong></div><div className="route-switch"><ArrowRight size={17}/></div><div><small>I want to learn</small><strong><Code2 size={17}/> Python</strong></div>
                </div>
                <div className="match-line"><span><Zap size={15}/> 96% match</span><span>Available weekends</span></div>
                <button className="btn btn-primary full" onClick={() => sendRequest('Maya Chen')}>{sent.includes('Maya Chen') ? <><Check size={18}/> Request sent</> : <><Send size={16}/> Send exchange request</>}</button>
              </motion.div>
            </div>
          </section>

          <section className="trusted"><div className="container"><p>Trusted by curious minds from</p><div><b>Google</b><b>Notion</b><b>Spotify</b><b>Airbnb</b><b>DUOLINGO</b></div></div></section>

          <section className="section" id="explore">
            <div className="container">
              <div className="section-heading"><div><span className="kicker">Explore skills</span><h2>What do you want to learn?</h2></div><button className="text-link" onClick={() => setActiveView('explore')}>View all skills <ArrowRight size={16}/></button></div>
              <div className="skill-grid">{skills.map((s,i) => <motion.button className="skill-card" key={s.name} whileHover={{ y:-5 }} onClick={() => { setSearch(s.name); setActiveView('explore') }}><span className="skill-icon" style={{background:s.color}}>{s.icon}</span><span><b>{s.name}</b><small>{s.members} learners</small></span><ArrowRight size={17}/></motion.button>)}</div>
              <div className="discover-box"><div><span className="discover-icon"><Compass/></span><div><b>Not sure what to learn?</b><p>We’ll find the perfect skill match for you.</p></div></div><button className="btn btn-dark" onClick={() => setAuth('signup')}>Find my match <Sparkles size={16}/></button></div>
            </div>
          </section>

          <section className="section how" id="how"><div className="container"><div className="section-heading center"><div><span className="kicker">How it works</span><h2>Three steps to your next skill</h2><p>Learning together has never been easier.</p></div></div><div className="steps"><Step n="01" icon={<UserRound/>} title="Create your profile" text="Tell us what you can teach and what you’re excited to learn."/><Step n="02" icon={<Compass/>} title="Find your perfect match" text="Our smart matching finds people with complementary skills."/><Step n="03" icon={<Video/>} title="Meet and start swapping" text="Schedule a session, exchange knowledge, and grow together."/></div></div></section>

          <section className="section community" id="about"><div className="container"><div className="section-heading"><div><span className="kicker">Community</span><h2>Meet your next swap partner</h2></div><div className="arrows"><button>‹</button><button>›</button></div></div><div className="member-grid">{members.map(m => <article className="member-card" key={m.name}><div className="member-cover"/><Avatar src={m.img} size={76} online/><div className="member-info"><h3>{m.name} <BadgeCheck size={16} fill="#6574ff" color="white"/></h3><p>{m.location}</p><div className="tag-row"><span>Teaches {m.skill}</span><span>Wants {m.want}</span></div><div className="member-bottom"><span><Star size={14} fill="#ffb648" color="#ffb648"/> {m.rate}</span><button onClick={() => sendRequest(m.name)}>{sent.includes(m.name) ? 'Sent' : 'Connect'} <ArrowRight size={15}/></button></div></div></article>)}</div></div></section>

          <section className="stats"><div className="container stats-grid"><Stat value="25K+" label="Active swappers"/><Stat value="120+" label="Skills exchanged"/><Stat value="48K" label="Sessions completed"/><Stat value="92%" label="Match success"/></div></section>

          <section className="final-cta"><div className="container"><div><span className="kicker light">Ready to grow?</span><h2>Your next skill is waiting.</h2><p>Join thousands exchanging knowledge, not money.</p></div><button className="btn btn-white" onClick={() => setAuth('signup')}>Join SkillSwap <ArrowRight size={18}/></button></div></section>
        </main>
        <Footer navigate={navigate}/>
      </> : activeView === 'explore' ? (
        <ExploreView members={filtered} search={search} setSearch={setSearch} category={category} setCategory={setCategory} sent={sent} sendRequest={sendRequest} setActiveView={setActiveView}/>
      ) : ['dashboard','profile','skills','requests','messages','settings'].includes(activeView) ? (
        authLoading ? (
          <main className="inner-page"><div className="container"><div className="auth-loading"><i/><i/><i/></div></div></main>
        ) : user ? (
          <><ContentPage page={activeView} navigate={navigate} setToast={setToast}/><Footer navigate={navigate}/></>
        ) : (
          <main className="inner-page"><div className="container"><div className="empty-state"><h2>Authentication required</h2><button className="btn btn-primary" onClick={() => setAuth('login')}>Log in</button></div></div></main>
        )
      ) : (
        <><ContentPage page={activeView} navigate={navigate} setToast={setToast}/><Footer navigate={navigate}/></>
      )}

      <AnimatePresence>{auth && <AuthModal mode={auth} setMode={setAuth} close={() => setAuth(null)} onSuccess={async form => {
        if (auth === 'signup') {
          await register(form)
          setAuth(null)
          setActiveView('explore')
          setToast('Account created successfully! Welcome to SkillSwap.')
          return
        }
        if (auth === 'login') {
          await login(form)
          setAuth(null)
          setActiveView('explore')
          setToast('Welcome back!')
          return
        }
        const endpoint = auth === 'forgot' ? 'forgot-password' : 'reset-password'
        const response = await fetch(`/api/auth/${endpoint}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(form)
        })
        const result = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(result.error || 'Authentication failed')
        if (auth === 'forgot') {
          setAuth('reset')
          setToast('If the account exists, reset instructions are available.')
          return
        }
        setAuth('login')
        setToast('Password reset successfully. Please log in.')
      }}/>}</AnimatePresence>
      <AnimatePresence>{toast && <motion.div className="toast" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:10}}><Check size={17}/>{toast}</motion.div>}</AnimatePresence>
    </div>
  )
}

function Step({n,icon,title,text}) { return <article className="step"><div className="step-top"><span>{n}</span><div>{icon}</div></div><h3>{title}</h3><p>{text}</p></article> }
function Stat({value,label}) { return <div><strong>{value}</strong><span>{label}</span></div> }

function ExploreView({ members, search, setSearch, category, setCategory, sent, sendRequest, setActiveView }) {
  const cats = ['All skills','Programming','Web Development','UI/UX Design','Digital Marketing','Photography','Languages']
  return <main className="explore-page"><div className="container"><div className="explore-header"><div><button className="back" onClick={() => setActiveView('home')}>← Back to home</button><h1>Explore skill swappers</h1><p>Find people who can teach what you want to learn.</p></div><div className="search-box"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search a skill or person"/></div></div><div className="filter-row"><div className="categories">{cats.map(c => <button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div><button className="filter-btn"><span>Level</span> Beginner <ChevronDown size={15}/></button></div>{members.length ? <div className="explore-grid">{members.map(m => <article className="explore-card" key={m.name}><div className="match"><Zap size={14} fill="currentColor"/> {m.match}% match</div><Avatar src={m.img} size={84} online/><h3>{m.name} <BadgeCheck size={16} fill="#6574ff" color="white"/></h3><p>{m.location} · <Star size={12} fill="#ffb648" color="#ffb648"/> {m.rate}</p><div className="exchange-tags"><span>Teaches <b>{m.skill}</b></span><span>Wants <b>{m.want}</b></span></div><div className="card-actions"><button className="icon-btn"><MessageCircle size={18}/></button><button className="btn btn-primary" onClick={()=>sendRequest(m.name)}>{sent.includes(m.name)?<><Check size={16}/> Request sent</>:<><Send size={16}/> Send request</>}</button></div></article>)}</div>:<div className="empty-state"><Search/><h3>No swappers found</h3><p>Try another skill or clear your filters.</p><button className="btn btn-primary" onClick={()=>{setSearch('');setCategory('All skills')}}>Clear filters</button></div>}</div></main>
}

function AuthModal({ mode, setMode, close, onSuccess }) {
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '', confirmPassword: '', identity: '', resetToken: '' })
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async event => {
    event.preventDefault()
    if (submitting) return

    if (mode === 'forgot') {
      if (!form.identity.trim()) return setError('Enter your email address or username.')
    } else if (mode === 'reset') {
      if (!form.resetToken.trim()) return setError('Enter the reset token.')
      if (form.password.length < 8) return setError('Password must be at least 8 characters.')
      if (form.password !== form.confirmPassword) return setError('Passwords do not match.')
    } else if (mode === 'signup') {
      if (form.name.trim().length < 2) return setError('Enter your full name.')
      if (!/^[a-z0-9_]{3,30}$/i.test(form.username)) return setError('Username must be 3–30 letters, numbers, or underscores.')
      if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email address.')
      if (form.password.length < 8) return setError('Password must be at least 8 characters.')
      if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(form.password)) return setError('Password must include uppercase, lowercase, and a number.')
      if (form.password !== form.confirmPassword) return setError('Passwords do not match.')
      if (!acceptedTerms) return setError('Accept the Terms and Conditions to create your account.')
    } else if (!form.identity.trim()) {
      return setError('Enter your email address or username.')
    }
    if (mode !== 'forgot' && form.password.length < 8) return setError('Password must be at least 8 characters.')

    setError('')
    setSubmitting(true)
    try {
      await onSuccess({ ...form, acceptedTerms: mode === 'signup' ? acceptedTerms : true })
      setForm(current => ({ ...current, password: '', confirmPassword: '' }))
    } catch (submitError) {
      setError(submitError.message || 'Authentication failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={close}
    >
      <motion.div
        className="auth-modal"
        initial={{ scale: 0.94, y: 15 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 10 }}
        onMouseDown={event => event.stopPropagation()}
      >
        <button className="modal-close" onClick={close} aria-label="Close"><X size={19} /></button>
        <div className="auth-brand"><span className="logo-mark"><ArrowRight size={18} /></span><b>SkillSwap</b></div>
        <h2>{mode === 'signup' ? 'Create your account' : mode === 'forgot' ? 'Reset your password' : mode === 'reset' ? 'Create a new password' : 'Welcome back'}</h2>
        <p>{mode === 'signup' ? 'Start exchanging knowledge today.' : mode === 'forgot' ? 'Enter your email or username to begin recovery.' : mode === 'reset' ? 'Enter the reset token and choose a new password.' : 'Continue your skill-swapping journey.'}</p>
        <form onSubmit={submit}>
          {mode === 'forgot' && (
            <label>Email address or username<input value={form.identity} onChange={event=>setForm({...form,identity:event.target.value})} placeholder="you@example.com or username" /></label>
          )}
          {mode === 'reset' && (
            <label>Reset token<input value={form.resetToken} onChange={event=>setForm({...form,resetToken:event.target.value})} placeholder="Paste reset token" /></label>
          )}
          {mode === 'signup' && (
            <label>
              Full name
              <input value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="Alex Morgan" />
            </label>
          )}
          {mode === 'signup' && (
            <label>
              Username
              <input value={form.username} onChange={event => setForm({ ...form, username: event.target.value })} placeholder="alexmorgan" />
            </label>
          )}
          {mode !== 'forgot' && mode !== 'reset' && <label>
            {mode === 'signup' ? 'Email address' : 'Email address or username'}
            <input
              type={mode === 'signup' ? 'email' : 'text'}
              value={mode === 'signup' ? form.email : form.identity}
              onChange={event => setForm(mode === 'signup'
                ? { ...form, email: event.target.value }
                : { ...form, identity: event.target.value })}
              placeholder={mode === 'signup' ? 'you@example.com' : 'you@example.com or username'}
            />
          </label>}
          {mode !== 'forgot' && <label>
            {mode === 'reset' ? 'New password' : 'Password'}
            <div className="password-field">
              <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} placeholder="At least 8 characters" />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
            </div>
            {mode === 'signup' && form.password && <div className="password-strength"><i className={form.password.length>=8?'active':''}/><i className={/(?=.*[a-z])(?=.*[A-Z])/.test(form.password)?'active':''}/><i className={/(?=.*\d)/.test(form.password)?'active':''}/><span>{form.password.length >= 8 && /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(form.password) ? 'Strong password' : 'Use 8+ characters, uppercase, lowercase, and a number'}</span></div>}
          </label>}
          {(mode === 'signup' || mode === 'reset') && (
            <label>
              Confirm password
              <div className="password-field">
                <input type={showPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={event => setForm({ ...form, confirmPassword: event.target.value })} placeholder="Repeat your password" />
                <button type="button" aria-label={showPassword ? 'Hide confirm password' : 'Show confirm password'} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
              </div>
            </label>
          )}
          {mode === 'signup' && (
            <label className="terms-check"><input type="checkbox" checked={acceptedTerms} onChange={event => { setAcceptedTerms(event.target.checked); if(event.target.checked) setError('') }} /><span>I agree to the <button type="button" onClick={() => window.location.hash = '/terms'}>Terms and Conditions</button>.</span></label>
          )}
          {error && <div className="form-error">{error}</div>}
          <button className="btn btn-primary full" type="submit" disabled={submitting}>
            {mode === 'signup' ? 'Create account' : mode === 'reset' ? 'Reset password' : 'Log in'} <ArrowRight size={16} />
          </button>
        </form>
        <div className="auth-switch">
          {mode === 'signup' ? 'Already have an account?' : 'New to SkillSwap?'}{' '}
          <button onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}>
            {mode === 'signup' ? 'Log in' : 'Sign up'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

function Footer({ navigate }) {
  const instagramUrl = import.meta.env.VITE_SKILLSWAP_INSTAGRAM_URL
  const linkedinUrl = import.meta.env.VITE_SKILLSWAP_LINKEDIN_URL

  const externalLink = (url, label) => {
    if (url) return <button onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}>{label}</button>
    return <button className="disabled-link" onClick={() => alert(`${label} is not configured yet.`)}>{label} — unavailable</button>
  }

  return (
    <footer>
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo />
          <p>Share what you know.<br/>Learn what you don’t.</p>
        </div>
        <div>
          <b>Platform</b>
          <button onClick={() => navigate('explore')}>Explore skills</button>
          <button onClick={() => navigate('how')}>How it works</button>
          <button onClick={() => navigate('blog')}>Blog</button>
        </div>
        <div>
          <b>Company</b>
          <button onClick={() => navigate('about')}>About us</button>
          <button onClick={() => navigate('careers')}>Careers</button>
          <button onClick={() => navigate('contact')}>Contact us</button>
        </div>
        <div>
          <b>Support</b>
          <button onClick={() => navigate('help')}>Help center</button>
          {externalLink(instagramUrl, 'Instagram')}
          {externalLink(linkedinUrl, 'LinkedIn')}
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 SkillSwap. All rights reserved.</span>
        <div>
          <button onClick={() => navigate('privacy')}>Privacy policy</button>
          <button onClick={() => navigate('terms')}>Terms of service</button>
        </div>
      </div>
    </footer>
  )
}

function ContentPage({ page, navigate, setToast }) {
  const titles = {
    about: ['About SkillSwap', 'Knowledge grows when it is shared'],
    careers: ['Careers', 'Help us build a more connected learning community'],
    contact: ['Contact us', 'We are here to help'],
    help: ['Help center', 'Answers for every step of your journey'],
    privacy: ['Privacy policy', 'How SkillSwap handles and protects your information'],
    terms: ['Terms of service', 'Rules for using SkillSwap responsibly'],
    blog: ['SkillSwap blog', 'Stories, ideas, and community updates'],
    how: ['How SkillSwap works', 'Three simple steps from curiosity to connection'],
    dashboard: ['My dashboard', 'Your personalized SkillSwap overview'],
    profile: ['My profile', 'Manage your public account information'],
    skills: ['My skills', 'Skills you teach and skills you want to learn'],
    requests: ['Exchange requests', 'Manage incoming and outgoing exchanges'],
    messages: ['Messages', 'Chat with your learning partners'],
    settings: ['Account settings', 'Manage privacy and account preferences']
  }
  const [title, subtitle] = titles[page] || ['Page not found', 'The requested SkillSwap page could not be found']

  if (page === 'contact') return <ContactPage navigate={navigate} setToast={setToast}/>

  return (
    <main className="content-page">
      <div className="content-hero"><div className="container"><button className="back" onClick={() => navigate('home')}><ArrowLeft size={16}/> Back to home</button><span className="kicker">SkillSwap</span><h1>{title}</h1><p>{subtitle}</p></div></div>
      <div className="container content-layout">
        {page === 'about' && <AboutContent/>}
        {page === 'careers' && <CareersContent setToast={setToast}/>} 
        {page === 'help' && <HelpContent/>}
        {page === 'privacy' && <PolicyContent type="privacy"/>}
        {page === 'terms' && <PolicyContent type="terms"/>}
        {page === 'blog' && <BlogContent/>}
        {page === 'how' && <HowContent navigate={navigate}/>} 
        {page === 'dashboard' && <AuthenticatedDashboard/>}
        {page === 'profile' && <AuthenticatedProfile/>}
        {page === 'skills' && <AuthenticatedSkills/>}
        {page === 'requests' && <AuthenticatedRequests setToast={setToast}/>} 
        {page === 'messages' && <AuthenticatedMessages/>}
        {page === 'settings' && <AuthenticatedSettings setToast={setToast}/>}
        {page === 'not-found' && <div className="empty-state"><h2>Page unavailable</h2><button className="btn btn-primary" onClick={() => navigate('home')}>Return home</button></div>}
      </div>
    </main>
  )
}

function AboutContent() {
  return <div className="article-page"><section><h2>Our mission</h2><p>SkillSwap helps people exchange knowledge directly, turning what they already know into access to what they want to learn. We believe useful skills should be shared through community—not restricted by ability to pay.</p></section><section><h2>Our vision</h2><p>We are building a trusted global community where reciprocal learning creates stronger connections, more opportunities, and lifelong growth.</p></section><div className="value-grid"><article><Compass/><h3>Community first</h3><p>Every match starts with curiosity and mutual respect.</p></article><article><BadgeCheck/><h3>Quality and trust</h3><p>Profiles, reviews, verification, and completed exchanges build reputation.</p></article><article><Globe2/><h3>Learning without borders</h3><p>Members exchange knowledge across locations, backgrounds, and cultures.</p></article></div></div>
}

function CareersContent({ setToast }) {
  const jobs = [
    ['Community Manager','Remote · Full-time','Build welcoming programs and help members create meaningful exchanges.'],
    ['Frontend Engineer','Remote · Full-time','Create accessible, performant React experiences for our learning community.'],
    ['Trust & Safety Specialist','Remote · Full-time','Improve moderation tools and support safer interactions on SkillSwap.']
  ]
  return <div className="careers-page"><div className="careers-banner"><h2>Build what learning looks like next.</h2><p>We value curiosity, inclusion, thoughtful craft, and measurable community impact.</p></div><h2>Open roles</h2><div className="job-list">{jobs.map(([title,details,description])=><article key={title}><div><h3>{title}</h3><span>{details}</span><p>{description}</p></div><button className="btn btn-primary" onClick={()=>setToast(`Application request opened for ${title}`)}>Apply now</button></article>)}</div></div>
}

function ContactPage({ navigate, setToast }) {
  const [form,setForm]=useState({name:'',email:'',subject:'',message:''})
  const [error,setError]=useState('')
  const [submitting,setSubmitting]=useState(false)

  const submit=async event=>{
    event.preventEvent?.()
    event.preventDefault()
    if(form.name.trim().length<2)return setError('Enter your full name.')
    if(!/^\S+@\S+\.\S+$/.test(form.email))return setError('Enter a valid email address.')
    if(form.subject.trim().length<2)return setError('Enter a subject.')
    if(form.message.trim().length<10)return setError('Message must be at least 10 characters.')
    setError('');setSubmitting(true)
    try {
      const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)})
      const result=await response.json().catch(()=>({}))
      if(!response.ok)throw new Error(result.error||'Could not send your message.')
      setForm({name:'',email:'',subject:'',message:''});setToast('Your message has been sent successfully.')
    } catch (submitError) { setError(submitError.message) }
    finally { setSubmitting(false) }
  }

  return <main className="content-page"><div className="content-hero"><div className="container"><button className="back" onClick={()=>navigate('home')}><ArrowLeft size={16}/> Back to home</button><span className="kicker">SkillSwap</span><h1>Contact us</h1><p>We are here to help.</p></div></div><div className="container contact-layout"><section><h2>Send a message</h2><form className="contact-form" onSubmit={submit}><div className="form-two"><label>Full name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Alex Morgan"/></label><label>Email address<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="alex@example.com"/></label></div><label>Subject<input value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} placeholder="How can we help?"/></label><label>Message<textarea value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Tell us what you need..."/></label>{error&&<div className="form-error">{error}</div>}<button className="btn btn-primary" disabled={submitting}>{submitting?'Sending...':<>Send message <Send size={16}/></>}</button></form></section><aside><h3>Support</h3><p>For account and exchange help, visit the Help Center.</p><button className="text-link" onClick={()=>navigate('help')}>Visit Help Center <ArrowRight size={16}/></button></aside></div></main>
}

function HelpContent(){const [open,setOpen]=useState(0);const faqs=[['How do skill exchanges work?','Create a profile, discover compatible members, send an exchange request, and schedule a learning session.'],['How are match scores calculated?','Scores reflect reciprocal interests, skill needs, availability, and community compatibility.'],['Can I cancel a session?','Yes. Open your sessions page and cancel before the meeting begins.'],['How do I verify my profile?','Use the verification option in Profile settings and follow the requested validation steps.']];return <div className="faq-list">{faqs.map(([question,answer],index)=><article className="faq" key={question}><button onClick={()=>setOpen(open===index?-1:index)}><span>{question}</span><ChevronDown className={open===index?'rotate':''}/></button>{open===index&&<p>{answer}</p>}</article>)}</div>}

function PolicyContent({type}){const privacy=type==='privacy';return <article className="policy"><p className="policy-date">Effective December 8, 2026</p>{privacy?<><h2>Information we collect</h2><p>We collect account details, profile information, skills, exchange activity, messages, sessions, and support requests necessary to operate SkillSwap.</p><h2>How we use information</h2><p>We use information to provide matching, communication, safety, support, analytics, and account features. We do not sell personal information.</p><h2>Your choices</h2><p>You may update profile data, privacy settings, and contact preferences. You may request account deletion or export through support.</p></>:<><h2>Using the platform</h2><p>Use SkillSwap lawfully, respectfully, and only for legitimate learning exchanges. Do not impersonate others or misuse community information.</p><h2>Community responsibilities</h2><p>Members are responsible for the accuracy of profiles and conduct in sessions and messages. SkillSwap may restrict accounts that violate community rules.</p><h2>Service changes</h2><p>We may update features or these terms. Continued use after a change indicates acceptance of the revised terms.</p></>}</article>}

function BlogContent() {
  const [selected,setSelected]=useState(null)
  const posts=[
    ['How reciprocal learning builds confidence','A practical guide to making the most of a two-way skill exchange.','Learning','Start with one clear outcome, bring a small project or question, and agree on how each session helps both people grow.'],
    ['Finding a compatible swap partner','How to describe what you teach and what you want to learn.','Community','Write specific teaching and learning skills, include your preferred schedule, and look for reciprocal interests.'],
    ['Five questions to ask before your first session','Set clear expectations and build a productive learning relationship.','Tips','Discuss goals, availability, meeting format, confidentiality, and feedback before confirming a session.']
  ]
  if(selected){return <article className="policy"><button className="back" onClick={()=>setSelected(null)}>← Back to articles</button><span className="kicker">{selected[2]}</span><h2>{selected[0]}</h2><p>{selected[3]}</p></article>}
  return <div className="blog-grid">{posts.map(post=><article key={post[0]}><div className="blog-art"><BookOpen/></div><span>{post[2]}</span><h2>{post[0]}</h2><p>{post[1]}</p><button className="text-link" onClick={()=>setSelected(post)}>Read article <ArrowRight size={16}/></button></article>)}</div>
}

function HowContent({navigate}){return <><div className="how-page-grid"><article><span>01</span><UserRound/><h2>Create your profile</h2><p>Add the skills you teach, the skills you want to learn, availability, and learning preferences.</p></article><article><span>02</span><Compass/><h2>Find a reciprocal match</h2><p>Browse compatible community members and compare mutual learning interests.</p></article><article><span>03</span><Video/><h2>Schedule and exchange</h2><p>Send a request, confirm a session, meet securely, and leave feedback.</p></article></div><div className="final-cta-page"><h2>Ready to exchange your first skill?</h2><button className="btn btn-white" onClick={()=>navigate('explore')}>Explore skills <ArrowRight size={16}/></button></div></>}
function AuthenticatedDashboard() {
  const { user } = useAuth()
  return <div className="dashboard-grid"><section className="dash-main"><div className="profile-progress"><Avatar src={user?.avatar || `https://i.pravatar.cc/160?u=${encodeURIComponent(user?.username || 'member')}`} size={72} online/><div><h3>Welcome, {user?.name}</h3><p>@{user?.username} · {user?.email}</p></div></div><div className="panel"><h3>Your skill profile</h3><p>Teaching: {(user?.skillsTeach || []).join(', ') || 'No skills added yet'}</p><p>Learning: {(user?.skillsLearn || []).join(', ') || 'No skills added yet'}</p></div></section><aside className="dash-side"><div className="panel xp"><Crown/><div><span>Member XP</span><b>{user?.xp || 0} XP</b></div></div></aside></div>
}

function AuthenticatedProfile() {
  const { user } = useAuth()
  return <div className="profile-panel"><Avatar src={user?.avatar || `https://i.pravatar.cc/160?u=${encodeURIComponent(user?.username || 'member')}`} size={110} online/><h2>{user?.name}</h2><p>@{user?.username}</p><p>{user?.email}</p><p>Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'recently'}</p></div>
}

function AuthenticatedSkills() {
  const { user } = useAuth()
  return <div className="skill-editor"><h3>Skills I can teach</h3><div className="edit-tags">{(user?.skillsTeach || []).map(skill=><span key={skill}>{skill}</span>)}</div><h3>Skills I want to learn</h3><div className="edit-tags">{(user?.skillsLearn || []).map(skill=><span key={skill}>{skill}</span>)}</div></div>
}

function AuthenticatedRequests({ setToast }) {
  return <div className="empty-state"><MessageCircle/><h3>No exchange requests</h3><p>Incoming and outgoing exchange requests will appear here.</p><button className="btn btn-primary" onClick={()=>setToast('Exchange requests are up to date.')}>Refresh requests</button></div>
}

function AuthenticatedMessages() {
  return <div className="empty-state"><MessageCircle/><h3>No conversations yet</h3><p>Accepted skill exchanges will appear in Messages.</p></div>
}

function AuthenticatedSettings({ setToast }) {
  return <div className="panel"><h3>Account preferences</h3><p>Profile privacy and notification preferences are available here.</p><button className="btn btn-primary" onClick={()=>setToast('Account preferences saved.')}>Save preferences</button></div>
}
