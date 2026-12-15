import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const supabase = await createSupabaseServerClient();
  if (code && supabase) await supabase.auth.exchangeCodeForSession(code);
  const requested = url.searchParams.get("next");
  const candidate = requested?.startsWith("/") ? new URL(requested, url.origin) : new URL("/painel", url.origin);
  const destination = candidate.origin === url.origin ? candidate : new URL("/painel", url.origin);
  return NextResponse.redirect(destination);
}
