"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3, Bell, BriefcaseBusiness, CalendarDays, GraduationCap, Menu,
  LayoutDashboard, LogOut, Mail, Moon, Search, Settings, Sun, UserRound,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { useState } from "react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Applications", href: "/applications", icon: BriefcaseBusiness },
  { name: "Calendar", href: "/calendar", icon: CalendarDays },
  { name: "Tests & Interviews", href: "/interviews", icon: GraduationCap },
  { name: "Email Accounts", href: "/emails", icon: Mail },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Notifications", href: "/notifications", icon: Bell },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const toggleSidebar = () => {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      setDesktopSidebarOpen((open) => !open);
    } else {
      setMobileSidebarOpen((open) => !open);
    }
  };
  const toggleTheme = () => {
    const dark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("applytrack-theme", dark ? "dark" : "light");
  };
  const logout = async () => {
    const { error } = await createClient().auth.signOut();
    if (error) {
      toast.error(`Could not sign out: ${error.message}`);
      return;
    }
    router.replace("/login");
  };
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {mobileSidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}
      <aside id="app-sidebar" className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r px-4 py-5 transition-[width,transform] duration-200 ${mobileSidebarOpen ? "visible translate-x-0" : "invisible -translate-x-full"} lg:visible lg:translate-x-0 ${desktopSidebarOpen ? "lg:w-64" : "lg:w-20"}`} style={{ background: "var(--sidebar)", borderColor: "var(--sidebar-border)" }}>
        <Link href="/dashboard" aria-label="ApplyTrack dashboard" onClick={() => setMobileSidebarOpen(false)} className={`mb-8 flex items-center gap-3 px-2 ${desktopSidebarOpen ? "" : "lg:justify-center"}`}>
          <span className="grid h-10 w-10 place-items-center rounded-xl text-lg font-bold text-white" style={{ background: "var(--primary)" }}>A</span>
          <div className={desktopSidebarOpen ? "" : "lg:hidden"}>
            <div className="font-semibold tracking-tight text-white">ApplyTrack</div>
            <div className="text-xs text-slate-400">Stay ahead</div>
          </div>
        </Link>
        <nav className="space-y-1">
          {navigation.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} title={item.name} aria-label={item.name} onClick={() => setMobileSidebarOpen(false)} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${active ? "text-white" : "text-slate-400 hover:bg-white/[0.06] hover:text-slate-100"} ${desktopSidebarOpen ? "" : "lg:justify-center lg:px-2"}`} style={active ? { background: "rgba(99,91,255,.18)", boxShadow: "inset 3px 0 0 var(--primary)" } : undefined}>
                <Icon className="h-4 w-4" />
                <span className={desktopSidebarOpen ? "" : "lg:hidden"}>{item.name}</span>
              </Link>
            );
          })}
        </nav>
        <button onClick={logout} aria-label="Log out" title="Log out" className={`mt-auto flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-slate-100 ${desktopSidebarOpen ? "" : "lg:justify-center lg:px-2"}`}>
          <LogOut className="h-4 w-4" /><span className={desktopSidebarOpen ? "" : "lg:hidden"}>Log out</span>
        </button>
      </aside>
      <div className={`transition-[padding] duration-200 ${desktopSidebarOpen ? "lg:pl-64" : "lg:pl-20"}`}>
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b px-4 backdrop-blur sm:px-6" style={{ background: "color-mix(in srgb, var(--surface) 92%, transparent)", borderColor: "var(--border)" }}>
          <button type="button" onClick={toggleSidebar} aria-label="Toggle sidebar" aria-controls="app-sidebar" title="Toggle sidebar" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 dark:border-slate-800">
            <Menu className="h-4 w-4" />
          </button>
          <div className="relative hidden min-w-0 max-w-md flex-1 sm:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="field search-field h-10 max-w-md" placeholder="Search applications..." onKeyDown={(event) => {
              if (event.key === "Enter") router.push(`/applications?q=${encodeURIComponent((event.target as HTMLInputElement).value)}`);
            }} />
          </div>
          <button onClick={toggleTheme} className="ml-auto grid h-9 w-9 place-items-center rounded-lg border border-slate-200 dark:border-slate-800" aria-label="Toggle theme">
            <Sun className="hidden h-4 w-4 dark:block" />
            <Moon className="h-4 w-4 dark:hidden" />
          </button>
          <Link href="/notifications" className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 dark:border-slate-800"><Bell className="h-4 w-4" /></Link>
          <Link href="/settings" aria-label="Go to settings" title="Settings" className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-indigo-700 transition hover:ring-2 hover:ring-indigo-400 dark:bg-indigo-950 dark:text-indigo-300"><UserRound className="h-4 w-4" /></Link>
        </header>
        <main className="mx-auto max-w-[1800px] p-4 pb-28 sm:p-6 sm:pb-28 lg:pb-6">{children}</main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white px-1 py-2 dark:border-slate-800 dark:bg-slate-950 lg:hidden">
        {navigation.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return <Link key={item.href} href={item.href} className="flex flex-col items-center gap-1 text-[10px] text-slate-500"><Icon className="h-5 w-5" /><span>{item.name === "Tests & Interviews" ? "Rounds" : item.name.split(" ")[0]}</span></Link>;
        })}
      </nav>
    </div>
  );
}
