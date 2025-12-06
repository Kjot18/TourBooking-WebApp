<template>
  <div class="home">
    <div class="hero">
      <h1>Welcome to Tour Booking</h1>
      <p>Discover amazing destinations and book your dream vacation</p>
      <div class="hero-actions">
        <router-link to="/tours" v-if="isAuthenticated" class="btn">Browse Tours</router-link>
        <router-link to="/login" v-else class="btn">Get Started</router-link>
      </div>
    </div>
    <div class="features">
      <div class="feature-card">
        <div class="feature-icon">🌍</div>
        <h3>Worldwide Tours</h3>
        <p>Explore destinations across the globe</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">💰</div>
        <h3>Best Prices</h3>
        <p>Competitive pricing for all budgets</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">✨</div>
        <h3>Easy Booking</h3>
        <p>Simple and secure booking process</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
const isAuthenticated = computed(() => authStore.isAuthenticated)
</script>

<style scoped>
.home {
  text-align: center;
}

.hero {
  background: white;
  border-radius: 12px;
  padding: 4rem 2rem;
  margin-bottom: 3rem;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.hero h1 {
  font-size: 3rem;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero p {
  font-size: 1.25rem;
  color: #666;
  margin-bottom: 2rem;
}

.hero-actions {
  margin-top: 2rem;
}

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-top: 3rem;
}

.feature-card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s;
}

.feature-card:hover {
  transform: translateY(-5px);
}

.feature-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.feature-card h3 {
  margin-bottom: 0.5rem;
  color: #333;
}

.feature-card p {
  color: #666;
}

@media (max-width: 768px) {
  .hero h1 {
    font-size: 2rem;
  }

  .hero p {
    font-size: 1rem;
  }
}
</style>

