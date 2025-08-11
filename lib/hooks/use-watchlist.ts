import { useEffect, useState, useMemo } from 'react'
import { createSupabaseClientWithAccessToken } from '@/lib/supabase-client'
import { useSession } from '@clerk/nextjs'

export interface WatchlistItem {
  watchlist_id: string
  added_to_watchlist: string
  notes: string | null
  cert_id: string
  situs_address: string | null
  parcel_city: string | null
  parcel_state: string | null
  county: string | null
  face_amount: number | null
}

export function useWatchlist() {
  const [watchlistItems, setWatchlistItems] = useState<WatchlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { session } = useSession()
  
  const supabase = useMemo(() => createSupabaseClientWithAccessToken(() => session?.getToken() ?? null), [session])

  useEffect(() => {
    async function fetchWatchlist() {
      try {
        setLoading(true)
        
        const { data, error } = await supabase
          .from('user_watchlist')
          .select(`
            id,
            created_at,
            notes,
            certificate_details_id
          `)
          .order('created_at', { ascending: false })
          .limit(5)

        if (error) {
          throw error
        }

        // For now, return basic watchlist data without certificate details
        // We can enhance this later with proper joins
        const transformedData: WatchlistItem[] = data?.map(item => ({
          watchlist_id: item.id,
          added_to_watchlist: item.created_at,
          notes: item.notes,
          cert_id: item.certificate_details_id || '',
          situs_address: null,
          parcel_city: null,
          parcel_state: null,
          county: null,
          face_amount: null
        })) || []

        setWatchlistItems(transformedData)
      } catch (err) {
        console.error('Error fetching watchlist:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch watchlist')
      } finally {
        setLoading(false)
      }
    }

    if (session) {
      fetchWatchlist()
    } else {
      setLoading(false)
      setWatchlistItems([])
    }
  }, [supabase, session])

  return { watchlistItems, loading, error }
}
