import { Link, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Candidate from './pages/Candidate'
import Recruiter from './pages/Recruiter'
import Toasts from './components/Toasts'
import Login from './pages/Login'
import Signup from './pages/Signup'
import { useAuth } from './store/auth'
import Profile from './pages/Profile'
import Applications from './pages/Applications'

export default function App() {
  const { user, logout } = useAuth()
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 backdrop-blur supports-[backdrop-filter]:bg-white/60 border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <Link to="/" className="font-semibold text-xl tracking-tight">TechBuild</Link>
          <nav className="flex gap-4 text-sm items-center">
            <Link className="px-3 py-1.5 rounded-md hover:bg-slate-100 transition" to="/c">Candidate</Link>
            <Link className="px-3 py-1.5 rounded-md hover:bg-slate-100 transition" to="/r">Recruiter</Link>
            {!user ? (
              <>
                <Link className="px-3 py-1.5 rounded-md hover:bg-slate-100 transition" to="/login">Log in</Link>
                <Link className="px-3 py-1.5 rounded-md hover:bg-slate-900 hover:text-white border border-slate-200 transition" to="/signup">Sign up</Link>
              </>
            ) : (
              <div className="flex items-center gap-2">
                {user.role==='seeker' && (
                  <>
                    <Link className="px-3 py-1.5 rounded-md hover:bg-slate-100 transition" to="/apps">My Applications</Link>
                    <Link className="px-3 py-1.5 rounded-md hover:bg-slate-100 transition" to="/profile">Profile</Link>
                  </>
                )}
                <span className="text-slate-600">Hi, {user.name}</span>
                <button className="px-3 py-1.5 rounded-md hover:bg-slate-100 transition" onClick={logout}>Log out</button>
              </div>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/c" element={<Candidate />} />
          <Route path="/r" element={<Recruiter />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/apps" element={<Applications />} />
        </Routes>
      </main>
      <footer className="border-t border-slate-200 py-8 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} TechBuild
      </footer>
      <Toasts />
    </div>
  )
}
