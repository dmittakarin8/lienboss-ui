import { supabase } from '@/lib/supabase'
import type { AuctionListItem, AuctionDetail, AuctionsQueryParams } from './types'

/**
 * Fetch auction list with proper sorting and filtering
 */
export async function getAuctionsSchedule(params: AuctionsQueryParams): Promise<AuctionListItem[]> {
  const { status, pastWindowDays = 30 } = params

  let query = supabase
    .from('auctions_list_v')
    .select('*')

  // Apply status-specific filtering and sorting
  switch (status) {
    case 'active':
      query = query
        .eq('status_bucket', 'active')
        .order('window_end_utc', { ascending: true }) // ending soon first
      break

    case 'upcoming':
      query = query
        .eq('status_bucket', 'upcoming')
        .order('window_start_utc', { ascending: true }) // starting soon first
      break

    case 'past':
      // Filter to last N days based on pastWindowDays
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - pastWindowDays)
      
      query = query
        .eq('status_bucket', 'past')
        .gte('window_end_utc', cutoffDate.toISOString())
        .order('window_end_utc', { ascending: false }) // most recent first
      break
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching auctions:', error)
    throw new Error('Failed to fetch auctions')
  }

  return data || []
}

/**
 * Fetch single auction detail with heavy fields
 */
export async function getAuctionDetail(id: string): Promise<AuctionDetail> {
  const { data, error } = await supabase
    .from('auctions_detail_v')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching auction detail:', error)
    throw new Error('Failed to fetch auction details')
  }

  if (!data) {
    throw new Error('Auction not found')
  }

  return data
}

/**
 * Get the next window size for "Load more" functionality
 */
export function getNextPastWindow(currentWindowDays: number): number {
  return currentWindowDays + 30
}
