'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { X, ExternalLink, ChevronDown, ChevronRight, FileText, Globe, BarChart3, HelpCircle } from 'lucide-react'
import { format } from 'date-fns'
import { getAuctionDetail } from '../lib/auctions'
import type { AuctionDetail } from '../lib/types'

interface AuctionDetailDrawerProps {
  auctionId: string | null
  isOpen: boolean
  onClose: () => void
}

export default function AuctionDetailDrawer({ auctionId, isOpen, onClose }: AuctionDetailDrawerProps) {
  const [auction, setAuction] = useState<AuctionDetail | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isFullTextExpanded, setIsFullTextExpanded] = useState(false)
  const [showRawJson, setShowRawJson] = useState(false)
  const drawerRef = useRef<HTMLDivElement>(null)

  const loadAuctionDetail = useCallback(async () => {
    if (!auctionId) return

    setIsLoading(true)
    setError(null)

    try {
      const data = await getAuctionDetail(auctionId)
      setAuction(data)
    } catch (err) {
      setError('Unable to load details. Try again.')
      console.error('Error loading auction detail:', err)
    } finally {
      setIsLoading(false)
    }
  }, [auctionId])

  // Load auction details when drawer opens
  useEffect(() => {
    if (isOpen && auctionId && !auction) {
      loadAuctionDetail()
    }
  }, [isOpen, auctionId, auction, loadAuctionDetail])

  // Reset state when drawer closes
  useEffect(() => {
    if (!isOpen) {
      setAuction(null)
      setError(null)
      setIsFullTextExpanded(false)
      setShowRawJson(false)
    }
  }, [isOpen])

  // Focus trap
  useEffect(() => {
    if (isOpen && drawerRef.current) {
      const focusableElements = drawerRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      const firstElement = focusableElements[0] as HTMLElement
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose()
        } else if (e.key === 'Tab') {
          if (e.shiftKey) {
            if (document.activeElement === firstElement) {
              e.preventDefault()
              lastElement.focus()
            }
          } else {
            if (document.activeElement === lastElement) {
              e.preventDefault()
              firstElement.focus()
            }
          }
        }
      }

      document.addEventListener('keydown', handleKeyDown)
      firstElement?.focus()

      return () => document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—'
    try {
      return format(new Date(dateString), 'MMM d, yyyy • h:mm a')
    } catch {
      return 'Invalid date'
    }
  }

  const renderTableData = (tableData: any) => {
    if (!tableData || typeof tableData !== 'object') {
      return <div className="text-[var(--muted-foreground)]">No table data available</div>
    }

    if (showRawJson) {
      return (
        <pre className="bg-[var(--muted)] p-4 rounded text-sm overflow-auto max-h-96 border border-[var(--border)]">
          {JSON.stringify(tableData, null, 2)}
        </pre>
      )
    }

    // Try to render as table if it's an array
    if (Array.isArray(tableData)) {
      const limitedData = tableData.slice(0, 200) // Cap at 200 rows
      const columns = limitedData.length > 0 ? Object.keys(limitedData[0]) : []
      const limitedColumns = columns.slice(0, 30) // Cap at 30 columns

      return (
        <div>
          <div className="overflow-x-auto border border-[var(--border)] rounded-md">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--muted)]">
                  {limitedColumns.map((col) => (
                    <th key={col} className="text-left p-3 font-medium text-[var(--foreground)]">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {limitedData.map((row, index) => (
                  <tr key={index} className="border-b border-[var(--border)] hover:bg-[var(--accent)]">
                    {limitedColumns.map((col) => (
                      <td key={col} className="p-3 text-[var(--foreground)]">
                        {row[col] !== null && row[col] !== undefined ? String(row[col]) : '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {tableData.length > 200 && (
            <p className="text-sm text-[var(--muted-foreground)] mt-2">
              Showing first 200 rows of {tableData.length} total
            </p>
          )}
        </div>
      )
    }

    // Fallback to key-value pairs
    const entries = Object.entries(tableData).slice(0, 50)
    return (
      <div className="space-y-3 border border-[var(--border)] rounded-md p-4">
        {entries.map(([key, value]) => (
          <div key={key} className="flex items-start">
            <span className="font-medium text-[var(--foreground)] w-1/3 pr-4">{key}:</span>
            <span className="text-[var(--foreground)] flex-1 break-words">
              {value !== null && value !== undefined ? String(value) : '—'}
            </span>
          </div>
        ))}
      </div>
    )
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div 
        ref={drawerRef}
        className="absolute right-0 top-0 h-full w-full md:max-w-2xl bg-[var(--card)] shadow-xl transform transition-transform duration-300 ease-in-out border-l border-[var(--border)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--border)]">
          <h2 id="drawer-title" className="text-lg font-semibold text-[var(--foreground)]">
            Auction Details
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[var(--accent)] rounded-md transition-colors"
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="h-full overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center p-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary)] mx-auto mb-4"></div>
                <p className="text-[var(--muted-foreground)]">Loading auction details...</p>
              </div>
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={loadAuctionDetail}
                className="px-4 py-2 bg-[var(--primary)] text-[var(--primary-foreground)] rounded-md hover:bg-[var(--primary-hover)] transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : auction ? (
            <div className="p-6 space-y-6">
              {/* Basic Info */}
              <div>
                <h3 className="text-lg font-medium text-[var(--foreground)] mb-2">
                  {[auction.state, auction.county, auction.city].filter(Boolean).join(' › ')}
                </h3>
                <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
                  <span>{auction.platform_label}</span>
                  <span>•</span>
                  <span>{auction.type_label}</span>
                  <span>•</span>
                  <span>{auction.method_label}</span>
                </div>
              </div>

              {/* Timestamps */}
              <div>
                <h4 className="font-medium text-[var(--foreground)] mb-3">Timeline</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">Registration Open:</span>
                    <span className="text-[var(--foreground)]">{formatDate(auction.registration_open_utc)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">Registration Close:</span>
                    <span className="text-[var(--foreground)]">{formatDate(auction.registration_close_utc)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">Bidding Start:</span>
                    <span className="text-[var(--foreground)]">{formatDate(auction.bidding_start_utc)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">Bidding End:</span>
                    <span className="text-[var(--foreground)]">{formatDate(auction.bidding_end_utc)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">Auction Start:</span>
                    <span className="text-[var(--foreground)]">{formatDate(auction.auction_start_utc)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">Auction End:</span>
                    <span className="text-[var(--foreground)]">{formatDate(auction.auction_end_utc)}</span>
                  </div>
                </div>
              </div>

              {/* Links */}
              {(auction.bidding_rules_url || auction.auction_listings_url || auction.results_url || auction.faq_url) && (
                <div>
                  <h4 className="font-medium text-[var(--foreground)] mb-3">Links</h4>
                  <div className="space-y-2">
                    {auction.bidding_rules_url && (
                      <a
                        href={auction.bidding_rules_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-[var(--primary)] hover:text-[var(--primary-hover)] text-sm"
                      >
                        <FileText className="w-4 h-4" />
                        Bidding Rules
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {auction.auction_listings_url && (
                      <a
                        href={auction.auction_listings_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-[var(--primary)] hover:text-[var(--primary-hover)] text-sm"
                      >
                        <Globe className="w-4 h-4" />
                        Auction Listings
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {auction.results_url && (
                      <a
                        href={auction.results_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-[var(--primary)] hover:text-[var(--primary-hover)] text-sm"
                      >
                        <BarChart3 className="w-4 h-4" />
                        Results
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {auction.faq_url && (
                      <a
                        href={auction.faq_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-[var(--primary)] hover:text-[var(--primary-hover)] text-sm"
                      >
                        <HelpCircle className="w-4 h-4" />
                        FAQ
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Table Data */}
              {auction.rules_table_data && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-[var(--foreground)]">Rules Table Data</h4>
                    <button
                      onClick={() => setShowRawJson(!showRawJson)}
                      className="text-sm text-[var(--primary)] hover:text-[var(--primary-hover)]"
                    >
                      {showRawJson ? 'View Table' : 'View Raw JSON'}
                    </button>
                  </div>
                  {renderTableData(auction.rules_table_data)}
                </div>
              )}

              {/* Full Text */}
              {auction.full_text && (
                <div>
                  <button
                    onClick={() => setIsFullTextExpanded(!isFullTextExpanded)}
                    className="flex items-center gap-2 font-medium text-[var(--foreground)] mb-3"
                  >
                    {isFullTextExpanded ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                    Full Text
                  </button>
                  {isFullTextExpanded && (
                    <div className="bg-[var(--muted)] p-4 rounded text-sm whitespace-pre-wrap max-h-96 overflow-y-auto border border-[var(--border)]">
                      {auction.full_text}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
