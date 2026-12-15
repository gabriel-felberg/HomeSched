import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", database: "connected", supabaseConfigured: isSupabaseConfigured });
  } catch {
    return NextResponse.json({ status: "error", database: "unavailable", supabaseConfigured: isSupabaseConfigured }, { status: 503 });
  }
}
