import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import BookingsView from '../../src/views/BookingsView.vue'
import { useBookingsStore } from '../../src/stores/bookings'

describe('BookingsView', () => {
  let router
  let pinia

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    router = createRouter({
      history: createWebHistory(),
      routes: [
        { path: '/bookings', component: BookingsView },
        { path: '/tours', component: { template: '<div>Tours</div>' } }
      ]
    })
    vi.clearAllMocks()
  })

  it('should render bookings list', () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.bookings = [
      {
        id: 1,
        tour_id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        phone: '1234567890',
        travel_date: '2024-12-25',
        guests: 2,
        status: 'pending',
        created_at: '2024-01-01T00:00:00Z'
      }
    ]
    bookingsStore.tours = [
      { id: 1, name: 'Tour 1' }
    ]
    bookingsStore.loading = false

    const wrapper = mount(BookingsView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.find('h1').text()).toBe('My Bookings')
    expect(wrapper.findAll('.booking-item')).toHaveLength(1)
  })

  it('should show empty state when no bookings', () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.bookings = []
    bookingsStore.loading = false

    const wrapper = mount(BookingsView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.text()).toContain("You don't have any bookings yet")
    expect(wrapper.find('.btn').text()).toBe('Browse Tours')
  })

  it('should show loading state', () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.loading = true

    const wrapper = mount(BookingsView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.text()).toContain('Loading bookings...')
  })

  it('should show error message', () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.error = 'Failed to load bookings'
    bookingsStore.loading = false

    const wrapper = mount(BookingsView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.text()).toContain('Failed to load bookings')
  })

  it('should fetch bookings and tours on mount', () => {
    const bookingsStore = useBookingsStore()
    const fetchBookingsSpy = vi.spyOn(bookingsStore, 'fetchBookings')
    const fetchToursSpy = vi.spyOn(bookingsStore, 'fetchTours')

    mount(BookingsView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(fetchBookingsSpy).toHaveBeenCalled()
    expect(fetchToursSpy).toHaveBeenCalled()
  })

  it('should display booking details correctly', () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.bookings = [
      {
        id: 1,
        tour_id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        phone: '1234567890',
        travel_date: '2024-12-25',
        guests: 2,
        status: 'pending',
        created_at: '2024-01-01T00:00:00Z',
        notes: 'Special request'
      }
    ]
    bookingsStore.tours = [
      { id: 1, name: 'Tour 1' }
    ]
    bookingsStore.loading = false

    const wrapper = mount(BookingsView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.text()).toContain('Tour 1')
    expect(wrapper.text()).toContain('John Doe')
    expect(wrapper.text()).toContain('john@example.com')
    expect(wrapper.text()).toContain('1234567890')
    expect(wrapper.text()).toContain('Special request')
  })

  it('should display status badge with correct class', () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.bookings = [
      {
        id: 1,
        tour_id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        travel_date: '2024-12-25',
        guests: 2,
        status: 'pending',
        created_at: '2024-01-01T00:00:00Z'
      }
    ]
    bookingsStore.tours = [{ id: 1, name: 'Tour 1' }]
    bookingsStore.loading = false

    const wrapper = mount(BookingsView, {
      global: {
        plugins: [pinia, router]
      }
    })

    const statusBadge = wrapper.find('.status-badge')
    expect(statusBadge.exists()).toBe(true)
    expect(statusBadge.classes()).toContain('status-pending')
    expect(statusBadge.text()).toBe('Pending')
  })

  it('should cancel booking when cancel button is clicked', async () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.bookings = [
      {
        id: 1,
        tour_id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        travel_date: '2024-12-25',
        guests: 2,
        status: 'pending',
        created_at: '2024-01-01T00:00:00Z'
      }
    ]
    bookingsStore.tours = [{ id: 1, name: 'Tour 1' }]
    bookingsStore.loading = false

    const cancelBookingSpy = vi.spyOn(bookingsStore, 'cancelBooking').mockResolvedValue({
      success: true
    })

    // Mock window.confirm
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true)

    const wrapper = mount(BookingsView, {
      global: {
        plugins: [pinia, router]
      }
    })

    const cancelButton = wrapper.find('.btn-secondary')
    await cancelButton.trigger('click')

    await wrapper.vm.$nextTick()

    expect(confirmSpy).toHaveBeenCalled()
    expect(cancelBookingSpy).toHaveBeenCalledWith(1)

    confirmSpy.mockRestore()
  })

  it('should not cancel booking if user cancels confirmation', async () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.bookings = [
      {
        id: 1,
        tour_id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        travel_date: '2024-12-25',
        guests: 2,
        status: 'pending',
        created_at: '2024-01-01T00:00:00Z'
      }
    ]
    bookingsStore.tours = [{ id: 1, name: 'Tour 1' }]
    bookingsStore.loading = false

    const cancelBookingSpy = vi.spyOn(bookingsStore, 'cancelBooking')

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false)

    const wrapper = mount(BookingsView, {
      global: {
        plugins: [pinia, router]
      }
    })

    const cancelButton = wrapper.find('.btn-secondary')
    await cancelButton.trigger('click')

    await wrapper.vm.$nextTick()

    expect(confirmSpy).toHaveBeenCalled()
    expect(cancelBookingSpy).not.toHaveBeenCalled()

    confirmSpy.mockRestore()
  })

  it('should not show cancel button for cancelled bookings', () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.bookings = [
      {
        id: 1,
        tour_id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        travel_date: '2024-12-25',
        guests: 2,
        status: 'cancelled',
        created_at: '2024-01-01T00:00:00Z'
      }
    ]
    bookingsStore.tours = [{ id: 1, name: 'Tour 1' }]
    bookingsStore.loading = false

    const wrapper = mount(BookingsView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.find('.booking-actions').exists()).toBe(false)
  })
})

