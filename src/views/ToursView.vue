<template>
  <div class="tours-view">
    <h1>Available Tours</h1>
    <div v-if="loading" class="loading">Loading tours...</div>
    <div v-else-if="error" class="alert alert-error">{{ error }}</div>
    <div v-else class="tour-grid">
      <div v-for="tour in tours" :key="tour.id" class="tour-card">
        <div class="tour-card-image">🌴</div>
        <div class="tour-card-content">
          <h3>{{ tour.name }}</h3>
          <p>{{ tour.description }}</p>
          <div class="tour-details">
            <p><strong>Location:</strong> {{ tour.location }}</p>
            <p><strong>Duration:</strong> {{ tour.duration }}</p>
          </div>
          <div class="tour-price">${{ tour.price }}</div>
          <router-link :to="`/book/${tour.id}`" class="btn">Book Now</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useBookingsStore } from '../stores/bookings'

const bookingsStore = useBookingsStore()
const { tours, loading, error } = bookingsStore

onMounted(() => {
  bookingsStore.fetchTours()
})
</script>

<style scoped>
.tours-view h1 {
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
</style>

