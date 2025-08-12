import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types based on the schema
export interface CertificateDetails {
  id: string
  cert_id: string
  parcel_id: string | null
  auction_year: number | null
  situs_address: string | null
  parcel_zip: string | null
  parcel_city: string | null
  parcel_state: string | null
  assessed_value: number | null
  face_amount: number | null
  owner_name: string | null
  status: string | null
  bid_count: number | null
  valuation_land: number | null
  valuation_building: number | null
  valuation_total: number | null
  legal_description: string | null
  source_url: string | null
  created_at: string
  tax_year: number | null
  vendor_platform: string | null
  state: string | null
  county: string | null
  city: string | null
  total_face_amount_outstanding: number | null
  group_years_count: number | null
  // New bidding timestamp fields
  bidding_start_utc: string | null
  bidding_end_utc: string | null
}

export interface UserWatchlist {
  id: string
  user_id: string
  certificate_details_id: string
  created_at: string
  notes?: string // This will be added later
}
