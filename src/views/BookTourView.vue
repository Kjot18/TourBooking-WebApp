<template>
  <div class="book-tour-view">
    <div class="card">
      <h2>Book a Tour</h2>
      <div v-if="successMessage" class="alert alert-success">
        {{ successMessage }}
      </div>
      <div v-if="errorMessage" class="alert alert-error">
        {{ errorMessage }}
      </div>
      <form @submit.prevent="handleSubmit" v-if="!successMessage">
        <div class="form-group">
          <label for="tour">Select Tour</label>
          <select id="tour" v-model="formData.tour_id" required>
            <option value="">Choose a tour...</option>
            <option v-for="tour in tours" :key="tour.id" :value="tour.id">
              {{ tour.name }} - ${{ tour.price }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label for="name">Full Name</label>
          <input
            id="name"
            type="text"
            v-model="formData.name"
            required
            placeholder="Enter your full name"
          />
        </div>
        <div class="form-group">
          <label for="email">Email</label>
          <input
            id="email"
            type="email"
            v-model="formData.email"
            required
            placeholder="Enter your email"
          />
        </div>
        <div class="form-group">
          <label for="phone">Phone Number</label>
          <input
            id="phone"
            type="tel"
            v-model="formData.phone"
            required
            placeholder="Enter your phone number"
          />
        </div>
        <div class="form-group">
          <label for="date">Travel Date</label>
          <input
            id="date"
            type="date"
            v-model="formData.travel_date"
            required
            :min="minDate"
          />
        </div>
        <div class="form-group">
          <label for="guests">Number of Guests</label>
          <input
            id="guests"
            type="number"
            v-model="formData.guests"
            required
            min="1"
            max="10"
          />
        </div>
        <div class="form-group">
          <label for="notes">Special Requests (Optional)</label>
          <textarea
            id="notes"
            v-model="formData.notes"
            rows="4"
            placeholder="Any special requests or notes..."
          ></textarea>
        </div>
        <button type="submit" class="btn" :disabled="loading">
          {{ loading ? 'Booking...' : 'Confirm Booking' }}
        </button>
        <router-link to="/tours" class="btn btn-secondary" style="margin-left: 1rem;">
          Cancel
        </router-link>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useBookingsStore } from '../stores/bookings'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const route = useRoute()
const bookingsStore = useBookingsStore()
const authStore = useAuthStore()

const formData = ref({
  tour_id: route.params.tourId || '',
  name: authStore.user?.name || '',
  email: authStore.user?.email || '',
  phone: '',
  travel_date: '',
  guests: 1,
  notes: ''
})

const loading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const tours = computed(() => bookingsStore.tours)

const minDate = computed(() => {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return tomorrow.toISOString().split('T')[0]
})

onMounted(async () => {
  if (bookingsStore.tours.length === 0) {
    await bookingsStore.fetchTours()
  }
  
  if (route.params.tourId) {
    formData.value.tour_id = route.params.tourId
  }
})

const handleSubmit = async () => {
  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''
  
  const result = await bookingsStore.createBooking(formData.value)
  
  if (result.success) {
    successMessage.value = 'Booking confirmed! Redirecting to your bookings...'
    setTimeout(() => {
      router.push('/bookings')
    }, 2000)
  } else {
    errorMessage.value = result.message
  }
  
  loading.value = false
}
</script>

<style scoped>
.book-tour-view {
  max-width: 600px;
  margin: 0 auto;
}
</style>

