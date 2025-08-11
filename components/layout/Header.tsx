"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { UserButton, SignedIn, SignedOut, SignInButton, SignUpButton } from "@clerk/nextjs"
import { Menu, X, Star, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface HeaderProps {
  variant?: 'homepage' | 'authenticated'
}

export default function Header({ variant = 'homepage' }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isWatchlistOpen, setIsWatchlistOpen] = useState(false)
  const pathname = usePathname()

  const navigation = [
    { name: 'Certificates', href: '/certificates', current: pathname === '/certificates' },
    { name: 'Auctions', href: '/auctions', current: pathname === '/auctions' },
  ]

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen)
  const toggleWatchlist = () => setIsWatchlistOpen(!isWatchlistOpen)

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm shadow-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Link href="/" className="hover:opacity-80 transition-opacity">
              <Image 
                src="/logo.svg" 
                alt="LienBoss Logo" 
                width={120} 
                height={40} 
                className="h-12 w-auto"
              />
            </Link>
            <span className="text-2xl font-bold tracking-tight">
              <span className="text-primary">Lien</span>
              <span className="text-[#e6b639]">
                Boss
              </span>
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary",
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
                <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-md shadow-lg border border-gray-200 py-2 z-50">
                  <div className="px-4 py-2 text-sm text-muted-foreground border-b border-gray-100">
                    Recent items
                  </div>
                  <div className="px-4 py-2 text-sm text-muted-foreground">
                    No items in watchlist
                  </div>
                  <div className="px-4 py-2 border-t border-gray-100">
                    <Link 
                      href="/watchlist" 
                      className="text-sm text-primary hover:text-primary/80 font-medium"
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
            <div className="pt-2 border-t border-gray-200">
              <Link
                href="/watchlist"
                className="flex items-center gap-2 text-base font-medium text-muted-foreground hover:text-foreground py-2 pl-3"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Star className="h-4 w-4" />
                Watchlist
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
