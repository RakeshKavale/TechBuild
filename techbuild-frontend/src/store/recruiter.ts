import { create } from 'zustand'

export type Applicant = {
  id: string
  name: string
  role: string
  experience: string
}

export type Stage = 'New' | 'Screening' | 'Interview' | 'Offer' | 'Hired'

type KanbanState = Record<Stage, Applicant[]>

type JobForm = {
  title: string
  company: string
  location: string
  salaryRange: string
  type: 'Full-time' | 'Part-time' | 'Contract' | ''
  description: string
}

type RecruiterState = {
  kanban: KanbanState
  moveApplicant: (id: string, from: Stage, to: Stage, index?: number) => void
  setKanban: (next: KanbanState) => void

  job: JobForm
  updateJob: (patch: Partial<JobForm>) => void
  resetJob: () => void
}

const initialKanban: KanbanState = {
  New: [
    { id: crypto.randomUUID(), name: 'Aisha Khan', role: 'Frontend Engineer', experience: '3y' },
    { id: crypto.randomUUID(), name: 'Ravi Patel', role: 'Fullstack Developer', experience: '5y' },
  ],
  Screening: [
    { id: crypto.randomUUID(), name: 'Mei Lin', role: 'UI Engineer', experience: '4y' },
  ],
  Interview: [],
  Offer: [],
  Hired: [],
}

const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('kanban') : null
const startKanban = saved ? JSON.parse(saved) as KanbanState : initialKanban

export const useRecruiterStore = create<RecruiterState>((set) => ({
  kanban: startKanban,
  moveApplicant: (id, from, to, index) => set((s) => {
    if (from === to) {
      const list = [...s.kanban[to]]
      const currentIndex = list.findIndex(a => a.id === id)
      if (currentIndex === -1) return { kanban: s.kanban }
      const [item] = list.splice(currentIndex, 1)
      list.splice(index ?? currentIndex, 0, item)
      const next = { ...s.kanban, [to]: list }
      localStorage.setItem('kanban', JSON.stringify(next))
      return { kanban: next }
    }
    const fromList = s.kanban[from].filter(a => a.id !== id)
    const moved = s.kanban[from].find(a => a.id === id)
    if (!moved) return { kanban: s.kanban }
    const toList = [...s.kanban[to]]
    toList.splice(index ?? toList.length, 0, moved)
    const next = { ...s.kanban, [from]: fromList, [to]: toList }
    localStorage.setItem('kanban', JSON.stringify(next))
    return { kanban: next }
  }),
  setKanban: (next) => set(() => { localStorage.setItem('kanban', JSON.stringify(next)); return { kanban: next } }),

  job: { title: '', company: '', location: '', salaryRange: '', type: '', description: '' },
  updateJob: (patch) => set((s) => ({ job: { ...s.job, ...patch } })),
  resetJob: () => set(() => ({ job: { title: '', company: '', location: '', salaryRange: '', type: '', description: '' } })),
}))
