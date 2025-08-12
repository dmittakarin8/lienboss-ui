// Auction list item (from auctions_list_v)
export interface AuctionListItem {
  id: string
  vendor_platform: string
  state: string
  county: string | null
  city: string | null
  auction_year: number
  bid_method: string
  auction_type: string
  registration_open_utc: string | null
  registration_close_utc: string | null
  bidding_start_utc: string | null
  bidding_end_utc: string | null
  auction_start_utc: string | null
  auction_end_utc: string | null
  window_start_utc: string | null
  window_end_utc: string | null
  status_bucket: 'active' | 'upcoming' | 'past'
  platform_label: string
  method_label: string
  type_label: string
  bidding_rules_url: string | null
  auction_listings_url: string | null
  results_url: string | null
  faq_url: string | null
}

// Auction detail (from auctions_detail_v)
export interface AuctionDetail extends AuctionListItem {
  full_text: string | null
  original_date_strings: any | null
  rules_table_data: any | null
}

// Query parameters
export interface AuctionsQueryParams {
  status: 'active' | 'upcoming' | 'past'
  pastWindowDays?: number
}

// Status options
export type AuctionStatus = 'active' | 'upcoming' | 'past'
