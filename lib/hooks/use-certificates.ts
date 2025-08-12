import { useState, useEffect, useCallback } from 'react'
import { supabase, type CertificateDetails } from '@/lib/supabase'

interface UseCertificatesOptions {
  minFaceAmount?: number
  sortBy?: 'face_amount' | 'ending_soon'
  pageSize?: number
}

interface UseCertificatesReturn {
  certificates: CertificateDetails[]
  loading: boolean
  error: string | null
  hasMore: boolean
  totalCount: number
  loadMore: () => void
  refresh: () => void
}

export function useCertificates({
  minFaceAmount = 0,
  sortBy = 'face_amount',
  pageSize = 50
}: UseCertificatesOptions = {}): UseCertificatesReturn {
  const [certificates, setCertificates] = useState<CertificateDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [currentPage, setCurrentPage] = useState(0)

  const fetchCertificates = useCallback(async (page: number = 0, append: boolean = false) => {
    try {
      setLoading(true)
      setError(null)

      // Build the query using the new view
      let query = supabase
        .from('certificate_details_with_bidding_times')
        .select(`
          id,
          cert_id,
          parcel_id,
          auction_year,
          situs_address,
          parcel_zip,
          parcel_city,
          parcel_state,
          assessed_value,
          face_amount,
          owner_name,
          status,
          bid_count,
          valuation_land,
          valuation_building,
          valuation_total,
          legal_description,
          source_url,
          created_at,
          tax_year,
          vendor_platform,
          state,
          county,
          city,
          total_face_amount_outstanding,
          group_years_count,
          bidding_start_utc,
          bidding_end_utc
        `, { count: 'exact' })
        .eq('status', 'Available')

      // Apply filters
      if (minFaceAmount > 0) {
        query = query.gte('face_amount', minFaceAmount)
      }

      // Apply sorting
      if (sortBy === 'ending_soon') {
        // Sort by bidding_end_utc ascending (earliest first), nulls first (will be handled client-side)
        query = query.order('bidding_end_utc', { ascending: true, nullsFirst: true })
      } else {
        query = query.order('face_amount', { ascending: false })
      }

      // Apply pagination
      const from = page * pageSize
      const to = from + pageSize - 1
      query = query.range(from, to)

      const { data, error: fetchError, count } = await query

      if (fetchError) {
        throw new Error(fetchError.message)
      }

      if (data) {
        // Handle client-side sorting for ending_soon to move nulls to the end
        let processedData = data
        if (sortBy === 'ending_soon') {
          processedData = data.sort((a, b) => {
            // Move nulls to the end
            if (!a.bidding_end_utc && !b.bidding_end_utc) return 0
            if (!a.bidding_end_utc) return 1
            if (!b.bidding_end_utc) return -1
            
            // Sort by date ascending (earliest first)
            return new Date(a.bidding_end_utc).getTime() - new Date(b.bidding_end_utc).getTime()
          })
        }

        if (append) {
          setCertificates(prev => [...prev, ...processedData])
        } else {
          setCertificates(processedData)
        }
        
        setTotalCount(count || 0)
        setHasMore(data.length === pageSize)
        setCurrentPage(page)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }, [minFaceAmount, sortBy, pageSize])

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchCertificates(currentPage + 1, true)
    }
  }, [loading, hasMore, currentPage, fetchCertificates])

  const refresh = useCallback(() => {
    setCertificates([])
    setCurrentPage(0)
    setHasMore(true)
    fetchCertificates(0, false)
  }, [fetchCertificates])

  // Initial load
  useEffect(() => {
    fetchCertificates(0, false)
  }, [fetchCertificates])

  return {
    certificates,
    loading,
    error,
    hasMore,
    totalCount,
    loadMore,
    refresh
  }
}
