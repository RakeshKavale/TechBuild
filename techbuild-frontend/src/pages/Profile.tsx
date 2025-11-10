import { Section } from '../components/ui/Section'
import { useAuth } from '../store/auth'

export default function Profile() {
  const { user } = useAuth()
  return (
    <Section className="space-y-4">
      <h1 className="text-2xl font-semibold">Profile</h1>
      {!user && <p className="text-slate-600">Please log in to view your profile.</p>}
      {user && (
        <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-2">
          <div className="text-sm"><span className="font-medium">Name:</span> {user.name}</div>
          <div className="text-sm"><span className="font-medium">Email:</span> {user.email}</div>
          <div className="text-sm"><span className="font-medium">Role:</span> {user.role}</div>
          {user.role==='recruiter' && <div className="text-sm"><span className="font-medium">Company ID:</span> {user.companyId ?? '—'}</div>}
          {user.role==='seeker' && <div className="text-sm"><span className="font-medium">Seeker ID:</span> {user.seekerId ?? '—'}</div>}
        </div>
      )}
    </Section>
  )
}
