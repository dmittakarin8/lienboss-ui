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
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-2">Error Loading Certificates</h2>
          <p className="text-[var(--muted-foreground)] mb-4">{error}</p>
          <Button onClick={refresh}>Try Again</Button>
        </div>
      </div>
    )
  }

  return (
    <TooltipProvider>
      <div>
        {/* Prominent Certificate Count - Centered with Prestige Gradient */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-[var(--primary)] via-[var(--emerald-400)] to-[var(--highlight)] bg-clip-text text-transparent">
            {totalCount.toLocaleString()} Certificates Available
          </h1>
          {hasActiveFilters && (
            <p className="text-lg text-[var(--header-active)] font-semibold">
              {certificates.length.toLocaleString()} matching your filters
            </p>
          )}
        </div>

        {/* Controls Bar */}
        <div className="bg-card rounded-lg border-[var(--border-subtle)] p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-[var(--muted-foreground)]" />
                <span className="text-sm font-medium text-[var(--foreground)]/80">Filters:</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className="text-sm text-[var(--muted-foreground)]">Min Face Amount:</span>
                <div className="flex items-center space-x-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => adjustFaceAmount(-1000)}
                    className="h-8 w-8 p-0 ring-1 ring-[var(--border-subtle)] hover:ring-[var(--border-strong)]"
                  >
                    <Minus className="w-3 h-3" />
                  </Button>
                  <Input
                    type="text"
                    value={minFaceAmount > 0 ? minFaceAmount.toLocaleString() : ''}
                    onChange={handleFaceAmountChange}
                    placeholder="0"
                    className="w-24 h-8 text-center border-[var(--input)] focus-visible:ring-[var(--ring)]"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => adjustFaceAmount(1000)}
                    className="h-8 w-8 p-0 ring-1 ring-[var(--border-subtle)] hover:ring-[var(--border-strong)]"
                  >
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-[var(--muted-foreground)]">Sort by:</span>
                <Select value={sortBy} onValueChange={(value: string) => setSortBy(value as SortOption)}>
                  <SelectTrigger className="w-48 border-[var(--input)] focus-visible:ring-[var(--ring)]">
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
            <div className="w-16 h-16 bg-[var(--muted)] rounded-full flex items-center justify-center mb-4">
              <Filter className="w-8 h-8 text-[var(--muted-foreground)]" />
            </div>
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
              No certificates match your criteria
            </h3>
            <p className="text-sm text-[var(--muted-foreground)] text-center mb-4">
              Try adjusting your filters to see more results.
            </p>
            <Button onClick={clearFilters} variant="outline">
              Reset filters
            </Button>
          </div>
        ) : (
          <>
            {/* Desktop Table View - Proper ShadCN Structure */}
            <div className="hidden lg:block bg-card rounded-lg border-[var(--border-subtle)]">
              <div className="overflow-x-auto">
                <Table className="min-w-[1070px]">
                  <colgroup>{columnWidths.map((w, i) => (<col key={i} className={w} />))}</colgroup>
                  <TableHeader className="bg-[var(--header-bg)]">
                    <TableRow className="border-b-2 border-[var(--border-strong)]">
                      <TableHead className="font-semibold text-[var(--header-fg)] text-left w-6 px-1 bg-[var(--header-bg)]"></TableHead>
                      <TableHead className="font-semibold text-[var(--header-fg)] text-left px-3 bg-[var(--header-bg)]">Parcel Address</TableHead>
                      <TableHead className="font-semibold text-[var(--header-fg)] text-center bg-[var(--header-bg)] uppercase tracking-wide">
                        <Tooltip>
                          <TooltipTrigger className="cursor-help inline-flex items-center gap-1 hover:text-[var(--header-active)] transition-colors">
                            Bidding Ends
                            <HelpCircle className="w-4 h-4 text-[var(--muted-foreground)] hover:text-[var(--header-active)]" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>End of the bidding or auction window used for prioritization.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TableHead>
                      <TableHead className="font-semibold text-[var(--header-fg)] text-right bg-[var(--header-bg)]">Face Amount</TableHead>
                      <TableHead className="font-semibold text-[var(--header-fg)] text-right bg-[var(--header-bg)] uppercase tracking-wide">
                        <Tooltip>
                          <TooltipTrigger className="cursor-help inline-flex items-center gap-1 hover:text-[var(--header-active)] transition-colors">
                            Total Outstanding
                            <HelpCircle className="w-4 h-4 text-[var(--muted-foreground)] hover:text-[var(--header-active)]" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Sum of all lien face amounts recorded for this parcel across all tax years.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TableHead>
                      <TableHead className="font-semibold text-[var(--header-fg)] text-center bg-[var(--header-bg)] uppercase tracking-wide">
                        <Tooltip>
                          <TooltipTrigger className="cursor-help inline-flex items-center gap-1 hover:text-[var(--header-active)] transition-colors">
                            # of Certs
                            <HelpCircle className="w-4 h-4 text-[var(--muted-foreground)] hover:text-[var(--header-active)]" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Count of certificates (tax years) linked to this parcel.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TableHead>
                      <TableHead className="font-semibold text-[var(--header-fg)] text-right bg-[var(--header-bg)]">Assessed Value</TableHead>
                      <TableHead className="font-semibold text-[var(--header-fg)] text-center bg-[var(--header-bg)]">Action</TableHead>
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
                              "hover:bg-[var(--row-hover)] transition-colors cursor-pointer", 
                              index % 2 === 0 ? "bg-white" : "bg-[var(--row-alt)]"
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
                                    ? "bg-[var(--emerald-100)] hover:bg-[var(--emerald-200)] text-[var(--emerald-700)] border-[var(--border-strong)]" 
                                    : "hover:bg-[var(--row-hover)] text-[var(--muted-foreground)] border-[var(--border-subtle)]"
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
                                    <div className="text-sm font-medium text-[var(--foreground)] truncate">
                                      {parcelAddress.line1 || '—'}
                                    </div>
                                    <div className="text-xs text-[var(--muted-foreground)] truncate">
                                      {parcelAddress.line2}
                                    </div>
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <div className="max-w-xs">
                                    <p className="font-medium">{parcelAddress.line1 || '—'}</p>
                                    <p className="text-sm text-[var(--muted-foreground)]">{parcelAddress.line2}</p>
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
                            <TableCell className="font-semibold text-[var(--foreground)] text-right whitespace-nowrap px-4">
                              {formatCurrency(certificate.face_amount)}
                            </TableCell>
                            <TableCell className="font-medium text-[var(--foreground)] text-right whitespace-nowrap px-4">
                              {formatCurrency(certificate.total_face_amount_outstanding)}
                            </TableCell>
                            <TableCell className="text-center whitespace-nowrap px-4">
                              {certificate.group_years_count ? (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--badge-bg)] text-[var(--badge-fg)] border border-[var(--border-strong)]">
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
                                  className={cn(
                                    "h-8 w-8 p-0 ring-1 ring-[var(--border-subtle)] hover:ring-[var(--border-strong)]",
                                    watchedIds.has(certificate.id) && "emerald-sheen text-[var(--primary-foreground)]"
                                  )}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <Eye className={`h-4 w-4 ${watchedIds.has(certificate.id) ? 'text-[var(--primary-foreground)]' : ''}`} />
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="h-8 w-8 p-0 ring-1 ring-[var(--border-subtle)] hover:ring-[var(--border-strong)]"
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
                            <TableRow className="bg-[var(--expanded-row-bg)] border-l-[6px] border-[var(--border-strong)]">
                              <TableCell colSpan={8} className="p-6">
                                <div className="space-y-4">
                                  {/* Details Grid - Aligned with table columns */}
                                  <div className="grid grid-cols-8 gap-4">
                                    {/* Certificate ID - aligns with Parcel Address column */}
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">Certificate ID</div>
                                      <div className="text-sm text-[var(--foreground)] font-mono bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                                        {certificate.cert_id}
                                      </div>
                                    </div>
                                    
                                    {/* Parcel ID - aligns with Face Amount column */}
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">Parcel ID</div>
                                      <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                                        {certificate.parcel_id || '—'}
                                      </div>
                                    </div>
                                    
                                    {/* Tax Year - aligns with Total Outstanding column */}
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">Tax Year</div>
                                      <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                                        {certificate.tax_year || '—'}
                                      </div>
                                    </div>
                                    
                                    {/* State - aligns with Number of Certs column */}
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">State</div>
                                      <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                                        {certificate.state || '—'}
                                      </div>
                                    </div>
                                    
                                    {/* County - aligns with Bid Count column */}
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">County</div>
                                      <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                                        {certificate.county || '—'}
                                      </div>
                                    </div>
                                    
                                    {/* Bid Count - moved from main table */}
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">Bid Count</div>
                                      <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                                        {certificate.bid_count || 0}
                                      </div>
                                    </div>
                                    
                                    {/* City - aligns with Assessed Value column */}
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">City</div>
                                      <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                                        {certificate.parcel_city || '—'}
                                      </div>
                                    </div>
                                    
                                    {/* Action column - empty for alignment */}
                                    <div></div>
                                  </div>
                                  
                                  {/* Second row - Owner Name gets dedicated wider space */}
                                  <div className="grid grid-cols-1 gap-4">
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">Owner Name</div>
                                      <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                                        {certificate.owner_name || '—'}
                                      </div>
                                    </div>
                                  </div>
                                  
                                  {/* Third row - Legal Description gets dedicated wider space */}
                                  <div className="grid grid-cols-1 gap-4">
                                    <div className="space-y-2">
                                      <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">Legal Description</div>
                                      <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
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
                          <h3 className="font-bold text-[var(--foreground)] text-lg mb-1 truncate">
                            {certificate.cert_id}
                          </h3>
                          <p className="text-sm text-[var(--muted-foreground)] truncate">
                            {certificate.parcel_id || 'N/A'}
                          </p>
                        </div>

                      </div>

                      {/* Parcel Address */}
                      <div className="mb-4">
                        <div className="min-w-0">
                          <p className="text-sm text-[var(--foreground)] font-medium truncate">
                            {parcelAddress.line1 || '—'}
                          </p>
                          <p className="text-xs text-[var(--muted-foreground)] truncate">
                            {parcelAddress.line2}
                          </p>
                        </div>
                      </div>

                      {/* Metrics Grid */}
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center justify-center w-8 h-8 bg-[var(--emerald-100)] rounded-lg">
                            <DollarSign className="w-4 h-4 text-[var(--emerald-700)]" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[var(--foreground)]">
                              {formatCurrency(certificate.face_amount)}
                            </p>
                            <p className="text-xs text-[var(--muted-foreground)]">Face Amount</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3">
                          <div className="flex items-center justify-center w-8 h-8 bg-[var(--royal-100)] rounded-lg">
                            <Users className="w-4 h-4 text-[var(--royal-600)]" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[var(--foreground)]">
                              {certificate.bid_count || 0}
                            </p>
                            <p className="text-xs text-[var(--muted-foreground)]">Bid Count</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3">
                          <div className="flex items-center justify-center w-8 h-8 bg-[var(--gold-400)]/20 rounded-lg">
                            <TrendingUp className="w-4 h-4 text-[var(--gold-600)]" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[var(--foreground)]">
                              {formatCurrency(certificate.assessed_value)}
                            </p>
                            <p className="text-xs text-[var(--muted-foreground)]">Assessed Value</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3">
                          <div className="flex items-center justify-center w-8 h-8 bg-[var(--muted)] rounded-lg">
                            <Clock className="w-4 h-4 text-[var(--muted-foreground)]" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[var(--foreground)]">
                              {certificate.bidding_end_utc ? 'Active' : 'N/A'}
                            </p>
                            <p className="text-xs text-[var(--muted-foreground)]">Bidding Status</p>
                          </div>
                        </div>

                        {/* Total Outstanding */}
                        <div className="flex items-center space-x-3 col-span-2">
                          <div className="flex items-center justify-center w-8 h-8 bg-[var(--emerald-200)] rounded-lg">
                            <DollarSign className="w-4 h-4 text-[var(--emerald-700)]" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[var(--foreground)]">
                              {formatCurrency(certificate.total_face_amount_outstanding)}
                            </p>
                            <p className="text-xs text-[var(--muted-foreground)]">Total Outstanding</p>
                          </div>
                        </div>

                        {/* Number of Certs */}
                        <div className="flex items-center space-x-3 col-span-2">
                          <div className="flex items-center justify-center w-8 h-8 bg-[var(--badge-bg)] rounded-lg">
                            <FileText className="w-4 h-4 text-[var(--badge-fg)]" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[var(--foreground)]">
                              {certificate.group_years_count || '—'}
                            </p>
                            <p className="text-xs text-[var(--muted-foreground)]">Number of Certs</p>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Button 
                            variant={watchedIds.has(certificate.id) ? 'default' : 'outline'} 
                            size="sm" 
                            className={cn(
                              "h-8 w-8 p-0 ring-1 ring-[var(--border-subtle)] hover:ring-[var(--border-strong)]",
                              watchedIds.has(certificate.id) && "emerald-sheen text-[var(--primary-foreground)]"
                            )}
                          >
                            <Eye className={`h-4 w-4 ${watchedIds.has(certificate.id) ? 'text-[var(--primary-foreground)]' : ''}`} />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-8 w-8 p-0 ring-1 ring-[var(--border-subtle)] hover:ring-[var(--border-strong)]"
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
