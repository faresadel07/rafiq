import { Bell, Clock, CreditCard, Globe, HelpCircle, LogOut, Mail, Moon, Shield, UserRound } from 'lucide-react'
import { student } from '../data'
import { useStore } from '../store'
import { LargeTitle, Group, Row, DemoNote } from '../components/ui'

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={(e) => {
        e.stopPropagation()
        onChange(!on)
      }}
      className={`relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors ${on ? 'bg-green' : 'bg-fill2'}`}
    >
      <span className={`absolute top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow transition-all ${on ? 'start-[22px]' : 'start-[2px]'}`} />
    </button>
  )
}

export default function Account() {
  const { dark, setDark, demo, setDemo, setCard } = useStore()
  return (
    <div className="pb-6">
      <LargeTitle title="حسابي" />
      <div className="mx-4 mt-2 flex items-center gap-4 rounded-[22px] bg-card p-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-[26px] font-bold text-white">ف</div>
        <div className="flex-1">
          <div className="text-[19px] font-bold">{student.full}</div>
          <div className="text-[14px] text-label2">{student.major}</div>
          <div className="num text-[13px] text-label3">{student.id} · {student.year}</div>
        </div>
      </div>

      <div className="mb-1.5 mt-6 px-8 text-[13px] font-semibold text-label2">معلوماتي</div>
      <Group>
        <Row icon={<CreditCard size={17} />} iconBg="#a31e23" title="البطاقة الجامعية" onClick={() => setCard(true)} />
        <Row icon={<UserRound size={17} />} iconBg="#5b21b6" title="المرشد الأكاديمي" sub={`${student.advisor} · ${student.advisorOffice}`} chevron={false} />
        <Row icon={<Mail size={17} />} iconBg="#212331" title="الإيميل الجامعي" sub={student.email} chevron={false} />
        <Row icon={<Shield size={17} />} iconBg="#57534e" title="جهة الإنفاق" value={student.sponsor} chevron={false} />
      </Group>

      <div className="mb-1.5 mt-6 px-8 text-[13px] font-semibold text-label2">الإعدادات</div>
      <Group>
        <Row icon={<Moon size={17} />} iconBg="#1c1c1e" title="الوضع الليلي" chevron={false} value={<Toggle on={dark} onChange={setDark} />} />
        <Row icon={<Bell size={17} />} iconBg="#a31e23" title="الإشعارات" sub="العلامات، الغياب، الرسوم، المكتبة، تغيير القاعات" chevron={false} value={<Toggle on onChange={() => {}} />} />
        <Row icon={<Globe size={17} />} iconBg="#212331" title="اللغة" value="العربية" chevron={false} />
        <Row icon={<Clock size={17} />} iconBg="#b7791f" title="وقت تجريبي" sub="بيخلي التطبيق يعيش يوم دوام عادي (الثلاثاء 9:35 الصبح)" chevron={false} value={<Toggle on={demo} onChange={setDemo} />} />
      </Group>

      <div className="mt-6">
        <Group>
          <Row icon={<HelpCircle size={17} />} iconBg="#15803d" title="المساعدة والدعم الفني" onClick={() => {}} />
          <Row icon={<LogOut size={17} />} iconBg="#a31e23" title="تسجيل الخروج" danger chevron={false} onClick={() => {}} />
        </Group>
      </div>
      <DemoNote />
    </div>
  )
}
