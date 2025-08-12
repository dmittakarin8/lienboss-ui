'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { AuctionStatus } from '../lib/types'

interface AuctionStatusTabsProps {
  currentStatus: AuctionStatus
}

const statusConfig = {
  active: { label: 'Active', count: 0 },
  upcoming: { label: 'Upcoming', count: 0 },
  past: { label: 'Past', count: 0 }
}

export default function AuctionStatusTabs({ currentStatus }: AuctionStatusTabsProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleStatusChange = (status: AuctionStatus) => {
    const params = new URLSearchParams(searchParams)
    
    // Update status
    params.set('status', status)
    
    // Reset pastWindowDays when switching away from past
    if (status !== 'past') {
      params.delete('pastWindowDays')
    } else if (!params.has('pastWindowDays')) {
      params.set('pastWindowDays', '30')
    }
    
    router.push(`/auctions?${params.toString()}`)
  }

  return (
    <div className="mb-6">
      <div 
        role="tablist" 
        aria-label="Auction status tabs"
        className="flex space-x-1 p-1 bg-[var(--accent)] rounded-lg w-fit"
      >
        {(Object.keys(statusConfig) as AuctionStatus[]).map((status) => {
          const isActive = currentStatus === status
          const config = statusConfig[status]
          
          return (
            <button
              key={status}
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${status}`}
              id={`tab-${status}`}
              onClick={() => handleStatusChange(status)}
              className={`
                px-4 py-2 text-sm font-medium rounded-md transition-colors
                focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:ring-offset-2
                ${isActive 
                  ? 'bg-[var(--card)] text-[var(--foreground)] shadow-sm' 
                  : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--accent-hover)]'
                }
              `}
            >
              {config.label}
              {config.count > 0 && (
                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-[var(--muted)] text-[var(--muted-foreground)]">
                  {config.count}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
