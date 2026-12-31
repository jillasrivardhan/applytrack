"use client";

import { useQuery } from "@tanstack/react-query";
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { apiFetch } from "@/lib/api";

const COLORS=["#6366f1","#3b82f6","#8b5cf6","#10b981","#ef4444","#f59e0b"];

export default function AnalyticsPage() {
  const {data,isLoading,error}=useQuery({queryKey:["analytics"],queryFn:()=>apiFetch<{status_distribution:Array<{name:string;value:number}>;opportunity_distribution:Array<{name:string;value:number}>;email_distribution:Array<{name:string;value:number}>;monthly_activity:Array<{month:string;value:number}>;conversion_metrics:{submitted:number;selected:number;conversion_rate:number}}>( "/dashboard/analytics")});
  if(isLoading)return <div className="h-96 animate-pulse rounded-xl bg-slate-200"/>;
  if(error)return <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">{(error as Error).message}</div>;
  return (
    <div className="space-y-5"><div><p className="text-sm text-slate-500">Real application data</p><h1 className="mt-1 text-2xl font-semibold">Analytics</h1></div>
      {data?.conversion_metrics.submitted===0?<div className="rounded-xl border border-dashed border-slate-300 py-16 text-center"><p className="font-medium">No analytics yet</p><p className="mt-1 text-sm text-slate-500">Create applications to see your activity and conversion trends.</p></div>:<><div className="grid gap-4 sm:grid-cols-3"><div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950"><p className="text-sm text-slate-500">Submitted</p><p className="mt-2 text-3xl font-semibold">{data?.conversion_metrics.submitted}</p></div><div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950"><p className="text-sm text-slate-500">Selected</p><p className="mt-2 text-3xl font-semibold">{data?.conversion_metrics.selected}</p></div><div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950"><p className="text-sm text-slate-500">Conversion rate</p><p className="mt-2 text-3xl font-semibold">{data?.conversion_metrics.conversion_rate}%</p></div></div><div className="grid gap-6 lg:grid-cols-2"><ChartCard title="Status distribution"><PieChart><Pie data={data?.status_distribution} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90}>{data?.status_distribution.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip/></PieChart></ChartCard><ChartCard title="Opportunity types"><PieChart><Pie data={data?.opportunity_distribution} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90}>{data?.opportunity_distribution.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip/></PieChart></ChartCard><ChartCard title="Monthly application activity" wide><BarChart data={data?.monthly_activity}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="month"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="value" fill="#6366f1" radius={[6,6,0,0]}/></BarChart></ChartCard></div></>}
    </div>
  );
}

function ChartCard({title,children,wide=false}:{title:string;children:React.ReactNode;wide?:boolean}){return <section className={`rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 ${wide?"lg:col-span-2":""}`}><h2 className="mb-4 font-semibold">{title}</h2><div className="h-72"><ResponsiveContainer width="100%" height="100%">{children as React.ReactElement}</ResponsiveContainer></div></section>}
