import { auth } from "@clerk/nextjs/server"
import { UserButton, SignedIn, SignedOut } from "@clerk/nextjs"

export default async function TestPage() {
  const { userId } = await auth()

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Clerk Authentication Test</h1>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Authentication Status</h2>
          
          <SignedIn>
            <div className="space-y-4">
              <p className="text-green-600 font-medium">✅ You are signed in!</p>
              <p><strong>User ID:</strong> {userId}</p>
              <UserButton />
            </div>
          </SignedIn>
          
          <SignedOut>
            <div className="space-y-4">
              <p className="text-red-600 font-medium">❌ You are not signed in</p>
              <p>Please sign in to access this page.</p>
            </div>
          </SignedOut>
        </div>
        
        <div className="mt-8 bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Environment Variables</h2>
          <div className="space-y-2 text-sm">
            <p><strong>CLERK_SIGN_IN_URL:</strong> {process.env.CLERK_SIGN_IN_URL || 'Not set'}</p>
            <p><strong>CLERK_SIGN_IN_FALLBACK_REDIRECT_URL:</strong> {process.env.CLERK_SIGN_IN_FALLBACK_REDIRECT_URL || 'Not set'}</p>
            <p><strong>CLERK_SIGN_UP_FALLBACK_REDIRECT_URL:</strong> {process.env.CLERK_SIGN_UP_FALLBACK_REDIRECT_URL || 'Not set'}</p>
            <p><strong>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:</strong> {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? 'Set' : 'Not set'}</p>
            <p><strong>CLERK_SECRET_KEY:</strong> {process.env.CLERK_SECRET_KEY ? 'Set' : 'Not set'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
