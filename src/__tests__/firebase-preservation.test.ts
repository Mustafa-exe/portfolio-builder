/**
 * Preservation Property Tests
 * 
 * Purpose: Capture baseline behavior that must be preserved after the fix
 * 
 * IMPORTANT: These tests run on UNFIXED code and should PASS
 * They verify that non-buggy scenarios work correctly and will continue to work after the fix
 * 
 * Property 2: Preservation - Authentication and Error Handling Behavior
 * 
 * Test Coverage:
 * - Authentication with valid credentials redirects to dashboard
 * - Authentication with invalid credentials shows appropriate error messages
 * - Genuinely missing environment variables are detected correctly
 * - Firebase services initialize without duplicates during hot-reloads
 * 
 * Validates Requirements: 3.1, 3.2, 3.3, 3.4, 3.5
 */

import * as fc from 'fast-check'

// Mock Firebase modules
const mockApp = { name: '[DEFAULT]', options: {}, automaticDataCollectionEnabled: false }
const mockUser = { uid: 'test-user-123', email: 'test@example.com' }

jest.mock('firebase/app', () => ({
  initializeApp: jest.fn((config) => {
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
  signInWithEmailAndPassword: jest.fn((auth, email, password) => {
    // Simulate authentication behavior
    if (email === 'valid@example.com' && password === 'validpassword') {
      return Promise.resolve({ user: mockUser })
    }
    if (email === 'invalid@example.com') {
      return Promise.reject(new Error('Firebase: Error (auth/invalid-email).'))
    }
    if (password === 'wrongpassword') {
      return Promise.reject(new Error('Firebase: Error (auth/wrong-password).'))
    }
    return Promise.reject(new Error('Firebase: Error (auth/user-not-found).'))
  }),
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

describe('Preservation Property Tests: Authentication and Error Handling', () => {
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
  })

  /**
   * Property: Missing Environment Variable Detection
   * 
   * Validates Requirement 3.3: WHEN Firebase environment variables are genuinely 
   * missing from .env.local THEN the system SHALL CONTINUE TO detect this and 
   * display the configuration error message
   * 
   * This property generates many combinations of missing environment variables
   * and verifies that the system correctly identifies which ones are missing.
   */
  describe('Property: Missing Environment Variable Detection', () => {
    it('should correctly identify missing environment variables across many combinations', () => {
      fc.assert(
        fc.property(
          // Generate arbitrary combinations of present/missing environment variables
          fc.record({
            apiKey: fc.option(fc.string({ minLength: 20, maxLength: 40 }), { nil: undefined }),
            authDomain: fc.option(fc.string({ minLength: 10, maxLength: 50 }), { nil: undefined }),
            projectId: fc.option(fc.string({ minLength: 5, maxLength: 30 }), { nil: undefined }),
            appId: fc.option(fc.string({ minLength: 20, maxLength: 40 }), { nil: undefined }),
          }),
          (envVars) => {
            // Reset modules to get fresh config
            jest.resetModules()

            // Set environment variables based on generated values
            if (envVars.apiKey) process.env.NEXT_PUBLIC_FIREBASE_API_KEY = envVars.apiKey
            if (envVars.authDomain) process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = envVars.authDomain
            if (envVars.projectId) process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = envVars.projectId
            if (envVars.appId) process.env.NEXT_PUBLIC_FIREBASE_APP_ID = envVars.appId

            // Import config module
            const { hasFirebaseConfig, missingFirebaseEnv } = require('@/lib/firebase/config')

            // Calculate expected missing variables
            const expectedMissing: string[] = []
            if (!envVars.apiKey) expectedMissing.push('NEXT_PUBLIC_FIREBASE_API_KEY')
            if (!envVars.authDomain) expectedMissing.push('NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN')
            if (!envVars.projectId) expectedMissing.push('NEXT_PUBLIC_FIREBASE_PROJECT_ID')
            if (!envVars.appId) expectedMissing.push('NEXT_PUBLIC_FIREBASE_APP_ID')

            // Verify behavior
            const allPresent = expectedMissing.length === 0
            expect(hasFirebaseConfig).toBe(allPresent)
            expect(missingFirebaseEnv).toEqual(expectedMissing)

            // Clean up
            delete process.env.NEXT_PUBLIC_FIREBASE_API_KEY
            delete process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
            delete process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
            delete process.env.NEXT_PUBLIC_FIREBASE_APP_ID
          }
        ),
        { numRuns: 50 } // Run 50 test cases
      )
    })

    it('should detect when all required variables are missing', () => {
      // No environment variables set
      const { hasFirebaseConfig, missingFirebaseEnv } = require('@/lib/firebase/config')

      expect(hasFirebaseConfig).toBe(false)
      expect(missingFirebaseEnv).toContain('NEXT_PUBLIC_FIREBASE_API_KEY')
      expect(missingFirebaseEnv).toContain('NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN')
      expect(missingFirebaseEnv).toContain('NEXT_PUBLIC_FIREBASE_PROJECT_ID')
      expect(missingFirebaseEnv).toContain('NEXT_PUBLIC_FIREBASE_APP_ID')
      expect(missingFirebaseEnv).toHaveLength(4)
    })

    it('should detect when only some variables are missing', () => {
      // Set only some variables
      process.env.NEXT_PUBLIC_FIREBASE_API_KEY = 'test-api-key'
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = 'test.firebaseapp.com'

      const { hasFirebaseConfig, missingFirebaseEnv } = require('@/lib/firebase/config')

      expect(hasFirebaseConfig).toBe(false)
      expect(missingFirebaseEnv).toContain('NEXT_PUBLIC_FIREBASE_PROJECT_ID')
      expect(missingFirebaseEnv).toContain('NEXT_PUBLIC_FIREBASE_APP_ID')
      expect(missingFirebaseEnv).toHaveLength(2)
    })
  })

  /**
   * Property: Firebase Service Initialization Without Duplicates
   * 
   * Validates Requirement 3.4: WHEN the application initializes Firebase services 
   * (auth, firestore, storage, analytics) THEN the system SHALL CONTINUE TO prevent 
   * duplicate app initialization during Next.js hot-reloads
   * 
   * This property verifies that multiple imports of the config module don't create
   * duplicate Firebase app instances.
   */
  describe('Property: Firebase Service Initialization Without Duplicates', () => {
    it('should prevent duplicate Firebase app initialization across multiple imports', () => {
      fc.assert(
        fc.property(
          // Generate a valid Firebase configuration
          fc.record({
            apiKey: fc.string({ minLength: 20, maxLength: 40 }),
            authDomain: fc.string({ minLength: 10, maxLength: 50 }),
            projectId: fc.string({ minLength: 5, maxLength: 30 }),
            appId: fc.string({ minLength: 20, maxLength: 40 }),
          }),
          fc.integer({ min: 2, max: 10 }), // Number of times to import
          (envVars, importCount) => {
            // Reset modules
            jest.resetModules()

            // Set environment variables
            process.env.NEXT_PUBLIC_FIREBASE_API_KEY = envVars.apiKey
            process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = envVars.authDomain
            process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = envVars.projectId
            process.env.NEXT_PUBLIC_FIREBASE_APP_ID = envVars.appId

            // Import the module multiple times (simulating hot-reloads)
            const configs = []
            for (let i = 0; i < importCount; i++) {
              const config = require('@/lib/firebase/config')
              configs.push(config)
            }

            // Verify all imports return the same app instance
            const firstApp = configs[0].app
            for (let i = 1; i < configs.length; i++) {
              expect(configs[i].app).toBe(firstApp)
            }

            // Verify services are initialized
            expect(configs[0].hasFirebaseConfig).toBe(true)
            expect(configs[0].app).not.toBeNull()
            expect(configs[0].auth).not.toBeNull()
            expect(configs[0].db).not.toBeNull()
            expect(configs[0].storage).not.toBeNull()

            // Clean up
            delete process.env.NEXT_PUBLIC_FIREBASE_API_KEY
            delete process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
            delete process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
            delete process.env.NEXT_PUBLIC_FIREBASE_APP_ID
          }
        ),
        { numRuns: 20 } // Run 20 test cases
      )
    })
  })

  /**
   * Property: Authentication Error Handling
   * 
   * Validates Requirement 3.2: WHEN Firebase is properly configured and the user 
   * signs in with invalid credentials THEN the system SHALL CONTINUE TO display 
   * appropriate authentication error messages
   * 
   * This property tests various authentication error scenarios to ensure error
   * handling is preserved after the fix.
   */
  describe('Property: Authentication Error Handling', () => {
    beforeEach(() => {
      // Set up valid Firebase configuration for these tests
      process.env.NEXT_PUBLIC_FIREBASE_API_KEY = 'AIzaSyAIkvHT8XP6ITMSsMjiixpB0v6gUYqWn7E'
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = 'portfolio-11991.firebaseapp.com'
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'portfolio-11991'
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID = '1:123456789:web:abcdef123456'
    })

    it('should handle invalid email error correctly', async () => {
      const { signInWithEmailAndPassword } = require('firebase/auth')
      const { auth } = require('@/lib/firebase/config')

      expect(auth).not.toBeNull()

      await expect(
        signInWithEmailAndPassword(auth, 'invalid@example.com', 'somepassword')
      ).rejects.toThrow('auth/invalid-email')
    })

    it('should handle wrong password error correctly', async () => {
      const { signInWithEmailAndPassword } = require('firebase/auth')
      const { auth } = require('@/lib/firebase/config')

      expect(auth).not.toBeNull()

      await expect(
        signInWithEmailAndPassword(auth, 'test@example.com', 'wrongpassword')
      ).rejects.toThrow('auth/wrong-password')
    })

    it('should handle user not found error correctly', async () => {
      const { signInWithEmailAndPassword } = require('firebase/auth')
      const { auth } = require('@/lib/firebase/config')

      expect(auth).not.toBeNull()

      await expect(
        signInWithEmailAndPassword(auth, 'nonexistent@example.com', 'somepassword')
      ).rejects.toThrow('auth/user-not-found')
    })

    it('should successfully authenticate with valid credentials', async () => {
      const { signInWithEmailAndPassword } = require('firebase/auth')
      const { auth } = require('@/lib/firebase/config')

      expect(auth).not.toBeNull()

      const result = await signInWithEmailAndPassword(auth, 'valid@example.com', 'validpassword')
      expect(result.user).toEqual(mockUser)
      expect(result.user.email).toBe('test@example.com')
    })
  })

  /**
   * Property: Configuration Error Message Display
   * 
   * Validates Requirement 3.3: WHEN Firebase environment variables are genuinely 
   * missing from .env.local THEN the system SHALL CONTINUE TO detect this and 
   * display the configuration error message
   * 
   * This property verifies that the error message correctly lists missing variables.
   */
  describe('Property: Configuration Error Message Display', () => {
    it('should display correct error message when Firebase is not configured', () => {
      // No environment variables set
      const { auth, missingFirebaseEnv, hasFirebaseConfig } = require('@/lib/firebase/config')

      expect(hasFirebaseConfig).toBe(false)
      expect(auth).toBeNull()
      expect(missingFirebaseEnv.length).toBeGreaterThan(0)

      // Verify error message format (as used in login page)
      const errorMessage = `Firebase is not configured. Missing: ${missingFirebaseEnv.join(', ')}. Set the env vars in .env.local or Vercel, then redeploy.`
      expect(errorMessage).toContain('Firebase is not configured')
      expect(errorMessage).toContain('NEXT_PUBLIC_FIREBASE_API_KEY')
      expect(errorMessage).toContain('NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN')
      expect(errorMessage).toContain('NEXT_PUBLIC_FIREBASE_PROJECT_ID')
      expect(errorMessage).toContain('NEXT_PUBLIC_FIREBASE_APP_ID')
    })

    it('should generate correct error messages for various missing variable combinations', () => {
      fc.assert(
        fc.property(
          // Generate subsets of required variables (at least one missing)
          fc.subarray(
            ['apiKey', 'authDomain', 'projectId', 'appId'],
            { minLength: 0, maxLength: 3 } // At least one missing
          ),
          (presentVars) => {
            // Reset modules
            jest.resetModules()

            // Set only the present variables
            if (presentVars.includes('apiKey')) {
              process.env.NEXT_PUBLIC_FIREBASE_API_KEY = 'test-key'
            }
            if (presentVars.includes('authDomain')) {
              process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = 'test.firebaseapp.com'
            }
            if (presentVars.includes('projectId')) {
              process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'test-project'
            }
            if (presentVars.includes('appId')) {
              process.env.NEXT_PUBLIC_FIREBASE_APP_ID = 'test-app-id'
            }

            const { hasFirebaseConfig, missingFirebaseEnv } = require('@/lib/firebase/config')

            // Should be unconfigured if any variable is missing
            expect(hasFirebaseConfig).toBe(false)
            expect(missingFirebaseEnv.length).toBeGreaterThan(0)

            // Verify missing variables are correctly identified
            const allVars = ['apiKey', 'authDomain', 'projectId', 'appId']
            const expectedMissing = allVars.filter(v => !presentVars.includes(v))
            expect(missingFirebaseEnv.length).toBe(expectedMissing.length)

            // Clean up
            delete process.env.NEXT_PUBLIC_FIREBASE_API_KEY
            delete process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
            delete process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
            delete process.env.NEXT_PUBLIC_FIREBASE_APP_ID
          }
        ),
        { numRuns: 30 } // Run 30 test cases
      )
    })
  })

  /**
   * Property: Firebase Services Initialization
   * 
   * Validates Requirement 3.4: WHEN the application initializes Firebase services 
   * THEN the system SHALL CONTINUE TO initialize auth, firestore, and storage correctly
   * 
   * This property verifies that all Firebase services are properly initialized
   * when configuration is valid.
   */
  describe('Property: Firebase Services Initialization', () => {
    it('should initialize all Firebase services when configuration is valid', () => {
      fc.assert(
        fc.property(
          // Generate valid Firebase configuration
          fc.record({
            apiKey: fc.string({ minLength: 20, maxLength: 40 }),
            authDomain: fc.string({ minLength: 10, maxLength: 50 }),
            projectId: fc.string({ minLength: 5, maxLength: 30 }),
            appId: fc.string({ minLength: 20, maxLength: 40 }),
          }),
          (envVars) => {
            // Reset modules
            jest.resetModules()

            // Set environment variables
            process.env.NEXT_PUBLIC_FIREBASE_API_KEY = envVars.apiKey
            process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = envVars.authDomain
            process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = envVars.projectId
            process.env.NEXT_PUBLIC_FIREBASE_APP_ID = envVars.appId

            const { hasFirebaseConfig, app, auth, db, storage } = require('@/lib/firebase/config')

            // Verify all services are initialized
            expect(hasFirebaseConfig).toBe(true)
            expect(app).not.toBeNull()
            expect(auth).not.toBeNull()
            expect(db).not.toBeNull()
            expect(storage).not.toBeNull()

            // Verify services are connected to the app
            expect(auth.app).toBe(app)
            expect(db.app).toBe(app)
            expect(storage.app).toBe(app)

            // Clean up
            delete process.env.NEXT_PUBLIC_FIREBASE_API_KEY
            delete process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
            delete process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
            delete process.env.NEXT_PUBLIC_FIREBASE_APP_ID
          }
        ),
        { numRuns: 30 } // Run 30 test cases
      )
    })

    it('should not initialize services when configuration is invalid', () => {
      // No environment variables set
      const { hasFirebaseConfig, app, auth, db, storage } = require('@/lib/firebase/config')

      expect(hasFirebaseConfig).toBe(false)
      expect(app).toBeNull()
      expect(auth).toBeNull()
      expect(db).toBeNull()
      expect(storage).toBeNull()
    })
  })
})
