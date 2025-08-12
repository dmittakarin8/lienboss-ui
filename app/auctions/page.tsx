import { Suspense } from 'react'
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import Header from "@/components/layout/Header"
import AuctionsClient from './components/AuctionsClient'
import { AuctionStatus } from './lib/types'

interface AuctionsPageProps {
  searchParams: Promise<{
    status?: string
    pastWindowDays?: string
  }>
}

export default async function AuctionsPage({ searchParams }: AuctionsPageProps) {
  const { userId } = await auth()
  
  // Redirect to sign-in if not authenticated
  if (!userId) {
    redirect("/sign-in")
  }

  // Parse and validate query params
  const params = await searchParams
  const status = (params.status as AuctionStatus) || 'active'
  const pastWindowDays = params.pastWindowDays ? parseInt(params.pastWindowDays, 10) : 30

  // Validate status
  const validStatuses: AuctionStatus[] = ['active', 'upcoming', 'past']
  const validStatus = validStatuses.includes(status) ? status : 'active'

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header variant="authenticated" />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--foreground)]">Auction Schedule</h1>
          <p className="text-[var(--muted-foreground)] mt-2">
            Track active auctions, upcoming registrations, and recent results
          </p>
        </div>

        <Suspense fallback={<AuctionsSkeleton />}>
          <AuctionsClient 
            initialStatus={validStatus}
            initialPastWindowDays={pastWindowDays}
          />
        </Suspense>
      </main>
    </div>
  )
}

function AuctionsSkeleton() {
  return (
    <div className="space-y-4">
      {/* Status tabs skeleton */}
      <div className="flex space-x-1 p-1 bg-[var(--accent)] rounded-lg w-fit">
        {['Active', 'Upcoming', 'Past'].map((tab) => (
          <div key={tab} className="h-10 w-20 bg-[var(--muted)] rounded-md animate-pulse" />
        ))}
      </div>
      
      {/* Cards skeleton */}
      <div className="grid gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="p-5 border border-[var(--border)] rounded-lg animate-pulse bg-[var(--card)]">
            <div className="h-4 bg-[var(--muted)] rounded w-3/4 mb-2" />
            <div className="h-3 bg-[var(--muted)] rounded w-1/2 mb-4" />
            <div className="space-y-2">
              <div className="h-3 bg-[var(--muted)] rounded w-2/3" />
              <div className="h-3 bg-[var(--muted)] rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
