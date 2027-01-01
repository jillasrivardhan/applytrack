"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, CalendarClock, CheckCircle2, Clock3, Plus, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";

type Summary = {
  total: number; applied: number; shortlisted: number; interviews: number; selected: number; rejected: number;
  upcoming_deadlines: Array<{id:string; title:string; organization:string; date:string}>;
  upcoming_rounds: Array<{id:string; application_id:string; title:string; type:string; date:string}>;
  upcoming_reminders: Array<{id:string; title:string; date:string; application_id:string|null}>;
  recent: Array<{id:string; title:string; organization:string; status:string; applied_date:string|null}>;
};

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({ queryKey: ["dashboard"], queryFn: () => apiFetch<Summary>("/dashboard/summary") });
  const cards = data ? [
    { label:"Total applications", value:data.total, icon:BriefcaseBusiness, color:"text-indigo-600 bg-indigo-50" },
    { label:"Applied", value:data.applied, icon:Clock3, color:"text-blue-600 bg-blue-50" },
    { label:"Shortlisted", value:data.shortlisted, icon:CheckCircle2, color:"text-violet-600 bg-violet-50" },
    { label:"Interviews", value:data.interviews, icon:CalendarClock, color:"text-amber-600 bg-amber-50" },
    { label:"Selected", value:data.selected, icon:CheckCircle2, color:"text-emerald-600 bg-emerald-50" },
    { label:"Rejected", value:data.rejected, icon:XCircle, color:"text-red-600 bg-red-50" },
  ] : [];
  if (isLoading) return <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{Array.from({length:6}).map((_,i)=><div key={i} className="h-32 animate-pulse rounded-xl" style={{ background:"var(--surface-muted)" }} />)}</div>;
  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">{(error as Error).message}</div>;
  return (
    <div className="dashboard-page space-y-8">
      <div className="page-header"><div><p className="page-eyebrow">Overview · {new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"})}</p><h1 className="page-title">Welcome back</h1><p className="supporting-text mt-2">Here is what is happening with your applications.</p></div><Link href="/applications/new" className="primary-button"><Plus className="h-4 w-4" />Add application</Link></div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{cards.map((card)=>{const Icon=card.icon;return <div key={card.label} className="surface p-6"><div className="flex items-center justify-between"><div><p className="text-base font-medium" style={{color:"var(--foreground-secondary)"}}>{card.label}</p><p className="mt-2 text-5xl font-semibold tracking-tight">{card.value}</p></div><div className={`grid h-12 w-12 place-items-center rounded-xl ${card.color}`}><Icon className="h-6 w-6" /></div></div></div>})}</div>
      <div className="grid gap-6 xl:grid-cols-3">
        <section className="surface p-7 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between"><h2 className="section-title">Recent applications</h2><Link href="/applications" className="flex items-center gap-1 text-base font-semibold" style={{color:"var(--primary)"}}>View all <ArrowRight className="h-4 w-4"/></Link></div>
          {data?.recent.length ? (
            <div className="divide-y" style={{borderColor:"var(--border)"}}>
              {data.recent.map(item=><Link href={`/applications/${item.id}`} key={item.id} className="flex items-center justify-between gap-4 py-5"><div><p className="text-lg font-semibold">{item.title}</p><p className="mt-1 text-base" style={{color:"var(--foreground-muted)"}}>{item.organization}</p></div><span className="status-badge">{item.status}</span></Link>)}
            </div>
          ) : (
            <div className="flex min-h-48 flex-col items-center justify-center text-center">
              <div className="grid h-12 w-12 place-items-center rounded-xl" style={{background:"var(--primary-soft)",color:"var(--primary)"}}><BriefcaseBusiness className="h-5 w-5"/></div>
              <p className="mt-4 font-semibold">No applications yet</p>
              <p className="mt-1 text-sm" style={{color:"var(--foreground-muted)"}}>Add your first opportunity to start tracking it.</p>
              <Link href="/applications/new" className="secondary-button mt-4">Add your first application</Link>
            </div>
          )}
        </section>
        <section className="surface p-7">
          <h2 className="section-title">Upcoming</h2>
          {data?.upcoming_deadlines.length || data?.upcoming_rounds.length ? (
            <div className="mt-4 space-y-3">
              {data.upcoming_deadlines.map(item=><Link href={`/applications/${item.id}`} key={`deadline-${item.id}`} className="surface-flat block p-4"><p className="text-base font-semibold">{item.title}</p><p className="mt-1 text-sm" style={{color:"var(--foreground-muted)"}}>Deadline · {item.organization} · {item.date}</p></Link>)}
              {data.upcoming_rounds.slice(0,4).map(item=><Link href={`/applications/${item.application_id}`} key={`round-${item.id}`} className="surface-flat block p-4"><p className="text-base font-semibold">{item.title}</p><p className="mt-1 text-sm" style={{color:"var(--foreground-muted)"}}>{item.type} · {new Date(item.date).toLocaleString()}</p></Link>)}
            </div>
          ) : <div className="flex min-h-48 items-center justify-center text-center"><p className="text-sm" style={{color:"var(--foreground-muted)"}}>No upcoming deadlines or rounds</p></div>}
        </section>
      </div>
    </div>
  );
}
