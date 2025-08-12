'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { getAuctionsSchedule } from '../lib/auctions'
import type { AuctionListItem, AuctionStatus } from '../lib/types'
import AuctionStatusTabs from './AuctionStatusTabs'
import AuctionCard from './AuctionCard'
import AuctionDetailDrawer from './AuctionDetailDrawer'
import LoadMoreButton from './LoadMoreButton'

interface AuctionsClientProps {
  initialStatus: AuctionStatus
  initialPastWindowDays: number
}

export default function AuctionsClient({ initialStatus, initialPastWindowDays }: AuctionsClientProps) {
  const searchParams = useSearchParams()
  const [auctions, setAuctions] = useState<AuctionListItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedAuctionId, setSelectedAuctionId] = useState<string | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  // Get current status and past window days from URL
  const currentStatus = (searchParams.get('status') as AuctionStatus) || initialStatus
  const currentPastWindowDays = parseInt(searchParams.get('pastWindowDays') || initialPastWindowDays.toString(), 10)

  const fetchAuctions = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const data = await getAuctionsSchedule({
        status: currentStatus,
        pastWindowDays: currentPastWindowDays
      })
      setAuctions(data)
    } catch (err) {
      setError('Failed to load auctions. Please try again.')
      console.error('Error fetching auctions:', err)
    } finally {
      setIsLoading(false)
    }
  }, [currentStatus, currentPastWindowDays])

  // Fetch auctions when status or past window changes
  useEffect(() => {
    fetchAuctions()
  }, [fetchAuctions])

  const handleAuctionClick = (id: string) => {
    setSelectedAuctionId(id)
    setIsDrawerOpen(true)
  }

  const handleDrawerClose = () => {
    setIsDrawerOpen(false)
    setSelectedAuctionId(null)
  }

  const handleRetry = () => {
    fetchAuctions()
  }

  return (
    <div>
      {/* Status Tabs */}
      <AuctionStatusTabs currentStatus={currentStatus} />

      {/* Content */}
      <div className="space-y-4">
        {isLoading ? (
          // Loading skeleton
          <div className="grid gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="p-5 border rounded-lg animate-pulse bg-white">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-3 bg-gray-200 rounded w-1/2 mb-4" />
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          // Error state
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={handleRetry}
              className="px-4 py-2 bg-[var(--primary)] text-[var(--primary-foreground)] rounded-md hover:bg-[var(--primary-hover)] transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : auctions.length === 0 ? (
          // Empty state
          <div className="text-center py-8">
            <p className="text-[var(--muted-foreground)]">
              No auctions found for this period.
            </p>
          </div>
        ) : (
          // Auction list
          <>
            <div className="grid gap-4">
              {auctions.map((auction) => (
                <AuctionCard
                  key={auction.id}
                  auction={auction}
                  onClick={handleAuctionClick}
                />
              ))}
            </div>

            {/* Load more button for Past tab */}
            {currentStatus === 'past' && (
              <LoadMoreButton 
                currentWindowDays={currentPastWindowDays}
                isLoading={isLoading}
              />
            )}
          </>
        )}
      </div>

      {/* Detail Drawer */}
      <AuctionDetailDrawer
        auctionId={selectedAuctionId}
        isOpen={isDrawerOpen}
        onClose={handleDrawerClose}
      />
    </div>
  )
}
