import { useState } from 'react'
import { AlertTriangle, BookMarked, CalendarPlus, Check, Clock, GraduationCap, MapPin, MessageCircle, Navigation, RefreshCw, User, Users, Wallet } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { courses, events, exams, notifications, student, DAY_NAMES, roomLabel } from '../data'
import { placeById } from '../lib/campus'
import { useStore } from '../store'
import { PageBar, Group, Row, Pill, Bar, Sheet, DemoNote } from '../components/ui'
import { EventIcon, AppMark } from '../components/icons'
import { eventBg } from '../lib/style'
import { fmt12, ampm, parseDate, shortDate, daysBetween, dayLabel } from '../lib/time'

const placeName = (id: string) => placeById(id)?.name ?? ''

export function LecturePage({ code }: { code: string }) {
  const { goTo, push } = useStore()
  const c = courses.find((x) => x.code === code)!
  const exam = exams.filter((e) => e.course === code)
  const left = c.maxAbsences - c.absences
  return (
    <div className="min-h-full pb-10">
      <PageBar title={c.kind} />
      <div className="mx-4 mt-2 rounded-[26px] p-5 text-white" style={{ background: `linear-gradient(145deg, ${c.color}, #212331)` }}>
        <div className="num text-[13px] opacity-75">{c.code} · شعبة {c.section} · {c.hours} ساعات</div>
        <div className="mt-1 text-[26px] font-bold leading-tight">{c.name}</div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Pill tone="white">{c.days.map((d) => DAY_NAMES[d]).join('، ')}</Pill>
          <Pill tone="white">
            <span className="num">{fmt12(c.start)} {ampm(c.start)} حتى {fmt12(c.end)}</span>
          </Pill>
        </div>
      </div>

      <div className="mx-4 mt-3 overflow-hidden rounded-[22px] bg-card">
        <div className="flex items-center gap-3 p-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent"><MapPin size={24} /></span>
          <div className="flex-1">
            <div className="text-[17px] font-bold">{roomLabel(c.room)}</div>
            <div className="text-[14px] text-label2">{placeName(c.place)} · الطابق {c.floor}</div>
          </div>
        </div>
        <button onClick={() => goTo(c.place, roomLabel(c.room))} className="press flex w-full items-center justify-center gap-2 border-t border-sep py-3 text-[16px] font-semibold text-accent">
          <Navigation size={18} /> خذني للقاعة
        </button>
      </div>

      <div className="mb-1.5 mt-6 px-8 text-[13px] font-semibold text-label2">الغياب</div>
      <div className="mx-4 rounded-2xl bg-card p-4">
        <div className="flex items-center justify-between">
          <span className="num text-[22px] font-bold">{c.absences} <span className="text-[14px] font-medium text-label2">من {c.maxAbsences} مسموح</span></span>
          {left <= 0 ? <Pill tone="red"><AlertTriangle size={12} /> وصلت الحد</Pill> : left === 1 ? <Pill tone="orange">باقيلك غياب واحد</Pill> : <Pill>باقيلك {left}</Pill>}
        </div>
        <div className="mt-3"><Bar value={c.absences / c.maxAbsences} color={left <= 0 ? 'var(--red)' : left === 1 ? 'var(--orange)' : 'var(--accent)'} /></div>
        {left <= 0 && (
          <p className="mt-3 text-[13px] text-red">
            أي غياب إضافي بيحرمك من المادة. إذا عندك عذر،{' '}
            <button onClick={() => push({ type: 'service', id: 'lectureAbsence' })} className="font-semibold underline">
              قدّمه من هون
            </button>
            .
          </p>
        )}
      </div>

      <div className="mb-1.5 mt-6 px-8 text-[13px] font-semibold text-label2">المدرّس</div>
      <Group>
        <Row icon={<User size={17} />} iconBg="#5b21b6" title={c.doctor} sub={c.doctorOffice} chevron={false} />
        <Row icon={<Clock size={17} />} iconBg="#b7791f" title="الساعات المكتبية" sub={c.officeHours} chevron={false} />
        <Row icon={<MessageCircle size={17} />} iconBg="#0e7490" title="ابعت إيميل للدكتور" onClick={() => push({ type: 'service', id: 'email' })} />
      </Group>

      <div className="mb-1.5 mt-6 px-8 text-[13px] font-semibold text-label2">العلامات والامتحانات</div>
      <Group>
        <Row icon={<GraduationCap size={17} />} iconBg="#a31e23" title="علاماتي بالمادة" value={<span className="num">{(c.marks.first ?? 0) + (c.marks.second ?? 0) + (c.marks.part ?? 0)}/50</span>} onClick={() => push({ type: 'service', id: 'semMarks' })} />
        {exam.map((e) => (
          <Row key={e.kind} icon={<CalendarPlus size={17} />} iconBg="#c2410c" title={`الامتحان ال${e.kind}`} sub={`${shortDate(e.date)} · ${fmt12(e.start)} · ${e.room} · مقعد ${e.seat}`} onClick={() => goTo(e.place, e.room)} />
        ))}
      </Group>
      <DemoNote />
    </div>
  )
}

export function EventPage({ id }: { id: string }) {
  const { goTo, clock } = useStore()
  const e = events.find((x) => x.id === id)!
  const [going, setGoing] = useState(false)
  const d = daysBetween(clock, parseDate(e.date))
  return (
    <div className="min-h-full pb-10">
      <PageBar title="فعالية" />
      <div className="relative mx-4 mt-2 h-[220px] overflow-hidden rounded-[26px] p-5 text-white" style={{ background: eventBg(e.hue) }}>
        <div className="absolute -bottom-8 -start-6 opacity-15"><EventIcon name={e.icon} size={200} /></div>
        <Pill tone="white">{dayLabel(Math.max(0, d))} · {DAY_NAMES[parseDate(e.date).getDay()]} {shortDate(e.date)}</Pill>
        <div className="absolute inset-x-5 bottom-5">
          <div className="text-[26px] font-bold leading-tight">{e.title}</div>
          <div className="mt-1 text-[14px] opacity-80">{e.org}</div>
        </div>
      </div>
      <div className="mx-4 mt-3 rounded-2xl bg-card p-4 text-[16px] leading-relaxed">{e.body}</div>
      <div className="mt-4">
        <Group>
          <Row icon={<Clock size={17} />} iconBg="#b7791f" title="الوقت" value={<span className="num">{fmt12(e.time)} {ampm(e.time)}</span>} />
          <Row icon={<MapPin size={17} />} iconBg="#a31e23" title={e.room} sub={placeName(e.place)} onClick={() => goTo(e.place, e.room)} />
          <Row icon={<Users size={17} />} iconBg="#212331" title="رايحين" value={<span className="num">{e.going + (going ? 1 : 0)}</span>} />
        </Group>
      </div>
      <button onClick={() => setGoing(!going)} className={`press mx-4 mt-4 flex w-[calc(100%-2rem)] items-center justify-center gap-2 rounded-2xl py-3.5 text-[17px] font-semibold ${going ? 'bg-fill2 text-label' : 'bg-accent text-white'}`}>
        {going ? <><Check size={19} /> رايح، وبنذكرك قبلها بساعة</> : 'أنا رايح'}
      </button>
    </div>
  )
}

export function AllEventsPage() {
  const { push } = useStore()
  return (
    <div className="min-h-full pb-10">
      <PageBar title="الفعاليات" />
      <div className="mt-2 space-y-3 px-4">
        {events.map((e) => (
          <button key={e.id} onClick={() => push({ type: 'event', id: e.id })} className="press flex w-full items-center gap-3 rounded-2xl bg-card p-3 text-start">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: eventBg(e.hue) }}><EventIcon name={e.icon} size={28} /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[16px] font-semibold">{e.title}</span>
              <span className="num block text-[13px] text-label2">{DAY_NAMES[parseDate(e.date).getDay()]} {shortDate(e.date)} · {fmt12(e.time)} · {e.room}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function NotificationsPage() {
  const { readAll, setReadAll, push } = useStore()
  const icon = { grade: [GraduationCap, '#a31e23'], warn: [AlertTriangle, '#c2410c'], library: [BookMarked, '#7e22ce'], room: [RefreshCw, '#0e7490'], money: [Wallet, '#b7791f'] } as const
  const target: Record<string, () => void> = {
    grade: () => push({ type: 'service', id: 'semMarks' }),
    warn: () => push({ type: 'lecture', code: '1503455' }),
    library: () => push({ type: 'service', id: 'library' }),
    room: () => push({ type: 'lecture', code: '1503442' }),
    money: () => push({ type: 'service', id: 'finance' }),
  }
  return (
    <div className="min-h-full pb-10">
      <PageBar title="الإشعارات" />
      <div className="flex justify-end px-5 pt-2">
        <button onClick={() => setReadAll(true)} className="text-[15px] text-accent">تعليم الكل كمقروء</button>
      </div>
      <div className="mt-2 space-y-2 px-4">
        {notifications.map((n) => {
          const [I, col] = icon[n.kind as keyof typeof icon]
          const unread = n.unread && !readAll
          return (
            <button key={n.id} onClick={target[n.kind]} className="press flex w-full gap-3 rounded-2xl bg-card p-3.5 text-start">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white" style={{ background: col }}><I size={19} /></span>
              <span className="flex-1">
                <span className="flex items-center justify-between">
                  <span className="text-[15px] font-semibold">{n.title}</span>
                  <span className="text-[12px] text-label3">{n.time}</span>
                </span>
                <span className="mt-0.5 block text-[14px] leading-snug text-label2">{n.body}</span>
              </span>
              {unread && <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-accent" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function IdCardSheet() {
  const { card, setCard, clock } = useStore()
  const stamp = Math.floor(clock.getTime() / 15000) // the demo code rotates with the app clock
  return (
    <Sheet open={card} onClose={() => setCard(false)} title="بطاقتي الجامعية">
      <p className="-mt-1 px-5 text-[14px] text-label2">اعرضها عند الدخول للمكتبة والقاعات والمرافق</p>
      <div className="mx-4 mt-4 overflow-hidden rounded-[26px] bg-gradient-to-br from-[#a31e23] via-[#86181d] to-[#4a0c0f] p-5 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AppMark size={30} inverse />
            <div className="leading-tight">
              <div className="text-[13px] font-bold">بطاقة طالب</div>
              <div className="text-[11px] opacity-70">Student ID</div>
            </div>
          </div>
          <Pill tone="white">{student.status}</Pill>
        </div>
        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[28px] font-bold text-[#a31e23]">ف</div>
          <div>
            <div className="text-[20px] font-bold leading-tight">{student.full}</div>
            <div className="text-[13px] opacity-80">{student.degree} · {student.major}</div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 rounded-2xl bg-white/12 py-2.5 text-center">
          <div><div className="text-[11px] opacity-70">الرقم الجامعي</div><div className="num text-[15px] font-bold">{student.id}</div></div>
          <div className="border-x border-white/20"><div className="text-[11px] opacity-70">الكلية</div><div className="text-[13px] font-bold">تكنولوجيا المعلومات</div></div>
          <div><div className="text-[11px] opacity-70">السنة</div><div className="text-[13px] font-bold">الرابعة</div></div>
        </div>
        <div className="mt-4 flex items-center gap-4 rounded-2xl bg-white p-3 text-[#212331]">
          <div className="rounded-lg bg-white p-1">
            <QRCodeSVG value={`DEMO-STUDENT:${student.id}:${stamp}`} size={96} level="M" />
          </div>
          <div>
            <div className="text-[16px] font-bold">امسح للدخول</div>
            <div className="text-[12px] text-[#3c3c43]/70">المكتبة، القاعات، المرافق</div>
            <div className="mt-2 inline-block rounded-full bg-[#a31e23]/10 px-2.5 py-1 text-[12px] font-semibold text-[#a31e23]">صالحة حتى {student.cardValid}</div>
          </div>
        </div>
      </div>
      <p className="mx-6 mt-4 text-center text-[12px] text-label3">رمز QR تجريبي وبيتجدد تلقائيًا، عشان ما حدا يقدر يصوّره ويستخدمه.</p>
    </Sheet>
  )
}
