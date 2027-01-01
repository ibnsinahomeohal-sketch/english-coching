import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Save,
  ExternalLink,
  Upload,
  Loader2,
  Plus,
  Trash2,
  Edit3,
  Image as ImageIcon,
  FileText,
  GraduationCap,
  Calendar,
  Phone,
  Sparkles,
  Check,
  X,
  ArrowRight,
  Globe,
} from "lucide-react";
import { toast } from "sonner";
import { supabase, isPlaceholder } from "../lib/supabaseClient";
import { uploadImageToSupabase } from "../lib/storage";
import {
  AppSettingsData,
  DEFAULT_APP_SETTINGS,
  DEFAULT_TEACHER_AVATAR,
  PortfolioPost,
  mergeAppSettings,
} from "../lib/portfolioDefaults";
import { cn } from "../lib/utils";

type TabKey =
  | "hero"
  | "teacher"
  | "posts"
  | "gallery"
  | "courses"
  | "contact";

const TABS: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { key: "hero", label: "Hero & Notice", icon: Globe },
  { key: "teacher", label: "Teacher & Info", icon: GraduationCap },
  { key: "posts", label: "Posts & Updates", icon: FileText },
  { key: "gallery", label: "Gallery Photos", icon: ImageIcon },
  { key: "courses", label: "Courses & Batches", icon: Calendar },
  { key: "contact", label: "Contact & Footer", icon: Phone },
];

export default function PortfolioEditor() {
  const [settings, setSettings] = useState<AppSettingsData>(DEFAULT_APP_SETTINGS);
  const [activeTab, setActiveTab] = useState<TabKey>("hero");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  // Post composer state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postDraft, setPostDraft] = useState<Omit<PortfolioPost, "id">>({
    title: "",
    category: "নোটিশ",
    date: new Date().toISOString().slice(0, 10),
    content: "",
    image: "",
  });
  const [confirmDeletePostId, setConfirmDeletePostId] = useState<string | null>(null);

  useEffect(() => {
    if (isPlaceholder) {
      setIsLoading(false);
      return;
    }

    const fetchSettings = async () => {
      try {
        const { data, error } = await supabase
          .from("app_settings")
          .select("settings_data")
          .eq("id", 1)
          .single();

        if (error && error.code !== "PGRST116") throw error;
        if (data?.settings_data) {
          setSettings(mergeAppSettings(data.settings_data));
        }
      } catch (err: any) {
        console.error("Error loading portfolio settings:", err);
        toast.error("Failed to load portfolio data from Supabase");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const updateTop = <K extends keyof AppSettingsData>(key: K, value: AppSettingsData[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setIsDirty(true);
  };

  const updatePC = <K extends keyof AppSettingsData["portfolioContent"]>(
    key: K,
    value: AppSettingsData["portfolioContent"][K]
  ) => {
    setSettings((prev) => ({
      ...prev,
      portfolioContent: {
        ...prev.portfolioContent,
        [key]: value,
      },
    }));
    setIsDirty(true);
  };

  const persistSettings = async (nextSettings: AppSettingsData, successMsg = "Portfolio updated and saved!") => {
    if (isPlaceholder) {
      toast.error("Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
      return;
    }
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("app_settings")
        .upsert({ id: 1, settings_data: nextSettings }, { onConflict: "id" });

      if (error) throw error;
      setIsDirty(false);
      toast.success(successMsg);
    } catch (err: any) {
      console.error("Error saving portfolio:", err);
      toast.error("Save failed: " + (err?.message || "Unknown error"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = () => persistSettings(settings);

  const handleUpload = async (
    file: File,
    folder: string,
    key: string,
    onDone: (url: string) => void
  ) => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB");
      return;
    }
    setUploadingKey(key);
    try {
      const url = await uploadImageToSupabase(file, folder);
      onDone(url);
      setIsDirty(true);
      toast.success("Image uploaded to Supabase Storage");
    } catch (err: any) {
      console.error("Upload failed:", err);
      toast.error("Upload failed: " + (err?.message || "Unknown error"));
    } finally {
      setUploadingKey(null);
    }
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postDraft.title.trim() || !postDraft.content.trim()) {
      toast.error("Please enter both a post title and content");
      return;
    }

    const currentPosts = Array.isArray(settings.portfolioContent.posts)
      ? settings.portfolioContent.posts
      : [];

    let updatedPosts: PortfolioPost[];
    if (editingPostId) {
      updatedPosts = currentPosts.map((p) =>
        p.id === editingPostId ? { ...postDraft, id: editingPostId } : p
      );
    } else {
      const newPost: PortfolioPost = {
        ...postDraft,
        id: `post-${Date.now()}`,
      };
      updatedPosts = [newPost, ...currentPosts];
    }

    const nextSettings: AppSettingsData = {
      ...settings,
      portfolioContent: {
        ...settings.portfolioContent,
        posts: updatedPosts,
      },
    };

    setSettings(nextSettings);
    setEditingPostId(null);
    setPostDraft({
      title: "",
      category: "নোটিশ",
      date: new Date().toISOString().slice(0, 10),
      content: "",
      image: "",
    });
    await persistSettings(
      nextSettings,
      editingPostId ? "Post updated on live portfolio!" : "New post published to portfolio!"
    );
  };

  const handleDeletePost = async (id: string) => {
    const updatedPosts = (settings.portfolioContent.posts || []).filter((p) => p.id !== id);
    const nextSettings: AppSettingsData = {
      ...settings,
      portfolioContent: {
        ...settings.portfolioContent,
        posts: updatedPosts,
      },
    };
    setSettings(nextSettings);
    setConfirmDeletePostId(null);
    await persistSettings(nextSettings, "Post deleted from portfolio");
  };

  const startEditPost = (post: PortfolioPost) => {
    setEditingPostId(post.id);
    setPostDraft({
      title: post.title,
      category: post.category,
      date: post.date,
      content: post.content,
      image: post.image || "",
    });
  };

  const pc = settings.portfolioContent;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-[var(--text-muted)]">
        <Loader2 className="h-7 w-7 animate-spin text-primary mb-3" />
        <p className="text-sm font-medium">Loading portfolio content...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Forest Green Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#0e4a2b] via-[#14643a] to-[#1d7f4b] text-white rounded-2xl p-6">
        <div>
          <h1 className="text-xl font-display font-bold">
            Portfolio Edit & Update
          </h1>
          <p className="text-sm text-emerald-50/85 mt-0.5">
            Update every section of your public website and publish new posts directly to Supabase.
            {isDirty && (
              <span className="ml-2 text-[#f5c451] font-medium">· Unsaved changes</span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-medium rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <ExternalLink className="h-4 w-4" />
            Live Site
          </Link>
          <button
            onClick={handleSave}
            disabled={isSaving || uploadingKey !== null}
            className="px-5 py-2.5 bg-white text-[#0e4a2b] hover:bg-emerald-50 text-sm font-semibold rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {isSaving || uploadingKey !== null ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {uploadingKey ? "Uploading..." : isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer",
                active
                  ? "bg-primary border-primary text-white shadow-sm"
                  : "bg-white border-[var(--border)] text-[var(--text-main)] hover:border-primary/40 hover:bg-[#eef7f1]"
              )}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
              {tab.key === "posts" && (pc.posts?.length || 0) > 0 && (
                <span className={cn("text-xs tabular-nums", active ? "text-emerald-100" : "text-[var(--text-muted)]")}>
                  · {pc.posts.length}
                </span>
              )}
              {tab.key === "gallery" && (pc.aboutImages?.length || 0) > 0 && (
                <span className={cn("text-xs tabular-nums", active ? "text-emerald-100" : "text-[var(--text-muted)]")}>
                  · {pc.aboutImages.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Hero & Notice */}
      {activeTab === "hero" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Notice & Govt Banner */}
            <div className="bg-white border border-[var(--border)] rounded-2xl p-6 space-y-4">
              <div className="border-b border-[var(--border)] pb-3">
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  Top Notice & Government Banner
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Shown across the very top of your public portfolio page.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Notice Label
                  </label>
                  <input
                    type="text"
                    value={pc.noticeBadge}
                    onChange={(e) => updatePC("noticeBadge", e.target.value)}
                    className="input-premium"
                    placeholder="সুখবর!"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Notice Bar Message
                  </label>
                  <input
                    type="text"
                    value={pc.noticeText}
                    onChange={(e) => updatePC("noticeText", e.target.value)}
                    className="input-premium"
                    placeholder="Latest batch announcement..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Approval Tag
                  </label>
                  <input
                    type="text"
                    value={pc.govtBadgeText}
                    onChange={(e) => updatePC("govtBadgeText", e.target.value)}
                    className="input-premium"
                    placeholder="Govt. Approved"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Registration No.
                  </label>
                  <input
                    type="text"
                    value={pc.regNo}
                    onChange={(e) => updatePC("regNo", e.target.value)}
                    className="input-premium tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Institute Code
                  </label>
                  <input
                    type="text"
                    value={pc.instituteCode}
                    onChange={(e) => updatePC("instituteCode", e.target.value)}
                    className="input-premium tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Approval Statement
                  </label>
                  <input
                    type="text"
                    value={pc.govtBannerText}
                    onChange={(e) => updatePC("govtBannerText", e.target.value)}
                    className="input-premium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Banner Slogan
                  </label>
                  <input
                    type="text"
                    value={pc.govtSlogan}
                    onChange={(e) => updatePC("govtSlogan", e.target.value)}
                    className="input-premium"
                  />
                </div>
              </div>
            </div>

            {/* Hero Copy */}
            <div className="bg-white border border-[var(--border)] rounded-2xl p-6 space-y-4">
              <div className="border-b border-[var(--border)] pb-3">
                <h2 className="text-base font-semibold text-[var(--text-main)]">Hero Content</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Institute / Main Title
                  </label>
                  <input
                    type="text"
                    value={settings.instituteName}
                    onChange={(e) => updateTop("instituteName", e.target.value)}
                    className="input-premium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                    Admission Button Text
                  </label>
                  <input
                    type="text"
                    value={pc.heroCtaText}
                    onChange={(e) => updatePC("heroCtaText", e.target.value)}
                    className="input-premium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Hero Subtitle
                </label>
                <textarea
                  rows={2}
                  value={pc.heroSubtitle}
                  onChange={(e) => updatePC("heroSubtitle", e.target.value)}
                  className="input-premium resize-none"
                />
              </div>

              {/* Hero Stats */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-medium text-[var(--text-muted)]">
                    Hero Highlight Numbers
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updatePC("heroStats", [
                        ...(pc.heroStats || []),
                        { value: "১০০+", label: "নতুন তথ্য" },
                      ])
                    }
                    className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add stat
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(pc.heroStats || []).map((st, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 p-2.5 bg-[var(--bg-main)] border border-[var(--border)] rounded-xl"
                    >
                      <input
                        type="text"
                        value={st.value}
                        onChange={(e) => {
                          const next = [...pc.heroStats];
                          next[idx] = { ...next[idx], value: e.target.value };
                          updatePC("heroStats", next);
                        }}
                        placeholder="Value"
                        className="w-24 px-2.5 py-1.5 bg-white border border-[var(--border-strong)] rounded-lg text-sm font-semibold tabular-nums outline-none focus:border-primary"
                      />
                      <input
                        type="text"
                        value={st.label}
                        onChange={(e) => {
                          const next = [...pc.heroStats];
                          next[idx] = { ...next[idx], label: e.target.value };
                          updatePC("heroStats", next);
                        }}
                        placeholder="Label"
                        className="flex-1 min-w-0 px-2.5 py-1.5 bg-white border border-[var(--border-strong)] rounded-lg text-sm outline-none focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updatePC(
                            "heroStats",
                            pc.heroStats.filter((_, i) => i !== idx)
                          )
                        }
                        className="p-1.5 text-[var(--text-light)] hover:text-rose-600 cursor-pointer"
                        title="Remove"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Hero Background Image */}
          <div className="bg-white border border-[var(--border)] rounded-2xl p-6 space-y-4 h-fit">
            <div className="border-b border-[var(--border)] pb-3">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Hero Background Photo
              </h2>
            </div>

            <div className="relative h-48 rounded-xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-main)] overflow-hidden flex items-center justify-center">
              {pc.heroImage ? (
                <img src={pc.heroImage} alt="Hero background" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center text-[var(--text-light)]">
                  <Upload className="h-6 w-6 mx-auto mb-1" />
                  <p className="text-xs">Upload cover photo</p>
                </div>
              )}
              <label className="absolute inset-0 cursor-pointer flex items-end justify-end p-2.5 bg-gradient-to-t from-black/40 via-transparent to-transparent">
                <span className="bg-white text-[var(--text-main)] text-xs font-medium px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                  {uploadingKey === "heroImage" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  Change
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleUpload(file, "settings", "heroImage", (url) =>
                        updatePC("heroImage", url)
                      );
                    }
                  }}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                Image Fit Mode
              </label>
              <select
                value={pc.heroBackgroundSize}
                onChange={(e) => updatePC("heroBackgroundSize", e.target.value)}
                className="input-premium"
              >
                <option value="cover">Cover (Recommended)</option>
                <option value="contain">Contain</option>
                <option value="auto">Auto</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Teacher & Info */}
      {activeTab === "teacher" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white border border-[var(--border)] rounded-2xl p-6 space-y-4 h-fit">
            <div className="border-b border-[var(--border)] pb-3">
              <h2 className="text-base font-semibold text-[var(--text-main)]">Director / Teacher Photo</h2>
            </div>
            <div className="flex flex-col items-center gap-4">
              <div className="w-32 h-32 rounded-full border-4 border-primary/20 overflow-hidden bg-[var(--bg-main)]">
                <img
                  src={settings.teacherPhoto || DEFAULT_TEACHER_AVATAR}
                  alt="Teacher"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_TEACHER_AVATAR;
                  }}
                />
              </div>
              <label className="btn-secondary cursor-pointer">
                {uploadingKey === "teacherPhoto" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                Upload Teacher Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleUpload(file, "settings", "teacherPhoto", (url) =>
                        updateTop("teacherPhoto", url)
                      );
                    }
                  }}
                />
              </label>
            </div>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                  Teacher Name
                </label>
                <input
                  type="text"
                  value={pc.teacherName}
                  onChange={(e) => updatePC("teacherName", e.target.value)}
                  className="input-premium"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                  Academic Degree
                </label>
                <input
                  type="text"
                  value={pc.teacherDegree}
                  onChange={(e) => updatePC("teacherDegree", e.target.value)}
                  className="input-premium"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                  Designation / Institution
                </label>
                <textarea
                  rows={2}
                  value={pc.teacherRole}
                  onChange={(e) => updatePC("teacherRole", e.target.value)}
                  className="input-premium resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                  Certificate Note
                </label>
                <input
                  type="text"
                  value={pc.teacherCertNote}
                  onChange={(e) => updatePC("teacherCertNote", e.target.value)}
                  className="input-premium"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white border border-[var(--border)] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  About Section & Promises
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Add, edit, or remove the key points displayed beside the teacher card.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updatePC("promises", [
                    ...(pc.promises || []),
                    { icon: "✅", title: "নতুন শিরোনাম", text: "এখানে বিস্তারিত বিবরণ লিখুন।" },
                  ])
                }
                className="btn-secondary py-2 px-3 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Add Point
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                Section Heading
              </label>
              <input
                type="text"
                value={pc.aboutTitle}
                onChange={(e) => updatePC("aboutTitle", e.target.value)}
                className="input-premium"
              />
            </div>

            <div className="space-y-3">
              {(pc.promises || []).map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border)] space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      value={item.icon}
                      onChange={(e) => {
                        const next = [...pc.promises];
                        next[idx] = { ...next[idx], icon: e.target.value };
                        updatePC("promises", next);
                      }}
                      className="w-12 text-center py-2 bg-white border border-[var(--border-strong)] rounded-lg text-base outline-none focus:border-primary"
                    />
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const next = [...pc.promises];
                        next[idx] = { ...next[idx], title: e.target.value };
                        updatePC("promises", next);
                      }}
                      placeholder="Point title"
                      className="flex-1 px-3 py-2 bg-white border border-[var(--border-strong)] rounded-lg text-sm font-semibold outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updatePC(
                          "promises",
                          pc.promises.filter((_, i) => i !== idx)
                        )
                      }
                      className="p-2 text-[var(--text-light)] hover:text-rose-600 cursor-pointer"
                      title="Remove point"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={item.text}
                    onChange={(e) => {
                      const next = [...pc.promises];
                      next[idx] = { ...next[idx], text: e.target.value };
                      updatePC("promises", next);
                    }}
                    placeholder="Description..."
                    className="w-full px-3 py-2 bg-white border border-[var(--border-strong)] rounded-lg text-sm outline-none focus:border-primary resize-none"
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                Free Books / Guarantee Box Text
              </label>
              <textarea
                rows={2}
                value={pc.guaranteeText}
                onChange={(e) => updatePC("guaranteeText", e.target.value)}
                className="input-premium resize-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Posts & Updates */}
      {activeTab === "posts" && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Create / Edit Post Form */}
          <form
            onSubmit={handlePostSubmit}
            className="lg:col-span-2 bg-white border border-[var(--border)] rounded-2xl p-6 space-y-4 h-fit"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {editingPostId ? "Edit Post" : "Create New Post"}
              </h2>
              {editingPostId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingPostId(null);
                    setPostDraft({
                      title: "",
                      category: "নোটিশ",
                      date: new Date().toISOString().slice(0, 10),
                      content: "",
                      image: "",
                    });
                  }}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                Post Title *
              </label>
              <input
                type="text"
                required
                value={postDraft.title}
                onChange={(e) => setPostDraft({ ...postDraft, title: e.target.value })}
                className="input-premium"
                placeholder="e.g. নতুন স্পোকেন ব্যাচে ভর্তি চলছে"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Category
                </label>
                <select
                  value={postDraft.category}
                  onChange={(e) => setPostDraft({ ...postDraft, category: e.target.value })}
                  className="input-premium"
                >
                  <option value="নোটিশ">নোটিশ</option>
                  <option value="নতুন ব্যাচ">নতুন ব্যাচ</option>
                  <option value="সাফল্য">সাফল্য</option>
                  <option value="ইভেন্ট">ইভেন্ট</option>
                  <option value="আপডেট">আপডেট</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Date
                </label>
                <input
                  type="date"
                  value={postDraft.date}
                  onChange={(e) => setPostDraft({ ...postDraft, date: e.target.value })}
                  className="input-premium tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                Post Content *
              </label>
              <textarea
                rows={4}
                required
                value={postDraft.content}
                onChange={(e) => setPostDraft({ ...postDraft, content: e.target.value })}
                className="input-premium resize-none"
                placeholder="Write the announcement or update for visitors..."
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                Cover Image (Optional)
              </label>
              {postDraft.image ? (
                <div className="relative h-36 rounded-xl overflow-hidden border border-[var(--border)]">
                  <img src={postDraft.image} alt="Post cover" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPostDraft({ ...postDraft, image: "" })}
                    className="absolute top-2 right-2 bg-white/95 text-rose-600 p-1.5 rounded-lg border border-[var(--border)] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 h-24 rounded-xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-main)] text-sm text-[var(--text-muted)] hover:border-primary hover:text-primary transition-colors cursor-pointer">
                  {uploadingKey === "postImage" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  Upload cover photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleUpload(file, "posts", "postImage", (url) =>
                          setPostDraft((prev) => ({ ...prev, image: url }))
                        );
                      }
                    }}
                  />
                </label>
              )}
            </div>

            <button
              type="submit"
              disabled={isSaving || uploadingKey === "postImage"}
              className="btn-primary w-full"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : editingPostId ? (
                <Check className="h-4 w-4" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              {editingPostId ? "Update Post" : "Publish Post"}
            </button>
          </form>

          {/* Published Posts List */}
          <div className="lg:col-span-3 bg-white border border-[var(--border)] rounded-2xl p-6 space-y-4">
            <div className="border-b border-[var(--border)] pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  Published Posts
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
                  {pc.posts?.length || 0} total posts shown on your public portfolio
                </p>
              </div>
            </div>

            {!pc.posts || pc.posts.length === 0 ? (
              <div className="py-16 text-center border border-dashed border-[var(--border-strong)] rounded-xl bg-[var(--bg-main)]">
                <Sparkles className="h-7 w-7 text-primary/40 mx-auto mb-2" />
                <p className="text-sm font-medium text-[var(--text-main)]">No posts published yet</p>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  Use the form on the left to publish notices, batch news, or student success updates.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {pc.posts.map((post) => (
                  <div key={post.id} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                    {post.image && (
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-24 h-20 rounded-xl object-cover border border-[var(--border)] shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[var(--text-muted)] tabular-nums">
                        {post.category} · {post.date}
                      </p>
                      <h3 className="text-sm font-semibold text-[var(--text-main)] mt-0.5">
                        {post.title}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-2">
                        {post.content}
                      </p>
                    </div>
                    <div className="flex items-start gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditPost(post)}
                        className="p-2 text-[var(--text-muted)] hover:text-primary hover:bg-[var(--bg-subtle)] rounded-lg cursor-pointer"
                        title="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      {confirmDeletePostId === post.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDeletePost(post.id)}
                            className="px-2 py-1 text-xs font-medium bg-rose-600 text-white rounded-lg cursor-pointer"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePostId(null)}
                            className="px-2 py-1 text-xs text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] rounded-lg cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeletePostId(post.id)}
                          className="p-2 text-[var(--text-muted)] hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Gallery Photos */}
      {activeTab === "gallery" && (
        <div className="bg-white border border-[var(--border)] rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Activity Gallery Photos
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
                {pc.aboutImages?.length || 0} photos uploaded to Supabase Storage
              </p>
            </div>
            <label className="btn-primary cursor-pointer w-fit">
              {uploadingKey === "gallery" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Add Gallery Photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleUpload(file, "settings", "gallery", (url) =>
                      updatePC("aboutImages", [...(pc.aboutImages || []), url])
                    );
                  }
                }}
              />
            </label>
          </div>

          {!pc.aboutImages || pc.aboutImages.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-[var(--border-strong)] rounded-xl bg-[var(--bg-main)]">
              <ImageIcon className="h-8 w-8 text-primary/40 mx-auto mb-2" />
              <p className="text-sm font-medium text-[var(--text-main)]">No gallery photos yet</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Upload classroom or event photos and click Save Changes.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {pc.aboutImages.map((img, idx) => (
                <div
                  key={idx}
                  className="group relative aspect-square rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--bg-main)]"
                >
                  <img
                    src={img}
                    alt={`Gallery ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updatePC(
                        "aboutImages",
                        pc.aboutImages.filter((_, i) => i !== idx)
                      )
                    }
                    className="absolute top-2 right-2 bg-white/95 text-rose-600 p-1.5 rounded-lg border border-[var(--border)] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Remove photo"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: Courses & Batches */}
      {activeTab === "courses" && (
        <div className="space-y-6">
          {/* Quick Links to Live Database Tables */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              to="/admin/courses"
              className="bg-white border border-[var(--border)] hover:border-primary/40 rounded-2xl p-5 flex items-center justify-between transition-colors"
            >
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-main)]">
                  Manage Main Courses & Batches
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  These live courses automatically sync to your public portfolio.
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-primary shrink-0" />
            </Link>
            <Link
              to="/admin/teachers"
              className="bg-white border border-[var(--border)] hover:border-primary/40 rounded-2xl p-5 flex items-center justify-between transition-colors"
            >
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-main)]">
                  Manage Faculty & Teachers
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Add or update teachers shown in the portal.
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-primary shrink-0" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Other Courses */}
            <div className="bg-white border border-[var(--border)] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  Other Courses Highlight List
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updatePC("otherCourses", [
                      ...(pc.otherCourses || []),
                      { code: "NEW", name: "New Course Name" },
                    ])
                  }
                  className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add course
                </button>
              </div>

              <div className="space-y-2.5">
                {(pc.otherCourses || []).map((course, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border)]"
                  >
                    <input
                      type="text"
                      value={course.code}
                      onChange={(e) => {
                        const next = [...pc.otherCourses];
                        next[idx] = { ...next[idx], code: e.target.value };
                        updatePC("otherCourses", next);
                      }}
                      className="w-20 px-2.5 py-1.5 bg-white border border-[var(--border-strong)] rounded-lg text-xs font-semibold text-center outline-none focus:border-primary"
                    />
                    <input
                      type="text"
                      value={course.name}
                      onChange={(e) => {
                        const next = [...pc.otherCourses];
                        next[idx] = { ...next[idx], name: e.target.value };
                        updatePC("otherCourses", next);
                      }}
                      className="flex-1 min-w-0 px-3 py-1.5 bg-white border border-[var(--border-strong)] rounded-lg text-sm outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updatePC(
                          "otherCourses",
                          pc.otherCourses.filter((_, i) => i !== idx)
                        )
                      }
                      className="p-1.5 text-[var(--text-light)] hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Batch Schedule Table */}
            <div className="bg-white border border-[var(--border)] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  Batch & Schedule Table
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updatePC("batches", [
                      ...(pc.batches || []),
                      { name: "নতুন ব্যাচ", time: "আলোচনা সাপেক্ষে" },
                    ])
                  }
                  className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add batch
                </button>
              </div>

              <div className="space-y-2.5">
                {(pc.batches || []).map((batch, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border)]"
                  >
                    <input
                      type="text"
                      value={batch.name}
                      onChange={(e) => {
                        const next = [...pc.batches];
                        next[idx] = { ...next[idx], name: e.target.value };
                        updatePC("batches", next);
                      }}
                      placeholder="Batch name"
                      className="w-32 px-3 py-1.5 bg-white border border-[var(--border-strong)] rounded-lg text-sm font-medium outline-none focus:border-primary"
                    />
                    <input
                      type="text"
                      value={batch.time}
                      onChange={(e) => {
                        const next = [...pc.batches];
                        next[idx] = { ...next[idx], time: e.target.value };
                        updatePC("batches", next);
                      }}
                      placeholder="Schedule time"
                      className="flex-1 min-w-0 px-3 py-1.5 bg-white border border-[var(--border-strong)] rounded-lg text-sm outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updatePC(
                          "batches",
                          pc.batches.filter((_, i) => i !== idx)
                        )
                      }
                      className="p-1.5 text-[var(--text-light)] hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: Contact & Footer */}
      {activeTab === "contact" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[var(--border)] rounded-2xl p-6 space-y-4">
            <div className="border-b border-[var(--border)] pb-3">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Logo & Contact Details
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl border border-[var(--border)] bg-[var(--bg-main)] flex items-center justify-center overflow-hidden shrink-0">
                {settings.logo ? (
                  <img src={settings.logo} alt="Logo" className="w-full h-full object-contain" />
                ) : (
                  <Upload className="h-5 w-5 text-[var(--text-light)]" />
                )}
              </div>
              <label className="btn-secondary cursor-pointer">
                {uploadingKey === "logo" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                Upload Logo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleUpload(file, "settings", "logo", (url) => updateTop("logo", url));
                    }
                  }}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={settings.phone}
                  onChange={(e) => updateTop("phone", e.target.value)}
                  className="input-premium tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  WhatsApp Number
                </label>
                <input
                  type="tel"
                  value={pc.whatsapp}
                  onChange={(e) => updatePC("whatsapp", e.target.value)}
                  placeholder={settings.phone || "017XXXXXXXX"}
                  className="input-premium tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => updateTop("email", e.target.value)}
                className="input-premium"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                Campus Address
              </label>
              <textarea
                rows={2}
                value={settings.address}
                onChange={(e) => updateTop("address", e.target.value)}
                className="input-premium resize-none"
              />
            </div>
          </div>

          <div className="bg-white border border-[var(--border)] rounded-2xl p-6 space-y-4">
            <div className="border-b border-[var(--border)] pb-3">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Schedule, Footer & Social Links
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Class Days
                </label>
                <input
                  type="text"
                  value={pc.classDaysText}
                  onChange={(e) => updatePC("classDaysText", e.target.value)}
                  className="input-premium"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Class Time Note
                </label>
                <input
                  type="text"
                  value={pc.classTimeNote}
                  onChange={(e) => updatePC("classTimeNote", e.target.value)}
                  className="input-premium"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Office Hours
                </label>
                <input
                  type="text"
                  value={pc.officeHoursText}
                  onChange={(e) => updatePC("officeHoursText", e.target.value)}
                  className="input-premium"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                  Closed Day Note
                </label>
                <input
                  type="text"
                  value={pc.officeClosedDay}
                  onChange={(e) => updatePC("officeClosedDay", e.target.value)}
                  className="input-premium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                Footer Short Description
              </label>
              <textarea
                rows={2}
                value={pc.footerBio}
                onChange={(e) => updatePC("footerBio", e.target.value)}
                className="input-premium resize-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3">
              <input
                type="url"
                value={pc.facebookUrl}
                onChange={(e) => updatePC("facebookUrl", e.target.value)}
                placeholder="Facebook page URL (optional)"
                className="input-premium"
              />
              <input
                type="url"
                value={pc.instagramUrl}
                onChange={(e) => updatePC("instagramUrl", e.target.value)}
                placeholder="Instagram URL (optional)"
                className="input-premium"
              />
              <input
                type="url"
                value={pc.youtubeUrl}
                onChange={(e) => updatePC("youtubeUrl", e.target.value)}
                placeholder="YouTube channel URL (optional)"
                className="input-premium"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
