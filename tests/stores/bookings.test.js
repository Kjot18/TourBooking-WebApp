import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useBookingsStore } from '../../src/stores/bookings'
import api from '../../src/services/api'

// Mock the API service
vi.mock('../../src/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn()
  }
}))

describe('Bookings Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('Initial State', () => {
    it('should initialize with empty arrays and no loading state', () => {
      const store = useBookingsStore()
      expect(store.bookings).toEqual([])
      expect(store.tours).toEqual([])
      expect(store.loading).toBe(false)
      expect(store.error).toBeNull()
    })
  })

  describe('Fetch Tours', () => {
    it('should fetch tours successfully', async () => {
      const mockTours = [
        { id: 1, name: 'Tour 1', price: 599 },
        { id: 2, name: 'Tour 2', price: 799 }
      ]
      api.get.mockResolvedValue({ data: mockTours })

      const store = useBookingsStore()
      await store.fetchTours()

      expect(store.tours).toEqual(mockTours)
      expect(store.loading).toBe(false)
      expect(store.error).toBeNull()
      expect(api.get).toHaveBeenCalledWith('/tours')
    })

    it('should handle errors when fetching tours', async () => {
      const mockError = {
        response: {
          data: { message: 'Failed to fetch tours' }
        }
      }
      api.get.mockRejectedValue(mockError)

      const store = useBookingsStore()
      await store.fetchTours()

      expect(store.tours).toEqual([])
      expect(store.loading).toBe(false)
      expect(store.error).toBe('Failed to fetch tours')
    })

    it('should set loading state during fetch', async () => {
      let resolvePromise
      const promise = new Promise(resolve => {
        resolvePromise = resolve
      })
      api.get.mockReturnValue(promise)

      const store = useBookingsStore()
      const fetchPromise = store.fetchTours()

      expect(store.loading).toBe(true)
      resolvePromise({ data: [] })
      await fetchPromise
      expect(store.loading).toBe(false)
    })
  })

  describe('Fetch Bookings', () => {
    it('should fetch bookings successfully', async () => {
      const mockBookings = [
        { id: 1, tour_id: 1, status: 'pending' },
        { id: 2, tour_id: 2, status: 'confirmed' }
      ]
      api.get.mockResolvedValue({ data: mockBookings })

      const store = useBookingsStore()
      await store.fetchBookings()

      expect(store.bookings).toEqual(mockBookings)
      expect(store.loading).toBe(false)
      expect(store.error).toBeNull()
      expect(api.get).toHaveBeenCalledWith('/bookings')
    })

    it('should handle errors when fetching bookings', async () => {
      const mockError = {
        response: {
          data: { message: 'Failed to fetch bookings' }
        }
      }
      api.get.mockRejectedValue(mockError)

      const store = useBookingsStore()
      await store.fetchBookings()

      expect(store.bookings).toEqual([])
      expect(store.loading).toBe(false)
      expect(store.error).toBe('Failed to fetch bookings')
    })
  })

  describe('Create Booking', () => {
    it('should create booking successfully', async () => {
      const bookingData = {
        tour_id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        travel_date: '2024-12-25',
        guests: 2
      }
      const mockBooking = {
        id: 1,
        ...bookingData,
        status: 'pending',
        created_at: '2024-01-01T00:00:00Z'
      }
      api.post.mockResolvedValue({ data: mockBooking })

      const store = useBookingsStore()
      const result = await store.createBooking(bookingData)

      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockBooking)
      expect(store.bookings).toContain(mockBooking)
      expect(store.loading).toBe(false)
      expect(store.error).toBeNull()
      expect(api.post).toHaveBeenCalledWith('/bookings', bookingData)
    })

    it('should handle errors when creating booking', async () => {
      const bookingData = { tour_id: 1 }
      const mockError = {
        response: {
          data: { message: 'Booking failed' }
        }
      }
      api.post.mockRejectedValue(mockError)

      const store = useBookingsStore()
      const result = await store.createBooking(bookingData)

      expect(result.success).toBe(false)
      expect(result.message).toBe('Booking failed')
      expect(store.bookings).toEqual([])
      expect(store.loading).toBe(false)
      expect(store.error).toBe('Booking failed')
    })
  })

  describe('Cancel Booking', () => {
    it('should cancel booking successfully', async () => {
      const booking = { id: 1, tour_id: 1, status: 'pending' }
      const store = useBookingsStore()
      store.bookings = [booking]

      api.delete.mockResolvedValue({ data: { success: true } })

      const result = await store.cancelBooking(1)

      expect(result.success).toBe(true)
      expect(store.bookings).not.toContain(booking)
      expect(store.loading).toBe(false)
      expect(store.error).toBeNull()
      expect(api.delete).toHaveBeenCalledWith('/bookings/1')
    })

    it('should handle errors when canceling booking', async () => {
      const booking = { id: 1, tour_id: 1, status: 'pending' }
      const store = useBookingsStore()
      store.bookings = [booking]

      const mockError = {
        response: {
          data: { message: 'Cancel failed' }
        }
      }
      api.delete.mockRejectedValue(mockError)

      const result = await store.cancelBooking(1)

      expect(result.success).toBe(false)
      expect(result.message).toBe('Cancel failed')
      expect(store.bookings).toContain(booking)
      expect(store.loading).toBe(false)
      expect(store.error).toBe('Cancel failed')
    })
  })
})

