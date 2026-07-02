const APP_VERSION = "1.0.0";

const SETTINGS = {
  referenceDollar: 170000,
  currentDollar: 170000,
  minProjectFee: 20000000,
  roundTo: 1000000,
  currencyLabel: "تومان",
  payments: {
    advance: 0.5,
    mid: 0.3,
    final: 0.2,
  },
};

const TARIFFS = [
  { code: "ID-001", category: "نشانه و هویت بصری", service: "نشانه همراه با قوانین اجرایی", unit: "پروژه", baseMillion: 120, note: "" },
  { code: "ID-002", category: "نشانه و هویت بصری", service: "نشان‌نوشته به زبان دیگر بر پایه نشانه معیار", unit: "پروژه", baseMillion: 72, note: "۶۰٪ قیمت معیار نشانه" },
  { code: "ID-003", category: "نشانه و هویت بصری", service: "هویت بصری پایه", unit: "پروژه", baseMillion: 100, note: "طراحی نشانه، اوراق اداری و آثار دیگر جداگانه محاسبه می‌شود" },
  { code: "ID-004", category: "نشانه و هویت بصری", service: "طراحی شخصیت و مسکات", unit: "پروژه", baseMillion: 110, note: "یک حالت اصلی + حداقل دو حالت فیگوراتیو" },
  { code: "ID-005", category: "نشانه و هویت بصری", service: "علائم تصویری / آیکن تا ۵ مورد", unit: "پکیج", baseMillion: 45, note: "" },
  { code: "ID-006", category: "نشانه و هویت بصری", service: "علائم راهنمای محیطی تا ۵ مورد", unit: "پکیج", baseMillion: 45, note: "" },
  { code: "ID-007", category: "نشانه و هویت بصری", service: "علامت اضافه", unit: "مورد", baseMillion: 4.5, note: "۱۰٪ قیمت معیار" },

  { code: "ST-001", category: "اوراق اداری و اقلام سازمانی", service: "اوراق اداری تا ۵ مورد", unit: "پکیج", baseMillion: 30, note: "سربرگ، پاکت، کارت ویزیت، برگ یادداشت و..." },
  { code: "ST-002", category: "اوراق اداری و اقلام سازمانی", service: "اقلام سازمانی تا ۵ مورد", unit: "پکیج", baseMillion: 30, note: "مهر، موس‌پد، جاکلیدی و..." },
  { code: "ST-003", category: "اوراق اداری و اقلام سازمانی", service: "گواهینامه", unit: "مورد", baseMillion: 15, note: "" },
  { code: "ST-004", category: "اوراق اداری و اقلام سازمانی", service: "گواهینامه امنیتی و اسناد رسمی", unit: "مورد", baseMillion: 45, note: "" },
  { code: "ST-005", category: "اوراق اداری و اقلام سازمانی", service: "کارت بانکی", unit: "مورد", baseMillion: 75, note: "" },
  { code: "ST-006", category: "اوراق اداری و اقلام سازمانی", service: "کارت احراز هویت", unit: "مورد", baseMillion: 40, note: "" },
  { code: "ST-007", category: "اوراق اداری و اقلام سازمانی", service: "کارت ضمانت", unit: "مورد", baseMillion: 14, note: "" },
  { code: "ST-008", category: "اوراق اداری و اقلام سازمانی", service: "کارت دعوت", unit: "مورد", baseMillion: 14, note: "" },
  { code: "ST-009", category: "اوراق اداری و اقلام سازمانی", service: "کارت اعتباری", unit: "مورد", baseMillion: 10, note: "" },
  { code: "ST-010", category: "اوراق اداری و اقلام سازمانی", service: "کارت شناسایی", unit: "مورد", baseMillion: 10, note: "" },

  { code: "BR-001", category: "بروشور و کاتالوگ", service: "بروشور، تراکت یا فلایر تا ۲ صفحه", unit: "پروژه", baseMillion: 20, note: "" },
  { code: "BR-002", category: "بروشور و کاتالوگ", service: "جلد و پشت جلد بروشور یا کاتالوگ", unit: "پروژه", baseMillion: 25, note: "" },
  { code: "BR-003", category: "بروشور و کاتالوگ", service: "ساختار کلی بروشور یا کاتالوگ تا ۸ صفحه", unit: "پروژه", baseMillion: 80, note: "" },
  { code: "BR-004", category: "بروشور و کاتالوگ", service: "هر صفحه اضافه بروشور", unit: "صفحه", baseMillion: 2, note: "" },
  { code: "BR-005", category: "بروشور و کاتالوگ", service: "ساختار کلی منو تا ۲ صفحه", unit: "پروژه", baseMillion: 14, note: "" },
  { code: "BR-006", category: "بروشور و کاتالوگ", service: "هر صفحه اضافه منو", unit: "صفحه", baseMillion: 1, note: "" },

  { code: "PK-001", category: "بسته‌بندی", service: "طراحی بسته‌بندی تک محصول", unit: "پروژه", baseMillion: 75, note: "طراحی قالب حجمی و هندسی جداگانه است" },
  { code: "PK-002", category: "بسته‌بندی", service: "ساختار کلی بسته‌بندی گروه محصول / ارائه ۳ مورد", unit: "پروژه", baseMillion: 120, note: "" },
  { code: "PK-003", category: "بسته‌بندی", service: "طراحی بسته‌بندی هر محصول بر مبنای ساختار کلی", unit: "مورد", baseMillion: 30, note: "" },
  { code: "PK-004", category: "بسته‌بندی", service: "برچسب یا تگ الصاقی روی بسته", unit: "مورد", baseMillion: 12, note: "" },
  { code: "PK-005", category: "بسته‌بندی", service: "طراحی روی کارتن چندتایی محصول", unit: "مورد", baseMillion: 15, note: "" },
  { code: "PK-006", category: "بسته‌بندی", service: "کارتن مادر", unit: "مورد", baseMillion: 10, note: "" },
  { code: "PK-007", category: "بسته‌بندی", service: "ساک خرید", unit: "مورد", baseMillion: 13, note: "" },
  { code: "PK-008", category: "بسته‌بندی", service: "لفاف یا کاغذ بسته‌بندی", unit: "مورد", baseMillion: 8, note: "" },

  { code: "AD-001", category: "اعلان و آگهی", service: "پوستر", unit: "مورد", baseMillion: 85, note: "" },
  { code: "AD-002", category: "اعلان و آگهی", service: "ساختار کلی برای گروه پوستر", unit: "پروژه", baseMillion: 125, note: "با ارائه یک پوستر طراحی‌شده" },
  { code: "AD-003", category: "اعلان و آگهی", service: "پوستر بر مبنای ساختار کلی", unit: "مورد", baseMillion: 40, note: "" },
  { code: "AD-004", category: "اعلان و آگهی", service: "تصویر کلیدی / Key Visual", unit: "پروژه", baseMillion: 130, note: "قابل گسترش در انواع رسانه‌ها" },
  { code: "AD-005", category: "اعلان و آگهی", service: "بیلبورد و عرشه", unit: "مورد", baseMillion: 85, note: "استراتژی جداگانه محاسبه می‌شود" },
  { code: "AD-006", category: "اعلان و آگهی", service: "استرابرد، لمپ‌پست، پرتابل و مشابه", unit: "مورد", baseMillion: 80, note: "" },

  { code: "EV-001", category: "گرافیک محیطی", service: "گرافیک فضای داخلی", unit: "پروژه", baseMillion: 100, note: "طرح دکوراتیو دیوار یا سطوح دیگر" },
  { code: "EV-002", category: "گرافیک محیطی", service: "تبلیغات فروشگاهی نقطه فروش / POS", unit: "مورد", baseMillion: 10, note: "" },
  { code: "EV-003", category: "گرافیک محیطی", service: "گرافیک ماکت محصول", unit: "مورد", baseMillion: 20, note: "سازه حجمی جداگانه است" },

  { code: "SM-001", category: "سوشال مدیا و رابط کاربری", service: "ساختار کلی حساب کاربری / Uniform", unit: "پروژه", baseMillion: 23, note: "پست، استوری، کاور ویدیو و هایلایت" },
  { code: "SM-002", category: "سوشال مدیا و رابط کاربری", service: "پست و استوری تا ۴ مورد", unit: "پکیج", baseMillion: 12, note: "" },
  { code: "SM-003", category: "سوشال مدیا و رابط کاربری", service: "هر پست یا استوری اضافه", unit: "مورد", baseMillion: 2, note: "" },
  { code: "SM-004", category: "سوشال مدیا و رابط کاربری", service: "بنر تبلیغاتی غیرمتحرک", unit: "مورد", baseMillion: 10, note: "" },
  { code: "UI-001", category: "سوشال مدیا و رابط کاربری", service: "رابط کاربری وب‌سایت واکنش‌گرا تا ۴ صفحه", unit: "پروژه", baseMillion: 75, note: "نسخه موبایل و دسکتاپ" },
  { code: "UI-002", category: "سوشال مدیا و رابط کاربری", service: "دیزاین سیستم پایه", unit: "پروژه", baseMillion: 55, note: "۱۰ کامپوننت اصلی" },
  { code: "UI-003", category: "سوشال مدیا و رابط کاربری", service: "رابط کاربری پایه اپلیکیشن", unit: "پروژه", baseMillion: 75, note: "داشبورد و ۴ صفحه داخلی" },
  { code: "UI-004", category: "سوشال مدیا و رابط کاربری", service: "نمونه اولیه تعاملی / Prototype", unit: "پروژه", baseMillion: 40, note: "" },
  { code: "UI-005", category: "سوشال مدیا و رابط کاربری", service: "کیت رابط کاربری / UI Kit", unit: "پروژه", baseMillion: 27, note: "دکمه‌ها، فرم‌ها، تایپوگرافی و..." },

  { code: "PB-001", category: "نشر و مطبوعات", service: "جلد کتاب", unit: "مورد", baseMillion: 15, note: "" },
  { code: "PB-002", category: "نشر و مطبوعات", service: "ساختار کلی جلد گروه کتاب", unit: "پروژه", baseMillion: 30, note: "" },
  { code: "PB-003", category: "نشر و مطبوعات", service: "جلد کتاب بر مبنای ساختار کلی", unit: "مورد", baseMillion: 9, note: "" },
  { code: "PB-004", category: "نشر و مطبوعات", service: "ساختار کلی صفحه‌آرایی کتاب", unit: "پروژه", baseMillion: 30, note: "" },
  { code: "PB-005", category: "نشر و مطبوعات", service: "صفحه‌آرایی کتاب مصور", unit: "صفحه", baseMillion: 0.5, note: "" },
  { code: "PB-006", category: "نشر و مطبوعات", service: "صفحه‌آرایی کتاب آلبومی", unit: "صفحه", baseMillion: 0.3, note: "" },
  { code: "PB-007", category: "نشر و مطبوعات", service: "صفحه‌آرایی کتاب نوشتاری", unit: "صفحه", baseMillion: 0.1, note: "صفحات اختصاصی دو برابر قیمت پایه" },
  { code: "PB-008", category: "نشر و مطبوعات", service: "دیزاین سیستم مجله", unit: "پروژه", baseMillion: 75, note: "" },
  { code: "PB-009", category: "نشر و مطبوعات", service: "صفحه‌آرایی مجله", unit: "صفحه", baseMillion: 0.75, note: "" },
  { code: "PB-010", category: "نشر و مطبوعات", service: "جلد مجله", unit: "شماره", baseMillion: 20, note: "" },
  { code: "PB-011", category: "نشر و مطبوعات", service: "تقویم دیواری تک‌برگ سالانه", unit: "پروژه", baseMillion: 23, note: "" },
  { code: "PB-012", category: "نشر و مطبوعات", service: "تقویم فصلی با جلد ۵ برگ", unit: "پروژه", baseMillion: 23, note: "" },
  { code: "PB-013", category: "نشر و مطبوعات", service: "تقویم ماهانه با جلد ۱۳ برگ", unit: "پروژه", baseMillion: 45, note: "" },
  { code: "PB-014", category: "نشر و مطبوعات", service: "ساختار کلی سررسید", unit: "پروژه", baseMillion: 30, note: "" },
  { code: "PB-015", category: "نشر و مطبوعات", service: "صفحه‌آرایی سررسید", unit: "صفحه", baseMillion: 0.06, note: "" },

  { code: "FT-001", category: "تایپ‌فیس و فونت", service: "تایپ‌فیس تک‌وزن ایستا", unit: "پروژه", baseMillion: 300, note: "" },
  { code: "FT-002", category: "تایپ‌فیس و فونت", service: "هر وزن ایستای اضافه", unit: "وزن", baseMillion: 75, note: "" },
  { code: "FT-003", category: "تایپ‌فیس و فونت", service: "تایپ‌فیس پویا / Variable", unit: "پروژه", baseMillion: 500, note: "" },
  { code: "FT-004", category: "تایپ‌فیس و فونت", service: "طراحی سبک‌های دیگر برای تایپ‌فیس", unit: "سبک", baseMillion: 85, note: "Display / Oblique / Condensed و..." },
  { code: "FT-005", category: "تایپ‌فیس و فونت", service: "طراحی زبان دوم", unit: "زبان", baseMillion: 150, note: "" },

  { code: "GE-001", category: "گرافیک برنامه و رویداد", service: "طراحی گرافیک صحنه / یک برنامه کامل", unit: "پروژه", baseMillion: 110, note: "" },
  { code: "GE-002", category: "گرافیک برنامه و رویداد", service: "طراحی گرافیک نمایشگر صحنه", unit: "مورد", baseMillion: 30, note: "" },
  { code: "GE-003", category: "گرافیک برنامه و رویداد", service: "طراحی و تنظیم استوری‌بورد گرافیک متحرک", unit: "پروژه", baseMillion: 15, note: "حداقل ۳ پلان" },
  { code: "GE-004", category: "گرافیک برنامه و رویداد", service: "طراحی گرافیک عنوان‌بندی", unit: "پروژه", baseMillion: 130, note: "" },
  { code: "GE-005", category: "گرافیک برنامه و رویداد", service: "طراحی گرافیک ویدیویی", unit: "مورد", baseMillion: 15, note: "لوگوتگ، کرال، اینترو، کپشن و..." },

  { code: "EX-001", category: "خدمات تخصصی", service: "مشاوره تخصصی", unit: "ساعت", baseMillion: 10, note: "" },
  { code: "EX-002", category: "خدمات تخصصی", service: "نشست تخصصی، سمینار و سخنرانی", unit: "روز", baseMillion: 27, note: "" },
  { code: "EX-003", category: "خدمات تخصصی", service: "برگزاری کارگاه تخصصی", unit: "روز", baseMillion: 35, note: "" },
  { code: "EX-004", category: "خدمات تخصصی", service: "داوری و انتخاب آثار", unit: "روز", baseMillion: 35, note: "" },
  { code: "EX-005", category: "سایر موارد", service: "تمبر", unit: "مورد", baseMillion: 32, note: "" },
  { code: "EX-006", category: "سایر موارد", service: "چک، برگه سهام و اوراق بهادار", unit: "مورد", baseMillion: 80, note: "" },
  { code: "EX-007", category: "سایر موارد", service: "هولوگرام سه‌بعدی", unit: "مورد", baseMillion: 20, note: "" },
  { code: "EX-008", category: "سایر موارد", service: "هولوگرام ساده یا دوبعدی", unit: "مورد", baseMillion: 8, note: "" },
];

const COEFFICIENTS = {
  customerType: {
    label: "نوع مشتری",
    options: [
      { value: "startup", label: "استارتاپ / برند نوظهور", factor: 0.8, hint: "برای ورود به پروژه یا قیمت بازار" },
      { value: "small", label: "کسب‌وکار کوچک", factor: 1, hint: "حالت پایه" },
      { value: "org", label: "برند متوسط / سازمان", factor: 1.2, hint: "مسئولیت و مخاطب بیشتر" },
      { value: "enterprise", label: "برند بزرگ / بین‌المللی", factor: 1.5, hint: "وسعت استفاده و حساسیت بیشتر" },
    ],
  },
  complexity: {
    label: "پیچیدگی",
    options: [
      { value: "simple", label: "ساده", factor: 0.85, hint: "نیاز مشخص، خروجی محدود" },
      { value: "medium", label: "متوسط", factor: 1, hint: "حالت پایه" },
      { value: "complex", label: "پیچیده", factor: 1.3, hint: "ابهام، لایه‌های زیاد، تصمیم‌گیری دشوار" },
    ],
  },
  urgency: {
    label: "فوریت",
    options: [
      { value: "normal", label: "عادی", factor: 1, hint: "زمان استاندارد" },
      { value: "fast", label: "سریع", factor: 1.25, hint: "فشار زمانی متوسط" },
      { value: "urgent", label: "فوری", factor: 1.6, hint: "اولویت بالا و جابجایی برنامه" },
    ],
  },
  designerLevel: {
    label: "سطح طراح",
    options: [
      { value: "standard", label: "استاندارد", factor: 1, hint: "حالت پایه" },
      { value: "pro", label: "حرفه‌ای", factor: 1.2, hint: "تجربه و کیفیت بالاتر" },
      { value: "known", label: "شناخته‌شده", factor: 1.5, hint: "برند شخصی و تقاضای بیشتر" },
    ],
  },
  rights: {
    label: "حقوق اثر",
    options: [
      { value: "limited", label: "استفاده محدود", factor: 1, hint: "حق استفاده در موضوع قرارداد" },
      { value: "full", label: "مالکیت کامل", factor: 1.3, hint: "واگذاری گسترده‌تر حقوق استفاده" },
    ],
  },
  revisions: {
    label: "اصلاحات",
    options: [
      { value: "2", label: "۲ مرتبه", factor: 1, hint: "پیش‌فرض رایگان" },
      { value: "4", label: "۴ مرتبه", factor: 1.1, hint: "رفت‌وبرگشت بیشتر" },
      { value: "unlimited", label: "نامحدود", factor: 1.25, hint: "ریسک بالای تغییرات" },
    ],
  },
  risk: {
    label: "ریسک پروژه",
    options: [
      { value: "low", label: "کم", factor: 1, hint: "مشتری منظم، نیاز شفاف" },
      { value: "medium", label: "متوسط", factor: 1.1, hint: "ابهام یا هماهنگی بیشتر" },
      { value: "high", label: "زیاد", factor: 1.25, hint: "چند تصمیم‌گیرنده یا تغییر مسیر احتمالی" },
    ],
  },
  mode: {
    label: "Mode",
    options: [
      { value: "igds", label: "IGDS", factor: 1, hint: "قیمت معیار حرفه‌ای" },
      { value: "market", label: "Market", factor: 0.85, hint: "قیمت تعدیل‌شده برای بازار" },
      { value: "premium", label: "Premium", factor: 1.25, hint: "قیمت پرمیوم" },
    ],
  },
};
