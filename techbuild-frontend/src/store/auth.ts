import { create } from 'zustand'

export type AuthUser = { id: number; role: 'seeker'|'recruiter'; name: string; email: string; companyId?: number|null; seekerId?: number|null }

type AuthState = {
  user: AuthUser | null
  login: (u: AuthUser) => void
  logout: () => void
}

const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_user') : null
const initial: AuthUser | null = saved ? JSON.parse(saved) : null

export const useAuth = create<AuthState>((set) => ({
  user: initial,
  login: (u) => set(() => { localStorage.setItem('auth_user', JSON.stringify(u)); return { user: u } }),
  logout: () => set(() => { localStorage.removeItem('auth_user'); return { user: null } }),
}))
