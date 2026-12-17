import { useMemo, useState } from 'react'
import { Star, Wifi } from 'lucide-react'
import { courses, library, printBalance, student, DAY_NAMES } from '../../data'
import { evalQuestions } from '../../portal'
import { useStore } from '../../store'
import { Group, Row, Pill, Ring, Bar } from '../../components/ui'
import { daysBetween, parseDate, shortDate } from '../../lib/time'
import { BIG, Done, Head, Note, inputCls } from './kit'

// ---------------- Library ----------------
export function Library() {
  const { clock, push } = useStore()
  const [extended, setExtended] = useState<Record<string, boolean>>({})
  const fines = library.loans.reduce((s, l) => s + l.fine, 0)
  return (
    <>
      {fines > 0 && <Note tone="warn">عليك غرامة <b className="num">{fines}</b> دينار. ادفعها من الوضع المالي أو من المكتبة.</Note>}
      <Head>الكتب المعارة</Head>
      <div className="space-y-3 px-4">
        {library.loans.map((l) => {
          const d = daysBetween(clock, parseDate(l.due)) + (extended[l.title] ? 14 : 0)
          return (
            <div key={l.title} className="rounded-2xl bg-card p-4">
              <div dir="ltr" className="text-end">
                <div className="text-[16px] font-semibold">{l.title}</div>
                <div className="text-[13px] text-label2">{l.author}</div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                {d < 0 ? (
                  <Pill tone="red">
                    <span className="num">متأخر {Math.abs(d)} يوم · غرامة {l.fine} د</span>
                  </Pill>
                ) : (
                  <Pill tone={d <= 3 ? 'orange' : 'accent'}>
                    <span className="num">رجّعه خلال {d} يوم</span>
                  </Pill>
                )}
                <button
                  disabled={extended[l.title] || d < 0}
                  onClick={() => setExtended({ ...extended, [l.title]: true })}
                  className="press rounded-full bg-fill px-3 py-1.5 text-[13px] font-semibold text-accent disabled:text-label3"
                >
                  {extended[l.title] ? 'تم التمديد' : d < 0 ? 'ما بينمدد' : 'مدد أسبوعين'}
                </button>
              </div>
            </div>
          )
        })}
      </div>
      <Head>المكتبة</Head>
      <Group>
        <Row title="ساعات الدوام" value="8:00 ص حتى 6:00 م" />
        <Row title="الرقم السري للمكتبة" sub="للدخول على المكتبة الإلكترونية وقواعد البيانات" onClick={() => push({ type: 'service', id: 'libPin' })} />
      </Group>
    </>
  )
}

// ---------------- Print balance ----------------
export function PrintBal() {
  const { showToast } = useStore()
  const [added, setAdded] = useState(0)
  const left = printBalance.left + added
  return (
    <>
      <div className="mx-4 flex flex-col items-center rounded-[26px] bg-card py-6">
        <Ring value={left / (printBalance.total + added)} size={150} stroke={14} color="var(--ink)">
          <span className="num text-[34px] font-bold">{left}</span>
          <span className="text-[12px] text-label2">ورقة باقية</span>
        </Ring>
      </div>
      <Head>اشحن رصيدك (الورقة بقرشين)</Head>
      <div className="mx-4 grid grid-cols-3 gap-2">
        {[50, 100, 200].map((n) => (
          <button
            key={n}
            onClick={() => {
              setAdded(added + n)
              showToast(`انضاف ${n} ورقة لرصيدك`)
            }}
            className="press rounded-2xl bg-card py-4 text-center"
          >
            <div className="num text-[20px] font-bold">+{n}</div>
            <div className="num text-[12px] text-label2">{(n * 0.02).toFixed(2)} د</div>
          </button>
        ))}
      </div>
      <p className="mx-6 mt-3 text-[12px] text-label3">بتطبع من أي طابعة بالمكتبة أو مختبرات الكليات بالبطاقة الجامعية.</p>
    </>
  )
}

// ---------------- Counseling booking ----------------
export function Counsel() {
  const { clock, addRequest } = useStore()
  const days = useMemo(() => {
    const out: Date[] = []
    const d = new Date(clock)
    while (out.length < 5) {
      d.setDate(d.getDate() + 1)
      if (d.getDay() <= 4) out.push(new Date(d))
    }
    return out
  }, [clock])
  const [day, setDay] = useState(0)
  const [slot, setSlot] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const slots = ['9:00', '10:00', '11:00', '12:30', '1:30', '2:30']
  const busy = new Set([`${day % 2}-10:00`, `${(day + 1) % 3}-12:30`, '0-9:00'])
  if (done)
    return <Done title="انحجز موعدك" sub={<span className="num">{DAY_NAMES[days[day].getDay()]} {days[day].getDate()}/{days[day].getMonth() + 1} الساعة {slot}، مكتب الإرشاد بعمادة شؤون الطلبة. كل إشي سري.</span>} />
  return (
    <>
      <Note>جلسة مع مرشد نفسي مختص. مجانية وسرية تمامًا، وما بتظهر بأي سجل أكاديمي.</Note>
      <Head>اختار اليوم</Head>
      <div className="mx-4 grid grid-cols-5 gap-2">
        {days.map((d, i) => (
          <button
            key={i}
            onClick={() => {
              setDay(i)
              setSlot(null)
            }}
            className={`press rounded-2xl py-2.5 text-center ${day === i ? 'bg-accent text-white' : 'bg-card'}`}
          >
            <div className="text-[11px] opacity-75">{DAY_NAMES[d.getDay()]}</div>
            <div className="num text-[18px] font-bold">{d.getDate()}</div>
          </button>
        ))}
      </div>
      <Head>المواعيد المتاحة</Head>
      <div className="mx-4 grid grid-cols-3 gap-2">
        {slots.map((s) => {
          const b = busy.has(`${day}-${s}`)
          return (
            <button key={s} disabled={b} onClick={() => setSlot(s)} className={`num press rounded-xl py-3 text-[16px] font-semibold ${slot === s ? 'bg-accent text-white' : 'bg-card'} disabled:text-label3 disabled:line-through`}>
              {s}
            </button>
          )
        })}
      </div>
      <button
        className={BIG}
        disabled={!slot}
        onClick={() => {
          addRequest('موعد إرشاد نفسي')
          setDone(true)
        }}
      >
        احجز الموعد
      </button>
    </>
  )
}

// ---------------- Health insurance ----------------
export function Insurance() {
  const { goTo } = useStore()
  return (
    <>
      <div className="mx-4 overflow-hidden rounded-[24px] bg-gradient-to-br from-[#a31e23] to-[#5e0f13] p-5 text-white">
        <div className="flex items-center justify-between">
          <span className="text-[15px] font-semibold">التأمين الصحي الجامعي</span>
          <Pill tone="white">فعّال</Pill>
        </div>
        <div className="mt-6 text-[20px] font-bold">{student.full}</div>
        <div className="num mt-1 text-[14px] opacity-80">رقم التأمين HU-INS-48213 · الدرجة الأولى</div>
        <div className="num mt-0.5 text-[13px] opacity-70">ساري حتى 30/09/2027</div>
      </div>
      <Head>وين بتتعالج</Head>
      <Group>
        <Row title="المركز الصحي بالجامعة" sub="الأحد إلى الخميس 8:00 حتى 4:00" value="مجاني" onClick={() => goTo('clinic')} />
        <Row title="مستشفى الأمير حمزة" sub="شبكة التأمين، عمّان" chevron={false} />
        <Row title="مستشفى الزرقاء الحكومي" sub="شبكة التأمين، الزرقاء" chevron={false} />
      </Group>
      <Head>شو بيغطي</Head>
      <Group>
        <Row title="المراجعات والأدوية بالمركز الصحي" value="100%" />
        <Row title="الإقامة بالمستشفيات الحكومية" value="درجة أولى" />
        <Row title="الأسنان والنظارات" value="غير مشمول" />
      </Group>
    </>
  )
}

// ---------------- Clubs ----------------
const CLUBS: [string, string, number][] = [
  ['نادي البرمجة', 'هاكاثونات وورش أسبوعية', 214],
  ['نادي الريادة', 'مشاريع ناشئة ومسابقات', 167],
  ['النادي الرياضي', 'دوريات وبطولات', 389],
  ['نادي الأدب', 'أمسيات وكتابة', 92],
  ['نادي التصوير', 'رحلات تصوير ومعارض', 131],
  ['نادي التطوع', 'مبادرات خدمة مجتمع', 276],
]

export function Clubs() {
  const { push, showToast } = useStore()
  const [joined, setJoined] = useState<Record<string, boolean>>({ 'نادي البرمجة': true })
  return (
    <>
      <Note tone="accent">
        انتخابات الهيئات الإدارية للأندية يوم <b className="num">07/01</b>. الترشح مفتوح حتى <span className="num">30/12</span>.
      </Note>
      <Head>الأندية</Head>
      <Group>
        {CLUBS.map(([n, s, m]) => (
          <Row
            key={n}
            title={n}
            sub={<span className="num">{s} · {m + (joined[n] ? 1 : 0)} عضو</span>}
            chevron={false}
            onClick={() => {
              setJoined({ ...joined, [n]: !joined[n] })
              showToast(joined[n] ? `طلعت من ${n}` : `صرت عضو بـ${n}`)
            }}
            value={joined[n] ? <Pill>عضو</Pill> : <span className="text-[14px] font-semibold text-accent">انضم</span>}
          />
        ))}
      </Group>
      <Head>الانتخابات</Head>
      <Group>
        <Row title="المرشحين والتصويت" onClick={() => push({ type: 'service', id: 'elections' })} />
        <Row title="ترشح لعضوية الهيئة الإدارية" onClick={() => push({ type: 'service', id: 'candidacy' })} />
      </Group>
    </>
  )
}

// ---------------- Club elections ----------------
const CANDIDATES = [
  { name: 'ليث الحوامدة', major: 'علم الحاسوب، سنة رابعة', plan: 'ورشة أسبوعية وهاكاثون كل فصل' },
  { name: 'سارة القضاة', major: 'هندسة البرمجيات، سنة ثالثة', plan: 'شراكات تدريب مع شركات أردنية' },
  { name: 'يزن المساعيد', major: 'تكنولوجيا معلومات الأعمال، سنة ثالثة', plan: 'مسار تعلم للمبتدئين ونادي مقابلات' },
]

export function Elections() {
  const { clock } = useStore()
  const voteDay = parseDate('2027-01-07')
  const left = daysBetween(clock, voteDay)
  const [pick, setPick] = useState<string | null>(null)
  return (
    <>
      <Note tone="accent">
        انتخابات نادي البرمجة (أنت عضو فيه). يوم الاقتراع الخميس <b className="num">{shortDate('2027-01-07')}</b>
        {left > 0 && <span className="num">، بعد {left} يوم</span>}.
      </Note>
      <Head>المرشحين</Head>
      <Group>
        {CANDIDATES.map((c) => (
          <Row
            key={c.name}
            title={c.name}
            sub={`${c.major} · ${c.plan}`}
            chevron={false}
            onClick={() => setPick(c.name)}
            value={<span className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${pick === c.name ? 'border-accent bg-accent' : 'border-label3'}`}>{pick === c.name && <span className="h-2 w-2 rounded-full bg-white" />}</span>}
          />
        ))}
      </Group>
      <button className={BIG} disabled>
        {left > 0 ? 'التصويت بيفتح يوم الاقتراع' : 'صوّت'}
      </button>
      <p className="mx-6 mt-3 text-center text-[12px] text-label3">التصويت سري، وكل طالب بيصوت مرة وحدة بالنادي اللي هو عضو فيه.</p>
    </>
  )
}

// ---------------- Wi-Fi ----------------
export function WifiPage() {
  const [sent, setSent] = useState(false)
  return (
    <>
      <div className="mx-4 flex items-center gap-4 rounded-[24px] bg-card p-5">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-white">
          <Wifi size={28} />
        </span>
        <div>
          <div className="text-[18px] font-bold" dir="ltr">HU-Students</div>
          <div className="text-[14px] text-label2">اسم المستخدم هو رقمك الجامعي</div>
        </div>
      </div>
      <Head>كلمة السر</Head>
      <Group>
        <Row title="ابعتلي كلمة سر جديدة برسالة" chevron={false} onClick={() => setSent(true)} value={sent ? <Pill>انبعتت</Pill> : null} />
      </Group>
      <Head>طريقة الاتصال</Head>
      <Group>
        <Row title="1. افتح إعدادات الواي فاي" />
        <Row title="2. اختار شبكة HU-Students" />
        <Row title="3. ادخل رقمك الجامعي وكلمة السر" />
      </Group>
      <p className="mx-6 mt-3 text-[12px] text-label3">لأسباب أمان التطبيق ما بيعرض كلمات السر على الشاشة.</p>
    </>
  )
}

// ---------------- Dinar initiative ----------------
export function Dinar() {
  const { addRequest } = useStore()
  const [amount, setAmount] = useState(1)
  const [done, setDone] = useState(false)
  const raised = 18420
  const goal = 25000
  if (done) return <Done title="الله يجزيك الخير" sub={<span className="num">تبرعك بـ {amount} دينار رح يوصل لزميل محتاج، وبينضاف لرسومك الجاية.</span>} />
  return (
    <>
      <Note>مبادرة دينار: كل طالب بيتبرع بدينار أو أكثر، والمبلغ بيروح لدفع رسوم زملاء ما بيقدروا يدفعوا. التبرع بيضاف على رسومك ومحدا بيعرف مين تبرع.</Note>
      <div className="mx-4 mt-3 rounded-2xl bg-card p-4">
        <div className="num flex justify-between text-[14px]">
          <span className="font-semibold">{raised.toLocaleString('en')} د</span>
          <span className="text-label2">الهدف {goal.toLocaleString('en')} د</span>
        </div>
        <div className="mt-2">
          <Bar value={raised / goal} color="var(--color-gold)" />
        </div>
        <div className="num mt-2 text-[12px] text-label2">استفاد لحد هلأ 143 طالب وطالبة هذا الفصل</div>
      </div>
      <Head>قيمة التبرع</Head>
      <div className="mx-4 grid grid-cols-4 gap-2">
        {[1, 2, 5, 10].map((n) => (
          <button key={n} onClick={() => setAmount(n)} className={`num press rounded-2xl py-3.5 text-[18px] font-bold ${amount === n ? 'bg-accent text-white' : 'bg-card'}`}>
            {n} د
          </button>
        ))}
      </div>
      <button
        className={BIG}
        onClick={() => {
          addRequest(`تبرع لمبادرة دينار (${amount} د)`)
          setDone(true)
        }}
      >
        <span className="num">تبرع بـ {amount} دينار</span>
      </button>
    </>
  )
}

// ---------------- Faculty evaluation ----------------
export function Evaluation() {
  const { showToast } = useStore()
  const [done, setDone] = useState<Record<string, boolean>>({ '1503461': true })
  const [open, setOpen] = useState<string | null>(null)
  const [ans, setAns] = useState<number[]>([])
  const [note, setNote] = useState('')
  const list = courses.filter((c) => c.doctor.startsWith('د.') || c.doctor.startsWith('م.'))
  const left = list.filter((c) => !done[c.code]).length
  const cur = list.find((c) => c.code === open)

  if (cur)
    return (
      <>
        <Note>
          تقييم <b>{cur.doctor}</b> بمادة {cur.name}. التقييم سري تمامًا، والدكتور بيشوف بس النتائج المجمعة بعد إعلان العلامات.
        </Note>
        {evalQuestions.map((q, i) => (
          <div key={q} className="mx-4 mt-3 rounded-2xl bg-card p-4">
            <div className="text-[15px]">{q}</div>
            <div className="mt-2 flex justify-center gap-2" dir="ltr">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} onClick={() => setAns(Object.assign([...ans], { [i]: n }))} aria-label={`${n} من 5`} className="press p-1">
                  <Star size={30} className={n <= (ans[i] ?? 0) ? 'fill-gold text-gold' : 'text-label3'} />
                </button>
              ))}
            </div>
          </div>
        ))}
        <Head>ملاحظة للقسم (اختياري)</Head>
        <div className="mx-4">
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className={`${inputCls} resize-none`} placeholder="اكتب ملاحظتك" maxLength={500} />
        </div>
        <button
          className={BIG}
          disabled={evalQuestions.some((_, i) => !ans[i])}
          onClick={() => {
            setDone({ ...done, [cur.code]: true })
            setOpen(null)
            setAns([])
            setNote('')
            showToast('انحفظ تقييمك')
          }}
        >
          ابعت التقييم
        </button>
      </>
    )

  return (
    <>
      <Note tone={left ? 'warn' : 'plain'}>
        {left ? <>باقي عليك <b className="num">{left}</b> تقييمات. لازم تخلصها قبل ما تظهر علاماتك النهائية.</> : 'خلصت كل التقييمات. شكرًا إلك.'}
      </Note>
      <div className="mt-3">
        <Group>
          {list.map((c) => (
            <Row key={c.code} title={c.doctor} sub={c.name} onClick={done[c.code] ? undefined : () => setOpen(c.code)} value={done[c.code] ? <Pill>تم</Pill> : <Pill tone="orange">قيّم</Pill>} />
          ))}
        </Group>
      </div>
    </>
  )
}

// ---------------- Surveys ----------------
const SURVEYS = [
  { id: 's1', title: 'رضا الطلبة عن الخدمات الإلكترونية', qs: ['سهولة استخدام البوابة', 'سرعة الرد على الطلبات', 'وضوح المعلومات المنشورة'] },
  { id: 's2', title: 'تقييم أهداف مادة تحليل وتصميم النظم', qs: ['حققت المادة أهدافها المعلنة', 'الواجبات ساعدتني أفهم المادة', 'المادة مرتبطة بسوق العمل'] },
]
const SCALE5 = ['ضعيف', 'مقبول', 'جيد', 'جيد جدًا', 'ممتاز']

export function Surveys() {
  const { showToast } = useStore()
  const [done, setDone] = useState<Record<string, boolean>>({})
  const [open, setOpen] = useState<string | null>(null)
  const [ans, setAns] = useState<Record<number, number>>({})
  const cur = SURVEYS.find((s) => s.id === open)
  if (cur)
    return (
      <>
        <Note>{cur.title}</Note>
        {cur.qs.map((q, i) => (
          <div key={q}>
            <Head>{q}</Head>
            <div className="mx-4 grid grid-cols-5 gap-1.5">
              {SCALE5.map((l, n) => (
                <button key={l} onClick={() => setAns({ ...ans, [i]: n + 1 })} className={`press rounded-xl py-2.5 text-[12px] font-semibold ${ans[i] === n + 1 ? 'bg-accent text-white' : 'bg-card'}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        ))}
        <button
          className={BIG}
          disabled={cur.qs.some((_, i) => !ans[i])}
          onClick={() => {
            setDone({ ...done, [cur.id]: true })
            setOpen(null)
            setAns({})
            showToast('شكرًا، انحفظت إجاباتك')
          }}
        >
          إرسال
        </button>
      </>
    )
  return (
    <div className="mt-1">
      <Group>
        {SURVEYS.map((s) => (
          <Row key={s.id} title={s.title} sub={<span className="num">{s.qs.length} أسئلة · أقل من دقيقة</span>} onClick={done[s.id] ? undefined : () => setOpen(s.id)} value={done[s.id] ? <Pill>تم</Pill> : <Pill tone="orange">جديد</Pill>} />
        ))}
      </Group>
    </div>
  )
}
