import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiLogin } from '../lib/api'
import { useAuth } from '../store/auth'
import { Section } from '../components/ui/Section'
import { Button } from '../components/ui/Button'

export default function Login() {
  const nav = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await apiLogin({ email, password })
      if (user) {
        login(user)
        nav('/')
      } else {
        alert('Invalid credentials')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Section className="max-w-md mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Log in</h1>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" value={email} onChange={e=>setEmail(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium">Password</label>
          <input type="password" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" value={password} onChange={e=>setPassword(e.target.value)} />
        </div>
        <Button type="submit" disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</Button>
        <div className="text-xs text-slate-500">Demo: seeker@demo.com / demo or recruiter@demo.com / demo</div>
      </form>
    </Section>
  )
}
