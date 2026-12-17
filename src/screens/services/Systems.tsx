import { useState } from 'react'
import { ChevronRight, PlayCircle } from 'lucide-react'
import { courses, student, DAY_NAMES } from '../../data'
import { academicCalendar, assignments, mails, recordings } from '../../portal'
import { useStore } from '../../store'
import { Group, Row, Pill } from '../../components/ui'
import { daysBetween, parseDate, shortDate, fmt12 } from '../../lib/time'
import { Head, Note, Seg } from './kit'

const courseName = (code: string) => courses.find((c) => c.code === code)?.name ?? code

// ---------------- E-learning ----------------
export function Moodle() {
  const { clock, showToast } = useStore()
  const [seg, setSeg] = useState<'due' | 'rec'>('due')
  const [done, setDone] = useState<Record<string, boolean>>({})
  const list = assignments
    .map((a) => ({ ...a, d: daysBetween(clock, parseDate(a.due)), isDone: a.done || done[a.title] }))
    .sort((a, b) => Number(a.isDone) - Number(b.isDone) || a.d - b.d)
  return (
    <>
      <Seg value={seg} onChange={setSeg} options={[['due', 'الواجبات'], ['rec', 'المحاضرات المسجلة']]} />
      {seg === 'due' ? (
        <div className="mt-4 space-y-2.5 px-4">
          {list.map((a) => (
            <div key={a.title} className={`rounded-2xl bg-card p-4 ${a.isDone ? 'opacity-60' : ''}`}>
              <div className="text-[12px] font-semibold text-accent">{courseName(a.course)}</div>
              <div className="mt-0.5 text-[15px] font-semibold">{a.title}</div>
              <div className="mt-2.5 flex items-center justify-between">
                {a.isDone ? (
                  <Pill>انسلّم</Pill>
                ) : (
                  <Pill tone={a.d <= 1 ? 'red' : a.d <= 3 ? 'orange' : 'gray'}>
                    <span className="num">
                      {a.d < 0 ? 'فات موعده' : a.d === 0 ? `اليوم ${fmt12(a.time)}` : a.d === 1 ? `بكرا ${fmt12(a.time)}` : `${DAY_NAMES[parseDate(a.due).getDay()]} ${shortDate(a.due)}`}
                    </span>
                  </Pill>
                )}
                {!a.isDone && a.d >= 0 && (
                  <button
                    onClick={() => {
                      setDone({ ...done, [a.title]: true })
                      showToast('انسلّم الواجب (تجريبي)')
                    }}
                    className="press rounded-full bg-accent-soft px-3.5 py-1.5 text-[13px] font-semibold text-accent"
                  >
                    سلّم
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4">
          <Group>
            {recordings.map((r) => (
              <Row key={r.title} icon={<PlayCircle size={17} />} iconBg="#c2410c" title={r.title} sub={<span className="num">{courseName(r.course)} · {r.length} · {shortDate(r.date)}</span>} onClick={() => showToast('بالنسخة الحقيقية بيشتغل الفيديو هون')} />
            ))}
          </Group>
        </div>
      )}
    </>
  )
}

// ---------------- Academic calendar ----------------
const KIND_TONE = { exam: 'accent', deadline: 'orange', event: 'gray', study: 'gray' } as const
const KIND_LABEL = { exam: 'امتحانات', deadline: 'موعد نهائي', event: 'فعالية', study: 'دوام' } as const

export function Calendar() {
  const { clock } = useStore()
  const upcoming = academicCalendar.filter((e) => daysBetween(clock, parseDate('end' in e ? e.end : e.date)) >= 0)
  return (
    <>
      <Note>التقويم الجامعي للعام 2026/2027. المواعيد هون للتوضيح بالنسخة التجريبية.</Note>
      <div className="mt-3 space-y-2 px-4">
        {upcoming.map((e) => {
          const d = daysBetween(clock, parseDate(e.date))
          const dt = parseDate(e.date)
          return (
            <div key={e.title} className="flex items-center gap-3 rounded-2xl bg-card p-3">
              <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-fill">
                <span className="num text-[20px] font-bold leading-none">{dt.getDate()}</span>
                <span className="num text-[11px] text-label2">/{dt.getMonth() + 1}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-semibold">{e.title}</div>
                <div className="num mt-0.5 text-[12.5px] text-label2">
                  {DAY_NAMES[dt.getDay()]} {shortDate(e.date)}
                  {'end' in e && <> إلى {shortDate(e.end)}</>}
                  {' · '}
                  {d <= 0 ? 'هلأ' : `بعد ${d} يوم`}
                </div>
              </div>
              <Pill tone={KIND_TONE[e.kind]}>{KIND_LABEL[e.kind]}</Pill>
            </div>
          )
        })}
      </div>
    </>
  )
}

// ---------------- University mail ----------------
export function Email() {
  const [open, setOpen] = useState<string | null>(null)
  const [read, setRead] = useState<Record<string, boolean>>({})
  const m = mails.find((x) => x.id === open)
  if (m)
    return (
      <div className="px-4">
        <button onClick={() => setOpen(null)} className="press mb-3 flex items-center gap-0.5 text-[15px] text-accent">
          <ChevronRight size={18} /> البريد الوارد
        </button>
        <div className="rounded-2xl bg-card p-4">
          <div className="text-[18px] font-bold">{m.subject}</div>
          <div className="mt-1 text-[13px] text-label2">
            من {m.from} · {m.time}
          </div>
          <div className="mt-4 text-[15.5px] leading-[1.8]">{m.body}</div>
        </div>
      </div>
    )
  return (
    <>
      <Note>
        بريدك الجامعي: <b dir="ltr">{student.email}</b>
      </Note>
      <Head>الوارد</Head>
      <Group>
        {mails.map((x) => {
          const unread = x.unread && !read[x.id]
          return (
            <Row
              key={x.id}
              title={<span className={unread ? 'font-bold' : ''}>{x.subject}</span>}
              sub={x.from}
              value={
                <span className="flex items-center gap-1.5 text-[12px]">
                  {unread && <span className="h-2 w-2 rounded-full bg-accent" />}
                  {x.time}
                </span>
              }
              onClick={() => {
                setOpen(x.id)
                setRead({ ...read, [x.id]: true })
              }}
            />
          )
        })}
      </Group>
    </>
  )
}
