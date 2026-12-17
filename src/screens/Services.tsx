import { useState } from 'react'
import { Search } from 'lucide-react'
import { CATEGORIES, SERVICES, type Service } from '../catalog'
import { useStore } from '../store'
import { LargeTitle, Group, Row, Pill, PageBar, DemoNote } from '../components/ui'
import { SvcIcon } from '../components/serviceIcons'

const FEATURED = ['registration', 'marks', 'finance', 'exams', 'calc', 'gpa', 'plan', 'requests']

export function ServiceRow({ s }: { s: Service }) {
  const { push } = useStore()
  return (
    <Row
      icon={<SvcIcon name={s.icon} />}
      iconBg={s.color}
      title={
        <span className="flex items-center gap-1.5">
          {s.title}
          {s.tag && <Pill tone={s.tag === 'جديد' || s.tag === 'ذكي' ? 'accent' : 'gray'}>{s.tag}</Pill>}
        </span>
      }
      sub={s.sub}
      onClick={() => push({ type: 'service', id: s.id })}
    />
  )
}

export default function Services() {
  const { push, requests } = useStore()
  const [q, setQ] = useState('')
  const query = q.trim()
  const hits = query ? SERVICES.filter((s) => s.title.includes(query) || s.sub?.includes(query)) : []
  const open = requests.filter((r) => r.status === 'submitted' || r.status === 'review').length

  return (
    <div className="pb-6">
      <LargeTitle title="الخدمات" sub={`كل خدمات البوابة، ${SERVICES.length} خدمة بمكان واحد`} />
      <div className="mx-4 mt-1 flex h-10 items-center gap-2 rounded-xl bg-fill2 px-3">
        <Search size={17} className="text-label2" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث عن خدمة" className="flex-1 bg-transparent text-[16px] outline-none placeholder:text-label3" aria-label="ابحث عن خدمة" />
      </div>

      {query ? (
        <div className="mt-4">
          {hits.length ? (
            <Group>
              {hits.map((s) => <ServiceRow key={s.id} s={s} />)}
            </Group>
          ) : (
            <div className="mt-10 text-center text-label2">ما في خدمة بهاد الاسم</div>
          )}
        </div>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-4 gap-y-4 px-3">
            {FEATURED.map((id) => {
              const s = SERVICES.find((x) => x.id === id)!
              return (
                <button key={id} onClick={() => push({ type: 'service', id })} className="press flex flex-col items-center gap-1.5">
                  <span className="relative flex h-[54px] w-[54px] items-center justify-center rounded-[16px] text-white" style={{ background: s.color }}>
                    <SvcIcon name={s.icon} size={24} />
                    {id === 'requests' && open > 0 && (
                      <span className="num absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold ring-2 ring-bg">{open}</span>
                    )}
                  </span>
                  <span className="line-clamp-2 px-1 text-center text-[11.5px] font-medium leading-tight">{s.title}</span>
                </button>
              )
            })}
          </div>

          <div className="mb-1.5 mt-7 px-8 text-[13px] font-semibold text-label2">أقسام البوابة</div>
          <Group>
            {CATEGORIES.map((c) => {
              const n = SERVICES.filter((s) => s.cat === c.id).length
              return (
                <Row key={c.id} icon={<SvcIcon name={c.icon} />} iconBg={c.color} title={c.title} value={<span className="num">{n}</span>} onClick={() => push({ type: 'category', id: c.id })} />
              )
            })}
          </Group>
        </>
      )}
      <DemoNote />
    </div>
  )
}

export function CategoryPage({ id }: { id: string }) {
  const cat = CATEGORIES.find((c) => c.id === id)
  const items = SERVICES.filter((s) => s.cat === id)
  return (
    <div className="min-h-full pb-10">
      <PageBar title={cat?.title ?? 'الخدمات'} />
      <div className="mt-3">
        <Group>
          {items.map((s) => <ServiceRow key={s.id} s={s} />)}
        </Group>
      </div>
      <DemoNote />
    </div>
  )
}
