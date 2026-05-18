/**
 * Middleware is a thin pass-through now (Firebase auth is client-side).
 * We test the logic directly without constructing a real NextRequest
 * (which requires the edge runtime and fails in jsdom).
 */

const mockNext = jest.fn(() => ({ type: 'next' }))
jest.mock('next/server', () => ({
  NextResponse: { next: mockNext },
}))

// Import after mocks are set up
import { middleware } from '@/middleware'

describe('Middleware', () => {
  beforeEach(() => {
    mockNext.mockClear()
  })

  it('should call NextResponse.next() for any request', () => {
    // Create a minimal request-like object — we only need it to pass through
    const fakeRequest = { nextUrl: { pathname: '/dashboard' } } as any
    const result = middleware(fakeRequest)
    expect(mockNext).toHaveBeenCalledTimes(1)
    expect(result).toEqual({ type: 'next' })
  })

  it('should call NextResponse.next() for public routes too', () => {
    const fakeRequest = { nextUrl: { pathname: '/' } } as any
    const result = middleware(fakeRequest)
    expect(mockNext).toHaveBeenCalledTimes(1)
  })
})
