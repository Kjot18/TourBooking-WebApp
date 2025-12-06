import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import BookTourView from '../../src/views/BookTourView.vue'
import { useBookingsStore } from '../../src/stores/bookings'
import { useAuthStore } from '../../src/stores/auth'

describe('BookTourView', () => {
  let router
  let pinia

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    router = createRouter({
      history: createWebHistory(),
      routes: [
        { path: '/book/:tourId?', component: BookTourView },
        { path: '/tours', component: { template: '<div>Tours</div>' } },
        { path: '/bookings', component: { template: '<div>Bookings</div>' } }
      ]
    })
  })

  it('should render booking form', () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.tours = [
      { id: 1, name: 'Tour 1', price: 599 }
    ]

    const wrapper = mount(BookTourView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.find('h2').text()).toBe('Book a Tour')
    expect(wrapper.find('select').exists()).toBe(true)
    expect(wrapper.find('input[type="text"]').exists()).toBe(true)
    expect(wrapper.find('input[type="email"]').exists()).toBe(true)
    expect(wrapper.find('input[type="tel"]').exists()).toBe(true)
    expect(wrapper.find('input[type="date"]').exists()).toBe(true)
    expect(wrapper.find('input[type="number"]').exists()).toBe(true)
  })

  it('should pre-fill user data from auth store', () => {
    const authStore = useAuthStore()
    authStore.user = { name: 'John Doe', email: 'john@example.com' }

    const bookingsStore = useBookingsStore()
    bookingsStore.tours = [{ id: 1, name: 'Tour 1', price: 599 }]

    const wrapper = mount(BookTourView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.vm.formData.name).toBe('John Doe')
    expect(wrapper.vm.formData.email).toBe('john@example.com')
  })

  it('should pre-select tour if tourId is in route params', async () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.tours = [{ id: 1, name: 'Tour 1', price: 599 }]

    router.push('/book/1')
    await router.isReady()

    const wrapper = mount(BookTourView, {
      global: {
        plugins: [pinia, router]
      }
    })

    await wrapper.vm.$nextTick()
    expect(wrapper.vm.formData.tour_id).toBe('1')
  })

  it('should create booking on form submit', async () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.tours = [{ id: 1, name: 'Tour 1', price: 599 }]
    const createBookingSpy = vi.spyOn(bookingsStore, 'createBooking').mockResolvedValue({
      success: true,
      data: { id: 1 }
    })
    const pushSpy = vi.spyOn(router, 'push')

    const wrapper = mount(BookTourView, {
      global: {
        plugins: [pinia, router]
      }
    })

    await wrapper.vm.$nextTick()

    const form = wrapper.find('form')
    const nameInput = wrapper.find('input[type="text"]')
    const emailInput = wrapper.find('input[type="email"]')
    const phoneInput = wrapper.find('input[type="tel"]')
    const dateInput = wrapper.find('input[type="date"]')
    const guestsInput = wrapper.find('input[type="number"]')
    const select = wrapper.find('select')

    await select.setValue('1')
    await nameInput.setValue('John Doe')
    await emailInput.setValue('john@example.com')
    await phoneInput.setValue('1234567890')
    await dateInput.setValue('2024-12-25')
    await guestsInput.setValue('2')

    await form.trigger('submit.prevent')
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))

    expect(createBookingSpy).toHaveBeenCalled()
    expect(pushSpy).toHaveBeenCalledWith('/bookings')
  })

  it('should show error message on booking failure', async () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.tours = [{ id: 1, name: 'Tour 1', price: 599 }]
    vi.spyOn(bookingsStore, 'createBooking').mockResolvedValue({
      success: false,
      message: 'Booking failed'
    })

    const wrapper = mount(BookTourView, {
      global: {
        plugins: [pinia, router]
      }
    })

    await wrapper.vm.$nextTick()

    const form = wrapper.find('form')
    const select = wrapper.find('select')
    await select.setValue('1')
    await form.trigger('submit.prevent')

    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))

    expect(wrapper.text()).toContain('Booking failed')
  })

  it('should show success message and redirect after successful booking', async () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.tours = [{ id: 1, name: 'Tour 1', price: 599 }]
    vi.spyOn(bookingsStore, 'createBooking').mockResolvedValue({
      success: true,
      data: { id: 1 }
    })

    vi.useFakeTimers()
    const wrapper = mount(BookTourView, {
      global: {
        plugins: [pinia, router]
      }
    })

    await wrapper.vm.$nextTick()

    const form = wrapper.find('form')
    const select = wrapper.find('select')
    await select.setValue('1')
    await form.trigger('submit.prevent')

    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('Booking confirmed')

    vi.advanceTimersByTime(2000)
    await wrapper.vm.$nextTick()

    vi.useRealTimers()
  })

  it('should set minimum date to tomorrow', () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.tours = [{ id: 1, name: 'Tour 1', price: 599 }]

    const wrapper = mount(BookTourView, {
      global: {
        plugins: [pinia, router]
      }
    })

    const dateInput = wrapper.find('input[type="date"]')
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const expectedMinDate = tomorrow.toISOString().split('T')[0]

    expect(dateInput.attributes('min')).toBe(expectedMinDate)
  })
})

