import { useState } from 'react'
import { motion } from 'motion/react'
import { Clock, MapPin, Navigation, User } from 'lucide-react'
import { courses, exams, DAY_NAMES, type Day, roomLabel } from '../data'
import { placeById } from '../lib/campus'
import { useStore } from '../store'
import { lecturesOn, dayState, toMin, fmt12, ampm, daysBetween, parseDate, dayLabel, shortDate } from '../lib/time'
import { LargeTitle, Pill, DemoNote } from '../components/ui'

const TEACHING: Day[] = [0, 1, 2, 3, 4]

export default function Schedule() {
  const { clock, push, goTo } = useStore()
  const todayIdx = clock.getDay() as Day
  const [day, setDay] = useState<Day>(TEACHING.includes(todayIdx) ? todayIdx : 0)
  const [seg, setSeg] = useState<'week' | 'exams'>('week')
  const state = dayState(clock)
  const list = lecturesOn(day)
  const placeName = (id: string) => placeById(id)?.short ?? ''
  const totalHours = courses.reduce((s, c) => s + c.hours, 0)

  // Dates of the current teaching week
  const weekDate = (d: Day) => {
    const x = new Date(clock)
    x.setDate(clock.getDate() + (d - clock.getDay()))
    return x.getDate()
  }

  return (
    <div className="pb-6">
      <LargeTitle title="جدولي" sub={`الفصل الأول 2026/2027 · ${totalHours} ساعة`} />

      <div className="mx-4 mt-1 flex rounded-[10px] bg-fill2 p-0.5">
        {(['week', 'exams'] as const).map((s) => (
          <button key={s} onClick={() => setSeg(s)} className={`relative flex-1 rounded-[8px] py-1.5 text-[14px] font-semibold ${seg === s ? 'text-label' : 'text-label2'}`}>
            {seg === s && <motion.span layoutId="seg" className="absolute inset-0 rounded-[8px] bg-card shadow-sm" />}
            <span className="relative">{s === 'week' ? 'المحاضرات' : 'الامتحانات'}</span>
          </button>
        ))}
      </div>

      {seg === 'week' ? (
        <>
          <div className="mx-4 mt-4 grid grid-cols-5 gap-2">
            {TEACHING.map((d) => {
              const active = d === day
              const isToday = d === todayIdx
              return (
                <button key={d} onClick={() => setDay(d)} className={`press flex flex-col items-center rounded-2xl py-2.5 ${active ? 'bg-accent text-white' : 'bg-card'}`}>
                  <span className={`text-[12px] ${active ? 'text-white/80' : 'text-label2'}`}>{DAY_NAMES[d]}</span>
                  <span className="num mt-0.5 text-[20px] font-bold">{weekDate(d)}</span>
                  <span className={`mt-1 h-1.5 w-1.5 rounded-full ${isToday ? (active ? 'bg-white' : 'bg-accent') : 'bg-transparent'}`} />
                </button>
              )
            })}
          </div>

          <div className="mt-4 space-y-3 px-4">
            {list.length === 0 && <div className="rounded-2xl bg-card py-10 text-center text-label2">ما في محاضرات بهاد اليوم</div>}
            {list.map((c, i) => {
              const st = day === todayIdx ? state.items.find((x) => x.course.code === c.code)?.state : undefined
              const gap = i > 0 ? toMin(c.start) - toMin(list[i - 1].end) : 0
              return (
                <div key={c.code}>
                  {gap >= 30 && (
                    <div className="mb-3 flex items-center gap-2 px-2 text-[12px] text-label3">
                      <span className="h-px flex-1 bg-sep" />
                      استراحة {gap >= 60 ? `${Math.floor(gap / 60)} س ${gap % 60 ? `و${gap % 60} د` : ''}` : `${gap} د`}
                      <span className="h-px flex-1 bg-sep" />
                    </div>
                  )}
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className={`overflow-hidden rounded-[22px] bg-card ${st === 'done' ? 'opacity-60' : ''}`}>
                    <button onClick={() => push({ type: 'lecture', code: c.code })} className="flex w-full gap-3 p-4 text-start">
                      <span className="w-1.5 shrink-0 rounded-full" style={{ background: c.color }} />
                      <span className="flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-[17px] font-semibold">{c.name}</span>
                          {st === 'now' && <Pill tone="red">الآن</Pill>}
                          {st === 'next' && <Pill>التالية</Pill>}
                        </span>
                        <span className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-label2">
                          <span className="num flex items-center gap-1">
                            <Clock size={13} /> {fmt12(c.start)} {ampm(c.start)} حتى {fmt12(c.end)}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin size={13} /> {roomLabel(c.room)} · {placeName(c.place)}
                          </span>
                          <span className="flex items-center gap-1">
                            <User size={13} /> {c.doctor}
                          </span>
                        </span>
                      </span>
                    </button>
                    <div className="flex border-t border-sep">
                      <button onClick={() => goTo(c.place, roomLabel(c.room))} className="press flex flex-1 items-center justify-center gap-1.5 py-2.5 text-[14px] font-semibold text-accent">
                        <Navigation size={15} /> خذني للقاعة
                      </button>
                      <span className="w-px bg-sep" />
                      <span className={`flex flex-1 items-center justify-center text-[13px] ${c.absences >= c.maxAbsences ? 'font-semibold text-red' : 'text-label2'}`}>
                        الغياب {c.absences} من {c.maxAbsences}
                      </span>
                    </div>
                  </motion.div>
                </div>
              )
            })}
          </div>
        </>
      ) : (
        <div className="mt-4 space-y-3 px-4">
          {exams
            .map((e) => ({ e, d: daysBetween(clock, parseDate(e.date)), c: courses.find((c) => c.code === e.course)! }))
            .sort((a, b) => a.d - b.d)
            .map(({ e, d, c }) => (
              <div key={e.course + e.kind} className={`overflow-hidden rounded-[22px] bg-card ${d < 0 ? 'opacity-50' : ''}`}>
                <div className="flex items-center gap-4 p-4">
                  <div className={`flex h-[64px] w-[64px] shrink-0 flex-col items-center justify-center rounded-2xl ${d <= 7 && d >= 0 ? 'bg-red/12 text-red' : 'bg-fill text-label'}`}>
                    <span className="num text-[24px] font-bold leading-none">{d < 0 ? '✓' : d}</span>
                    <span className="text-[11px] font-semibold">{d < 0 ? 'انتهى' : 'يوم'}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Pill tone={e.kind === 'نهائي' ? 'accent' : 'orange'}>{e.kind}</Pill>
                      <Pill tone="gray">{e.mode}</Pill>
                    </div>
                    <div className="mt-1 truncate text-[17px] font-semibold">{c.name}</div>
                    <div className="num text-[13px] text-label2">
                      {d >= 0 ? dayLabel(d) : ''} {DAY_NAMES[parseDate(e.date).getDay()]} {shortDate(e.date)} · {fmt12(e.start)} حتى {fmt12(e.end)}
                    </div>
                  </div>
                </div>
                <div className="flex border-t border-sep text-[14px]">
                  <span className="flex flex-1 items-center justify-center py-2.5 text-label2">
                    {e.room} · مقعد <b className="num ms-1 text-label">{e.seat}</b>
                  </span>
                  <span className="w-px bg-sep" />
                  <button onClick={() => goTo(e.place, e.room)} className="press flex flex-1 items-center justify-center gap-1.5 font-semibold text-accent">
                    <Navigation size={15} /> مكان الامتحان
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}
      <DemoNote />
    </div>
  )
}
