import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../services/api'

export const useBookingsStore = defineStore('bookings', () => {
  const bookings = ref([])
  const tours = ref([])
  const loading = ref(false)
  const error = ref(null)

  const fetchTours = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/tours')
      tours.value = response.data
    } catch (err) {
      error.value = err.response?.data?.message || 'Failed to fetch tours'
    } finally {
      loading.value = false
    }
  }

  const fetchBookings = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/bookings')
      bookings.value = response.data
    } catch (err) {
      error.value = err.response?.data?.message || 'Failed to fetch bookings'
    } finally {
      loading.value = false
    }
  }

  const createBooking = async (bookingData) => {
    loading.value = true
    error.value = null
    try {
      const response = await api.post('/bookings', bookingData)
      bookings.value.push(response.data)
      return { success: true, data: response.data }
    } catch (err) {
      error.value = err.response?.data?.message || 'Failed to create booking'
      return { success: false, message: error.value }
    } finally {
      loading.value = false
    }
  }

  const cancelBooking = async (bookingId) => {
    loading.value = true
    error.value = null
    try {
      await api.delete(`/bookings/${bookingId}`)
      bookings.value = bookings.value.filter(b => b.id !== bookingId)
      return { success: true }
    } catch (err) {
      error.value = err.response?.data?.message || 'Failed to cancel booking'
      return { success: false, message: error.value }
    } finally {
      loading.value = false
    }
  }

  return {
    bookings,
    tours,
    loading,
    error,
    fetchTours,
    fetchBookings,
    createBooking,
    cancelBooking
  }
})

