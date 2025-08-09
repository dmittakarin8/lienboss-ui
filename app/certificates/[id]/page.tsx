import { supabase } from "@/lib/supabase"
import { notFound } from "next/navigation"
import CertificateDetailModal from "@/components/certificate-detail/CertificateDetailModal"

export default async function CertificateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data } = await supabase
    .from("core_certificate_details")
    .select("*")
    .eq("id", id)
    .single()

  if (!data) notFound()

  return <CertificateDetailModal data={data as any} variant="page" />
}


