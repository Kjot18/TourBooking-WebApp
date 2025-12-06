<template>
  <div id="app">
    <nav class="navbar">
      <div class="nav-container">
        <router-link to="/" class="logo">🌴 Tour Booking</router-link>
        <div class="nav-links">
          <router-link to="/tours" v-if="isAuthenticated">Tours</router-link>
          <router-link to="/bookings" v-if="isAuthenticated">My Bookings</router-link>
          <router-link to="/login" v-if="!isAuthenticated">Login</router-link>
          <button @click="handleLogout" v-if="isAuthenticated" class="logout-btn">Logout</button>
        </div>
      </div>
    </nav>
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from './stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

const isAuthenticated = computed(() => authStore.isAuthenticated)

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}
</script>

