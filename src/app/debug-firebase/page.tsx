'use client'

import { hasFirebaseConfig, missingFirebaseEnv, app, auth } from '@/lib/firebase/config'

export default function DebugFirebasePage() {
  // Check environment variables in the browser
  const envVars = {
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Firebase Configuration Debug</h1>
        
        <div className="space-y-6">
          <div className="glass p-6 rounded-xl">
            <h2 className="text-xl font-semibold mb-4">Configuration Status</h2>
            <div className="space-y-2">
              <p><strong>hasFirebaseConfig:</strong> {String(hasFirebaseConfig)}</p>
              <p><strong>app:</strong> {app ? 'Initialized' : 'null'}</p>
              <p><strong>auth:</strong> {auth ? 'Initialized' : 'null'}</p>
              <p><strong>Missing Env Vars:</strong> {missingFirebaseEnv.length > 0 ? missingFirebaseEnv.join(', ') : 'None'}</p>
            </div>
          </div>

          <div className="glass p-6 rounded-xl">
            <h2 className="text-xl font-semibold mb-4">Environment Variables (Client-Side)</h2>
            <div className="space-y-2 font-mono text-sm">
              {Object.entries(envVars).map(([key, value]) => (
                <div key={key} className="flex gap-4">
                  <span className="text-muted-foreground">{key}:</span>
                  <span className={value ? 'text-green-500' : 'text-red-500'}>
                    {value ? `"${value.substring(0, 20)}..."` : 'undefined'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass p-6 rounded-xl">
            <h2 className="text-xl font-semibold mb-4">Analysis</h2>
            <div className="space-y-2 text-sm">
              {hasFirebaseConfig ? (
                <p className="text-green-500">✓ Firebase is properly configured</p>
              ) : (
                <div className="text-red-500">
                  <p>✗ Firebase is NOT configured</p>
                  <p className="mt-2">This confirms the bug: environment variables are in .env.local but not accessible in client-side code</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
