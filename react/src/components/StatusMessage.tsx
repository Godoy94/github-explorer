import type { ReactNode } from 'react'

interface Props {
  icon: string
  title: string
  children?: ReactNode
  tone?: 'neutral' | 'error'
  testId?: string
}

export function StatusMessage({ icon, title, children, tone = 'neutral', testId }: Props) {
  const isError = tone === 'error'
  return (
    <div
      role={isError ? 'alert' : 'status'}
      data-testid={testId}
      className={`rounded-2xl p-8 text-center ${isError ? 'bg-red-50 text-red-900 ring-1 ring-red-200' : 'bg-white text-slate-700 ring-1 ring-slate-200'}`}
    >
      <p className="text-5xl" aria-hidden="true">{icon}</p>
      <p className="mt-3 text-lg font-semibold">{title}</p>
      {children && <div className="mt-2 text-sm">{children}</div>}
    </div>
  )
}
