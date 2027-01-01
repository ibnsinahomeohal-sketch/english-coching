import {
  Users,
  CreditCard,
  CalendarCheck,
  ArrowUpRight,
  Clock,
  BookOpen,
  FileQuestion,
  MessageSquare,
  Globe,
  UserPlus,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { toast } from "sonner";

interface CourseBreakdown {
  label: string;
  count: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    paidStudents: 0,
    pendingAdmissions: 0,
    totalRevenue: 0,
    totalDue: 0,
    activeBatches: 0,
  });
  const [courseBreakdown, setCourseBreakdown] = useState<CourseBreakdown[]>([]);
  const [recentStudents, setRecentStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const [studentsResp, pendingResp, batchesResp] = await Promise.all([
        supabase
          .from("students")
          .select("student_id, name, course, batch, paid_amount, due_amount, fee")
          .order("student_id", { ascending: false }),
        supabase.from("pending_admissions").select("*", { count: "exact", head: true }),
        supabase.from("batches").select("*", { count: "exact", head: true }),
      ]);

      if (studentsResp.error) {
        console.error("Dashboard students query error:", studentsResp.error);
        toast.error("Failed to load students: " + studentsResp.error.message);
      }

      const students = studentsResp.data || [];

      const revenue = students.reduce((acc, curr) => acc + (Number(curr.paid_amount) || 0), 0);
      const due = students.reduce((acc, curr) => {
        if (typeof curr.due_amount === "number") return acc + curr.due_amount;
        return acc + Math.max(0, (Number(curr.fee) || 0) - (Number(curr.paid_amount) || 0));
      }, 0);
      const paidStudents = students.filter((s) => (Number(s.paid_amount) || 0) > 0).length;

      // Group real enrolled students by course
      const courseMap = new Map<string, number>();
      students.forEach((s) => {
        const key = String(s.course || "Unassigned").trim() || "Unassigned";
        courseMap.set(key, (courseMap.get(key) || 0) + 1);
      });
      const breakdown: CourseBreakdown[] = Array.from(courseMap.entries())
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);

      setStats({
        totalStudents: students.length,
        paidStudents,
        pendingAdmissions: pendingResp.count || 0,
        totalRevenue: revenue,
        totalDue: due,
        activeBatches: batchesResp.count || 0,
      });
      setCourseBreakdown(breakdown);
      setRecentStudents(students.slice(0, 6));
    } catch (err) {
      console.error("Error fetching stats:", err);
      toast.error("Failed to load dashboard summary");
    } finally {
      setIsLoading(false);
    }
  };

  const maxCourseCount = Math.max(1, ...courseBreakdown.map((c) => c.count));

  const kpis = [
    {
      label: "Total Students",
      value: stats.totalStudents.toLocaleString(),
      sub: `${stats.paidStudents} with payment`,
      icon: Users,
      href: "/admin/students",
    },
    {
      label: "Pending Requests",
      value: stats.pendingAdmissions.toLocaleString(),
      sub: "Admission applications",
      icon: MessageSquare,
      href: "/admin/admissions-requests",
    },
    {
      label: "Collected Fees",
      value: `৳${stats.totalRevenue.toLocaleString()}`,
      sub: `৳${stats.totalDue.toLocaleString()} due`,
      icon: CreditCard,
      href: "/admin/fees",
    },
    {
      label: "Active Batches",
      value: stats.activeBatches.toLocaleString(),
      sub: "Running schedules",
      icon: Clock,
      href: "/admin/courses",
    },
  ];

  const quickActions = [
    { name: "Edit & Update Portfolio", sub: "Posts, hero, gallery & courses", href: "/admin/portfolio", icon: Globe },
    { name: "New Admission", sub: "Enroll a student directly", href: "/admin/admission", icon: UserPlus },
    { name: "Take Attendance", sub: "Mark today's batch presence", href: "/admin/attendance", icon: CalendarCheck },
    { name: "Collect Fees", sub: "Record student payments", href: "/admin/fees", icon: CreditCard },
    { name: "Assign Homework", sub: "Send tasks to batches", href: "/admin/homework", icon: BookOpen },
    { name: "Manage Exams", sub: "Create & grade assessments", href: "/admin/exams", icon: FileQuestion },
  ];

  return (
    <div className="space-y-6 pb-6">
      {/* Forest Green Overview Banner */}
      <div className="bg-gradient-to-r from-[#0e4a2b] via-[#14643a] to-[#1d7f4b] text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <p className="text-xs font-medium text-emerald-100/90">
            Life English Care · Admin Overview
          </p>
          <h1 className="text-2xl font-display font-bold tracking-tight mt-1">
            Institute Dashboard
          </h1>
          <p className="text-sm text-emerald-50/85 mt-1 tabular-nums">
            {stats.totalStudents} registered students · {stats.pendingAdmissions} pending requests · {stats.activeBatches} active batches
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/admin/portfolio"
            className="px-4 py-2.5 bg-white text-[#0e4a2b] text-sm font-semibold rounded-xl hover:bg-emerald-50 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Globe className="h-4 w-4" />
            Portfolio Edit
          </Link>
          <Link
            to="/admin/admission"
            className="px-4 py-2.5 bg-white/15 text-white border border-white/25 text-sm font-medium rounded-xl hover:bg-white/25 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-4 w-4" />
            New Admission
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((stat, idx) => {
          const isFeatured = idx === 2;
          return (
            <Link
              key={stat.label}
              to={stat.href}
              className={
                isFeatured
                  ? "bg-[#115532] text-white border border-[#0e4a2b] hover:bg-[#0e4a2b] rounded-2xl p-5 transition-colors flex flex-col justify-between gap-4"
                  : "bg-white border border-[var(--border)] border-t-[3px] border-t-primary hover:border-primary/40 rounded-2xl p-5 transition-colors flex flex-col justify-between gap-4"
              }
            >
              <div className="flex items-center justify-between">
                <span className={isFeatured ? "text-xs font-medium text-emerald-100" : "text-xs font-medium text-[var(--text-muted)]"}>
                  {stat.label}
                </span>
                <div
                  className={
                    isFeatured
                      ? "w-8 h-8 rounded-lg bg-white/15 text-[#f5c451] flex items-center justify-center"
                      : "w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center"
                  }
                >
                  <stat.icon className="h-4 w-4" />
                </div>
              </div>
              <div>
                <h3
                  className={
                    isFeatured
                      ? "text-2xl font-display font-bold text-white tabular-nums"
                      : "text-2xl font-display font-bold text-[#0e4a2b] tabular-nums"
                  }
                >
                  {isLoading ? "—" : stat.value}
                </h3>
                <p
                  className={
                    isFeatured
                      ? "text-xs text-[#f5c451] font-medium mt-1 tabular-nums"
                      : "text-xs text-[var(--text-muted)] mt-1 tabular-nums"
                  }
                >
                  {stat.sub}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Course Breakdown Chart + Recent Students */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-[var(--border)] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#eef7f1] border-b border-[var(--border)] flex items-center justify-between">
              <div>
                <h3 className="text-base font-display font-bold text-[#0e4a2b]">
                  Students by Course
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Live enrollment distribution from Supabase
                </p>
              </div>
              <span className="text-xs font-semibold text-white bg-primary px-2.5 py-1 rounded-lg tabular-nums">
                {stats.totalStudents} total
              </span>
            </div>

            <div className="p-6">
              {courseBreakdown.length === 0 ? (
                <div className="h-36 flex items-center justify-center text-sm text-[var(--text-muted)] border border-dashed border-[var(--border-strong)] rounded-xl bg-[var(--bg-main)]">
                  {isLoading ? "Loading enrollment data..." : "No enrolled students yet."}
                </div>
              ) : (
                <div className="space-y-4">
                  {courseBreakdown.map((item) => {
                    const widthPct = Math.max(8, Math.round((item.count / maxCourseCount) * 100));
                    return (
                      <div key={item.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-semibold text-[var(--text-main)] truncate">
                            {item.label}
                          </span>
                          <span className="text-xs font-semibold text-primary tabular-nums">
                            {item.count} {item.count === 1 ? "student" : "students"}
                          </span>
                        </div>
                        <div className="w-full h-3 bg-[#dff0e5] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#0e4a2b] to-[#1e8c52] rounded-full transition-all duration-300"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Registered Students Table */}
          <div className="bg-white border border-[var(--border)] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#eef7f1] border-b border-[var(--border)] flex items-center justify-between">
              <h3 className="text-base font-display font-bold text-[#0e4a2b]">
                Registered Students
              </h3>
              <Link
                to="/admin/students"
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
              >
                View all <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0e4a2b] text-white">
                    <th className="px-6 py-3 text-xs font-semibold">Student</th>
                    <th className="px-6 py-3 text-xs font-semibold">Course · Batch</th>
                    <th className="px-6 py-3 text-xs font-semibold text-right">Paid</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {recentStudents.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-6 py-10 text-center text-sm text-[var(--text-muted)]">
                        {isLoading ? "Loading students..." : "No students enrolled yet."}
                      </td>
                    </tr>
                  ) : (
                    recentStudents.map((s) => (
                      <tr key={s.student_id} className="hover:bg-[#eef7f1] transition-colors">
                        <td className="px-6 py-3.5">
                          <p className="text-sm font-semibold text-[var(--text-main)]">{s.name}</p>
                          <p className="text-xs text-[var(--text-light)] tabular-nums">{s.student_id}</p>
                        </td>
                        <td className="px-6 py-3.5 text-sm text-[var(--text-muted)]">
                          {s.course || "—"} {s.batch ? `· ${s.batch}` : ""}
                        </td>
                        <td className="px-6 py-3.5 text-sm font-bold text-primary text-right tabular-nums">
                          ৳{(Number(s.paid_amount) || 0).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Quick Actions + Map */}
        <div className="space-y-6">
          <div className="bg-white border border-[var(--border)] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#0e4a2b] text-white">
              <h3 className="text-base font-display font-bold">Quick Actions</h3>
              <p className="text-xs text-emerald-100/80 mt-0.5">Common admin shortcuts</p>
            </div>
            <div className="p-4 space-y-2">
              {quickActions.map((action) => (
                <Link
                  key={action.name}
                  to={action.href}
                  className="group flex items-center gap-3.5 p-3 rounded-xl bg-[#f3faf5] border border-[var(--border)] hover:bg-primary hover:border-primary hover:text-white transition-colors"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary text-white group-hover:bg-white group-hover:text-primary flex items-center justify-center shrink-0 transition-colors">
                    <action.icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold truncate">
                      {action.name}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] group-hover:text-emerald-100 truncate">
                      {action.sub}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-primary group-hover:text-white shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[var(--border)] rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 bg-[#eef7f1] border-b border-[var(--border)]">
              <h3 className="text-sm font-display font-bold text-[#0e4a2b]">
                Campus Location
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Chatarpaiya Bazar, Senbag, Noakhali
              </p>
            </div>
            <div className="p-4">
              <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-[var(--border)]">
                <iframe
                  title="Campus Location"
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  style={{ border: 0 }}
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3688.825638166548!2d91.1474771!3d23.0383828!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x37549f23f6d9b553%3A0xb28b2edc93a5eadb!2sChatarpaiya%20Bazar!5e0!3m2!1sen!2sbd!4v1710780000000!5m2!1sen!2sbd"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
