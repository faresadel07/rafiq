import { motion } from 'motion/react'
import { AlertTriangle, Bell, BookMarked, Calculator, ChevronLeft, CreditCard, GraduationCap, MapPin, Navigation, QrCode, Sparkles, Wallet } from 'lucide-react'
import { events, exams, courses, finance, library, notifications, student, years, DAY_NAMES, roomLabel } from '../data'
import { useStore } from '../store'
import { dayState, upcoming, inWords, fmt12, ampm, dateLong, daysBetween, parseDate, dayLabel, shortDate } from '../lib/time'
import { Pill, Section, DemoNote } from '../components/ui'
import { EventIcon } from '../components/icons'
import { eventBg } from '../lib/style'
import { placeById } from '../lib/campus'

export default function Home() {
  const { clock, setCard, push, goTo, setTab, readAll } = useStore()
  const up = upcoming(clock)
  const today = dayState(clock)
  const unread = readAll ? 0 : notifications.filter((n) => n.unread).length
  const placeName = (id: string) => placeById(id)?.short ?? ''

  const nextExam = exams
    .map((e) => ({ e, d: daysBetween(clock, parseDate(e.date)) }))
    .filter((x) => x.d >= 0)
    .sort((a, b) => a.d - b.d)[0]
  const examCourse = nextExam && courses.find((c) => c.code === nextExam.e.course)

  const alerts = [
    ...courses.filter((c) => c.absences >= c.maxAbsences).map((c) => ({ key: c.code, tone: 'red' as const, title: 'وصلت حد الغياب', body: c.name, on: () => push({ type: 'lecture', code: c.code }) })),
    ...library.loans.filter((l) => daysBetween(clock, parseDate(l.due)) < 0).map((l) => ({ key: l.title, tone: 'orange' as const, title: 'كتاب متأخر', body: l.title, on: () => push({ type: 'service', id: 'library' }) })),
    { key: 'fee', tone: 'orange' as const, title: `رسوم متبقية ${Math.abs(finance.balance)} د`, body: `الغرامة بتبدأ ${shortDate(finance.deadline)}`, on: () => push({ type: 'service', id: 'finance' }) },
  ]

  const maxH = 36

  return (
    <div className="pb-6">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pb-3 pt-2">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-[18px] font-bold text-white">ف</div>
          <div>
            <div className="text-[19px] font-bold leading-tight">أهلاً {student.first}</div>
            <div className="text-[13px] text-label2">{dateLong(clock)}</div>
          </div>
        </div>
        <button onClick={() => push({ type: 'notifications' })} className="press relative flex h-11 w-11 items-center justify-center rounded-full bg-card" aria-label="الإشعارات">
          <Bell size={21} />
          {unread > 0 && <span className="num absolute -end-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red px-1 text-[11px] font-bold text-white">{unread}</span>}
        </button>
      </div>

      {/* ID strip */}
      <button onClick={() => setCard(true)} className="press mx-4 flex w-[calc(100%-2rem)] items-center gap-3 rounded-full bg-accent p-1.5 pe-3 text-white">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20">
          <QrCode size={22} />
        </span>
        <span className="flex-1 text-start">
          <span className="block text-[15px] font-bold">اعرض بطاقتي الجامعية</span>
          <span className="block text-[12px] opacity-85">للمكتبة والقاعات والمرافق</span>
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-accent">
          <ChevronLeft size={20} strokeWidth={2.5} />
        </span>
      </button>

      {/* Next lecture */}
      {up && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-4 mt-3 overflow-hidden rounded-[26px] bg-ink p-5 text-white">
          <div className="flex items-center justify-between">
            <Pill tone="white">
              {up.running ? (
                <>
                  <span className="h-2 w-2 animate-pulse rounded-full bg-red" />
                  جارية الآن، بتخلص {inWords(up.endsIn)}
                </>
              ) : up.dayOffset > 0 ? (
                <>أول محاضرة {up.dayOffset === 1 ? 'بكرا' : `يوم ${DAY_NAMES[(clock.getDay() + up.dayOffset) % 7]}`}</>
              ) : (
                <>المحاضرة القادمة، {inWords(up.inMin)}</>
              )}
            </Pill>
            <Sparkles size={18} className="text-gold" />
          </div>
          <button onClick={() => push({ type: 'lecture', code: up.course.code })} className="mt-4 flex w-full items-end justify-between text-start">
            <div>
              <div className="text-[24px] font-bold leading-tight">{up.course.name}</div>
              <div className="mt-1 flex items-center gap-1 text-[14px] text-white/70">
                <MapPin size={14} />
                {roomLabel(up.course.room)}، {placeName(up.course.place)}، الطابق {up.course.floor}
              </div>
            </div>
            <div className="text-end">
              <div className="num text-[32px] font-bold leading-none">
                {fmt12(up.course.start)}
                <span className="ms-1 text-[14px] font-medium text-white/60">{ampm(up.course.start)}</span>
              </div>
              <div className="num mt-1 text-[13px] text-white/60">حتى {fmt12(up.course.end)}</div>
            </div>
          </button>
          <div className="mt-4 flex gap-2">
            <button onClick={() => goTo(up.course.place, roomLabel(up.course.room))} className="press flex flex-1 items-center justify-center gap-2 rounded-full bg-accent py-2.5 text-[15px] font-semibold text-white">
              <Navigation size={17} />
              خذني للقاعة
            </button>
            <button onClick={() => push({ type: 'lecture', code: up.course.code })} className="press rounded-full bg-white/12 px-5 text-[15px] font-semibold">
              التفاصيل
            </button>
          </div>
        </motion.div>
      )}

      {/* Alerts */}
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-4">
        {alerts.map((a) => (
          <button key={a.key} onClick={a.on} className="press flex shrink-0 items-center gap-2.5 rounded-2xl bg-card py-2.5 pe-4 ps-3">
            <span className={`flex h-8 w-8 items-center justify-center rounded-full ${a.tone === 'red' ? 'bg-red/15 text-red' : 'bg-orange/15 text-orange'}`}>
              <AlertTriangle size={16} />
            </span>
            <span className="text-start">
              <span className="block text-[13px] font-semibold">{a.title}</span>
              <span className="block max-w-[150px] truncate text-[12px] text-label2">{a.body}</span>
            </span>
          </button>
        ))}
      </div>

      {/* Today */}
      <Section title="جدول اليوم" action="الأسبوع" onAction={() => setTab('schedule')}>
        <div className="mx-4 rounded-[22px] bg-card p-4">
          {today.items.length === 0 ? (
            <div className="py-6 text-center text-[15px] text-label2">ما عندك محاضرات اليوم. استمتع بيومك.</div>
          ) : (
            <ol className="relative">
              {today.items.map(({ course: c, state }, i) => (
                <li key={c.code} className="relative flex gap-3">
                  <div className="num w-12 shrink-0 pt-1 text-end">
                    <div className={`text-[14px] font-semibold ${state === 'done' ? 'text-label3' : ''}`}>{fmt12(c.start)}</div>
                    <div className="text-[11px] text-label3">{fmt12(c.end)}</div>
                  </div>
                  <div className="relative flex w-4 justify-center">
                    <span className={`z-10 mt-2 h-3 w-3 rounded-full border-2 ${state === 'done' ? 'border-label3 bg-card' : state === 'now' || state === 'next' ? 'border-accent bg-accent' : 'border-label3 bg-card'}`} />
                    {i < today.items.length - 1 && <span className="absolute top-5 h-[calc(100%-8px)] w-px bg-sep" />}
                  </div>
                  <button onClick={() => push({ type: 'lecture', code: c.code })} className={`press mb-3 flex-1 rounded-2xl p-3 text-start ${state === 'next' || state === 'now' ? 'bg-accent-soft' : 'bg-fill'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[15px] font-semibold ${state === 'done' ? 'text-label2 line-through decoration-label3' : ''}`}>{c.name}</span>
                      {state === 'now' && <Pill tone="red">الآن</Pill>}
                      {state === 'next' && <Pill>التالية</Pill>}
                      {state === 'done' && <span className="text-[12px] text-label3">انتهت</span>}
                    </div>
                    <div className="mt-0.5 text-[13px] text-label2">
                      {c.kind} · {roomLabel(c.room)} · {placeName(c.place)}
                    </div>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      </Section>

      {/* GPA + hours */}
      <Section title="مسيرتي" action="الخطة" onAction={() => push({ type: 'service', id: 'plan' })}>
        <button onClick={() => push({ type: 'service', id: 'plan' })} className="press mx-4 block w-[calc(100%-2rem)] rounded-[26px] bg-ink p-5 text-start text-white">
          <div className="flex">
            <div className="flex-1">
              <div className="text-[13px] text-white/60">المعدل التراكمي</div>
              <div className="num mt-1 text-[34px] font-bold leading-none">
                {student.gpa.toFixed(2)} <span className="text-[15px] font-medium text-white/50">من 4</span>
              </div>
            </div>
            <div className="w-px bg-white/15" />
            <div className="flex-1 ps-5">
              <div className="text-[13px] text-white/60">الساعات المنجزة</div>
              <div className="num mt-1 text-[34px] font-bold leading-none">
                {student.hoursDone} <span className="text-[15px] font-medium text-white/50">من {student.hoursTotal}</span>
              </div>
            </div>
          </div>
          <div className="mt-5 flex h-[130px] items-end gap-3">
            {years.map((y, i) => (
              <div key={y.label} className="flex flex-1 flex-col items-center gap-2">
                {y.current ? (
                  <div className="flex h-[100px] w-full flex-col items-center justify-end">
                    <span className="mb-1.5 rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-white">الآن</span>
                    <motion.div initial={{ height: 0 }} animate={{ height: 52 }} transition={{ delay: 0.3 + i * 0.08, duration: 0.7 }} className="num flex w-full items-start justify-center rounded-xl bg-white pt-1.5 text-[14px] font-bold text-ink">
                      {courses.reduce((s, c) => s + c.hours, 0)}
                    </motion.div>
                  </div>
                ) : (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: (y.hours / maxH) * 100 }}
                    transition={{ delay: 0.3 + i * 0.08, duration: 0.7 }}
                    className="num flex w-full items-start justify-center rounded-xl bg-accent pt-1.5 text-[14px] font-bold text-white"
                  >
                    {y.hours}
                  </motion.div>
                )}
                <span className="text-[11px] text-white/60">{y.label}</span>
              </div>
            ))}
          </div>
        </button>
      </Section>

      {/* Next exam */}
      {nextExam && examCourse && (
        <Section title="أقرب امتحان" action="كل الامتحانات" onAction={() => push({ type: 'service', id: 'exams' })}>
          <div className="mx-4 flex items-center gap-4 rounded-[22px] bg-card p-4">
            <div className="flex h-[68px] w-[68px] shrink-0 flex-col items-center justify-center rounded-2xl bg-red/12 text-red">
              <span className="num text-[26px] font-bold leading-none">{nextExam.d}</span>
              <span className="text-[11px] font-semibold">يوم</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] text-label2">
                الامتحان ال{nextExam.e.kind} · {dayLabel(nextExam.d)} {shortDate(nextExam.e.date)}
              </div>
              <div className="truncate text-[17px] font-semibold">{examCourse.name}</div>
              <div className="text-[13px] text-label2">
                {nextExam.e.room} · مقعد {nextExam.e.seat} · {fmt12(nextExam.e.start)}
              </div>
            </div>
            <button onClick={() => goTo(nextExam.e.place, nextExam.e.room)} className="press flex h-11 w-11 items-center justify-center rounded-full bg-accent text-white" aria-label="موقع الامتحان">
              <Navigation size={19} />
            </button>
          </div>
        </Section>
      )}

      {/* Events */}
      <Section title="فعاليات هذا الأسبوع" action="الكل" onAction={() => push({ type: 'allEvents' })}>
        <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1">
          {events.map((e) => (
            <button key={e.id} onClick={() => push({ type: 'event', id: e.id })} className="press relative h-[190px] w-[78%] shrink-0 snap-center overflow-hidden rounded-[24px] p-4 text-start text-white" style={{ background: eventBg(e.hue) }}>
              <div className="absolute -bottom-6 -start-4 opacity-15">
                <EventIcon name={e.icon} size={150} />
              </div>
              <span className="glass inline-flex rounded-full px-2.5 py-1 text-[12px] font-semibold text-label">
                {DAY_NAMES[parseDate(e.date).getDay()]} {fmt12(e.time)}
              </span>
              <div className="absolute inset-x-4 bottom-4">
                <div className="text-[19px] font-bold leading-tight">{e.title}</div>
                <div className="mt-1 text-[13px] opacity-80">
                  {e.room} · {e.going} رايح
                </div>
              </div>
            </button>
          ))}
        </div>
      </Section>

      {/* Quick services */}
      <Section title="بسرعة">
        <div className="mx-4 grid grid-cols-4 gap-2">
          {[
            { t: 'شو بدي بالنهائي', i: <Calculator size={22} />, c: '#5b21b6', on: () => push({ type: 'service', id: 'calc' }) },
            { t: 'الرسوم', i: <Wallet size={22} />, c: '#b7791f', on: () => push({ type: 'service', id: 'finance' }) },
            { t: 'المكتبة', i: <BookMarked size={22} />, c: '#7e22ce', on: () => push({ type: 'service', id: 'library' }) },
            { t: 'العلامات', i: <GraduationCap size={22} />, c: '#a31e23', on: () => push({ type: 'service', id: 'marks' }) },
          ].map((q) => (
            <button key={q.t} onClick={q.on} className="press flex flex-col items-center gap-1.5 rounded-2xl bg-card px-1 py-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-[13px] text-white" style={{ background: q.c }}>
                {q.i}
              </span>
              <span className="text-center text-[12px] font-medium leading-tight">{q.t}</span>
            </button>
          ))}
        </div>
        <button onClick={() => setCard(true)} className="press mx-4 mt-2 flex w-[calc(100%-2rem)] items-center gap-3 rounded-2xl bg-card p-3">
          <CreditCard size={20} className="text-accent" />
          <span className="flex-1 text-start text-[15px]">بطاقتك صالحة حتى {student.cardValid}</span>
          <ChevronLeft size={18} className="text-label3" />
        </button>
      </Section>

      <DemoNote />
    </div>
  )
}
