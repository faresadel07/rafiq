// Demo data for the portal services (registration, calendar, e-learning, mail, rules).
// Nothing here comes from the real university systems.
import type { Day } from './data'

// ---------- Course offering for next semester (used by the registration builder and the catalogue) ----------
export interface Section { n: number; days: Day[]; start: string; end: string; doctor: string; place: string; room: string; seats: number; cap: number }
export interface Offering { code: string; name: string; hours: number; kind: 'إجباري تخصص' | 'اختياري تخصص' | 'اختياري جامعة' | 'تدريب'; sections: Section[] }

const SMR: Day[] = [0, 2, 4] // Sunday, Tuesday, Thursday
const MW: Day[] = [1, 3] // Monday, Wednesday

export const offerings: Offering[] = [
  {
    code: '1503471', name: 'إدارة المشاريع التقنية', hours: 3, kind: 'إجباري تخصص', sections: [
      { n: 1, days: SMR, start: '08:30', end: '09:30', doctor: 'د. سامر العمري', place: 'bani', room: '112', seats: 4, cap: 40 },
      { n: 2, days: MW, start: '10:00', end: '11:30', doctor: 'د. هبة الزعبي', place: 'bani', room: '207', seats: 17, cap: 40 },
    ],
  },
  {
    code: '1503474', name: 'ذكاء الأعمال', hours: 3, kind: 'إجباري تخصص', sections: [
      { n: 1, days: SMR, start: '10:00', end: '11:00', doctor: 'د. ليلى حداد', place: 'bani', room: '105', seats: 0, cap: 35 },
      { n: 2, days: MW, start: '11:30', end: '13:00', doctor: 'د. ليلى حداد', place: 'eng', room: 'هـ 108', seats: 9, cap: 35 },
      { n: 3, days: SMR, start: '13:00', end: '14:00', doctor: 'د. أنس الشوابكة', place: 'bani', room: '214', seats: 22, cap: 35 },
    ],
  },
  {
    code: '1503476', name: 'نظم تخطيط موارد المؤسسة', hours: 3, kind: 'إجباري تخصص', sections: [
      { n: 1, days: MW, start: '08:30', end: '10:00', doctor: 'د. محمد نبهان', place: 'sci', room: 'ع 210', seats: 11, cap: 40 },
      { n: 2, days: SMR, start: '11:00', end: '12:00', doctor: 'د. رنا العبادي', place: 'bani', room: '301', seats: 6, cap: 40 },
    ],
  },
  {
    code: '1503490', name: 'التدريب الميداني', hours: 3, kind: 'تدريب', sections: [
      { n: 1, days: [4], start: '12:00', end: '13:00', doctor: 'منسق التدريب', place: 'bani', room: 'قاعة الاجتماعات', seats: 30, cap: 60 },
    ],
  },
  {
    code: '1503482', name: 'تحليلات البيانات الضخمة', hours: 3, kind: 'اختياري تخصص', sections: [
      { n: 1, days: MW, start: '13:00', end: '14:30', doctor: 'د. أنس الشوابكة', place: 'khwarizmi', room: 'مختبر الخوارزمي', seats: 3, cap: 30 },
      { n: 2, days: SMR, start: '09:30', end: '10:30', doctor: 'د. هبة الزعبي', place: 'elearn', room: 'مختبر 4', seats: 14, cap: 30 },
    ],
  },
  {
    code: '1503485', name: 'التسويق الإلكتروني', hours: 3, kind: 'اختياري تخصص', sections: [
      { n: 1, days: SMR, start: '12:00', end: '13:00', doctor: 'د. رنا العبادي', place: 'bani', room: '118', seats: 19, cap: 45 },
    ],
  },
  {
    code: '1503487', name: 'الحوسبة السحابية للأعمال', hours: 3, kind: 'اختياري تخصص', sections: [
      { n: 1, days: MW, start: '10:00', end: '11:30', doctor: 'د. نانسي يوسف', place: 'eng', room: 'هـ 204', seats: 8, cap: 35 },
    ],
  },
  {
    code: '0104111', name: 'مهارات الاتصال', hours: 3, kind: 'اختياري جامعة', sections: [
      { n: 4, days: SMR, start: '11:00', end: '12:00', doctor: 'د. عمر الخوالدة', place: 'arts', room: 'آ 102', seats: 12, cap: 60 },
      { n: 7, days: MW, start: '14:30', end: '16:00', doctor: 'د. سناء المومني', place: 'arts', room: 'آ 210', seats: 31, cap: 60 },
    ],
  },
  {
    code: '0105110', name: 'الثقافة الإسلامية', hours: 3, kind: 'اختياري جامعة', sections: [
      { n: 2, days: SMR, start: '14:00', end: '15:00', doctor: 'د. خالد بني هاني', place: 'arts', room: 'آ 015', seats: 25, cap: 80 },
    ],
  },
]

// ---------- Registration and academic calendar ----------
export const regWindows = [
  { label: 'التسجيل المبكر للفصل الثاني', from: '2027-02-07', to: '2027-02-11', note: 'حسب ساعاتك المنجزة: الأكثر ساعات أول.' },
  { label: 'موعد تسجيلك أنت', from: '2027-02-07', to: '2027-02-07', note: 'الأحد 9:00 صباحًا، لأنك متوقع تخرجك.' },
  { label: 'السحب والإضافة', from: '2027-02-14', to: '2027-02-18', note: 'الأسبوع الأول من الفصل.' },
  { label: 'الانسحاب من المواد', from: '2027-02-21', to: '2027-05-06', note: 'لنهاية الأسبوع 12، والرسوم ما بترجع.' },
]

export const academicCalendar = [
  { date: '2026-12-20', end: '2026-12-24', title: 'امتحانات الشهر الثاني', kind: 'exam' },
  { date: '2026-12-31', title: 'آخر يوم للانسحاب من المواد للفصل الأول', kind: 'deadline' },
  { date: '2027-01-07', title: 'انتخابات الأندية الطلابية', kind: 'event' },
  { date: '2027-01-14', title: 'آخر يوم دوام للفصل الأول', kind: 'study' },
  { date: '2027-01-17', end: '2027-01-28', title: 'الامتحانات النهائية', kind: 'exam' },
  { date: '2027-02-04', title: 'إعلان النتائج النهائية', kind: 'event' },
  { date: '2027-02-07', end: '2027-02-11', title: 'التسجيل للفصل الثاني', kind: 'deadline' },
  { date: '2027-02-14', title: 'بداية الفصل الثاني', kind: 'study' },
  { date: '2027-02-26', title: 'آخر موعد لدفع الرسوم بدون غرامة', kind: 'deadline' },
] as const

// ---------- E-learning (Moodle) ----------
export const assignments = [
  { course: '1503431', title: 'مشروع قاعدة بيانات المستشفى: المرحلة 3', due: '2026-12-17', time: '23:59', done: false },
  { course: '1503442', title: 'مخطط حالات الاستخدام لنظام المكتبة', due: '2026-12-19', time: '23:59', done: false },
  { course: '1503455', title: 'كويز 4: التشفير المتماثل', due: '2026-12-16', time: '14:00', done: false },
  { course: '1503461', title: 'تقرير نموذج طابور البنك على Arena', due: '2026-12-24', time: '23:59', done: false },
  { course: '1503431L', title: 'تسليم مختبر 9: الإجراءات المخزنة', due: '2026-12-13', time: '23:59', done: true },
]

export const recordings = [
  { course: '1503442', title: 'المحاضرة 22: مخططات التسلسل', length: '52 د', date: '2026-12-13' },
  { course: '1503431', title: 'المحاضرة 23: الفهارس وتحسين الاستعلامات', length: '48 د', date: '2026-12-13' },
  { course: '1503461', title: 'المحاضرة 19: التحقق من صحة النموذج', length: '71 د', date: '2026-12-09' },
]

// ---------- University mail ----------
export const mails = [
  { id: 'm1', from: 'دائرة القبول والتسجيل', subject: 'مواعيد التسجيل للفصل الثاني 2026/2027', time: '09:12', unread: true, body: 'عزيزي الطالب، يبدأ التسجيل المبكر للفصل الثاني يوم الأحد 07/02/2027 حسب الساعات المنجزة. يرجى مراجعة الخطة الدراسية مع المرشد الأكاديمي قبل موعد التسجيل.' },
  { id: 'm2', from: 'د. ليلى حداد', subject: 'تعديل موعد تسليم المرحلة 3', time: 'أمس', unread: true, body: 'مرحبًا جميعًا، تم تمديد تسليم المرحلة الثالثة من المشروع إلى يوم الخميس الساعة 11:59 مساءً. لا تمديد إضافي.' },
  { id: 'm3', from: 'عمادة شؤون الطلبة', subject: 'حملة التبرع بالدم', time: 'السبت', unread: false, body: 'تنظم العمادة حملة تبرع بالدم يوم الخميس 24/12 في المركز الصحي من الساعة 10 صباحًا. كل متبرع يحصل على شهادة تطوع.' },
  { id: 'm4', from: 'مركز الحاسوب', subject: 'صيانة مجدولة للبوابة الإلكترونية', time: '11/12', unread: false, body: 'ستتوقف البوابة الإلكترونية عن العمل يوم الجمعة من الساعة 12 ليلًا حتى 4 فجرًا لأعمال صيانة.' },
]

// ---------- Rules and regulations (answers in plain words) ----------
export const rules = [
  { q: 'كم مرة بقدر أغيب؟', keys: ['غياب', 'اغيب', 'أغيب', 'حرمان'], a: 'المسموح 15% من ساعات المادة. يعني بمادة 3 ساعات بتنعطى أحد وثلاثاء وخميس حوالي 6 غيابات، وبمادة اثنين وأربعاء حوالي 4. إذا تجاوزت بتنحرم من المادة وبتاخد صفر بالنهائي، إلا إذا عذرك انقبل.', src: 'تعليمات منح درجة البكالوريوس، مادة المواظبة' },
  { q: 'كم ساعة بقدر أسجل؟', keys: ['ساعة', 'ساعات', 'عبء', 'اسجل', 'أسجل'], a: 'العبء العادي 12 إلى 18 ساعة بالفصل. المتوقع تخرجه بيقدر يسجل لحد 21 ساعة. الفصل الصيفي لحد 9 ساعات.', src: 'تعليمات منح درجة البكالوريوس، العبء الدراسي' },
  { q: 'إمتى بقدر أنسحب من مادة؟', keys: ['انسحاب', 'انسحب', 'أنسحب', 'سحب'], a: 'لنهاية الأسبوع 12 من الفصل. المادة بتظهر "منسحب" وما بتدخل بالمعدل، بس الرسوم ما بترجع. لازم يضل معك الحد الأدنى من الساعات.', src: 'تعليمات منح درجة البكالوريوس، الانسحاب' },
  { q: 'شو يعني إنذار أكاديمي؟', keys: ['إنذار', 'انذار', 'فصل', 'معدل'], a: 'إذا نزل معدلك التراكمي عن 2.00 بتاخد إنذار. بتقدر ترفعه بالفصول الجاية، وإذا ضل تحت الحد عدد فصول معين ممكن تنفصل من التخصص.', src: 'تعليمات منح درجة البكالوريوس، الإنذار والفصل' },
  { q: 'بقدر أعيد مادة عشان أرفع علامتي؟', keys: ['إعادة', 'اعادة', 'اعيد', 'أعيد', 'رفع'], a: 'نعم، المادة اللي جبت فيها علامة منخفضة بتقدر تعيدها، والعلامة الأعلى هي اللي بتنحسب بالمعدل حسب التعليمات.', src: 'تعليمات منح درجة البكالوريوس، إعادة المواد' },
  { q: 'كيف بأجل الفصل؟', keys: ['تأجيل', 'تاجيل', 'أجل', 'اجل'], a: 'بتقدم طلب تأجيل قبل بداية الفصل أو خلال أول أسبوعين. مسموح تأجل فصلين متتاليين أو 3 فصول متفرقة خلال الدراسة.', src: 'تعليمات منح درجة البكالوريوس، التأجيل' },
]

// ---------- Faculty evaluation questions ----------
export const evalQuestions = [
  'المدرس بيشرح المادة بوضوح',
  'المدرس ملتزم بمواعيد المحاضرات والساعات المكتبية',
  'الامتحانات بتغطي اللي انشرح',
  'المدرس بيحترم آراء الطلبة وأسئلتهم',
  'بتنصح زملاءك يسجلوا مع هالمدرس',
]
