import type { HTMLAttributes } from 'react'
import { twMerge } from 'tailwind-merge'
import { clsx } from 'clsx'

export function Section({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={twMerge(clsx('space-y-6', className))} {...props} />
}
