import { supabase } from "@/lib/supabase"
import { notFound } from "next/navigation"
import CertificateDetailModal from "@/components/certificate-detail/CertificateDetailModal"

export default async function CertificateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data } = await supabase
    .from("core_certificate_details")
    .select(`
      id,
      cert_id,
      parcel_id,
      auction_year,
      situs_address,
      parcel_zip,
      parcel_city,
      parcel_state,
      assessed_value,
      face_amount,
      owner_name,
      status,
      bid_count,
      valuation_land,
      valuation_building,
      valuation_total,
      legal_description,
      source_url,
      created_at,
      tax_year,
      vendor_platform,
      state,
      county,
      city,
      total_face_amount_outstanding,
      group_years_count
    `)
    .eq("id", id)
    .single()

  if (!data) notFound()

  return <CertificateDetailModal key={id} data={data as any} variant="page" />
}


