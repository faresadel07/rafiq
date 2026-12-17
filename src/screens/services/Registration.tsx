import { useMemo, useState } from 'react'
import { Search, Sparkles } from 'lucide-react'
import { courses, DAY_NAMES, roomLabel } from '../../data'
import { offerings, regWindows, type Offering, type Section } from '../../portal'
import { useStore } from '../../store'
import { Group, Row, Pill, Bar } from '../../components/ui'
import { fmt12, toMin, shortDate, daysBetween, parseDate } from '../../lib/time'
import { placeById } from '../../lib/campus'
import { BIG, Done, Head, Note } from './kit'

const clash = (a: Section, b: Section) => a.days.some((d) => b.days.includes(d)) && toMin(a.start) < toMin(b.end) && toMin(b.start) < toMin(a.end)
const MAX_HOURS = 21 // expected graduates may register up to 21 hours

type Prefs = { noEarly: boolean; fewDays: boolean }

// Picks one open section per course with no time clashes, scoring by the student's preferences.
function build(chosen: Offering[], prefs: Prefs): { pick: [Offering, Section][]; score: number } | null {
  let best: { pick: [Offering, Section][]; score: number } | null = null
  const walk = (i: number, acc: [Offering, Section][]) => {
    if (i === chosen.length) {
      const days = new Set(acc.flatMap(([, s]) => s.days)).size
      const early = acc.filter(([, s]) => toMin(s.start) < 9 * 60).length
      const score = (prefs.fewDays ? days * 10 : 0) + (prefs.noEarly ? early * 15 : 0) + acc.reduce((t, [, s]) => t + toMin(s.start) / 600, 0)
      if (!best || score < best.score) best = { pick: [...acc], score }
      return
    }
    for (const s of chosen[i].sections) {
      if (s.seats === 0) continue
      if (acc.some(([, t]) => clash(s, t))) continue
      acc.push([chosen[i], s])
      walk(i + 1, acc)
      acc.pop()
    }
  }
  walk(0, [])
  return best
}

const TEACH_DAYS = [0, 1, 2, 3, 4]

function WeekGrid({ pick }: { pick: [Offering, Section][] }) {
  const from = 8 * 60
  const to = 16 * 60
  const H = 240
  const y = (m: number) => ((m - from) / (to - from)) * H
  const hours = [8, 10, 12, 14, 16]
  const palette = ['#a31e23', '#212331', '#b7791f', '#0e7490', '#7c3aed', '#15803d', '#c2410c']
  return (
    <div className="mx-4 rounded-2xl bg-card p-3">
      <div className="grid grid-cols-[repeat(5,1fr)_28px] gap-1.5">
        {TEACH_DAYS.map((d) => (
          <div key={d} className="text-center text-[11px] font-semibold text-label2">
            {DAY_NAMES[d]}
          </div>
        ))}
        <div />
        {TEACH_DAYS.map((d) => (
          <div key={d} className="relative overflow-hidden rounded-lg bg-fill" style={{ height: H }}>
            {hours.slice(1, -1).map((h) => (
              <div key={h} className="absolute inset-x-0 border-t border-sep" style={{ top: y(h * 60) }} />
            ))}
            {pick.map(([o, s], i) =>
              s.days.includes(d as Section['days'][number]) ? (
                <div
                  key={o.code}
                  className="absolute inset-x-0.5 overflow-hidden rounded-md px-1 py-0.5 text-[9.5px] font-semibold leading-tight text-white"
                  style={{ top: y(toMin(s.start)), height: Math.max(18, y(toMin(s.end)) - y(toMin(s.start)) - 1), background: palette[i % palette.length] }}
                >
                  {o.name}
                </div>
              ) : null,
            )}
          </div>
        ))}
        <div className="relative" style={{ height: H }}>
          {hours.map((h) => (
            <span key={h} className="num absolute end-0 -translate-y-1/2 text-[10px] text-label3" style={{ top: Math.min(H - 6, Math.max(6, y(h * 60))) }}>
              {h > 12 ? h - 12 : h}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---------------- Registration with a schedule builder ----------------
export function Registration() {
  const { clock, addRequest } = useStore()
  const [picked, setPicked] = useState<string[]>(['1503471', '1503474', '1503476'])
  const [prefs, setPrefs] = useState<Prefs>({ noEarly: true, fewDays: false })
  const [done, setDone] = useState(false)
  const chosen = useMemo(() => offerings.filter((o) => picked.includes(o.code)), [picked])
  const hours = chosen.reduce((s, o) => s + o.hours, 0)
  const result = useMemo(() => (chosen.length ? build(chosen, prefs) : null), [chosen, prefs])
  const opens = daysBetween(clock, parseDate(regWindows[1].from))

  if (done && result)
    return (
      <Done title="انحفظ جدولك" sub={<>رح يتسجل تلقائيًا أول ما يفتح موعدك يوم {shortDate(regWindows[1].from)}، وبنبعتلك إشعار بالنتيجة.</>}>
        <div className="mt-5 w-full space-y-1.5 text-start">
          {result.pick.map(([o, s]) => (
            <div key={o.code} className="flex justify-between rounded-xl bg-fill px-3 py-2 text-[14px]">
              <span>{o.name}</span>
              <span className="num text-label2">شعبة {s.n}</span>
            </div>
          ))}
        </div>
      </Done>
    )

  const toggle = (code: string) => setPicked((p) => (p.includes(code) ? p.filter((c) => c !== code) : [...p, code]))

  return (
    <>
      <Note tone="accent">
        موعد تسجيلك للفصل الثاني: <b className="num">{shortDate(regWindows[1].from)}</b>
        {opens > 0 && <span className="num"> (بعد {opens} يوم)</span>}. جهّز جدولك من هلأ، والتطبيق بيسجله عنك أول ما يفتح.
      </Note>
      <Head>اختار المواد اللي بدك إياها</Head>
      <Group>
        {offerings.map((o) => {
          const on = picked.includes(o.code)
          const free = o.sections.reduce((s, x) => s + x.seats, 0)
          return (
            <Row
              key={o.code}
              chevron={false}
              onClick={() => toggle(o.code)}
              title={o.name}
              sub={
                <span className="num">
                  {o.kind} · {o.hours} س · {o.sections.length} شعب · {free} مقعد فاضي
                </span>
              }
              value={
                <span className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${on ? 'border-accent bg-accent text-white' : 'border-label3'}`}>
                  {on && <span className="h-2 w-2 rounded-full bg-white" />}
                </span>
              }
            />
          )
        })}
      </Group>
      <div className="num mx-8 mt-2 flex justify-between text-[13px]">
        <span className="text-label2">مجموع الساعات</span>
        <span className={hours > MAX_HOURS ? 'font-bold text-red' : 'font-semibold'}>
          {hours} من {MAX_HOURS}
        </span>
      </div>

      <Head>شو بتفضّل؟</Head>
      <Group>
        <Row title="بلاش محاضرات الساعة 8:30" chevron={false} onClick={() => setPrefs({ ...prefs, noEarly: !prefs.noEarly })} value={<Toggle on={prefs.noEarly} />} />
        <Row title="أقل عدد أيام دوام" chevron={false} onClick={() => setPrefs({ ...prefs, fewDays: !prefs.fewDays })} value={<Toggle on={prefs.fewDays} />} />
      </Group>

      <Head>
        <span className="flex items-center gap-1.5">
          <Sparkles size={14} className="text-accent" /> أحسن جدول بدون تعارض
        </span>
      </Head>
      {chosen.length === 0 ? (
        <Note>اختار مادة وحدة على الأقل.</Note>
      ) : result ? (
        <>
          <WeekGrid pick={result.pick} />
          <div className="mt-3">
            <Group>
              {result.pick.map(([o, s]) => (
                <Row
                  key={o.code}
                  title={o.name}
                  sub={
                    <span className="num">
                      شعبة {s.n} · {s.days.map((d) => DAY_NAMES[d]).join(' ')} · {fmt12(s.start)} · {s.doctor}
                    </span>
                  }
                  value={<span className="num text-[13px]">{placeById(s.place)?.short}</span>}
                />
              ))}
            </Group>
          </div>
          <button
            className={BIG}
            disabled={hours > MAX_HOURS}
            onClick={() => {
              addRequest(`حجز جدول الفصل الثاني (${hours} ساعة)`)
              setDone(true)
            }}
          >
            احفظ وسجّله أول ما يفتح موعدي
          </button>
        </>
      ) : (
        <Note tone="warn">ما في تركيبة بدون تعارض لهالمواد مع الشعب الفاضية. شيل مادة أو جرب مادة ثانية.</Note>
      )}
    </>
  )
}

function Toggle({ on }: { on: boolean }) {
  return (
    <span className={`relative inline-block h-[31px] w-[51px] rounded-full transition-colors ${on ? 'bg-green' : 'bg-fill2'}`}>
      <span className={`absolute top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow transition-all ${on ? 'start-[22px]' : 'start-[2px]'}`} />
    </span>
  )
}

// ---------------- Course catalogue (open sections) ----------------
export function Catalogue() {
  const [q, setQ] = useState('')
  const list = offerings.filter((o) => o.name.includes(q.trim()) || o.code.includes(q.trim()))
  return (
    <>
      <div className="mx-4 flex h-10 items-center gap-2 rounded-xl bg-fill2 px-3">
        <Search size={17} className="text-label2" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="اسم المادة أو رقمها" className="flex-1 bg-transparent text-[16px] outline-none placeholder:text-label3" aria-label="بحث بالمواد" />
      </div>
      <p className="mx-6 mt-2 text-[12px] text-label3">المواد المطروحة للفصل الثاني 2026/2027 لتخصصك.</p>
      {list.map((o) => (
        <div key={o.code}>
          <Head>
            {o.name} · <span className="num">{o.code}</span>
          </Head>
          <Group>
            {o.sections.map((s) => (
              <div key={s.n} className="border-b border-sep px-4 py-3 last:border-b-0">
                <div className="flex items-center justify-between">
                  <span className="num text-[15px] font-semibold">شعبة {s.n}</span>
                  {s.seats === 0 ? <Pill tone="red">مغلقة</Pill> : <Pill tone={s.seats < 5 ? 'orange' : 'accent'}><span className="num">{s.seats} مقعد</span></Pill>}
                </div>
                <div className="num mt-1 text-[13px] text-label2">
                  {s.days.map((d) => DAY_NAMES[d]).join(' ')} · {fmt12(s.start)} إلى {fmt12(s.end)} · {s.doctor}
                </div>
                <div className="mt-2">
                  <Bar value={(s.cap - s.seats) / s.cap} color={s.seats === 0 ? 'var(--color-red)' : 'var(--accent)'} />
                </div>
              </div>
            ))}
          </Group>
        </div>
      ))}
    </>
  )
}

// ---------------- Registration windows ----------------
export function RegTimes() {
  const { clock } = useStore()
  return (
    <>
      <Note>المواعيد للفصل الثاني 2026/2027. بنذكّرك قبل كل موعد بيوم.</Note>
      <div className="mt-3">
        <Group>
          {regWindows.map((w) => {
            const d = daysBetween(clock, parseDate(w.from))
            return (
              <Row
                key={w.label}
                title={w.label}
                sub={w.note}
                value={
                  <span className="num text-end text-[13px] leading-tight">
                    {shortDate(w.from)}
                    {w.to !== w.from && <> إلى {shortDate(w.to)}</>}
                    <span className="block text-[11px] text-label3">بعد {d} يوم</span>
                  </span>
                }
              />
            )
          })}
        </Group>
      </div>
    </>
  )
}

// ---------------- My registered courses with seats ----------------
export function Seat() {
  const { goTo } = useStore()
  const total = courses.reduce((s, c) => s + c.hours, 0)
  return (
    <>
      <Note>
        الفصل الأول 2026/2027 · <span className="num">{courses.length}</span> مواد · <span className="num">{total}</span> ساعة
      </Note>
      <div className="mt-3">
        <Group>
          {courses.map((c) => (
            <Row
              key={c.code}
              title={c.name}
              sub={
                <span className="num">
                  {c.code} · شعبة {c.section} · {c.days.map((d) => DAY_NAMES[d]).join(' ')} {fmt12(c.start)} · {placeById(c.place)?.short} · {roomLabel(c.room)}
                </span>
              }
              value={<span className="num text-[13px]">{c.hours} س</span>}
              onClick={() => goTo(c.place, roomLabel(c.room))}
            />
          ))}
        </Group>
      </div>
      <p className="mx-6 mt-3 text-[12px] text-label3">اضغط على أي مادة عشان تشوف القاعة على الخريطة.</p>
    </>
  )
}
