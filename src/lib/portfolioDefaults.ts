export interface HeroStatItem {
  value: string;
  label: string;
}

export interface PromiseItem {
  icon: string;
  title: string;
  text: string;
}

export interface OtherCourseItem {
  code: string;
  name: string;
}

export interface BatchScheduleItem {
  name: string;
  time: string;
}

export interface PortfolioPost {
  id: string;
  title: string;
  category: string;
  date: string;
  content: string;
  image?: string;
}

export interface PortfolioContent {
  // Notice & Govt Banner
  noticeBadge: string;
  noticeText: string;
  govtBadgeText: string;
  govtBannerText: string;
  govtSlogan: string;
  regNo: string;
  instituteCode: string;

  // Hero
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  heroBackgroundSize: string;
  heroCtaText: string;
  heroStats: HeroStatItem[];

  // Teacher & About
  teacherName: string;
  teacherDegree: string;
  teacherRole: string;
  teacherCertNote: string;
  aboutTitle: string;
  aboutText: string;
  promises: PromiseItem[];
  guaranteeText: string;

  // Gallery
  aboutImages: string[];

  // Extra Courses & Batches
  otherCourses: OtherCourseItem[];
  batches: BatchScheduleItem[];

  // Posts & Updates
  posts: PortfolioPost[];

  // Contact & Footer
  whatsapp: string;
  classDaysText: string;
  classTimeNote: string;
  officeHoursText: string;
  officeClosedDay: string;
  footerBio: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;

  // Legacy fields preserved for compatibility
  stats?: {
    students: string;
    teachers: string;
    courses: string;
    successRate: string;
  };
  features?: Array<{ title: string; desc: string }>;
}

export interface AppSettingsData {
  instituteName: string;
  logo: string;
  profilePhoto: string;
  teacherPhoto: string;
  phone: string;
  email: string;
  address: string;
  portfolioContent: PortfolioContent;
  [key: string]: any;
}

export const DEFAULT_TEACHER_AVATAR = "https://api.dicebear.com/7.x/avataaars/svg?seed=Momin";

export const DEFAULT_PORTFOLIO_CONTENT: PortfolioContent = {
  noticeBadge: "সুখবর!",
  noticeText:
    "সুখবর সুখবর সুখবর স্পোকেন ইংলিশ এর চতুর্থ ব্যাচ এর ক্লাস আগামী ২৮-০৩-২০২৬ ইং তারিখে অনুষ্ঠিত হবে।",
  govtBadgeText: "Govt. Approved",
  govtBannerText: "গণপ্রজাতন্ত্রী বাংলাদেশ সরকারের কারিগরি শিক্ষা বোর্ড কর্তৃক অনুমোদিত",
  govtSlogan: "কারিগরি শিক্ষা নেব, বেকার মুক্ত বাংলাদেশ গড়ব",
  regNo: "165451",
  instituteCode: "76148",

  heroTitle: "LIFE ENGLISH CARE",
  heroSubtitle: "ইংলিশে দুর্বলদের জন্য — আমরা আপনাকে শেখাবোই ইনশাআল্লাহ",
  heroImage:
    "https://images.unsplash.com/photo-1523240715639-9a6710541190?auto=format&fit=crop&q=80&w=1920",
  heroBackgroundSize: "cover",
  heroCtaText: "এখনই ভর্তি হোন",
  heroStats: [
    { value: "৩", label: "মাসের কোর্স" },
    { value: "৩৬", label: "মোট ক্লাস" },
    { value: "৫০০০+", label: "শব্দভান্ডার" },
    { value: "২০", label: "অধ্যায়" },
  ],

  teacherName: "ডা. আবদুল মোমিন",
  teacherDegree: "B.A (Hons), M.A — ইংরেজি বিভাগ",
  teacherRole: "সহকারী শিক্ষক, ছাতারপাইয়া আই-কে দাখিল মাদ্রাসা",
  teacherCertNote: "কোর্স শেষে পরীক্ষার মাধ্যমে সরকারি সার্টিফিকেট প্রদান করা হবে",
  aboutTitle: "শিক্ষক পরিচিতি ও কোর্সের বিবরণ",
  aboutText:
    "We believe in practical learning. Our courses are designed to help you speak English fluently and confidently in real-world situations.",
  promises: [
    {
      icon: "📍",
      title: "আমাদের প্রতিশ্রুতি",
      text: "আমি নিশ্চয়তা দিচ্ছি — যদি কোনো ছাত্র-ছাত্রী সঠিকভাবে পরিপূর্ণ কোর্সটি সম্পন্ন করে, তাহলে তার ইংরেজিতে কথা বলা এবং লেখার জড়তা কেটে যাবে ইনশাআল্লাহ।",
    },
    {
      icon: "📊",
      title: "পাঠদান পদ্ধতি",
      text: "প্রতিটি ক্লাস ১ ঘণ্টা ৩০ মিনিটের। ১ ঘণ্টা শিক্ষক নিজে পাঠদান করবেন, বাকি ৩০ মিনিট শিক্ষার্থীদের দিয়ে প্র্যাকটিস করানো হবে। মনিটরের মাধ্যমে ক্লাস এবং প্র্যাকটিস পরিচালিত হবে। প্র্যাকটিসের জন্য পার্টনার নির্ধারণ করে দেওয়া হবে।",
    },
    {
      icon: "🔒",
      title: "নিরাপত্তা ব্যবস্থা",
      text: "অত্র প্রতিষ্ঠানটির প্রতিটি কক্ষ সিসি ক্যামেরা দ্বারা নিয়ন্ত্রিত থাকবে।",
    },
  ],
  guaranteeText: "কোর্স সংক্রান্ত সকল প্রকার বই ও শিট সম্পূর্ণ বিনামূল্যে প্রদান করা হবে।",

  aboutImages: [],

  otherCourses: [
    { code: "A-Z", name: "English Grammar Course" },
    { code: "Kids", name: "Kids Spoken Course" },
    { code: "SSC", name: "SSC English Course" },
    { code: "HSC", name: "HSC English Course" },
  ],

  batches: [
    { name: "১ম ব্যাচ", time: "আলোচনা সাপেক্ষে" },
    { name: "২য় ব্যাচ", time: "আলোচনা সাপেক্ষে" },
    { name: "৩য় ব্যাচ", time: "আলোচনা সাপেক্ষে" },
    { name: "৪র্থ ব্যাচ", time: "আলোচনা সাপেক্ষে" },
  ],

  posts: [],

  whatsapp: "",
  classDaysText: "সপ্তাহে ৩ দিন",
  classTimeNote: "সময়: পরামর্শযোগ্য",
  officeHoursText: "০৮:০০ AM - ০৯:০০ PM",
  officeClosedDay: "শুক্রবার: বন্ধ",
  footerBio:
    "আমরা বিশ্বাস করি সঠিক দিকনির্দেশনা এবং কঠোর পরিশ্রমের মাধ্যমে যে কেউ ইংরেজিতে দক্ষ হয়ে উঠতে পারে। আমাদের লক্ষ্য প্রতিটি শিক্ষার্থীকে আত্মবিশ্বাসী করে তোলা।",
  facebookUrl: "",
  instagramUrl: "",
  youtubeUrl: "",

  stats: {
    students: "1000+",
    teachers: "20+",
    courses: "10+",
    successRate: "98%",
  },
  features: [
    { title: "Expert Teachers", desc: "Learn from highly qualified and experienced instructors." },
    { title: "Modern Facilities", desc: "Smart classrooms with audio-visual learning aids." },
    { title: "Flexible Batches", desc: "Morning, afternoon, and evening batches available." },
  ],
};

export const DEFAULT_APP_SETTINGS: AppSettingsData = {
  instituteName: "LIFE ENGLISH CARE",
  logo: "",
  profilePhoto: "",
  teacherPhoto: "",
  phone: "01707-581180",
  email: "basicenglishtherapy@gmail.com",
  address: "ছাতারপাইয়া পশ্চিম বাজার, নুর জাহান কমপ্লেক্স, ওয়ান ব্যাংকের নিচ তলা, সেনবাগ, নোয়াখালী",
  portfolioContent: DEFAULT_PORTFOLIO_CONTENT,
};

export function mergeAppSettings(raw: any): AppSettingsData {
  const fetched = raw && typeof raw === "object" ? { ...raw } : {};
  const pc = fetched.portfolioContent && typeof fetched.portfolioContent === "object"
    ? fetched.portfolioContent
    : {};

  const instituteName =
    fetched.instituteName && fetched.instituteName !== "BASIC ENGLISH THERAPY"
      ? fetched.instituteName
      : DEFAULT_APP_SETTINGS.instituteName;

  const aboutImages = Array.isArray(pc.aboutImages)
    ? pc.aboutImages.filter(Boolean)
    : typeof pc.aboutImages === "string" && pc.aboutImages
      ? [pc.aboutImages]
      : [];

  return {
    ...DEFAULT_APP_SETTINGS,
    ...fetched,
    instituteName,
    portfolioContent: {
      ...DEFAULT_PORTFOLIO_CONTENT,
      ...pc,
      aboutImages,
      heroStats: Array.isArray(pc.heroStats) && pc.heroStats.length > 0
        ? pc.heroStats
        : DEFAULT_PORTFOLIO_CONTENT.heroStats,
      promises: Array.isArray(pc.promises) && pc.promises.length > 0
        ? pc.promises
        : DEFAULT_PORTFOLIO_CONTENT.promises,
      otherCourses: Array.isArray(pc.otherCourses) && pc.otherCourses.length > 0
        ? pc.otherCourses
        : DEFAULT_PORTFOLIO_CONTENT.otherCourses,
      batches: Array.isArray(pc.batches) && pc.batches.length > 0
        ? pc.batches
        : DEFAULT_PORTFOLIO_CONTENT.batches,
      posts: Array.isArray(pc.posts) ? pc.posts : [],
      stats: {
        ...DEFAULT_PORTFOLIO_CONTENT.stats!,
        ...(pc.stats || {}),
      },
      features: Array.isArray(pc.features) && pc.features.length > 0
        ? pc.features
        : DEFAULT_PORTFOLIO_CONTENT.features!,
    },
  };
}
