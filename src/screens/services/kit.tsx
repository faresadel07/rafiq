// Small building blocks shared by the service screens.
import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { CheckCircle2 } from 'lucide-react'

export function Head({ children }: { children: ReactNode }) {
  return <div className="mb-1.5 mt-6 px-8 text-[13px] font-semibold text-label2">{children}</div>
}

export function Note({ children, tone = 'plain' }: { children: ReactNode; tone?: 'plain' | 'accent' | 'warn' }) {
  const cls = tone === 'accent' ? 'bg-accent-soft' : tone === 'warn' ? 'bg-orange/12' : 'bg-card text-label2'
  return <div className={`mx-4 rounded-2xl p-4 text-[15px] leading-relaxed ${cls}`}>{children}</div>
}

export function Done({ title, sub, children }: { title: string; sub: ReactNode; children?: ReactNode }) {
  return (
    <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mx-4 mt-4 flex flex-col items-center rounded-[24px] bg-card px-6 py-10 text-center">
      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1, damping: 12 }}>
        <CheckCircle2 size={60} className="text-green" />
      </motion.span>
      <div className="mt-3 text-[20px] font-bold">{title}</div>
      <div className="mt-1 text-[15px] leading-relaxed text-label2">{sub}</div>
      {children}
    </motion.div>
  )
}

export const BIG =
  'press mx-4 mt-4 flex w-[calc(100%-2rem)] items-center justify-center gap-2 rounded-2xl bg-accent py-3.5 text-[17px] font-semibold text-white disabled:opacity-40'

export function Seg<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="mx-4 flex rounded-[10px] bg-fill2 p-0.5">
      {options.map(([k, l]) => (
        <button key={k} onClick={() => onChange(k)} className={`flex-1 rounded-[8px] py-1.5 text-[14px] font-semibold transition-colors ${value === k ? 'bg-card shadow-sm' : 'text-label2'}`}>
          {l}
        </button>
      ))}
    </div>
  )
}

export function Stat({ label, value, sub, dark }: { label: string; value: ReactNode; sub?: ReactNode; dark?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 ${dark ? 'bg-ink text-white' : 'bg-card'}`}>
      <div className={`text-[13px] ${dark ? 'text-white/60' : 'text-label2'}`}>{label}</div>
      <div className="num mt-1 text-[28px] font-bold leading-tight">{value}</div>
      {sub && <div className={`text-[13px] ${dark ? 'text-white/70' : 'text-label2'}`}>{sub}</div>}
    </div>
  )
}

export const inputCls = 'w-full rounded-xl bg-card px-4 py-3 text-[16px] outline-none ring-accent/40 placeholder:text-label3 focus:ring-2'
