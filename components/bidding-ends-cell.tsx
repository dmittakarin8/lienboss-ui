import React from 'react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Badge } from '@/components/ui/badge'
import { useRelativeTime } from '@/lib/hooks/use-relative-time'

interface BiddingEndsCellProps {
  biddingEndUtc: string | null
  biddingStartUtc: string | null
}

export function BiddingEndsCell({ biddingEndUtc, biddingStartUtc }: BiddingEndsCellProps) {
  const { displayText, urgencyLevel } = useRelativeTime(biddingEndUtc, biddingStartUtc)

  if (!biddingEndUtc) {
    return <span className="text-[var(--muted-foreground)]">—</span>
  }

  const getBadgeVariant = (urgencyLevel: string) => {
    switch (urgencyLevel) {
      case 'critical':
        return 'destructive'
      case 'warning':
        return 'warning'
      case 'neutral':
        return 'secondary'
      case 'ended':
        return 'ended'
      case 'not-started':
        return 'not-started'
      default:
        return 'secondary'
    }
  }

  const formatDate = (isoString: string) => {
    const date = new Date(isoString)
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    })
  }

  const tooltipContent = urgencyLevel === 'not-started' 
    ? `Starts ${formatDate(biddingStartUtc!)}`
    : `Ends ${formatDate(biddingEndUtc)}, based on jurisdiction rules`

  return (
    <Tooltip>
      <TooltipTrigger className="cursor-help">
        <div className="flex flex-col items-center">
          {urgencyLevel !== 'none' && (
            <Badge variant={getBadgeVariant(urgencyLevel)} className="text-xs">
              {formatDate(biddingEndUtc)}
            </Badge>
          )}
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <p>{tooltipContent}</p>
      </TooltipContent>
    </Tooltip>
  )
}
