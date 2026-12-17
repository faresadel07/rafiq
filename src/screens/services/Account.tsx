import { useState } from 'react'
import { Check, Eye, EyeOff, Search } from 'lucide-react'
import { rules } from '../../portal'
import { useStore, type RequestStatus } from '../../store'
import { Group, Row, Pill } from '../../components/ui'
import { shortDate } from '../../lib/time'
import { BIG, Done, Head, Note, inputCls } from './kit'

// ---------------- SMS alerts ----------------
export function Sms() {
  const [on, setOn] = useState<Record<string, boolean>>({ marks: true, abs: true, fees: true, exams: false, news: false })
  const items: [string, string, string][] = [
    ['marks', 'العلامات', 'أول ما تنزل علامة'],
    ['abs', 'الغياب', 'لما تقرب من حد الحرمان'],
    ['fees', 'الرسوم', 'قبل موعد الدفع بأسبوع'],
    ['exams', 'الامتحانات', 'قبل كل امتحان بيوم'],
    ['news', 'أخبار الجامعة', 'الإعلانات العامة'],
  ]
  return (
    <>
      <Note>
        الرسائل بتوصل على الرقم <b className="num" dir="ltr">079 ••• 4812</b>. الإشعارات داخل التطبيق شغالة دايمًا ومجانية.
      </Note>
      <div className="mt-3">
        <Group>
          {items.map(([k, t, s]) => (
            <Row
              key={k}
              title={t}
              sub={s}
              chevron={false}
              onClick={() => setOn({ ...on, [k]: !on[k] })}
              value={
                <span className={`relative inline-block h-[31px] w-[51px] rounded-full transition-colors ${on[k] ? 'bg-green' : 'bg-fill2'}`}>
                  <span className={`absolute top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow transition-all ${on[k] ? 'start-[22px]' : 'start-[2px]'}`} />
                </span>
              }
            />
          ))}
        </Group>
      </div>
    </>
  )
}

// ---------------- Change password ----------------
function strength(p: string) {
  let s = 0
  if (p.length >= 8) s++
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++
  if (/\d/.test(p)) s++
  if (/[^A-Za-z0-9]/.test(p)) s++
  return s
}

export function Password() {
  const [cur, setCur] = useState('')
  const [p1, setP1] = useState('')
  const [p2, setP2] = useState('')
  const [show, setShow] = useState(false)
  const [done, setDone] = useState(false)
  const s = strength(p1)
  const labels = ['ضعيفة جدًا', 'ضعيفة', 'متوسطة', 'قوية', 'قوية جدًا']
  const colors = ['var(--color-red)', 'var(--color-red)', 'var(--color-orange)', 'var(--color-green)', 'var(--color-green)']
  const ok = cur.length > 0 && s >= 3 && p1 === p2 && p1 !== cur
  if (done) return <Done title="تغيرت كلمة السر" sub="استخدم كلمة السر الجديدة بالمرة الجاية. ما انحفظ إشي منها بالتطبيق." />
  const type = show ? 'text' : 'password'
  return (
    <>
      <Note>هاي الصفحة تجريبية: ما بتغير كلمة سرك الحقيقية وما بتحفظ إشي من اللي بتكتبه.</Note>
      <Head>كلمة السر الحالية</Head>
      <div className="mx-4">
        <input type={type} value={cur} onChange={(e) => setCur(e.target.value)} className={inputCls} autoComplete="off" dir="ltr" />
      </div>
      <Head>كلمة السر الجديدة</Head>
      <div className="relative mx-4">
        <input type={type} value={p1} onChange={(e) => setP1(e.target.value)} className={inputCls} autoComplete="new-password" dir="ltr" />
        <button onClick={() => setShow(!show)} className="absolute end-3 top-1/2 -translate-y-1/2 text-label2" aria-label={show ? 'إخفاء' : 'إظهار'}>
          {show ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
      {p1 && (
        <div className="mx-5 mt-2">
          <div className="flex gap-1">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i < s ? colors[s] : 'var(--fill2)' }} />
            ))}
          </div>
          <div className="mt-1 text-[12px]" style={{ color: colors[s] }}>
            {labels[s]}
          </div>
        </div>
      )}
      <ul className="mx-6 mt-2 space-y-0.5 text-[12.5px] text-label2">
        {[
          [p1.length >= 8, '8 أحرف على الأقل'],
          [/[A-Z]/.test(p1) && /[a-z]/.test(p1), 'حروف كبيرة وصغيرة'],
          [/\d/.test(p1), 'رقم واحد على الأقل'],
          [p1 !== '' && p1 !== cur, 'مختلفة عن الحالية'],
        ].map(([good, t]) => (
          <li key={t as string} className={`flex items-center gap-1.5 ${good ? 'text-green' : ''}`}>
            <Check size={13} className={good ? '' : 'opacity-30'} /> {t}
          </li>
        ))}
      </ul>
      <Head>أعد كتابة كلمة السر الجديدة</Head>
      <div className="mx-4">
        <input type={type} value={p2} onChange={(e) => setP2(e.target.value)} className={inputCls} autoComplete="new-password" dir="ltr" />
        {p2 && p1 !== p2 && <div className="mt-1.5 px-1 text-[12.5px] text-red">الكلمتين مش متطابقتين</div>}
      </div>
      <button className={BIG} disabled={!ok} onClick={() => setDone(true)}>
        غيّر كلمة السر
      </button>
    </>
  )
}

// ---------------- Phone number ----------------
export function Phone() {
  const [num, setNum] = useState('')
  const [step, setStep] = useState<'num' | 'code' | 'done'>('num')
  const [code, setCode] = useState('')
  const valid = /^07[789]\d{7}$/.test(num)
  if (step === 'done') return <Done title="تحدّث رقمك" sub={<span className="num" dir="ltr">{num.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3')}</span>} />
  return (
    <>
      <Note>
        الرقم الحالي: <b className="num" dir="ltr">079 ••• 4812</b>
      </Note>
      {step === 'num' ? (
        <>
          <Head>الرقم الجديد</Head>
          <div className="mx-4">
            <input inputMode="numeric" value={num} onChange={(e) => setNum(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="07XXXXXXXX" className={`${inputCls} num`} dir="ltr" />
            {num.length === 10 && !valid && <div className="mt-1.5 px-1 text-[12.5px] text-red">الرقم لازم يبدأ بـ 077 أو 078 أو 079</div>}
          </div>
          <button className={BIG} disabled={!valid} onClick={() => setStep('code')}>
            ابعتلي رمز تحقق
          </button>
        </>
      ) : (
        <>
          <Head>
            رمز التحقق اللي وصلك على <span className="num" dir="ltr">{num}</span>
          </Head>
          <div className="mx-4">
            <input inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="4 أرقام" className={`${inputCls} num text-center text-[22px] tracking-[0.5em]`} dir="ltr" />
          </div>
          <p className="mx-6 mt-2 text-[12px] text-label3">بالنسخة التجريبية أي 4 أرقام بتمشي.</p>
          <button className={BIG} disabled={code.length !== 4} onClick={() => setStep('done')}>
            تأكيد
          </button>
        </>
      )}
    </>
  )
}

// ---------------- Complaints and suggestions ----------------
export function Contact() {
  const { addRequest } = useStore()
  const [kind, setKind] = useState('اقتراح')
  const [to, setTo] = useState('عمادة شؤون الطلبة')
  const [msg, setMsg] = useState('')
  const [ref, setRef] = useState<string | null>(null)
  if (ref) return <Done title="وصلت رسالتك" sub={<span className="num">رقم المتابعة {ref}. بيوصلك الرد خلال 3 أيام دوام.</span>} />
  return (
    <>
      <Head>النوع</Head>
      <div className="mx-4 flex gap-2">
        {['اقتراح', 'شكوى', 'استفسار'].map((k) => (
          <button key={k} onClick={() => setKind(k)} className={`press flex-1 rounded-xl py-2.5 text-[15px] font-semibold ${kind === k ? 'bg-accent text-white' : 'bg-card'}`}>
            {k}
          </button>
        ))}
      </div>
      <Head>لمين؟</Head>
      <div className="mx-4">
        <select value={to} onChange={(e) => setTo(e.target.value)} className={inputCls}>
          {['عمادة شؤون الطلبة', 'دائرة القبول والتسجيل', 'الدائرة المالية', 'مركز الحاسوب', 'الكلية', 'رئاسة الجامعة'].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </div>
      <Head>رسالتك</Head>
      <div className="mx-4">
        <textarea rows={5} value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={1000} className={`${inputCls} resize-none`} placeholder="اكتب بالتفصيل" />
        <div className="num mt-1 px-1 text-end text-[11px] text-label3">{msg.length}/1000</div>
      </div>
      <button className={BIG} disabled={msg.trim().length < 10} onClick={() => setRef(addRequest(`${kind} إلى ${to}`))}>
        إرسال
      </button>
    </>
  )
}

// ---------------- My requests ----------------
const STATUS: Record<RequestStatus, { label: string; tone: 'accent' | 'orange' | 'red' | 'gray'; step: number }> = {
  submitted: { label: 'انبعت', tone: 'gray', step: 1 },
  review: { label: 'قيد المراجعة', tone: 'orange', step: 2 },
  approved: { label: 'انقبل', tone: 'accent', step: 3 },
  rejected: { label: 'انرفض', tone: 'red', step: 3 },
}

export function Requests() {
  const { requests } = useStore()
  if (!requests.length) return <Note>ما قدمت أي طلب لحد هلأ.</Note>
  return (
    <div className="space-y-3 px-4">
      {requests.map((r) => {
        const st = STATUS[r.status]
        return (
          <div key={r.ref} className="rounded-2xl bg-card p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="text-[15px] font-semibold">{r.title}</div>
              <Pill tone={st.tone}>{st.label}</Pill>
            </div>
            <div className="num mt-0.5 text-[12px] text-label2">
              {r.ref} · {shortDate(r.date)}
            </div>
            <div className="mt-3 flex items-center gap-1.5">
              {['انبعت', 'مراجعة', 'قرار'].map((l, i) => (
                <div key={l} className="flex-1">
                  <div className={`h-1.5 rounded-full ${i < st.step ? (r.status === 'rejected' && i === 2 ? 'bg-red' : 'bg-accent') : 'bg-fill2'}`} />
                  <div className="mt-1 text-[10.5px] text-label2">{l}</div>
                </div>
              ))}
            </div>
            {r.note && <div className="mt-2 text-[13px] text-label2">{r.note}</div>}
          </div>
        )
      })}
    </div>
  )
}

// ---------------- Rules: ask in plain words ----------------
export function Regulations() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<number | null>(null)
  const query = q.trim()
  const list = query ? rules.filter((r) => r.q.includes(query) || r.keys.some((k) => query.includes(k) || k.includes(query))) : rules
  return (
    <>
      <div className="mx-4 flex h-11 items-center gap-2 rounded-xl bg-fill2 px-3">
        <Search size={17} className="text-label2" />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setOpen(null)
          }}
          placeholder="اسأل: كم مرة بقدر أغيب؟"
          className="flex-1 bg-transparent text-[16px] outline-none placeholder:text-label3"
          aria-label="اسأل عن التعليمات"
        />
      </div>
      <div className="mt-4 space-y-2.5 px-4">
        {list.map((r) => {
          const i = rules.indexOf(r)
          const isOpen = open === i || (query !== '' && list.length === 1)
          return (
            <button key={r.q} onClick={() => setOpen(isOpen ? null : i)} className="press block w-full rounded-2xl bg-card p-4 text-start">
              <div className="text-[15.5px] font-semibold">{r.q}</div>
              {isOpen && (
                <>
                  <div className="mt-2 text-[14.5px] leading-relaxed">{r.a}</div>
                  <div className="mt-2 text-[12px] text-label3">المصدر: {r.src}</div>
                </>
              )}
            </button>
          )
        })}
        {list.length === 0 && <Note>ما لقيت جواب لسؤالك. جرب كلمة ثانية، أو اسأل مرشدك الأكاديمي.</Note>}
      </div>
      <p className="mx-6 mt-3 text-[12px] leading-relaxed text-label3">الأجوبة مبسطة للتوضيح. النص الرسمي للتعليمات هو المرجع.</p>
    </>
  )
}
