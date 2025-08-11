"use client"

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'
import { Menu, X, Star, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useWatchlist } from '@/lib/hooks/use-watchlist'

interface HeaderProps {
  variant?: 'homepage' | 'authenticated'
}

export default function Header({ variant = 'homepage' }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isWatchlistOpen, setIsWatchlistOpen] = useState(false)
  const pathname = usePathname()
  const { watchlistItems, loading } = useWatchlist()

  const navigation = [
    { name: 'Certificates', href: '/certificates', current: pathname === '/certificates' },
    { name: 'Auctions', href: '/auctions', current: pathname === '/auctions' },
  ]

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen)
  const toggleWatchlist = () => setIsWatchlistOpen(!isWatchlistOpen)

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

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm shadow-md border-b border-gray-200">
      <div className="h-16 px-5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-full">
          {/* Left Side - Logo and Brand */}
          <div className="flex items-center space-x-3">
            <Image
              src="/logo.svg"
              alt="LienBoss Logo"
              width={120}
              height={40}
              className="h-12 w-auto"
            />
            <div className="text-2xl font-bold tracking-tight">
              <span className="text-primary">Lien</span>
              <span className="text-[#e6b639]">Boss</span>
            </div>
          </div>

          {/* Center - Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "text-sm font-medium transition-colors",
                  item.current 
                    ? "text-primary border-b-2 border-primary pb-1" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.name}
              </Link>
            ))}
            
            {/* Watchlist Dropdown */}
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleWatchlist}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                <Star className="h-4 w-4" />
                Watchlist
                <ChevronDown className={cn("h-4 w-4 transition-transform", isWatchlistOpen && "rotate-180")} />
              </Button>
              
              {isWatchlistOpen && (
                <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-md shadow-lg border border-gray-200 py-2 z-50">
                  <div className="px-4 py-2 text-sm text-muted-foreground border-b border-gray-100">
                    Recent items
                  </div>
                  
                  {loading ? (
                    <div className="px-4 py-3 text-sm text-muted-foreground">
                      Loading...
                    </div>
                  ) : watchlistItems.length > 0 ? (
                    <div className="max-h-64 overflow-y-auto">
                      {watchlistItems.map((item) => {
                        const { address, jurisdiction } = formatAddress(
                          item.situs_address, 
                          item.county, 
                          item.parcel_city, 
                          item.parcel_state
                        )
                        
                        return (
                          <Link
                            key={item.watchlist_id}
                            href={`/certificates/${item.cert_id}`}
                            className="block px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
                            onClick={() => setIsWatchlistOpen(false)}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <div className="font-semibold text-sm text-gray-900 truncate">
                                  {item.cert_id}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1 truncate">
                                  {address !== '—' ? address : 'Certificate details loading...'}
                                </div>
                                {item.notes && (
                                  <div className="text-xs text-blue-600 mt-1 italic">
                                    {item.notes}
                                  </div>
                                )}
                              </div>
                              <div className="text-sm font-medium text-gray-900 ml-3 text-right">
                                {item.face_amount ? formatCurrency(item.face_amount) : '—'}
                              </div>
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="px-4 py-3 text-sm text-muted-foreground">
                      No items in watchlist
                    </div>
                  )}
                  
                  <div className="px-4 py-2 border-t border-gray-100">
                    <Link 
                      href="/watchlist" 
                      className="text-sm text-primary hover:text-primary/80 font-medium block w-full text-center"
                      onClick={() => setIsWatchlistOpen(false)}
                    >
                      View all watchlist items →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right Side - Auth Buttons or User */}
          <div className="flex items-center space-x-4">
            {variant === 'homepage' ? (
              <>
                <SignedOut>
                  <SignInButton mode="modal">
                    <Button variant="outline" size="sm">Sign In</Button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">Get Started</Button>
                  </SignUpButton>
                </SignedOut>
                <SignedIn>
                  <UserButton />
                </SignedIn>
              </>
            ) : (
              <UserButton />
            )}
            
            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden p-2"
              onClick={toggleMobileMenu}
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-200 bg-white">
          <div className="px-5 py-4 space-y-3">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "block text-base font-medium py-2 transition-colors",
                  item.current 
                    ? "text-primary border-l-4 border-primary pl-3" 
                    : "text-muted-foreground hover:text-foreground pl-3"
                )}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            
            {/* Mobile Watchlist */}
            <div className="pt-2">
              <div className="text-sm font-medium text-muted-foreground mb-2 pl-3">
                Watchlist
              </div>
              {loading ? (
                <div className="pl-3 text-sm text-muted-foreground">Loading...</div>
              ) : watchlistItems.length > 0 ? (
                <div className="space-y-2">
                  {watchlistItems.slice(0, 3).map((item) => {
                    const { address, jurisdiction } = formatAddress(
                      item.situs_address, 
                      item.county, 
                      item.parcel_city, 
                      item.parcel_state
                    )
                    
                    return (
                      <Link
                        key={item.watchlist_id}
                        href={`/certificates/${item.cert_id}`}
                        className="block pl-3 py-2 text-sm hover:bg-gray-50 rounded transition-colors"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <div className="font-medium text-gray-900">{item.cert_id}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {address || jurisdiction || '—'}
                        </div>
                        <div className="text-sm font-medium text-gray-900 mt-1">
                          {formatCurrency(item.face_amount)}
                        </div>
                      </Link>
                    )
                  })}
                  <div className="pl-3 pt-2">
                    <Link 
                      href="/watchlist" 
                      className="text-sm text-primary hover:text-primary/80 font-medium"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      View all watchlist items →
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="pl-3 text-sm text-muted-foreground">
                  No items in watchlist
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
