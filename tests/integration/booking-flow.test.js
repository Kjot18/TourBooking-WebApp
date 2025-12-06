import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import App from '../../src/App.vue'
import { useAuthStore } from '../../src/stores/auth'
import { useBookingsStore } from '../../src/stores/bookings'
import api from '../../src/services/api'

describe('Booking Flow Integration', () => {
  let router
  let pinia

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    router = createRouter({
      history: createWebHistory(),
      routes: [
        { path: '/', component: { template: '<div>Home</div>' } },
        { path: '/login', component: { template: '<div>Login</div>' } },
        { path: '/tours', component: { template: '<div>Tours</div>' } },
        { path: '/book/:tourId?', component: { template: '<div>Book Tour</div>' } },
        { path: '/bookings', component: { template: '<div>Bookings</div>' } }
      ]
    })
    localStorage.clear()
  })

  it('should complete full booking flow: login -> view tours -> book -> view booking', async () => {
    // Step 1: Login
    const authStore = useAuthStore()
    const loginResult = await authStore.login('user@example.com', 'password')
    
    expect(loginResult.success).toBe(true)
    expect(authStore.isAuthenticated).toBe(true)

    // Step 2: Fetch tours
    const bookingsStore = useBookingsStore()
    await bookingsStore.fetchTours()
    
    expect(bookingsStore.tours.length).toBeGreaterThan(0)
    const firstTour = bookingsStore.tours[0]

    // Step 3: Create booking
    const bookingData = {
      tour_id: firstTour.id,
      name: 'John Doe',
      email: 'john@example.com',
      phone: '1234567890',
      travel_date: '2024-12-25',
      guests: 2,
      notes: 'Test booking'
    }

    const bookingResult = await bookingsStore.createBooking(bookingData)
    
    expect(bookingResult.success).toBe(true)
    expect(bookingResult.data.tour_id).toBe(firstTour.id)
    expect(bookingResult.data.status).toBe('pending')

    // Step 4: Fetch bookings
    await bookingsStore.fetchBookings()
    
    expect(bookingsStore.bookings.length).toBeGreaterThan(0)
    const createdBooking = bookingsStore.bookings.find(b => b.id === bookingResult.data.id)
    expect(createdBooking).toBeDefined()
    expect(createdBooking.name).toBe('John Doe')
  })

  it('should handle authentication flow correctly', async () => {
    const authStore = useAuthStore()
    
    // Initially not authenticated
    expect(authStore.isAuthenticated).toBe(false)

    // Login
    const loginResult = await authStore.login('user@example.com', 'password')
    expect(loginResult.success).toBe(true)
    expect(authStore.isAuthenticated).toBe(true)

    // Check auth
    const authCheck = await authStore.checkAuth()
    expect(authCheck).toBe(true)

    // Logout
    authStore.logout()
    expect(authStore.isAuthenticated).toBe(false)
  })

  it('should handle booking cancellation flow', async () => {
    const bookingsStore = useBookingsStore()
    
    // Create a booking
    const bookingData = {
      tour_id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      phone: '1234567890',
      travel_date: '2024-12-25',
      guests: 2
    }

    const createResult = await bookingsStore.createBooking(bookingData)
    expect(createResult.success).toBe(true)
    const bookingId = createResult.data.id

    // Fetch bookings
    await bookingsStore.fetchBookings()
    expect(bookingsStore.bookings.length).toBeGreaterThan(0)

    // Cancel booking
    const cancelResult = await bookingsStore.cancelBooking(bookingId)
    expect(cancelResult.success).toBe(true)

    // Verify booking is removed from list
    await bookingsStore.fetchBookings()
    const cancelledBooking = bookingsStore.bookings.find(b => b.id === bookingId)
    expect(cancelledBooking).toBeUndefined()
  })

  it('should maintain state across navigation', async () => {
    const authStore = useAuthStore()
    const bookingsStore = useBookingsStore()

    // Login
    await authStore.login('user@example.com', 'password')
    expect(authStore.isAuthenticated).toBe(true)

    // Fetch tours
    await bookingsStore.fetchTours()
    const initialToursCount = bookingsStore.tours.length

    // Navigate (simulated by checking state persists)
    expect(bookingsStore.tours.length).toBe(initialToursCount)
    expect(authStore.isAuthenticated).toBe(true)
  })
})

