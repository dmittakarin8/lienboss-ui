"use client"

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { DollarSign, Users, TrendingUp, Clock, Filter, Plus, Minus, Eye, FileText, HelpCircle, ChevronDown, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Select, SelectTrigger, SelectContent, SelectItem } from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Badge } from '@/components/ui/badge'
import { useRelativeTime } from '@/lib/hooks/use-relative-time'
import { BiddingEndsCell } from '@/components/bidding-ends-cell'
import { useCertificates } from '@/lib/hooks/use-certificates'
import { useCertificatesList } from '@/components/providers/CertificatesListProvider'
import { useSession } from '@clerk/nextjs'
import { createSupabaseClientWithAccessToken } from '@/lib/supabase-client'
import { useRouter } from 'next/navigation'

type SortOption = 'face_amount' | 'ending_soon'

const CertificateListView: React.FC = () => {
  const router = useRouter()
  const [minFaceAmount, setMinFaceAmount] = useState<number>(0)
  const [sortBy, setSortBy] = useState<SortOption>('face_amount')
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())
  
  // Fixed column widths to prevent shifting - total width: 1070px
  const columnWidths = [
    'w-[40px]',   // Chevron column - minimal width
    'w-[220px]',  // Parcel Address - increased width for more text
    'w-[150px]',  // Bidding Ends
    'w-[140px]',  // Face Amount
    'w-[160px]',  // Total Outstanding
    'w-[120px]',  // Number of Certs
    'w-[160px]',  // Assessed Value
    'w-[120px]',  // Action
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
    ending_soon: 'Ending Soon'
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

  const toggleRowExpansion = (certificateId: string) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev)
      if (newSet.has(certificateId)) {
        newSet.delete(certificateId)
      } else {
        newSet.add(certificateId)
      }
      return newSet
    })
  }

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
      <div>
        {/* Prominent Certificate Count - Centered */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {totalCount.toLocaleString()} Certificates Available
          </h1>
          {hasActiveFilters && (
            <p className="text-lg text-blue-600 font-semibold">
              {certificates.length.toLocaleString()} matching your filters
            </p>
          )}
        </div>

        {/* Controls Bar */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Filters:</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Min Face Amount:</span>
                <div className="flex items-center space-x-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => adjustFaceAmount(-1000)}
                    className="h-8 w-8 p-0"
                  >
                    <Minus className="w-3 h-3" />
                  </Button>
                  <Input
                    type="text"
                    value={minFaceAmount > 0 ? minFaceAmount.toLocaleString() : ''}
                    onChange={handleFaceAmountChange}
                    placeholder="0"
                    className="w-24 h-8 text-center"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => adjustFaceAmount(1000)}
                    className="h-8 w-8 p-0"
                  >
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Sort by:</span>
                <Select value={sortBy} onValueChange={(value: string) => setSortBy(value as SortOption)}>
                  <SelectTrigger className="w-48">
                    {sortLabelMap[sortBy]}
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="face_amount">Face Amount (High → Low)</SelectItem>
                    <SelectItem value="ending_soon">Ending Soon</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {hasActiveFilters && (
                <Button onClick={clearFilters} variant="outline" size="sm">
                  Clear filters
                </Button>
              )}
            </div>
          </div>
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
            {/* Desktop Table View - Proper ShadCN Structure */}
            <div className="hidden lg:block bg-white rounded-lg border border-gray-200">
              <div className="overflow-x-auto">
                <Table className="min-w-[1070px]">
                  <colgroup>{columnWidths.map((w, i) => (<col key={i} className={w} />))}</colgroup>
                  <TableHeader className="sticky top-0 z-10 bg-gray-50 shadow-sm">
                    <TableRow className="border-b border-gray-200">
                      <TableHead className="font-semibold text-gray-900 text-left w-6 px-1 bg-gray-50"></TableHead>
                      <TableHead className="font-semibold text-gray-900 text-left px-3 bg-gray-50">Parcel Address</TableHead>
                      <TableHead className="font-semibold text-gray-900 text-center bg-gray-50">
                        <Tooltip>
                          <TooltipTrigger className="cursor-help inline-flex items-center gap-1 hover:text-blue-600 transition-colors">
                            Bidding Ends
                            <HelpCircle className="w-4 h-4 text-gray-400 hover:text-blue-600" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>End of the bidding or auction window used for prioritization.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TableHead>
                      <TableHead className="font-semibold text-gray-900 text-right bg-gray-50">Face Amount</TableHead>
                      <TableHead className="font-semibold text-gray-900 text-right bg-gray-50">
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
                      <TableHead className="font-semibold text-gray-900 text-center bg-gray-50">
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
                      <TableHead className="font-semibold text-gray-900 text-right bg-gray-50">Assessed Value</TableHead>
                      <TableHead className="font-semibold text-gray-900 text-center bg-gray-50">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {certificates.map((certificate, index) => {
                      const parcelAddress = formatParcelAddress(certificate)
                      const isExpanded = expandedRows.has(certificate.id)
                      return (
                        <React.Fragment key={`${certificate.id}-${index}`}>
                          <TableRow 
                            className={cn(
                              "hover:bg-gray-50 transition-colors cursor-pointer", 
                              index % 2 === 0 ? "bg-white" : "bg-gray-50/30"
                            )}
                            onClick={() => toggleRowExpansion(certificate.id)}
                          >
                            <TableCell className="w-6 px-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                className={cn(
                                  "h-5 w-5 p-0 transition-all duration-200",
                                  isExpanded 
                                    ? "bg-emerald-100 hover:bg-emerald-200 text-emerald-700" 
                                    : "hover:bg-gray-200 text-gray-600"
                                )}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  toggleRowExpansion(certificate.id)
                                }}
                              >
                                {isExpanded ? (
                                  <ChevronDown className="h-3 w-3" />
                                ) : (
                                  <ChevronRight className="h-3 w-3" />
                                )}
                              </Button>
                            </TableCell>
                            <TableCell className="text-left px-3">
                              <Tooltip>
                                <TooltipTrigger className="cursor-help">
                                  <div className="min-w-0 max-w-[210px]">
                                    <div className="text-sm font-medium text-gray-900 truncate">
                                      {parcelAddress.line1 || '—'}
                                    </div>
                                    <div className="text-xs text-gray-500 truncate">
                                      {parcelAddress.line2}
                                    </div>
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <div className="max-w-xs">
                                    <p className="font-medium">{parcelAddress.line1 || '—'}</p>
                                    <p className="text-sm text-gray-500">{parcelAddress.line2}</p>
                                  </div>
                                </TooltipContent>
                              </Tooltip>
                            </TableCell>
                            <TableCell className="text-center">
                              <BiddingEndsCell 
                                biddingEndUtc={certificate.bidding_end_utc}
                                biddingStartUtc={certificate.bidding_start_utc}
                              />
                            </TableCell>
                            <TableCell className="font-semibold text-gray-900 text-right whitespace-nowrap px-4">
                              {formatCurrency(certificate.face_amount)}
                            </TableCell>
                            <TableCell className="font-medium text-gray-900 text-right whitespace-nowrap px-4">
                              {formatCurrency(certificate.total_face_amount_outstanding)}
                            </TableCell>
                            <TableCell className="text-center whitespace-nowrap px-4">
                              {certificate.group_years_count ? (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                                  {certificate.group_years_count}
                                </span>
                              ) : (
                                '—'
                              )}
                            </TableCell>

                            <TableCell className="font-medium text-right whitespace-nowrap px-4">
                              {formatCurrency(certificate.assessed_value)}
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="inline-flex items-center justify-center gap-2">
                                <Button 
                                  variant={watchedIds.has(certificate.id) ? 'default' : 'outline'} 
                                  size="sm" 
                                  className="h-8 w-8 p-0"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <Eye className={`h-4 w-4 ${watchedIds.has(certificate.id) ? 'text-white' : ''}`} />
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="h-8 w-8 p-0"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    // Force fresh navigation by adding timestamp to prevent modal state issues
                                    router.push(`/certificates/${certificate.id}?t=${Date.now()}`)
                                  }}
                                >
                                  <FileText className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                          
                          {/* Expanded Row with Additional Details */}
                          {isExpanded && (
                            <TableRow className="bg-gradient-to-r from-emerald-50/80 to-jade-50/80 border-l-4 border-emerald-400">
                              <TableCell colSpan={8} className="p-6">
                                <div className="space-y-4">
                                  {/* Details Grid - Aligned with table columns */}
                                  <div className="grid grid-cols-8 gap-4">
                                    {/* Certificate ID - aligns with Parcel Address column */}
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-emerald-700 uppercase tracking-wide">Certificate ID</div>
                                      <div className="text-sm text-gray-900 font-mono bg-white/60 px-3 py-2 rounded-md border border-emerald-200">
                                        {certificate.cert_id}
                                      </div>
                                    </div>
                                    
                                    {/* Parcel ID - aligns with Face Amount column */}
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-emerald-700 uppercase tracking-wide">Parcel ID</div>
                                      <div className="text-sm text-gray-900 bg-white/60 px-3 py-2 rounded-md border border-emerald-200">
                                        {certificate.parcel_id || '—'}
                                      </div>
                                    </div>
                                    
                                    {/* Tax Year - aligns with Total Outstanding column */}
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-emerald-700 uppercase tracking-wide">Tax Year</div>
                                      <div className="text-sm text-gray-900 bg-white/60 px-3 py-2 rounded-md border border-emerald-200">
                                        {certificate.tax_year || '—'}
                                      </div>
                                    </div>
                                    
                                    {/* State - aligns with Number of Certs column */}
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-emerald-700 uppercase tracking-wide">State</div>
                                      <div className="text-sm text-gray-900 bg-white/60 px-3 py-2 rounded-md border border-emerald-200">
                                        {certificate.state || '—'}
                                      </div>
                                    </div>
                                    
                                    {/* County - aligns with Bid Count column */}
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-emerald-700 uppercase tracking-wide">County</div>
                                      <div className="text-sm text-gray-900 bg-white/60 px-3 py-2 rounded-md border border-emerald-200">
                                        {certificate.county || '—'}
                                      </div>
                                    </div>
                                    
                                    {/* Bid Count - moved from main table */}
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-emerald-700 uppercase tracking-wide">Bid Count</div>
                                      <div className="text-sm text-gray-900 bg-white/60 px-3 py-2 rounded-md border border-emerald-200">
                                        {certificate.bid_count || 0}
                                      </div>
                                    </div>
                                    
                                    {/* City - aligns with Assessed Value column */}
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-emerald-700 uppercase tracking-wide">City</div>
                                      <div className="text-sm text-gray-900 bg-white/60 px-3 py-2 rounded-md border border-emerald-200">
                                        {certificate.parcel_city || '—'}
                                      </div>
                                    </div>
                                    
                                    {/* Action column - empty for alignment */}
                                    <div></div>
                                  </div>
                                  
                                  {/* Second row - Owner Name gets dedicated wider space */}
                                  <div className="grid grid-cols-1 gap-4">
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-emerald-700 uppercase tracking-wide">Owner Name</div>
                                      <div className="text-sm text-gray-900 bg-white/60 px-3 py-2 rounded-md border border-emerald-200">
                                        {certificate.owner_name || '—'}
                                      </div>
                                    </div>
                                  </div>
                                  
                                  {/* Third row - Legal Description gets dedicated wider space */}
                                  <div className="grid grid-cols-1 gap-4">
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-emerald-700 uppercase tracking-wide">Legal Description</div>
                                      <div className="text-sm text-gray-900 bg-white/60 px-3 py-2 rounded-md border border-emerald-200">
                                        {certificate.legal_description || '—'}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </TableCell>
                            </TableRow>
                          )}
                        </React.Fragment>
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
                              {certificate.bidding_end_utc ? 'Active' : 'N/A'}
                            </p>
                            <p className="text-xs text-gray-600">Bidding Status</p>
                          </div>
                        </div>

                        {/* Total Outstanding */}
                        <div className="flex items-center space-x-3 col-span-2">
                          <div className="flex items-center justify-center w-8 h-8 bg-indigo-100 rounded-lg">
                            <DollarSign className="w-4 h-4 text-indigo-600" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-900">
                              {formatCurrency(certificate.total_face_amount_outstanding)}
                            </p>
                            <p className="text-xs text-gray-600">Total Outstanding</p>
                          </div>
                        </div>

                        {/* Number of Certs */}
                        <div className="flex items-center space-x-3 col-span-2">
                          <div className="flex items-center justify-center w-8 h-8 bg-gray-100 rounded-lg">
                            <FileText className="w-4 h-4 text-gray-600" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-900">
                              {certificate.group_years_count || '—'}
                            </p>
                            <p className="text-xs text-gray-600">Number of Certs</p>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Button variant={watchedIds.has(certificate.id) ? 'default' : 'outline'} size="sm" className="h-8 w-8 p-0">
                            <Eye className={`h-4 w-4 ${watchedIds.has(certificate.id) ? 'text-white' : ''}`} />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-8 w-8 p-0"
                            onClick={(e) => {
                              e.stopPropagation()
                              // Force fresh navigation by adding timestamp to prevent modal state issues
                              router.push(`/certificates/${certificate.id}?t=${Date.now()}`)
                            }}
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Load More Button */}
            {hasMore && (
              <div className="mt-8 text-center">
                <Button 
                  onClick={loadMore} 
                  disabled={loading}
                  variant="outline"
                  className="px-8"
                >
                  {loading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </TooltipProvider>
  )
}

export default CertificateListView
