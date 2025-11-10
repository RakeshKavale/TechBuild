import { useEffect, useMemo, useState } from 'react'
import { fetchApplications, fetchJobs, type Job } from '../lib/api'
import { useAuth } from '../store/auth'
import { Section } from '../components/ui/Section'

export default function Applications() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState<Job[]>([])
  const [apps, setApps] = useState<{ jobId: number; seekerId: number; ts: number }[]>([])

  useEffect(() => {
    if (!user?.seekerId) return
    let mounted = true
    Promise.all([fetchJobs(), fetchApplications(user.seekerId)])
      .then(([j, a]) => { if (!mounted) return; setJobs(j); setApps(a) })
    return () => { mounted = false }
  }, [user?.seekerId])

  const jobById = useMemo(() => Object.fromEntries(jobs.map(j => [j.id, j])), [jobs])

  if (!user?.seekerId) return (
    <Section>
      <h1 className="text-2xl font-semibold">My Applications</h1>
      <p className="text-slate-600">Log in as a job seeker to view your applications.</p>
    </Section>
  )

  return (
    <Section className="space-y-4">
      <h1 className="text-2xl font-semibold">My Applications</h1>
      <div className="grid gap-3">
        {apps.length === 0 && (
          <div className="text-sm text-slate-500">No applications yet.</div>
        )}
        {apps.map(a => {
          const j = jobById[a.jobId]
          return (
            <div key={`${a.jobId}-${a.ts}`} className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="text-sm font-semibold">{j?.title ?? 'Job'}{j ? '' : ` (#${a.jobId})`}</div>
              <div className="text-xs text-slate-600">Applied on {new Date(a.ts*1000).toLocaleString()}</div>
            </div>
          )
        })}
      </div>
    </Section>
  )
}
