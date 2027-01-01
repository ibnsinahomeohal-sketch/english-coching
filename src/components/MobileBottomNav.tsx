import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CreditCard,
  MoreHorizontal,
  X,
  UserPlus,
  IdCard,
  BookOpen,
  GraduationCap,
  Clock,
  TrendingDown,
  Award,
  MessageSquare,
  FileText,
  FileQuestion,
  Trophy,
  Mic,
  Bot,
  Library,
  Wallet,
  UserCircle,
  Settings,
  Globe,
  BrainCircuit,
} from "lucide-react";
import { useState } from "react";
import { cn } from "../lib/utils";

const adminNavItems = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Portfolio", href: "/admin/portfolio", icon: Globe },
  { name: "Students", href: "/admin/students", icon: Users },
  { name: "Fees", href: "/admin/fees", icon: CreditCard },
  { name: "More", href: "#", icon: MoreHorizontal, isMore: true },
];

const studentNavItems = [
  { name: "Home", href: "/student/dashboard", icon: LayoutDashboard },
  { name: "Quiz", href: "/student/daily-quiz", icon: BrainCircuit },
  { name: "Homework", href: "/student/homework", icon: BookOpen },
  { name: "Schedule", href: "/student/schedule", icon: Clock },
  { name: "More", href: "#", icon: MoreHorizontal, isMore: true },
];

const adminMoreItems = [
  { name: "Admission", href: "/admin/admission", icon: UserPlus },
  { name: "Requests", href: "/admin/admissions-requests", icon: MessageSquare },
  { name: "Courses", href: "/admin/courses", icon: BookOpen },
  { name: "Teachers", href: "/admin/teachers", icon: GraduationCap },
  { name: "Attendance", href: "/admin/attendance", icon: CalendarCheck },
  { name: "Schedule", href: "/admin/schedule", icon: Clock },
  { name: "Expenses", href: "/admin/expenses", icon: TrendingDown },
  { name: "Homework", href: "/admin/homework", icon: BookOpen },
  { name: "Certificates", href: "/admin/certificates", icon: Award },
  { name: "Parent Portal", href: "/admin/parent-portal", icon: UserCircle },
  { name: "Chat", href: "/admin/chat", icon: MessageSquare },
  { name: "Notes", href: "/admin/notes", icon: FileText },
  { name: "Exams", href: "/admin/exams", icon: FileQuestion },
  { name: "Leaderboard", href: "/admin/leaderboard", icon: Trophy },
  { name: "Speaking", href: "/admin/speaking", icon: Mic },
  { name: "Resources", href: "/admin/resources", icon: Library },
  { name: "AI Support", href: "/admin/ai-support", icon: Bot },
  { name: "Operations", href: "/admin/operations", icon: IdCard },
  { name: "Finance", href: "/admin/finance", icon: Wallet },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

const studentMoreItems = [
  { name: "My Exams", href: "/student/my-exams", icon: Award },
  { name: "Notes", href: "/student/notes", icon: FileText },
  { name: "Speaking", href: "/student/speaking", icon: Mic },
  { name: "Leaderboard", href: "/student/leaderboard", icon: Trophy },
  { name: "Chat", href: "/student/chat", icon: MessageSquare },
  { name: "Community", href: "/student/community", icon: Users },
  { name: "AI Support", href: "/student/ai-support", icon: Bot },
  { name: "Profile", href: "/student/profile", icon: UserCircle },
];

export function MobileBottomNav() {
  const location = useLocation();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const isStudent = location.pathname.startsWith("/student");
  const navItems = isStudent ? studentNavItems : adminNavItems;
  const moreItems = isStudent ? studentMoreItems : adminMoreItems;

  return (
    <>
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0e4a2b] border-t border-[#09301c] h-16 flex items-center justify-around z-50 pb-[env(safe-area-inset-bottom)]">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          if (item.isMore) {
            return (
              <button
                key={item.name}
                onClick={() => setIsMoreOpen(true)}
                className="flex flex-col items-center justify-center w-full h-full text-emerald-100/80 hover:text-white cursor-pointer"
              >
                <item.icon className="h-5 w-5" />
                <span className="text-[11px] font-medium mt-1">{item.name}</span>
              </button>
            );
          }

          return (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full transition-colors",
                isActive ? "text-[#f5c451] font-semibold" : "text-emerald-100/80 hover:text-white"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-[11px] font-medium mt-1">{item.name}</span>
            </Link>
          );
        })}
      </div>

      {isMoreOpen && (
        <div className="md:hidden fixed inset-0 bg-[var(--bg-main)] z-50 overflow-y-auto">
          <div className="flex justify-between items-center px-5 py-4 bg-[#0e4a2b] text-white">
            <h2 className="text-lg font-display font-bold">
              All Menu Options
            </h2>
            <button
              onClick={() => setIsMoreOpen(false)}
              className="p-2 rounded-xl text-emerald-100 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3 p-5">
            {moreItems.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMoreOpen(false)}
                  className={cn(
                    "flex flex-col items-center text-center p-3.5 rounded-xl border transition-colors",
                    isActive
                      ? "bg-primary border-primary text-white"
                      : "bg-white border-[var(--border)] text-[var(--text-main)] hover:border-primary/40"
                  )}
                >
                  <item.icon className={cn("h-5 w-5 mb-2", isActive ? "text-white" : "text-primary")} />
                  <span className="text-xs font-medium">{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
