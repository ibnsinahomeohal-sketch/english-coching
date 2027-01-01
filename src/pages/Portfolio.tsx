import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  BookOpen, 
  Users, 
  Award, 
  CheckCircle2, 
  ArrowRight, 
  Phone, 
  Mail, 
  MapPin, 
  Facebook, 
  Twitter, 
  Instagram, 
  Youtube,
  Menu,
  X,
  GraduationCap,
  Star,
  Check,
  Send,
  Loader2,
  MessageSquare,
  Clock,
  Camera,
  Upload,
  ClipboardList
} from "lucide-react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { supabase, isPlaceholder } from "../lib/supabaseClient";
import { uploadImageToSupabase } from "../lib/storage";
import {
  DEFAULT_APP_SETTINGS,
  DEFAULT_TEACHER_AVATAR,
  AppSettingsData,
  mergeAppSettings,
} from "../lib/portfolioDefaults";
import { toast } from "sonner";

export default function Portfolio() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [settings, setSettings] = useState<AppSettingsData>(DEFAULT_APP_SETTINGS);

  const [isInitialLoading, setIsInitialLoading] = useState(false);

  const getInstituteNameParts = () => {
    const name = settings?.instituteName;
    if (typeof name !== "string" || !name.trim()) {
      return { part1: "LIFE ENGLISH", part2: "CARE" };
    }
    const parts = name.trim().split(/\s+/);
    if (parts.length <= 1) {
      return { part1: name, part2: "" };
    }
    return {
      part1: parts.slice(0, -1).join(" "),
      part2: parts[parts.length - 1]
    };
  };

  const getInitials = () => {
    const name = settings?.instituteName;
    if (typeof name !== "string" || !name.trim()) {
      return "LEC";
    }
    return name
      .trim()
      .split(/\s+/)
      .map((n) => n ? n[0] : "")
      .join("")
      .toUpperCase() || "LEC";
  };

  const [admissionForm, setAdmissionForm] = useState({
    fullName: "",
    nickname: "",
    gender: "",
    dob: "",
    bloodGroup: "",
    religion: "",
    mobile: "",
    fatherName: "",
    motherName: "",
    guardianMobile: "",
    occupation: "",
    education: "",
    whatsapp: "",
    email: "",
    session: "",
    board: "",
    roll: "",
    gpa: "",
    course: "",
    address: "",
    message: "",
    photo_url: ""
  });
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    try {
      const publicUrl = await uploadImageToSupabase(file, "admissions");
      setPhotoPreview(publicUrl);
      setAdmissionForm(prev => ({ ...prev, photo_url: publicUrl }));
      toast.success("Photo uploaded successfully!");
    } catch (err: any) {
      console.error("Error uploading admission photo:", err);
      toast.error("Failed to upload photo: " + (err?.message || "Unknown error"));
    }
  };
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [courses, setCourses] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [appId, setAppId] = useState("");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const safeCourses = Array.isArray(courses) ? courses : [];
  const safeAboutImages = Array.isArray(settings?.portfolioContent?.aboutImages)
    ? (settings?.portfolioContent?.aboutImages || []).filter(Boolean)
    : typeof settings?.portfolioContent?.aboutImages === 'string' && settings?.portfolioContent?.aboutImages
      ? [settings?.portfolioContent?.aboutImages]
      : [];

  useEffect(() => {
    if (settings?.instituteName) {
      document.title = settings?.instituteName;
    }
  }, [settings?.instituteName]);

  useEffect(() => {
    if (isPlaceholder) {
      setIsInitialLoading(false);
      return;
    }

    const fetchSettings = async () => {
      try {
        const { data, error } = await supabase
          .from('app_settings')
          .select('settings_data')
          .eq('id', 1)
          .single();
        
        if (error) throw error;
        
        if (data && data.settings_data) {
          const needsUpdate = !data.settings_data.instituteName || data.settings_data.instituteName === "BASIC ENGLISH THERAPY";
          const finalSettingsValue = mergeAppSettings(data.settings_data);
          setSettings(finalSettingsValue);

          if (needsUpdate && finalSettingsValue) {
            try {
              const { error: upsertErr } = await supabase
                .from('app_settings')
                .upsert({ id: 1, settings_data: finalSettingsValue }, { onConflict: 'id' });
              if (upsertErr) {
                console.error("Failed to automatically update DB settings branding:", upsertErr);
              } else {
                console.log("Successfully auto-migrated database settings to LIFE ENGLISH CARE.");
              }
            } catch (upsertCatchError) {
              console.error("Exception during database upsert:", upsertCatchError);
            }
          }
        }
      } catch (error: any) {
        const isNetworkError =
          error?.code === 'NETWORK_ERROR' ||
          error?.message === 'Failed to fetch' ||
          error?.message?.includes('Unable to reach Supabase');
        if (isNetworkError) {
          console.warn("Unable to reach Supabase for settings:", error?.message || error);
          toast.error("Database connection lost. Please check your internet or Supabase configuration.", {
            id: "supabase-network-error"
          });
        } else {
          console.error("Error fetching settings:", error);
        }
      } finally {
        setIsInitialLoading(false);
      }
    };
    fetchSettings();

    const fetchInitialData = async () => {
      try {
        const [coursesResult, teachersResult] = await Promise.all([
          supabase.from('courses').select('*').order('name'),
          supabase.from('teachers').select('*').order('created_at', { ascending: true })
        ]);

        if (coursesResult.error) throw coursesResult.error;
        if (coursesResult.data) setCourses(coursesResult.data);

        if (teachersResult.error) throw teachersResult.error;
        if (teachersResult.data) setTeachers(teachersResult.data);
      } catch (error: any) {
        const isNetworkError =
          error?.code === 'NETWORK_ERROR' ||
          error?.message === 'Failed to fetch' ||
          error?.message?.includes('Unable to reach Supabase');
        if (isNetworkError) {
          console.warn("Unable to reach Supabase for initial data:", error?.message || error);
        } else {
          console.error("Error fetching initial data in parallel:", error);
        }
      }
    };
    
    fetchInitialData();
  }, []);

  const handleAdmissionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const id = 'BET-' + Date.now().toString().slice(-6);
    setAppId(id);

    try {
      const { error } = await supabase
        .from('pending_admissions')
        .insert([{
          full_name: admissionForm.fullName,
          mobile: admissionForm.mobile,
          father_name: admissionForm.fatherName,
          mother_name: admissionForm.motherName,
          gender: admissionForm.gender,
          dob: admissionForm.dob,
          email: admissionForm.email,
          whatsapp: admissionForm.whatsapp,
          guardian_mobile: admissionForm.guardianMobile,
          occupation: admissionForm.occupation,
          education: admissionForm.education,
          course_name: admissionForm.course,
          address: admissionForm.address,
          message: admissionForm.message,
          photo_url: admissionForm.photo_url,
          status: 'pending',
          created_at: new Date().toISOString()
        }]);

      if (error) throw error;
      
      setIsSuccess(true);
      toast.success("Application submitted successfully!");

    } catch (error: any) {
      console.error("Submission error:", error);
      toast.error(`Failed to submit application: ${error.message || "Unknown error"}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isInitialLoading) {
    const initials = getInitials();
    return (
      <div className="min-h-screen bg-[#0f4223] flex flex-col items-center justify-center p-6 text-white text-center">
        <div className="relative mb-6">
          <div className="w-20 h-20 border-4 border-emerald-500/20 border-t-4 border-t-[#f5a625] rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[#f5a625] font-black text-xl font-mono">{initials}</span>
          </div>
        </div>
        <h2 className="text-xl md:text-2xl font-black tracking-wide uppercase font-sans animate-pulse">
          {settings?.instituteName || "LIFE ENGLISH CARE"}
        </h2>
        <p className="text-xs text-emerald-300 font-bold tracking-wider mt-2 bg-emerald-950/40 px-3 py-1.5 rounded-full border border-emerald-800/20">
          তথ্য লোড করা হচ্ছে... অনুগ্রহ করে অপেক্ষা করুন
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] font-sans text-slate-900 pt-[146px] md:pt-[130px]">
      {/* Government Approval Banner */}
      <div className="fixed top-0 left-0 right-0 bg-[#0c3d23] text-white py-3 px-4 text-center border-b border-[#f5a623]/30 z-[60]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-center gap-2 md:gap-8 text-[11px] md:text-[14px] font-bold tracking-wide">
          <div className="flex items-center gap-3">
            <span className="bg-red-600 text-white px-2 py-0.5 rounded text-[10px] uppercase">
              {settings.portfolioContent.govtBadgeText || "Govt. Approved"}
            </span>
            <span className="text-white">{settings.portfolioContent.govtBannerText}</span>
          </div>
          <div className="flex items-center gap-4 text-[#f5a623] tabular-nums">
            <span>Reg. No: {settings.portfolioContent.regNo}</span>
            <span>·</span>
            <span>Institute Code: {settings.portfolioContent.instituteCode}</span>
          </div>
          {settings.portfolioContent.govtSlogan && (
            <div className="hidden xl:block italic text-emerald-200 text-[12px] border-l border-white/20 pl-4">
              "{settings.portfolioContent.govtSlogan}"
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="fixed top-[84px] md:top-[68px] left-0 right-0 bg-[#0f4223] z-50 px-6 flex items-center justify-between h-[62px] shadow-[0_4px_25px_rgba(0,0,0,0.5)] border-t border-white/5">
        <div className="flex items-center gap-3">
          {settings?.logo && (
            <img src={settings?.logo} alt="Logo" className="h-10 w-10 object-contain brightness-110" />
          )}
          <div className="font-rajdhani text-[1.1rem] md:text-[1.3rem] font-bold text-[var(--secondary)] tracking-wider uppercase">
            {settings?.instituteName || "Life English Care"}
          </div>
        </div>

        {/* Desktop Nav */}
        <ul className="hidden md:flex items-center gap-7 list-none">
          <li><a href="#about" className="text-white/85 text-[0.92rem] font-medium hover:text-[var(--secondary)] transition-colors">শিক্ষক পরিচিতি</a></li>
          <li><a href="#gallery" className="text-white/85 text-[0.92rem] font-medium hover:text-[var(--secondary)] transition-colors">আমাদের কার্যক্রম</a></li>
          <li><a href="#courses" className="text-white/85 text-[0.92rem] font-medium hover:text-[var(--secondary)] transition-colors">কোর্সসমূহ</a></li>
          <li><a href="#batch" className="text-white/85 text-[0.92rem] font-medium hover:text-[var(--secondary)] transition-colors">ব্যাচ তথ্য</a></li>
          <li><a href="#admission" className="text-white/85 text-[0.92rem] font-medium hover:text-[var(--secondary)] transition-colors">ভর্তি ফর্ম</a></li>
          <li><a href="#contact" className="text-white/85 text-[0.92rem] font-medium hover:text-[var(--secondary)] transition-colors">যোগাযোগ</a></li>
          <li>
            <Link 
              to="/login" 
              className="text-[var(--secondary)] text-[0.92rem] font-bold hover:text-[var(--secondary-light)] transition-colors"
            >
              ⚙️ Admin
            </Link>
          </li>
        </ul>

        {/* Mobile Menu Button */}
        <button 
          className="md:hidden flex flex-col gap-1.5 p-1"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <span className={`block w-6 h-0.5 bg-[var(--secondary)] rounded-full transition-all ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
          <span className={`block w-6 h-0.5 bg-[var(--secondary)] rounded-full transition-all ${isMenuOpen ? 'opacity-0' : ''}`}></span>
          <span className={`block w-6 h-0.5 bg-[var(--secondary)] rounded-full transition-all ${isMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
        </button>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="fixed top-[146px] md:top-[130px] left-0 right-0 bg-[#0f4223] z-[998] py-4 shadow-[0_8px_24px_rgba(0,0,0,0.4)] animate-in slide-in-from-top duration-300 md:hidden">
            <a href="#about" onClick={() => setIsMenuOpen(false)} className="block px-7 py-3 text-white/85 font-medium border-b border-white/5 hover:bg-white/5 hover:text-[var(--secondary)]">👨‍🏫 শিক্ষক পরিচিতি</a>
            <a href="#gallery" onClick={() => setIsMenuOpen(false)} className="block px-7 py-3 text-white/85 font-medium border-b border-white/5 hover:bg-white/5 hover:text-[var(--secondary)]">📸 আমাদের কার্যক্রম</a>
            <a href="#courses" onClick={() => setIsMenuOpen(false)} className="block px-7 py-3 text-white/85 font-medium border-b border-white/5 hover:bg-white/5 hover:text-[var(--secondary)]">📚 কোর্সসমূহ</a>
            <a href="#batch" onClick={() => setIsMenuOpen(false)} className="block px-7 py-3 text-white/85 font-medium border-b border-white/5 hover:bg-white/5 hover:text-[var(--secondary)]">📋 ব্যাচ তথ্য</a>
            <a href="#admission" onClick={() => setIsMenuOpen(false)} className="block px-7 py-3 text-white/85 font-medium border-b border-white/5 hover:bg-white/5 hover:text-[var(--secondary)]">📝 ভর্তি ফর্ম</a>
            <a href="#contact" onClick={() => setIsMenuOpen(false)} className="block px-7 py-3 text-white/85 font-medium border-b border-white/5 hover:bg-white/5 hover:text-[var(--secondary)]">📞 যোগাযোগ</a>
            <Link 
              to="/login" 
              onClick={() => setIsMenuOpen(false)}
              className="block px-7 py-3 text-[var(--secondary)] font-bold hover:bg-white/5"
            >
              ⚙️ Admin Panel
            </Link>
          </div>
        )}
      </nav>

      {/* Notice Bar */}
      {settings.portfolioContent.noticeText && (
        <div className="mt-[62px] notice-bar">
          {settings.portfolioContent.noticeBadge && (
            <span className="notice-badge">{settings.portfolioContent.noticeBadge}</span>
          )}
          {settings.portfolioContent.noticeText}
        </div>
      )}

      {/* Hero Section */}
      <section id="home" className="hero-pattern pt-[70px] pb-[80px] px-6 text-center" style={{ backgroundImage: settings?.portfolioContent?.heroImage ? `linear-gradient(rgba(15, 66, 35, 0.8), rgba(15, 66, 35, 0.8)), url(${settings?.portfolioContent?.heroImage})` : undefined, backgroundSize: settings?.portfolioContent?.heroBackgroundSize || 'cover', backgroundPosition: 'center' }}>
        <div className="max-w-7xl mx-auto relative z-10">
          <h1 className="font-rajdhani text-[clamp(2.5rem,8vw,4.5rem)] font-bold text-white leading-[1.1] mb-2 drop-shadow-[0_2px_20px_rgba(0,0,0,0.3)] uppercase">
            {(() => {
              const parts = getInstituteNameParts();
              return (
                <>
                  {parts.part1} <br />
                  {parts.part2 && <span className="text-[#f5a625]">{parts.part2}</span>}
                </>
              );
            })()}
          </h1>
          <p className="text-[1.15rem] text-white/90 mb-10">{settings.portfolioContent.heroSubtitle}</p>
          
          <div className="w-[140px] h-[140px] rounded-full border-4 border-[#f5a623] overflow-hidden mx-auto mb-4 shadow-lg">
            <img 
              src={settings?.teacherPhoto || DEFAULT_TEACHER_AVATAR} 
              alt={settings.portfolioContent.teacherName} 
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = DEFAULT_TEACHER_AVATAR;
              }}
            />
          </div>
          <p className="text-white text-[1.3rem] font-bold mb-1">{settings.portfolioContent.teacherName}</p>
          <p className="text-white/80 text-[0.95rem] mb-10">{settings.portfolioContent.teacherDegree}</p>

          <div className="flex justify-center gap-4 flex-wrap mb-12">
            {(settings.portfolioContent.heroStats || []).map((st, idx) => (
              <div key={idx} className="hero-card-v2">
                <span className="block text-[2rem] font-bold text-[#f5a623] tabular-nums">{st.value}</span>
                <span className="text-[0.9rem] text-white/90">{st.label}</span>
              </div>
            ))}
          </div>

          <a 
            href="#admission" 
            className="inline-block bg-[#f5a623] text-[#0c3d23] px-10 py-3.5 rounded-full text-[1.05rem] font-bold hover:bg-[#ffb84d] transition-colors"
          >
            📝 {settings.portfolioContent.heroCtaText || "এখনই ভর্তি হোন"}
          </a>
        </div>
      </section>

      {/* Latest Posts & Updates Section */}
      {Array.isArray(settings.portfolioContent.posts) && settings.portfolioContent.posts.length > 0 && (
        <section id="updates" className="py-16 px-6 bg-[var(--bg-main)] border-b border-[var(--border)]">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-[1.8rem] font-bold text-[var(--primary-dark)] mb-2">📢 সর্বশেষ পোস্ট ও আপডেট</h2>
              <div className="w-16 h-1 bg-[var(--secondary)] mx-auto rounded-full"></div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {settings.portfolioContent.posts.map((post) => (
                <article key={post.id} className="bg-white rounded-2xl border border-[var(--border)] overflow-hidden flex flex-col">
                  {post.image && (
                    <img src={post.image} alt={post.title} className="w-full h-48 object-cover" />
                  )}
                  <div className="p-6 flex-1 flex flex-col">
                    <p className="text-xs font-medium text-primary mb-2 tabular-nums">
                      {post.category} · {post.date}
                    </p>
                    <h3 className="text-lg font-bold text-[var(--text-main)] mb-2">{post.title}</h3>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed whitespace-pre-line">{post.content}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About Section */}
      <section id="about" className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-[2rem] font-bold text-[#0c3d23] mb-3">
              {settings.portfolioContent.aboutTitle}
            </h2>
            <div className="w-20 h-1 bg-[#f5a623] mx-auto rounded-full"></div>
          </div>

          <div className="grid lg:grid-cols-[1fr_1.8fr] gap-12 items-start">
            {/* Teacher Info Card */}
            <div className="space-y-8">
              <div className="teacher-card-v2">
                <div className="teacher-photo-ring-v2">
                  <img 
                    src={settings?.teacherPhoto || DEFAULT_TEACHER_AVATAR} 
                    alt={settings.portfolioContent.teacherName} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_TEACHER_AVATAR;
                    }}
                  />
                </div>
                <h3 className="text-[1.75rem] font-bold mb-2">{settings.portfolioContent.teacherName}</h3>
                <p className="text-white/90 text-[1rem] mb-2 font-medium">পরিচালক: {settings?.instituteName || "Life English Care"}</p>
                <p className="text-white/90 text-[0.95rem] mb-3 font-medium">{settings.portfolioContent.teacherDegree}</p>
                <p className="text-white/75 text-[0.9rem] mb-8">{settings.portfolioContent.teacherRole}</p>
                
                <div className="bg-white/10 border border-white/20 rounded-xl p-4 flex items-center gap-3 text-left">
                  <div className="text-2xl">🏛️</div>
                  <p className="text-[0.88rem] font-medium leading-snug">{settings.portfolioContent.teacherCertNote}</p>
                </div>
              </div>
            </div>

            {/* Course Details Content */}
            <div className="promise-section-v2">
              {(settings.portfolioContent.promises || []).map((item, idx) => (
                <div key={idx} className="promise-item-v2">
                  <div className="promise-icon-v2">{item.icon}</div>
                  <div>
                    <h4 className="promise-title-v2">{item.title}</h4>
                    <p className="promise-text-v2">{item.text}</p>
                  </div>
                </div>
              ))}

              {settings.portfolioContent.guaranteeText && (
                <div className="guarantee-footer-box-v2">
                  <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white shrink-0">
                    <Check className="w-5 h-5" />
                  </div>
                  <p className="text-[0.98rem] font-semibold text-[#0c3d23] leading-relaxed">
                    {settings.portfolioContent.guaranteeText}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Our Activities Section */}
      <section id="gallery" className="py-20 px-6 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-[1.8rem] font-bold text-[var(--primary-dark)] mb-2">📸 আমাদের কার্যক্রম</h2>
            <div className="w-16 h-1 bg-[var(--secondary)] mx-auto rounded-full"></div>
            <p className="mt-4 text-slate-600">আমাদের ক্লাসরুম ও বিভিন্ন অ্যাক্টিভিটিসের কিছু ছবি</p>
          </div>

          {safeAboutImages.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {safeAboutImages.map((img, idx) => (
                <div 
                  key={idx} 
                  className="relative group aspect-square rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-xl transition-all duration-300"
                  onClick={() => {
                    setLightboxIndex(idx);
                    setLightboxOpen(true);
                  }}
                >
                  <img 
                    src={img} 
                    alt={`Activity ${idx + 1}`} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <span className="text-white font-bold bg-[#0f4223]/85 px-4 py-2 rounded-full text-sm font-sans">🔍 বড় করে দেখুন</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 font-sans font-bold">
              কোন ছবি পাওয়া যায়নি।
            </div>
          )}
        </div>
      </section>

      {lightboxOpen && safeAboutImages.length > 0 && (
        <Lightbox
          open={lightboxOpen}
          close={() => setLightboxOpen(false)}
          index={lightboxIndex}
          slides={safeAboutImages.map((img) => ({ src: img }))}
        />
      )}

      {/* Courses Section */}
      <section id="courses" className="py-20 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-[1.8rem] font-bold text-[var(--primary-dark)] mb-2">📚 আমাদের কোর্সসমূহ</h2>
            <div className="w-16 h-1 bg-[var(--secondary)] mx-auto rounded-full"></div>
            <p className="mt-4 text-slate-600">আপনার প্রয়োজন অনুযায়ী সেরা কোর্সটি বেছে নিন</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {safeCourses.length > 0 ? (
              safeCourses.map((course) => (
                <div key={course?.id || Math.random()} className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col">
                  <div className="bg-[var(--primary)] p-6 text-white text-center">
                    <h3 className="text-[1.3rem] font-bold">{course?.name || "কোর্স"}</h3>
                  </div>
                  <div className="p-8 flex-grow">
                    <ul className="space-y-4 mb-8">
                      <li className="flex items-center gap-3 text-slate-700 text-[0.95rem]">
                        <span className="text-emerald-500">✔</span> কোর্সের সময়সীমা: ৩ মাস
                      </li>
                      <li className="flex items-center gap-3 text-slate-700 text-[0.95rem]">
                        <span className="text-emerald-500">✔</span> মোট ক্লাস সংখ্যা: ৩৬ টি
                      </li>
                      <li className="flex items-center gap-3 text-slate-700 text-[0.95rem]">
                        <span className="text-emerald-500">✔</span> ক্লাসের সময়সীমা: ১ ঘণ্টা ৩০ মিনিট
                      </li>
                      <li className="flex items-center gap-3 text-slate-700 text-[0.95rem]">
                        <span className="text-emerald-500">✔</span> সিলেবাস: ABCD থেকে এডভান্স পর্যন্ত
                      </li>
                      <li className="flex items-center gap-3 text-slate-700 text-[0.95rem]">
                        <span className="text-emerald-500">✔</span> ২০টি অধ্যায় ও ৫০০০+ শব্দার্থ
                      </li>
                    </ul>
                    <a 
                      href="#admission" 
                      onClick={() => setAdmissionForm(prev => ({ ...prev, course: course?.name || "" }))}
                      className="block w-full py-3.5 bg-[var(--primary)] text-white text-center rounded-xl font-bold hover:bg-[var(--primary-dark)] transition-all"
                    >
                      ভর্তি হোন
                    </a>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-slate-400">
                লোড হচ্ছে...
              </div>
            )}
          </div>

          {/* Other Courses List */}
          <div className="mt-14 bg-white rounded-2xl p-8 border border-[var(--border)]">
            <h3 className="text-[1.3rem] font-bold text-[var(--primary-dark)] mb-6">
              আমাদের অন্যান্য কোর্সসমূহ
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {(settings.portfolioContent.otherCourses || []).map((item, idx) => (
                <div key={idx} className="flex items-center gap-4 p-4 bg-[var(--bg-main)] rounded-xl border border-[var(--border)]">
                  <div className="w-12 h-12 bg-[var(--primary-soft)] text-primary rounded-xl flex items-center justify-center font-bold text-xs shrink-0">
                    {item.code}
                  </div>
                  <p className="font-semibold text-[var(--text-main)]">{item.name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Batch Info Section */}
      <section id="batch" className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-[1.8rem] font-bold text-[var(--primary-dark)] mb-2">📋 ব্যাচ ও সময়সূচী</h2>
            <div className="w-16 h-1 bg-[var(--secondary)] mx-auto rounded-full"></div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[var(--border)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0c3d23] text-white">
                  <th className="p-5 font-semibold">ব্যাচ নং</th>
                  <th className="p-5 font-semibold">ক্লাস সময়</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {(settings.portfolioContent.batches || []).map((batch, idx) => (
                  <tr key={idx} className="border-b last:border-b-0 border-[var(--border)] hover:bg-[var(--bg-main)] transition-colors">
                    <td className="p-5 font-semibold text-[var(--text-main)]">{batch.name}</td>
                    <td className="p-5 font-medium text-primary">{batch.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Admission Form Section */}
      <section id="admission" className="py-20 px-6 bg-slate-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-[1.8rem] font-bold text-[var(--primary-dark)] mb-2">📝 অনলাইন ভর্তি ফরম</h2>
            <div className="w-16 h-1 bg-[var(--secondary)] mx-auto rounded-full"></div>
            <p className="mt-4 text-slate-600">সঠিক তথ্য দিয়ে নিচের ফরমটি পূরণ করুন</p>
          </div>

          <div className="form-wrapper relative overflow-hidden shadow-2xl">
            {isSuccess ? (
              <div className="text-center py-12 animate-in zoom-in duration-500">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-12 h-12" />
                </div>
                <h3 className="text-[1.5rem] font-bold text-slate-900 mb-2">আবেদন সফল হয়েছে!</h3>
                <p className="text-slate-600 mb-6">আপনার আবেদন আইডি: <span className="font-bold text-[var(--primary)]">{appId}</span></p>
                <p className="text-[0.9rem] text-slate-500 mb-8">আমরা শীঘ্রই আপনার সাথে যোগাযোগ করবো। ইনশাআল্লাহ।</p>
                <button 
                  onClick={() => setIsSuccess(false)}
                  className="px-8 py-3 bg-[var(--primary)] text-white rounded-xl font-bold hover:bg-[var(--primary-dark)] transition-all"
                >
                  নতুন আবেদন করুন
                </button>
              </div>
            ) : (
              <form onSubmit={handleAdmissionSubmit} className="space-y-8">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Personal Info */}
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">শিক্ষার্থীর পূর্ণ নাম *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="আপনার নাম লিখুন"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.fullName}
                      onChange={(e) => setAdmissionForm({...admissionForm, fullName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">ডাক নাম</label>
                    <input 
                      type="text" 
                      placeholder="আপনার ডাক নাম লিখুন"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.nickname}
                      onChange={(e) => setAdmissionForm({...admissionForm, nickname: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">মোবাইল নম্বর *</label>
                    <input 
                      type="tel" 
                      required
                      placeholder="০১৭XXXXXXXX"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.mobile}
                      onChange={(e) => setAdmissionForm({...admissionForm, mobile: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">পিতার নাম *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="পিতার নাম লিখুন"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.fatherName}
                      onChange={(e) => setAdmissionForm({...admissionForm, fatherName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">মাতার নাম *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="মাতার নাম লিখুন"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.motherName}
                      onChange={(e) => setAdmissionForm({...admissionForm, motherName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">লিঙ্গ *</label>
                    <select 
                      required
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all bg-white"
                      value={admissionForm.gender}
                      onChange={(e) => setAdmissionForm({...admissionForm, gender: e.target.value})}
                    >
                      <option value="">লিঙ্গ নির্বাচন করুন</option>
                      <option value="পুরুষ">পুরুষ</option>
                      <option value="মহিলা">মহিলা</option>
                      <option value="অন্যান্য">অন্যান্য</option>
                    </select>
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">জন্ম তারিখ *</label>
                    <input 
                      type="date" 
                      required
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.dob}
                      onChange={(e) => setAdmissionForm({...admissionForm, dob: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">রক্তের গ্রুপ</label>
                    <select 
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all bg-white"
                      value={admissionForm.bloodGroup}
                      onChange={(e) => setAdmissionForm({...admissionForm, bloodGroup: e.target.value})}
                    >
                      <option value="">রক্তের গ্রুপ নির্বাচন করুন</option>
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(bg => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">ধর্ম</label>
                    <input 
                      type="text" 
                      placeholder="আপনার ধর্ম লিখুন"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.religion}
                      onChange={(e) => setAdmissionForm({...admissionForm, religion: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">ইমেইল (ঐচ্ছিক)</label>
                    <input 
                      type="email" 
                      placeholder="আপনার ইমেইল লিখুন"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.email}
                      onChange={(e) => setAdmissionForm({...admissionForm, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">হোয়াটসঅ্যাপ নম্বর *</label>
                    <input 
                      type="tel" 
                      required
                      placeholder="০১৭XXXXXXXX"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.whatsapp}
                      onChange={(e) => setAdmissionForm({...admissionForm, whatsapp: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">অভিভাবকের মোবাইল নম্বর *</label>
                    <input 
                      type="tel" 
                      required
                      placeholder="০১৭XXXXXXXX"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.guardianMobile}
                      onChange={(e) => setAdmissionForm({...admissionForm, guardianMobile: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">পেশা *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="আপনার পেশা লিখুন"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.occupation}
                      onChange={(e) => setAdmissionForm({...admissionForm, occupation: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">শিক্ষাগত যোগ্যতা *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="আপনার শিক্ষাগত যোগ্যতা লিখুন"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.education}
                      onChange={(e) => setAdmissionForm({...admissionForm, education: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">সেশন</label>
                    <input 
                      type="text" 
                      placeholder="যেমন: ২০২৪-২৫"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.session}
                      onChange={(e) => setAdmissionForm({...admissionForm, session: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">বোর্ড</label>
                    <input 
                      type="text" 
                      placeholder="যেমন: কুমিল্লা"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.board}
                      onChange={(e) => setAdmissionForm({...admissionForm, board: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">রোল নম্বর</label>
                    <input 
                      type="text" 
                      placeholder="আপনার রোল নম্বর লিখুন"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.roll}
                      onChange={(e) => setAdmissionForm({...admissionForm, roll: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">GPA</label>
                    <input 
                      type="text" 
                      placeholder="যেমন: ৫.০০"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.gpa}
                      onChange={(e) => setAdmissionForm({...admissionForm, gpa: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-[0.9rem] font-bold text-slate-700">কোর্স নির্বাচন করুন *</label>
                    <select 
                      required
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all bg-white"
                      value={admissionForm.course}
                      onChange={(e) => setAdmissionForm({...admissionForm, course: e.target.value})}
                    >
                      <option value="">কোর্স পছন্দ করুন</option>
                      {safeCourses.map((c, index) => (
                        <option key={c?.id || index} value={c?.name || ""}>{c?.name || "কোর্স"}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-4 md:col-span-2">
                    <label className="block text-[0.9rem] font-bold text-slate-700">বর্তমান ঠিকানা *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="আপনার পূর্ণ ঠিকানা লিখুন"
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all"
                      value={admissionForm.address}
                      onChange={(e) => setAdmissionForm({...admissionForm, address: e.target.value})}
                    />
                  </div>
                  <div className="space-y-4 md:col-span-2">
                    <label className="block text-[0.9rem] font-bold text-slate-700">শিক্ষার্থীর ছবি / প্রয়োজনীয় ডকুমেন্ট (ঐচ্ছিক)</label>
                    <div className="relative group">
                      <div className={`w-full h-48 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center overflow-hidden ${photoPreview ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-slate-50 hover:border-emerald-400'}`}>
                        {photoPreview ? (
                          photoPreview.startsWith('data:application/pdf') ? (
                            <div className="flex flex-col items-center gap-2">
                              <div className="p-4 bg-red-100 text-red-600 rounded-2xl">
                                <ClipboardList className="h-12 w-12" />
                              </div>
                              <p className="text-sm font-bold text-slate-600">PDF Document Selected</p>
                            </div>
                          ) : (
                            <img src={photoPreview} alt="Preview" className="w-full h-full object-contain" />
                          )
                        ) : (
                          <div className="text-center p-6">
                            <Upload className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                            <p className="text-sm font-bold text-slate-500">ছবি বা ডকুমেন্ট আপলোড করতে ক্লিক করুন</p>
                            <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">JPG, PNG or PDF (Max 2MB)</p>
                          </div>
                        )}
                        <input 
                          type="file" 
                          accept="image/*,.pdf"
                          onChange={handleFileChange}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                      </div>
                      {photoPreview && (
                        <button 
                          type="button"
                          onClick={() => {
                            setPhotoPreview(null);
                            setAdmissionForm(prev => ({ ...prev, photo_url: "" }));
                          }}
                          className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-all"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4 md:col-span-2">
                    <label className="block text-[0.9rem] font-bold text-slate-700">আপনার বার্তা (ঐচ্ছিক)</label>
                    <textarea 
                      placeholder="আপনার যদি কোন কিছু বলার থাকে তবে এখানে লিখুন"
                      rows={3}
                      className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 outline-none transition-all resize-none"
                      value={admissionForm.message}
                      onChange={(e) => setAdmissionForm({...admissionForm, message: e.target.value})}
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full py-4 bg-[var(--primary)] text-white rounded-2xl font-bold text-[1.1rem] hover:bg-[var(--primary-dark)] transition-all shadow-lg shadow-[var(--primary)]/20 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      প্রসেসিং হচ্ছে...
                    </>
                  ) : (
                    <>📝 আবেদন জমা দিন</>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact-info" className="py-20 px-6 bg-[#0a2e18] text-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-[var(--secondary)] text-[0.9rem] font-bold uppercase tracking-widest mb-2">যোগাযোগ করুন</p>
            <h2 className="text-[2.2rem] font-bold text-white">আমাদের সাথে <span className="text-[var(--secondary)]">যোগাযোগ</span></h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white/5 border border-white/10 p-8 rounded-2xl text-center">
              <div className="w-12 h-12 bg-[var(--secondary)]/20 text-[var(--secondary)] rounded-xl flex items-center justify-center mx-auto mb-5">
                <MapPin className="w-6 h-6" />
              </div>
              <h4 className="text-[1.05rem] font-bold mb-3">ঠিকানা</h4>
              <p className="text-white/75 text-[0.9rem] leading-relaxed">
                {settings?.address}
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 p-8 rounded-2xl text-center">
              <div className="w-12 h-12 bg-[var(--secondary)]/20 text-[var(--secondary)] rounded-xl flex items-center justify-center mx-auto mb-5">
                <Phone className="w-6 h-6" />
              </div>
              <h4 className="text-[1.05rem] font-bold mb-3">ফোন নম্বর</h4>
              <p className="text-white/80 text-[1rem] font-bold tabular-nums">{settings?.phone}</p>
            </div>

            <div className="bg-white/5 border border-white/10 p-8 rounded-2xl text-center">
              <div className="w-12 h-12 bg-[var(--secondary)]/20 text-[var(--secondary)] rounded-xl flex items-center justify-center mx-auto mb-5">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h4 className="text-[1.05rem] font-bold mb-3">WHATSAPP</h4>
              <p className="text-white/80 text-[1rem] font-bold tabular-nums">
                {settings.portfolioContent.whatsapp || settings?.phone}
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 p-8 rounded-2xl text-center">
              <div className="w-12 h-12 bg-[var(--secondary)]/20 text-[var(--secondary)] rounded-xl flex items-center justify-center mx-auto mb-5">
                <Clock className="w-6 h-6" />
              </div>
              <h4 className="text-[1.05rem] font-bold mb-3">ক্লাসের সময়</h4>
              <p className="text-white/80 text-[1rem] font-bold mb-1">
                {settings.portfolioContent.classDaysText}
              </p>
              <p className="text-white/70 text-[0.9rem]">
                {settings.portfolioContent.classTimeNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-[#051a0e] text-white pt-16 pb-8 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            <div className="space-y-6">
              <div className="font-rajdhani text-[1.5rem] font-bold text-[var(--secondary)] tracking-wider uppercase">
                {settings?.instituteName || "Life English Care"}
              </div>
              <p className="text-white/65 text-[0.92rem] leading-relaxed">
                {settings.portfolioContent.footerBio}
              </p>
              <div className="flex gap-3">
                <a
                  href={settings.portfolioContent.facebookUrl || "#"}
                  target={settings.portfolioContent.facebookUrl ? "_blank" : undefined}
                  rel={settings.portfolioContent.facebookUrl ? "noopener noreferrer" : undefined}
                  className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-[var(--secondary)] hover:text-[#0c3d23] transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href={settings.portfolioContent.instagramUrl || "#"}
                  target={settings.portfolioContent.instagramUrl ? "_blank" : undefined}
                  rel={settings.portfolioContent.instagramUrl ? "noopener noreferrer" : undefined}
                  className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-[var(--secondary)] hover:text-[#0c3d23] transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href={settings.portfolioContent.youtubeUrl || "#"}
                  target={settings.portfolioContent.youtubeUrl ? "_blank" : undefined}
                  rel={settings.portfolioContent.youtubeUrl ? "noopener noreferrer" : undefined}
                  className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-[var(--secondary)] hover:text-[#0c3d23] transition-colors"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="text-[1.05rem] font-bold mb-5 text-white">প্রয়োজনীয় লিংক</h4>
              <ul className="space-y-3 text-white/65 text-[0.92rem]">
                <li><a href="#about" className="hover:text-[var(--secondary)] transition-colors">শিক্ষক পরিচিতি</a></li>
                <li><a href="#courses" className="hover:text-[var(--secondary)] transition-colors">আমাদের কোর্সসমূহ</a></li>
                <li><a href="#batch" className="hover:text-[var(--secondary)] transition-colors">ব্যাচ ও সময়সূচী</a></li>
                <li><a href="#admission" className="hover:text-[var(--secondary)] transition-colors">অনলাইন ভর্তি</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-[1.05rem] font-bold mb-5 text-white">যোগাযোগ</h4>
              <ul className="space-y-3 text-white/65 text-[0.92rem]">
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[var(--secondary)] shrink-0 mt-1" />
                  <span>{settings?.address}</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[var(--secondary)] shrink-0" />
                  <span className="tabular-nums">{settings?.phone}</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[var(--secondary)] shrink-0" />
                  <span>{settings?.email}</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[1.05rem] font-bold mb-5 text-white">অফিস সময়</h4>
              <ul className="space-y-3 text-white/65 text-[0.92rem]">
                <li className="flex justify-between gap-3">
                  <span>শনিবার - বৃহস্পতিবার:</span>
                  <span className="tabular-nums">{settings.portfolioContent.officeHoursText}</span>
                </li>
                <li className="flex justify-between text-[var(--secondary)]">
                  <span>{settings.portfolioContent.officeClosedDay}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-white/10 text-center text-white/45 text-[0.85rem]">
            <p className="mb-1.5">© {new Date().getFullYear()} {settings?.instituteName || "Life English Care"} — {settings.portfolioContent.teacherName} কর্তৃক পরিচালিত</p>
            <p className="tabular-nums">Govt. Reg. No: {settings.portfolioContent.regNo} | TICTB/BTEB অনুমোদিত | Institute Code: {settings.portfolioContent.instituteCode}</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a 
        href={`https://wa.me/88${String(settings.portfolioContent.whatsapp || settings?.phone || "01707581180").replace(/[^0-9]/g, '')}?text=${encodeURIComponent("আসসালামু আলাইকুম, আমি আপনাদের কোর্স সম্পর্কে জানতে চাই।")}`}
        target="_blank" 
        rel="noopener noreferrer"
        className="wa-float"
        title="WhatsApp Us"
      >
        <svg className="w-8 h-8 text-white fill-current" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      </a>
    </div>
  );
}
