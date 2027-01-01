import { redirect } from "next/navigation";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; error_code?: string }>;
}) {
  const { error, error_code } = await searchParams;
  if (error || error_code) {
    redirect("/login?auth_error=provider_error");
  }
  redirect("/dashboard");
}
