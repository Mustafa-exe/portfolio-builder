/**
 * Bug Condition Exploration Test
 * 
 * CRITICAL: This test is EXPECTED TO FAIL on unfixed code
 * 
 * Purpose: Surface counterexamples that demonstrate the bug exists
 * Bug: Firebase configuration fails to load despite all required environment 
 * variables being present in .env.local
 * 
 * Expected Behavior (from design):
 * - hasFirebaseConfig should be true when all required env vars are present
 * - app should not be null
 * - auth should not be null
 * 
 * This test encodes the expected behavior and will validate the fix when it passes.
 * 
 * Validates Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3
 */

// Mock Firebase modules
const mockApp = { name: '[DEFAULT]', options: {}, automaticDataCollectionEnabled: false }

jest.mock('firebase/app', () => ({
  initializeApp: jest.fn((config) => {
    // Only initialize if config has required fields
    if (config && config.apiKey && config.authDomain && config.projectId && config.appId) {
      return mockApp
    }
    throw new Error('Firebase config is invalid')
  }),
  getApps: jest.fn(() => []),
  getApp: jest.fn(() => mockApp),
}))

jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(() => ({ currentUser: null, app: mockApp })),
}))

jest.mock('firebase/firestore', () => ({
  getFirestore: jest.fn(() => ({ type: 'firestore', app: mockApp })),
}))

jest.mock('firebase/storage', () => ({
  getStorage: jest.fn(() => ({ app: mockApp })),
}))

jest.mock('firebase/analytics', () => ({
  getAnalytics: jest.fn(),
  isSupported: jest.fn(() => Promise.resolve(false)),
}))

describe('Bug Condition Exploration: Firebase Configuration Loading', () => {
  // Clear module cache and environment before each test
  beforeEach(() => {
    jest.resetModules()
    // Clear all environment variables
    delete process.env.NEXT_PUBLIC_FIREBASE_API_KEY
    delete process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
    delete process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
    delete process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
    delete process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
    delete process.env.NEXT_PUBLIC_FIREBASE_APP_ID
    delete process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
    // Clear window.__FIREBASE_ENV__
    if (global.window) {
      delete (global.window as any).__FIREBASE_ENV__
    }
  })

  /**
   * CRITICAL TEST: This test simulates the ACTUAL bug condition
   * 
   * Bug Scenario:
   * - .env.local file contains all required Firebase environment variables
   * - Next.js dev server is running and should load .env.local
   * - BUT: process.env.NEXT_PUBLIC_* values are undefined in client-side code
   * 
   * This happens when Next.js fails to inline environment variables at build time,
   * or when the module is loaded in a context where the build-time replacement
   * hasn't occurred.
   * 
   * FIX: The root layout injects Firebase config into window.__FIREBASE_ENV__
   * at runtime, providing a fallback when build-time replacement fails.
   * 
   * Expected Behavior: hasFirebaseConfig should be true (test will FAIL on unfixed code)
   * Actual Behavior: hasFirebaseConfig is false because process.env values are undefined
   */
  it('BUG REPRODUCTION: should fail when process.env values are undefined despite .env.local having values', () => {
    // DO NOT set process.env variables here - this simulates the bug condition
    // where .env.local exists but Next.js hasn't inlined the values

    // Simulate the runtime environment where the root layout has injected Firebase config
    // This is what happens in the browser when the inline script in layout.tsx runs
    // IMPORTANT: Set this BEFORE importing the module
    if (!global.window) {
      global.window = {} as any
    }
    (global.window as any).__FIREBASE_ENV__ = {
      apiKey: 'AIzaSyAIkvHT8XP6ITMSsMjiixpB0v6gUYqWn7E',
      authDomain: 'portfolio-11991.firebaseapp.com',
      projectId: 'portfolio-11991',
      storageBucket: 'portfolio-11991.firebasestorage.app',
      messagingSenderId: '467119106768',
      appId: '1:467119106768:web:27aa51d1aaef0cab36ccd5',
      measurementId: 'G-H0T6XEPH1V',
    }

    // Import the config module AFTER setting window.__FIREBASE_ENV__
    // This simulates what happens in the browser when Next.js fails to inline env vars
    // BUT the runtime fallback (window.__FIREBASE_ENV__) is available
    const { hasFirebaseConfig, missingFirebaseEnv, app, auth } = require('@/lib/firebase/config')

    // Document the counterexample
    console.log('=== BUG CONDITION COUNTEREXAMPLE ===')
    console.log('hasFirebaseConfig:', hasFirebaseConfig)
    console.log('missingFirebaseEnv:', missingFirebaseEnv)
    console.log('app:', app)
    console.log('auth:', auth)
    console.log('===================================')

    // EXPECTED BEHAVIOR (after fix): hasFirebaseConfig should be true
    // ACTUAL BEHAVIOR (unfixed): hasFirebaseConfig is false
    // 
    // This test WILL FAIL on unfixed code, confirming the bug exists
    expect(hasFirebaseConfig).toBe(true)
    expect(missingFirebaseEnv).toHaveLength(0)
    expect(app).not.toBeNull()
    expect(auth).not.toBeNull()
  })

  // Preservation test: Verify that missing env vars are still detected correctly
  it('PRESERVATION: should correctly identify missing environment variables when they are genuinely absent', () => {
    // Only set some environment variables, leaving others missing
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY = 'AIzaSyAIkvHT8XP6ITMSsMjiixpB0v6gUYqWn7E'
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = 'portfolio-11991.firebaseapp.com'
    // Missing: PROJECT_ID and APP_ID

    // Import the config module
    const { hasFirebaseConfig, missingFirebaseEnv } = require('@/lib/firebase/config')

    // EXPECTED BEHAVIOR: hasFirebaseConfig should be false
    // This should PASS on both unfixed and fixed code (correct behavior to preserve)
    expect(hasFirebaseConfig).toBe(false)
    expect(missingFirebaseEnv).toContain('NEXT_PUBLIC_FIREBASE_PROJECT_ID')
    expect(missingFirebaseEnv).toContain('NEXT_PUBLIC_FIREBASE_APP_ID')
    expect(missingFirebaseEnv).toHaveLength(2)
  })
})
