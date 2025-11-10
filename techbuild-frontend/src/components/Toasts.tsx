import { useEffect } from 'react'
import { useUIStore } from '../store/ui'

export default function Toasts() {
  const { toasts, dismissToast } = useUIStore()
  useEffect(() => {
    const timers = toasts.map(t => setTimeout(() => dismissToast(t.id), t.durationMs ?? 4000))
    return () => { timers.forEach(clearTimeout) }
  }, [toasts, dismissToast])

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map(t => (
        <div key={t.id} className={`pointer-events-auto min-w-64 max-w-96 rounded-lg border px-4 py-3 shadow-sm bg-white ${
          t.variant==='success' ? 'border-emerald-300' : t.variant==='error' ? 'border-red-300' : 'border-slate-200'
        }`}>
          <div className="text-sm font-medium">{t.title}</div>
          {t.description && <div className="text-xs text-slate-600 mt-0.5">{t.description}</div>}
        </div>
      ))}
    </div>
  )
}
