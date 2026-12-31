"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export default function NewApplicationPage() {
  const router=useRouter();
  const [submitting,setSubmitting]=useState(false);
  const {data:emails=[]}=useQuery({queryKey:["email-accounts"],queryFn:()=>apiFetch<Array<{id:string;email:string}>>("/email-accounts")});
  const submit=async(e:React.FormEvent<HTMLFormElement>)=>{e.preventDefault();setSubmitting(true);const form=new FormData(e.currentTarget);const payload:Record<string,unknown>=Object.fromEntries(Array.from(form.entries()).map(([key,value])=>[key,String(value)]));payload.email_account_id=payload.email_account_id||null;payload.start_date=payload.start_date||null;payload.end_date=payload.end_date||null;payload.applied_date=payload.applied_date||null;try{const created=await apiFetch<{id:string}>("/applications",{method:"POST",body:JSON.stringify(payload)});toast.success("Application created");router.push(`/applications/${created.id}`)}catch(error){toast.error((error as Error).message)}finally{setSubmitting(false)}};
  return (
    <form onSubmit={submit} className="mx-auto max-w-3xl space-y-6">
      <div className="page-header mb-0"><div><p className="page-eyebrow">Create opportunity</p><h1 className="page-title">Add application</h1></div></div>
      <div className="surface grid gap-5 p-6 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium sm:col-span-2" style={{color:"var(--foreground-secondary)"}}>Opportunity name <span className="text-red-500">*</span><input name="title" required className="field"/></label>
        <label className="grid gap-2 text-sm font-medium" style={{color:"var(--foreground-secondary)"}}>Organization <span className="text-red-500">*</span><input name="organization" required className="field"/></label>
        <label className="grid gap-2 text-sm font-medium" style={{color:"var(--foreground-secondary)"}}>Website URL<input name="application_url" type="url" className="field"/></label>
        <label className="grid gap-2 text-sm font-medium" style={{color:"var(--foreground-secondary)"}}>Opportunity type<select name="opportunity_type" className="field">{["Internship","Full-time Job","Part-time Job","Hackathon","Scholarship","Training Program","Certification","Other"].map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="grid gap-2 text-sm font-medium" style={{color:"var(--foreground-secondary)"}}>Email account<select name="email_account_id" className="field"><option value="">No email account</option>{emails.map(e=><option key={e.id} value={e.id}>{e.email}</option>)}</select></label>
        <label className="grid gap-2 text-sm font-medium" style={{color:"var(--foreground-secondary)"}}>Opening date<input name="start_date" type="date" className="field"/></label>
        <label className="grid gap-2 text-sm font-medium" style={{color:"var(--foreground-secondary)"}}>Closing date<input name="end_date" type="date" className="field"/></label>
        <label className="grid gap-2 text-sm font-medium" style={{color:"var(--foreground-secondary)"}}>Applied date<input name="applied_date" type="date" className="field"/></label>
        <label className="grid gap-2 text-sm font-medium" style={{color:"var(--foreground-secondary)"}}>Status<select name="status" defaultValue="Not Applied" className="field">{["Not Applied","Applied","Assessment","Shortlisted","Interview","Selected","Rejected","Withdrawn","On Hold"].map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="grid gap-2 text-sm font-medium sm:col-span-2" style={{color:"var(--foreground-secondary)"}}>Description<textarea name="description" rows={3} className="field"/></label>
        <label className="grid gap-2 text-sm font-medium sm:col-span-2" style={{color:"var(--foreground-secondary)"}}>Personal notes<textarea name="notes" rows={3} className="field"/></label>
      </div>
      <div className="flex justify-end gap-3"><button type="button" onClick={()=>router.back()} className="secondary-button">Cancel</button><button disabled={submitting} className="primary-button">{submitting?"Saving...":"Create application"}</button></div>
    </form>
  );
}
