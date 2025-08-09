import { ReactNode } from "react"
import { CertificatesListProvider } from "@/components/providers/CertificatesListProvider"

export default function CertificatesLayout({
  children,
  modal
}: {
  children: ReactNode
  modal: ReactNode
}) {
  return (
    <CertificatesListProvider>
      {children}
      {modal}
    </CertificatesListProvider>
  )
}

export const dynamic = "force-dynamic"


