import { useForm, useFieldArray, FormProvider } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useCandidateStore } from '../../store/candidate'
import type { CandidateProfile } from '../../store/candidate'
import { useMemo, useState } from 'react'
import { useUIStore } from '../../store/ui'
import { Input, Textarea } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { profileSuggestions } from '../../lib/api'

const workSchema = z.object({
  id: z.string(),
  company: z.string().min(2, 'Company required'),
  role: z.string().min(2, 'Role required'),
  start: z.string().min(2, 'Start date required'),
  end: z.string(),
  description: z.string().min(10, 'Description too short'),
})

const profileSchema = z.object({
  name: z.string().min(2, 'Name required'),
  email: z.string().email('Invalid email'),
  headline: z.string().min(4, 'Headline required'),
  summary: z.string().min(20, 'Summary should be descriptive'),
  skills: z.array(z.string()).min(1, 'Add at least one skill'),
  work: z.array(workSchema).min(1, 'Add at least one experience'),
})

export default function ProfileWizard() {
  const { profile, updateProfile } = useCandidateStore()
  const [step, setStep] = useState(0)
  const { showToast } = useUIStore()
  const [aiLoading, setAiLoading] = useState(false)
  const [aiScore, setAiScore] = useState<number | null>(null)
  const [aiTips, setAiTips] = useState<{ field: string; message: string }[]>([])

  const methods = useForm<CandidateProfile>({
    defaultValues: profile,
    resolver: zodResolver(profileSchema),
    mode: 'onBlur',
  })

  const { control, handleSubmit, register, formState: { errors }, setValue, watch } = methods
  const { fields, append, remove } = useFieldArray({ control, name: 'work' })

  const currentStepValid = useMemo(() => {
    if (step === 0) return !errors.name && !errors.email
    if (step === 1) return !errors.headline && !errors.summary
    if (step === 2) return !errors.skills
    return Object.keys(errors.work ?? {}).length === 0
  }, [errors, step])

  const onSubmit = (data: CandidateProfile) => {
    updateProfile(data)
    showToast({ variant: 'success', title: 'Profile saved', description: 'Your profile was saved locally.' })
  }

  const addSkill = () => {
    const skills = watch('skills') || []
    setValue('skills', [...skills, ''])
  }

  const setSkill = (index: number, value: string) => {
    const skills = watch('skills') || []
    const next = skills.slice()
    next[index] = value
    setValue('skills', next)
  }

  const removeSkill = (index: number) => {
    const skills = watch('skills') || []
    const next = skills.slice()
    next.splice(index, 1)
    setValue('skills', next)
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="flex items-center gap-2 text-sm">
          <StepDot active={step>=0} label="Basic" />
          <StepSep />
          <StepDot active={step>=1} label="Summary" />
          <StepSep />
          <StepDot active={step>=2} label="Skills" />
          <StepSep />
          <StepDot active={step>=3} label="Experience" />
        </div>

        {step === 0 && (
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">Name</label>
              <Input className="mt-1" {...register('name')} />
              {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium">Email</label>
              <Input className="mt-1" {...register('email')} />
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium">Headline</label>
                <Input className="mt-1" {...register('headline')} />
                {errors.headline && <p className="text-xs text-red-600 mt-1">{errors.headline.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium">Summary</label>
                <Textarea rows={6} className="mt-1" {...register('summary')} />
                {errors.summary && <p className="text-xs text-red-600 mt-1">{errors.summary.message}</p>}
              </div>
              <div>
                <Button type="button" disabled={aiLoading} onClick={async ()=>{
                  try {
                    setAiLoading(true)
                    const data = {
                      headline: watch('headline') || '',
                      summary: watch('summary') || '',
                      skills: (watch('skills') || []).filter(Boolean),
                      work: (watch('work') || []).map(w => ({ role: w.role, description: w.description })),
                    }
                    const res = await profileSuggestions(data)
                    setAiScore(res.score)
                    setAiTips(res.suggestions)
                  } catch (e) {
                    showToast({ variant: 'error', title: 'AI suggestions failed', description: 'Using mock or try again later.' })
                  } finally {
                    setAiLoading(false)
                  }
                }}>Get AI Suggestions</Button>
                {aiScore!==null && <span className="ml-3 text-sm text-slate-600">Profile score: <span className="font-medium">{aiScore}/100</span></span>}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="text-sm font-medium">Suggestions</div>
              <div className="mt-2 space-y-2">
                {aiLoading ? (
                  <div className="text-xs text-slate-500">Analyzing your profile...</div>
                ) : aiTips.length === 0 ? (
                  <div className="text-xs text-slate-500">Click "Get AI Suggestions" to see tips to improve your profile.</div>
                ) : (
                  aiTips.map((t, i) => (
                    <div key={i} className="text-sm">
                      <span className="text-xs uppercase tracking-wide text-slate-500 mr-2">{t.field}</span>
                      <span>{t.message}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Skills</label>
              <button type="button" onClick={addSkill} className="text-sm px-2 py-1 rounded-md border border-slate-300 hover:bg-slate-50">Add</button>
            </div>
            <div className="space-y-2">
              {(watch('skills')||[]).map((s, i) => (
                <div key={i} className="flex gap-2">
                  <Input className="flex-1" value={s} onChange={e=>setSkill(i, e.target.value)} />
                  <Button type="button" variant="secondary" onClick={()=>removeSkill(i)}>Remove</Button>
                </div>
              ))}
            </div>
            {errors.skills && <p className="text-xs text-red-600">{(errors.skills as any).message}</p>}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Work Experience</label>
              <button type="button" onClick={()=>append({ id: crypto.randomUUID(), company:'', role:'', start:'', end:'', description:''})} className="text-sm px-2 py-1 rounded-md border border-slate-300 hover:bg-slate-50">Add</button>
            </div>
            {fields.map((f, idx) => (
              <div key={f.id} className="rounded-lg border border-slate-200 p-3 space-y-2 bg-slate-50">
                <div className="grid md:grid-cols-2 gap-2">
                  <Input placeholder="Company" {...register(`work.${idx}.company` as const)} />
                  <Input placeholder="Role" {...register(`work.${idx}.role` as const)} />
                  <Input placeholder="Start" {...register(`work.${idx}.start` as const)} />
                  <Input placeholder="End" {...register(`work.${idx}.end` as const)} />
                </div>
                <Textarea rows={3} placeholder="Description" {...register(`work.${idx}.description` as const)} />
                <div className="text-right">
                  <Button type="button" size="sm" variant="secondary" onClick={()=>remove(idx)}>Remove</Button>
                </div>
              </div>
            ))}
            {errors.work && <p className="text-xs text-red-600">Please complete work details</p>}
          </div>
        )}

        <div className="flex justify-between">
          <Button type="button" variant="secondary" disabled={step===0} onClick={()=>setStep(s=>s-1)}>Back</Button>
          {step < 3 ? (
            <Button type="button" disabled={!currentStepValid} onClick={()=>setStep(s=>s+1)}>Next</Button>
          ) : (
            <Button type="submit">Save Profile</Button>
          )}
        </div>
      </form>
    </FormProvider>
  )
}

function StepDot({ active, label }: { active: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`h-2.5 w-2.5 rounded-full ${active ? 'bg-slate-900' : 'bg-slate-300'}`}></div>
      <span className={`text-xs ${active ? 'text-slate-900' : 'text-slate-400'}`}>{label}</span>
    </div>
  )
}
function StepSep() { return <div className="h-px w-10 bg-slate-200" /> }
