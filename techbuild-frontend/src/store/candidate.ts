import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type WorkExp = {
  id: string
  company: string
  role: string
  start: string
  end: string
  description: string
}

export type CandidateProfile = {
  name: string
  email: string
  headline: string
  summary: string
  skills: string[]
  work: WorkExp[]
}

export type QuizQuestion = {
  id: string
  prompt: string
  options: string[]
  answerIndex: number
}

export type QuizState = {
  questions: QuizQuestion[]
  durationSec: number
  startedAt?: number
  current: number
  selected: Record<string, number | undefined>
  completed: boolean
}

type CandidateState = {
  profile: CandidateProfile
  updateProfile: (patch: Partial<CandidateProfile>) => void
  addWork: () => void
  removeWork: (id: string) => void
  updateWork: (id: string, patch: Partial<WorkExp>) => void

  quiz: QuizState
  startQuiz: () => void
  selectOption: (qid: string, index: number) => void
  nextQuestion: () => void
  prevQuestion: () => void
  finishQuiz: () => void
  score: () => { correct: number; total: number; percent: number }
}

const sampleQuestions: QuizQuestion[] = [
  {
    id: 'q1',
    prompt: 'What is the time complexity of binary search?',
    options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'],
    answerIndex: 1,
  },
  {
    id: 'q2',
    prompt: 'Which HTTP method is idempotent?',
    options: ['POST', 'PUT', 'PATCH', 'CONNECT'],
    answerIndex: 1,
  },
  {
    id: 'q3',
    prompt: 'In React, what hook is used for state?',
    options: ['useMemo', 'useEffect', 'useState', 'useRef'],
    answerIndex: 2,
  },
]

export const useCandidateStore = create<CandidateState>()(persist((set, get) => ({
  profile: {
    name: '',
    email: '',
    headline: '',
    summary: '',
    skills: [],
    work: [
      { id: crypto.randomUUID(), company: '', role: '', start: '', end: '', description: '' },
    ],
  },
  updateProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
  addWork: () => set((s) => ({ profile: { ...s.profile, work: [...s.profile.work, { id: crypto.randomUUID(), company: '', role: '', start: '', end: '', description: '' }] } })),
  removeWork: (id) => set((s) => ({ profile: { ...s.profile, work: s.profile.work.filter(w => w.id !== id) } })),
  updateWork: (id, patch) => set((s) => ({ profile: { ...s.profile, work: s.profile.work.map(w => w.id === id ? { ...w, ...patch } : w) } })),

  quiz: {
    questions: sampleQuestions,
    durationSec: 60 * 5,
    current: 0,
    selected: {},
    completed: false,
  },
  startQuiz: () => set((s) => ({ quiz: { ...s.quiz, startedAt: Date.now(), completed: false, current: 0, selected: {} } })),
  selectOption: (qid, index) => set((s) => ({ quiz: { ...s.quiz, selected: { ...s.quiz.selected, [qid]: index } } })),
  nextQuestion: () => set((s) => ({ quiz: { ...s.quiz, current: Math.min(s.quiz.current + 1, s.quiz.questions.length - 1) } })),
  prevQuestion: () => set((s) => ({ quiz: { ...s.quiz, current: Math.max(s.quiz.current - 1, 0) } })),
  finishQuiz: () => set((s) => ({ quiz: { ...s.quiz, completed: true } })),
  score: () => {
    const { questions, selected } = get().quiz
    const correct = questions.reduce((acc, q) => acc + ((selected[q.id] === q.answerIndex) ? 1 : 0), 0)
    const total = questions.length
    const percent = total ? Math.round((correct / total) * 100) : 0
    return { correct, total, percent }
  },
}), { name: 'candidate', partialize: (s) => ({ profile: s.profile }) }))
