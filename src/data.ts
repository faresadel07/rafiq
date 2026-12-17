// Demo data only. Nothing here comes from the real university systems.

export type Day = 0 | 1 | 2 | 3 | 4 | 5 | 6 // 0 = Sunday

export const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
export const MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول']

export const student = {
  first: 'فارس',
  full: 'فارس أحمد الخالدي',
  id: '2239XXX',
  major: 'تكنولوجيا معلومات الأعمال',
  faculty: 'كلية تكنولوجيا المعلومات',
  degree: 'بكالوريوس',
  year: 'السنة الرابعة',
  status: 'متوقع تخرجه',
  sponsor: 'تنافس عادي',
  advisor: 'د. سامر العمري',
  advisorOffice: 'مجمع الباني، مكتب 318',
  email: 'faris.demo@std.hu.edu.jo',
  gpa: 3.21,
  hoursDone: 102,
  hoursTotal: 132,
  cardValid: '2027/9',
}

// "قاعة 105" for numbered rooms; named rooms ("مختبر 3", "مدرج العلوم") read fine on their own.
export const roomLabel = (room: string) => (/^[\dهعآ]/.test(room) ? `قاعة ${room}` : room)

// Places live in src/lib/campus.ts (real campus map). Courses, exams and events refer to them by id.

// ---------- Courses and schedule ----------
export interface Course {
  code: string
  name: string
  section: number
  hours: number
  doctor: string
  doctorOffice: string
  officeHours: string
  place: string // place id
  room: string
  floor: number
  days: Day[]
  start: string // HH:MM
  end: string
  kind: 'محاضرة' | 'مختبر'
  absences: number
  maxAbsences: number
  marks: { first: number | null; second: number | null; part: number | null }
  color: string
}

export const courses: Course[] = [
  {
    code: '1503431', name: 'قواعد البيانات المتقدمة', section: 2, hours: 3,
    doctor: 'د. ليلى حداد', doctorOffice: 'مكتب 214', officeHours: 'الأحد والثلاثاء 11:30 حتى 12:30',
    place: 'bani', room: '105', floor: 1, days: [0, 2, 4], start: '08:30', end: '09:30', kind: 'محاضرة',
    absences: 2, maxAbsences: 6, marks: { first: 17, second: 16, part: 8 }, color: '#a31e23',
  },
  {
    code: '1503442', name: 'تحليل وتصميم النظم', section: 1, hours: 3,
    doctor: 'د. سامر العمري', doctorOffice: 'مكتب 318', officeHours: 'الاثنين 10:00 حتى 12:00',
    place: 'bani', room: '210', floor: 2, days: [0, 2, 4], start: '10:00', end: '11:00', kind: 'محاضرة',
    absences: 1, maxAbsences: 6, marks: { first: 18, second: 17, part: 9 }, color: '#0e7490',
  },
  {
    code: '1503455', name: 'أمن نظم المعلومات', section: 3, hours: 3,
    doctor: 'د. نانسي يوسف', doctorOffice: 'مكتب 221', officeHours: 'الثلاثاء 12:30 حتى 14:00',
    place: 'eng', room: 'هـ 204', floor: 2, days: [1, 3], start: '11:30', end: '13:00', kind: 'محاضرة',
    absences: 4, maxAbsences: 4, marks: { first: 14, second: null, part: 7 }, color: '#c2410c',
  },
  {
    code: '1503461', name: 'المحاكاة والنمذجة', section: 1, hours: 3,
    doctor: 'د. محمد نبهان', doctorOffice: 'مكتب 305', officeHours: 'الأربعاء 9:00 حتى 11:00',
    place: 'sci', room: 'ع 112', floor: 1, days: [1, 3], start: '13:00', end: '14:30', kind: 'محاضرة',
    absences: 0, maxAbsences: 4, marks: { first: 19, second: 18, part: 10 }, color: '#6d28d9',
  },
  {
    code: '1503431L', name: 'مختبر قواعد البيانات', section: 4, hours: 1,
    doctor: 'م. رامي السعدي', doctorOffice: 'مختبر 3', officeHours: 'بعد المختبر مباشرة',
    place: 'khwarizmi', room: 'مختبر 3', floor: 1, days: [2], start: '12:30', end: '14:30', kind: 'مختبر',
    absences: 1, maxAbsences: 2, marks: { first: 9, second: null, part: null }, color: '#b7791f',
  },
  {
    code: '1503498', name: 'مشروع التخرج 2', section: 1, hours: 3,
    doctor: 'د. ليلى حداد', doctorOffice: 'مكتب 214', officeHours: 'حسب الموعد',
    place: 'elearn', room: 'قاعة النقاش 2', floor: 2, days: [4], start: '12:00', end: '13:30', kind: 'محاضرة',
    absences: 0, maxAbsences: 6, marks: { first: null, second: null, part: null }, color: '#334e8a',
  },
]

// ---------- Exams (final exam period from the official calendar: 17/01 to 28/01/2027) ----------
export interface Exam {
  course: string // course code
  kind: 'نهائي' | 'ثاني'
  date: string // YYYY-MM-DD
  start: string
  end: string
  place: string
  room: string
  seat: number
  mode: 'ورقي' | 'إلكتروني'
}

export const exams: Exam[] = [
  { course: '1503455', kind: 'ثاني', date: '2026-12-22', start: '11:30', end: '12:30', place: 'eng', room: 'هـ 101', seat: 34, mode: 'ورقي' },
  { course: '1503431', kind: 'نهائي', date: '2027-01-17', start: '09:00', end: '11:00', place: 'elearn', room: 'مختبر التعليم الإلكتروني', seat: 12, mode: 'إلكتروني' },
  { course: '1503442', kind: 'نهائي', date: '2027-01-19', start: '12:00', end: '14:00', place: 'bani', room: 'مدرج الباني 1', seat: 87, mode: 'ورقي' },
  { course: '1503461', kind: 'نهائي', date: '2027-01-21', start: '09:00', end: '11:00', place: 'sci', room: 'مدرج العلوم', seat: 45, mode: 'ورقي' },
  { course: '1503455', kind: 'نهائي', date: '2027-01-24', start: '14:00', end: '16:00', place: 'eng', room: 'هـ 204', seat: 22, mode: 'ورقي' },
  { course: '1503431L', kind: 'نهائي', date: '2027-01-26', start: '10:00', end: '11:00', place: 'khwarizmi', room: 'مختبر 3', seat: 8, mode: 'إلكتروني' },
]

// ---------- Academic record ----------
export const years = [
  { label: 'السنة 1', hours: 33, gpa: 3.05 },
  { label: 'السنة 2', hours: 36, gpa: 3.18 },
  { label: 'السنة 3', hours: 33, gpa: 3.36 },
  { label: 'السنة 4', hours: 0, gpa: 0, current: true },
]

export const planGroups = [
  { name: 'متطلبات الجامعة الإجبارية', done: 15, total: 15 },
  { name: 'متطلبات الجامعة الاختيارية', done: 9, total: 12 },
  { name: 'متطلبات الكلية', done: 24, total: 24 },
  { name: 'متطلبات التخصص الإجبارية', done: 45, total: 60 },
  { name: 'متطلبات التخصص الاختيارية', done: 6, total: 15 },
  { name: 'التدريب الميداني', done: 3, total: 6 },
]

export const remaining = [
  'إدارة المشاريع التقنية', 'ذكاء الأعمال', 'التدريب الميداني', 'نظم تخطيط موارد المؤسسة', 'اختياري تخصص (3 مواد)', 'اختياري جامعة (مادة واحدة)',
]

export const pastTerms = [
  {
    term: 'الفصل الثاني 2025/2026', gpa: 3.42, items: [
      { name: 'برمجة الويب المتقدمة', hours: 3, grade: 'A-' },
      { name: 'نظم التشغيل', hours: 3, grade: 'B+' },
      { name: 'شبكات الحاسوب', hours: 3, grade: 'B' },
      { name: 'التجارة الإلكترونية', hours: 3, grade: 'A' },
      { name: 'الإحصاء للأعمال', hours: 3, grade: 'B+' },
    ],
  },
  {
    term: 'الفصل الأول 2025/2026', gpa: 3.28, items: [
      { name: 'هندسة البرمجيات', hours: 3, grade: 'B+' },
      { name: 'نظم المعلومات الإدارية', hours: 3, grade: 'A-' },
      { name: 'هياكل البيانات', hours: 3, grade: 'B' },
      { name: 'المحاسبة الإدارية', hours: 3, grade: 'B+' },
    ],
  },
]

export const GRADE_POINTS: Record<string, number> = {
  'A': 4, 'A-': 3.75, 'B+': 3.5, 'B': 3, 'B-': 2.75, 'C+': 2.5, 'C': 2, 'C-': 1.75, 'D+': 1.5, 'D': 1, 'F': 0,
}

// ---------- Money ----------
export const finance = {
  balance: -412,
  termFees: 1386,
  paid: 974,
  hourFee: 42,
  deadline: '2027-02-26',
  items: [
    { label: 'رسوم الساعات (18 ساعة)', amount: 756 },
    { label: 'رسوم موحدة', amount: 450 },
    { label: 'تأمين صحي', amount: 30 },
    { label: 'رسوم مختبرات', amount: 150 },
  ],
  receipts: [
    { date: '2026-10-02', label: 'دفعة أولى', amount: 600, ref: 'EP-88213' },
    { date: '2026-11-15', label: 'دفعة ثانية', amount: 374, ref: 'EP-90455' },
  ],
}

export const library = {
  loans: [
    { title: 'Database System Concepts', author: 'Silberschatz', due: '2026-12-20', fine: 0 },
    { title: 'Systems Analysis and Design', author: 'Dennis, Wixom', due: '2026-12-14', fine: 1.5 },
  ],
}

export const printBalance = { left: 37, total: 100 }

// ---------- Events ----------
export interface CampusEvent {
  id: string
  title: string
  place: string
  room: string
  date: string // YYYY-MM-DD
  time: string
  org: string
  body: string
  hue: number
  icon: 'trophy' | 'briefcase' | 'mic' | 'heart' | 'code' | 'book'
  going: number
}

export const events: CampusEvent[] = [
  { id: 'e1', title: 'معرض التوظيف السنوي', place: 'culture', room: 'مبنى النشاط الثقافي والاجتماعي', date: '2026-12-22', time: '11:00', org: 'مركز الإعداد لسوق العمل', body: 'أكثر من 40 شركة أردنية وإقليمية. جهّز سيرتك الذاتية، وفي ورشة مقابلات سريعة الساعة 1.', hue: 210, icon: 'briefcase', going: 412 },
  { id: 'e2', title: 'هاكاثون Imagine Cup', place: 'elearn', room: 'مركز التعليم الإلكتروني', date: '2026-12-23', time: '09:00', org: 'مركز الابتكار والمشاريع الإبداعية', body: 'جهّز فريقك وفكرتك. أفضل 3 مشاريع بتتأهل للمسابقة العالمية من Microsoft.', hue: 265, icon: 'code', going: 156 },
  { id: 'e3', title: 'دوري كرة القدم بين الكليات', place: 'sport', room: 'مبنى النشاط الرياضي', date: '2026-12-23', time: '14:00', org: 'دائرة النشاط الرياضي', body: 'نصف النهائي: تكنولوجيا المعلومات ضد الهندسة.', hue: 140, icon: 'trophy', going: 289 },
  { id: 'e4', title: 'حملة التبرع بالدم', place: 'clinic', room: 'المركز الصحي', date: '2026-12-24', time: '10:00', org: 'عمادة شؤون الطلبة', body: 'كل متبرع بياخد شهادة تطوع وساعات خدمة مجتمع.', hue: 0, icon: 'heart', going: 98 },
  { id: 'e5', title: 'أمسية شعرية', place: 'arts', room: 'مدرج كلية الآداب', date: '2026-12-27', time: '13:00', org: 'نادي الأدب', body: 'مشاركات من طلاب الجامعة، والدخول للجميع.', hue: 30, icon: 'mic', going: 64 },
]

// ---------- Notifications ----------
export const notifications = [
  { id: 'n1', title: 'نزلت علامة الامتحان الثاني', body: 'المحاكاة والنمذجة: 18 من 20', time: 'قبل 12 دقيقة', kind: 'grade', unread: true },
  { id: 'n2', title: 'انتبه للغياب', body: 'أمن نظم المعلومات: وصلت للحد المسموح (4 من 4). أي غياب كمان بيحرمك من المادة.', time: 'قبل ساعة', kind: 'warn', unread: true },
  { id: 'n3', title: 'كتاب متأخر', body: 'Systems Analysis and Design تأخر إرجاعه، والغرامة 1.5 دينار.', time: 'أمس', kind: 'library', unread: true },
  { id: 'n4', title: 'تغيير قاعة', body: 'محاضرة تحليل وتصميم النظم يوم الخميس انتقلت لقاعة 210.', time: 'أمس', kind: 'room', unread: false },
  { id: 'n5', title: 'تذكير بالرسوم', body: 'غرامة التأخير بتبدأ 26/02/2027. المتبقي عليك 412 دينار.', time: 'قبل يومين', kind: 'money', unread: false },
]
