"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Mail, Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export default function EmailsPage() {
  const qc=useQueryClient();const [open,setOpen]=useState(false);
  const {data:accounts=[],isLoading,error}=useQuery({queryKey:["email-accounts"],queryFn:()=>apiFetch<Array<{id:string;email:string;display_name:string|null;is_default:boolean}>>("/email-accounts")});
  const submit=async(e:React.FormEvent<HTMLFormElement>)=>{e.preventDefault();const form=new FormData(e.currentTarget);const payload={email:String(form.get("email")),display_name:String(form.get("display_name")||"")||null,is_default:form.get("is_default")==="on"};try{await apiFetch("/email-accounts",{method:"POST",body:JSON.stringify(payload)});toast.success("Email account added");setOpen(false);qc.invalidateQueries({queryKey:["email-accounts"]})}catch(e){toast.error((e as Error).message)}};
  const setDefault=async(account:{id:string})=>{try{await apiFetch(`/email-accounts/${account.id}`,{method:"PATCH",body:JSON.stringify({is_default:true})});toast.success("Default email updated");qc.invalidateQueries({queryKey:["email-accounts"]})}catch(e){toast.error((e as Error).message)}};
  return (
    <div className="space-y-5"><div className="flex items-end justify-between"><div><p className="text-sm text-slate-500">Account routing</p><h1 className="mt-1 text-2xl font-semibold">Email accounts</h1></div><button onClick={()=>setOpen(v=>!v)} className="flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white"><Plus className="h-4 w-4"/>Add email</button></div>
    {open&&<form onSubmit={submit} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 sm:grid-cols-[1fr_1fr_auto]"><input name="email" type="email" required placeholder="Email address" className="h-10 rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-800 dark:bg-slate-900"/><input name="display_name" placeholder="Display name (optional)" className="h-10 rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-800 dark:bg-slate-900"/><label className="flex h-10 items-center gap-2 text-sm"><input name="is_default" type="checkbox"/>Default</label><button className="h-10 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white sm:col-span-3">Save email account</button></form>}
    {isLoading?<div className="h-40 animate-pulse rounded-xl bg-slate-200"/>:error?<div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">{(error as Error).message}</div>:accounts.length?<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{accounts.map(account=><article key={account.id} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950"><div className="flex items-start justify-between"><span className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950"><Mail className="h-5 w-5"/></span>{account.is_default&&<span className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700"><Star className="h-3 w-3"/>Default</span>}</div><p className="mt-4 font-semibold">{account.display_name||account.email}</p><p className="mt-1 text-sm text-slate-500">{account.email}</p>{!account.is_default&&<button onClick={()=>setDefault(account)} className="mt-4 text-sm font-medium text-indigo-600">Set as default</button>}</article>)}</div>:<div className="rounded-xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-700"><p className="font-medium">No email accounts</p><p className="mt-1 text-sm text-slate-500">Add the email addresses you use for applications.</p></div>}
    </div>
  );
}
