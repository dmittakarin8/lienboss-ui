import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import Header from "@/components/layout/Header"
import CertificateListView from "@/components/certificate-list-view"

export default async function CertificatesPage() {
  const { userId } = await auth()
  
  // Redirect to sign-in if not authenticated
  if (!userId) {
    redirect("/sign-in")
  }

  return (
    <div>
      {/* Header */}
      <Header variant="authenticated" />
      
      <CertificateListView />
    </div>
  )
}
