"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3, Bell, BriefcaseBusiness, CalendarDays, GraduationCap,
  LayoutDashboard, LogOut, Mail, Moon, Search, Settings, Sun, UserRound,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { toast } from "sonner";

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
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  const toggleTheme = () => {
    setDark((value) => {
      document.documentElement.classList.toggle("dark", !value);
      localStorage.setItem("applytrack-theme", !value ? "dark" : "light");
      return !value;
    });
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
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r px-4 py-5 lg:flex lg:flex-col" style={{ background: "var(--sidebar)", borderColor: "var(--sidebar-border)" }}>
        <Link href="/dashboard" className="mb-8 flex items-center gap-3 px-2">
          <span className="grid h-10 w-10 place-items-center rounded-xl text-lg font-bold text-white" style={{ background: "var(--primary)" }}>A</span>
          <div>
            <div className="font-semibold tracking-tight text-white">ApplyTrack</div>
            <div className="text-xs text-slate-400">Stay ahead</div>
          </div>
        </Link>
        <nav className="space-y-1">
          {navigation.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${active ? "text-white" : "text-slate-400 hover:bg-white/[0.06] hover:text-slate-100"}`} style={active ? { background: "rgba(99,91,255,.18)", boxShadow: "inset 3px 0 0 var(--primary)" } : undefined}>
                <Icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>
        <button onClick={logout} className="mt-auto flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-slate-100">
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b px-4 backdrop-blur sm:px-6" style={{ background: "color-mix(in srgb, var(--surface) 92%, transparent)", borderColor: "var(--border)" }}>
          <div className="relative hidden max-w-md flex-1 sm:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="field h-10 max-w-md pl-9" placeholder="Search applications..." onKeyDown={(event) => {
              if (event.key === "Enter") router.push(`/applications?q=${encodeURIComponent((event.target as HTMLInputElement).value)}`);
            }} />
          </div>
          <button onClick={toggleTheme} className="ml-auto grid h-9 w-9 place-items-center rounded-lg border border-slate-200 dark:border-slate-800" aria-label="Toggle theme">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link href="/notifications" className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 dark:border-slate-800"><Bell className="h-4 w-4" /></Link>
          <div className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"><UserRound className="h-4 w-4" /></div>
        </header>
        <main className="mx-auto max-w-[1440px] p-4 sm:p-6">{children}</main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white px-1 py-2 dark:border-slate-800 dark:bg-slate-950 lg:hidden">
        {navigation.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return <Link key={item.href} href={item.href} className="flex flex-col items-center gap-1 text-[10px] text-slate-500"><Icon className="h-5 w-5" /><span>{item.name === "Tests & Interviews" ? "Rounds" : item.name.split(" ")[0]}</span></Link>;
        })}
      </nav>
    </div>
  );
}
