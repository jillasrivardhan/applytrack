"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { createClient } from "@/lib/supabase/client";

export default function SettingsPage() {
  const qc=useQueryClient();const [theme,setTheme]=useState("system");
  const [loginEmail,setLoginEmail]=useState("");
  const {data:user,isLoading}=useQuery({queryKey:["profile"],queryFn:()=>apiFetch<{id:string;full_name:string|null;avatar_url:string|null;timezone:string;theme_preference:string;date_format:string}>("/users/me")});
  useEffect(()=>{if(user?.theme_preference)setTheme(user.theme_preference)},[user]);
  useEffect(()=>{
    if(theme === "system"){
      const apply=()=>document.documentElement.classList.toggle("dark",window.matchMedia("(prefers-color-scheme: dark)").matches);
      apply();
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",apply);
      return ()=>window.matchMedia("(prefers-color-scheme: dark)").removeEventListener("change",apply);
    }
    document.documentElement.classList.toggle("dark",theme === "dark");
  },[theme]);
  useEffect(()=>{
    createClient().auth.getUser().then(({data})=>setLoginEmail(data.user?.email||""));
  },[]);
  const save=async(e:React.FormEvent<HTMLFormElement>)=>{e.preventDefault();const form=new FormData(e.currentTarget);try{await apiFetch("/users/me",{method:"PATCH",body:JSON.stringify({full_name:String(form.get("full_name")||""),timezone:String(form.get("timezone")),theme_preference:theme,date_format:String(form.get("date_format"))})});localStorage.setItem("applytrack-theme",theme);toast.success("Settings saved");qc.invalidateQueries({queryKey:["profile"]})}catch(e){toast.error((e as Error).message)}};
  const logout=async()=>{await createClient().auth.signOut();window.location.href="/login"};
  const deleteAccount=async()=>{if(!window.confirm("Delete your ApplyTrack profile and all associated records? This cannot be undone."))return;try{await apiFetch("/users/me",{method:"DELETE"});await createClient().auth.signOut();toast.success("Account records deleted");window.location.href="/login"}catch(e){toast.error((e as Error).message)}};
  if(isLoading)return <div className="surface h-96 animate-pulse" />;
  return (
    <form onSubmit={save} className="mx-auto max-w-3xl space-y-6">
      <div className="page-header mb-0"><div><p className="page-eyebrow">Personal preferences</p><h1 className="page-title">Settings</h1></div></div>
      <section className="surface p-6">
        <h2 className="section-title">Profile</h2>
        <p className="supporting-text mt-1">Manage the details used throughout ApplyTrack.</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium" style={{color:"var(--foreground-secondary)"}}>Display name<input name="full_name" defaultValue={user?.full_name||""} className="field"/></label>
          <label className="grid gap-2 text-sm font-medium" style={{color:"var(--foreground-secondary)"}}>Login email<input value={loginEmail} readOnly className="field" style={{background:"var(--surface-muted)"}}/></label>
          <label className="grid gap-2 text-sm font-medium" style={{color:"var(--foreground-secondary)"}}>Timezone<select name="timezone" defaultValue={user?.timezone||"UTC"} className="field"><option>UTC</option><option>America/New_York</option><option>Europe/London</option><option>Asia/Kolkata</option><option>Asia/Singapore</option></select></label>
          <label className="grid gap-2 text-sm font-medium" style={{color:"var(--foreground-secondary)"}}>Date format<select name="date_format" defaultValue={user?.date_format||"MMM D, YYYY"} className="field"><option>MMM D, YYYY</option><option>DD/MM/YYYY</option><option>YYYY-MM-DD</option></select></label>
        </div>
      </section>
      <section className="surface p-6">
        <h2 className="section-title">Appearance</h2>
        <p className="supporting-text mt-1">Choose how ApplyTrack looks on this device.</p>
        <div className="mt-5 grid grid-cols-3 gap-3">
          {["light","dark","system"].map((value)=>(
            <button type="button" key={value} onClick={()=>setTheme(value)} className="surface-flat h-16 text-sm font-semibold capitalize" style={theme===value?{borderColor:"var(--primary)",background:"var(--primary-soft)",color:"var(--primary)"}:{color:"var(--foreground-secondary)"}}>{value}</button>
          ))}
        </div>
      </section>
      <section className="surface p-6" style={{borderColor:"color-mix(in srgb, #dc2626 35%, var(--border))"}}>
        <h2 className="section-title text-red-600">Danger zone</h2>
        <p className="supporting-text mt-2">Delete all ApplyTrack records associated with your profile. This cannot be undone.</p>
        <button type="button" onClick={deleteAccount} className="secondary-button mt-4 text-red-600" style={{borderColor:"color-mix(in srgb, #dc2626 45%, var(--border))"}}>Delete account data</button>
      </section>
      <div className="flex items-center justify-between">
        <button type="button" onClick={logout} className="secondary-button">Log out</button>
        <button className="primary-button">Save settings</button>
      </div>
    </form>
  );
}
