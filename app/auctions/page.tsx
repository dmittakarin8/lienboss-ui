import Header from '@/components/layout/Header'

export default function AuctionsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header variant="authenticated" />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--foreground)]">Auctions</h1>
          <p className="mt-2 text-[var(--muted-foreground)]">
            Browse upcoming tax lien certificate auctions
          </p>
        </div>
        
        <div className="bg-card rounded-lg shadow p-8 text-center">
          <h2 className="text-lg font-medium text-[var(--foreground)] mb-2">
            Coming Soon
          </h2>
          <p className="text-[var(--muted-foreground)]">
            The auctions feature is currently under development. Check back soon for updates.
          </p>
        </div>
      </main>
    </div>
  )
}
