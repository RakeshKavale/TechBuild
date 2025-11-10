export async function callCritique(summary: string) {
  const res = await fetch('/api/ai/critique', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ summary }),
  })
  if (!res.ok) throw new Error('Bad response')
  return res.json() as Promise<{ items: { field: string; message: string; severity: 'Good'|'Needs Work'|'Critical' }[] }>
}

export async function callGenerateJD(input: { title: string; location: string }) {
  const res = await fetch('/api/ai/generate_jd', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw new Error('Bad response')
  return res.json() as Promise<{ content: string }>
}

export type Stats = { companies: number; jobs: number; job_seekers: number; applications_last_30d: number }
export async function fetchStats() {
  const res = await fetch('/api/stats')
  if (!res.ok) throw new Error('Bad response')
  return res.json() as Promise<Stats>
}

export type Company = { id: number; name: string; logo?: string | null; industry: string; location: string }
export async function fetchCompanies() {
  const res = await fetch('/api/companies')
  if (!res.ok) throw new Error('Bad response')
  return res.json() as Promise<Company[]>
}

export type Job = { id: number; title: string; companyId: number; location: string; tags: string[]; applicants: number }
export async function fetchJobs() {
  const res = await fetch('/api/jobs')
  if (!res.ok) throw new Error('Bad response')
  return res.json() as Promise<Job[]>
}

export type JobSeeker = { id: number; name: string; experienceYears: number; skills: string[]; resumeSummary: string }
export async function fetchJobSeekers() {
  const res = await fetch('/api/job_seekers')
  if (!res.ok) throw new Error('Bad response')
  return res.json() as Promise<JobSeeker[]>
}

export async function applyToJob(input: { jobId: number; seekerId: number }) {
  const res = await fetch('/api/apply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw new Error('Bad response')
  return res.json() as Promise<{ ok: boolean; applicants: number; message?: string }>
}

export async function createJob(input: { title: string; companyId?: number; companyName?: string; location: string; tags: string[] }) {
  const res = await fetch('/api/jobs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw new Error('Bad response')
  return res.json() as Promise<{ id: number }>
}

export type MatchItem = { seekerId: number; name: string; score: number; reason: string }
export async function matchBest(jobId: number, top = 5) {
  const res = await fetch(`/api/match_best?jobId=${jobId}&top=${top}`)
  if (!res.ok) throw new Error('Bad response')
  return res.json() as Promise<MatchItem[]>
}

export async function profileSuggestions(input: { headline: string; summary: string; skills: string[]; work: { role: string; description: string }[] }) {
  const res = await fetch('/api/ai/profile_suggestions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw new Error('Bad response')
  return res.json() as Promise<{ suggestions: { field: string; message: string }[]; score: number }>
}

export type AuthUser = { id: number; role: 'seeker'|'recruiter'; name: string; email: string; companyId?: number|null; seekerId?: number|null }
export async function apiSignup(input: { role: 'seeker'|'recruiter'; name: string; email: string; password: string; companyId?: number|null }) {
  const res = await fetch('/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw new Error('Bad response')
  return res.json() as Promise<AuthUser>
}
export async function apiLogin(input: { email: string; password: string }) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw new Error('Bad response')
  return res.json() as Promise<AuthUser|null>
}

export async function fetchApplications(seekerId: number) {
  const res = await fetch(`/api/applications?seekerId=${seekerId}`)
  if (!res.ok) throw new Error('Bad response')
  return res.json() as Promise<{ jobId: number; seekerId: number; ts: number }[]>
}
