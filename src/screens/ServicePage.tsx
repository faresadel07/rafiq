import type { ReactNode } from 'react'
import { serviceById, type ScreenKey } from '../catalog'
import { PageBar, DemoNote } from '../components/ui'
import { Marks, SemMarks, Calc, Gpa, Plan, GradingSystem, Exams } from './services/Academic'
import { Registration, Catalogue, RegTimes, Seat } from './services/Registration'
import { Finance, FeesCalc, Clearance } from './services/Money'
import { Library, PrintBal, Counsel, Insurance, Clubs, Elections, WifiPage, Dinar, Evaluation, Surveys } from './services/Life'
import { Sms, Password, Phone, Contact, Requests, Regulations } from './services/Account'
import { Moodle, Calendar, Email } from './services/Systems'
import { RequestForm, InfoView, DocView } from './services/Generic'
import { Note } from './services/kit'

const SCREENS: Record<ScreenKey, () => ReactNode> = {
  marks: Marks, semMarks: SemMarks, calc: Calc, gpa: Gpa, plan: Plan, gradingSystem: GradingSystem, exams: Exams,
  registration: Registration, catalogue: Catalogue, regTimes: RegTimes, seat: Seat,
  finance: Finance, feesCalc: FeesCalc, clearance: Clearance,
  library: Library, print: PrintBal, counsel: Counsel, insurance: Insurance, clubs: Clubs, elections: Elections, wifi: WifiPage,
  dinar: Dinar, evaluation: Evaluation, surveys: Surveys,
  sms: Sms, password: Password, phone: Phone, contact: Contact, requests: Requests, regulations: Regulations,
  moodle: Moodle, calendar: Calendar, email: Email,
}

export default function ServicePage({ id }: { id: string }) {
  const s = serviceById(id)
  let body: ReactNode
  if (!s) body = <Note>الخدمة مش موجودة.</Note>
  else if (s.kind === 'screen') {
    const Screen = SCREENS[s.screen]
    body = <Screen />
  } else if (s.kind === 'request') body = <RequestForm s={s} />
  else if (s.kind === 'info') body = <InfoView s={s} />
  else body = <DocView doc={s.doc} />
  return (
    <div className="min-h-full pb-10">
      <PageBar title={s?.title ?? 'خدمة'} />
      <div className="pt-3">{body}</div>
      <DemoNote />
    </div>
  )
}
