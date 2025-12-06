import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import ToursView from '../../src/views/ToursView.vue'
import { useBookingsStore } from '../../src/stores/bookings'

describe('ToursView', () => {
  let router
  let pinia

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    router = createRouter({
      history: createWebHistory(),
      routes: [
        { path: '/tours', component: ToursView },
        { path: '/book/:tourId', component: { template: '<div>Book</div>' } }
      ]
    })
  })

  it('should render tours list', async () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.tours = [
      { id: 1, name: 'Tour 1', description: 'Description 1', price: 599, location: 'Location 1', duration: '7 days' },
      { id: 2, name: 'Tour 2', description: 'Description 2', price: 799, location: 'Location 2', duration: '5 days' }
    ]
    bookingsStore.loading = false

    const wrapper = mount(ToursView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.find('h1').text()).toBe('Available Tours')
    expect(wrapper.findAll('.tour-card')).toHaveLength(2)
  })

  it('should show loading state', () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.loading = true

    const wrapper = mount(ToursView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.text()).toContain('Loading tours...')
  })

  it('should show error message', () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.error = 'Failed to load tours'
    bookingsStore.loading = false

    const wrapper = mount(ToursView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.text()).toContain('Failed to load tours')
  })

  it('should fetch tours on mount', async () => {
    const bookingsStore = useBookingsStore()
    const fetchToursSpy = vi.spyOn(bookingsStore, 'fetchTours')

    mount(ToursView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(fetchToursSpy).toHaveBeenCalled()
  })

  it('should display tour details correctly', async () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.tours = [
      {
        id: 1,
        name: 'Tropical Paradise',
        description: 'Beautiful beaches',
        price: 599,
        location: 'Maldives',
        duration: '7 days'
      }
    ]
    bookingsStore.loading = false

    const wrapper = mount(ToursView, {
      global: {
        plugins: [pinia, router]
      }
    })

    expect(wrapper.text()).toContain('Tropical Paradise')
    expect(wrapper.text()).toContain('Beautiful beaches')
    expect(wrapper.text()).toContain('$599')
    expect(wrapper.text()).toContain('Maldives')
    expect(wrapper.text()).toContain('7 days')
  })

  it('should have book now button for each tour', async () => {
    const bookingsStore = useBookingsStore()
    bookingsStore.tours = [
      { id: 1, name: 'Tour 1', description: 'Desc', price: 599, location: 'Loc', duration: '7 days' }
    ]
    bookingsStore.loading = false

    const wrapper = mount(ToursView, {
      global: {
        plugins: [pinia, router]
      }
    })

    const bookButton = wrapper.find('.btn')
    expect(bookButton.exists()).toBe(true)
    expect(bookButton.text()).toBe('Book Now')
  })
})

