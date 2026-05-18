// Mock the Firebase modules so tests don't need real credentials
const mockApp = { name: '[DEFAULT]', options: {}, automaticDataCollectionEnabled: false }

process.env.NEXT_PUBLIC_FIREBASE_API_KEY = 'test-api-key'
process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = 'test-auth-domain'
process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'test-project-id'
process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET = 'test-storage-bucket'
process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID = 'test-sender-id'
process.env.NEXT_PUBLIC_FIREBASE_APP_ID = 'test-app-id'

jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(() => mockApp),
  getApps: jest.fn(() => []),
  getApp: jest.fn(() => mockApp),
}))

jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(() => ({ currentUser: null, app: mockApp })),
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  onAuthStateChanged: jest.fn((auth, cb) => {
    cb(null) // simulate no user
    return jest.fn() // unsubscribe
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

import { app, auth, db, storage } from '@/lib/firebase/config'

describe('Firebase Configuration', () => {
  it('should initialize the Firebase app', () => {
    expect(app).toBeDefined()
    expect(app.name).toBe('[DEFAULT]')
  })

  it('should export an auth instance', () => {
    expect(auth).toBeDefined()
  })

  it('should export a Firestore instance', () => {
    expect(db).toBeDefined()
  })

  it('should export a Storage instance', () => {
    expect(storage).toBeDefined()
  })
})
