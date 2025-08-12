import { useState, useEffect, useMemo } from 'react'

export type UrgencyLevel = 'critical' | 'warning' | 'neutral' | 'ended' | 'not-started' | 'none'

interface UseRelativeTimeReturn {
  displayText: string
  urgencyLevel: UrgencyLevel
}

export function useRelativeTime(
  endDate: string | null,
  startDate: string | null = null,
  updateInterval: number = 60000 // 60 seconds default
): UseRelativeTimeReturn {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    if (!endDate) return

    const interval = setInterval(() => {
      setNow(new Date())
    }, updateInterval)

    return () => clearInterval(interval)
  }, [endDate, updateInterval])

  return useMemo(() => {
    if (!endDate) {
      return { displayText: '—', urgencyLevel: 'none' }
    }

    const endDateTime = new Date(endDate)
    const timeDiff = endDateTime.getTime() - now.getTime()
    const daysDiff = timeDiff / (1000 * 60 * 60 * 24)
    const hoursDiff = timeDiff / (1000 * 60 * 60)

    // Check if bidding has ended
    if (timeDiff < 0) {
      return { displayText: 'Ended', urgencyLevel: 'ended' }
    }

    // Check if bidding hasn't started yet
    if (startDate) {
      const startDateTime = new Date(startDate)
      if (startDateTime.getTime() > now.getTime()) {
        return { displayText: 'Not Started', urgencyLevel: 'not-started' }
      }
    }

    // Format based on time remaining
    if (daysDiff < 2) {
      // Less than 48 hours
      const hours = Math.floor(hoursDiff)
      const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60))
      const displayText = `${hours}h ${minutes}m left`
      return { displayText, urgencyLevel: 'critical' }
    } else if (daysDiff < 7) {
      // 2-7 days
      const days = Math.floor(daysDiff)
      const displayText = `${days}d left`
      return { displayText, urgencyLevel: 'warning' }
    } else {
      // 7+ days
      const displayText = endDateTime.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      })
      return { displayText, urgencyLevel: 'neutral' }
    }
  }, [endDate, startDate, now])
}
