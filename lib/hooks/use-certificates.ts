import { useState, useEffect, useCallback } from 'react'
import { supabase, type CertificateDetails } from '@/lib/supabase'

interface UseCertificatesOptions {
  minFaceAmount?: number
  sortBy?: 'face_amount' | 'bid_count'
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

      // Build the query
      let query = supabase
        .from('core_certificate_details')
        .select('*', { count: 'exact' })

      // Apply filters
      if (minFaceAmount > 0) {
        query = query.gte('face_amount', minFaceAmount)
      }

      // Apply sorting
      const sortColumn = sortBy === 'bid_count' ? 'bid_count' : 'face_amount'
      query = query.order(sortColumn, { ascending: false })

      // Apply pagination
      const from = page * pageSize
      const to = from + pageSize - 1
      query = query.range(from, to)

      const { data, error: fetchError, count } = await query

      if (fetchError) {
        throw new Error(fetchError.message)
      }

      if (data) {
        if (append) {
          setCertificates(prev => [...prev, ...data])
        } else {
          setCertificates(data)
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
