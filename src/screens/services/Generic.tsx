import { useState } from 'react'
import { Check, Paperclip, Printer } from 'lucide-react'
import type { DocKey, Field, Service } from '../../catalog'
import { courses, finance, library, student } from '../../data'
import { useStore } from '../../store'
import { Group, Row } from '../../components/ui'
import { shortDate } from '../../lib/time'
import { BIG, Done, Head, Note, inputCls } from './kit'

type RequestService = Extract<Service, { kind: 'request' }>
type InfoService = Extract<Service, { kind: 'info' }>

// ---------------- Any request form from the portal ----------------
function FieldInput({ f, value, onChange }: { f: Field; value: string; onChange: (v: string) => void }) {
  switch (f.type) {
    case 'course':
      return (
        <Group>
          {courses.map((c) => (
            <Row key={c.code} title={c.name} sub={<span className="num">{c.code} · شعبة {c.section}</span>} chevron={false} onClick={() => onChange(c.code)} value={value === c.code ? <Check size={20} className="text-accent" /> : null} />
          ))}
        </Group>
      )
    case 'select':
      return (
        <Group>
          {f.options!.map((o) => (
            <Row key={o} title={o} chevron={false} onClick={() => onChange(o)} value={value === o ? <Check size={20} className="text-accent" /> : null} />
          ))}
        </Group>
      )
    case 'textarea':
      return (
        <div className="mx-4">
          <textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} maxLength={800} className={`${inputCls} resize-none`} placeholder={f.placeholder ?? 'اكتب هون'} />
        </div>
      )
    case 'file':
      return (
        <div className="mx-4">
          <label className="press flex cursor-pointer items-center gap-3 rounded-xl bg-card px-4 py-3.5">
            <Paperclip size={20} className="text-accent" />
            <span className={`flex-1 truncate text-[15px] ${value ? '' : 'text-label3'}`}>{value || 'إرفاق صورة أو ملف PDF'}</span>
            <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => onChange(e.target.files?.[0]?.name ?? '')} />
          </label>
          <p className="mt-1.5 px-1 text-[11.5px] text-label3">بالنسخة التجريبية الملف ما بينرفع لأي مكان.</p>
        </div>
      )
    default:
      return (
        <div className="mx-4">
          <input
            type={f.type === 'date' ? 'date' : 'text'}
            inputMode={f.type === 'number' || f.type === 'phone' ? 'numeric' : undefined}
            value={value}
            onChange={(e) => onChange(f.type === 'number' || f.type === 'phone' ? e.target.value.replace(/\D/g, '').slice(0, 14) : e.target.value)}
            maxLength={120}
            className={`${inputCls} ${f.type === 'number' || f.type === 'phone' ? 'num' : ''}`}
            dir={f.type === 'phone' || f.type === 'number' || f.type === 'date' ? 'ltr' : undefined}
            placeholder={f.placeholder}
          />
        </div>
      )
  }
}

export function RequestForm({ s }: { s: RequestService }) {
  const { addRequest, push } = useStore()
  const [vals, setVals] = useState<Record<number, string>>({})
  const [ref, setRef] = useState<string | null>(null)
  const ready = s.fields.every((_, i) => (vals[i] ?? '').trim().length > 0)
  if (ref)
    return (
      <Done title="انبعت الطلب" sub={<span className="num">رقم الطلب {ref}. رح يوصلك إشعار أول ما ينرد عليه.</span>}>
        <button onClick={() => push({ type: 'service', id: 'requests' })} className="press mt-5 rounded-full bg-accent-soft px-5 py-2 text-[15px] font-semibold text-accent">
          تابع طلباتي
        </button>
      </Done>
    )
  return (
    <>
      <Note>{s.body}</Note>
      {s.fields.map((f, i) => (
        <div key={f.label}>
          <Head>{f.label}</Head>
          <FieldInput f={f} value={vals[i] ?? ''} onChange={(v) => setVals({ ...vals, [i]: v })} />
        </div>
      ))}
      {s.fee && (
        <div className="num mx-4 mt-4 flex items-center justify-between rounded-2xl bg-card px-4 py-3 text-[15px]">
          <span>رسوم الطلب</span>
          <b>{s.fee} د، بتنضاف على حسابك</b>
        </div>
      )}
      <button className={BIG} disabled={!ready} onClick={() => setRef(addRequest(s.title))}>
        ابعت الطلب
      </button>
    </>
  )
}

// ---------------- Information pages ----------------
export function InfoView({ s }: { s: InfoService }) {
  return (
    <>
      {s.sections.map((sec) => (
        <div key={sec.title}>
          <Head>{sec.title}</Head>
          <Group>
            {sec.rows.map(([k, v]) => (
              <Row key={k} title={k} value={<span className="num">{v}</span>} />
            ))}
          </Group>
        </div>
      ))}
      {s.note && (
        <div className="mt-4">
          <Note tone="accent">{s.note}</Note>
        </div>
      )}
    </>
  )
}

// ---------------- Printable documents ----------------
const DUE = Math.abs(finance.balance)
const TERM = 'الفصل الأول 2026/2027'

function docBody(doc: DocKey): { title: string; rows: [string, string][]; table?: { head: string[]; rows: string[][] }; foot?: string; empty?: string } {
  switch (doc) {
    case 'feesCert':
      return {
        title: 'شهادة رسوم جامعية',
        rows: [['الفصل', TERM], ['عدد الساعات المسجلة', '18']],
        table: { head: ['البند', 'المبلغ (د)'], rows: [...finance.items.map((i) => [i.label, String(i.amount)]), ['المجموع', String(finance.termFees)]] },
        foot: 'أعطيت هذه الشهادة بناءً على طلب الطالب دون أدنى مسؤولية على الجامعة.',
      }
    case 'clearanceReport':
      return {
        title: 'كشف براءة الذمة',
        rows: [['تاريخ الكشف', '15/12/2026']],
        table: {
          head: ['الدائرة', 'الحالة'],
          rows: [
            ['الدائرة المالية', `مطلوب ${DUE} د`],
            ['المكتبة', library.loans.some((l) => l.fine) ? 'مطلوب غرامة' : 'بريء الذمة'],
            ['عمادة شؤون الطلبة', 'بريء الذمة'],
            ['المختبرات', 'بريء الذمة'],
            ['السكن الجامعي', 'لا ينطبق'],
          ],
        },
      }
    case 'statusCard':
      return {
        title: 'بطاقة أحوال الطالب',
        rows: [
          ['الدرجة', student.degree], ['السنة الدراسية', student.year], ['الحالة', student.status], ['نوع القبول', student.sponsor],
          ['المعدل التراكمي', student.gpa.toFixed(2)], ['الساعات المنجزة', `${student.hoursDone} من ${student.hoursTotal}`], ['المرشد الأكاديمي', student.advisor],
        ],
      }
    case 'receipts':
      return {
        title: 'إيصالات الدفع',
        rows: [['الفصل', TERM]],
        table: { head: ['التاريخ', 'البيان', 'رقم الإيصال', 'المبلغ (د)'], rows: finance.receipts.map((r) => [shortDate(r.date), r.label, r.ref, String(r.amount)]) },
      }
    case 'paidFees':
      return {
        title: 'كشف الرسوم المدفوعة',
        rows: [],
        table: {
          head: ['الفصل', 'المستحق', 'المدفوع'],
          rows: [[TERM, String(finance.termFees), String(finance.paid)], ['الفصل الثاني 2025/2026', '1302', '1302'], ['الفصل الأول 2025/2026', '1218', '1218']],
        },
      }
    case 'graduationSlip':
      return {
        title: 'قسيمة رسوم التخريج',
        rows: [['الفصل المتوقع للتخرج', 'الثاني 2026/2027']],
        table: { head: ['البند', 'المبلغ (د)'], rows: [['رسوم الوثائق والشهادة', '25'], ['رسوم حفل التخرج', '15'], ['المجموع', '40']] },
        foot: 'تدفع قبل استلام الوثائق.',
      }
    case 'transferPrint':
      return { title: 'طلبات الانتقال', rows: [], empty: 'ما عندك أي طلب انتقال بين التخصصات.' }
  }
}

export function DocView({ doc }: { doc: DocKey }) {
  const d = docBody(doc)
  if (d.empty) return <Note>{d.empty}</Note>
  return (
    <>
      <div className="print-area relative mx-4 overflow-hidden rounded-2xl bg-white p-5 text-[#1a1b22] shadow-sm ring-1 ring-black/5">
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="-rotate-[28deg] text-[46px] font-black text-[#a31e23]/[0.07]">نسخة تجريبية</span>
        </div>
        <div className="flex items-start justify-between border-b-2 border-[#a31e23] pb-3">
          <div>
            <div className="text-[15px] font-bold">معاينة وثيقة</div>
            <div className="text-[12px] text-[#6b6b73]">بالنظام الحقيقي بتطلع من الدائرة المختصة</div>
          </div>
          <div className="text-end text-[11px] text-[#6b6b73]">
            <div>نسخة تجريبية</div>
            <div className="num">15/12/2026</div>
          </div>
        </div>
        <div className="mt-4 text-center text-[18px] font-bold">{d.title}</div>
        <div className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13.5px]">
          {[['اسم الطالب', student.full], ['الرقم الجامعي', student.id], ['الكلية', student.faculty], ['التخصص', student.major], ...d.rows].map(([k, v]) => (
            <div key={k} className="contents">
              <span className="text-[#6b6b73]">{k}</span>
              <span className="num font-semibold">{v}</span>
            </div>
          ))}
        </div>
        {d.table && (
          <table className="mt-4 w-full border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#f3f1ec]">
                {d.table.head.map((h) => (
                  <th key={h} className="border border-[#e4e1da] px-2 py-1.5 text-start font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {d.table.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j} className="num border border-[#e4e1da] px-2 py-1.5">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {d.foot && <p className="mt-4 text-[11.5px] leading-relaxed text-[#6b6b73]">{d.foot}</p>}
        <div className="mt-6 flex justify-between text-[11.5px] text-[#6b6b73]">
          <span>هذه الوثيقة مولدة من نسخة تجريبية ولا يعتد بها.</span>
        </div>
      </div>
      <button className={BIG} onClick={() => window.print()}>
        <Printer size={19} /> اطبع أو احفظ PDF
      </button>
    </>
  )
}
