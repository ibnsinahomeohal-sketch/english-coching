import { useState, useEffect, FormEvent } from "react";
import { UserPlus, Users, MessageCircle, Shield, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PageHero } from "../components/PageHero";
import { supabase } from "../lib/supabaseClient";

export default function Teachers() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<any>(null);
  const [newTeacher, setNewTeacher] = useState({ name: "", phone: "", subject: "Spoken English" });

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("teachers")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        if (error.code === "PGRST116" || error.message.includes("does not exist")) {
          console.warn("Teachers table might not exist yet.");
          setTeachers([]);
        } else {
          throw error;
        }
      } else {
        setTeachers(data || []);
      }
    } catch (error: any) {
      console.error("Error fetching teachers:", error);
      toast.error("Failed to load teachers");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTeacher = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTeacher.name || !newTeacher.phone) return;

    setIsLoading(true);
    try {
      const generatedPassword = Math.random().toString(36).slice(-6).toUpperCase();
      const appUrl = window.location.origin;

      const { data, error } = await supabase
        .from("teachers")
        .insert([
          {
            name: newTeacher.name,
            phone: newTeacher.phone,
            subject: newTeacher.subject,
            password: generatedPassword,
            created_at: new Date().toISOString(),
          },
        ])
        .select();

      if (error) throw error;

      if (data) {
        setTeachers([data[0], ...teachers]);

        const message = `Hello ${newTeacher.name} Sir/Madam,\n\nYou have been added as a Teacher at Life English Care.\n\nApp Link: ${appUrl}\nUsername: ${newTeacher.phone}\nPassword: ${generatedPassword}\n\nPlease log in and update your password from Settings.`;
        const whatsappUrl = `https://wa.me/${newTeacher.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(message)}`;

        window.open(whatsappUrl, "_blank");

        setNewTeacher({ name: "", phone: "", subject: "Spoken English" });
        setShowAddForm(false);
        toast.success(`Teacher ${newTeacher.name} added and credentials prepared!`);
      }
    } catch (error: any) {
      console.error("Error adding teacher:", error);
      toast.error("Failed to add teacher. Make sure 'teachers' table exists.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: any) => {
    setIsLoading(true);
    try {
      const { error } = await supabase.from("teachers").delete().eq("id", id);
      if (error) throw error;

      setTeachers((prev) => prev.filter((t) => t.id !== id));
      setConfirmDeleteId(null);
      toast.success("Teacher removed successfully");
    } catch (error: any) {
      console.error("Error deleting teacher:", error);
      toast.error("Failed to remove teacher");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <PageHero
        title="Teacher Management"
        subtitle="Add faculty members and share login credentials via WhatsApp"
        icon={Users}
        badge={`${teachers.length} active`}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-display font-bold text-[var(--text-main)]">
            Active Faculty
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
            {teachers.length} teachers registered in Supabase
          </p>
        </div>

        {!showAddForm ? (
          <button onClick={() => setShowAddForm(true)} className="btn-primary w-fit">
            <UserPlus className="h-4 w-4" />
            Add New Teacher
          </button>
        ) : (
          <button onClick={() => setShowAddForm(false)} className="btn-secondary w-fit">
            Cancel
          </button>
        )}
      </div>

      {showAddForm ? (
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-[var(--border)] max-w-xl">
          <h3 className="text-lg font-display font-bold text-[var(--text-main)] mb-1">
            Add New Teacher
          </h3>
          <p className="text-sm text-[var(--text-muted)] mb-6">
            A password will be generated automatically and shared on WhatsApp.
          </p>

          <form onSubmit={handleAddTeacher} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={newTeacher.name}
                onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })}
                className="input-premium"
                placeholder="e.g. Arifur Rahman"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                WhatsApp Number (Username)
              </label>
              <input
                type="tel"
                required
                value={newTeacher.phone}
                onChange={(e) => setNewTeacher({ ...newTeacher, phone: e.target.value })}
                className="input-premium tabular-nums"
                placeholder="e.g. 01711000000"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
                Assigned Subject / Course
              </label>
              <select
                value={newTeacher.subject}
                onChange={(e) => setNewTeacher({ ...newTeacher, subject: e.target.value })}
                className="input-premium"
              >
                <option>Spoken English</option>
                <option>SSC/HSC English</option>
                <option>Writing</option>
                <option>Kids English</option>
                <option>IELTS Preparation</option>
              </select>
            </div>

            <div className="bg-[var(--primary-soft)] border border-primary/15 rounded-xl p-4 flex gap-3 items-start">
              <Shield className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <p className="text-xs text-[var(--text-main)] leading-relaxed">
                Clicking Save & Send opens WhatsApp with the teacher's username and auto-generated password.
              </p>
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full">
              <MessageCircle className="h-4 w-4" />
              Save & Send via WhatsApp
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[var(--border)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0e4a2b] text-white">
                  <th className="px-6 py-3.5 text-xs font-semibold">Teacher</th>
                  <th className="px-6 py-3.5 text-xs font-semibold">Phone</th>
                  <th className="px-6 py-3.5 text-xs font-semibold">Subject</th>
                  <th className="px-6 py-3.5 text-xs font-semibold">Added On</th>
                  <th className="px-6 py-3.5 text-xs font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {isLoading && teachers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <Loader2 className="h-6 w-6 text-primary animate-spin mx-auto mb-2" />
                      <p className="text-sm text-[var(--text-muted)]">Loading teachers...</p>
                    </td>
                  </tr>
                ) : teachers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <Users className="h-8 w-8 text-primary/40 mx-auto mb-2" />
                      <p className="text-sm text-[var(--text-muted)]">No teachers added yet.</p>
                    </td>
                  </tr>
                ) : (
                  teachers.map((teacher) => (
                    <tr key={teacher.id} className="hover:bg-[#eef7f1] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-primary text-white flex items-center justify-center font-semibold text-sm shrink-0">
                            {teacher.name?.charAt(0)?.toUpperCase() || "T"}
                          </div>
                          <span className="font-semibold text-sm text-[var(--text-main)]">
                            {teacher.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-[var(--text-muted)] tabular-nums">
                        {teacher.phone}
                      </td>
                      <td className="px-6 py-4 text-sm text-[var(--text-main)]">
                        {teacher.subject}
                      </td>
                      <td className="px-6 py-4 text-sm text-[var(--text-light)] tabular-nums">
                        {teacher.created_at
                          ? new Date(teacher.created_at).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {confirmDeleteId === teacher.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => handleDelete(teacher.id)}
                              className="px-2.5 py-1 text-xs font-medium bg-rose-600 text-white rounded-lg cursor-pointer"
                            >
                              Remove
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 text-xs text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] rounded-lg cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteId(teacher.id)}
                            className="text-[var(--text-light)] hover:text-rose-600 transition-colors p-2 rounded-lg hover:bg-rose-50 cursor-pointer"
                            title="Remove Teacher"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
