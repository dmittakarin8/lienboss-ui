'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

interface LoadMoreButtonProps {
  currentWindowDays: number
  isLoading?: boolean
}

export default function LoadMoreButton({ currentWindowDays, isLoading }: LoadMoreButtonProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleLoadMore = () => {
    const params = new URLSearchParams(searchParams)
    const nextWindowDays = currentWindowDays + 30
    params.set('pastWindowDays', nextWindowDays.toString())
    router.push(`/auctions?${params.toString()}`)
  }

  return (
    <div className="flex justify-center mt-6">
      <Button
        onClick={handleLoadMore}
        disabled={isLoading}
        variant="outline"
        className="px-6"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Loading...
          </>
        ) : (
          `Load more (last ${currentWindowDays + 30} days)`
        )}
      </Button>
    </div>
  )
}
