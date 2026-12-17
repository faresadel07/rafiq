import { BookOpen, Briefcase, Code2, Heart, Mic, Trophy } from 'lucide-react'
import type { CampusEvent } from '../data'

export function EventIcon({ name, size = 28 }: { name: CampusEvent['icon']; size?: number }) {
  const P = { trophy: Trophy, briefcase: Briefcase, mic: Mic, heart: Heart, code: Code2, book: BookOpen }[name]
  return <P size={size} strokeWidth={1.8} />
}

// Simple QR-like seal used as the app mark (not a university logo).
export function AppMark({ size = 36, inverse = false }: { size?: number; inverse?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden>
      <rect width="36" height="36" rx="10" fill={inverse ? '#fff' : 'var(--accent)'} />
      <path d="M10 25V11h3.2v5.6h9.6V11H26v14h-3.2v-5.6h-9.6V25z" fill={inverse ? '#a31e23' : '#fff'} />
    </svg>
  )
}
