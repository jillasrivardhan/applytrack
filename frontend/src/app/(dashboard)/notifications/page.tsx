"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Check, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDateTimeDMY } from "@/lib/format";

type Notification={id:string;title:string;message:string;notification_type:string;is_read:boolean;application_id:string|null;created_at:string};
type Reminder={id:string;title:string;reminder_at:string;is_completed:boolean;application_id:string|null};

export default function NotificationsPage() {
  const qc=useQueryClient();
  const {data:notifications=[],isLoading,error}=useQuery({queryKey:["notifications"],queryFn:()=>apiFetch<Notification[]>("/notifications")});
  const {data:reminders=[],isLoading:remindersLoading}=useQuery({queryKey:["reminders"],queryFn:()=>apiFetch<Reminder[]>("/reminders")});
  const markRead=async(id:string)=>{try{await apiFetch(`/notifications/${id}`,{method:"PATCH"});qc.invalidateQueries({queryKey:["notifications"]})}catch(e){toast.error((e as Error).message)}};
  const markAllRead=async()=>{try{await apiFetch("/notifications/mark-all-read",{method:"POST"});toast.success("Notifications marked as read");qc.invalidateQueries({queryKey:["notifications"]})}catch(e){toast.error((e as Error).message)}};
  const deleteNotification=async(id:string)=>{if(!window.confirm("Delete this notification?"))return;try{await apiFetch(`/notifications/${id}`,{method:"DELETE"});toast.success("Notification deleted");qc.invalidateQueries({queryKey:["notifications"]})}catch(e){toast.error((e as Error).message)}};
  const deleteReminder=async(reminder:Reminder)=>{if(!window.confirm("Delete this reminder?"))return;try{await apiFetch(`/reminders/${reminder.id}`,{method:"DELETE"});toast.success("Reminder deleted");qc.invalidateQueries({queryKey:["reminders"]})}catch(e){toast.error((e as Error).message)}};
  const createReminder=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    const formElement=event.currentTarget;
    const form=new FormData(formElement);
    const title=String(form.get("title")||"");
    const reminderAt=String(form.get("reminder_at")||"");
    if(!title||!reminderAt)return;
    try{
      await apiFetch("/reminders",{method:"POST",body:JSON.stringify({title,reminder_at:new Date(reminderAt).toISOString()})});
      toast.success("Reminder created");
      formElement.reset();
      qc.invalidateQueries({queryKey:["reminders"]});
    }catch(e){toast.error((e as Error).message)}
  };
  const updateReminder=async(reminder:Reminder,patch:Partial<Reminder>)=>{
    try{
      await apiFetch(`/reminders/${reminder.id}`,{method:"PATCH",body:JSON.stringify(patch)});
      qc.invalidateQueries({queryKey:["reminders"]});
    }catch(e){toast.error((e as Error).message)}
  };
  const snoozeReminder=async(reminder:Reminder)=>{
    try{
      await apiFetch(`/reminders/${reminder.id}/snooze?minutes=30`,{method:"POST"});
      toast.success("Reminder snoozed by 30 minutes");
      qc.invalidateQueries({queryKey:["reminders"]});
    }catch(e){toast.error((e as Error).message)}
  };
  return (
    <div className="space-y-5">
      <div><p className="text-sm text-slate-500">Updates</p><h1 className="mt-1 text-2xl font-semibold">Notifications</h1></div>
      {notifications.length > 0 && (
        <div className="flex justify-end">
          <button type="button" onClick={markAllRead} className="secondary-button">Mark all as read</button>
        </div>
      )}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
        <h2 className="font-semibold">Reminders</h2>
        <form onSubmit={createReminder} className="mt-4 grid gap-3 sm:grid-cols-[1fr_220px_auto]">
          <input name="title" required placeholder="Reminder title" className="h-10 rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-800 dark:bg-slate-900" />
          <input name="reminder_at" required type="datetime-local" className="h-10 rounded-lg border border-slate-200 px-3 text-sm dark:border-slate-800 dark:bg-slate-900" />
          <button className="h-10 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white">Add reminder</button>
        </form>
        {remindersLoading ? <div className="mt-4 h-20 animate-pulse rounded-lg bg-slate-100" /> : reminders.length ? (
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {reminders.map((reminder) => (
              <div key={reminder.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="min-w-48 flex-1"><p className={reminder.is_completed ? "text-sm line-through text-slate-400" : "text-sm font-medium"}>{reminder.title}</p><p className="text-xs text-slate-500">{formatDateTimeDMY(reminder.reminder_at)}</p></div>
                {!reminder.is_completed && <button type="button" onClick={() => snoozeReminder(reminder)} className="h-8 rounded-lg border border-slate-200 px-3 text-xs font-medium dark:border-slate-800">Snooze</button>}
                <button type="button" onClick={() => updateReminder(reminder,{is_completed:!reminder.is_completed})} className="h-8 rounded-lg border border-slate-200 px-3 text-xs font-medium dark:border-slate-800">{reminder.is_completed ? "Reopen" : "Complete"}</button>
                <button type="button" onClick={() => deleteReminder(reminder)} aria-label={`Delete reminder ${reminder.title}`} className="grid h-8 w-8 place-items-center rounded-lg border border-red-200 text-red-600"><Trash2 className="h-4 w-4"/></button>
              </div>
            ))}
          </div>
        ) : <p className="mt-5 text-center text-sm text-slate-500">No reminders yet.</p>}
      </section>
      {isLoading ? (
        <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">{(error as Error).message}</div>
      ) : notifications.length ? (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <article key={notification.id} className={`flex items-start gap-4 rounded-xl border p-4 ${notification.is_read ? "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950" : "border-indigo-200 bg-indigo-50/50 dark:border-indigo-900 dark:bg-indigo-950/30"}`}>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-indigo-600 dark:bg-slate-900"><Bell className="h-4 w-4"/></span>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{notification.title}</p>
                <p className="mt-1 text-sm text-slate-500">{notification.message}</p>
                <p className="mt-2 text-xs text-slate-400">{formatDateTimeDMY(notification.created_at)}</p>
              </div>
              <div className="flex gap-2">
                {!notification.is_read && <button onClick={() => markRead(notification.id)} aria-label="Mark as read" className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200"><Check className="h-4 w-4"/></button>}
                <button onClick={() => deleteNotification(notification.id)} aria-label={`Delete notification ${notification.title}`} className="grid h-8 w-8 place-items-center rounded-lg border border-red-200 text-red-600"><Trash2 className="h-4 w-4"/></button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 py-16 text-center">
          <p className="font-medium">You are all caught up</p>
          <p className="mt-1 text-sm text-slate-500">No notifications right now.</p>
        </div>
      )}
    </div>
  );
}
