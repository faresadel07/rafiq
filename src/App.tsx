import { AnimatePresence, motion } from 'motion/react'
import { CalendarDays, Home as HomeIcon, LayoutGrid, Map as MapIcon, UserRound } from 'lucide-react'
import { StoreProvider, useStore, type Page, type Tab } from './store'
import Home from './screens/Home'
import Schedule from './screens/Schedule'
import MapScreen from './screens/MapScreen'
import Services, { CategoryPage } from './screens/Services'
import Account from './screens/Account'
import ServicePage from './screens/ServicePage'
import { AllEventsPage, EventPage, IdCardSheet, LecturePage, NotificationsPage } from './screens/Pages'

const TABS: { id: Tab; label: string; Icon: typeof HomeIcon }[] = [
  { id: 'home', label: 'الرئيسية', Icon: HomeIcon },
  { id: 'schedule', label: 'جدولي', Icon: CalendarDays },
  { id: 'map', label: 'الخريطة', Icon: MapIcon },
  { id: 'services', label: 'الخدمات', Icon: LayoutGrid },
  { id: 'account', label: 'حسابي', Icon: UserRound },
]

function renderPage(p: Page) {
  switch (p.type) {
    case 'lecture':
      return <LecturePage code={p.code} />
    case 'service':
      return <ServicePage id={p.id} />
    case 'category':
      return <CategoryPage id={p.id} />
    case 'event':
      return <EventPage id={p.id} />
    case 'notifications':
      return <NotificationsPage />
    case 'allEvents':
      return <AllEventsPage />
  }
}

function Shell() {
  const { tab, setTab, stack, pop, toast } = useStore()
  const top = stack[stack.length - 1]

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-bg">
      {/* status bar area */}
      <div className="shrink-0 pt-[env(safe-area-inset-top)]">
        <div className="hidden h-[50px] items-center justify-between px-8 pt-1 text-[15px] font-semibold sm:flex">
          <span className="num">9:41</span>
          <span className="h-[30px] w-[118px] rounded-full bg-black" />
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-4 rounded-sm border border-label/60" />
          </span>
        </div>
      </div>

      {/* tabs (kept mounted so each keeps its scroll position) */}
      <div className="relative min-h-0 flex-1">
        {TABS.map(({ id }) => (
          <div key={id} className={`absolute inset-0 ${id === 'map' ? 'overflow-hidden' : 'no-scrollbar overflow-y-auto pb-[96px]'} ${tab === id ? '' : 'invisible pointer-events-none'}`}>
            {id === 'home' && <Home />}
            {id === 'schedule' && <Schedule />}
            {id === 'map' && <MapScreen />}
            {id === 'services' && <Services />}
            {id === 'account' && <Account />}
          </div>
        ))}

        {/* pushed pages */}
        <AnimatePresence initial={false}>
          {top && (
            <motion.div
              key={stack.length + JSON.stringify(top)}
              className="no-scrollbar absolute inset-0 z-30 overflow-y-auto bg-bg pb-[96px] shadow-[0_0_30px_rgba(0,0,0,0.15)]"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 34, stiffness: 340 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={{ left: 0.7, right: 0 }}
              onDragEnd={(_, i) => {
                if (i.offset.x < -110 || i.velocity.x < -600) pop()
              }}
            >
              {renderPage(top)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* tab bar */}
      <nav className="glass absolute inset-x-0 bottom-0 z-30 border-t border-sep pb-[max(env(safe-area-inset-bottom),10px)]">
        <div className="flex">
          {TABS.map(({ id, label, Icon }) => {
            const active = tab === id
            return (
              <button key={id} onClick={() => setTab(id)} className="flex flex-1 flex-col items-center gap-0.5 pb-1 pt-2">
                <Icon size={24} strokeWidth={active ? 2.4 : 1.8} className={active ? 'text-accent' : 'text-label2'} />
                <span className={`text-[10.5px] font-medium ${active ? 'text-accent' : 'text-label2'}`}>{label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      <IdCardSheet />

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            role="status"
            className="pointer-events-none absolute inset-x-0 top-[calc(env(safe-area-inset-top)+12px)] z-[60] flex justify-center sm:top-[58px]"
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
          >
            <span className="rounded-full bg-ink px-4 py-2.5 text-[14px] font-semibold text-white shadow-lg">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <div className="h-full sm:flex sm:items-center sm:justify-center sm:p-6">
        <div className="h-full sm:h-[852px] sm:max-h-[calc(100vh-48px)] sm:w-[393px] sm:overflow-hidden sm:rounded-[56px] sm:border-[12px] sm:border-[#111] sm:shadow-[0_30px_80px_rgba(0,0,0,0.35)]">
          <Shell />
        </div>
        <div className="hidden max-w-[300px] ps-10 lg:block">
          <div className="text-[13px] font-semibold text-accent">نسخة تجريبية</div>
          <h1 className="mt-1 text-[34px] font-bold leading-tight tracking-tight">رفيق<br />تطبيق طالب الهاشمية</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-label2">افتح الرابط من تلفونك وضيفه على الشاشة الرئيسية عشان يشتغل كتطبيق كامل.</p>
          <p className="mt-6 text-[12px] text-label3">كل البيانات وهمية. مش التطبيق الرسمي للجامعة.</p>
        </div>
      </div>
    </StoreProvider>
  )
}
