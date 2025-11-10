import { useState } from 'react'
import { callCritique } from '../../lib/api'
type CritiqueItem = { field: string; message: string; severity: 'Good' | 'Needs Work' | 'Critical' }
import { useCandidateStore } from '../../store/candidate'
import { useUIStore } from '../../store/ui'

function Group({ title, items, color }: { title: string; items: CritiqueItem[]; color: string }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <button onClick={()=>setOpen(o=>!o)} className="w-full flex items-center justify-between px-4 py-2">
        <span className="font-medium">{title} ({items.length})</span>
        <span className="text-xs text-slate-500">{open ? 'Hide' : 'Show'}</span>
      </button>
      {open && (
        <ul className="px-5 pb-3 space-y-2">
          {items.map((it, idx) => (
            <li key={idx} className={`text-sm ${color}`}>• {it.message}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function AICritique() {
  const { profile } = useCandidateStore()
  const { showToast } = useUIStore()
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<CritiqueItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const run = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await callCritique(profile.summary)
      setItems(res.items as any)
      showToast({ variant: 'success', title: 'Critique ready', description: 'AI feedback grouped by severity.' })
    } catch (e) {
      setError('Failed to get critique. Please try again.')
      showToast({ variant: 'error', title: 'Critique failed', description: 'Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const goods = (items||[]).filter(i=>i.severity==='Good')
  const needs = (items||[]).filter(i=>i.severity==='Needs Work')
  const crits = (items||[]).filter(i=>i.severity==='Critical')

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">AI Profile Content Critique</h3>
        <button disabled={loading} onClick={run} className="px-3 py-1.5 rounded-md bg-slate-900 text-white disabled:opacity-50">
          {loading ? 'Analyzing…' : 'Run Critique'}
        </button>
      </div>
      <p className="text-sm text-slate-600">Sends your profile summary for AI feedback and groups findings by severity.</p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {loading && (
        <div className="h-1 w-full bg-slate-100 overflow-hidden rounded">
          <div className="h-full w-1/3 bg-slate-900 animate-[progress_1.2s_ease-in-out_infinite]" />
        </div>
      )}
      {items && !loading && (
        <div className="grid md:grid-cols-3 gap-3">
          <Group title="Good" items={goods} color="text-emerald-700" />
          <Group title="Needs Work" items={needs} color="text-amber-700" />
          <Group title="Critical" items={crits} color="text-red-700" />
        </div>
      )}
      <style>{`@keyframes progress {0%{transform:translateX(-100%)} 50%{transform:translateX(50%)} 100%{transform:translateX(200%)}}`}</style>
    </div>
  )
}
