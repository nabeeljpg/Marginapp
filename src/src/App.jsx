import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  Briefcase,
  HardHat,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  Clock,
  Receipt,
  Plus,
  Send,
  Phone,
  Camera,
  Sparkles,
  ChevronRight,
  X,
  Check,
  Filter,
  ArrowUpRight,
  UserCheck,
  Wrench,
  RefreshCw,
  Languages,
  RotateCcw,
  Copy,
  MessageCircle,
  Image as ImageIcon,
} from 'lucide-react';

// ============================================================================
// 1. SANDBOX-SAFE STORAGE HELPER (Prevents SecurityError blank screens in iframes)
// ============================================================================
const memoryFallbackStore = {};

const safeStorage = {
  getItem(key, fallbackValue) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(key);
        if (raw !== null) {
          return JSON.parse(raw);
        }
      }
    } catch {
      // Fallback silently to in-memory store if localStorage is blocked by sandbox
    }
    return Object.prototype.hasOwnProperty.call(memoryFallbackStore, key)
      ? memoryFallbackStore[key]
      : fallbackValue;
  },
  setItem(key, value) {
    memoryFallbackStore[key] = value;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, JSON.stringify(value));
      }
    } catch {
      // Ignore storage quota / sandbox SecurityError
    }
  },
  removeItem(key) {
    delete memoryFallbackStore[key];
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore
    }
  },
};

const STORAGE_KEYS = {
  JOBS: 'marginflow_safe_v3_jobs',
  INVOICES: 'marginflow_safe_v3_invoices',
  LANG: 'marginflow_safe_v3_lang',
  ROLE: 'marginflow_safe_v3_role',
};

// ============================================================================
// 2. BILINGUAL UI DICTIONARY (ENGLISH LTR & ARABIC RTL)
// ============================================================================
const TRANSLATIONS = {
  en: {
    brandName: 'MarginFlow',
    companyName: 'Apex Home Services',
    tagline: 'Job Costing & Automated Invoice Chaser',
    ownerRole: 'Owner / Admin',
    crewRole: 'Crew Lead (Field)',
    btnNewJob: 'New Job',
    btnResetDemo: 'Reset Demo',
    resetConfirm: 'Reset demo data?',
    resetYes: 'Yes',
    kpiQuoted: 'Total Quoted Revenue',
    kpiQuotedSub: (n) => `Across ${n} active jobs`,
    kpiTotalCosts: 'Total Costs (Mat + Labor)',
    kpiTotalCostsSub: (mat, lab) => `$${mat} mat • $${lab} labor`,
    kpiNetProfit: 'Net Profit',
    kpiMarginLabel: (pct) => `${pct}% avg margin`,
    kpiOverdue: 'Overdue Unpaid Invoices',
    kpiOverdueSub: (n) => `${n} open invoices`,
    kpiChase: 'Chase',
    tabJobTracker: 'Live Job Margin Tracker',
    tabInvoiceChaser: 'Automated Invoice Chaser',
    filterLabel: 'Margin Health:',
    filterAll: 'All Jobs',
    filterHealthy: 'Healthy (>30%)',
    filterWarning: 'Watch (15–30%)',
    filterDanger: 'At Risk (<15%)',
    badgeInvoiced: 'Invoiced',
    healthHealthy: 'Healthy',
    healthWarning: 'Watch',
    healthDanger: 'At Risk',
    colQuoted: 'Quoted',
    colMaterials: 'Materials',
    colLabor: (h) => `Labor (${h}h)`,
    colNetProfit: 'Net Profit',
    costBurn: (spent, total) => `Costs: $${spent} of $${total}`,
    details: 'Inspect',
    chaserEngineTitle: 'Auto-Chaser Engine Active',
    chaserEngineSub: 'Escalates unpaid invoices on Day 0, 3, 7 & 14 • Halts immediately when paid.',
    chaserBadge: 'SMS + WhatsApp Ready',
    paidHalted: 'PAID • Chaser Halted',
    duePrefix: 'Due',
    chaserInspector: 'Reminder Sequence Inspector',
    escalationLadder: '4-Stage Escalation Ladder',
    step0Title: 'Day 0',
    step0Sub: 'Due Date',
    step3Title: 'Day 3',
    step3Sub: 'Polite',
    step7Title: 'Day 7',
    step7Sub: 'Firm + CC',
    step14Title: 'Day 14',
    step14Sub: 'Final Notice',
    autoMsgPreview: 'SMS & WhatsApp Message Preview',
    stripeEmbedded: '1-Tap Payment Link Included',
    btnCopyReminder: 'Copy Reminder',
    btnCopied: 'Copied!',
    btnSendNudge: 'Send Nudge',
    btnMarkPaid: 'Mark Paid',
    invoicePaidBanner: 'Invoice Paid — All automated reminders halted.',
    fieldCrewMode: 'Field Crew Mode',
    marginsHidden: 'Company profit margins hidden',
    fieldLoggerTitle: '15-Second Field Logger',
    fieldLoggerSub: 'Snap material receipts or log crew hours directly to a job site.',
    step1SelectJob: '1. Select Active Job Site',
    btnSnapReceipt: 'Snap Receipt',
    btnLogHours: 'Log Crew Hours',
    receiptEntryTitle: 'Material Receipt Entry',
    btnSimulateScan: 'Simulate AI Receipt Scan',
    photoUploaded: 'Receipt Photo Attached',
    photoScanned: 'AI Receipt Scan Complete!',
    tapToSnap: 'Tap to Upload Receipt Photo',
    aiReadsSub: 'Supports camera or photo library • Auto-updates Owner profit',
    removePhoto: 'Remove',
    labelMerchant: 'Supplier / Merchant *',
    placeholderMerchant: 'e.g., Ferguson Plumbing Supply',
    labelTotalAmount: 'Total Amount ($) *',
    labelCategory: 'Expense Category',
    categories: {
      Materials: 'Materials & Parts',
      Rentals: 'Equipment Rental',
      Subcontractor: 'Subcontractor',
      Permits: 'Permits & Disposal',
    },
    labelMaterialsPurchased: 'Items / Notes',
    placeholderMaterials: 'e.g., Copper pipe, valves, fittings',
    btnSaveReceipt: 'Save Receipt to Job',
    logFieldHoursTitle: 'Log Field Crew Hours',
    labelCrewMember: 'Crew Member',
    labelHoursWorked: 'Hours Worked Today',
    hrsUnit: 'hrs',
    btnLogHoursSubmit: 'Log Hours to Job',
    recentLogsOn: (title) => `Recent Entries on ${title}`,
    modalNewJobTitle: 'Create New Job Quote',
    labelJobTitle: 'Job Title *',
    placeholderJobTitle: 'e.g., Main Water Valve Replacement',
    labelTrade: 'Trade',
    labelClientName: 'Client Name *',
    placeholderClientName: 'e.g., Jordan Taylor',
    labelClientPhone: 'Client Phone / WhatsApp',
    labelQuotedPrice: 'Quoted Price ($) *',
    labelEstMaterials: 'Est. Materials ($)',
    labelEstHours: 'Est. Labor Hours',
    btnCancel: 'Cancel',
    btnSaveDispatch: 'Create & Dispatch Job',
    clientPrefix: 'Client:',
    modalMaterialsEst: (est) => `Materials (Est $${est})`,
    modalLaborEst: (logged, est) => `Labor (${logged}h / ${est}h)`,
    modalNetMargin: 'Net Profit & Margin',
    itemizedReceipts: (n) => `Supplier Receipts (${n})`,
    noReceipts: 'No receipts logged yet.',
    loggedCrewTime: (h) => `Crew Logged Hours (${h} hrs total)`,
    noHours: 'No crew hours logged yet.',
    burdenRate: (r) => `$${r}/hr rate`,
    btnClose: 'Close',
    btnCompleteInvoice: (amt) => `Mark Complete & Generate Invoice ($${amt})`,
    jobCompletedBadge: 'Completed • Active in Invoice Chaser',
    trades: {
      HVAC: 'HVAC',
      Plumbing: 'Plumbing',
      Landscaping: 'Landscaping',
      Electrical: 'Electrical',
    },
    stageLabels: {
      1: { label: 'Day 0 • Due Today', channel: 'SMS + WhatsApp' },
      2: { label: 'Day 3 • Polite Reminder', channel: 'SMS + WhatsApp' },
      3: { label: 'Day 7 • Firm Reminder', channel: 'SMS + Email CC' },
      4: { label: 'Day 14 • Final Notice', channel: 'Final Alert + Owner Call' },
    },
    toastJobCreated: (title, price) => `Created job "${title}" ($${price})`,
    toastInvoiceCreated: (id) => `Generated invoice ${id} and queued Day 0 reminder!`,
    toastNudgeSent: (id) => `Nudge sent! Escalated ${id} to next stage.`,
    toastInvoicePaid: (id) => `${id} marked PAID. Chaser halted!`,
    toastAiExtracted: 'AI extracted Supplier, Amount & Line Items!',
    toastPhotoAttached: 'Receipt photo attached!',
    toastReceiptSaved: (amt, title) => `+$${amt} receipt added to "${title}". Net profit updated!`,
    toastHoursSaved: (hrs, cost, title) => `Logged ${hrs} hrs ($${cost}) to "${title}"!`,
    toastResetDone: 'Demo data restored.',
  },
  ar: {
    brandName: 'مارجن فلو',
    companyName: 'شركة القمة للخدمات المنزلية',
    tagline: 'تتبع أرباح المشاريع وتحصيل الفواتير آلياً',
    ownerRole: 'المالك / المدير',
    crewRole: 'قائد الفريق الميداني',
    btnNewJob: 'مشروع جديد',
    btnResetDemo: 'إعادة ضبط',
    resetConfirm: 'استعادة البيانات؟',
    resetYes: 'نعم',
    kpiQuoted: 'إجمالي عروض الأسعار',
    kpiQuotedSub: (n) => `عبر ${n} مشاريع نشطة`,
    kpiTotalCosts: 'إجمالي التكاليف (مواد + عمالة)',
    kpiTotalCostsSub: (mat, lab) => `$${mat} مواد • $${lab} عمالة`,
    kpiNetProfit: 'صافي الربح الفعلي',
    kpiMarginLabel: (pct) => `متوسط الهامش ${pct}%`,
    kpiOverdue: 'فواتير غير مدفوعة / متأخرة',
    kpiOverdueSub: (n) => `${n} فواتير معلقة`,
    kpiChase: 'تحصيل',
    tabJobTracker: 'متتبع أرباح المشاريع المباشر',
    tabInvoiceChaser: 'متابعة الفواتير الآلي',
    filterLabel: 'حالة الهامش:',
    filterAll: 'الكل',
    filterHealthy: 'ربحية ممتازة (>30%)',
    filterWarning: 'مراقبة (15–30%)',
    filterDanger: 'خطر (<15%)',
    badgeInvoiced: 'مفوتر',
    healthHealthy: 'ممتاز',
    healthWarning: 'مراقبة',
    healthDanger: 'خطر',
    colQuoted: 'قيمة العقد',
    colMaterials: 'المواد',
    colLabor: (h) => `العمالة (${h} س)`,
    colNetProfit: 'صافي الربح',
    costBurn: (spent, total) => `التكلفة: $${spent} من $${total}`,
    details: 'التفاصيل',
    chaserEngineTitle: 'محرك التحصيل الآلي نشط',
    chaserEngineSub: 'يصعّد الفواتير غير المدفوعة في الأيام 0، 3، 7 و14 • يتوقف تلقائياً عند السداد.',
    chaserBadge: 'واتساب + SMS جاهز',
    paidHalted: 'مدفوعة • توقف التذكير',
    duePrefix: 'الاستحقاق',
    chaserInspector: 'معاينة رسالة التذكير',
    escalationLadder: 'سلم التصعيد من 4 مراحل',
    step0Title: 'يوم 0',
    step0Sub: 'الاستحقاق',
    step3Title: 'يوم 3',
    step3Sub: 'تذكير لطيف',
    step7Title: 'يوم 7',
    step7Sub: 'حازم + نسخة',
    step14Title: 'يوم 14',
    step14Sub: 'إنذار نهائي',
    autoMsgPreview: 'معاينة رسالة SMS وواتساب للعميل',
    stripeEmbedded: 'رابط دفع مباشر بضغطة واحدة مدمج',
    btnCopyReminder: 'نسخ التذكير',
    btnCopied: 'تم النسخ!',
    btnSendNudge: 'إرسال تذكير',
    btnMarkPaid: 'تحديد كمدفوعة',
    invoicePaidBanner: 'تم سداد الفاتورة — توقفت جميع رسائل التذكير الآلية.',
    fieldCrewMode: 'وضع الفريق الميداني',
    marginsHidden: 'هوامش أرباح الشركة مخفية',
    fieldLoggerTitle: 'المسجل الميداني السريع (15 ثانية)',
    fieldLoggerSub: 'صوّر فواتير المواد أو سجّل ساعات العمل مباشرة على موقع المشروع.',
    step1SelectJob: '1. اختر موقع العمل النشط',
    btnSnapReceipt: 'تصوير فاتورة مواد',
    btnLogHours: 'تسجيل ساعات العمل',
    receiptEntryTitle: 'إدخال فاتورة مواد',
    btnSimulateScan: 'محاكاة مسح ذكي',
    photoUploaded: 'تم إرفاق صورة الفاتورة',
    photoScanned: 'تم مسح الفاتورة بالذكاء الاصطناعي!',
    tapToSnap: 'اضغط لرفع صورة الفاتورة',
    aiReadsSub: 'يدعم الكاميرا أو الاستوديو • يحدّث صافي ربح المدير فوراً',
    removePhoto: 'حذف',
    labelMerchant: 'اسم المورد / المتجر *',
    placeholderMerchant: 'مثال: مؤسسة الفوزان لمواد السباكة',
    labelTotalAmount: 'المبلغ الإجمالي ($) *',
    labelCategory: 'تصنيف المصروف',
    categories: {
      Materials: 'مواد وقطع غيار',
      Rentals: 'تأجير معدات',
      Subcontractor: 'مقاول باطن',
      Permits: 'تصاريح ونقل مخلفات',
    },
    labelMaterialsPurchased: 'الأصناف / ملاحظات',
    placeholderMaterials: 'مثال: مواسير نحاس، محابس، وصلات',
    btnSaveReceipt: 'حفظ الفاتورة على المشروع',
    logFieldHoursTitle: 'تسجيل ساعات عمل الفريق',
    labelCrewMember: 'عضو الفريق',
    labelHoursWorked: 'ساعات العمل اليوم',
    hrsUnit: 'ساعات',
    btnLogHoursSubmit: 'تسجيل الساعات على المشروع',
    recentLogsOn: (title) => `أحدث السجلات في: ${title}`,
    modalNewJobTitle: 'إنشاء مشروع جديد',
    labelJobTitle: 'عنوان المشروع *',
    placeholderJobTitle: 'مثال: استبدال محبس المياه الرئيسي',
    labelTrade: 'التخصص',
    labelClientName: 'اسم العميل *',
    placeholderClientName: 'مثال: طارق المنصور',
    labelClientPhone: 'رقم هاتف / واتساب العميل',
    labelQuotedPrice: 'السعر المتفق عليه ($) *',
    labelEstMaterials: 'ميزانية المواد المقدرة ($)',
    labelEstHours: 'ساعات العمل المقدرة',
    btnCancel: 'إلغاء',
    btnSaveDispatch: 'حفظ وإرسال للموقع',
    clientPrefix: 'العميل:',
    modalMaterialsEst: (est) => `المواد (المقدر $${est})`,
    modalLaborEst: (logged, est) => `العمالة (${logged} س / ${est} س)`,
    modalNetMargin: 'صافي الربح والهامش',
    itemizedReceipts: (n) => `فواتير الموردين (${n})`,
    noReceipts: 'لم يتم تسجيل أي فواتير مواد بعد.',
    loggedCrewTime: (h) => `ساعات عمل الفريق (${h} ساعة إجمالاً)`,
    noHours: 'لم يتم تسجيل ساعات عمل بعد.',
    burdenRate: (r) => `$${r}/ساعة`,
    btnClose: 'إغلاق',
    btnCompleteInvoice: (amt) => `إنهاء المشروع وإصدار الفاتورة ($${amt})`,
    jobCompletedBadge: 'مكتمل • نشط في متابعة الفواتير',
    trades: {
      HVAC: 'تكييف وتبريد',
      Plumbing: 'سباكة',
      Landscaping: 'تنسيق حدائق',
      Electrical: 'كهرباء',
    },
    stageLabels: {
      1: { label: 'يوم 0 • يستحق اليوم', channel: 'واتساب + SMS' },
      2: { label: 'يوم 3 • تذكير لطيف', channel: 'واتساب + SMS' },
      3: { label: 'يوم 7 • تذكير حازم', channel: 'واتساب + بريد للمالك' },
      4: { label: 'يوم 14 • إنذار نهائي', channel: 'إنذار نهائي + تنبيه اتصال' },
    },
    toastJobCreated: (title, price) => `تم إنشاء مشروع «${title}» ($${price})`,
    toastInvoiceCreated: (id) => `تم إصدار الفاتورة ${id} وتجهيز تذكير اليوم الأول!`,
    toastNudgeSent: (id) => `تم إرسال التذكير وتصعيد الفاتورة ${id}!`,
    toastInvoicePaid: (id) => `تم تحديد الفاتورة ${id} كمدفوعة وتوقف التذكير!`,
    toastAiExtracted: 'استخرج الذكاء الاصطناعي اسم المورد والمبلغ والأصناف!',
    toastPhotoAttached: 'تم إرفاق صورة الفاتورة!',
    toastReceiptSaved: (amt, title) => `تمت إضافة فاتورة $${amt} إلى «${title}». تم تحديث صافي الربح!`,
    toastHoursSaved: (hrs, cost, title) => `تم تسجيل ${hrs} ساعات ($${cost}) على «${title}»!`,
    toastResetDone: 'تمت استعادة البيانات التجريبية.',
  },
};

// ============================================================================
// 3. REALISTIC INITIAL DATA (HVAC, PLUMBING, LANDSCAPING, ELECTRICAL)
// ============================================================================
const CREW_MEMBERS = [
  { id: 'c1', name: 'Carlos Mendez (HVAC Tech)', nameAr: 'خالد المنصور (فني تكييف)', rate: 45 },
  { id: 'c2', name: 'Marcus Vance (Lead Plumber)', nameAr: 'طارق العتيبي (سباك أول)', rate: 48 },
  { id: 'c3', name: 'Tyler Jenkins (Foreman)', nameAr: 'عمر الدوسري (مشرف موقع)', rate: 40 },
  { id: 'c4', name: 'Elena Rostova (Master Electrician)', nameAr: 'ليلى الشامسي (مهندسة كهرباء)', rate: 55 },
  { id: 'c5', name: 'Devon Brooks (Apprentice)', nameAr: 'سامي الحربي (فني مساعد)', rate: 28 },
];

const INITIAL_JOBS = [
  {
    id: 'job-hvac',
    title: 'HVAC 4-Ton Compressor Swap',
    titleAr: 'استبدال كمبروسر تكييف مركزي 4 طن',
    trade: 'HVAC',
    clientName: 'Robert Chen',
    clientNameAr: 'عبدالله الزهراني',
    clientPhone: '(512) 555-0761',
    address: '2304 Barton Hills',
    addressAr: 'حي الربيع، منزل 2304',
    quotedPrice: 2950,
    estMaterialBudget: 1150,
    estLaborHours: 8,
    status: 'active',
    receipts: [
      {
        id: 'r-h1',
        merchant: 'Johnstone Supply',
        merchantAr: 'مؤسسة التبريد والتكييف الحديثة',
        category: 'Materials',
        amount: 1120.0,
        items: 'Copeland Scroll Compressor, R-410A Refrigerant, Filter Drier',
        itemsAr: 'كمبروسر كوبلاند، غاز فريون R-410A، فلتر مجفف',
        date: 'Dec 14',
        dateAr: '14 ديسمبر',
        imageUrl: null,
      },
    ],
    timeLogs: [
      {
        id: 't-h1',
        crewId: 'c1',
        crewName: 'Carlos Mendez (HVAC Tech)',
        crewNameAr: 'خالد المنصور (فني تكييف)',
        rate: 45,
        hours: 7.5,
        date: 'Dec 15',
        dateAr: '15 ديسمبر',
      },
    ],
  },
  {
    id: 'job-plumbing',
    title: 'Oakridge Main Line Repipe',
    titleAr: 'تمديد خط المياه الرئيسي - حي الياسمين',
    trade: 'Plumbing',
    clientName: 'Sarah Jenkins',
    clientNameAr: 'سارة القحطاني',
    clientPhone: '(512) 555-0194',
    address: '412 Oakridge Dr',
    addressAr: 'حي الياسمين، شارع 14',
    quotedPrice: 4800,
    estMaterialBudget: 1200,
    estLaborHours: 24,
    status: 'active',
    receipts: [
      {
        id: 'r-p1',
        merchant: 'Ferguson Plumbing Supply',
        merchantAr: 'مؤسسة الفوزان لمواد السباكة',
        category: 'Materials',
        amount: 840.5,
        items: '3/4" Type L Copper Pipe, ProPress Fittings',
        itemsAr: 'مواسير نحاس 3/4 بوصة، وصلات ضغط ومحابس',
        date: 'Dec 11',
        dateAr: '11 ديسمبر',
        imageUrl: null,
      },
      {
        id: 'r-p2',
        merchant: 'Home Depot Pro',
        merchantAr: 'متجر البناء المحترف',
        category: 'Materials',
        amount: 215.0,
        items: 'Trenching Shovels, Primer, PVC Couplings',
        itemsAr: 'غراء حراري، وصلات PVC، مستلزمات حفر',
        date: 'Dec 12',
        dateAr: '12 ديسمبر',
        imageUrl: null,
      },
    ],
    timeLogs: [
      {
        id: 't-p1',
        crewId: 'c2',
        crewName: 'Marcus Vance (Lead Plumber)',
        crewNameAr: 'طارق العتيبي (سباك أول)',
        rate: 48,
        hours: 16,
        date: 'Dec 11',
        dateAr: '11 ديسمبر',
      },
      {
        id: 't-p2',
        crewId: 'c5',
        crewName: 'Devon Brooks (Apprentice)',
        crewNameAr: 'سامي الحربي (فني مساعد)',
        rate: 28,
        hours: 10,
        date: 'Dec 12',
        dateAr: '12 ديسمبر',
      },
    ],
  },
  {
    id: 'job-electrical',
    title: 'Elm St. 200A Panel Upgrade',
    titleAr: 'ترقية لوحة الكهرباء الرئيسية 200 أمبير',
    trade: 'Electrical',
    clientName: 'David & Claire Miller',
    clientNameAr: 'فيصل ونورة السالم',
    clientPhone: '(512) 555-0832',
    address: '108 Elm Street',
    addressAr: 'حي النخيل، فيلا 108',
    quotedPrice: 3400,
    estMaterialBudget: 1100,
    estLaborHours: 16,
    status: 'active',
    receipts: [
      {
        id: 'r-e1',
        merchant: 'Graybar Electric',
        merchantAr: 'شركة الرواد للأدوات الكهربائية',
        category: 'Materials',
        amount: 1445.0,
        items: 'Square D 200A Main Breaker Panel, Copper SER Cable',
        itemsAr: 'لوحة قواطع رئيسية 200A، كابلات نحاس معزولة',
        date: 'Dec 12',
        dateAr: '12 ديسمبر',
        imageUrl: null,
      },
    ],
    timeLogs: [
      {
        id: 't-e1',
        crewId: 'c4',
        crewName: 'Elena Rostova (Master Electrician)',
        crewNameAr: 'ليلى الشامسي (مهندسة كهرباء)',
        rate: 55,
        hours: 14,
        date: 'Dec 13',
        dateAr: '13 ديسمبر',
      },
      {
        id: 't-e2',
        crewId: 'c5',
        crewName: 'Devon Brooks (Apprentice)',
        crewNameAr: 'سامي الحربي (فني مساعد)',
        rate: 28,
        hours: 12,
        date: 'Dec 13',
        dateAr: '13 ديسمبر',
      },
    ],
  },
  {
    id: 'job-landscaping',
    title: 'Westside Patio & French Drain',
    titleAr: 'تصريف مياه الأمطار وتبليط الفناء الخارجي',
    trade: 'Landscaping',
    clientName: 'Horizon Dental Group',
    clientNameAr: 'مجمع الأفق الطبي',
    clientPhone: '(512) 555-0419',
    address: '890 Westside Blvd',
    addressAr: 'طريق الملك فهد، مبنى 890',
    quotedPrice: 6500,
    estMaterialBudget: 2400,
    estLaborHours: 40,
    status: 'active',
    receipts: [
      {
        id: 'r-l1',
        merchant: 'SiteOne Landscape Supply',
        merchantAr: 'مؤسسة الواحة لتنسيق الحدائق',
        category: 'Materials',
        amount: 2690.0,
        items: 'Flagstone Pallets, Perforated Drain Pipe, Gravel',
        itemsAr: 'بلاط حجري طبيعي، أنابيب تصريف مثقبة، حصى',
        date: 'Dec 09',
        dateAr: '09 ديسمبر',
        imageUrl: null,
      },
      {
        id: 'r-l2',
        merchant: 'Sunbelt Rentals',
        merchantAr: 'شركة المعدات الثقيلة للتأجير',
        category: 'Rentals',
        amount: 690.0,
        items: 'Mini Excavator 2-Day Rental + Fuel',
        itemsAr: 'إيجار حفار صغير لمدة يومين + وقود',
        date: 'Dec 10',
        dateAr: '10 ديسمبر',
        imageUrl: null,
      },
    ],
    timeLogs: [
      {
        id: 't-l1',
        crewId: 'c3',
        crewName: 'Tyler Jenkins (Foreman)',
        crewNameAr: 'عمر الدوسري (مشرف موقع)',
        rate: 40,
        hours: 42,
        date: 'Dec 10',
        dateAr: '10 ديسمبر',
      },
      {
        id: 't-l2',
        crewId: 'c5',
        crewName: 'Devon Brooks (Apprentice)',
        crewNameAr: 'سامي الحربي (فني مساعد)',
        rate: 28,
        hours: 28,
        date: 'Dec 12',
        dateAr: '12 ديسمبر',
      },
    ],
  },
];

const INITIAL_INVOICES = [
  {
    id: 'INV-1042',
    jobId: 'past-1',
    jobTitle: 'Cedar Park Water Heater Install',
    jobTitleAr: 'تركيب سخان مياه مركزي - حي الورود',
    clientName: 'Amanda Foster',
    clientNameAr: 'منى العبدالله',
    clientPhone: '(512) 555-0321',
    amount: 1850,
    dueDate: 'Dec 02, 2026',
    dueDateAr: '02 ديسمبر 2026',
    stage: 4,
    status: 'overdue',
    lastReminderSent: 'Dec 16, 8:00 AM',
    lastReminderSentAr: '16 ديسمبر، 8:00 ص',
    stripeLink: 'https://pay.marginflow.io/inv_1042',
  },
  {
    id: 'INV-1045',
    jobId: 'past-2',
    jobTitle: 'South Congress Recessed Lighting',
    jobTitleAr: 'تجهيز إضاءة مخفية - مطعم السرايا',
    clientName: 'Bistro 78 LLC',
    clientNameAr: 'شركة السرايا للضيافة',
    clientPhone: '(512) 555-0944',
    amount: 3120,
    dueDate: 'Dec 09, 2026',
    dueDateAr: '09 ديسمبر 2026',
    stage: 3,
    status: 'overdue',
    lastReminderSent: 'Dec 16, 8:00 AM',
    lastReminderSentAr: '16 ديسمبر، 8:00 ص',
    stripeLink: 'https://pay.marginflow.io/inv_1045',
  },
  {
    id: 'INV-1048',
    jobId: 'past-3',
    jobTitle: 'Spring Drainage & Mulch Refresh',
    jobTitleAr: 'صيانة شبكة الري وتسميد الحدائق',
    clientName: 'Gregory & Maya Lin',
    clientNameAr: 'ماجد وريم السبيعي',
    clientPhone: '(512) 555-0612',
    amount: 1490,
    dueDate: 'Dec 13, 2026',
    dueDateAr: '13 ديسمبر 2026',
    stage: 2,
    status: 'overdue',
    lastReminderSent: 'Dec 16, 8:00 AM',
    lastReminderSentAr: '16 ديسمبر، 8:00 ص',
    stripeLink: 'https://pay.marginflow.io/inv_1048',
  },
  {
    id: 'INV-1051',
    jobId: 'past-4',
    jobTitle: 'Emergency Furnace Igniter Repair',
    jobTitleAr: 'إصلاح طارئ لوحدة التدفئة المركزية',
    clientName: 'Patricia Gomez',
    clientNameAr: 'هند الغامدي',
    clientPhone: '(512) 555-0288',
    amount: 465,
    dueDate: 'Dec 16, 2026',
    dueDateAr: '16 ديسمبر 2026',
    stage: 1,
    status: 'due_today',
    lastReminderSent: 'Dec 16, 9:00 AM',
    lastReminderSentAr: '16 ديسمبر، 9:00 ص',
    stripeLink: 'https://pay.marginflow.io/inv_1051',
  },
];

const SIMULATED_RECEIPTS = [
  {
    merchant: 'Ferguson Plumbing Supply',
    merchantAr: 'مؤسسة الفوزان لمواد السباكة',
    category: 'Materials',
    amount: 184.75,
    items: 'Brass Ball Valves, PEX Crimps, Teflon Tape',
    itemsAr: 'محابس نحاس، حلقات كبس PEX، شريط تفلون',
  },
  {
    merchant: 'Home Depot Pro Desk',
    merchantAr: 'متجر البناء المحترف',
    category: 'Materials',
    amount: 312.4,
    items: '12/2 Romex 250ft Roll, Junction Boxes, Wire Nuts',
    itemsAr: 'لفة سلك كهرباء 250 قدم، علب توصيل، عوازل',
  },
  {
    merchant: 'Johnstone HVAC Supply',
    merchantAr: 'مؤسسة التبريد والتكييف الحديثة',
    category: 'Materials',
    amount: 149.9,
    items: 'Dual Run Capacitor, Contactor, Coil Cleaner',
    itemsAr: 'مكثف تشغيل مزدوج، كونتاكتور، منظف ملفات',
  },
  {
    merchant: 'SiteOne Landscape Supply',
    merchantAr: 'مؤسسة الواحة لتنسيق الحدائق',
    category: 'Materials',
    amount: 425.0,
    items: '2 Cubic Yards River Rock, Catch Basin Grate',
    itemsAr: '2 متر مكعب حصى نهري، شبك تصريف مياه',
  },
];

// ============================================================================
// 4. FINANCIAL & ESCALATION HELPERS
// ============================================================================
function calculateJobFinancials(job) {
  const materialCost = (job.receipts || []).reduce(
    (sum, r) => sum + (Number(r.amount) || 0),
    0
  );
  const laborCost = (job.timeLogs || []).reduce(
    (sum, t) => sum + (Number(t.hours) || 0) * (Number(t.rate) || 0),
    0
  );
  const totalLoggedHours = (job.timeLogs || []).reduce(
    (sum, t) => sum + (Number(t.hours) || 0),
    0
  );
  const totalCost = materialCost + laborCost;
  const quoted = Number(job.quotedPrice) || 0;
  const netProfit = quoted - totalCost;
  const marginPct = quoted > 0 ? (netProfit / quoted) * 100 : 0;

  let health = 'healthy'; // > 30%
  if (marginPct < 15 || netProfit < 0) {
    health = 'danger';
  } else if (marginPct <= 30) {
    health = 'warning';
  }

  return {
    materialCost,
    laborCost,
    totalLoggedHours,
    totalCost,
    netProfit,
    marginPct,
    health,
  };
}

function getStageMeta(stage, lang = 'en') {
  const t = TRANSLATIONS[lang];
  const stageInfo = t.stageLabels[stage] || t.stageLabels[4];
  const getClient = (inv) =>
    lang === 'ar'
      ? inv.clientNameAr || inv.clientName
      : (inv.clientName || '').split(' ')[0];
  const getJob = (inv) =>
    lang === 'ar' ? inv.jobTitleAr || inv.jobTitle : inv.jobTitle;

  switch (stage) {
    case 1:
      return {
        label: stageInfo.label,
        badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
        channel: stageInfo.channel,
        template: (inv) =>
          lang === 'ar'
            ? `مرحباً ${getClient(inv)}، فاتورتك رقم #${inv.id} بقيمة ($${inv.amount.toLocaleString()}) الخاصة بمشروع «${getJob(inv)}» تستحق اليوم. ادفع بضغطة واحدة: ${inv.stripeLink}`
            : `Hi ${getClient(inv)}, invoice #${inv.id} ($${inv.amount.toLocaleString()}) for ${getJob(inv)} is due today. Pay securely in 1 tap: ${inv.stripeLink}`,
      };
    case 2:
      return {
        label: stageInfo.label,
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
        channel: stageInfo.channel,
        template: (inv) =>
          lang === 'ar'
            ? `مرحباً ${getClient(inv)}، تذكير لطيف بأن الفاتورة #${inv.id} بقيمة ($${inv.amount.toLocaleString()}) متأخرة منذ 3 أيام. رابط السداد المباشر: ${inv.stripeLink}`
            : `Hi ${getClient(inv)}, friendly reminder that invoice #${inv.id} ($${inv.amount.toLocaleString()}) is 3 days past due. Pay online: ${inv.stripeLink}`,
      };
    case 3:
      return {
        label: stageInfo.label,
        badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
        channel: stageInfo.channel,
        template: (inv) =>
          lang === 'ar'
            ? `تنبيه: الفاتورة #${inv.id} بقيمة ($${inv.amount.toLocaleString()}) لمشروع «${getJob(inv)}» متأخرة منذ 7 أيام. يرجى السداد اليوم: ${inv.stripeLink}`
            : `Notice: Invoice #${inv.id} ($${inv.amount.toLocaleString()}) for ${getJob(inv)} is now 7 days overdue. Please settle today: ${inv.stripeLink}`,
      };
    case 4:
    default:
      return {
        label: stageInfo.label,
        badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
        channel: stageInfo.channel,
        template: (inv) =>
          lang === 'ar'
            ? `إنذار نهائي: الفاتورة #${inv.id} بقيمة ($${inv.amount.toLocaleString()}) متأخرة منذ 14 يوماً. يرجى السداد فوراً عبر ${inv.stripeLink} لتجنب رسوم التأخير.`
            : `FINAL NOTICE: Invoice #${inv.id} ($${inv.amount.toLocaleString()}) is 14 days overdue. Complete payment immediately via ${inv.stripeLink} to avoid late fees.`,
      };
  }
}

// ============================================================================
// 5. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  const [lang, setLang] = useState(() => safeStorage.getItem(STORAGE_KEYS.LANG, 'en'));
  const isAr = lang === 'ar';
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [role, setRole] = useState(() => safeStorage.getItem(STORAGE_KEYS.ROLE, 'owner'));
  const [ownerTab, setOwnerTab] = useState('jobs');

  const [jobs, setJobs] = useState(() => safeStorage.getItem(STORAGE_KEYS.JOBS, INITIAL_JOBS));
  const [invoices, setInvoices] = useState(() =>
    safeStorage.getItem(STORAGE_KEYS.INVOICES, INITIAL_INVOICES)
  );

  // Sync state safely
  useEffect(() => {
    safeStorage.setItem(STORAGE_KEYS.LANG, lang);
  }, [lang]);

  useEffect(() => {
    safeStorage.setItem(STORAGE_KEYS.ROLE, role);
  }, [role]);

  useEffect(() => {
    safeStorage.setItem(STORAGE_KEYS.JOBS, jobs);
  }, [jobs]);

  useEffect(() => {
    safeStorage.setItem(STORAGE_KEYS.INVOICES, invoices);
  }, [invoices]);

  // UI & Modal States
  const [healthFilter, setHealthFilter] = useState('all');
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [isNewJobModalOpen, setIsNewJobModalOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [copiedInvId, setCopiedInvId] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(
    () => INITIAL_INVOICES[0].id
  );

  // New Job Form State
  const [newJobForm, setNewJobForm] = useState({
    title: '',
    trade: 'HVAC',
    clientName: '',
    clientPhone: '',
    quotedPrice: '',
    estMaterialBudget: '',
    estLaborHours: '',
  });

  // Crew Field App State
  const [crewActionTab, setCrewActionTab] = useState('receipt');
  const [fieldJobId, setFieldJobId] = useState(() => INITIAL_JOBS[0].id);
  const [receiptForm, setReceiptForm] = useState({
    merchant: '',
    merchantAr: '',
    category: 'Materials',
    amount: '',
    items: '',
    itemsAr: '',
    photoSimulated: false,
    imageUrl: null,
  });
  const [simIndex, setSimIndex] = useState(0);
  const [hoursForm, setHoursForm] = useState({
    crewId: CREW_MEMBERS[0].id,
    hours: '4',
  });

  // Toast Feedback
  const [toast, setToast] = useState(null);
  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3200);
  };

  // Ensure fieldJobId always points to a valid job
  useEffect(() => {
    if (jobs.length > 0 && !jobs.some((j) => j.id === fieldJobId)) {
      setFieldJobId(jobs[0].id);
    }
  }, [jobs, fieldJobId]);

  // Derived Owner KPIs
  const kpis = useMemo(() => {
    let totalQuoted = 0;
    let totalMaterials = 0;
    let totalLabor = 0;
    let totalNetProfit = 0;
    let marginSum = 0;

    jobs.forEach((job) => {
      const fin = calculateJobFinancials(job);
      totalQuoted += Number(job.quotedPrice) || 0;
      totalMaterials += fin.materialCost;
      totalLabor += fin.laborCost;
      totalNetProfit += fin.netProfit;
      marginSum += fin.marginPct;
    });

    const totalCosts = totalMaterials + totalLabor;
    const avgMargin = jobs.length > 0 ? marginSum / jobs.length : 0;
    const unpaidInvoices = invoices.filter((inv) => inv.status !== 'paid');
    const overdueTotal = unpaidInvoices.reduce(
      (sum, inv) => sum + (Number(inv.amount) || 0),
      0
    );

    return {
      totalQuoted,
      totalMaterials,
      totalLabor,
      totalCosts,
      totalNetProfit,
      avgMargin,
      overdueTotal,
      unpaidCount: unpaidInvoices.length,
    };
  }, [jobs, invoices]);

  const filteredJobs = useMemo(() => {
    if (healthFilter === 'all') return jobs;
    return jobs.filter((j) => calculateJobFinancials(j).health === healthFilter);
  }, [jobs, healthFilter]);

  const selectedJob = useMemo(
    () => jobs.find((j) => j.id === selectedJobId) || null,
    [jobs, selectedJobId]
  );

  const selectedInvoice = useMemo(
    () => invoices.find((i) => i.id === selectedInvoiceId) || invoices[0],
    [invoices, selectedInvoiceId]
  );

  // ==========================================================================
  // HANDLERS
  // ==========================================================================
  const handleCreateJob = (e) => {
    e.preventDefault();
    if (!newJobForm.title.trim() || !newJobForm.clientName.trim() || !newJobForm.quotedPrice) {
      return;
    }

    const created = {
      id: `job-${Date.now()}`,
      title: newJobForm.title.trim(),
      titleAr: newJobForm.title.trim(),
      trade: newJobForm.trade,
      clientName: newJobForm.clientName.trim(),
      clientNameAr: newJobForm.clientName.trim(),
      clientPhone: newJobForm.clientPhone.trim() || '(512) 555-0199',
      address: 'Service Site',
      addressAr: 'موقع الخدمة',
      quotedPrice: parseFloat(newJobForm.quotedPrice) || 0,
      estMaterialBudget: parseFloat(newJobForm.estMaterialBudget) || 0,
      estLaborHours: parseFloat(newJobForm.estLaborHours) || 0,
      status: 'active',
      receipts: [],
      timeLogs: [],
    };

    setJobs((prev) => [created, ...prev]);
    setFieldJobId(created.id);
    setNewJobForm({
      title: '',
      trade: 'HVAC',
      clientName: '',
      clientPhone: '',
      quotedPrice: '',
      estMaterialBudget: '',
      estLaborHours: '',
    });
    setIsNewJobModalOpen(false);
    showToast(t.toastJobCreated(created.title, created.quotedPrice.toLocaleString()));
  };

  const handleCompleteAndInvoice = (job) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === job.id ? { ...j, status: 'completed' } : j))
    );

    const newInvId = `INV-${Math.floor(1055 + Math.random() * 900)}`;
    const newInvoice = {
      id: newInvId,
      jobId: job.id,
      jobTitle: job.title,
      jobTitleAr: job.titleAr || job.title,
      clientName: job.clientName,
      clientNameAr: job.clientNameAr || job.clientName,
      clientPhone: job.clientPhone,
      amount: job.quotedPrice,
      dueDate: 'Dec 16, 2026',
      dueDateAr: '16 ديسمبر 2026',
      stage: 1,
      status: 'due_today',
      lastReminderSent: 'Just now (Auto-queued)',
      lastReminderSentAr: 'الآن (مجدول آلياً)',
      stripeLink: `https://pay.marginflow.io/${newInvId.toLowerCase()}`,
    };

    setInvoices((prev) => [newInvoice, ...prev]);
    setSelectedJobId(null);
    setOwnerTab('invoices');
    setSelectedInvoiceId(newInvId);
    showToast(t.toastInvoiceCreated(newInvId));
  };

  const handleSendNudgeNow = (invId) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== invId) return inv;
        const nextStage = inv.stage < 4 ? inv.stage + 1 : 4;
        return {
          ...inv,
          stage: nextStage,
          lastReminderSent: 'Just now (Nudge Sent)',
          lastReminderSentAr: 'الآن (تم الإرسال)',
        };
      })
    );
    showToast(t.toastNudgeSent(invId));
  };

  const handleMarkInvoicePaid = (invId) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invId
          ? {
              ...inv,
              status: 'paid',
              lastReminderSent: 'Halted • Paid',
              lastReminderSentAr: 'متوقف • مدفوعة',
            }
          : inv
      )
    );
    showToast(t.toastInvoicePaid(invId));
  };

  const handleCopyReminderText = (inv, text) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
    } catch {
      // Safe fallback in restricted iframe
    }
    setCopiedInvId(inv.id);
    setTimeout(() => setCopiedInvId(null), 2200);
  };

  const handleResetDemoData = () => {
    safeStorage.removeItem(STORAGE_KEYS.JOBS);
    safeStorage.removeItem(STORAGE_KEYS.INVOICES);
    setJobs(INITIAL_JOBS);
    setInvoices(INITIAL_INVOICES);
    setFieldJobId(INITIAL_JOBS[0].id);
    setSelectedInvoiceId(INITIAL_INVOICES[0].id);
    setSelectedJobId(null);
    setConfirmResetOpen(false);
    showToast(t.toastResetDone);
  };

  const handleRealReceiptUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setReceiptForm((prev) => ({
            ...prev,
            imageUrl: reader.result,
            photoSimulated: false,
          }));
          showToast(t.toastPhotoAttached);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      // Ignore file read errors
    }
    e.target.value = '';
  };

  const handleSimulateReceiptScan = () => {
    const sample = SIMULATED_RECEIPTS[simIndex % SIMULATED_RECEIPTS.length];
    setSimIndex((prev) => prev + 1);
    setReceiptForm((prev) => ({
      ...prev,
      merchant: isAr ? sample.merchantAr : sample.merchant,
      merchantAr: sample.merchantAr,
      category: sample.category || 'Materials',
      amount: sample.amount.toFixed(2),
      items: isAr ? sample.itemsAr : sample.items,
      itemsAr: sample.itemsAr,
      photoSimulated: true,
    }));
    showToast(t.toastAiExtracted);
  };

  const handleSaveFieldReceipt = (e) => {
    e.preventDefault();
    const parsedAmount = parseFloat(receiptForm.amount);
    if (!fieldJobId || !receiptForm.merchant.trim() || isNaN(parsedAmount) || parsedAmount <= 0) {
      return;
    }

    const targetJob = jobs.find((j) => j.id === fieldJobId);
    const jobDisplayTitle = isAr
      ? targetJob?.titleAr || targetJob?.title
      : targetJob?.title;

    const newReceipt = {
      id: `r-${Date.now()}`,
      merchant: receiptForm.merchant.trim(),
      merchantAr: receiptForm.merchantAr || receiptForm.merchant.trim(),
      category: receiptForm.category || 'Materials',
      amount: parsedAmount,
      items: receiptForm.items.trim() || (isAr ? 'مشتريات مواد' : 'Material Purchase'),
      itemsAr: receiptForm.itemsAr || receiptForm.items.trim() || 'مشتريات مواد',
      date: 'Dec 16',
      dateAr: '16 ديسمبر',
      imageUrl: receiptForm.imageUrl || null,
    };

    setJobs((prev) =>
      prev.map((j) =>
        j.id === fieldJobId ? { ...j, receipts: [newReceipt, ...j.receipts] } : j
      )
    );

    setReceiptForm({
      merchant: '',
      merchantAr: '',
      category: 'Materials',
      amount: '',
      items: '',
      itemsAr: '',
      photoSimulated: false,
      imageUrl: null,
    });
    showToast(t.toastReceiptSaved(parsedAmount.toFixed(2), jobDisplayTitle));
  };

  const handleSaveFieldHours = (e) => {
    e.preventDefault();
    const parsedHours = parseFloat(hoursForm.hours);
    if (!fieldJobId || isNaN(parsedHours) || parsedHours <= 0) return;

    const member = CREW_MEMBERS.find((c) => c.id === hoursForm.crewId) || CREW_MEMBERS[0];
    const targetJob = jobs.find((j) => j.id === fieldJobId);
    const jobDisplayTitle = isAr
      ? targetJob?.titleAr || targetJob?.title
      : targetJob?.title;

    const newLog = {
      id: `t-${Date.now()}`,
      crewId: member.id,
      crewName: member.name,
      crewNameAr: member.nameAr,
      rate: member.rate,
      hours: parsedHours,
      date: 'Dec 16',
      dateAr: '16 ديسمبر',
    };

    setJobs((prev) =>
      prev.map((j) =>
        j.id === fieldJobId ? { ...j, timeLogs: [newLog, ...j.timeLogs] } : j
      )
    );

    showToast(
      t.toastHoursSaved(parsedHours, (parsedHours * member.rate).toFixed(0), jobDisplayTitle)
    );
  };

  // ==========================================================================
  // RENDER
  // ==========================================================================
  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      lang={lang}
      className="min-h-screen bg-slate-50 text-slate-900 antialiased pb-16 font-sans"
    >
      {/* TOAST NOTIFICATION */}
      {toast && (
        <div
          className={`fixed bottom-5 ${
            isAr ? 'left-4 right-4 sm:right-auto' : 'right-4 left-4 sm:left-auto'
          } z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-3`}
        >
          <div className="bg-emerald-500/20 text-emerald-400 p-1.5 rounded-lg shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium leading-snug">{toast}</p>
        </div>
      )}

      {/* =====================================================================
          1. TOP NAVIGATION BAR
      ====================================================================== */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-xs shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight text-slate-900">
                  {t.brandName}
                </span>
                <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
                  {t.companyName}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                {t.tagline}
              </p>
            </div>
          </div>

          {/* Controls: + New Job | Reset Demo | EN | عربي | Role Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* + New Job Button */}
            <button
              type="button"
              onClick={() => setIsNewJobModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{t.btnNewJob}</span>
            </button>

            {/* Reset Demo Button */}
            {!confirmResetOpen ? (
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 transition-colors cursor-pointer"
                title={t.btnResetDemo}
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden md:inline">{t.btnResetDemo}</span>
              </button>
            ) : (
              <div className="flex items-center gap-1 bg-rose-50 border border-rose-200 px-2 py-1 rounded-xl text-xs">
                <span className="text-rose-800 font-semibold hidden sm:inline">
                  {t.resetConfirm}
                </span>
                <button
                  type="button"
                  onClick={handleResetDemoData}
                  className="px-2 py-0.5 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700"
                >
                  {t.resetYes}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(false)}
                  className="p-0.5 text-rose-600 hover:text-rose-900"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Language Toggle: EN | عربي */}
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'ar' : 'en'))}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs sm:text-sm font-bold text-slate-800 transition-colors cursor-pointer"
            >
              <Languages className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className={!isAr ? 'text-emerald-700 font-extrabold' : 'text-slate-500'}>
                EN
              </span>
              <span className="text-slate-300">|</span>
              <span className={isAr ? 'text-emerald-700 font-extrabold' : 'text-slate-500'}>
                عربي
              </span>
            </button>

            {/* Role Switcher */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setRole('owner')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  role === 'owner'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{t.ownerRole}</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('crew')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  role === 'crew'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <HardHat className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{t.crewRole}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* =====================================================================
          2. OWNER / ADMIN VIEW
      ====================================================================== */}
      {role === 'owner' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
          {/* 4 Live KPI Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* KPI 1: Total Quoted Revenue */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
                <span>{t.kpiQuoted}</span>
                <div className="p-2 bg-slate-100 rounded-lg text-slate-700">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900" dir="ltr">
                  ${kpis.totalQuoted.toLocaleString()}
                </div>
                <div className="text-xs font-medium text-slate-500 mt-1">
                  {t.kpiQuotedSub(jobs.length)}
                </div>
              </div>
            </div>

            {/* KPI 2: Total Costs (Materials + Labor) */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
                <span>{t.kpiTotalCosts}</span>
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                  <Receipt className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900" dir="ltr">
                  ${Math.round(kpis.totalCosts).toLocaleString()}
                </div>
                <div className="text-xs font-medium text-slate-500 mt-1">
                  {t.kpiTotalCostsSub(
                    Math.round(kpis.totalMaterials).toLocaleString(),
                    Math.round(kpis.totalLabor).toLocaleString()
                  )}
                </div>
              </div>
            </div>

            {/* KPI 3: Net Profit */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
                <span>{t.kpiNetProfit}</span>
                <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <div
                  dir="ltr"
                  className={`text-2xl sm:text-3xl font-extrabold ${
                    kpis.totalNetProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  ${Math.round(kpis.totalNetProfit).toLocaleString()}
                </div>
                <div className="text-xs font-semibold text-slate-500 mt-1">
                  {t.kpiMarginLabel(kpis.avgMargin.toFixed(1))}
                </div>
              </div>
            </div>

            {/* KPI 4: Overdue Unpaid Invoices */}
            <div
              onClick={() => setOwnerTab('invoices')}
              className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs cursor-pointer hover:border-amber-400 transition-colors"
            >
              <div className="flex items-center justify-between text-amber-800 text-xs font-bold uppercase tracking-wider">
                <span>{t.kpiOverdue}</span>
                <div className="p-2 bg-amber-100 rounded-lg text-amber-700">
                  <AlertCircle className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-end justify-between">
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-slate-900" dir="ltr">
                    ${kpis.overdueTotal.toLocaleString()}
                  </div>
                  <div className="text-xs font-semibold text-amber-700 mt-1">
                    {t.kpiOverdueSub(kpis.unpaidCount)}
                  </div>
                </div>
                <span className="text-xs font-bold text-amber-700 flex items-center gap-0.5">
                  {t.kpiChase}{' '}
                  <ArrowUpRight className={`w-3.5 h-3.5 ${isAr ? '-scale-x-100' : ''}`} />
                </span>
              </div>
            </div>
          </section>

          {/* Owner View Sub-Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4">
            <button
              type="button"
              onClick={() => setOwnerTab('jobs')}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                ownerTab === 'jobs'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Wrench className="w-4 h-4" />
              <span>{t.tabJobTracker}</span>
              <span className="px-2 py-0.5 text-xs rounded-full bg-slate-700/30">
                {jobs.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setOwnerTab('invoices')}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                ownerTab === 'invoices'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Send className={`w-4 h-4 ${isAr ? '-scale-x-100' : ''}`} />
              <span>{t.tabInvoiceChaser}</span>
              {kpis.unpaidCount > 0 && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-amber-500 text-white font-bold">
                  {kpis.unpaidCount}
                </span>
              )}
            </button>
          </div>

          {/* =================================================================
              OWNER TAB A: LIVE JOB MARGIN TRACKER
          ================================================================== */}
          {ownerTab === 'jobs' && (
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500 flex items-center gap-1 me-1">
                  <Filter className="w-3.5 h-3.5" /> {t.filterLabel}
                </span>
                {[
                  { id: 'all', label: t.filterAll },
                  { id: 'healthy', label: t.filterHealthy, dot: 'bg-emerald-500' },
                  { id: 'warning', label: t.filterWarning, dot: 'bg-amber-500' },
                  { id: 'danger', label: t.filterDanger, dot: 'bg-rose-500' },
                ].map((f) => (
                  <button
                    type="button"
                    key={f.id}
                    onClick={() => setHealthFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                      healthFilter === f.id
                        ? 'bg-slate-800 text-white border-slate-800'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {f.dot && <span className={`w-2 h-2 rounded-full ${f.dot}`} />}
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Job Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredJobs.map((job) => {
                  const fin = calculateJobFinancials(job);
                  const costRatio = Math.min(
                    100,
                    job.quotedPrice > 0 ? (fin.totalCost / job.quotedPrice) * 100 : 0
                  );

                  const badgeStyles = {
                    healthy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    warning: 'bg-amber-50 text-amber-700 border-amber-200',
                    danger: 'bg-rose-50 text-rose-700 border-rose-200',
                  }[fin.health];

                  const barColor = {
                    healthy: 'bg-emerald-500',
                    warning: 'bg-amber-500',
                    danger: 'bg-rose-500',
                  }[fin.health];

                  const jobTitle = isAr ? job.titleAr || job.title : job.title;
                  const jobClient = isAr ? job.clientNameAr || job.clientName : job.clientName;
                  const jobAddress = isAr ? job.addressAr || job.address : job.address;
                  const tradeLabel = t.trades[job.trade] || job.trade;

                  return (
                    <div
                      key={job.id}
                      onClick={() => setSelectedJobId(job.id)}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md hover:border-slate-300 transition-all cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                                {tradeLabel}
                              </span>
                              {job.status === 'completed' && (
                                <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                                  {t.badgeInvoiced}
                                </span>
                              )}
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mt-1.5">
                              {jobTitle}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {jobClient} • {jobAddress}
                            </p>
                          </div>

                          {/* Color-Coded Margin Health Badge */}
                          <div
                            className={`px-3 py-1.5 rounded-xl border text-end shrink-0 ${badgeStyles}`}
                          >
                            <div className="text-sm font-extrabold" dir="ltr">
                              {fin.marginPct.toFixed(1)}%
                            </div>
                            <div className="text-[10px] font-bold uppercase tracking-wide">
                              {fin.health === 'healthy'
                                ? t.healthHealthy
                                : fin.health === 'warning'
                                ? t.healthWarning
                                : t.healthDanger}
                            </div>
                          </div>
                        </div>

                        {/* Itemized Breakdown Row */}
                        <div className="grid grid-cols-4 gap-2 mt-5 pt-4 border-t border-slate-100 text-xs">
                          <div>
                            <span className="text-slate-400 block">{t.colQuoted}</span>
                            <span className="font-bold text-slate-900 text-sm" dir="ltr">
                              ${job.quotedPrice.toLocaleString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">{t.colMaterials}</span>
                            <span className="font-semibold text-slate-700 text-sm" dir="ltr">
                              ${Math.round(fin.materialCost).toLocaleString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">
                              {t.colLabor(fin.totalLoggedHours)}
                            </span>
                            <span className="font-semibold text-slate-700 text-sm" dir="ltr">
                              ${Math.round(fin.laborCost).toLocaleString()}
                            </span>
                          </div>
                          <div className="text-end">
                            <span className="text-slate-400 block">{t.colNetProfit}</span>
                            <span
                              dir="ltr"
                              className={`font-extrabold text-sm ${
                                fin.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                              }`}
                            >
                              ${Math.round(fin.netProfit).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-4">
                        <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                          <span>
                            {t.costBurn(
                              Math.round(fin.totalCost).toLocaleString(),
                              job.quotedPrice.toLocaleString()
                            )}
                          </span>
                          <span className="font-bold text-slate-700 flex items-center gap-0.5">
                            {t.details}{' '}
                            <ChevronRight
                              className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`}
                            />
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                            style={{ width: `${costRatio}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =================================================================
              OWNER TAB B: AUTOMATED UNPAID INVOICE CHASER
          ================================================================== */}
          {ownerTab === 'invoices' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Invoice List */}
              <div className="lg:col-span-7 space-y-3">
                <div className="bg-slate-900 text-white p-4 rounded-2xl flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-sm flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 text-emerald-400" />
                      {t.chaserEngineTitle}
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">{t.chaserEngineSub}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                    {t.chaserBadge}
                  </span>
                </div>

                {invoices.map((inv) => {
                  const stageMeta = getStageMeta(inv.stage, lang);
                  const isSelected = selectedInvoice?.id === inv.id;
                  const invJobTitle = isAr ? inv.jobTitleAr || inv.jobTitle : inv.jobTitle;
                  const invClientName = isAr
                    ? inv.clientNameAr || inv.clientName
                    : inv.clientName;
                  const invDueDate = isAr ? inv.dueDateAr || inv.dueDate : inv.dueDate;
                  const invLastReminder = isAr
                    ? inv.lastReminderSentAr || inv.lastReminderSent
                    : inv.lastReminderSent;

                  return (
                    <div
                      key={inv.id}
                      onClick={() => setSelectedInvoiceId(inv.id)}
                      className={`bg-white p-4 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-slate-900 ring-1 ring-slate-900 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-slate-900" dir="ltr">
                              {inv.id}
                            </span>
                            {inv.status === 'paid' ? (
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                                <Check className="w-3 h-3" /> {t.paidHalted}
                              </span>
                            ) : (
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${stageMeta.badgeClass}`}
                              >
                                {stageMeta.label}
                              </span>
                            )}
                          </div>
                          <h4 className="font-bold text-slate-800 mt-1">{invJobTitle}</h4>
                          <p className="text-xs text-slate-500">
                            {invClientName} • <span dir="ltr">{inv.clientPhone}</span> •{' '}
                            {t.duePrefix} {invDueDate}
                          </p>
                        </div>

                        <div className="text-end shrink-0">
                          <div className="text-lg font-extrabold text-slate-900" dir="ltr">
                            ${inv.amount.toLocaleString()}
                          </div>
                          <span className="text-[11px] text-slate-400 block mt-0.5">
                            {invLastReminder}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Column: Escalation Ladder & Reminder Preview */}
              {selectedInvoice && (
                <div className="lg:col-span-5">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
                    <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          {t.chaserInspector}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                          <span dir="ltr">{selectedInvoice.id}</span> —{' '}
                          {isAr
                            ? selectedInvoice.clientNameAr || selectedInvoice.clientName
                            : selectedInvoice.clientName}
                        </h3>
                      </div>
                      <span className="text-lg font-extrabold text-slate-900" dir="ltr">
                        ${selectedInvoice.amount.toLocaleString()}
                      </span>
                    </div>

                    {/* 4-Stage Escalation Ladder */}
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-slate-500 block">
                        {t.escalationLadder}
                      </span>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[
                          { step: 1, title: t.step0Title, sub: t.step0Sub },
                          { step: 2, title: t.step3Title, sub: t.step3Sub },
                          { step: 3, title: t.step7Title, sub: t.step7Sub },
                          { step: 4, title: t.step14Title, sub: t.step14Sub },
                        ].map((s) => {
                          const active =
                            selectedInvoice.status !== 'paid' &&
                            selectedInvoice.stage >= s.step;
                          return (
                            <div
                              key={s.step}
                              className={`p-2 rounded-xl border text-center ${
                                selectedInvoice.status === 'paid'
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                  : active
                                  ? 'bg-slate-900 border-slate-900 text-white'
                                  : 'bg-slate-50 border-slate-200 text-slate-400'
                              }`}
                            >
                              <div className="text-xs font-bold">{s.title}</div>
                              <div className="text-[10px] opacity-80">{s.sub}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* SMS & WhatsApp Reminder Preview */}
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700 flex items-center gap-1.5">
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                          {t.autoMsgPreview}
                        </span>
                        <span className="text-slate-500">
                          {getStageMeta(selectedInvoice.stage, lang).channel}
                        </span>
                      </div>
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed">
                        {getStageMeta(selectedInvoice.stage, lang).template(selectedInvoice)}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-500">
                        <span>{t.stripeEmbedded}</span>
                        <span className="font-mono text-emerald-700" dir="ltr">
                          {selectedInvoice.stripeLink}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons: Copy Reminder, Send Nudge, Mark Paid */}
                    {selectedInvoice.status !== 'paid' ? (
                      <div className="space-y-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyReminderText(
                              selectedInvoice,
                              getStageMeta(selectedInvoice.stage, lang).template(selectedInvoice)
                            )
                          }
                          className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          {copiedInvId === selectedInvoice.id ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-600" />
                              <span className="text-emerald-700">{t.btnCopied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 text-slate-500" />
                              <span>{t.btnCopyReminder}</span>
                            </>
                          )}
                        </button>

                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleSendNudgeNow(selectedInvoice.id)}
                            className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Send className={`w-4 h-4 ${isAr ? '-scale-x-100' : ''}`} />
                            <span>{t.btnSendNudge}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMarkInvoicePaid(selectedInvoice.id)}
                            className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{t.btnMarkPaid}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{t.invoicePaidBanner}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {/* =====================================================================
          3. CREW LEAD (FIELD MOBILE) VIEW
      ====================================================================== */}
      {role === 'crew' && (
        <main className="max-w-lg mx-auto px-4 pt-6 pb-20 space-y-5">
          {/* Field Header */}
          <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold">
                <HardHat className="w-3.5 h-3.5" /> {t.fieldCrewMode}
              </span>
              <span className="text-xs text-slate-400">{t.marginsHidden}</span>
            </div>
            <h1 className="text-xl font-bold mt-2">{t.fieldLoggerTitle}</h1>
            <p className="text-xs text-slate-300 mt-1">{t.fieldLoggerSub}</p>
          </div>

          {/* Step 1: Select Active Job Site */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              {t.step1SelectJob}
            </label>
            <select
              value={fieldJobId}
              onChange={(e) => setFieldJobId(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-slate-300 bg-slate-50 font-bold text-slate-900 text-base focus:outline-none focus:border-emerald-600"
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {isAr ? job.titleAr || job.title : job.title} (
                  {isAr ? job.clientNameAr || job.clientName : job.clientName})
                </option>
              ))}
            </select>
          </div>

          {/* Large Touch-Target Mode Switcher */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setCrewActionTab('receipt')}
              className={`p-4 rounded-2xl border-2 font-bold text-sm flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                crewActionTab === 'receipt'
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-900 shadow-xs'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Camera className="w-6 h-6 text-emerald-600" />
              <span>{t.btnSnapReceipt}</span>
            </button>

            <button
              type="button"
              onClick={() => setCrewActionTab('hours')}
              className={`p-4 rounded-2xl border-2 font-bold text-sm flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                crewActionTab === 'hours'
                  ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Clock className="w-6 h-6 text-amber-400" />
              <span>{t.btnLogHours}</span>
            </button>
          </div>

          {/* FORM A: 15-SECOND RECEIPT SNAPPER */}
          {crewActionTab === 'receipt' && (
            <form
              onSubmit={handleSaveFieldReceipt}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-base text-slate-900">
                  {t.receiptEntryTitle}
                </h2>
                <button
                  type="button"
                  onClick={handleSimulateReceiptScan}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.btnSimulateScan}</span>
                </button>
              </div>

              {/* Photo Upload Zone */}
              {receiptForm.imageUrl ? (
                <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-400 bg-slate-900">
                  <img
                    src={receiptForm.imageUrl}
                    alt="Receipt"
                    className="w-full h-40 object-cover"
                  />
                  <div className="p-3 bg-slate-900 text-white flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      {t.photoUploaded}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setReceiptForm((prev) => ({ ...prev, imageUrl: null }))
                      }
                      className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold"
                    >
                      {t.removePhoto}
                    </button>
                  </div>
                </div>
              ) : (
                <label
                  className={`block border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-colors ${
                    receiptForm.photoSimulated
                      ? 'border-emerald-400 bg-emerald-50/70'
                      : 'border-slate-300 bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleRealReceiptUpload}
                    className="hidden"
                  />
                  <div className="w-12 h-12 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center mx-auto text-emerald-600">
                    <Camera className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-800 mt-2.5">
                    {receiptForm.photoSimulated ? t.photoScanned : t.tapToSnap}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{t.aiReadsSub}</p>
                </label>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t.labelMerchant}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t.placeholderMerchant}
                    value={receiptForm.merchant}
                    onChange={(e) =>
                      setReceiptForm({
                        ...receiptForm,
                        merchant: e.target.value,
                        merchantAr: e.target.value,
                      })
                    }
                    className="w-full p-3.5 rounded-xl border border-slate-300 text-base font-medium focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      {t.labelTotalAmount}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      dir="ltr"
                      placeholder="0.00"
                      value={receiptForm.amount}
                      onChange={(e) =>
                        setReceiptForm({ ...receiptForm, amount: e.target.value })
                      }
                      className="w-full p-3.5 rounded-xl border border-slate-300 text-lg font-bold focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      {t.labelCategory}
                    </label>
                    <select
                      value={receiptForm.category}
                      onChange={(e) =>
                        setReceiptForm({ ...receiptForm, category: e.target.value })
                      }
                      className="w-full p-3.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:border-emerald-600"
                    >
                      {Object.entries(t.categories).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t.labelMaterialsPurchased}
                  </label>
                  <input
                    type="text"
                    placeholder={t.placeholderMaterials}
                    value={receiptForm.items}
                    onChange={(e) =>
                      setReceiptForm({
                        ...receiptForm,
                        items: e.target.value,
                        itemsAr: e.target.value,
                      })
                    }
                    className="w-full p-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>{t.btnSaveReceipt}</span>
              </button>
            </form>
          )}

          {/* FORM B: QUICK CREW HOURS LOGGER */}
          {crewActionTab === 'hours' && (
            <form
              onSubmit={handleSaveFieldHours}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4"
            >
              <h2 className="font-bold text-base text-slate-900">
                {t.logFieldHoursTitle}
              </h2>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  {t.labelCrewMember}
                </label>
                <select
                  value={hoursForm.crewId}
                  onChange={(e) =>
                    setHoursForm({ ...hoursForm, crewId: e.target.value })
                  }
                  className="w-full p-3.5 rounded-xl border border-slate-300 bg-white text-base font-semibold focus:outline-none focus:border-slate-900"
                >
                  {CREW_MEMBERS.map((member) => (
                    <option key={member.id} value={member.id}>
                      {isAr ? member.nameAr : member.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  {t.labelHoursWorked}
                </label>
                <div className="grid grid-cols-4 gap-2 mb-2.5">
                  {['2', '4', '6', '8'].map((preset) => (
                    <button
                      type="button"
                      key={preset}
                      onClick={() => setHoursForm({ ...hoursForm, hours: preset })}
                      className={`py-3 rounded-xl font-bold text-sm border transition-all cursor-pointer ${
                        hoursForm.hours === preset
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {preset} {t.hrsUnit}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  required
                  dir="ltr"
                  value={hoursForm.hours}
                  onChange={(e) =>
                    setHoursForm({ ...hoursForm, hours: e.target.value })
                  }
                  className="w-full p-3.5 rounded-xl border border-slate-300 text-lg font-bold focus:outline-none focus:border-slate-900"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Clock className="w-5 h-5" />
                <span>{t.btnLogHoursSubmit}</span>
              </button>
            </form>
          )}

          {/* Recent Activity Feed */}
          {(() => {
            const activeFieldJob = jobs.find((j) => j.id === fieldJobId);
            if (!activeFieldJob) return null;
            const activeJobTitle = isAr
              ? activeFieldJob.titleAr || activeFieldJob.title
              : activeFieldJob.title;

            return (
              <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t.recentLogsOn(activeJobTitle)}
                </h3>
                <div className="space-y-2 text-xs">
                  {(activeFieldJob.receipts || []).slice(0, 2).map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50"
                    >
                      <div className="flex items-center gap-2">
                        <Receipt className="w-4 h-4 text-emerald-600 shrink-0" />
                        <div>
                          <span className="font-bold text-slate-800 block">
                            {isAr ? r.merchantAr || r.merchant : r.merchant}
                          </span>
                          <span className="text-slate-500">
                            {isAr ? r.itemsAr || r.items : r.items}
                          </span>
                        </div>
                      </div>
                      <span className="font-bold text-slate-900" dir="ltr">
                        ${Number(r.amount).toFixed(2)}
                      </span>
                    </div>
                  ))}
                  {(activeFieldJob.timeLogs || []).slice(0, 2).map((log) => {
                    const crewDisplay = isAr
                      ? (log.crewNameAr || log.crewName).split(' (')[0]
                      : log.crewName.split(' (')[0];
                    return (
                      <div
                        key={log.id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50"
                      >
                        <div className="flex items-center gap-2">
                          <UserCheck className="w-4 h-4 text-blue-600 shrink-0" />
                          <span className="font-semibold text-slate-800">
                            {crewDisplay}
                          </span>
                        </div>
                        <span className="font-bold text-slate-900">
                          {log.hours} {t.hrsUnit}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </main>
      )}

      {/* =====================================================================
          MODAL 1: CREATE NEW JOB QUOTE
      ====================================================================== */}
      {isNewJobModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">{t.modalNewJobTitle}</h2>
              <button
                type="button"
                onClick={() => setIsNewJobModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t.labelJobTitle}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t.placeholderJobTitle}
                    value={newJobForm.title}
                    onChange={(e) =>
                      setNewJobForm({ ...newJobForm, title: e.target.value })
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t.labelTrade}
                  </label>
                  <select
                    value={newJobForm.trade}
                    onChange={(e) =>
                      setNewJobForm({ ...newJobForm, trade: e.target.value })
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {Object.entries(t.trades).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t.labelClientName}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t.placeholderClientName}
                    value={newJobForm.clientName}
                    onChange={(e) =>
                      setNewJobForm({ ...newJobForm, clientName: e.target.value })
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t.labelClientPhone}
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    placeholder="(512) 555-0144"
                    value={newJobForm.clientPhone}
                    onChange={(e) =>
                      setNewJobForm({ ...newJobForm, clientPhone: e.target.value })
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t.labelQuotedPrice}
                  </label>
                  <input
                    type="number"
                    required
                    dir="ltr"
                    placeholder="3200"
                    value={newJobForm.quotedPrice}
                    onChange={(e) =>
                      setNewJobForm({ ...newJobForm, quotedPrice: e.target.value })
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t.labelEstMaterials}
                  </label>
                  <input
                    type="number"
                    dir="ltr"
                    placeholder="950"
                    value={newJobForm.estMaterialBudget}
                    onChange={(e) =>
                      setNewJobForm({
                        ...newJobForm,
                        estMaterialBudget: e.target.value,
                      })
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t.labelEstHours}
                  </label>
                  <input
                    type="number"
                    dir="ltr"
                    placeholder="12"
                    value={newJobForm.estLaborHours}
                    onChange={(e) =>
                      setNewJobForm({ ...newJobForm, estLaborHours: e.target.value })
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setIsNewJobModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50"
                >
                  {t.btnCancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-xs"
                >
                  {t.btnSaveDispatch}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: JOB DETAIL MODAL
      ====================================================================== */}
      {selectedJob && (() => {
        const fin = calculateJobFinancials(selectedJob);
        const modalJobTitle = isAr
          ? selectedJob.titleAr || selectedJob.title
          : selectedJob.title;
        const modalClientName = isAr
          ? selectedJob.clientNameAr || selectedJob.clientName
          : selectedJob.clientName;
        const modalAddress = isAr
          ? selectedJob.addressAr || selectedJob.address
          : selectedJob.address;
        const modalTrade = t.trades[selectedJob.trade] || selectedJob.trade;

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-5">
              {/* Header */}
              <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded">
                    {modalTrade}
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 mt-1">
                    {modalJobTitle}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t.clientPrefix} {modalClientName} •{' '}
                    <span dir="ltr">{selectedJob.clientPhone}</span> • {modalAddress}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedJobId(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Financial Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-xs text-slate-500 block">{t.colQuoted}</span>
                  <span className="text-base font-bold text-slate-900" dir="ltr">
                    ${selectedJob.quotedPrice.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">
                    {t.modalMaterialsEst(selectedJob.estMaterialBudget)}
                  </span>
                  <span className="text-base font-bold text-slate-800" dir="ltr">
                    ${fin.materialCost.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">
                    {t.modalLaborEst(fin.totalLoggedHours, selectedJob.estLaborHours)}
                  </span>
                  <span className="text-base font-bold text-slate-800" dir="ltr">
                    ${fin.laborCost.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">{t.modalNetMargin}</span>
                  <span
                    dir="ltr"
                    className={`text-base font-extrabold ${
                      fin.marginPct >= 30
                        ? 'text-emerald-600'
                        : fin.marginPct >= 15
                        ? 'text-amber-600'
                        : 'text-rose-600'
                    }`}
                  >
                    ${Math.round(fin.netProfit).toLocaleString()} ({fin.marginPct.toFixed(1)}%)
                  </span>
                </div>
              </div>

              {/* Supplier Receipts */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  {t.itemizedReceipts((selectedJob.receipts || []).length)}
                </h3>
                {(selectedJob.receipts || []).length === 0 ? (
                  <p className="text-xs text-slate-400 italic">{t.noReceipts}</p>
                ) : (
                  <div className="space-y-2">
                    {selectedJob.receipts.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/70 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          {r.imageUrl && (
                            <button
                              type="button"
                              onClick={() => setLightboxImage(r.imageUrl)}
                              className="w-10 h-10 rounded-lg overflow-hidden border border-slate-300 shrink-0 relative"
                            >
                              <img
                                src={r.imageUrl}
                                alt={r.merchant}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-bold text-slate-900">
                                {isAr ? r.merchantAr || r.merchant : r.merchant}
                              </span>
                              <span className="text-slate-400">
                                • {isAr ? r.dateAr || r.date : r.date}
                              </span>
                            </div>
                            <p className="text-slate-600 mt-0.5">
                              {isAr ? r.itemsAr || r.items : r.items}
                            </p>
                          </div>
                        </div>
                        <span className="font-bold text-slate-900 text-sm shrink-0" dir="ltr">
                          ${Number(r.amount).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Crew Logged Hours */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  {t.loggedCrewTime(fin.totalLoggedHours)}
                </h3>
                {(selectedJob.timeLogs || []).length === 0 ? (
                  <p className="text-xs text-slate-400 italic">{t.noHours}</p>
                ) : (
                  <div className="space-y-2">
                    {selectedJob.timeLogs.map((log) => (
                      <div
                        key={log.id}
                        className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/70 text-xs"
                      >
                        <div>
                          <span className="font-bold text-slate-900">
                            {isAr ? log.crewNameAr || log.crewName : log.crewName}
                          </span>
                          <span className="text-slate-400 ms-2">
                            {isAr ? log.dateAr || log.date : log.date} •{' '}
                            {t.burdenRate(log.rate)}
                          </span>
                        </div>
                        <span className="font-bold text-slate-900">
                          {log.hours} {t.hrsUnit} (
                          <span dir="ltr">${(log.hours * log.rate).toFixed(0)}</span>)
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer Action */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedJobId(null)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50"
                >
                  {t.btnClose}
                </button>

                {selectedJob.status === 'active' ? (
                  <button
                    type="button"
                    onClick={() => handleCompleteAndInvoice(selectedJob)}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className={`w-4 h-4 ${isAr ? '-scale-x-100' : ''}`} />
                    <span>
                      {t.btnCompleteInvoice(selectedJob.quotedPrice.toLocaleString())}
                    </span>
                  </button>
                ) : (
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-2 rounded-xl">
                    {t.jobCompletedBadge}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* =====================================================================
          MODAL 3: RECEIPT PHOTO LIGHTBOX
      ====================================================================== */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-lg w-full bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute top-3 end-3 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxImage}
              alt="Receipt Full Preview"
              className="w-full max-h-[80vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
