import { motion, AnimatePresence } from 'motion/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useStore } from '../store'

export function LargeTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="flex items-end justify-between px-5 pb-2 pt-3">
      <div>
        {sub && <div className="text-[13px] font-medium text-label2">{sub}</div>}
        <h1 className="text-[32px] font-bold leading-tight tracking-tight">{title}</h1>
      </div>
      {right}
    </div>
  )
}

export function PageBar({ title }: { title: string }) {
  const { pop } = useStore()
  return (
    <div className="glass sticky top-0 z-20 flex h-12 items-center border-b border-sep px-2">
      <button onClick={pop} className="press flex items-center gap-0.5 px-2 py-1 text-[17px] text-accent">
        <ChevronRight size={24} strokeWidth={2.4} />
        رجوع
      </button>
      <div className="pointer-events-none absolute inset-x-0 truncate px-24 text-center text-[17px] font-semibold">{title}</div>
    </div>
  )
}

export function Section({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children: ReactNode }) {
  return (
    <section className="mt-6">
      <div className="mb-2 flex items-baseline justify-between px-5">
        <h2 className="text-[20px] font-bold tracking-tight">{title}</h2>
        {action && (
          <button onClick={onAction} className="press text-[15px] font-medium text-accent">
            {action}
          </button>
        )}
      </div>
      {children}
    </section>
  )
}

export function Group({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-4 overflow-hidden rounded-2xl bg-card ${className}`}>{children}</div>
}

export function Row({
  icon,
  iconBg,
  title,
  sub,
  value,
  onClick,
  chevron = true,
  danger,
}: {
  icon?: ReactNode
  iconBg?: string
  title: ReactNode
  sub?: ReactNode
  value?: ReactNode
  onClick?: () => void
  chevron?: boolean
  danger?: boolean
}) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag onClick={onClick} className={`group flex w-full items-center gap-3 ps-4 text-start ${onClick ? 'active:bg-fill' : ''}`}>
      {icon && (
        <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] text-white" style={{ background: iconBg ?? 'var(--accent)' }}>
          {icon}
        </span>
      )}
      <span className="flex min-h-[48px] flex-1 items-center gap-2 border-b border-sep py-2.5 pe-4 group-last:border-b-0">
        <span className="flex-1">
          <span className={`block text-[16px] ${danger ? 'text-red' : ''}`}>{title}</span>
          {sub && <span className="mt-0.5 block text-[13px] text-label2">{sub}</span>}
        </span>
        {value && <span className="text-[15px] text-label2">{value}</span>}
        {onClick && chevron && <ChevronLeft size={18} className="text-label3" />}
      </span>
    </Tag>
  )
}

export function Pill({ children, tone = 'accent' }: { children: ReactNode; tone?: 'accent' | 'red' | 'orange' | 'gray' | 'white' }) {
  const map = {
    accent: 'bg-accent-soft text-accent',
    red: 'bg-red/15 text-red',
    orange: 'bg-orange/15 text-orange',
    gray: 'bg-fill2 text-label2',
    white: 'bg-white text-ink',
  }
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold ${map[tone]}`}>{children}</span>
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="absolute inset-0 z-40 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 z-50 max-h-[92%] overflow-y-auto rounded-t-[28px] bg-bg pb-[max(env(safe-area-inset-bottom),20px)] no-scrollbar"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => {
              if (i.offset.y > 120 || i.velocity.y > 600) onClose()
            }}
          >
            <div className="sticky top-0 z-10 bg-bg pt-2">
              <div className="mx-auto h-1.5 w-10 rounded-full bg-label3" />
              <div className="flex items-center justify-between px-5 pb-2 pt-3">
                <h3 className="text-[20px] font-bold">{title}</h3>
                <button onClick={onClose} className="press flex h-8 w-8 items-center justify-center rounded-full bg-fill2 text-label2" aria-label="إغلاق">
                  <X size={18} strokeWidth={2.5} />
                </button>
              </div>
            </div>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export function Ring({ value, size = 120, stroke = 12, color = 'var(--accent)', children }: { value: number; size?: number; stroke?: number; color?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--fill2)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - Math.min(1, value)) }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

export function Bar({ value, color = 'var(--accent)' }: { value: number; color?: string }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-fill2">
      <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${Math.min(100, value * 100)}%` }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
    </div>
  )
}

export function DemoNote() {
  return <p className="mx-6 mt-6 text-center text-[12px] leading-relaxed text-label3">نسخة تجريبية. كل البيانات المعروضة وهمية ومش من أنظمة الجامعة.</p>
}
