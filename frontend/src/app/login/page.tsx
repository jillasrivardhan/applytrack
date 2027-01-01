"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { BriefcaseBusiness, CheckCircle2, ShieldCheck } from "lucide-react";

function CallbackError() {
  const authError = useSearchParams().get("auth_error");
  const message =
    authError === "exchange_failed"
      ? "Google sign-in did not finish. Please try again and select the account you want to use."
      : authError === "provider_error"
        ? "Google could not complete sign-in. Please try again."
        : "";

  return message ? (
    <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{message}</div>
  ) : null;
}

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const loginInProgress = useRef(false);
  useEffect(() => {
    createClient().auth.getSession().then(({ data }) => {
      if (data.session) router.replace("/dashboard");
    });
  }, [router]);
  const login = async () => {
    if (loginInProgress.current) return;
    loginInProgress.current = true;
    setLoading(true);
    setError("");
    try {
      const { error: authError } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: { prompt: "select_account" },
        },
      });
      if (authError) {
        setError(authError.message);
        setLoading(false);
        loginInProgress.current = false;
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not start Google sign-in.");
      setLoading(false);
      loginInProgress.current = false;
    }
  };
  return (
    <main className="grid min-h-screen bg-slate-950 lg:grid-cols-[1.1fr_.9fr]">
      <section className="hidden flex-col justify-between p-12 text-white lg:flex">
        <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-500 font-bold">A</span><span className="text-xl font-semibold">ApplyTrack</span></div>
        <div className="max-w-xl"><h1 className="text-5xl font-semibold leading-[1.08] tracking-tight">One dashboard.<br />Every application.<br /><span className="text-indigo-400">Zero confusion.</span></h1><div className="mt-10 grid gap-4 text-sm text-slate-300"><div className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-emerald-400" />Track applications, rounds, and deadlines</div><div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-indigo-400" />Private, secure, and user-specific</div></div></div>
        <p className="text-sm text-slate-500">Built for internships, jobs, and every next opportunity.</p>
      </section>
      <section className="flex items-center justify-center bg-white px-6 py-12 dark:bg-slate-950">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center lg:text-left"><div className="mx-auto mb-5 grid h-12 w-12 place-items-center rounded-xl bg-indigo-600 text-white lg:hidden"><BriefcaseBusiness /></div><h2 className="text-3xl font-semibold tracking-tight">Welcome back</h2><p className="mt-2 text-sm text-slate-500">Sign in to continue to ApplyTrack</p></div>
          {error && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <Suspense fallback={null}><CallbackError /></Suspense>
          <button onClick={login} disabled={loading} className="flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"><span className="text-sm font-bold text-red-500">G</span>{loading ? "Connecting..." : "Continue with Google"}</button>
          <p className="mt-6 text-center text-xs text-slate-400">By continuing, you agree to use ApplyTrack responsibly.</p>
        </div>
      </section>
    </main>
  );
}
