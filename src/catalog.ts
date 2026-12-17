// Every service from the student portal (reg2.hu.edu.jo), grouped the same way as the portal menus.
// Each one opens a working screen: a dedicated screen, a request form, a document, an info page or an external system.

export type FieldType = 'course' | 'text' | 'textarea' | 'date' | 'select' | 'file' | 'number' | 'phone'
export interface Field { label: string; type: FieldType; options?: string[]; placeholder?: string }

export type ScreenKey =
  | 'marks' | 'semMarks' | 'calc' | 'gpa' | 'plan' | 'exams' | 'finance' | 'feesCalc' | 'library' | 'print' | 'counsel'
  | 'insurance' | 'clubs' | 'elections' | 'wifi' | 'registration' | 'catalogue' | 'regTimes' | 'seat' | 'evaluation'
  | 'surveys' | 'dinar' | 'sms' | 'password' | 'phone' | 'clearance' | 'requests' | 'regulations' | 'moodle' | 'contact'
  | 'gradingSystem' | 'calendar' | 'email'

export type DocKey = 'feesCert' | 'clearanceReport' | 'statusCard' | 'receipts' | 'paidFees' | 'transferPrint' | 'graduationSlip'

export type Service =
  | { id: string; title: string; cat: string; icon: string; color: string; kind: 'screen'; screen: ScreenKey; tag?: string; sub?: string }
  | { id: string; title: string; cat: string; icon: string; color: string; kind: 'request'; body: string; fields: Field[]; fee?: number; tag?: string; sub?: string }
  | { id: string; title: string; cat: string; icon: string; color: string; kind: 'doc'; doc: DocKey; tag?: string; sub?: string }
  | { id: string; title: string; cat: string; icon: string; color: string; kind: 'info'; sections: { title: string; rows: [string, string][] }[]; note?: string; tag?: string; sub?: string }

export const CATEGORIES: { id: string; title: string; icon: string; color: string }[] = [
  { id: 'study', title: 'العلامات والدراسة', icon: 'GraduationCap', color: '#a31e23' },
  { id: 'reg', title: 'خدمات التسجيل', icon: 'CalendarRange', color: '#212331' },
  { id: 'exams', title: 'الامتحانات', icon: 'ClipboardCheck', color: '#c2410c' },
  { id: 'money', title: 'الخدمات المالية', icon: 'Wallet', color: '#b7791f' },
  { id: 'eval', title: 'تقييم الهيئة التدريسية', icon: 'Star', color: '#7c3aed' },
  { id: 'deanship', title: 'عمادة شؤون الطلبة', icon: 'Landmark', color: '#0e7490' },
  { id: 'clubs', title: 'الأندية الطلابية', icon: 'Users', color: '#2563eb' },
  { id: 'other', title: 'خدمات أخرى', icon: 'LayoutGrid', color: '#57534e' },
  { id: 'grad', title: 'الدراسات العليا', icon: 'BookOpen', color: '#4338ca' },
  { id: 'systems', title: 'أنظمة الجامعة', icon: 'Globe', color: '#0f766e' },
]

const course: Field = { label: 'المادة', type: 'course' }
const reason: Field = { label: 'السبب', type: 'textarea', placeholder: 'اكتب السبب باختصار' }
const doc: Field = { label: 'الوثيقة الداعمة', type: 'file' }

export const SERVICES: Service[] = [
  // ---------------- العلامات والدراسة ----------------
  { id: 'marks', title: 'العلامات النهائية', cat: 'study', icon: 'GraduationCap', color: '#a31e23', kind: 'screen', screen: 'marks', sub: 'كل الفصول السابقة ومعدل كل فصل' },
  { id: 'semMarks', title: 'العلامات الفصلية', cat: 'study', icon: 'ListChecks', color: '#a31e23', kind: 'screen', screen: 'semMarks', sub: 'الأول والثاني والمشاركة لهذا الفصل' },
  { id: 'calc', title: 'شو بدي بالنهائي؟', cat: 'study', icon: 'Calculator', color: '#5b21b6', kind: 'screen', screen: 'calc', tag: 'جديد', sub: 'كم لازم تجيب عشان توصل للعلامة اللي بدك إياها' },
  { id: 'gpa', title: 'محاكي المعدل', cat: 'study', icon: 'LineChart', color: '#15803d', kind: 'screen', screen: 'gpa', tag: 'جديد', sub: 'شو بيصير معدلك إذا جبت كذا وكذا' },
  { id: 'plan', title: 'الخطة الدراسية والتخرج', cat: 'study', icon: 'Target', color: '#212331', kind: 'screen', screen: 'plan', sub: 'المواد اللي درستها والباقي وموعد تخرجك' },
  { id: 'gradingSystem', title: 'نظام العلامات', cat: 'study', icon: 'Scale', color: '#57534e', kind: 'screen', screen: 'gradingSystem' },
  { id: 'withdraw', title: 'طلب الانسحاب من مادة', cat: 'study', icon: 'LogOut', color: '#b45309', kind: 'request', body: 'الانسحاب مسموح حتى نهاية الأسبوع 12 من الفصل. المادة بتظهر بكشفك "منسحب" وما بتأثر على معدلك، بس رسومها ما بترجع.', fields: [course, reason] },
  { id: 'review', title: 'طلب مراجعة علامة', cat: 'study', icon: 'SearchCheck', color: '#b45309', kind: 'request', body: 'خلال 3 أيام دوام من إعلان العلامة النهائية. الرسوم بترجعلك إذا تغيرت العلامة.', fields: [course, { label: 'أي امتحان؟', type: 'select', options: ['الامتحان النهائي', 'الامتحان الثاني', 'الامتحان الأول'] }, reason], fee: 5 },
  { id: 'examAbsence', title: 'عذر غياب عن امتحان نهائي', cat: 'study', icon: 'FileWarning', color: '#b45309', kind: 'request', body: 'خلال 3 أيام من موعد الامتحان. إذا انقبل العذر بتاخد "غير مكتمل" وبتقدم الامتحان بالموعد اللي بتحدده الكلية.', fields: [course, { label: 'نوع العذر', type: 'select', options: ['مرضي', 'وفاة قريب من الدرجة الأولى', 'ظرف قاهر'] }, doc] },
  { id: 'intlCert', title: 'طلب معادلة شهادة دولية', cat: 'study', icon: 'Award', color: '#0e7490', kind: 'request', body: 'لمعادلة شهادات مثل ICDL و TOEFL و IELTS مع مواد بالخطة.', fields: [{ label: 'الشهادة', type: 'select', options: ['TOEFL', 'IELTS', 'ICDL', 'CCNA', 'غير ذلك'] }, { label: 'العلامة أو الدرجة', type: 'text' }, doc] },
  { id: 'trainingEq', title: 'طلب معادلة تدريب ميداني', cat: 'study', icon: 'BriefcaseBusiness', color: '#0e7490', kind: 'request', body: 'إذا تدربت بجهة معتمدة وبدك تعادلها بمادة التدريب الميداني.', fields: [{ label: 'جهة التدريب', type: 'text' }, { label: 'عدد الساعات', type: 'number' }, doc] },
  { id: 'outEq', title: 'طلب معادلة مواد من خارج الجامعة', cat: 'study', icon: 'ArrowLeftRight', color: '#0e7490', kind: 'request', body: 'للطلبة المنتقلين من جامعات ثانية. المعادلة بتتم بعد دراسة الوصف المساق.', fields: [{ label: 'الجامعة', type: 'text' }, { label: 'المواد المطلوب معادلتها', type: 'textarea' }, doc] },
  { id: 'medUp', title: 'طلب امتحان لرفع المعدل', cat: 'study', icon: 'TrendingUp', color: '#6d28d9', kind: 'request', tag: 'طب', body: 'خاص بطلبة كلية الطب حسب تعليمات الكلية.', fields: [course, reason] },
  { id: 'clinicalMarks', title: 'علامات التدريب السريري', cat: 'study', icon: 'Stethoscope', color: '#6d28d9', kind: 'info', tag: 'طب', sections: [{ title: 'التدريب السريري', rows: [['الحالة', 'ما في تدريب سريري مسجل'], ['ملاحظة', 'الخدمة خاصة بطلبة كلية الطب']] }] },

  // ---------------- خدمات التسجيل ----------------
  { id: 'registration', title: 'نظام التسجيل', cat: 'reg', icon: 'CalendarPlus', color: '#212331', kind: 'screen', screen: 'registration', tag: 'جديد', sub: 'سجل موادك، وخلي التطبيق يبنيلك أحسن جدول بدون تعارض' },
  { id: 'catalogue', title: 'جريدة المواد', cat: 'reg', icon: 'Newspaper', color: '#212331', kind: 'screen', screen: 'catalogue', sub: 'كل الشعب المطروحة والمقاعد الفاضية' },
  { id: 'regTimes', title: 'أوقات التسجيل والسحب والإضافة', cat: 'reg', icon: 'Clock', color: '#212331', kind: 'screen', screen: 'regTimes' },
  { id: 'schedule', title: 'جدول تسجيل الطالب', cat: 'reg', icon: 'CalendarDays', color: '#212331', kind: 'screen', screen: 'seat', sub: 'موادك المسجلة والشعب والقاعات وأرقام المقاعد' },
  { id: 'closed', title: 'طلب تسجيل في شعبة مغلقة', cat: 'reg', icon: 'Lock', color: '#b45309', kind: 'request', body: 'الطلب بيروح لرئيس القسم. وبنبعتلك إشعار أول ما يفضى مقعد بالشعبة.', fields: [course, { label: 'رقم الشعبة المطلوبة', type: 'number' }, reason] },
  { id: 'newRegTime', title: 'طلب وقت تسجيل جديد', cat: 'reg', icon: 'TimerReset', color: '#b45309', kind: 'request', body: 'إذا فاتك وقت تسجيلك لعذر مقبول.', fields: [reason, doc] },
  { id: 'syncPrereq', title: 'طلب تسجيل مادة مع متطلبها السابق متزامن', cat: 'reg', icon: 'Link2', color: '#b45309', kind: 'request', body: 'مسموح للمتوقع تخرجهم فقط، وبموافقة رئيس القسم.', fields: [{ label: 'المادة', type: 'text' }, { label: 'المتطلب السابق', type: 'text' }] },
  { id: 'alt', title: 'طلب مادة بديلة', cat: 'reg', icon: 'Replace', color: '#b45309', kind: 'request', body: 'إذا مادة بخطتك مش مطروحة وأنت متوقع تخرجك.', fields: [{ label: 'المادة بالخطة', type: 'text' }, { label: 'المادة البديلة', type: 'text' }] },
  { id: 'altMilitary', title: 'بدلًا عن العلوم العسكرية والتربية الوطنية', cat: 'reg', icon: 'Shield', color: '#b45309', kind: 'request', body: 'للطلبة غير الأردنيين: مادة بديلة عن العلوم العسكرية والتربية الوطنية.', fields: [{ label: 'المادة البديلة المقترحة', type: 'select', options: ['مهارات الاتصال', 'الثقافة الإسلامية', 'مدخل إلى الفلسفة'] }] },
  { id: 'instead', title: 'عوضًا عن مادة', cat: 'reg', icon: 'Repeat', color: '#b45309', kind: 'request', body: 'لدراسة مادة عوضًا عن مادة ثانية بنفس الساعات بقرار من القسم.', fields: [{ label: 'المادة الأصلية', type: 'text' }, { label: 'المادة العوض', type: 'text' }, reason] },
  { id: 'planTrack', title: 'طلب تحديد مسار الخطة', cat: 'reg', icon: 'Route', color: '#b45309', kind: 'request', body: 'اختار المسار اللي بدك تتخصص فيه داخل الخطة.', fields: [{ label: 'المسار', type: 'select', options: ['تحليلات الأعمال', 'التجارة الإلكترونية', 'أمن نظم المعلومات'] }] },
  { id: 'lectureAbsence', title: 'إدخال أعذار الغياب عن محاضرة', cat: 'reg', icon: 'CalendarX', color: '#b45309', kind: 'request', body: 'ارفع العذر الطبي أو الرسمي خلال أسبوع من الغياب.', fields: [course, { label: 'تاريخ الغياب', type: 'date' }, doc] },
  { id: 'transfer', title: 'طلب الانتقال من تخصص لآخر', cat: 'reg', icon: 'Shuffle', color: '#b45309', kind: 'request', body: 'حسب المعدل والمقاعد المتاحة. الانتقال بيتم بداية الفصل الجاي.', fields: [{ label: 'التخصص المطلوب', type: 'select', options: ['علم الحاسوب', 'نظم المعلومات الحاسوبية', 'هندسة البرمجيات', 'الأمن السيبراني', 'إدارة الأعمال'] }, reason] },
  { id: 'courseEq', title: 'طلبات معادلة المواد', cat: 'reg', icon: 'ArrowLeftRight', color: '#b45309', kind: 'request', body: 'بعد الانتقال من تخصص لآخر، لمعادلة المواد اللي درستها.', fields: [{ label: 'المواد', type: 'textarea' }] },
  { id: 'transferPrint', title: 'طباعة طلبات الانتقال', cat: 'reg', icon: 'Printer', color: '#57534e', kind: 'doc', doc: 'transferPrint' },
  { id: 'issue', title: 'تقديم عرض قضية للجنة البت', cat: 'reg', icon: 'Gavel', color: '#b45309', kind: 'request', body: 'لأي حالة أكاديمية خاصة بدها قرار من لجنة البت في القضايا الطلابية.', fields: [{ label: 'عنوان القضية', type: 'text' }, { label: 'التفاصيل', type: 'textarea' }, doc] },

  // ---------------- الامتحانات ----------------
  { id: 'exams', title: 'جدول امتحاناتي', cat: 'exams', icon: 'CalendarClock', color: '#c2410c', kind: 'screen', screen: 'exams', sub: 'المواعيد والقاعات وأرقام المقاعد مع عداد' },
  { id: 'levelExam', title: 'طلب امتحان مستوى', cat: 'exams', icon: 'Languages', color: '#c2410c', kind: 'request', body: 'امتحان مستوى اللغة الإنجليزية أو الحاسوب للطلبة القدامى.', fields: [{ label: 'الامتحان', type: 'select', options: ['اللغة الإنجليزية', 'الحاسوب'] }], fee: 10 },
  { id: 'competency', title: 'معلومات امتحان الكفاءة', cat: 'exams', icon: 'Info', color: '#c2410c', kind: 'info', sections: [{ title: 'امتحان الكفاءة الجامعية', rows: [['الموعد', 'السبت 24/04/2027'], ['المكان', 'مختبرات كلية تكنولوجيا المعلومات'], ['القاعة', 'مختبر 2، مقعد 31'], ['النوع', 'محوسب']] }], note: 'إحضار البطاقة الجامعية إجباري.' },
  { id: 'competencyRes', title: 'نتائج امتحان الكفاءة', cat: 'exams', icon: 'BadgeCheck', color: '#c2410c', kind: 'info', sections: [{ title: 'النتيجة', rows: [['الحالة', 'لسا ما قدمت الامتحان'], ['موعد إعلان النتائج', 'بعد أسبوعين من الامتحان']] }] },

  // ---------------- الخدمات المالية ----------------
  { id: 'finance', title: 'الوضع المالي والدفع', cat: 'money', icon: 'Wallet', color: '#b7791f', kind: 'screen', screen: 'finance', sub: 'المتبقي عليك وادفع من التطبيق' },
  { id: 'feesCalc', title: 'تحديد الساعات والرسوم الجامعية', cat: 'money', icon: 'Calculator', color: '#b7791f', kind: 'screen', screen: 'feesCalc' },
  { id: 'misc', title: 'دفع الرسوم المتفرقة', cat: 'money', icon: 'Receipt', color: '#b7791f', kind: 'request', body: 'لرسوم مثل بدل بطاقة جامعية أو كشف علامات أو شهادة.', fields: [{ label: 'نوع الرسوم', type: 'select', options: ['بدل فاقد بطاقة جامعية (5 د)', 'كشف علامات رسمي (3 د)', 'شهادة حسن سيرة وسلوك (2 د)', 'مصدقة تخرج (5 د)'] }] },
  { id: 'receipts', title: 'طباعة الإيصالات', cat: 'money', icon: 'ReceiptText', color: '#57534e', kind: 'doc', doc: 'receipts' },
  { id: 'paidFees', title: 'طباعة الرسوم المدفوعة', cat: 'money', icon: 'FileCheck', color: '#57534e', kind: 'doc', doc: 'paidFees' },
  { id: 'feesCert', title: 'طباعة شهادة الرسوم الجامعية', cat: 'money', icon: 'FileBadge', color: '#57534e', kind: 'doc', doc: 'feesCert' },
  { id: 'graduationSlip', title: 'رسوم التخريج', cat: 'money', icon: 'GraduationCap', color: '#b7791f', kind: 'doc', doc: 'graduationSlip' },
  { id: 'clearance', title: 'استطلاع براءة الذمة', cat: 'money', icon: 'ShieldCheck', color: '#15803d', kind: 'screen', screen: 'clearance' },
  { id: 'clearanceReport', title: 'كشف براءة الذمة', cat: 'money', icon: 'FileCheck2', color: '#57534e', kind: 'doc', doc: 'clearanceReport' },
  { id: 'vouchers', title: 'استطلاع سندات الصرف', cat: 'money', icon: 'Banknote', color: '#b7791f', kind: 'info', sections: [{ title: 'سندات الصرف', rows: [['منحة التفوق، الفصل الثاني 2025/2026', '150 د، مصروفة'], ['مكافأة تشغيل طلابي، تشرين الثاني', '60 د، جاهزة للصرف']] }], note: 'بتستلم السند من الدائرة المالية بالبطاقة الجامعية.' },
  { id: 'guarantor', title: 'إدخال معلومات الكفيل أو قرض الجامعة', cat: 'money', icon: 'Handshake', color: '#b7791f', kind: 'request', body: 'معلومات الكفيل لقرض الجامعة.', fields: [{ label: 'اسم الكفيل', type: 'text' }, { label: 'الرقم الوطني للكفيل', type: 'number' }, { label: 'هاتف الكفيل', type: 'phone' }] },
  { id: 'housingFees', title: 'رسوم سكن الطالبات', cat: 'money', icon: 'Home', color: '#be185d', kind: 'info', tag: 'للطالبات', sections: [{ title: 'رسوم السكن للفصل', rows: [['غرفة مفردة', '350 د'], ['غرفة مزدوجة', '250 د'], ['غرفة ثلاثية', '180 د']] }], note: 'الخدمة خاصة بالطالبات المقيمات بالسكن الجامعي.' },
  { id: 'housingPay', title: 'خدمات الدفع الأخرى لسكن الطالبات', cat: 'money', icon: 'CreditCard', color: '#be185d', kind: 'request', tag: 'للطالبات', body: 'دفع رسوم تأمين الغرفة أو الخدمات الإضافية.', fields: [{ label: 'الخدمة', type: 'select', options: ['تأمين الغرفة', 'خدمة الغسيل', 'موقف سيارة'] }] },
  { id: 'housingLeave', title: 'الانسحاب من سكن الطالبات', cat: 'money', icon: 'DoorOpen', color: '#be185d', kind: 'request', tag: 'للطالبات', body: 'الانسحاب بيكون نهاية الشهر، والتأمين بيرجع بعد الكشف على الغرفة.', fields: [{ label: 'تاريخ الإخلاء', type: 'date' }, reason] },

  // ---------------- تقييم الهيئة التدريسية ----------------
  { id: 'evaluation', title: 'تقييم الهيئة التدريسية', cat: 'eval', icon: 'Star', color: '#7c3aed', kind: 'screen', screen: 'evaluation', sub: 'تقييم سري، ولا دكتور بيعرف مين قيّم' },
  { id: 'evalCourse', title: 'تقييم أهداف المواد', cat: 'eval', icon: 'Goal', color: '#7c3aed', kind: 'screen', screen: 'surveys' },
  { id: 'evalClinical', title: 'تقييم المدربين السريريين', cat: 'eval', icon: 'Stethoscope', color: '#7c3aed', kind: 'info', tag: 'طب', sections: [{ title: 'التقييم', rows: [['الحالة', 'ما في مدربين سريريين مسجلين لك']] }], note: 'الخدمة خاصة بطلبة كلية الطب.' },

  // ---------------- عمادة شؤون الطلبة ----------------
  { id: 'counsel', title: 'حجز موعد للإرشاد النفسي', cat: 'deanship', icon: 'HeartHandshake', color: '#0e7490', kind: 'screen', screen: 'counsel', sub: 'سري ومجاني' },
  { id: 'loan', title: 'طلب قرض', cat: 'deanship', icon: 'Landmark', color: '#0e7490', kind: 'request', body: 'قرض حسن لتغطية جزء من الرسوم، بيتسدد بعد التخرج.', fields: [{ label: 'المبلغ المطلوب', type: 'number' }, { label: 'دخل الأسرة الشهري', type: 'select', options: ['أقل من 300 د', '300 إلى 600 د', 'أكثر من 600 د'] }, doc] },
  { id: 'work', title: 'طلب تشغيل طلابي', cat: 'deanship', icon: 'Briefcase', color: '#0e7490', kind: 'request', body: 'شغل داخل الجامعة بالساعة، والقيمة بتنخصم من رسومك.', fields: [{ label: 'الأوقات المتاحة', type: 'textarea' }, { label: 'المهارات', type: 'text' }] },
  { id: 'disability', title: 'طلب مرافق بالامتحانات للطلبة ذوي الإعاقة', cat: 'deanship', icon: 'Accessibility', color: '#0e7490', kind: 'request', body: 'مرافق أو وقت إضافي أو قاعة خاصة حسب الحالة.', fields: [{ label: 'نوع الدعم', type: 'select', options: ['مرافق قارئ', 'وقت إضافي', 'قاعة خاصة'] }, doc] },
  { id: 'activity', title: 'طلب إقامة نشاط حزبي داخل الجامعة', cat: 'deanship', icon: 'Megaphone', color: '#0e7490', kind: 'request', body: 'حسب نظام الأنشطة الحزبية في الجامعات الأردنية.', fields: [{ label: 'اسم الحزب', type: 'text' }, { label: 'نوع النشاط', type: 'text' }, { label: 'التاريخ المقترح', type: 'date' }] },
  { id: 'activityTrack', title: 'متابعة طلبات النشاط الحزبي', cat: 'deanship', icon: 'ListTodo', color: '#0e7490', kind: 'screen', screen: 'requests' },
  { id: 'phone', title: 'إدخال أو تعديل رقم الهاتف', cat: 'deanship', icon: 'Smartphone', color: '#0e7490', kind: 'screen', screen: 'phone' },
  { id: 'gradInfo', title: 'معلومات المتوقع تخرجهم', cat: 'deanship', icon: 'GraduationCap', color: '#0e7490', kind: 'info', sections: [{ title: 'التخرج', rows: [['الحالة', 'متوقع تخرجه'], ['الفصل المتوقع', 'الثاني 2026/2027'], ['الساعات الباقية', '30 ساعة'], ['حفل التخرج', 'تموز 2027']] }] },
  { id: 'statusCard', title: 'طباعة بطاقة أحوال الطالب', cat: 'deanship', icon: 'IdCard', color: '#57534e', kind: 'doc', doc: 'statusCard' },
  { id: 'intl', title: 'معلومات الطلبة الوافدين', cat: 'deanship', icon: 'Plane', color: '#0e7490', kind: 'info', sections: [{ title: 'الإقامة', rows: [['الجنسية', 'أردني'], ['الحالة', 'الخدمة للطلبة غير الأردنيين']] }] },
  { id: 'jobCourses', title: 'الدورات الأساسية لسوق العمل', cat: 'deanship', icon: 'BriefcaseBusiness', color: '#0e7490', kind: 'info', sections: [{ title: 'الدورات المتاحة هذا الفصل', rows: [['كتابة السيرة الذاتية', 'الأحد 20/12، مجانية'], ['مهارات المقابلة', 'الثلاثاء 22/12، مجانية'], ['ريادة الأعمال', 'الأربعاء 23/12، مجانية']] }], note: 'التسجيل من مركز الإعداد لسوق العمل.' },
  { id: 'regulations', title: 'الأنظمة والتعليمات', cat: 'deanship', icon: 'Scale', color: '#0e7490', kind: 'screen', screen: 'regulations', tag: 'ذكي', sub: 'اسأل وبيجاوبك من التعليمات الرسمية' },

  // ---------------- الأندية ----------------
  { id: 'clubs', title: 'الانتساب للأندية الطلابية', cat: 'clubs', icon: 'Users', color: '#2563eb', kind: 'screen', screen: 'clubs' },
  { id: 'candidacy', title: 'الترشح لعضوية الهيئة الإدارية', cat: 'clubs', icon: 'UserPlus', color: '#2563eb', kind: 'request', body: 'الترشح مفتوح حتى 30/12. لازم تكون عضو بالنادي ومعدلك فوق 2.5.', fields: [{ label: 'النادي', type: 'select', options: ['نادي البرمجة', 'نادي الريادة', 'النادي الرياضي', 'نادي الأدب', 'نادي التصوير', 'نادي التطوع'] }, { label: 'نبذة عنك وعن خطتك', type: 'textarea' }] },
  { id: 'elections', title: 'انتخابات الأندية الطلابية', cat: 'clubs', icon: 'Vote', color: '#2563eb', kind: 'screen', screen: 'elections' },
  { id: 'electionDates', title: 'مواعيد انتخابات الأندية', cat: 'clubs', icon: 'CalendarDays', color: '#2563eb', kind: 'info', sections: [{ title: 'المواعيد', rows: [['آخر موعد للترشح', 'الأربعاء 30/12'], ['الدعاية الانتخابية', '03/01 حتى 06/01'], ['يوم الاقتراع', 'الخميس 07/01'], ['إعلان النتائج', 'الخميس 07/01 مساءً']] }] },

  // ---------------- خدمات أخرى ----------------
  { id: 'library', title: 'المكتبة: الكتب المعارة والغرامات', cat: 'other', icon: 'BookMarked', color: '#7e22ce', kind: 'screen', screen: 'library' },
  { id: 'libPin', title: 'الرقم السري الخاص بالمكتبة', cat: 'other', icon: 'KeyRound', color: '#7e22ce', kind: 'screen', screen: 'password' },
  { id: 'print', title: 'رصيد الطباعة', cat: 'other', icon: 'Printer', color: '#57534e', kind: 'screen', screen: 'print' },
  { id: 'insurance', title: 'التأمين الصحي', cat: 'other', icon: 'HeartPulse', color: '#a31e23', kind: 'screen', screen: 'insurance' },
  { id: 'wifi', title: 'الدخول لشبكة الإنترنت', cat: 'other', icon: 'Wifi', color: '#2563eb', kind: 'screen', screen: 'wifi' },
  { id: 'sms', title: 'تفعيل الرسائل النصية SMS', cat: 'other', icon: 'MessageSquare', color: '#15803d', kind: 'screen', screen: 'sms' },
  { id: 'password', title: 'تغيير كلمة السر', cat: 'other', icon: 'Lock', color: '#212331', kind: 'screen', screen: 'password' },
  { id: 'emailPass', title: 'تغيير كلمة سر البريد الإلكتروني', cat: 'other', icon: 'MailCheck', color: '#212331', kind: 'screen', screen: 'password' },
  { id: 'flag', title: 'معلومات خدمة العلم', cat: 'other', icon: 'Flag', color: '#15803d', kind: 'info', sections: [{ title: 'خدمة العلم', rows: [['الحالة', 'مؤجل لغايات الدراسة'], ['صالح حتى', 'نهاية الفصل الثاني 2026/2027'], ['المطلوب بعد التخرج', 'مراجعة مديرية التجنيد خلال 30 يوم']] }] },
  { id: 'dinar', title: 'مبادرة دينار', cat: 'other', icon: 'HandCoins', color: '#b7791f', kind: 'screen', screen: 'dinar', sub: 'تبرع لزميل محتاج بدينار واحد' },
  { id: 'teachersSons', title: 'كفلاء المرشحين لمكرمة أبناء المعلمين', cat: 'other', icon: 'School', color: '#0e7490', kind: 'request', body: 'لطلبة مكرمة أبناء المعلمين: إدخال معلومات الكفيل.', fields: [{ label: 'اسم الكفيل', type: 'text' }, { label: 'الرقم الوطني', type: 'number' }, { label: 'الهاتف', type: 'phone' }] },
  { id: 'surveys', title: 'الاستبانات', cat: 'other', icon: 'ClipboardList', color: '#7c3aed', kind: 'screen', screen: 'surveys' },
  { id: 'training', title: 'طلبات التدريب الميداني', cat: 'other', icon: 'Building2', color: '#0e7490', kind: 'request', body: 'اختار جهة التدريب، والطلب بيروح لمنسق التدريب بالكلية.', fields: [{ label: 'جهة التدريب', type: 'select', options: ['أورانج الأردن', 'زين', 'البنك العربي', 'وزارة الاقتصاد الرقمي', 'جهة أخرى'] }, { label: 'الفصل', type: 'select', options: ['الفصل الصيفي 2027', 'الفصل الثاني 2026/2027'] }] },
  { id: 'clinicalLink', title: 'رابط الامتحانات السريرية', cat: 'other', icon: 'ExternalLink', color: '#6d28d9', kind: 'info', tag: 'طب', sections: [{ title: 'الامتحانات السريرية الفصلية', rows: [['المنصة', 'Microsoft Sway'], ['ملاحظة', 'الخدمة خاصة بطلبة كلية الطب']] }] },
  { id: 'requests', title: 'طلباتي ومتابعتها', cat: 'other', icon: 'ListTodo', color: '#212331', kind: 'screen', screen: 'requests', tag: 'جديد', sub: 'كل طلب قدمته ووين وصل' },
  { id: 'contact', title: 'تواصل معنا للشكاوى والاقتراحات', cat: 'other', icon: 'MessagesSquare', color: '#a31e23', kind: 'screen', screen: 'contact' },

  // ---------------- الدراسات العليا ----------------
  { id: 'thesisPlan', title: 'تعيين مشرف وإقرار خطة الرسالة', cat: 'grad', icon: 'FileText', color: '#4338ca', kind: 'request', tag: 'دراسات عليا', body: 'خاص بطلبة الماجستير بعد إنهاء 9 ساعات.', fields: [{ label: 'المشرف المقترح', type: 'text' }, { label: 'عنوان الرسالة', type: 'text' }, doc] },
  { id: 'changeSup', title: 'طلب تغيير المشرف', cat: 'grad', icon: 'UserCog', color: '#4338ca', kind: 'request', tag: 'دراسات عليا', body: 'بموافقة المشرف الحالي ولجنة الدراسات العليا.', fields: [{ label: 'المشرف الجديد', type: 'text' }, reason] },
  { id: 'thesisTitle', title: 'طلب تعديل عنوان الرسالة', cat: 'grad', icon: 'PenLine', color: '#4338ca', kind: 'request', tag: 'دراسات عليا', body: 'تعديل العنوان قبل المناقشة.', fields: [{ label: 'العنوان الجديد', type: 'text' }, reason] },
  { id: 'msPath', title: 'طلب تغيير مسار الدراسة', cat: 'grad', icon: 'Route', color: '#4338ca', kind: 'request', tag: 'دراسات عليا', body: 'التحويل بين مسار الرسالة والمسار الشامل.', fields: [{ label: 'المسار الجديد', type: 'select', options: ['مسار الرسالة', 'المسار الشامل'] }, reason] },
  { id: 'abstract', title: 'إدخال ملخص الرسالة', cat: 'grad', icon: 'FileText', color: '#4338ca', kind: 'request', tag: 'دراسات عليا', body: 'الملخص بالعربي والإنجليزي.', fields: [{ label: 'الملخص', type: 'textarea' }] },
  { id: 'gradScholar', title: 'طلب منحة دراسات عليا', cat: 'grad', icon: 'Award', color: '#4338ca', kind: 'request', tag: 'دراسات عليا', body: 'للمتفوقين حسب تعليمات المنح.', fields: [{ label: 'المعدل', type: 'number' }, doc] },
  { id: 'comprehensive', title: 'موعد الامتحان الشامل', cat: 'grad', icon: 'CalendarClock', color: '#4338ca', kind: 'info', tag: 'دراسات عليا', sections: [{ title: 'الامتحان الشامل', rows: [['الدورة القادمة', 'آذار 2027'], ['آخر موعد للتسجيل', '15/02/2027']] }] },
  { id: 'pgPostpone', title: 'طلب تأجيل الدراسة', cat: 'grad', icon: 'PauseCircle', color: '#4338ca', kind: 'request', tag: 'دراسات عليا', body: 'تأجيل فصل دراسي واحد بحد أقصى فصلين خلال البرنامج.', fields: [{ label: 'الفصل', type: 'select', options: ['الفصل الثاني 2026/2027', 'الفصل الصيفي 2027'] }, reason] },

  // ---------------- أنظمة الجامعة (خارج البوابة) ----------------
  { id: 'moodle', title: 'التعليم الإلكتروني (Moodle)', cat: 'systems', icon: 'MonitorPlay', color: '#c2410c', kind: 'screen', screen: 'moodle', sub: 'الواجبات والمحاضرات المسجلة بمكان واحد' },
  { id: 'calendar', title: 'التقويم الجامعي', cat: 'systems', icon: 'CalendarRange', color: '#212331', kind: 'screen', screen: 'calendar' },
  { id: 'email', title: 'البريد الإلكتروني الجامعي', cat: 'systems', icon: 'Mail', color: '#2563eb', kind: 'screen', screen: 'email' },
]

export const serviceById = (id: string) => SERVICES.find((s) => s.id === id)
