import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiSignup, fetchCompanies, type Company } from '../lib/api'
import { useAuth } from '../store/auth'
import { Section } from '../components/ui/Section'
import { Button } from '../components/ui/Button'

export default function Signup() {
  const nav = useNavigate()
  const { login } = useAuth()
  const [role, setRole] = useState<'seeker'|'recruiter'>('seeker')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [companies, setCompanies] = useState<Company[]>([])
  const [companyId, setCompanyId] = useState<number|''>('')
  const [loading, setLoading] = useState(false)

  useEffect(()=>{ fetchCompanies().then(setCompanies).catch(()=>{}) }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await apiSignup({ role, name, email, password, companyId: role==='recruiter' ? (companyId||null) : null })
      login(user)
      nav('/')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Section className="max-w-md mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Sign up</h1>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="block text-sm font-medium">I am a</label>
          <select className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 bg-white" value={role} onChange={e=>setRole(e.target.value as any)}>
            <option value="seeker">Job Seeker</option>
            <option value="recruiter">Recruiter</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Name</label>
          <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" value={name} onChange={e=>setName(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" value={email} onChange={e=>setEmail(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium">Password</label>
          <input type="password" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" value={password} onChange={e=>setPassword(e.target.value)} />
        </div>
        {role==='recruiter' && (
          <div>
            <label className="block text-sm font-medium">Company</label>
            <select className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 bg-white" value={companyId} onChange={e=>setCompanyId(e.target.value? Number(e.target.value):'')}>
              <option value="">Select a company (optional)</option>
              {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        )}
        <Button type="submit" disabled={loading}>{loading ? 'Creating…' : 'Create account'}</Button>
      </form>
    </Section>
  )
}
