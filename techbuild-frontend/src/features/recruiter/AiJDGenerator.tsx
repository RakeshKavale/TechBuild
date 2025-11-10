import { useState } from 'react'
import { callGenerateJD } from '../../lib/api'
import { useRecruiterStore } from '../../store/recruiter'

export default function AiJDGenerator() {
  const { job, updateJob } = useRecruiterStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const disabled = !job.title || !job.location

  const run = async () => {
    if (disabled) return
    setLoading(true)
    setError(null)
    try {
      const res = await callGenerateJD({ title: job.title, location: job.location })
      updateJob({ description: res.content })
    } catch (e) {
      setError('Failed to generate description. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">AI Job Description Generator</h3>
        <button onClick={run} disabled={loading || disabled} className="px-3 py-1.5 rounded-md bg-slate-900 text-white disabled:opacity-50">
          {loading ? 'Generating…' : 'Generate'}
        </button>
      </div>
      <p className="text-sm text-slate-600">Provide Title and Location, then auto-fill a professional job description. Simulates a slow API with loading UI.</p>
      {disabled && <p className="text-xs text-amber-700">Enter Title and Location to enable generation.</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {loading && (
        <div className="h-1 w-full bg-slate-100 overflow-hidden rounded">
          <div className="h-full w-1/3 bg-slate-900 animate-[progress_1.2s_ease-in-out_infinite]" />
        </div>
      )}
      <style>{`@keyframes progress {0%{transform:translateX(-100%)} 50%{transform:translateX(50%)} 100%{transform:translateX(200%)}}`}</style>
    </div>
  )
}
