<template>
  <div class="bookings-view">
    <h1>My Bookings</h1>
    <div v-if="loading" class="loading">Loading bookings...</div>
    <div v-else-if="error" class="alert alert-error">{{ error }}</div>
    <div v-else-if="bookings.length === 0" class="empty-state">
      <p>You don't have any bookings yet.</p>
      <router-link to="/tours" class="btn">Browse Tours</router-link>
    </div>
    <div v-else class="booking-list">
      <div v-for="booking in bookings" :key="booking.id" class="booking-item">
        <div class="booking-header">
          <div>
            <h3>{{ getTourName(booking.tour_id) }}</h3>
            <p class="booking-date">Booked on: {{ formatDate(booking.created_at) }}</p>
          </div>
          <span :class="['status-badge', `status-${booking.status}`]">
            {{ booking.status.charAt(0).toUpperCase() + booking.status.slice(1) }}
          </span>
        </div>
        <div class="booking-details">
          <p><strong>Name:</strong> {{ booking.name }}</p>
          <p><strong>Email:</strong> {{ booking.email }}</p>
          <p><strong>Phone:</strong> {{ booking.phone }}</p>
          <p><strong>Travel Date:</strong> {{ formatDate(booking.travel_date) }}</p>
          <p><strong>Guests:</strong> {{ booking.guests }}</p>
          <p v-if="booking.notes"><strong>Notes:</strong> {{ booking.notes }}</p>
        </div>
        <div class="booking-actions" v-if="booking.status !== 'cancelled'">
          <button 
            @click="handleCancel(booking.id)" 
            class="btn btn-secondary"
            :disabled="cancellingId === booking.id"
          >
            {{ cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useBookingsStore } from '../stores/bookings'

const bookingsStore = useBookingsStore()
const { bookings, loading, error, tours } = bookingsStore
const cancellingId = ref(null)

const getTourName = (tourId) => {
  const tour = tours.find(t => t.id === tourId)
  return tour ? tour.name : 'Unknown Tour'
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })
}

const handleCancel = async (bookingId) => {
  if (!confirm('Are you sure you want to cancel this booking?')) {
    return
  }
  
  cancellingId.value = bookingId
  const result = await bookingsStore.cancelBooking(bookingId)
  cancellingId.value = null
  
  if (result.success) {
    // Booking status updated in store
  } else {
    alert(result.message || 'Failed to cancel booking')
  }
}

onMounted(() => {
  bookingsStore.fetchBookings()
  if (bookingsStore.tours.length === 0) {
    bookingsStore.fetchTours()
  }
})
</script>

<style scoped>
.bookings-view h1 {
  color: white;
  margin-bottom: 2rem;
  text-align: center;
}

.loading {
  text-align: center;
  color: white;
  font-size: 1.25rem;
  padding: 2rem;
}

.empty-state {
  background: white;
  padding: 3rem;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.empty-state p {
  margin-bottom: 1.5rem;
  color: #666;
  font-size: 1.125rem;
}

.booking-date {
  color: #666;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.booking-details {
  margin-top: 1rem;
}

.booking-details p {
  margin: 0.5rem 0;
  color: #555;
}

.booking-actions {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e0e0e0;
}
</style>

