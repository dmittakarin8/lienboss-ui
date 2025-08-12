import { Suspense } from 'react'
import Header from '@/components/layout/Header'
import WatchlistTable from '@/components/watchlist/WatchlistTable'

export default function WatchlistPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header variant="authenticated" />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--foreground)]">Watchlist</h1>
          <p className="mt-2 text-[var(--muted-foreground)]">
            Track your saved tax lien certificates and monitor their status
          </p>
        </div>
        
        <Suspense fallback={<div>Loading watchlist...</div>}>
          <WatchlistTable />
        </Suspense>
      </main>
    </div>
  )
}
