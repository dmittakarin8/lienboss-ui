'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Star, ExternalLink, Trash2 } from 'lucide-react'
import { useWatchlist } from '@/lib/hooks/use-watchlist'

export default function WatchlistTable() {
  const { watchlistItems, loading, error } = useWatchlist()
  const [removingItems, setRemovingItems] = useState<Set<string>>(new Set())

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-12 text-center">
          <div className="text-gray-500">Loading watchlist...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-12 text-center">
          <div className="text-red-500">Error loading watchlist: {error}</div>
        </div>
      </div>
    )
  }

  if (watchlistItems.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-12 text-center">
          <Star className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No watchlist items</h3>
          <p className="mt-1 text-sm text-gray-500">
            Start building your watchlist by saving certificates you&apos;re interested in.
          </p>
          <div className="mt-6">
            <Link
              href="/certificates"
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary/90"
            >
              Browse Certificates
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const formatCurrency = (amount: number | null) => {
    if (amount === null) return '—'
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatAddress = (situsAddress: string | null, county: string | null, city: string | null, state: string | null) => {
    if (!situsAddress && !county && !city && !state) {
      return { address: '—', jurisdiction: '—' }
    }
    
    const address = situsAddress || ''
    const jurisdiction = [county, city, state].filter(Boolean).join(', ')
    
    return { address, jurisdiction }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-medium text-gray-900">
          Your Watchlist ({watchlistItems.length} items)
        </h2>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Certificate
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Address
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Face Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Added
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Notes
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {watchlistItems.map((item) => {
              const { address, jurisdiction } = formatAddress(
                item.situs_address, 
                item.county, 
                item.parcel_city, 
                item.parcel_state
              )
              
              return (
                <tr key={item.watchlist_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {item.cert_id}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {address !== '—' ? address : '—'}
                    </div>
                    {jurisdiction !== '—' && (
                      <div className="text-sm text-gray-500">
                        {jurisdiction}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(item.face_amount)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">
                      {formatDate(item.added_to_watchlist)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-500 max-w-xs truncate">
                      {item.notes || '—'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <Link
                        href={`/certificates/${item.cert_id}`}
                        className="text-primary hover:text-primary/80"
                      >
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-800 hover:bg-red-50"
                        disabled={removingItems.has(item.watchlist_id)}
                        onClick={() => {
                          // TODO: Implement remove from watchlist functionality
                          console.log('Remove from watchlist:', item.watchlist_id)
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
