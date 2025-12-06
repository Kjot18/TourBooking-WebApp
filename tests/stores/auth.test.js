import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '../../src/stores/auth'
import api from '../../src/services/api'

// Mock the API service
vi.mock('../../src/services/api', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn()
  }
}))

describe('Auth Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.clearAllMocks()
  })

  describe('Initial State', () => {
    it('should initialize with no user and no token', () => {
      const store = useAuthStore()
      expect(store.user).toBeNull()
      expect(store.token).toBeNull()
      expect(store.isAuthenticated).toBe(false)
    })

    it('should load token from localStorage if present', () => {
      localStorage.setItem('token', 'test-token')
      const store = useAuthStore()
      expect(store.token).toBe('test-token')
    })
  })

  describe('Login', () => {
    it('should login successfully with valid credentials', async () => {
      const mockResponse = {
        data: {
          token: 'mock-token-123',
          user: { id: 1, email: 'user@example.com', name: 'John Doe' }
        }
      }
      api.post.mockResolvedValue(mockResponse)

      const store = useAuthStore()
      const result = await store.login('user@example.com', 'password')

      expect(result.success).toBe(true)
      expect(store.token).toBe('mock-token-123')
      expect(store.user).toEqual(mockResponse.data.user)
      expect(store.isAuthenticated).toBe(true)
      expect(localStorage.getItem('token')).toBe('mock-token-123')
      expect(api.post).toHaveBeenCalledWith('/login', {
        email: 'user@example.com',
        password: 'password'
      })
    })

    it('should fail login with invalid credentials', async () => {
      const mockError = {
        response: {
          data: { message: 'Invalid credentials' }
        }
      }
      api.post.mockRejectedValue(mockError)

      const store = useAuthStore()
      const result = await store.login('wrong@example.com', 'wrongpass')

      expect(result.success).toBe(false)
      expect(result.message).toBe('Invalid credentials')
      expect(store.token).toBeNull()
      expect(store.user).toBeNull()
      expect(store.isAuthenticated).toBe(false)
    })

    it('should handle network errors during login', async () => {
      api.post.mockRejectedValue(new Error('Network error'))

      const store = useAuthStore()
      const result = await store.login('user@example.com', 'password')

      expect(result.success).toBe(false)
      expect(result.message).toBe('Login failed')
    })
  })

  describe('Logout', () => {
    it('should clear user and token on logout', () => {
      const store = useAuthStore()
      store.user = { id: 1, email: 'user@example.com' }
      store.token = 'test-token'
      localStorage.setItem('token', 'test-token')

      store.logout()

      expect(store.user).toBeNull()
      expect(store.token).toBeNull()
      expect(store.isAuthenticated).toBe(false)
      expect(localStorage.getItem('token')).toBeNull()
    })
  })

  describe('Check Auth', () => {
    it('should verify authentication with valid token', async () => {
      const mockUser = { id: 1, email: 'user@example.com', name: 'John Doe' }
      api.get.mockResolvedValue({ data: mockUser })

      const store = useAuthStore()
      store.token = 'valid-token'
      localStorage.setItem('token', 'valid-token')

      const result = await store.checkAuth()

      expect(result).toBe(true)
      expect(store.user).toEqual(mockUser)
      expect(api.get).toHaveBeenCalledWith('/user')
    })

    it('should logout on failed auth check', async () => {
      api.get.mockRejectedValue({ response: { status: 401 } })

      const store = useAuthStore()
      store.token = 'invalid-token'
      localStorage.setItem('token', 'invalid-token')

      const result = await store.checkAuth()

      expect(result).toBe(false)
      expect(store.token).toBeNull()
      expect(store.user).toBeNull()
      expect(localStorage.getItem('token')).toBeNull()
    })

    it('should return false if no token exists', async () => {
      const store = useAuthStore()
      const result = await store.checkAuth()

      expect(result).toBe(false)
      expect(api.get).not.toHaveBeenCalled()
    })
  })
})

