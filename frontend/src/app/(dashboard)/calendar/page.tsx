"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  type: "deadline" | "round" | "reminder";
  application_id: string | null;
  round_id?: string;
  color: string;
};

export default function CalendarPage() {
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [showForm, setShowForm] = useState(false);
  const qc = useQueryClient();
  const start = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
  const end = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0);
  const startKey = `${start.getFullYear()}-${String(start.getMonth()+1).padStart(2,"0")}-${String(start.getDate()).padStart(2,"0")}`;
  const endKey = `${end.getFullYear()}-${String(end.getMonth()+1).padStart(2,"0")}-${String(end.getDate()).padStart(2,"0")}`;
  const { data: events = [], isLoading, error } = useQuery({
    queryKey: ["calendar", startKey],
    queryFn: () => apiFetch<CalendarEvent[]>(`/calendar/events?start=${startKey}&end=${endKey}`),
  });

  const moveMonth = (offset: number) => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + offset, 1));
  const days = end.getDate();
  const offset = start.getDay();
  const today = new Date();

  const addReminder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const title = String(form.get("title") || "");
    const reminderAt = String(form.get("reminder_at") || "");
    if (!title || !reminderAt) return;
    try {
      await apiFetch("/reminders", { method: "POST", body: JSON.stringify({ title, reminder_at: new Date(reminderAt).toISOString() }) });
      toast.success("Calendar reminder added");
      formElement.reset();
      setShowForm(false);
      qc.invalidateQueries({ queryKey: ["calendar"] });
    } catch (caught) {
      toast.error((caught as Error).message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">{visibleMonth.toLocaleString("en",{month:"long",year:"numeric"})}</p>
          <h1 className="page-title">Calendar</h1>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => moveMonth(-1)} className="secondary-button px-3" aria-label="Previous month"><ChevronLeft className="h-4 w-4"/></button>
          <button type="button" onClick={() => setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1))} className="secondary-button">Today</button>
          <button type="button" onClick={() => moveMonth(1)} className="secondary-button px-3" aria-label="Next month"><ChevronRight className="h-4 w-4"/></button>
          <button type="button" onClick={() => setShowForm(true)} className="primary-button"><Plus className="h-4 w-4"/>Add reminder</button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={addReminder} className="surface grid gap-3 p-4 sm:grid-cols-[1fr_220px_auto_auto]">
          <input name="title" required placeholder="Reminder title" className="field"/>
          <input name="reminder_at" required type="datetime-local" className="field"/>
          <button type="button" onClick={() => setShowForm(false)} className="secondary-button">Cancel</button>
          <button className="primary-button">Add to calendar</button>
        </form>
      )}

      <div className="mb-3 flex flex-wrap gap-5 text-sm" style={{color:"var(--foreground-secondary)"}}>
        <span><i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-red-500"/>Deadline</span>
        <span><i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-blue-500"/>Assessment</span>
        <span><i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-violet-500"/>Interview</span>
        <span><i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-emerald-500"/>Reminder</span>
      </div>

      {isLoading ? (
        <div className="surface h-[520px] animate-pulse"/>
      ) : error ? (
        <div className="surface p-5 text-sm text-red-600">{(error as Error).message}</div>
      ) : (
        <div className="surface overflow-hidden">
          <div className="grid grid-cols-7 border-b" style={{borderColor:"var(--border)"}}>
            {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((day)=><div key={day} className="px-2 py-3 text-center text-sm font-semibold" style={{color:"var(--foreground-muted)"}}>{day}</div>)}
          </div>
          <div className="grid grid-cols-7">
            {Array.from({length:offset}).map((_,i)=><div key={`empty-${i}`} className="min-h-[92px] border-b border-r" style={{borderColor:"var(--border)",background:"var(--surface-muted)"}}/> )}
            {Array.from({length:days}).map((_,i)=>{
              const day=i+1;
              const dayEvents=events.filter((event)=>{
                const eventDate=event.start.length >= 10 ? event.start.slice(0,10).split("-").map(Number) : [];
                return eventDate.length===3 && eventDate[0]===visibleMonth.getFullYear() && eventDate[1]-1===visibleMonth.getMonth() && eventDate[2]===day;
              });
              const isToday=today.getFullYear()===visibleMonth.getFullYear() && today.getMonth()===visibleMonth.getMonth() && today.getDate()===day;
              return (
                <div key={day} className="min-h-[92px] border-b border-r p-2" style={{borderColor:"var(--border)"}}>
                  <span className={`grid h-7 w-7 place-items-center rounded-full text-sm ${isToday ? "text-white" : ""}`} style={isToday ? {background:"var(--primary)"} : {color:"var(--foreground-secondary)"}}>{day}</span>
                  <div className="mt-1 space-y-1">
                    {dayEvents.slice(0,3).map((item)=>item.application_id ? (
                      <Link href={`/applications/${item.application_id}`} key={item.id} className="block truncate rounded px-1.5 py-1 text-xs font-semibold text-white" style={{background:item.color}}>{item.title}</Link>
                    ) : (
                      <div key={item.id} className="truncate rounded px-1.5 py-1 text-xs font-semibold text-white" style={{background:item.color}}>{item.title}</div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
