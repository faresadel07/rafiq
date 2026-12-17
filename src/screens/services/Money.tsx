import { useState } from 'react'
import { Check, CheckCircle2, Clock, CreditCard, Landmark, Smartphone, XCircle } from 'lucide-react'
import { finance, library } from '../../data'
import { useStore } from '../../store'
import { Group, Row, Bar } from '../../components/ui'
import { daysBetween, parseDate, shortDate } from '../../lib/time'
import { BIG, Done, Head, Note } from './kit'

const DUE = Math.abs(finance.balance)

// ---------------- Balance and payment ----------------
export function Finance() {
  const { clock, push } = useStore()
  const [step, setStep] = useState<'view' | 'pick' | 'confirm' | 'done'>('view')
  const [method, setMethod] = useState('cliq')
  const [ref] = useState(() => Math.floor(100000 + Math.random() * 899999))
  const left = daysBetween(clock, parseDate(finance.deadline))
  const methods = [
    { k: 'cliq', t: 'CliQ', s: 'تحويل فوري من تطبيق بنكك', I: Smartphone },
    { k: 'efawateer', t: 'إي فواتيركم', s: 'من أي بنك أو محفظة إلكترونية', I: Landmark },
    { k: 'card', t: 'بطاقة بنكية', s: 'فيزا أو ماستركارد', I: CreditCard },
  ]
  if (step === 'done')
    return (
      <Done title="تم الدفع (تجريبي)" sub={<span className="num">{DUE} دينار · رقم العملية EP-{ref}</span>}>
        <button onClick={() => push({ type: 'service', id: 'receipts' })} className="press mt-5 rounded-full bg-accent-soft px-5 py-2 text-[15px] font-semibold text-accent">
          اعرض الإيصال
        </button>
      </Done>
    )
  return (
    <>
      <div className="mx-4 rounded-[26px] bg-ink p-5 text-white">
        <div className="text-[13px] text-white/60">المتبقي عليك للفصل الأول</div>
        <div className="num mt-1 text-[40px] font-bold leading-none">
          {DUE} <span className="text-[16px] text-white/60">دينار</span>
        </div>
        <div className="mt-4">
          <Bar value={finance.paid / finance.termFees} color="#d9a441" />
        </div>
        <div className="num mt-2 flex justify-between text-[12px] text-white/60">
          <span>دفعت {finance.paid}</span>
          <span>من {finance.termFees}</span>
        </div>
      </div>
      <div className="mx-4 mt-3 flex items-center gap-3 rounded-2xl bg-orange/12 p-4">
        <Clock size={22} className="shrink-0 text-orange" />
        <div className="text-[14px]">
          <b className="num">غرامة التأخير بتبدأ {shortDate(finance.deadline)}/2027</b>
          <div className="num text-label2">باقي {left} يوم. رح نذكرك قبلها بأسبوع.</div>
        </div>
      </div>
      {step === 'view' && (
        <button className={BIG} onClick={() => setStep('pick')}>
          ادفع الآن
        </button>
      )}
      {step === 'pick' && (
        <>
          <Head>طريقة الدفع</Head>
          <Group>
            {methods.map((m) => (
              <Row key={m.k} icon={<m.I size={17} />} iconBg="#212331" title={m.t} sub={m.s} chevron={false} onClick={() => setMethod(m.k)} value={method === m.k ? <Check size={20} className="text-accent" /> : null} />
            ))}
          </Group>
          <button className={BIG} onClick={() => setStep('confirm')}>
            متابعة
          </button>
        </>
      )}
      {step === 'confirm' && (
        <>
          <Head>تأكيد الدفع</Head>
          <Group>
            <Row title="المبلغ" value={<span className="num font-bold text-label">{DUE} د</span>} />
            <Row title="الطريقة" value={methods.find((m) => m.k === method)!.t} />
            <Row title="الجهة" value="الجامعة الهاشمية، الدائرة المالية" />
          </Group>
          <button className={BIG} onClick={() => setStep('done')}>
            <span className="num">أكد ودفع {DUE} دينار</span>
          </button>
          <button className="press mx-auto mt-3 block text-[15px] text-accent" onClick={() => setStep('pick')}>
            تغيير الطريقة
          </button>
        </>
      )}
      <Head>تفاصيل رسوم الفصل</Head>
      <Group>
        {finance.items.map((i) => (
          <Row key={i.label} title={i.label} value={<span className="num">{i.amount} د</span>} />
        ))}
        <Row title={<b>المجموع</b>} value={<b className="num text-label">{finance.termFees} د</b>} />
      </Group>
      <Head>الدفعات السابقة</Head>
      <Group>
        {finance.receipts.map((r) => (
          <Row key={r.ref} title={r.label} sub={<span className="num">{shortDate(r.date)} · {r.ref}</span>} value={<span className="num">{r.amount} د</span>} onClick={() => push({ type: 'service', id: 'receipts' })} />
        ))}
      </Group>
    </>
  )
}

// ---------------- Hours and fees calculator ----------------
export function FeesCalc() {
  const [hours, setHours] = useState(18)
  const fixed = finance.items.filter((i) => !i.label.startsWith('رسوم الساعات'))
  const total = hours * finance.hourFee + fixed.reduce((s, i) => s + i.amount, 0)
  return (
    <>
      <Note>حرّك المؤشر على عدد الساعات اللي ناوي تسجلها، وبتطلعلك الرسوم المتوقعة للفصل.</Note>
      <div className="mx-4 mt-4 rounded-2xl bg-card p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-[15px]">عدد الساعات</span>
          <span className="num text-[28px] font-bold">{hours}</span>
        </div>
        <input type="range" min={3} max={21} step={1} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="mt-2 w-full accent-[var(--accent)]" aria-label="عدد الساعات" />
        <div className="num flex justify-between text-[11px] text-label3">
          <span>3</span>
          <span>12</span>
          <span>21</span>
        </div>
      </div>
      <Head>التفاصيل</Head>
      <Group>
        <Row title={<span className="num">رسوم الساعات ({hours} × {finance.hourFee} د)</span>} value={<span className="num">{hours * finance.hourFee} د</span>} />
        {fixed.map((i) => (
          <Row key={i.label} title={i.label} value={<span className="num">{i.amount} د</span>} />
        ))}
      </Group>
      <div className="mx-4 mt-4 flex items-center justify-between rounded-2xl bg-ink p-4 text-white">
        <span className="text-[15px] text-white/70">المجموع المتوقع</span>
        <span className="num text-[28px] font-bold">{total} د</span>
      </div>
      {hours < 12 && <p className="mx-6 mt-3 text-[12px] text-orange">أقل من 12 ساعة بيعتبر عبء جزئي وبحتاج موافقة.</p>}
      {hours > 18 && <p className="mx-6 mt-3 text-[12px] text-label3">فوق 18 ساعة مسموح للمتوقع تخرجهم فقط.</p>}
    </>
  )
}

// ---------------- Clearance ----------------
export function Clearance() {
  const { push } = useStore()
  const fine = library.loans.reduce((s, l) => s + l.fine, 0)
  const items = [
    { dept: 'الدائرة المالية', ok: false, note: `عليك ${DUE} دينار رسوم الفصل` },
    { dept: 'المكتبة', ok: fine === 0, note: fine ? `غرامة تأخير ${fine} دينار، وكتابين معارين` : 'ما عليك إشي' },
    { dept: 'عمادة شؤون الطلبة', ok: true, note: 'ما عليك إشي' },
    { dept: 'المختبرات', ok: true, note: 'ما عليك إشي' },
    { dept: 'السكن الجامعي', ok: true, note: 'مش ساكن بالسكن' },
    { dept: 'الأنشطة الرياضية', ok: true, note: 'ما عليك إشي' },
  ]
  const clear = items.every((i) => i.ok)
  return (
    <>
      <div className={`mx-4 rounded-2xl p-4 text-[15px] ${clear ? 'bg-green/12' : 'bg-orange/12'}`}>
        {clear ? 'ذمتك بريئة من كل الدوائر.' : <>في <b className="num">{items.filter((i) => !i.ok).length}</b> دوائر لازم تخلص معها قبل التخرج.</>}
      </div>
      <div className="mt-3">
        <Group>
          {items.map((i) => (
            <Row key={i.dept} icon={i.ok ? <CheckCircle2 size={17} /> : <XCircle size={17} />} iconBg={i.ok ? '#1f9d55' : '#e07b00'} title={i.dept} sub={i.note} />
          ))}
        </Group>
      </div>
      <button className={BIG} onClick={() => push({ type: 'service', id: 'finance' })}>
        ادفع المتبقي
      </button>
    </>
  )
}
