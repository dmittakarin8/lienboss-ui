"use client"

import React, { useEffect, useMemo, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Eye, EyeOff, X, ArrowLeft, ArrowRight, ExternalLink, DollarSign, TrendingUp, Users } from "lucide-react"
import { useSession, useUser } from "@clerk/nextjs"
import { createSupabaseClientWithAccessToken } from "@/lib/supabase-client"
import { useCertificatesList } from "@/components/providers/CertificatesListProvider"

export type CertificateDetailData = {
  id: string
  cert_id: string
  state: string | null
  county: string | null
  city: string | null
  face_amount: number | null
  bid_count: number | null
  assessed_value: number | null
  valuation_land: number | null
  valuation_building: number | null
  valuation_total: number | null
  situs_address: string | null
  parcel_id: string | null
  tax_year: number | null
  auction_year: number | null
  owner_name: string | null
  legal_description: string | null
  status: string | null
  source_url: string | null
  vendor_platform: string | null
  total_face_amount_outstanding: number | null
  group_years_count: number | null
  parcel_city: string | null
  parcel_state: string | null
}

function formatCurrency(amount: number | null) {
  if (amount === null || amount === undefined) return "N/A"
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export default function CertificateDetailModal({ data, variant = 'modal' as 'modal' | 'page' }: { data: CertificateDetailData, variant?: 'modal' | 'page' }) {
  const router = useRouter()
  const { session } = useSession()
  const { isSignedIn } = useUser()
  const supabase = useMemo(() => createSupabaseClientWithAccessToken(() => session?.getToken() ?? null), [session])

  const { certificateIds } = useCertificatesList()
  const [isWatching, setIsWatching] = useState<boolean>(false)
  const [notes, setNotes] = useState<string>("")
  const [loadingWatch, setLoadingWatch] = useState(false)
  const [savingNotes, setSavingNotes] = useState(false)
  const [feedback, setFeedback] = useState<{ message: string; kind: 'success' | 'error' } | null>(null)

  // Fetch watch status and notes for this certificate
  useEffect(() => {
    let ignore = false
    async function load() {
      if (!isSignedIn) return
      const { data: rows, error } = await supabase
        .from("user_watchlist")
        .select("id, notes")
        .eq("certificate_details_id", data.id)
        .limit(1)
      if (error) return
      if (ignore) return
      setIsWatching(!!rows && rows.length > 0)
      setNotes(rows && rows.length > 0 ? rows[0].notes ?? "" : "")
    }
    load()
    return () => {
      ignore = true
    }
  }, [data.id, isSignedIn, supabase])

  async function toggleWatch() {
    if (!isSignedIn) return
    setLoadingWatch(true)
    try {
      if (isWatching) {
        await supabase.from("user_watchlist").delete().eq("certificate_details_id", data.id)
        setIsWatching(false)
        setFeedback({ message: 'Removed from watchlist', kind: 'success' })
      } else {
        await supabase.from("user_watchlist").insert({ certificate_details_id: data.id, notes: notes || null })
        setIsWatching(true)
        setFeedback({ message: 'Added to watchlist', kind: 'success' })
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('watchlist-changed'))
      }
    } finally {
      setLoadingWatch(false)
    }
  }

  async function saveNotes() {
    if (!isSignedIn) return
    setSavingNotes(true)
    try {
      if (isWatching) {
        await supabase
          .from("user_watchlist")
          .update({ notes })
          .eq("certificate_details_id", data.id)
      } else {
        await supabase
          .from("user_watchlist")
          .insert({ certificate_details_id: data.id, notes })
        setIsWatching(true)
      }
      setFeedback({ message: 'Notes saved', kind: 'success' })
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('watchlist-changed'))
      }
    } finally {
      setSavingNotes(false)
    }
  }

  // Cleanup effect for modal unmounting
  useEffect(() => {
    return () => {
      // Cleanup when component unmounts
      setIsVisible(false)
      setShowFullLegal(false)
      setFeedback(null)
    }
  }, [])

  // Reset modal state when data changes (different certificate selected)
  useEffect(() => {
    setIsVisible(true)
    setShowFullLegal(false)
    setFeedback(null)
  }, [data.id])

  // Auto-hide feedback
  useEffect(() => {
    if (!feedback) return
    const t = setTimeout(() => setFeedback(null), 2000)
    return () => clearTimeout(t)
  }, [feedback])

  // Close helpers
  const [isVisible, setIsVisible] = useState(true)
  const closeModal = useCallback(() => {
    // Hide immediately, then navigate back
    setIsVisible(false)
    setTimeout(() => {
      // Use router.back() to ensure proper modal cleanup
      if (window.history.length > 1) {
        router.back()
      } else {
        // Fallback to replace if no history
        router.replace('/certificates', { scroll: false })
      }
    }, 150) // Slightly longer delay for smooth transition
  }, [router])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') closeModal()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeModal])

  const index = certificateIds.indexOf(data.id)
  const canPrev = index > 0
  const canNext = index >= 0 && index < certificateIds.length - 1
  function goPrev() {
    if (!canPrev) return
    // Reset modal state before navigation
    setIsVisible(true)
    setShowFullLegal(false)
    setFeedback(null)
    router.push(`/certificates/${certificateIds[index - 1]}`, { scroll: false })
  }
  function goNext() {
    if (!canNext) return
    // Reset modal state before navigation
    setIsVisible(true)
    setShowFullLegal(false)
    setFeedback(null)
    router.push(`/certificates/${certificateIds[index + 1]}`, { scroll: false })
  }

  const jurisdiction = [data.state, data.county, data.city].filter(Boolean).join(", ") || "N/A"

  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    variant === 'modal' ? (
      isVisible ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={closeModal}>
          <div className="w-full max-w-6xl rounded-xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {children}
          </div>
        </div>
      ) : null
    ) : (
      <div className="max-w-6xl mx-auto p-6">{children}</div>
    )
  )

  // Collapsible legal description
  const [showFullLegal, setShowFullLegal] = useState(false)
  const legalPreview = (data.legal_description || 'N/A')
  const legalShort = legalPreview && legalPreview.length > 280 ? legalPreview.slice(0, 280) + '…' : legalPreview

  // Only use the origin (base domain) for the source link
  const sourceHref = useMemo(() => {
    if (!data.source_url) return null
    try {
      return new URL(data.source_url).origin
    } catch {
      return data.source_url
    }
  }, [data.source_url])

  return (
    <Wrapper>
      {/* Header */}
      <div className="border-b p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)] mb-2">
              <Link href="/certificates" className="hover:underline">Certificates</Link>
              <span>/</span>
              <span>{data.cert_id}</span>
            </div>
            <div className="flex items-center gap-2 mb-2">
              {variant === 'modal' && (
                <button type="button" className="p-2 rounded hover:bg-[var(--row-hover)]" onClick={closeModal} aria-label="Close">
                  <X className="h-5 w-5" />
                </button>
              )}
              <h1 className="text-2xl font-bold tracking-tight">Tax Lien Certificate</h1>
              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">Active Certificate</span>
            </div>
            <div className="text-sm text-[var(--muted-foreground)] mb-3 truncate">
              {data.situs_address || jurisdiction}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2 py-1 rounded bg-[var(--badge-bg)] text-[var(--badge-fg)] border border-[var(--border-strong)]">{data.cert_id}</span>
              {data.vendor_platform && <span className="px-2 py-1 rounded bg-[var(--badge-bg)] text-[var(--badge-fg)] border border-[var(--border-strong)]">{data.vendor_platform}</span>}
              <span className="px-2 py-1 rounded bg-[var(--badge-bg)] text-[var(--badge-fg)] border border-[var(--border-strong)]">Yield N/A</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            {variant === 'modal' && (
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={goPrev} disabled={!canPrev}>
                  <ArrowLeft className="h-4 w-4 mr-1" /> Prev
                </Button>
                <Button variant="outline" size="sm" onClick={goNext} disabled={!canNext}>
                  Next <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={toggleWatch} disabled={loadingWatch}>
                {isWatching ? <Eye className="h-4 w-4 mr-2" /> : <EyeOff className="h-4 w-4 mr-2" />}
                {isWatching ? 'Watching' : 'Add to Watchlist'}
              </Button>
              {sourceHref && (
                <Link href={sourceHref} target="_blank" rel="noreferrer" className="inline-flex items-center text-sm text-blue-600 px-3 py-2 border rounded">
                  <ExternalLink className="h-4 w-4 mr-1" /> View Source
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Feedback */}
      {feedback && (
        <div className={`mx-6 mt-3 text-sm rounded p-2 ${feedback.kind === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {feedback.message}
        </div>
      )}

      {/* Metric Cards - Single Row Layout */}
      <div className="p-6 pb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[repeat(30,1fr)] gap-3">
          {/* Face Amount - 6/30 width on desktop (20%) */}
          <div className="lg:col-span-6 rounded-2xl p-5 shadow-sm ring-1 ring-green-200/60 bg-gradient-to-br from-green-50 to-white h-32 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-green-700">Face Amount</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-green-100 text-green-700"><DollarSign className="h-4 w-4" /></span>
            </div>
            <div className="text-2xl font-extrabold tracking-tight text-[var(--foreground)]">{formatCurrency(data.face_amount)}</div>
          </div>
          
          {/* Total Outstanding - 6/30 width on desktop (20%) */}
          <div className="lg:col-span-6 rounded-2xl p-5 shadow-sm ring-1 ring-orange-200/60 bg-gradient-to-br from-orange-50 to-white h-32 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-orange-700">Total Outstanding</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-orange-100 text-orange-700"><DollarSign className="h-4 w-4" /></span>
            </div>
            <div className="text-2xl font-extrabold tracking-tight text-[var(--foreground)]">{formatCurrency(data.total_face_amount_outstanding)}</div>
          </div>
          
          {/* Assessed Value - 6/30 width on desktop (20%) */}
          <div className="lg:col-span-6 rounded-2xl p-5 shadow-sm ring-1 ring-blue-200/60 bg-gradient-to-br from-blue-50 to-white h-32 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-blue-700">Assessed Value</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-100 text-blue-700"><TrendingUp className="h-4 w-4" /></span>
            </div>
            <div className="text-2xl font-extrabold tracking-tight text-[var(--foreground)]">{formatCurrency(data.assessed_value)}</div>
          </div>
          
          {/* Number of Certs - 6/30 width on desktop (20%) */}
          <div className="lg:col-span-6 rounded-2xl p-5 shadow-sm ring-1 ring-indigo-200/60 bg-gradient-to-br from-indigo-50 to-white h-32 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-indigo-700">Number of Certs</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700"><TrendingUp className="h-4 w-4" /></span>
            </div>
            <div className="text-2xl font-extrabold tracking-tight text-[var(--foreground)]">{data.group_years_count ?? '—'}</div>
          </div>
          
          {/* Bid Count - 6/30 width on desktop (20%) */}
          <div className="lg:col-span-6 rounded-2xl p-5 shadow-sm ring-1 ring-purple-200/60 bg-gradient-to-br from-purple-50 to-white h-32 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-purple-700">Bid Count</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-purple-100 text-purple-700"><Users className="h-4 w-4" /></span>
            </div>
            <div className="text-2xl font-extrabold tracking-tight text-[var(--foreground)]">{data.bid_count ?? 0}</div>
          </div>
        </div>
      </div>

      {/* Main content: merged Property Information and Legal Description to match collapsible menu design */}
      <div className="px-6 pb-6 space-y-4">
        <div className="rounded-2xl border p-5 shadow-sm">
          <div className="space-y-4">
            {/* Parcel Address - moved to its own line above the grid */}
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">Parcel Address</div>
                <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)] break-words">
                  {data.situs_address || '—'}
                </div>
              </div>
            </div>
            
            {/* Details Grid - Matching collapsible menu layout */}
            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
              {/* Certificate ID */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">Certificate ID</div>
                <div className="text-sm text-[var(--foreground)] font-mono bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                  {data.cert_id}
                </div>
              </div>
              
              {/* Parcel ID */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">Parcel ID</div>
                <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                  {data.parcel_id || '—'}
                </div>
              </div>
              
              {/* Tax Year */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">Tax Year</div>
                <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                  {data.tax_year || '—'}
                </div>
              </div>
              
              {/* State */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">State</div>
                <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                  {data.state || '—'}
                </div>
              </div>
              
              {/* County */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">County</div>
                <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                  {data.county || '—'}
                </div>
              </div>
              
              {/* City - moved next to County */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">City</div>
                <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                  {data.parcel_city || '—'}
                </div>
              </div>
              
              {/* Bid Count - moved to the right */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">Bid Count</div>
                <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                  {data.bid_count || 0}
                </div>
              </div>
            </div>
            
            {/* Second row - Owner Name gets dedicated wider space */}
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">Owner Name</div>
                <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)]">
                  {data.owner_name || '—'}
                </div>
              </div>
            </div>
            
            {/* Third row - Legal Description gets dedicated wider space */}
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--emerald-700)] uppercase tracking-wide">Legal Description</div>
                <div className="text-sm text-[var(--foreground)] bg-white/60 px-3 py-2 rounded-md border-[var(--border-subtle)] whitespace-pre-wrap">
                  {showFullLegal ? legalPreview : legalShort}
                </div>
                {legalPreview && legalPreview.length > 280 && (
                  <button className="text-sm text-[var(--header-active)] mt-2" onClick={() => setShowFullLegal(v => !v)}>
                    {showFullLegal ? 'Show less' : 'Show more'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border p-5 shadow-sm">
          <div className="mb-2 text-sm font-medium">Notes</div>
          <textarea
            className="w-full border rounded p-2 text-sm min-h-[120px]"
            placeholder="Add notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <div className="mt-2 flex justify-end">
            <Button size="sm" onClick={saveNotes} disabled={savingNotes}>{savingNotes ? 'Saving...' : 'Save notes'}</Button>
          </div>
        </div>
      </div>
    </Wrapper>
  )
}


