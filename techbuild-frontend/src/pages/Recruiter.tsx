import AiJDGenerator from '../features/recruiter/AiJDGenerator'
import { useEffect, useMemo, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { fetchCompanies, fetchJobs, type Company, type Job, createJob } from '../lib/api'
import { useUIStore } from '../store/ui'
import { useRecruiterStore } from '../store/recruiter'

export default function Recruiter() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const { job, updateJob } = useRecruiterStore()
  const [companyName, setCompanyName] = useState('')
  const [tags, setTags] = useState('')
  const [creating, setCreating] = useState(false)
  const { showToast } = useUIStore()
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editLocation, setEditLocation] = useState('')
  const [editTags, setEditTags] = useState('')

  useEffect(() => {
    let mounted = true
    Promise.all([fetchCompanies(), fetchJobs()])
      .then(([c, j]) => { if (!mounted) return; setCompanies(c); setJobs(j) })
      .finally(() => { if (mounted) setLoading(false) })
    return () => { mounted = false }
  }, [])

  useMemo(() => companies.length + jobs.length, [companies, jobs])

  const tagVocabulary = useMemo(() => Array.from(new Set(jobs.flatMap(j => j.tags.map(t => t.toLowerCase())))), [jobs])
  const extractTagsFromDescription = () => {
    const text = (job.description || '').toLowerCase()
    if (!text) return
    const picked = tagVocabulary.filter(t => text.includes(t)).slice(0, 6)
    setTags(picked.join(', '))
  }
  const tagList = useMemo(() => tags.split(',').map(s=>s.trim()).filter(Boolean), [tags])
  const addTag = (t: string) => {
    if (!t) return
    const set = new Set(tagList.map(x=>x.toLowerCase()))
    if (set.has(t.toLowerCase())) return
    const next = [...tagList, t]
    setTags(next.join(', '))
  }

  const onCreate = async () => {
    if (!job.title || !job.location || !companyName.trim()) return
    setCreating(true)
    try {
      await createJob({ title: job.title, companyName: companyName.trim(), location: job.location, tags: tags.split(',').map(s=>s.trim()).filter(Boolean) })
      showToast({ variant: 'success', title: 'Job posted', description: 'Your job has been created.' })
      // refresh jobs list optimistically
      const refreshed = await fetchJobs()
      setJobs(refreshed)
    } finally {
      setCreating(false)
    }
  }

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Recruiter Workspace</h1>
        <p className="text-slate-600">Generate a professional JD with AI, auto-fill details, and post the job—all in one place.</p>
      </header>
      <div className="space-y-6">
        <AiJDGenerator />
        <Card>
          <CardHeader>
            <CardTitle>Post a Job</CardTitle>
            <CardDescription>Keep it simple: Title, Company, Location, optional AI Description and Tags.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              <div>
                <label className="block text-sm font-medium">Title</label>
                <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" value={job.title} onChange={e=>updateJob({ title: e.target.value })} />
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium">Company</label>
                  <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" placeholder="Type company name" value={companyName} onChange={e=>setCompanyName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium">Location</label>
                  <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" value={job.location} onChange={e=>updateJob({ location: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium">AI Description</label>
                <textarea className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 h-40" value={job.description} onChange={e=>updateJob({ description: e.target.value })} placeholder="Use the AI generator above to populate this." />
              </div>
              <div>
                <label className="block text-sm font-medium">Tags (comma separated)</label>
                <div className="flex items-center gap-2">
                  <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" value={tags} onChange={e=>setTags(e.target.value)} placeholder="React, TypeScript, FastAPI" />
                  <Button type="button" onClick={extractTagsFromDescription} title="Extract from AI description">Auto</Button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {tagList.map(t => (
                    <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200">{t}</span>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {tagVocabulary.filter(t=>!tagList.map(x=>x.toLowerCase()).includes(t)).slice(0,6).map(t => (
                    <button key={t} onClick={()=>addTag(t)} className="text-[10px] px-2 py-0.5 rounded-full border border-slate-200 hover:bg-slate-100">+ {t}</button>
                  ))}
                </div>
                <p className="text-xs text-slate-500 mt-1">Tip: Use Auto or click suggestions to add tags.</p>
              </div>
              <div className="text-right">
                <Button onClick={onCreate} disabled={creating || !job.title || !companyName.trim() || !job.location}>{creating ? 'Posting…' : 'Post Job'}</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>My Job Posts</CardTitle>
            <CardDescription>Recently posted jobs. This demo lists all jobs for simplicity.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {loading && (
                <>
                  {[1,2,3].map(i => (
                    <div key={i} className="rounded-lg border border-slate-200 p-3 bg-white animate-pulse">
                      <div className="h-4 w-40 bg-slate-200 rounded mb-2" />
                      <div className="h-3 w-64 bg-slate-200 rounded mb-2" />
                      <div className="h-6 w-full bg-slate-100 rounded" />
                    </div>
                  ))}
                </>
              )}
              {!loading && jobs.map(j=> (
                <div key={j.id} className="rounded-lg border border-slate-200 p-3 bg-white flex items-center justify-between gap-3">
                  {editingId===j.id ? (
                    <>
                      <div className="flex-1 space-y-2">
                        <input className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" value={editTitle} onChange={e=>setEditTitle(e.target.value)} />
                        <div className="grid md:grid-cols-2 gap-2">
                          <input className="rounded-md border border-slate-300 px-3 py-2 text-sm" value={editLocation} onChange={e=>setEditLocation(e.target.value)} />
                          <input className="rounded-md border border-slate-300 px-3 py-2 text-sm" value={editTags} onChange={e=>setEditTags(e.target.value)} placeholder="tags, comma, separated" />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" onClick={()=>{
                          const list = editTags.split(',').map(s=>s.trim()).filter(Boolean)
                          setJobs(prev => prev.map(x => x.id===j.id ? { ...x, title: editTitle, location: editLocation, tags: list } : x))
                          setEditingId(null)
                          showToast({ variant: 'success', title: 'Job updated', description: 'Changes saved locally for demo.' })
                        }}>Save</Button>
                        <Button variant="secondary" size="sm" onClick={()=>setEditingId(null)}>Cancel</Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <div className="text-sm font-semibold">{j.title}</div>
                        <div className="text-xs text-slate-600">{(companies.find(c=>c.id===j.companyId)?.name ?? companyName) || 'Company'} • {j.location}</div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {j.tags.map(t => <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200">{t}</span>)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-xs text-slate-500 mr-2">{j.applicants} applicants</div>
                        <Button variant="secondary" size="sm" onClick={()=>{
                          setEditingId(j.id)
                          setEditTitle(j.title)
                          setEditLocation(j.location)
                          setEditTags(j.tags.join(', '))
                        }}>Edit</Button>
                        <Button size="sm" onClick={()=>{
                          if (!confirm('Delete this job locally?')) return
                          setJobs(prev => prev.filter(x => x.id !== j.id))
                          showToast({ variant: 'success', title: 'Job deleted', description: 'Removed from the local list.' })
                        }}>Delete</Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
              {!jobs.length && (
                <div className="text-sm text-slate-500">No jobs yet. Create your first post above.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
