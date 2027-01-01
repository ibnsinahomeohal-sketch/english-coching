import React, { useState, useEffect, FormEvent } from "react";
import { Link } from "react-router-dom";
import { Save, Upload, Phone, Mail, User, Loader2, Globe, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import ResetDemoDataButton from "../components/ResetDemoDataButton";
import { supabase, isPlaceholder } from "../lib/supabaseClient";
import { uploadImageToSupabase } from "../lib/storage";
import {
  AppSettingsData,
  DEFAULT_APP_SETTINGS,
  mergeAppSettings,
} from "../lib/portfolioDefaults";

export default function Settings() {
  const [settings, setSettings] = useState<AppSettingsData>(DEFAULT_APP_SETTINGS);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  useEffect(() => {
    if (isPlaceholder) return;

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
        console.error("Error fetching settings:", err);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (isPlaceholder) {
      toast.error("Supabase is not configured. Please check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
      return;
    }
    setIsSaving(true);

    try {
      const { error } = await supabase
        .from("app_settings")
        .upsert({ id: 1, settings_data: settings }, { onConflict: "id" });

      if (error) {
        toast.error("Failed to save settings: " + error.message);
      } else {
        toast.success("Settings saved to Supabase!");
      }
    } catch (err: any) {
      toast.error("Failed to save settings: " + (err.message || err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "logo" | "profilePhoto"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    try {
      const publicUrl = await uploadImageToSupabase(file, "settings");
      setSettings((prev) => ({ ...prev, [field]: publicUrl }));
      toast.success("Photo uploaded to Supabase Storage!");
    } catch (err: any) {
      toast.error("Failed to upload image: " + (err?.message || "Unknown error"));
    } finally {
      setIsUploadingImage(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#0e4a2b] via-[#14643a] to-[#1d7f4b] text-white p-6 rounded-2xl">
        <div>
          <h2 className="text-xl font-display font-bold">Settings</h2>
          <p className="text-sm text-emerald-50/85 mt-0.5">
            Manage core institute branding, contact details, and system preferences.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <ResetDemoDataButton />
          <button
            onClick={handleSave}
            disabled={isSaving || isUploadingImage}
            className="px-5 py-2.5 bg-white text-[#0e4a2b] hover:bg-emerald-50 text-sm font-semibold rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {isSaving || isUploadingImage ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {isUploadingImage ? "Uploading..." : isSaving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </div>

      {/* Dedicated Portfolio Editor Link */}
      <Link
        to="/admin/portfolio"
        className="bg-[#d6ebde] border border-[#b2d8c0] hover:border-primary/50 rounded-2xl p-5 flex items-center justify-between gap-4 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-display font-bold text-[#0e4a2b]">
              Portfolio Edit & Update moved to its own page
            </h3>
            <p className="text-xs text-[#2b523d] mt-0.5">
              Edit hero, notice bar, teacher profile, gallery photos, courses, batches, and publish new posts.
            </p>
          </div>
        </div>
        <span className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-white bg-primary px-3.5 py-2 rounded-xl whitespace-nowrap shrink-0">
          Open Portfolio Editor <ArrowRight className="h-4 w-4" />
        </span>
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Branding */}
        <div className="bg-white p-6 rounded-2xl border border-[var(--border)] space-y-5">
          <h3 className="text-base font-display font-bold text-[var(--text-main)] border-b border-[var(--border)] pb-3">
            Branding
          </h3>

          <div className="flex items-center gap-4">
            <label className="h-16 w-16 rounded-xl border-2 border-dashed border-[var(--border-strong)] flex items-center justify-center bg-[var(--bg-main)] overflow-hidden cursor-pointer shrink-0">
              {settings.logo ? (
                <img src={settings.logo} alt="Logo" className="w-full h-full object-contain" />
              ) : (
                <Upload className="h-5 w-5 text-[var(--text-light)]" />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, "logo")}
                className="hidden"
              />
            </label>
            <div className="text-sm">
              <p className="font-medium text-[var(--text-main)]">Institute Logo</p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Click the box to upload a logo image.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <label className="h-16 w-16 rounded-full border-2 border-dashed border-[var(--border-strong)] flex items-center justify-center bg-[var(--bg-main)] overflow-hidden cursor-pointer shrink-0">
              {settings.profilePhoto ? (
                <img
                  src={settings.profilePhoto}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="h-5 w-5 text-[var(--text-light)]" />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, "profilePhoto")}
                className="hidden"
              />
            </label>
            <div className="text-sm">
              <p className="font-medium text-[var(--text-main)]">Admin Profile Photo</p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Used across internal dashboards.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              Institute Name
            </label>
            <input
              type="text"
              value={settings.instituteName}
              onChange={(e) => setSettings({ ...settings, instituteName: e.target.value })}
              className="input-premium"
              placeholder="e.g. LIFE ENGLISH CARE"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              Institute Address
            </label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="input-premium"
              placeholder="Campus address"
            />
          </div>
        </div>

        {/* Contact Details */}
        <div className="bg-white p-6 rounded-2xl border border-[var(--border)] space-y-5">
          <h3 className="text-base font-display font-bold text-[var(--text-main)] border-b border-[var(--border)] pb-3">
            Contact Details
          </h3>

          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              Phone / WhatsApp Number
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-light)]" />
              <input
                type="tel"
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="input-premium pl-10 tabular-nums"
                placeholder="01XXX-XXXXXX"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-light)]" />
              <input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="input-premium pl-10"
                placeholder="admin@example.com"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border)]">
            <h4 className="text-sm font-semibold text-[var(--text-main)] mb-1">
              Security & Password
            </h4>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-3">
              Admin authentication passwords are managed securely through Supabase Auth.
            </p>
            <button
              onClick={(e) => {
                e.preventDefault();
                toast.info("Password change is managed through Supabase Auth.");
              }}
              className="btn-secondary"
            >
              Manage Password Info
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
