import { useState, useEffect } from "react";
import {
  BookOpen,
  Clock,
  Award,
  FileText,
  ArrowRight,
  BrainCircuit,
  Mic,
  GraduationCap,
} from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { Link } from "react-router-dom";

export default function StudentDashboard() {
  const [student, setStudent] = useState<any>(null);
  const [stats, setStats] = useState({ homework: 0, exams: 0, notes: 0 });
  const [recentHomework, setRecentHomework] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const sessionStr = localStorage.getItem("studentSession");
        if (!sessionStr) return;

        const session = JSON.parse(sessionStr);
        const studentId = session.studentId;

        const { data: studentData } = await supabase
          .from("students")
          .select("*")
          .eq("student_id", studentId)
          .single();

        if (!studentData) return;

        let currentCourseId = studentData.course_id;
        let currentBatchId = studentData.batch_id;

        if (!currentCourseId && studentData.course) {
          const { data: cData } = await supabase
            .from("courses")
            .select("id")
            .eq("name", studentData.course)
            .single();
          if (cData) currentCourseId = cData.id;
        }
        if (!currentBatchId && studentData.batch) {
          const { data: bData } = await supabase
            .from("batches")
            .select("id")
            .eq("name", studentData.batch)
            .single();
          if (bData) currentBatchId = bData.id;
        }

        setStudent({
          ...studentData,
          courseName: studentData.course,
          batchName: studentData.batch,
          course_id: currentCourseId,
          batch_id: currentBatchId,
        });

        if (currentCourseId) {
          const filter = currentBatchId
            ? `batch_id.eq.${currentBatchId},batch_id.is.null`
            : `batch_id.is.null`;

          const [hwResp, exResp, noteResp] = await Promise.all([
            supabase
              .from("homework")
              .select("id, title, due_date, created_at", { count: "exact" })
              .eq("course_id", currentCourseId)
              .or(filter)
              .order("created_at", { ascending: false })
              .limit(4),
            supabase
              .from("exams")
              .select("id", { count: "exact", head: true })
              .eq("course_id", currentCourseId)
              .or(filter),
            supabase
              .from("notes")
              .select("id", { count: "exact", head: true })
              .eq("course_id", currentCourseId)
              .or(filter),
          ]);

          setStats({
            homework: hwResp.count || 0,
            exams: exResp.count || 0,
            notes: noteResp.count || 0,
          });
          setRecentHomework(hwResp.data || []);
        }
      } catch (err) {
        console.error("Error loading student dashboard:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const firstName = student?.name?.split(" ")[0] || "Student";
  const feeTotal = Number(student?.fee) || 0;
  const feePaid = Number(student?.paid_amount) || 0;
  const feeDue =
    typeof student?.due_amount === "number"
      ? student.due_amount
      : Math.max(0, feeTotal - feePaid);

  const cards = [
    { label: "Homework Tasks", value: stats.homework, icon: Clock, href: "/student/homework", note: "View assignments" },
    { label: "Exams Available", value: stats.exams, icon: Award, href: "/student/my-exams", note: "Check exam list" },
    { label: "Study Notes", value: stats.notes, icon: FileText, href: "/student/notes", note: "Open course sheets" },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Welcome Banner */}
      <div className="bg-primary text-white rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <p className="text-xs font-medium text-emerald-100">
            {student?.courseName || "English Course"}
            {student?.batchName ? ` · ${student.batchName}` : ""}
            {student?.student_id ? ` · ID ${student.student_id}` : ""}
          </p>
          <h1 className="text-2xl md:text-3xl font-display font-bold tracking-tight">
            Welcome back, {firstName}
          </h1>
          <p className="text-sm text-emerald-50/90 leading-relaxed">
            Stay consistent with your daily practice, homework, and class schedule.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/student/homework"
              className="px-4 py-2.5 bg-white text-primary text-sm font-semibold rounded-xl hover:bg-emerald-50 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              Open Homework <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/student/schedule"
              className="px-4 py-2.5 bg-white/15 text-white border border-white/25 text-sm font-medium rounded-xl hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
            >
              Class Schedule
            </Link>
          </div>
        </div>

        <div className="bg-white/10 border border-white/20 rounded-2xl p-5 min-w-[200px] shrink-0">
          <div className="flex items-center gap-2.5 mb-2">
            <GraduationCap className="h-5 w-5 text-[#f5a623]" />
            <span className="text-xs font-medium text-emerald-100">Tuition Status</span>
          </div>
          <p className="text-2xl font-display font-bold tabular-nums">
            ৳{feePaid.toLocaleString()}
          </p>
          <p className="text-xs text-emerald-100/85 mt-1 tabular-nums">
            Paid of ৳{feeTotal.toLocaleString()} · Due ৳{feeDue.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Daily Quiz Strip */}
      <div className="bg-[#d6ebde] border border-[#b2d8c0] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-display font-bold text-[#0e4a2b]">
              Daily English Quiz
            </h2>
            <p className="text-xs text-[#2b523d] mt-0.5">
              Practice daily questions to boost your vocabulary and leaderboard score.
            </p>
          </div>
        </div>
        <Link to="/student/daily-quiz" className="btn-primary w-full sm:w-auto">
          Start Quiz <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            to={card.href}
            className="bg-white border border-[var(--border)] border-t-[3px] border-t-primary hover:border-primary/40 rounded-2xl p-5 transition-colors flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-muted)]">{card.label}</span>
              <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center">
                <card.icon className="h-4 w-4" />
              </div>
            </div>
            <h3 className="text-3xl font-display font-bold text-[#0e4a2b] tabular-nums">
              {isLoading ? "—" : card.value}
            </h3>
            <p className="text-xs text-primary font-semibold flex items-center gap-1">
              {card.note} <ArrowRight className="h-3.5 w-3.5" />
            </p>
          </Link>
        ))}
      </div>

      {/* Bottom Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[var(--border)] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 bg-[#0e4a2b] text-white flex items-center justify-between">
            <h3 className="text-base font-display font-bold">Recent Homework</h3>
            <Link to="/student/homework" className="text-xs font-medium text-emerald-100 hover:text-white">
              See all
            </Link>
          </div>
          <div className="p-6">
            {recentHomework.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-[var(--border-strong)] rounded-xl bg-[var(--bg-main)]">
                <BookOpen className="h-6 w-6 text-primary/50 mx-auto mb-2" />
                <p className="text-sm text-[var(--text-muted)]">No homework assigned right now.</p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {recentHomework.map((hw) => (
                  <Link
                    key={hw.id}
                    to="/student/homework"
                    className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 hover:text-primary transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-main)] truncate">
                        {hw.title}
                      </p>
                      <p className="text-xs text-[var(--text-light)] tabular-nums mt-0.5">
                        {hw.due_date ? `Due ${hw.due_date}` : "Assigned recently"}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-primary shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-[var(--border)] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 bg-[#0e4a2b] text-white">
            <h3 className="text-base font-display font-bold">Quick Practice</h3>
          </div>
          <div className="p-5 space-y-2.5">
            {[
              { title: "Speaking Practice", desc: "Practice pronunciation & fluency", href: "/student/speaking", icon: Mic },
              { title: "Course Notes", desc: "Review sheets & grammar rules", href: "/student/notes", icon: FileText },
              { title: "Leaderboard", desc: "See top student rankings", href: "/student/leaderboard", icon: Award },
            ].map((item) => (
              <Link
                key={item.title}
                to={item.href}
                className="group flex items-center gap-3.5 p-3.5 rounded-xl bg-[#f3faf5] border border-[var(--border)] hover:bg-primary hover:border-primary hover:text-white transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-primary text-white group-hover:bg-white group-hover:text-primary flex items-center justify-center shrink-0 transition-colors">
                  <item.icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-[var(--text-muted)] group-hover:text-emerald-100">
                    {item.desc}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-primary group-hover:text-white shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
