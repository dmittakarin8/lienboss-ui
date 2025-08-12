"use client"

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'
import { Menu, X, Star, ChevronDown, FileText, Gavel, Database } from 'lucide-react'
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
    { name: 'Certificates', href: '/certificates', current: pathname === '/certificates', icon: Database },
    { name: 'Auctions', href: '/auctions', current: pathname === '/auctions', icon: Gavel },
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
    <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm shadow-md border-b border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto h-16 px-5 sm:px-6 lg:px-8">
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
          <nav className="hidden lg:flex items-center space-x-3">
            {navigation.map((item) => {
              const IconComponent = item.icon
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "relative px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 group overflow-hidden",
                    item.current 
                      ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/25 transform scale-105" 
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/80 hover:shadow-md hover:scale-105"
                  )}
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <IconComponent className="w-4 h-4" />
                    {item.name}
                  </span>
                  
                  {/* Subtle glow effect for active state */}
                  {item.current && (
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/20 to-emerald-600/20 rounded-full blur-sm" />
                  )}
                </Link>
              )
            })}
            
            {/* Watchlist Dropdown */}
            <div className="relative ml-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleWatchlist}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground px-6 py-2.5 rounded-full hover:bg-accent/80 hover:shadow-md transition-all duration-300"
              >
                <Star className="h-4 w-4" />
                Watchlist
                <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", isWatchlistOpen && "rotate-180")} />
              </Button>
              
              {isWatchlistOpen && (
                <div className="absolute top-full right-0 mt-2 w-80 bg-popover rounded-md shadow-lg border border-[var(--border-subtle)] py-2 z-50">
                  <div className="px-4 py-2 text-sm text-[var(--muted-foreground)] border-b border-[var(--border-subtle)]">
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
                            className="block px-4 py-3 hover:bg-[var(--row-hover)] transition-colors border-b border-[var(--border-subtle)] last:border-b-0"
                            onClick={() => setIsWatchlistOpen(false)}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <div className="font-semibold text-sm text-[var(--foreground)] truncate">
                                  {item.cert_id}
                                </div>
                                <div className="text-xs text-[var(--muted-foreground)] mt-1 truncate">
                                  {address !== '—' ? address : 'Certificate details loading...'}
                                </div>
                                {item.notes && (
                                  <div className="text-xs text-[var(--header-active)] mt-1 italic">
                                    {item.notes}
                                  </div>
                                )}
                              </div>
                              <div className="text-sm font-medium text-[var(--foreground)] ml-3 text-right">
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
                </div>
              )}
            </div>
          </nav>

          {/* Right Side - User Controls */}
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
        <div className="lg:hidden border-t border-[var(--border-subtle)] bg-card">
          <div className="px-5 py-4 space-y-3">
            {navigation.map((item) => {
              const IconComponent = item.icon
              return (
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
                  <span className="flex items-center gap-2">
                    <IconComponent className="w-4 h-4" />
                    {item.name}
                  </span>
                </Link>
              )
            })}
            
            {/* Mobile Watchlist */}
            <div className="pt-2">
              <div className="text-sm font-medium text-muted-foreground mb-2 pl-3">
                Watchlist
              </div>
              {loading ? (
                <div className="pl-3 text-sm text-muted-foreground">
                  Loading...
                </div>
              ) : watchlistItems.length > 0 ? (
                <div className="space-y-2">
                  {watchlistItems.slice(0, 3).map((item) => {
                    const { address } = formatAddress(
                      item.situs_address, 
                      item.county, 
                      item.parcel_city, 
                      item.parcel_state
                    )
                    
                    return (
                      <Link
                        key={item.watchlist_id}
                        href={`/certificates/${item.cert_id}`}
                        className="block pl-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <div className="font-medium text-[var(--foreground)]">
                          {item.cert_id}
                        </div>
                        <div className="text-xs truncate">
                          {address !== '—' ? address : 'Certificate details loading...'}
                        </div>
                      </Link>
                    )
                  })}
                  {watchlistItems.length > 3 && (
                    <div className="pl-3 text-xs text-muted-foreground">
                      +{watchlistItems.length - 3} more items
                    </div>
                  )}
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
