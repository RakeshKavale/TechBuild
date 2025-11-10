export type CritiqueItem = {
  field: string
  message: string
  severity: 'Good' | 'Needs Work' | 'Critical'
}

export async function mockCritiqueProfile(summary: string): Promise<{ items: CritiqueItem[] }>{
  await new Promise((r) => setTimeout(r, 5000))
  const base: CritiqueItem[] = [
    { field: 'Summary', message: 'Clear impact statements present.', severity: 'Good' },
    { field: 'Summary', message: 'Consider quantifying achievements with metrics.', severity: 'Needs Work' },
    { field: 'Summary', message: 'Avoid buzzwords without context.', severity: 'Needs Work' },
    { field: 'Summary', message: 'Missing targeted keywords for your desired role.', severity: 'Critical' },
  ]
  if (!summary || summary.length < 40) {
    base.push({ field: 'Summary', message: 'Summary too short to assess seniority.', severity: 'Critical' })
  }
  return { items: base }
}

export type GenerateJDInput = { title: string; location: string }
export async function mockGenerateJD(input: GenerateJDInput): Promise<{ content: string }>{
  await new Promise((r) => setTimeout(r, 5000))
  return {
    content: `About the role\n\nWe are hiring a ${input.title} in ${input.location}. You will build features end-to-end, collaborate with product and design, and contribute to quality and reliability.\n\nResponsibilities\n- Own features across the stack\n- Write clean, testable code\n- Collaborate in reviews and planning\n\nRequirements\n- 3+ years in similar role\n- Strong fundamentals\n- Excellent communication`
  }
}
