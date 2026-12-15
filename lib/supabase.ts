import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && key);

/**
 * Cliente opcional. O HomeSched reconstruído usa PostgreSQL/Prisma para os
 * dados centrais; configure estas variáveis se for reativar recursos Supabase.
 */
export const supabase = isSupabaseConfigured && url && key
  ? createClient(url, key)
  : null;
