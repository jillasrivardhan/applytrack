"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

type Round={id:string;application_id:string;round_name:string;round_type:string;scheduled_at:string|null;status:string};

export default function InterviewsPage() {
  const {data:rounds=[],isLoading,error}=useQuery({queryKey:["all-rounds-placeholder"],queryFn:async()=>{const apps=await apiFetch<{items:Array<{id:string}>}>("/applications?page_size=100");const lists=await Promise.all(apps.items.map(a=>apiFetch<Round[]>(`/applications/${a.id}/rounds`).catch(()=>[])));return lists.flat()}});
  return <div className="space-y-5"><div><p className="text-sm text-slate-500">Selection process</p><h1 className="mt-1 text-2xl font-semibold">Tests & Interviews</h1></div>{isLoading?<div className="h-64 animate-pulse rounded-xl bg-slate-200"/>:error?<div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">{(error as Error).message}</div>:rounds.length?<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{rounds.map(round=><Link href={`/applications/${round.application_id}`} key={round.id} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950"><p className="font-semibold">{round.round_name}</p><p className="mt-1 text-sm text-slate-500">{round.round_type}</p><div className="mt-4 flex justify-between text-xs"><span className="rounded-full bg-indigo-50 px-2 py-1 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">{round.status}</span><span className="text-slate-500">{round.scheduled_at?new Date(round.scheduled_at).toLocaleString(): "Not scheduled"}</span></div></Link>)}</div>:<div className="rounded-xl border border-dashed border-slate-300 py-16 text-center"><p className="font-medium">No rounds scheduled</p><p className="mt-1 text-sm text-slate-500">Add rounds from an application details page.</p></div>}</div>;
}
