import { create } from 'zustand'

export type Toast = {
  id: string
  title: string
  description?: string
  variant?: 'default' | 'success' | 'error'
  durationMs?: number
}

type UIState = {
  toasts: Toast[]
  showToast: (t: Omit<Toast, 'id'>) => void
  dismissToast: (id: string) => void
}

export const useUIStore = create<UIState>((set) => ({
  toasts: [],
  showToast: (t) => set((s) => ({ toasts: [...s.toasts, { id: crypto.randomUUID(), durationMs: 4000, variant: 'default', ...t }] })),
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}))
