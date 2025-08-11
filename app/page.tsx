import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, TrendingUp, Shield, Database, Users, Clock, MapPin, Globe, Plus } from "lucide-react"
import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <Image 
                src="/logo.svg" 
                alt="LienBoss Logo" 
                width={120} 
                height={40} 
                className="h-10 w-auto"
              />
            </div>
            <div className="flex items-center space-x-4">
              <SignedOut>
                <SignInButton mode="modal">
                  <Button variant="outline">Sign In</Button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <Button className="bg-emerald-600 hover:bg-emerald-700">Get Started</Button>
                </SignUpButton>
              </SignedOut>
              <SignedIn>
                <UserButton />
              </SignedIn>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            All Your Tax Lien Data
            <span className="text-emerald-600 block mt-2">in One Place</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Search and track tax lien auction data from multiple platforms and jurisdictions in one searchable interface.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <SignedOut>
              <SignUpButton mode="modal">
                <Button size="lg" className="text-lg px-8 py-3 bg-emerald-600 hover:bg-emerald-700">
                  Start Your Free Trial
                </Button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <Link href="/certificates">
                <Button size="lg" className="text-lg px-8 py-3 bg-emerald-600 hover:bg-emerald-700">
                  View Certificates
                </Button>
              </Link>
            </SignedIn>
            <Link href="/certificates">
              <Button variant="outline" size="lg" className="text-lg px-8 py-3 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300">
                View Sample Data
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Coverage Stats Section */}
      <section className="py-16 bg-white/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              Growing Coverage
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We&apos;re continuously expanding our coverage with new jurisdictions and states being added regularly.
            </p>
          </div>

          {/* Single Jurisdictions Card - Centered */}
          <div className="flex justify-center mb-16">
            <Card className="text-center hover:shadow-xl transition-all duration-300 group border-emerald-200 max-w-sm">
              <CardHeader>
                <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-emerald-200 transition-colors">
                  <MapPin className="w-8 h-8 text-emerald-600" />
                </div>
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  303+
                </div>
                <CardTitle>Jurisdictions</CardTitle>
                <CardDescription>
                  across all tracked states
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Expansion Section */}
      <section className="py-16 bg-gradient-to-b from-white to-emerald-50/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="border-emerald-200 p-8 lg:p-12 text-center max-w-4xl mx-auto">
            <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Plus className="w-8 h-8 text-emerald-600" />
            </div>
            
            <CardTitle className="text-2xl mb-4">
              Continuously Expanding Coverage
            </CardTitle>
            
            <CardDescription className="text-lg mb-6">
              We&apos;re actively adding new jurisdictions and states to our platform. Our goal is to provide comprehensive coverage across all major tax lien auction markets.
            </CardDescription>
            
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium">
              <TrendingUp className="w-4 h-4" />
              New jurisdictions added regularly
            </div>
          </Card>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose LienBoss?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our platform provides everything you need to succeed in tax lien investing
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4">
                  <Database className="w-6 h-6 text-emerald-600" />
                </div>
                <CardTitle>Comprehensive Database</CardTitle>
                <CardDescription>
                  Access thousands of tax lien certificates from multiple jurisdictions with detailed property information
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-orange-600" />
                </div>
                <CardTitle>User-Friendly Interface</CardTitle>
                <CardDescription>
                  Intuitive design that makes it easy to search, filter, and analyze certificate data
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-red-600" />
                </div>
                <CardTitle>Time-Saving Tools</CardTitle>
                <CardDescription>
                  Save time with watchlists, notifications, and automated data processing
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-emerald-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-emerald-100 mb-8 max-w-2xl mx-auto">
            Join thousands of investors who trust LienBoss for their tax lien research and analysis.
          </p>
          <SignedOut>
            <SignUpButton mode="modal">
              <Button size="lg" variant="secondary" className="text-lg px-8 py-3">
                Start Your Free Trial Today
              </Button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <Link href="/certificates">
              <Button size="lg" variant="secondary" className="text-lg px-8 py-3">
                View Certificates
              </Button>
            </Link>
          </SignedIn>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <Image 
                src="/logo.svg" 
                alt="LienBoss Logo" 
                width={120} 
                height={40} 
                className="h-10 w-auto filter brightness-0 invert"
              />
            </div>
            <p className="text-gray-400 mb-6">
              The premier platform for tax lien certificate data and analytics
            </p>
            <div className="flex justify-center space-x-6 text-sm text-gray-400">
              <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-white">Terms of Service</Link>
              <Link href="/contact" className="hover:text-white">Contact</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
