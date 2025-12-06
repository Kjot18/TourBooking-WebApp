import { describe, it, expect, beforeEach, vi } from 'vitest'
import api from '../../src/services/api'

describe('API Service', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  describe('Mock Login', () => {
    it('should login with valid credentials', async () => {
      const result = await api.post('/login', {
        email: 'user@example.com',
        password: 'password'
      })

      expect(result.data.token).toBeDefined()
      expect(result.data.user).toEqual({
        id: 1,
        email: 'user@example.com',
        name: 'John Doe'
      })
    })

    it('should reject invalid credentials', async () => {
      await expect(
        api.post('/login', {
          email: 'wrong@example.com',
          password: 'wrongpass'
        })
      ).rejects.toMatchObject({
        response: {
          data: { message: 'Invalid credentials' }
        }
      })
    })
  })

  describe('Mock Get User', () => {
    it('should get user with valid token', async () => {
      localStorage.setItem('token', 'mock-token')
      const result = await api.get('/user')

      expect(result.data).toEqual({
        id: 1,
        email: 'user@example.com',
        name: 'John Doe'
      })
    })

    it('should reject without token', async () => {
      localStorage.removeItem('token')
      await expect(api.get('/user')).rejects.toMatchObject({
        response: { status: 401 }
      })
    })
  })

  describe('Mock Get Tours', () => {
    it('should fetch tours', async () => {
      const result = await api.get('/tours')

      expect(result.data).toBeInstanceOf(Array)
      expect(result.data.length).toBeGreaterThan(0)
      expect(result.data[0]).toHaveProperty('id')
      expect(result.data[0]).toHaveProperty('name')
      expect(result.data[0]).toHaveProperty('price')
    })
  })

  describe('Mock Get Bookings', () => {
    it('should fetch bookings', async () => {
      const result = await api.get('/bookings')

      expect(result.data).toBeInstanceOf(Array)
    })
  })

  describe('Mock Create Booking', () => {
    it('should create a booking', async () => {
      const bookingData = {
        tour_id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        phone: '1234567890',
        travel_date: '2024-12-25',
        guests: 2,
        notes: 'Test booking'
      }

      const result = await api.post('/bookings', bookingData)

      expect(result.data.id).toBeDefined()
      expect(result.data.tour_id).toBe(bookingData.tour_id)
      expect(result.data.status).toBe('pending')
      expect(result.data.created_at).toBeDefined()
    })
  })

  describe('Mock Cancel Booking', () => {
    it('should cancel a booking', async () => {
      // First create a booking
      const bookingData = {
        tour_id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        travel_date: '2024-12-25',
        guests: 2
      }
      const createResult = await api.post('/bookings', bookingData)
      const bookingId = createResult.data.id

      // Then cancel it
      const result = await api.delete(`/bookings/${bookingId}`)

      expect(result.data.success).toBe(true)

      // Verify booking status is cancelled
      const bookings = await api.get('/bookings')
      const cancelledBooking = bookings.data.find(b => b.id === bookingId)
      expect(cancelledBooking.status).toBe('cancelled')
    })

    it('should handle canceling non-existent booking', async () => {
      await expect(api.delete('/bookings/99999')).rejects.toMatchObject({
        response: {
          data: { message: 'Booking not found' }
        }
      })
    })
  })
})

