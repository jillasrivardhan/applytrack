"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { apiFetch } from "@/lib/api";

type Page = {items:Array<{id:string;title:string;organization:string;status:string;applied_date:string|null;opportunity_type:string}>;total:number};

export default function ApplicationsPage() {
  const params = useSearchParams();
  const router = useRouter();
  const search = params.get("q") || "";
  const status = params.get("status") || "";
  const { data, isLoading, error } = useQuery({queryKey:["applications",search,status],queryFn:()=>apiFetch<Page>(`/applications?search=${encodeURIComponent(search)}&status=${encodeURIComponent(status)}&page_size=100`)});
  const setFilter = (name:string,value:string) => { const next=new URLSearchParams(params.toString()); value ? next.set(name,value) : next.delete(name); router.push(`/applications?${next}`); };
  return (
    <div className="space-y-5">
      <div className="page-header"><div><p className="page-eyebrow">{data?.total ?? 0} opportunities</p><h1 className="page-title">Applications</h1><p className="supporting-text mt-2">Search, filter, and manage every opportunity.</p></div><Link href="/applications/new" className="primary-button"><Plus className="h-4 w-4"/>Add application</Link></div>
      <div className="surface-flat flex flex-col gap-3 p-3 sm:flex-row">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{color:"var(--foreground-muted)"}}/><input defaultValue={search} onKeyDown={(e)=>{if(e.key==="Enter")setFilter("q",(e.target as HTMLInputElement).value)}} className="field pl-9" placeholder="Search title or organization"/></div>
        <select value={status} onChange={(e)=>setFilter("status",e.target.value)} className="field sm:w-48"><option value="">All statuses</option>{["Not Applied","Applied","Assessment","Shortlisted","Interview","Selected","Rejected","Withdrawn","On Hold"].map(s=><option key={s}>{s}</option>)}</select>
      </div>
      {isLoading ? <div className="surface h-64 animate-pulse"/> : error ? <div className="surface p-5 text-sm text-red-600">{(error as Error).message}</div> : data?.items.length ? <div className="surface overflow-hidden"><div className="hidden grid-cols-[1fr_180px_140px_120px] border-b px-5 py-3 text-xs font-semibold uppercase tracking-wide md:grid" style={{borderColor:"var(--border)",color:"var(--foreground-muted)"}}><span>Opportunity</span><span>Type</span><span>Status</span><span>Applied</span></div>{data.items.map(item=><Link href={`/applications/${item.id}`} key={item.id} className="grid gap-2 border-b px-5 py-4 last:border-0 md:grid-cols-[1fr_180px_140px_120px]" style={{borderColor:"var(--border)"}}><div><p className="font-semibold">{item.title}</p><p className="mt-1 text-sm" style={{color:"var(--foreground-muted)"}}>{item.organization}</p></div><p className="text-sm" style={{color:"var(--foreground-secondary)"}}>{item.opportunity_type}</p><span><span className="status-badge">{item.status}</span></span><p className="text-sm" style={{color:"var(--foreground-muted)"}}>{item.applied_date || "Not applied"}</p></Link>)}</div> : <div className="surface py-16 text-center"><p className="font-semibold">No applications found</p><p className="mt-1 text-sm" style={{color:"var(--foreground-muted)"}}>Add an opportunity or adjust your filters.</p></div>}
    </div>
  );
}
