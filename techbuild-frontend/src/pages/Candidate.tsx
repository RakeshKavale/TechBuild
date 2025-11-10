 
import ProfileWizard from '../features/candidate/ProfileWizard'
import AICritique from '../features/candidate/AICritique'
import { Section } from '../components/ui/Section'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card'
import { useEffect, useMemo, useState } from 'react'
import { fetchCompanies, fetchJobs, applyToJob, profileSuggestions, type Company, type Job } from '../lib/api'
import { useUIStore } from '../store/ui'
import { Button } from '../components/ui/Button'
import { useAuth } from '../store/auth'
import { useNavigate } from 'react-router-dom'

export default function Candidate() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [busyJobId, setBusyJobId] = useState<number | null>(null)
  const [q, setQ] = useState('')
  const [tag, setTag] = useState('')
  const [resumeText, setResumeText] = useState('')
  const [resumeScore, setResumeScore] = useState<number | null>(null)
  const [resumeTips, setResumeTips] = useState<{ field: string; message: string }[]>([])
  
  const { showToast } = useUIStore()
  const { user } = useAuth()
  const navigate = useNavigate()
  useEffect(() => {
    let mounted = true
    Promise.all([fetchCompanies(), fetchJobs()]).then(([c, j]) => {
      if (!mounted) return
      setCompanies(c)
      setJobs(j)
    })
    return () => { mounted = false }
  }, [])
  const companyById = useMemo(() => Object.fromEntries(companies.map(c => [c.id, c])), [companies])
  const words = useMemo(()=> new Set(resumeText.toLowerCase().split(/[^a-zA-Z0-9+]+/g).filter(Boolean)), [resumeText])
  const recommendFromResume = useMemo(()=>{
    if (!resumeText) return [] as Job[]
    const scored = jobs.map(j=>({ job:j, score:j.tags.reduce((acc,t)=> acc + (words.has(t.toLowerCase())?1:0),0) }))
      .filter(x=>x.score>0)
      .sort((a,b)=> b.score - a.score)
      .slice(0,6)
      .map(x=>x.job)
    return scored
  }, [jobs, resumeText, words])
  const allTags = useMemo(() => Array.from(new Set(jobs.flatMap(j=>j.tags))).sort(), [jobs])
  const topTagStats = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const j of jobs) for (const t of j.tags) counts[t] = (counts[t]||0) + 1
    return Object.entries(counts).sort((a,b)=> b[1]-a[1]).slice(0,5)
  }, [jobs])
  const filteredJobs = useMemo(() => {
    const query = q.trim().toLowerCase()
    return jobs.filter(j => {
      const matchesQ = !query || j.title.toLowerCase().includes(query) || (companyById[j.companyId]?.name || '').toLowerCase().includes(query) || j.location.toLowerCase().includes(query) || j.tags.some(t=>t.toLowerCase().includes(query))
      const matchesTag = !tag || j.tags.includes(tag)
      return matchesQ && matchesTag
    })
  }, [jobs, q, tag, companyById])
  return (
    <Section className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Candidate Workspace</h1>
        <p className="text-slate-600">Build a strong profile, explore companies and open roles, and get AI feedback.</p>
      </header>
      <div className="grid gap-6">
        <div className="grid md:grid-cols-3 gap-3">
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="text-xs text-slate-500">Companies</div>
            <div className="text-xl font-semibold">{companies.length}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="text-xs text-slate-500">Jobs</div>
            <div className="text-xl font-semibold">{jobs.length}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="text-xs text-slate-500">Tags</div>
            <div className="text-xl font-semibold">{allTags.length}</div>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Market Trends</CardTitle>
            <CardDescription>Top skills across open roles (demo)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-5 gap-3">
              {topTagStats.map(([tag, n]) => (
                <div key={tag} className="flex flex-col gap-1">
                  <div className="text-xs text-slate-600">{tag}</div>
                  <div className="h-16 w-full bg-slate-100 rounded">
                    <div className="h-full bg-slate-900 rounded" style={{ width: Math.min(100, n * 12) + '%' }} />
                  </div>
                  <div className="text-xs text-slate-500">{n} jobs</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Profile Builder Wizard</CardTitle>
            <CardDescription>Multi-step form with validation and dynamic fields.</CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileWizard />
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Resume Upload & Quality</CardTitle>
              <CardDescription>Upload a .txt resume to get a quality score and actionable suggestions.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <input type="file" accept=".txt" onChange={async (e)=>{
                  const f = e.target.files?.[0]
                  if (!f) return
                  const text = await f.text()
                  setResumeText(text)
                  try {
                    const res = await profileSuggestions({ headline: '', summary: text, skills: [], work: [] })
                    setResumeScore(res.score)
                    setResumeTips(res.suggestions)
                  } catch {}
                }} />
                {resumeText && (
                  <div className="text-xs text-slate-500">{Math.min(resumeText.length, 240)} characters loaded…</div>
                )}
                {resumeScore!==null && (
                  <div className="flex items-center gap-2">
                    <div className="text-sm">Quality score:</div>
                    <div className="text-sm px-2 py-0.5 rounded-full bg-slate-900 text-white">{resumeScore}</div>
                  </div>
                )}
                {resumeTips.length>0 && (
                  <ul className="list-disc pl-5 text-sm space-y-1">
                    {resumeTips.map((t,i)=> (
                      <li key={i}><span className="font-medium">{t.field}:</span> {t.message}</li>
                    ))}
                  </ul>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recommended Jobs</CardTitle>
              <CardDescription>Personalized picks based on your uploaded resume.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {recommendFromResume.map(j=> (
                  <div key={j.id} className="rounded-lg border border-slate-200 p-3 bg-white flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold">{j.title}</div>
                      <div className="text-xs text-slate-600">{companyById[j.companyId]?.name ?? 'Company'} • {j.location}</div>
                    </div>
                    <Button size="sm" onClick={async()=>{
                      if (!user || user.role !== 'seeker' || !user.seekerId) { showToast({ variant: 'error', title: 'Please log in', description: 'Log in as a candidate to apply.' }); navigate('/login'); return }
                      setBusyJobId(j.id)
                      try {
                        const res = await applyToJob({ jobId: j.id, seekerId: user.seekerId })
                        if (res.ok) {
                          setJobs(prev => prev.map(x => x.id===j.id ? { ...x, applicants: res.applicants } : x))
                          showToast({ variant: 'success', title: 'Applied', description: res.message || 'Application submitted successfully.' })
                        } else {
                          showToast({ variant: 'error', title: 'Not eligible', description: res.message || 'Your profile does not match required skills yet.' })
                        }
                      } finally {
                        setBusyJobId(null)
                      }
                    }}>Apply</Button>
                  </div>
                ))}
                {!recommendFromResume.length && (
                  <div className="text-xs text-slate-500">Upload a resume to see recommendations.</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Companies</CardTitle>
              <CardDescription>Discover teams hiring across industries and locations.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {companies.map(c => (
                  <div key={c.id} className="border border-slate-200 rounded-lg p-3 bg-white">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded bg-slate-100 flex items-center justify-center text-xs font-semibold">
                        {c.name.split(' ').map(w=>w[0]).slice(0,2).join('')}
                      </div>
                      <div>
                        <div className="text-sm font-medium">{c.name}</div>
                        <div className="text-xs text-slate-500">{c.industry} • {c.location}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>AI Profile Content Critique</CardTitle>
              <CardDescription>Structured feedback grouped by severity.</CardDescription>
            </CardHeader>
            <CardContent>
              <AICritique />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Available Jobs</CardTitle>
            <CardDescription>Browse roles and apply instantly.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-3 grid md:grid-cols-3 gap-2">
              <input className="rounded-md border border-slate-300 px-3 py-2" placeholder="Search by title, company, location or tag" value={q} onChange={e=>setQ(e.target.value)} />
              <select className="rounded-md border border-slate-300 px-3 py-2 bg-white" value={tag} onChange={e=>setTag(e.target.value)}>
                <option value="">All tags</option>
                {allTags.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <div className="text-sm text-slate-500 self-center">Showing {filteredJobs.length} of {jobs.length} jobs</div>
            </div>
            <div className="space-y-3">
              {filteredJobs.map(j => (
                <div key={j.id} className="border border-slate-200 rounded-lg p-3 bg-white flex items-center justify-between gap-3 transition hover:shadow-sm">
                  <div>
                    <div className="text-sm font-semibold">{j.title}</div>
                    <div className="text-xs text-slate-600">{companyById[j.companyId]?.name ?? 'Company'} • {j.location}</div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {j.tags.map(t => <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200">{t}</span>)}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-xs text-slate-500">{j.applicants} applicants</div>
                    <Button disabled={busyJobId===j.id} onClick={async ()=>{
                      try {
                        if (!user || user.role !== 'seeker' || !user.seekerId) {
                          showToast({ variant: 'error', title: 'Please log in', description: 'Log in as a candidate to apply.' })
                          navigate('/login')
                          return
                        }
                        setBusyJobId(j.id)
                        const res = await applyToJob({ jobId: j.id, seekerId: user.seekerId })
                        if (res.ok) {
                          setJobs(prev => prev.map(x => x.id===j.id ? { ...x, applicants: res.applicants } : x))
                          showToast({ variant: 'success', title: 'Applied', description: res.message || 'Application submitted successfully.' })
                        } else {
                          showToast({ variant: 'error', title: 'Not eligible', description: res.message || 'Your profile does not match required skills yet.' })
                        }
                      } finally {
                        setBusyJobId(null)
                      }
                    }}>Apply</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Section>
  )
}
