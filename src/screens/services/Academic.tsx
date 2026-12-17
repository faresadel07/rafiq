import { useState } from 'react'
import { courses, exams, pastTerms, planGroups, remaining, student, years, GRADE_POINTS, DAY_NAMES } from '../../data'
import { useStore } from '../../store'
import { Group, Row, Pill, Ring, Bar } from '../../components/ui'
import { daysBetween, parseDate, shortDate, fmt12, dayLabel } from '../../lib/time'
import { placeById } from '../../lib/campus'
import { Head, Note, Seg, Stat } from './kit'

// ---------------- Final marks ----------------
export function Marks() {
  const [seg, setSeg] = useState<'terms' | 'years'>('terms')
  return (
    <>
      <div className="mx-4 grid grid-cols-2 gap-3">
        <Stat dark label="المعدل التراكمي" value={student.gpa.toFixed(2)} sub="تقدير جيد جدًا" />
        <Stat label="الساعات المنجزة" value={student.hoursDone} sub={`من ${student.hoursTotal}`} />
      </div>
      <div className="mt-4">
        <Seg value={seg} onChange={setSeg} options={[['terms', 'حسب الفصل'], ['years', 'حسب السنة']]} />
      </div>
      {seg === 'terms' ? (
        pastTerms.map((t) => (
          <div key={t.term}>
            <Head>
              {t.term} · المعدل الفصلي <span className="num">{t.gpa.toFixed(2)}</span>
            </Head>
            <Group>
              {t.items.map((i) => (
                <Row key={i.name} title={i.name} sub={`${i.hours} ساعات · ${GRADE_POINTS[i.grade].toFixed(2)} نقطة`} value={<span className="num text-[17px] font-bold text-label">{i.grade}</span>} />
              ))}
            </Group>
          </div>
        ))
      ) : (
        <>
          <Head>معدلك بكل سنة</Head>
          <div className="mx-4 flex h-48 items-end justify-around gap-3 rounded-2xl bg-card px-4 pb-4 pt-6">
            {years.map((y) => (
              <div key={y.label} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="num text-[13px] font-bold">{y.current ? 'حالي' : y.gpa.toFixed(2)}</span>
                <div className="w-full max-w-11 rounded-t-lg" style={{ height: y.current ? 8 : `${(y.gpa / 4) * 110}px`, background: y.current ? 'var(--fill2)' : 'var(--accent)' }} />
                <span className="text-[12px] text-label2">{y.label}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  )
}

// ---------------- This semester's marks ----------------
const CLASS_AVG: Record<string, [number, number, number]> = {
  '1503431': [14.2, 13.8, 7.6], '1503442': [15.1, 14.4, 8.2], '1503455': [12.9, 0, 7.1], '1503461': [15.8, 14.9, 8.8], '1503431L': [7.4, 0, 0], '1503498': [0, 0, 0],
}

export function SemMarks() {
  const { push } = useStore()
  return (
    <div className="space-y-3 px-4">
      {courses.map((c) => {
        const m = c.marks
        const sum = (m.first ?? 0) + (m.second ?? 0) + (m.part ?? 0)
        const avg = CLASS_AVG[c.code]
        const cells: [string, number | null, number, number][] = [['الأول', m.first, 20, avg[0]], ['الثاني', m.second, 20, avg[1]], ['المشاركة', m.part, 10, avg[2]]]
        return (
          <div key={c.code} className="rounded-[22px] bg-card p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-[16px] font-semibold">{c.name}</div>
                <div className="num text-[12px] text-label2">{c.code} · شعبة {c.section} · {c.doctor}</div>
              </div>
              <div className="num shrink-0 text-[22px] font-bold">
                {sum}
                <span className="text-[13px] text-label2"> /50</span>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {cells.map(([l, v, max, a]) => (
                <div key={l} className="rounded-xl bg-fill py-2 text-center">
                  <div className="text-[11px] text-label2">{l}</div>
                  <div className={`num text-[17px] font-bold ${v === null ? 'text-label3' : ''}`}>{v === null ? 'لسا' : `${v}/${max}`}</div>
                  {v !== null && a > 0 && <div className="num text-[10.5px] text-label2">معدل الشعبة {a}</div>}
                </div>
              ))}
            </div>
            {c.kind === 'محاضرة' && (
              <button onClick={() => push({ type: 'service', id: 'calc' })} className="press mt-3 w-full rounded-xl bg-accent-soft py-2 text-[14px] font-semibold text-accent">
                شو بدي بالنهائي؟
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ---------------- What do I need in the final ----------------
const SCALE: [string, number][] = [['A', 90], ['A-', 85], ['B+', 80], ['B', 75], ['B-', 70], ['C+', 65], ['C', 60], ['D', 50]]

function Slider({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (n: number) => void }) {
  return (
    <label className="flex items-center gap-3 border-b border-sep py-3 last:border-b-0">
      <span className="w-20 text-[15px]">{label}</span>
      <input type="range" min={0} max={max} step={0.5} value={value} onChange={(e) => onChange(Number(e.target.value))} className="flex-1 accent-[var(--accent)]" aria-label={label} />
      <span className="num w-14 text-end text-[16px] font-bold">
        {value}
        <span className="text-[12px] font-medium text-label2">/{max}</span>
      </span>
    </label>
  )
}

export function Calc() {
  const graded = courses.filter((c) => c.kind === 'محاضرة' && c.marks.first !== null)
  const init = (code: string) => {
    const n = courses.find((x) => x.code === code)!
    return { first: n.marks.first ?? 15, second: n.marks.second ?? 15, part: n.marks.part ?? 8 }
  }
  const [code, setCode] = useState(graded[0].code)
  const [vals, setVals] = useState(() => init(graded[0].code))
  const have = vals.first + vals.second + vals.part
  return (
    <>
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4">
        {graded.map((g) => (
          <button
            key={g.code}
            onClick={() => {
              setCode(g.code)
              setVals(init(g.code))
            }}
            className={`press shrink-0 rounded-full px-3.5 py-2 text-[14px] font-semibold ${code === g.code ? 'bg-accent text-white' : 'bg-card'}`}
          >
            {g.name}
          </button>
        ))}
      </div>
      <Head>علاماتك لحد هلأ (عدّلها إذا بدك تجرب)</Head>
      <div className="mx-4 rounded-2xl bg-card px-4">
        <Slider label="الأول" value={vals.first} max={20} onChange={(n) => setVals({ ...vals, first: n })} />
        <Slider label="الثاني" value={vals.second} max={20} onChange={(n) => setVals({ ...vals, second: n })} />
        <Slider label="المشاركة" value={vals.part} max={10} onChange={(n) => setVals({ ...vals, part: n })} />
      </div>
      <div className="mx-4 mt-4 flex items-center justify-between rounded-2xl bg-ink p-4 text-white">
        <span className="text-[15px] text-white/70">معك هلأ</span>
        <span className="num text-[28px] font-bold">
          {have}
          <span className="text-[15px] text-white/60"> من 50</span>
        </span>
      </div>
      <Head>عشان تجيب... لازم بالنهائي (من 50)</Head>
      <Group>
        {SCALE.map(([g, min]) => {
          const need = Math.max(0, min - have)
          return (
            <Row
              key={g}
              title={<span className="num font-bold">{g}</span>}
              sub={min === 50 ? 'النجاح' : undefined}
              value={
                need === 0 ? <Pill>مضمونة</Pill> : need > 50 ? <Pill tone="gray">مستحيلة</Pill> : (
                  <span className={`num text-[17px] font-bold ${need > 45 ? 'text-orange' : 'text-label'}`}>{need % 1 ? need.toFixed(1) : need}</span>
                )
              }
            />
          )
        })}
      </Group>
      <p className="mx-6 mt-3 text-[12px] leading-relaxed text-label3">الحدود تقريبية. سلّم الحرف الرسمي بيحدده مدرس المادة حسب توزيع العلامات.</p>
    </>
  )
}

// ---------------- GPA simulator ----------------
export function Gpa() {
  const opts = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'D', 'F']
  const [grades, setGrades] = useState<Record<string, string>>(() => Object.fromEntries(courses.map((c) => [c.code, 'B+'])))
  const hours = courses.reduce((s, c) => s + c.hours, 0)
  const termPts = courses.reduce((s, c) => s + GRADE_POINTS[grades[c.code]] * c.hours, 0)
  const term = termPts / hours
  const next = (student.gpa * student.hoursDone + termPts) / (student.hoursDone + hours)
  const delta = next - student.gpa
  return (
    <>
      <div className="mx-4 grid grid-cols-2 gap-3">
        <Stat label="معدل الفصل المتوقع" value={term.toFixed(2)} />
        <Stat
          dark
          label="التراكمي الجديد"
          value={next.toFixed(2)}
          sub={
            <span className={`num font-semibold ${delta >= 0 ? 'text-[#7ee2a8]' : 'text-[#ff8a8a]'}`}>
              {delta >= 0 ? '+' : ''}
              {delta.toFixed(2)} عن {student.gpa.toFixed(2)}
            </span>
          }
        />
      </div>
      <Head>اختار العلامة اللي بتتوقعها بكل مادة</Head>
      <div className="space-y-2 px-4">
        {courses.map((c) => (
          <div key={c.code} className="rounded-2xl bg-card p-3">
            <div className="flex justify-between text-[15px] font-semibold">
              <span>{c.name}</span>
              <span className="num text-label2">{c.hours} س</span>
            </div>
            <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto">
              {opts.map((o) => (
                <button key={o} onClick={() => setGrades({ ...grades, [c.code]: o })} className={`num shrink-0 rounded-lg px-3 py-1.5 text-[14px] font-bold ${grades[c.code] === o ? 'bg-accent text-white' : 'bg-fill'}`}>
                  {o}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

// ---------------- Study plan ----------------
export function Plan() {
  const inProgress = courses.reduce((s, c) => s + c.hours, 0)
  const left = student.hoursTotal - student.hoursDone
  const afterTerm = Math.max(0, left - inProgress)
  return (
    <>
      <div className="mx-4 flex flex-col items-center rounded-[26px] bg-card py-6">
        <Ring value={student.hoursDone / student.hoursTotal} size={170} stroke={16}>
          <span className="num text-[38px] font-bold leading-none">{Math.round((student.hoursDone / student.hoursTotal) * 100)}%</span>
          <span className="mt-1 text-[13px] text-label2">من خطتك</span>
        </Ring>
        <div className="mt-5 grid w-full grid-cols-3 text-center">
          <div>
            <div className="num text-[22px] font-bold">{student.hoursDone}</div>
            <div className="text-[12px] text-label2">منجزة</div>
          </div>
          <div className="border-x border-sep">
            <div className="num text-[22px] font-bold text-accent">{inProgress}</div>
            <div className="text-[12px] text-label2">هذا الفصل</div>
          </div>
          <div>
            <div className="num text-[22px] font-bold">{afterTerm}</div>
            <div className="text-[12px] text-label2">باقي بعده</div>
          </div>
        </div>
      </div>
      <div className="mt-3">
        <Note tone="accent">
          <b>تخرجك المتوقع:</b> نهاية الفصل الثاني 2026/2027، إذا سجلت <span className="num">{afterTerm}</span> ساعة الفصل الجاي.
        </Note>
      </div>
      <Head>متطلبات الخطة</Head>
      <div className="mx-4 space-y-4 rounded-2xl bg-card p-4">
        {planGroups.map((g) => (
          <div key={g.name}>
            <div className="mb-1.5 flex justify-between text-[14px]">
              <span>{g.name}</span>
              <span className="num text-label2">
                {g.done}/{g.total}
              </span>
            </div>
            <Bar value={g.done / g.total} color={g.done === g.total ? 'var(--color-green)' : 'var(--accent)'} />
          </div>
        ))}
      </div>
      <Head>المواد الباقية عليك</Head>
      <Group>
        {remaining.map((r) => (
          <Row key={r} title={r} />
        ))}
      </Group>
    </>
  )
}

// ---------------- Grading system ----------------
const GRADE_RANGE: Record<string, string> = { 'A': '90 فأكثر', 'A-': '85 إلى 89', 'B+': '80 إلى 84', 'B': '75 إلى 79', 'B-': '70 إلى 74', 'C+': '65 إلى 69', 'C': '60 إلى 64', 'C-': '55 إلى 59', 'D+': '53 إلى 54', 'D': '50 إلى 52', 'F': 'أقل من 50' }

export function GradingSystem() {
  return (
    <>
      <Note>العلامات بالحروف، وكل حرف إله نقاط بتدخل بالمعدل. الحدود بالجدول استرشادية، والحرف النهائي بيعتمده مدرس المادة.</Note>
      <Head>الحروف والنقاط</Head>
      <Group>
        {Object.entries(GRADE_POINTS).map(([g, p]) => (
          <Row key={g} title={<span className="num font-bold">{g}</span>} sub={GRADE_RANGE[g]} value={<span className="num">{p.toFixed(2)}</span>} />
        ))}
      </Group>
      <Head>تقدير المعدل التراكمي</Head>
      <Group>
        <Row title="ممتاز" value={<span className="num">3.65 إلى 4.00</span>} />
        <Row title="جيد جدًا" value={<span className="num">3.00 إلى 3.64</span>} />
        <Row title="جيد" value={<span className="num">2.50 إلى 2.99</span>} />
        <Row title="مقبول" value={<span className="num">2.00 إلى 2.49</span>} />
        <Row title="إنذار أكاديمي" value={<span className="num">أقل من 2.00</span>} />
      </Group>
    </>
  )
}

// ---------------- Exam timetable ----------------
export function Exams() {
  const { clock, goTo } = useStore()
  const list = exams
    .map((e) => ({ e, d: daysBetween(clock, parseDate(e.date)), c: courses.find((x) => x.code === e.course)! }))
    .filter((x) => x.d >= 0)
    .sort((a, b) => a.d - b.d)
  return (
    <>
      <Note>اضغط على أي امتحان وبنوديك على القاعة بالخريطة.</Note>
      <div className="mt-3 space-y-2.5 px-4">
        {list.map(({ e, d, c }) => (
          <button key={e.course + e.kind} onClick={() => goTo(e.place, e.room)} className="press flex w-full items-center gap-3 rounded-2xl bg-card p-3 text-start">
            <span className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl ${d <= 7 ? 'bg-accent text-white' : 'bg-fill'}`}>
              <span className="num text-[20px] font-bold leading-none">{d}</span>
              <span className="text-[10px]">يوم</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-[15px] font-semibold">
                <span className="truncate">{c.name}</span>
                <Pill tone={e.kind === 'نهائي' ? 'accent' : 'orange'}>{e.kind}</Pill>
              </span>
              <span className="num mt-0.5 block text-[12.5px] text-label2">
                {dayLabel(d)} · {DAY_NAMES[parseDate(e.date).getDay()]} {shortDate(e.date)} · {fmt12(e.start)} إلى {fmt12(e.end)}
              </span>
              <span className="num block text-[12.5px] text-label2">
                {placeById(e.place)?.short} · {e.room} · مقعد {e.seat} · {e.mode}
              </span>
            </span>
          </button>
        ))}
      </div>
    </>
  )
}
