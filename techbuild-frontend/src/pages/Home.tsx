import { Link } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Section } from '../components/ui/Section'
import { fetchStats, type Stats, fetchCompanies, type Company } from '../lib/api'
export default function Home() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [counts, setCounts] = useState({ companies: 0, jobs: 0, job_seekers: 0, applications_last_30d: 0 })
  useEffect(() => {
    let mounted = true
    Promise.all([fetchStats(), fetchCompanies()])
      .then(([s, c]) => { if (mounted) { setStats(s); setCompanies(c) } })
      .finally(() => { if (mounted) setLoading(false) })
    return () => { mounted = false }
  }, [])
  useEffect(() => {
    if (!stats) return
    const duration = 800
    const start = performance.now()
    const from = { companies: 0, jobs: 0, job_seekers: 0, applications_last_30d: 0 }
    const to = stats
    let raf = 0
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration)
      const ease = 1 - Math.pow(1 - p, 3)
      setCounts({
        companies: Math.round(from.companies + (to.companies - from.companies) * ease),
        jobs: Math.round(from.jobs + (to.jobs - from.jobs) * ease),
        job_seekers: Math.round(from.job_seekers + (to.job_seekers - from.job_seekers) * ease),
        applications_last_30d: Math.round(from.applications_last_30d + (to.applications_last_30d - from.applications_last_30d) * ease),
      })
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [stats])
  const topCompanies = useMemo(() => companies.slice(0, 6), [companies])
  return (
    <Section className="space-y-10 relative">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-indigo-200/60 blur-3xl animate-pulse" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-purple-200/60 blur-3xl animate-pulse" />
      </div>
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">TechBuild</h1>
        <p className="text-slate-600 max-w-2xl mx-auto">
          A high-fidelity frontend showcasing advanced state management, dynamic UI, and AI-integrated workflows
          for Candidates and Recruiters.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link to="/c"><Button size="lg">Go to Candidate</Button></Link>
          <Link to="/r"><Button size="lg" variant="secondary">Go to Recruiter</Button></Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['Companies','Jobs','Job Seekers','Applications 30d'].map((label, i) => (
          <Card key={label}>
            <CardHeader>
              <CardDescription>{label}</CardDescription>
              <div className="flex items-baseline gap-2">
                <CardTitle className="text-3xl">
                  {loading ? '—' : (i===0 ? counts.companies : i===1 ? counts.jobs : i===2 ? counts.job_seekers : counts.applications_last_30d).toLocaleString()}
                </CardTitle>
                {!loading && (
                  <span className="text-xs rounded-full bg-emerald-50 text-emerald-700 px-2 py-0.5 border border-emerald-200">+12%</span>
                )}
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Candidate Workspace</CardTitle>
            <CardDescription>Build your profile, get helpful AI tips, and discover roles that fit you.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-slate-700 list-disc pl-5 space-y-1">
              <li>Create a polished profile in minutes</li>
              <li>AI feedback to strengthen your story</li>
              <li>Browse companies and apply fast</li>
            </ul>
            <div className="mt-4"><Link to="/c"><Button>Open Candidate</Button></Link></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recruiter Workspace</CardTitle>
            <CardDescription>Post jobs quickly, get an AI‑ready JD, and manage applicants with ease.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-slate-700 list-disc pl-5 space-y-1">
              <li>Simple job posting with tag suggestions</li>
              <li>AI job description generator</li>
              <li>Track applicants on a clean Kanban</li>
            </ul>
            <div className="mt-4"><Link to="/r"><Button>Open Recruiter</Button></Link></div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">Trusted by teams</h2>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {topCompanies.map(c => (
            <div key={c.id} className="border border-slate-200 rounded-lg p-3 text-center bg-white transition hover:-translate-y-0.5 hover:shadow-sm">
              <div className="mx-auto h-8 w-8 rounded bg-slate-100 flex items-center justify-center text-xs font-semibold">
                {c.name.split(' ').map(w=>w[0]).slice(0,2).join('')}
              </div>
              <div className="mt-2 text-sm font-medium">{c.name}</div>
              <div className="text-xs text-slate-500">{c.industry}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6 items-center">
        <div className="md:col-span-2 space-y-2">
          <h2 className="text-xl font-semibold tracking-tight">About</h2>
          <p className="text-slate-700">
            TechBuild is a launchpad for careers and teams. Candidates craft compelling profiles, learn from
            AI-powered guidance, and discover roles where they can thrive. Recruiters shape world‑class teams with
            powerful tools to post, match, and move fast.
          </p>
          <p className="text-slate-600">
            This demo simulates a bustling marketplace—dozens of companies, hundreds of candidates, and real
            workflows you can click through end‑to‑end. The goal: show what a modern, human‑centered hiring
            experience feels like when intelligence and design work together.
          </p>
        </div>
        <div className="md:col-span-1">
          <div className="aspect-video rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 border border-slate-200 overflow-hidden">
            <img src="https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=1200&auto=format&fit=crop" alt="Team collaboration" className="h-full w-full object-cover opacity-90" />
          </div>
        </div>
      </div>
    </Section>
  )
}
