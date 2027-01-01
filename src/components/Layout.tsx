import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  UserPlus,
  Users,
  IdCard,
  BookOpen,
  Library,
  Bot,
  Wallet,
  Mic,
  UserCircle,
  FileQuestion,
  GraduationCap,
  LogOut,
  CalendarCheck,
  MessageSquare,
  FileText,
  Settings as SettingsIcon,
  Clock,
  CreditCard,
  Award,
  Menu,
  X,
  Megaphone,
  Globe,
  ExternalLink,
} from "lucide-react";
import { cn } from "../lib/utils";
import { supabase } from "../lib/supabaseClient";
import { toast } from "sonner";
import { MobileBottomNav } from "./MobileBottomNav";

const navigationGroups = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
      { name: "Portfolio Edit", href: "/admin/portfolio", icon: Globe },
      { name: "Courses & Batches", href: "/admin/courses", icon: BookOpen },
      { name: "Students", href: "/admin/students", icon: Users },
      { name: "Teachers", href: "/admin/teachers", icon: GraduationCap },
      { name: "Class Schedule", href: "/admin/schedule", icon: Clock },
      { name: "Payments & Fees", href: "/admin/fees", icon: CreditCard },
      { name: "Marketing", href: "/admin/marketing", icon: Megaphone },
    ],
  },
  {
    label: "Academic",
    items: [
      { name: "Admission", href: "/admin/admission", icon: UserPlus },
      { name: "Admission Requests", href: "/admin/admissions-requests", icon: MessageSquare },
      { name: "Attendance", href: "/admin/attendance", icon: CalendarCheck },
      { name: "Homework", href: "/admin/homework", icon: BookOpen },
      { name: "Exams", href: "/admin/exams", icon: FileQuestion },
      { name: "Course Notes", href: "/admin/notes", icon: FileText },
      { name: "Certificates", href: "/admin/certificates", icon: Award },
    ],
  },
  {
    label: "Engagement",
    items: [
      { name: "Student Chat", href: "/admin/chat", icon: MessageSquare },
      { name: "Parent Portal", href: "/admin/parent-portal", icon: UserCircle },
      { name: "Learning", href: "/admin/learning", icon: BookOpen },
      { name: "Speaking", href: "/admin/speaking", icon: Mic },
      { name: "EdTech", href: "/admin/edtech", icon: Bot },
      { name: "Resources", href: "/admin/resources", icon: Library },
      { name: "Community", href: "/admin/community", icon: Users },
    ],
  },
  {
    label: "System",
    items: [
      { name: "Operations", href: "/admin/operations", icon: IdCard },
      { name: "Finance", href: "/admin/finance", icon: Wallet },
      { name: "Settings", href: "/admin/settings", icon: SettingsIcon },
    ],
  },
];

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    supabase.auth
      .getUser()
      .then((resp) => {
        setUser(resp?.data?.user || null);
      })
      .catch((err) => {
        console.error("Error getting user in Layout:", err);
      });
  }, []);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success("Logged out successfully");
      navigate("/login");
    } catch (error: any) {
      toast.error(error.message || "Failed to logout");
    }
  };

  const currentPageName =
    navigationGroups
      .flatMap((g) => g.items)
      .find((n) => n.href === location.pathname)?.name || "Dashboard";

  return (
    <div className="flex h-screen bg-[var(--bg-main)] text-[var(--text-main)] overflow-hidden">
      {/* Forest Green Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[258px] bg-gradient-to-b from-[#0e4a2b] via-[#115532] to-[#0b3a22] text-white flex flex-col transition-transform duration-300 md:relative md:translate-x-0 border-r border-[#09301c]",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 shrink-0">
          <Link to="/admin/dashboard" className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center text-[#0e4a2b] shrink-0">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-[15px] font-display font-bold tracking-tight text-white truncate leading-tight">
                Life English <span className="text-[#f5c451]">Care</span>
              </h1>
              <p className="text-[11px] text-emerald-200/75 leading-tight">Admin Console</p>
            </div>
          </Link>
          <button
            className="md:hidden p-1.5 text-emerald-100 hover:bg-white/10 rounded-lg"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto custom-scrollbar">
          {navigationGroups.map((group) => (
            <div key={group.label}>
              <h3 className="px-3 text-[11px] font-semibold text-emerald-200/60 mb-1.5">
                {group.label}
              </h3>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setIsSidebarOpen(false)}
                      className={cn(
                        "flex items-center px-3 py-2 text-[13.5px] font-medium rounded-xl transition-colors",
                        isActive
                          ? "bg-white text-[#0e4a2b] font-semibold shadow-sm"
                          : "text-emerald-50/85 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "h-4 w-4 mr-3 shrink-0",
                          isActive ? "text-[#14643a]" : "text-emerald-200/75"
                        )}
                      />
                      <span className="truncate">{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1 shrink-0">
          <Link
            to="/"
            className="flex items-center w-full px-3 py-2 text-[13.5px] font-medium text-emerald-50/85 rounded-xl hover:bg-white/10 hover:text-white transition-colors"
          >
            <ExternalLink className="mr-3 h-4 w-4 shrink-0 text-emerald-200/75" />
            View Public Site
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2 text-[13.5px] font-medium text-rose-200 rounded-xl hover:bg-rose-500/20 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="mr-3 h-4 w-4 shrink-0" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-[#092b19]/50 backdrop-blur-[2px] z-40"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-[var(--border)] flex items-center justify-between px-4 md:px-8 shrink-0 z-10">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="md:hidden p-2 text-primary hover:bg-[var(--bg-subtle)] rounded-xl"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-[17px] font-display font-bold text-[#0e4a2b] truncate leading-tight">
                {currentPageName}
              </h2>
              <p className="text-xs text-[var(--text-muted)] truncate hidden sm:block">
                Life English Care · {user?.email?.split("@")[0] || "Admin"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {location.pathname !== "/admin/portfolio" && (
              <Link
                to="/admin/portfolio"
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary-dark rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <Globe className="h-3.5 w-3.5" />
                Edit Portfolio
              </Link>
            )}
            <div
              className="h-9 w-9 rounded-xl bg-[#0e4a2b] text-white flex items-center justify-center font-semibold text-sm shrink-0"
              title={user?.email || "Admin"}
            >
              {user?.email?.[0]?.toUpperCase() || "A"}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-7 pb-24 md:pb-8 bg-[var(--bg-main)]">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      <MobileBottomNav />
    </div>
  );
}
