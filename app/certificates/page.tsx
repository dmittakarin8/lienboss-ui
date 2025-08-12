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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header variant="authenticated" />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <CertificateListView />
      </main>
    </div>
  )
}
