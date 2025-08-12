'use client'

import { format } from 'date-fns'
import { ExternalLink, FileText } from 'lucide-react'
import type { AuctionListItem } from '../lib/types'

interface AuctionCardProps {
  auction: AuctionListItem
  onClick: (id: string) => void
}

export default function AuctionCard({ auction, onClick }: AuctionCardProps) {
  const {
    id,
    state,
    county,
    city,
    vendor_platform,
    platform_label,
    method_label,
    type_label,
    registration_open_utc,
    registration_close_utc,
    bidding_start_utc,
    bidding_end_utc,
    auction_start_utc,
    auction_end_utc,
    window_start_utc,
    window_end_utc,
    status_bucket,
    bidding_rules_url
  } = auction

  // Format jurisdiction safely
  const jurisdiction = [state, county, city]
    .filter(Boolean)
    .join(' › ')
    .replace(/ › $/, '') // Remove trailing separator

  // Determine window type and label
  const hasBidding = bidding_start_utc && bidding_end_utc
  const hasAuction = auction_start_utc && auction_end_utc
  const hasRegistration = registration_open_utc || registration_close_utc

  // Format date range helper
  const formatDateRange = (start: string | null, end: string | null) => {
    if (!start && !end) return 'Dates TBA'
    if (!start || !end) return '—'
    
    try {
      const startDate = new Date(start)
      const endDate = new Date(end)
      
      // If same day, show time range
      if (startDate.toDateString() === endDate.toDateString()) {
        return `${format(startDate, 'MMM d, yyyy')} • ${format(startDate, 'h:mm a')} – ${format(endDate, 'h:mm a')}`
      }
      
      // Different days, show date range
      return `${format(startDate, 'MMM d, yyyy')} – ${format(endDate, 'MMM d, yyyy')}`
    } catch {
      return 'Invalid dates'
    }
  }

  // Status badge colors
  const statusColors = {
    active: 'bg-emerald-100 text-emerald-800',
    upcoming: 'bg-blue-100 text-blue-800',
    past: 'bg-[var(--muted)] text-[var(--muted-foreground)]'
  }

  return (
    <div 
      className="p-5 border border-[var(--border)] rounded-lg hover:border-[var(--border-subtle)] hover:shadow-sm transition-all cursor-pointer bg-[var(--card)]"
      onClick={() => onClick(id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick(id)
        }
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-[var(--foreground)] truncate">
            {jurisdiction}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            {bidding_rules_url ? (
              <a
                href={bidding_rules_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-[var(--primary)] hover:text-[var(--primary-hover)] flex items-center gap-1"
                onClick={(e) => e.stopPropagation()}
                aria-label={`Open ${platform_label} rules in a new tab`}
              >
                {platform_label}
                <ExternalLink className="w-3 h-3" />
              </a>
            ) : (
              <span className="text-sm text-[var(--muted-foreground)]">{platform_label}</span>
            )}
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[status_bucket]}`}>
              {status_bucket.charAt(0).toUpperCase() + status_bucket.slice(1)}
            </span>
          </div>
        </div>
        
        {/* Badges */}
        <div className="flex gap-1 ml-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[var(--accent)] text-[var(--accent-foreground)]">
            {type_label}
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[var(--accent)] text-[var(--accent-foreground)]">
            {method_label}
          </span>
        </div>
      </div>

      {/* Date windows */}
      <div className="space-y-2">
        {/* Registration window */}
        {hasRegistration && (
          <div className="text-sm">
            <span className="text-[var(--muted-foreground)]">Registration: </span>
            <span className="text-[var(--foreground)]">
              {formatDateRange(registration_open_utc, registration_close_utc)}
            </span>
          </div>
        )}

        {/* Bidding/Auction window */}
        {(hasBidding || hasAuction) ? (
          <div className="text-sm">
            <span className="text-[var(--muted-foreground)]">
              {hasBidding ? 'Bidding: ' : 'Auction: '}
            </span>
            <span className="text-[var(--foreground)]">
              {formatDateRange(window_start_utc, window_end_utc)}
            </span>
          </div>
        ) : hasRegistration ? (
          <div className="text-sm text-[var(--muted-foreground)]">Dates TBA</div>
        ) : (
          <div className="text-sm text-[var(--muted-foreground)]">Dates TBA</div>
        )}
      </div>

      {/* Rules link */}
      {bidding_rules_url && (
        <div className="mt-3 pt-3 border-t border-[var(--border-subtle)]">
          <a
            href={bidding_rules_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-[var(--primary)] hover:text-[var(--primary-hover)] flex items-center gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            <FileText className="w-3 h-3" />
            Rules
          </a>
        </div>
      )}
    </div>
  )
}
