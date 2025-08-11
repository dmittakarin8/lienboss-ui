"use client"

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { DollarSign, Users, TrendingUp, Clock, Filter, Plus, Minus, Eye, FileText, HelpCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Select, SelectTrigger, SelectContent, SelectItem } from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useCertificates } from '@/lib/hooks/use-certificates'
import { useCertificatesList } from '@/components/providers/CertificatesListProvider'
import Link from 'next/link'
import { useSession } from '@clerk/nextjs'
import { createSupabaseClientWithAccessToken } from '@/lib/supabase-client'

type SortOption = 'face_amount' | 'bid_count'

const CertificateListView: React.FC = () => {
  const [minFaceAmount, setMinFaceAmount] = useState<number>(0)
  const [sortBy, setSortBy] = useState<SortOption>('face_amount')
  const columnWidths = [
    'w-[140px]',  // Cert ID - wider for better readability
    'w-[300px]',  // Parcel Address - maximize for two-line addresses
    'w-[160px]',  // Face Amount - full currency width
    'w-[180px]',  // Total Outstanding - full currency width
    'w-[140px]',  // Number of Certs - comfortable for pill display
    'w-[120px]',  // Bid Count - adequate for numbers
    'w-[180px]',  // Assessed Value - full currency width
    'w-[140px]',  // Status - comfortable for status pills
    'w-[120px]',  // Action - adequate for two buttons
  ]

  const {
    certificates,
    loading,
    error,
    hasMore,
    totalCount,
    loadMore,
    refresh
  } = useCertificates({
    minFaceAmount,
    sortBy,
    pageSize: 50
  })

  const { setCertificateIds } = useCertificatesList()
  const [watchedIds, setWatchedIds] = useState<Set<string>>(new Set())

  const formatCurrency = (amount: number | null) => {
    if (amount === null) return '—'
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  const sortLabelMap: Record<SortOption, string> = {
    face_amount: 'Face Amount (High → Low)',
    bid_count: 'Bid Count (High → Low)'
  }

  const formatParcelAddress = (certificate: any) => {
    const situsAddress = certificate.situs_address || ''
    const county = certificate.county || ''
    const parcelCity = certificate.parcel_city || ''
    const parcelState = certificate.parcel_state || ''
    
    const jurisdictionFallback = [county, parcelCity, parcelState].filter(Boolean).join(', ')
    
    return {
      line1: situsAddress,
      line2: jurisdictionFallback || '—'
    }
  }

  const handleFaceAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '')
    setMinFaceAmount(value ? parseInt(value) : 0)
  }

  const adjustFaceAmount = (increment: number) => {
    setMinFaceAmount(prev => Math.max(0, prev + increment))
  }

  const clearFilters = () => {
    setMinFaceAmount(0)
  }

  const hasActiveFilters = minFaceAmount > 0

  const handleScroll = useCallback(() => {
    if (loading || !hasMore) return

    const scrollTop = window.scrollY
    const windowHeight = window.innerHeight
    const documentHeight = document.documentElement.scrollHeight

    if (scrollTop + windowHeight >= documentHeight - 200) {
      loadMore()
    }
  }, [loading, hasMore, loadMore])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  // Keep provider updated with current list of IDs for next/prev in modal
  useEffect(() => {
    setCertificateIds(certificates.map(c => c.id))
  }, [certificates, setCertificateIds])

  // Provide list of certificate IDs to enable next/prev in modal later
  // and to facilitate authenticated actions when needed
  const { session } = useSession()
  const supabaseWithAuth = useMemo(() => createSupabaseClientWithAccessToken(() => session?.getToken() ?? null), [session])

  // Load user's watchlist to highlight eyes
  useEffect(() => {
    let ignore = false
    async function load() {
      const { data } = await supabaseWithAuth.from('user_watchlist').select('certificate_details_id')
      if (!ignore && data) setWatchedIds(new Set(data.map(r => r.certificate_details_id)))
    }
    load()
    const handler = () => load()
    window.addEventListener('watchlist-changed', handler as any)
    return () => { ignore = true; window.removeEventListener('watchlist-changed', handler as any) }
  }, [supabaseWithAuth])

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Certificates</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={refresh}>Try Again</Button>
        </div>
      </div>
    )
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-gray-50">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
          {/* Header */}
          <header className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <h1 className="text-3xl font-bold text-gray-900">Tax Lien Certificates</h1>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-sm">
                <span className="text-gray-600 font-medium">
                  {totalCount.toLocaleString()} total certificates available
                </span>
                {hasActiveFilters && (
                  <span className="text-blue-600 font-semibold">
                    {certificates.length.toLocaleString()} matching your filters
                  </span>
                )}
              </div>
            </div>
          </header>

          {/* Controls Bar */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-start gap-6">
              {/* Minimum Face Amount Filter */}
              <div className="flex-1 max-w-md">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Minimum Face Amount
                </label>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => adjustFaceAmount(-500)} 
                    className="h-10 w-10 p-0"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  
                  <div className="relative flex-1">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input 
                      type="text" 
                      value={minFaceAmount.toLocaleString()} 
                      onChange={handleFaceAmountChange} 
                      placeholder="0" 
                      className="pl-9 h-10" 
                    />
                  </div>
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => adjustFaceAmount(500)} 
                    className="h-10 w-10 p-0"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Sort By */}
              <div className="flex-1 max-w-xs">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Sort By
                </label>
                <Select value={sortBy} onValueChange={(value: string) => setSortBy(value as SortOption)}>
                  <SelectTrigger className="h-10">
                    {sortLabelMap[sortBy]}
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="face_amount">Face Amount (High → Low)</SelectItem>
                    <SelectItem value="bid_count">Bid Count (High → Low)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="mt-2">
                <button 
                  onClick={clearFilters} 
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Clear filter
                </button>
              </div>
            )}
          </div>

          {/* Certificates Display */}
          {certificates.length === 0 && !loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Filter className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No certificates match your criteria
              </h3>
              <p className="text-sm text-gray-600 text-center mb-4">
                Try adjusting your filters to see more results.
              </p>
              <Button onClick={clearFilters} variant="outline">
                Reset filters
              </Button>
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden lg:block bg-white rounded-lg border border-gray-200 overflow-x-auto">
                <div className="min-w-[1600px]">
                  <Table className="w-full">
                    <colgroup>{columnWidths.map((w, i) => (<col key={i} className={w} />))}</colgroup>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead className="font-semibold text-gray-900 text-left">Cert ID</TableHead>
                        <TableHead className="font-semibold text-gray-900 text-left">Parcel Address</TableHead>
                        <TableHead className="font-semibold text-gray-900 text-right">Face Amount</TableHead>
                        <TableHead className="font-semibold text-gray-900 text-right">
                          <Tooltip>
                            <TooltipTrigger className="cursor-help inline-flex items-center gap-1 hover:text-blue-600 transition-colors">
                              Total Outstanding
                              <HelpCircle className="w-4 h-4 text-gray-400 hover:text-blue-600" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Sum of all lien face amounts recorded for this parcel across all tax years.</p>
                            </TooltipContent>
                          </Tooltip>
                        </TableHead>
                        <TableHead className="font-semibold text-gray-900 text-center">
                          <Tooltip>
                            <TooltipTrigger className="cursor-help inline-flex items-center gap-1 hover:text-blue-600 transition-colors">
                              Number of Certs
                              <HelpCircle className="w-4 h-4 text-gray-400 hover:text-blue-600" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Count of certificates (tax years) linked to this parcel.</p>
                            </TooltipContent>
                          </Tooltip>
                        </TableHead>
                        <TableHead className="font-semibold text-gray-900 text-right">Bid Count</TableHead>
                        <TableHead className="font-semibold text-gray-900 text-right">Assessed Value</TableHead>
                        <TableHead className="font-semibold text-gray-900 text-center">Status</TableHead>
                        <TableHead className="font-semibold text-gray-900 text-center">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {certificates.map((certificate, index) => {
                        const parcelAddress = formatParcelAddress(certificate)
                        return (
                          <TableRow 
                            key={`${certificate.id}-${index}`}
                            className={cn(
                              "hover:bg-gray-50 transition-colors", 
                              index % 2 === 0 ? "bg-white" : "bg-gray-50/30"
                            )}
                          >
                            <TableCell className="font-medium text-gray-900 text-left whitespace-nowrap">
                              {certificate.cert_id}
                            </TableCell>
                            <TableCell className="text-left">
                              <div className="min-w-0">
                                <div className="font-medium text-gray-900 truncate">
                                  {parcelAddress.line1 || '—'}
                                </div>
                                <div className="text-xs text-gray-500 truncate">
                                  {parcelAddress.line2}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="font-semibold text-gray-900 text-right whitespace-nowrap">
                              {formatCurrency(certificate.face_amount)}
                            </TableCell>
                            <TableCell className="font-medium text-gray-900 text-right whitespace-nowrap">
                              {formatCurrency(certificate.total_face_amount_outstanding)}
                            </TableCell>
                            <TableCell className="text-center whitespace-nowrap">
                              {certificate.group_years_count ? (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                                  {certificate.group_years_count}
                                </span>
                              ) : (
                                '—'
                              )}
                            </TableCell>
                            <TableCell className="font-medium text-right whitespace-nowrap">
                              {certificate.bid_count || 0}
                            </TableCell>
                            <TableCell className="font-medium text-right whitespace-nowrap">
                              {formatCurrency(certificate.assessed_value)}
                            </TableCell>
                            <TableCell className="text-center whitespace-nowrap">
                              {certificate.status === 'Sold' ? (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                                  Sold
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  Available
                                </span>
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="inline-flex items-center justify-center gap-2">
                                <Button variant={watchedIds.has(certificate.id) ? 'default' : 'outline'} size="sm" className="h-8 w-8 p-0">
                                  <Eye className={`h-4 w-4 ${watchedIds.has(certificate.id) ? 'text-white' : ''}`} />
                                </Button>
                                <Link href={`/certificates/${certificate.id}`} scroll={false} prefetch={false}>
                                  <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                                    <FileText className="h-4 w-4" />
                                  </Button>
                                </Link>
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Tablet/Mobile Card Grid */}
              <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-6">
                {certificates.map((certificate, index) => {
                  const parcelAddress = formatParcelAddress(certificate)
                  return (
                    <Card key={`${certificate.id}-${index}`} className="hover:shadow-lg transition-shadow duration-200">
                      <CardContent className="p-6">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-gray-900 text-lg mb-1 truncate">
                              {certificate.cert_id}
                            </h3>
                            <p className="text-sm text-gray-600 truncate">
                              {certificate.parcel_id || 'N/A'}
                            </p>
                          </div>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 ml-3">
                            {certificate.status === 'Sold' ? 'Sold' : 'Available'}
                          </span>
                        </div>

                        {/* Parcel Address */}
                        <div className="mb-4">
                          <div className="min-w-0">
                            <p className="text-sm text-gray-900 font-medium truncate">
                              {parcelAddress.line1 || '—'}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {parcelAddress.line2}
                            </p>
                          </div>
                        </div>

                        {/* Metrics Grid */}
                        <div className="grid grid-cols-2 gap-4 mb-6">
                          <div className="flex items-center space-x-3">
                            <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-lg">
                              <DollarSign className="w-4 h-4 text-green-600" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-gray-900">
                                {formatCurrency(certificate.face_amount)}
                              </p>
                              <p className="text-xs text-gray-600">Face Amount</p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3">
                            <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-lg">
                              <Users className="w-4 h-4 text-blue-600" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-gray-900">
                                {certificate.bid_count || 0}
                              </p>
                              <p className="text-xs text-gray-600">Bid Count</p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3">
                            <div className="flex items-center justify-center w-8 h-8 bg-purple-100 rounded-lg">
                              <TrendingUp className="w-4 h-4 text-purple-600" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-gray-900">
                                {formatCurrency(certificate.assessed_value)}
                              </p>
                              <p className="text-xs text-gray-600">Assessed Value</p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3">
                            <div className="flex items-center justify-center w-8 h-8 bg-orange-100 rounded-lg">
                              <Clock className="w-4 h-4 text-orange-600" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-gray-900">
                                {certificate.auction_year || 'N/A'}
                              </p>
                              <p className="text-xs text-gray-600">Auction Year</p>
                            </div>
                          </div>

                          {/* Total Outstanding */}
                          <div className="flex items-center space-x-3">
                            <div className="flex items-center justify-center w-8 h-8 bg-emerald-100 rounded-lg">
                              <DollarSign className="w-4 h-4 text-emerald-600" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-gray-900">
                                {formatCurrency(certificate.total_face_amount_outstanding)}
                              </p>
                              <p className="text-xs text-gray-600">Total Outstanding</p>
                            </div>
                          </div>

                          {/* Number of Certs */}
                          <div className="flex items-center space-x-3">
                            <div className="flex items-center justify-center w-8 h-8 bg-gray-100 rounded-lg">
                              <FileText className="w-4 h-4 text-gray-600" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-gray-900">
                                {certificate.group_years_count ? (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                                    {certificate.group_years_count}
                                  </span>
                                ) : (
                                  '—'
                                )}
                              </p>
                              <p className="text-xs text-gray-600">Number of Certs</p>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="flex-1">
                            <Eye className="h-4 w-4 mr-2" />
                            Watch
                          </Button>
                          <Button variant="outline" size="sm" className="flex-1">
                            <FileText className="h-4 w-4 mr-2" />
                            Details
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>

              {/* Loading indicator */}
              {loading && (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </TooltipProvider>
  )
}

export default CertificateListView
