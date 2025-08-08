"use client"

import React, { useState } from 'react'
import { DollarSign, Users, TrendingUp, Clock, Filter, Plus, Minus, Eye } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select'
import { useCertificates } from '@/lib/hooks/use-certificates'

type SortOption = 'face_amount' | 'bid_count'

const CertificateListView: React.FC = () => {
  const [minFaceAmount, setMinFaceAmount] = useState<number>(0)
  const [sortBy, setSortBy] = useState<SortOption>('face_amount')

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

  const formatCurrency = (amount: number | null) => {
    if (amount === null) return 'N/A'
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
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

  // Infinite scroll handler
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget
    if (scrollHeight - scrollTop <= clientHeight * 1.5 && hasMore && !loading) {
      loadMore()
    }
  }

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
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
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
          <div className="flex flex-col lg:flex-row lg:items-end gap-6">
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
              
              {hasActiveFilters && (
                <button 
                  onClick={clearFilters} 
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium mt-2"
                >
                  Clear filter
                </button>
              )}
            </div>

            {/* Sort By */}
            <div className="flex-1 max-w-xs">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Sort By
              </label>
              <Select value={sortBy} onValueChange={(value: string) => setSortBy(value as SortOption)}>
                <SelectTrigger className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="face_amount">Face Amount (High → Low)</SelectItem>
                  <SelectItem value="bid_count">Bid Count (High → Low)</SelectItem>
                </SelectContent>
              </Select>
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
            {/* Desktop Table View */}
            <div className="hidden lg:block bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="max-h-[600px] overflow-y-auto" onScroll={handleScroll}>
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold text-gray-900">Cert ID</TableHead>
                      <TableHead className="font-semibold text-gray-900">Parcel Address</TableHead>
                      <TableHead className="font-semibold text-gray-900">Face Amount</TableHead>
                      <TableHead className="font-semibold text-gray-900">Bid Count</TableHead>
                      <TableHead className="font-semibold text-gray-900">Assessed Value</TableHead>
                      <TableHead className="font-semibold text-gray-900">Status</TableHead>
                      <TableHead className="font-semibold text-gray-900 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {certificates.map((certificate, index) => (
                      <TableRow 
                        key={certificate.id} 
                        className={cn(
                          "hover:bg-gray-50 transition-colors", 
                          index % 2 === 0 ? "bg-white" : "bg-gray-50/30"
                        )}
                      >
                        <TableCell className="font-medium text-gray-900">
                          {certificate.cert_id}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-gray-900">
                              {certificate.situs_address || 'N/A'}
                            </p>
                            <p className="text-sm text-gray-600">
                              {certificate.parcel_city}, {certificate.parcel_state}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold text-gray-900">
                          {formatCurrency(certificate.face_amount)}
                        </TableCell>
                        <TableCell className="font-medium">
                          {certificate.bid_count || 0}
                        </TableCell>
                        <TableCell className="font-medium">
                          {formatCurrency(certificate.assessed_value)}
                        </TableCell>
                        <TableCell>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            {certificate.status || 'Active'}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="secondary" size="sm">
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* Tablet/Mobile Card Grid */}
            <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-6">
              {certificates.map(certificate => (
                <Card key={certificate.id} className="hover:shadow-lg transition-shadow duration-200">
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
                        {certificate.status || 'Active'}
                      </span>
                    </div>

                    {/* Address */}
                    <div className="mb-4">
                      <p className="text-sm text-gray-900 font-medium">
                        {certificate.situs_address || 'N/A'}
                      </p>
                      <p className="text-sm text-gray-600">
                        {certificate.parcel_city}, {certificate.parcel_state}
                      </p>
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
                    </div>

                    {/* Action Button */}
                    <Button variant="secondary" className="w-full">
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Loading indicator */}
            {loading && (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            )}

            {/* Load more button for mobile */}
            {hasMore && !loading && (
              <div className="flex justify-center mt-8">
                <Button onClick={loadMore} variant="outline">
                  Load More
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default CertificateListView
