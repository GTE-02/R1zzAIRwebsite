import { createClient, SupabaseClient } from "@supabase/supabase-js";

function hasRealValue(val: string | undefined): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  return (
    trimmed.length > 0 &&
    !trimmed.includes("your-project-id") &&
    !trimmed.includes("your-supabase-service-role-key")
  );
}

export function isSupabaseConfigured(): boolean {
  return (
    hasRealValue(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    hasRealValue(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

export function isSupabasePublicReadConfigured(): boolean {
  return (
    hasRealValue(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    hasRealValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

let cachedServerClient: SupabaseClient | null = null;
let cachedReadClient: SupabaseClient | null = null;

export function getSupabaseServerClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (cachedServerClient) return cachedServerClient;

  cachedServerClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );
  return cachedServerClient;
}

export function getSupabasePublicClient(): SupabaseClient | null {
  if (!isSupabasePublicReadConfigured()) return null;
  if (cachedReadClient) return cachedReadClient;

  cachedReadClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );
  return cachedReadClient;
}
