import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, BadgeCheck, Bell, CalendarDays, Check, ChevronDown, Code2, Compass, Crown, Edit3, HelpCircle, Menu, MessageCircle, Moon, Palette, Plus, Search, Send, ShieldCheck, Star, Sun, Trophy, UserRound, Video, X, Zap, Bookmark, LogOut, Settings } from 'lucide-react'

const people = [
 { id:'maya', name:'Maya Chen', skill:'UI/UX Design', want:'Python', location:'San Francisco', rating:'4.9', match:96, img:'https://i.pravatar.cc/160?img=47', online:true, category:'UI/UX Design' },
 { id:'noah', name:'Noah Williams', skill:'Python', want:'Public Speaking', location:'Austin', rating:'5.0', match:92, img:'https://i.pravatar.cc/160?img=12', online:true, category:'Programming' },
 { id:'sofia', name:'Sofia Rodriguez', skill:'Spanish', want:'Photography', location:'Madrid', rating:'4.8', match:89, img:'https://i.pravatar.cc/160?img=32', online:false, category:'Languages' }
]

function Avatar({ src, size=44, online=false }) {
 return <span className="avatar" style={{width:size,height:size}}><img src={src} alt=""/> {online && <i/>}</span>
}
function Logo({ go }) {
 return <button className="logo" onClick={()=>go('home')}><span className="logo-mark"><ArrowRight size={18}/></span><span>Skill<span>Swap</span></span></button>
}

export default function AppFullClean() {
 const [view,setView]=useState('home')
 const [dark,setDark]=useState(false)
 const [menu,setMenu]=useState(false)
 const [auth,setAuth]=useState(null)
 const [toast,setToast]=useState('')
 const [user,setUser]=useState(()=>JSON.parse(localStorage.getItem('skillswap-user')||'null'))
 const [search,setSearch]=useState('')
 const [category,setCategory]=useState('All skills')
 const [sent,setSent]=useState([])
 const [favorites,setFavorites]=useState([])
 const [requests,setRequests]=useState([])
 const [sessions,setSessions]=useState([])
 const [notifications,setNotifications]=useState([
 {id:1,text:'Maya sent you a match suggestion',read:false,time:'12 min ago'},
 {id:2,text:'Your weekly challenge is ready',read:true,time:'1 hr ago'}
 ])

 useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light'},[dark])
 useEffect(()=>{if(toast){const timer=setTimeout(()=>setToast(''),2600);return()=>clearTimeout(timer)}},[toast])

 const go=value=>{setView(value);setMenu(false);window.scrollTo({top:0,behavior:'smooth'})}
 const logout=()=>{localStorage.removeItem('skillswap-token');localStorage.removeItem('skillswap-user');setUser(null);go('home');setToast('Signed out securely')}
 const sendRequest=person=>{setSent(values=>values.includes(person.name)?values:[...values,person.name]);setRequests(values=>[{id:Date.now(),person,status:'pending',teachingSkill:person.skill,learningSkill:person.want},...values]);setNotifications(values=>[{id:Date.now(),text:`Exchange request sent to ${person.name}`,read:false,time:'Now'},...values]);setToast(`Request sent to ${person.name}`)}
 const filtered=useMemo(()=>people.filter(person=>(!search||`${person.name} ${person.skill} ${person.want}`.toLowerCase().includes(search.toLowerCase()))&&(category==='All skills'||person.category===category)),[search,category])

 return (
   <div className="app">
     <header className="nav-wrap">
       <nav className="nav container">
         <Logo go={go}/>
         {user && <div className={`nav-links ${menu?'open':''}`}>
           <button className={view==='dashboard'?'active':''} onClick={()=>go('dashboard')}>Dashboard</button>
           <button className={view==='explore'?'active':''} onClick={()=>go('explore')}>Explore</button>
           <button className={view==='requests'?'active':''} onClick={()=>go('requests')}>Requests</button>
           <button className={view==='sessions'?'active':''} onClick={()=>go('sessions')}>Sessions</button>
         </div>}
         <div className="nav-actions">
           <button className="icon-btn" aria-label="Toggle theme" onClick={()=>setDark(value=>!value)}>{dark?<Sun/>:<Moon/>}</button>
           {user ? <>
             <button className="icon-btn notification-btn" aria-label="Notifications" onClick={()=>go('notifications')}><Bell/><em>{notifications.filter(item=>!item.read).length}</em></button>
             <button className="icon-btn" aria-label="Profile" onClick={()=>go('profile')}><UserRound/></button>
             <button className="icon-btn" aria-label="Log out" onClick={logout}><LogOut/></button>
           </> : <>
             <button className="login" onClick={()=>setAuth('login')}>Log in</button>
             <button className="btn btn-primary nav-signup" onClick={()=>setAuth('signup')}>Sign up <ArrowRight size={16}/></button>
           </>}
           <button className="icon-btn mobile-menu" aria-label="Menu" onClick={()=>setMenu(value=>!value)}>{menu?<X/>:<Menu/>}</button>
         </div>
       </nav>
     </header>

     {view==='home' && <Home go={go} setAuth={setAuth} sendRequest={sendRequest} sent={sent}/>} 
     {view==='explore' && <Explore go={go} people={filtered} search={search} setSearch={setSearch} category={category} setCategory={setCategory} sent={sent} favorites={favorites} setFavorites={setFavorites} sendRequest={sendRequest}/>} 
     {view==='dashboard' && user && <Dashboard user={user} go={go} requests={requests} sessions={sessions}/>} 
     {view==='requests' && user && <Requests requests={requests} setRequests={setRequests} setToast={setToast}/>} 
     {view==='sessions' && user && <Sessions sessions={sessions} setSessions={setSessions} setToast={setToast}/>} 
     {view==='profile' && user && <Profile user={user} setUser={setUser} setToast={setToast}/>} 
     {view==='notifications' && <Notifications notifications={notifications} setNotifications={setNotifications}/>} 
     {view==='settings' && <SettingsPage setToast={setToast}/>} 
     {view==='help' && <HelpPage/>} 
     {view==='chat' && <Chat people={people}/>} 
     {view==='home' && <Footer go={go}/>} 

     <AnimatePresence>{auth && <AuthModal mode={auth} setMode={setAuth} close={()=>setAuth(null)} onSuccess={form=>{
       const demo={id:'demo',name:form.name||'Alex Morgan',email:form.email,role:'user',xp:1240,skillsTeach:['UI/UX Design'],skillsLearn:['Python']}
       localStorage.setItem('skillswap-token','local-demo-token')
       localStorage.setItem('skillswap-user',JSON.stringify(demo))
       setUser(demo);setAuth(null);go('dashboard');setToast(auth==='signup'?'Account created successfully':'Welcome back')
     }}/>}</AnimatePresence>
     <AnimatePresence>{toast && <motion.div className="toast" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:10}}><Check size={17}/>{toast}</motion.div>}</AnimatePresence>
   </div>
 )
}
