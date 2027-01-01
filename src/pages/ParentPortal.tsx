import React, { useState, FormEvent } from "react";
import { User, Lock, Calendar, CreditCard, BookOpen, LogOut, Loader2 } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { toast } from "sonner";

export default function ParentPortal() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [phone, setPhone] = useState("");
  const [student, setStudent] = useState<any>(null);
  const [recentHomework, setRecentHomework] = useState<any[]>([]);
  const [attendanceRate, setAttendanceRate] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const loadChildExtras = async (s: any) => {
    try {
      const [hwResp, attResp] = await Promise.all([
        s.course_id
          ? supabase
              .from("homework")
              .select("id, title, due_date")
              .eq("course_id", s.course_id)
              .order("created_at", { ascending: false })
              .limit(3)
          : Promise.resolve({ data: [] }),
        supabase
          .from("attendance")
          .select("status")
          .eq("student_id", s.student_id),
      ]);

      setRecentHomework(hwResp.data || []);
      const records = attResp.data || [];
      if (records.length > 0) {
        const present = records.filter(
          (r: any) => r.status === "present" || r.status === "Present"
        ).length;
        setAttendanceRate(Math.round((present / records.length) * 100));
      } else {
        setAttendanceRate(null);
      }
    } catch {
      // Non-fatal
    }
  };

  React.useEffect(() => {
    const checkSession = async () => {
      const sessionStr = localStorage.getItem("studentSession");
      if (!sessionStr) return;
      try {
        const session = JSON.parse(sessionStr);
        if (session.role === "parent") {
          const { data, error } = await supabase
            .from("students")
            .select("*")
            .eq("student_id", session.studentId)
            .single();

          if (!error && data) {
            setStudent(data);
            setIsLoggedIn(true);
            loadChildExtras(data);
          }
        }
      } catch {
        // ignore invalid session json
      }
    };
    checkSession();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("studentSession");
    setIsLoggedIn(false);
    setStudent(null);
    setRecentHomework([]);
    setAttendanceRate(null);
    toast.success("Logged out from Parent Portal");
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .eq("student_id", studentId.trim())
        .eq("mobile", phone.trim())
        .single();

      if (error || !data) {
        toast.error("Invalid Student ID or Mobile Number");
      } else {
        setStudent(data);
        setIsLoggedIn(true);
        loadChildExtras(data);
        toast.success("Welcome to Parent Portal");
      }
    } catch {
      toast.error("An error occurred during login");
    } finally {
      setLoading(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto mt-8 bg-white rounded-2xl border border-[var(--border)] overflow-hidden">
        <div className="bg-gradient-to-r from-[#0e4a2b] to-[#177041] text-white p-7 text-center">
          <div className="h-12 w-12 bg-white/15 border border-white/20 text-white rounded-xl flex items-center justify-center mx-auto mb-3">
            <User className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-display font-bold">Parent Portal</h2>
          <p className="text-xs text-emerald-100/90 mt-1">
            Sign in with your child's ID and registered mobile number.
          </p>
        </div>

        <form onSubmit={handleLogin} className="p-7 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              Student ID
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-light)]" />
              <input
                type="text"
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="input-premium pl-10 tabular-nums"
                placeholder="e.g. 2026001"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              Registered Mobile Number
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-light)]" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-premium pl-10 tabular-nums"
                placeholder="e.g. 01711000000"
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Verifying..." : "Access Portal"}
          </button>
        </form>
      </div>
    );
  }

  const totalFee = Number(student.fee) || 0;
  const totalPaid = Number(student.paid_amount) || 0;
  const currentDue =
    typeof student.due_amount === "number"
      ? student.due_amount
      : Math.max(0, totalFee - totalPaid);

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-8">
      {/* Forest Green Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#0e4a2b] to-[#197545] text-white p-6 rounded-2xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-white text-[#0e4a2b] flex items-center justify-center font-display font-bold text-xl shrink-0">
            {student.name?.[0]?.toUpperCase() || "S"}
          </div>
          <div>
            <h2 className="text-lg font-display font-bold">{student.name}</h2>
            <p className="text-xs text-emerald-100/90 tabular-nums mt-0.5">
              ID {student.student_id} · {student.course || "Course"} · Batch {student.batch || "—"}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-medium rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Attendance */}
        <div className="bg-white p-6 rounded-2xl border border-[var(--border)] border-t-[3px] border-t-primary">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-9 w-9 bg-primary text-white rounded-lg flex items-center justify-center">
              <Calendar className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-[#0e4a2b]">Attendance</h3>
          </div>
          <div className="flex items-end gap-2 mb-3">
            <span className="text-3xl font-display font-bold text-[#0e4a2b] tabular-nums">
              {attendanceRate !== null ? `${attendanceRate}%` : "—"}
            </span>
            <span className="text-xs text-[var(--text-muted)] mb-1">
              {attendanceRate !== null ? "Present" : "No records yet"}
            </span>
          </div>
          <div className="w-full bg-[#dff0e5] rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-primary h-2.5 rounded-full transition-all"
              style={{ width: `${attendanceRate ?? 0}%` }}
            />
          </div>
          <p className="text-xs text-[var(--text-light)] mt-3">Batch: {student.batch || "—"}</p>
        </div>

        {/* Fees */}
        <div className="bg-white p-6 rounded-2xl border border-[var(--border)] border-t-[3px] border-t-primary">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-9 w-9 bg-primary text-white rounded-lg flex items-center justify-center">
              <CreditCard className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-[#0e4a2b]">Fees & Dues</h3>
          </div>
          <div className="space-y-2.5">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-muted)]">Total Course Fee</span>
              <span className="font-medium text-[var(--text-main)] tabular-nums">
                ৳{totalFee.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-muted)]">Total Paid</span>
              <span className="font-semibold text-primary tabular-nums">
                ৳{totalPaid.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-sm pt-2.5 border-t border-[var(--border)]">
              <span className="font-medium text-[var(--text-main)]">Current Due</span>
              <span
                className={`font-bold tabular-nums ${
                  currentDue > 0 ? "text-rose-600" : "text-primary"
                }`}
              >
                ৳{currentDue.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Homework */}
        <div className="bg-white p-6 rounded-2xl border border-[var(--border)] border-t-[3px] border-t-primary">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-9 w-9 bg-primary text-white rounded-lg flex items-center justify-center">
              <BookOpen className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-[#0e4a2b]">Recent Homework</h3>
          </div>
          {recentHomework.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-4">No recent homework posted.</p>
          ) : (
            <div className="space-y-2.5">
              {recentHomework.map((hw) => (
                <div
                  key={hw.id}
                  className="p-3 bg-[var(--bg-main)] rounded-xl border border-[var(--border)]"
                >
                  <p className="text-sm font-medium text-[var(--text-main)]">{hw.title}</p>
                  {hw.due_date && (
                    <p className="text-xs text-[var(--text-light)] tabular-nums mt-0.5">
                      Due {hw.due_date}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
