import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'
import { getAnalytics, isSupported } from 'firebase/analytics'

// Type definition for runtime Firebase environment variables
declare global {
  interface Window {
    __FIREBASE_ENV__?: {
      apiKey?: string
      authDomain?: string
      projectId?: string
      storageBucket?: string
      messagingSenderId?: string
      appId?: string
      measurementId?: string
    }
  }
}

/**
 * Get environment variable with runtime fallback
 * 
 * Next.js replaces process.env.NEXT_PUBLIC_* at build time, but this may not work
 * in all contexts (e.g., during SSR hydration, certain build configurations).
 * 
 * This function provides a fallback to read from window.__FIREBASE_ENV__ which is
 * injected at runtime via an inline script in the root layout.
 * 
 * Priority:
 * 1. Runtime window.__FIREBASE_ENV__ value (most reliable on Vercel)
 * 2. Build-time replaced process.env value (fallback)
 */
function getEnvVar(processEnvValue: string | undefined, runtimeKey: keyof NonNullable<Window['__FIREBASE_ENV__']>): string | undefined {
  // Try runtime injected value first (only available in browser)
  if (typeof window !== 'undefined' && window.__FIREBASE_ENV__) {
    const runtimeValue = window.__FIREBASE_ENV__[runtimeKey]
    if (runtimeValue) {
      return runtimeValue
    }
  }
  
  // Fallback to build-time replaced value
  if (processEnvValue) {
    return processEnvValue
  }
  
  return undefined
}

// Read environment variables with runtime fallback
const apiKey = getEnvVar(process.env.NEXT_PUBLIC_FIREBASE_API_KEY, 'apiKey')
const authDomain = getEnvVar(process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, 'authDomain')
const projectId = getEnvVar(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID, 'projectId')
const storageBucket = getEnvVar(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET, 'storageBucket')
const messagingSenderId = getEnvVar(process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID, 'messagingSenderId')
const appId = getEnvVar(process.env.NEXT_PUBLIC_FIREBASE_APP_ID, 'appId')
const measurementId = getEnvVar(process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID, 'measurementId')

// Debug logging (development only)
if (process.env.NODE_ENV === 'development') {
  console.log('[Firebase Config Debug] Environment variables at module initialization:')
  console.log('  NEXT_PUBLIC_FIREBASE_API_KEY:', apiKey ? 'defined' : 'undefined')
  console.log('  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN:', authDomain ? 'defined' : 'undefined')
  console.log('  NEXT_PUBLIC_FIREBASE_PROJECT_ID:', projectId ? 'defined' : 'undefined')
  console.log('  NEXT_PUBLIC_FIREBASE_APP_ID:', appId ? 'defined' : 'undefined')
  const hasWindowEnv = typeof window !== 'undefined' && window.__FIREBASE_ENV__
  const hasProcessEnv = !!process.env.NEXT_PUBLIC_FIREBASE_API_KEY
  console.log('  Source:', hasWindowEnv ? 'runtime (window.__FIREBASE_ENV__)' : (hasProcessEnv ? 'build-time (process.env)' : 'not available'))
  if (hasWindowEnv) {
    console.log('  window.__FIREBASE_ENV__:', window.__FIREBASE_ENV__)
  }
}

const requiredEnv = [
  { key: 'NEXT_PUBLIC_FIREBASE_API_KEY', value: apiKey },
  { key: 'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN', value: authDomain },
  { key: 'NEXT_PUBLIC_FIREBASE_PROJECT_ID', value: projectId },
  { key: 'NEXT_PUBLIC_FIREBASE_APP_ID', value: appId },
]

const missingFirebaseEnv = requiredEnv.filter((item) => !item.value).map((item) => item.key)
const hasFirebaseConfig = missingFirebaseEnv.length === 0

// Debug logging (development only)
if (process.env.NODE_ENV === 'development') {
  console.log('[Firebase Config Debug] hasFirebaseConfig:', hasFirebaseConfig)
  console.log('[Firebase Config Debug] missingFirebaseEnv:', missingFirebaseEnv)
  if (missingFirebaseEnv.length > 0) {
    console.log('[Firebase Config Debug] ERROR: Variables not found in .env.local OR not accessible in client code')
    console.log('[Firebase Config Debug] Troubleshooting:')
    console.log('  1. Verify .env.local exists in project root with NEXT_PUBLIC_FIREBASE_* variables')
    console.log('  2. Restart dev server after adding/changing .env.local')
    console.log('  3. For Vercel: Set environment variables in Vercel dashboard and redeploy')
  }
}

const firebaseConfig = {
  apiKey,
  authDomain,
  projectId,
  storageBucket: storageBucket || (projectId ? `${projectId}.appspot.com` : undefined),
  messagingSenderId,
  appId,
  measurementId,
}

// Prevent duplicate app initialization in Next.js hot-reloads
const app = hasFirebaseConfig
  ? (getApps().length === 0 ? initializeApp(firebaseConfig as FirebaseOptions) : getApp())
  : null

const auth = app ? getAuth(app) : null
const db = app ? getFirestore(app) : null
const storage = app ? getStorage(app) : null

// Analytics only runs in the browser
const analyticsPromise =
  typeof window !== 'undefined' && app
    ? isSupported().then((yes) => (yes ? getAnalytics(app) : null))
    : Promise.resolve(null)

export { app, auth, db, storage, analyticsPromise, hasFirebaseConfig, missingFirebaseEnv }
