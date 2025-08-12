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
    return <span className="text-gray-400">—</span>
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

  const formatLocalDateTime = (isoString: string) => {
    return new Date(isoString).toLocaleString()
  }

  const tooltipContent = urgencyLevel === 'not-started' 
    ? `Starts ${formatLocalDateTime(biddingStartUtc!)}`
    : `Ends ${formatLocalDateTime(biddingEndUtc)}, based on jurisdiction rules`

  return (
    <Tooltip>
      <TooltipTrigger className="cursor-help">
        <div className="flex flex-col items-center gap-1">
          <span className="text-sm font-medium">{displayText}</span>
          {urgencyLevel !== 'none' && (
            <Badge variant={getBadgeVariant(urgencyLevel)} className="text-xs">
              {urgencyLevel === 'critical' && 'Urgent'}
              {urgencyLevel === 'warning' && 'Soon'}
              {urgencyLevel === 'neutral' && 'Active'}
              {urgencyLevel === 'ended' && 'Ended'}
              {urgencyLevel === 'not-started' && 'Pending'}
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
