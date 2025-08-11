import Header from '@/components/layout/Header'

export default function AuctionsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header variant="authenticated" />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Auctions</h1>
          <p className="mt-2 text-gray-600">
            Browse upcoming tax lien certificate auctions
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <h2 className="text-lg font-medium text-gray-900 mb-2">
            Coming Soon
          </h2>
          <p className="text-gray-500">
            The auctions feature is currently under development. Check back soon for updates.
          </p>
        </div>
      </main>
    </div>
  )
}
