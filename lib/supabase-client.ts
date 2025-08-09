import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export function createSupabaseClientWithAccessToken(getAccessToken?: () => Promise<string | null> | string | null): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  return createClient(supabaseUrl, anonKey, {
    async accessToken() {
      if (!getAccessToken) return null
      const token = typeof getAccessToken === 'function' ? await getAccessToken() : getAccessToken
      return token ?? null
    },
  })
}


