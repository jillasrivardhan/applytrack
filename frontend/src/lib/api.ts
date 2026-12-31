import { createClient } from "./supabase/client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const supabase = createClient();
  let { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    const refreshed = await supabase.auth.refreshSession();
    session = refreshed.data.session;
  }
  if (!session?.access_token) {
    throw new Error("Please sign in again.");
  }
  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${session.access_token}`);
  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers, cache: "no-store" });
  } catch {
    throw new Error("Could not reach the ApplyTrack API. Verify that the backend is running.");
  }
  if (response.status === 401) {
    const refreshed = await supabase.auth.refreshSession();
    if (refreshed.data.session?.access_token) {
      headers.set("Authorization", `Bearer ${refreshed.data.session.access_token}`);
      try {
        response = await fetch(`${API_URL}${path}`, { ...options, headers, cache: "no-store" });
      } catch {
        throw new Error("Could not reach the ApplyTrack API. Verify that the backend is running.");
      }
    }
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({ detail: "Request failed." }));
    throw new Error(typeof body.detail === "string" ? body.detail : "Request failed.");
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}
