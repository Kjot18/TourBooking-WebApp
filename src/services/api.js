import axios from 'axios'

// Mock API base URL - in production, this would point to your Laravel/PHP backend
const API_BASE_URL = 'https://jsonplaceholder.typicode.com'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Mock data storage (simulating backend)
const mockData = {
  users: [
    { id: 1, email: 'user@example.com', password: 'password', name: 'John Doe' }
  ],
  tours: [
    {
      id: 1,
      name: 'Tropical Paradise',
      description: 'Experience the beauty of tropical islands with crystal clear waters and white sandy beaches.',
      price: 599,
      duration: '7 days',
      location: 'Maldives'
    },
    {
      id: 2,
      name: 'Mountain Adventure',
      description: 'Explore breathtaking mountain ranges and enjoy hiking trails with stunning views.',
      price: 799,
      duration: '5 days',
      location: 'Swiss Alps'
    },
    {
      id: 3,
      name: 'City Explorer',
      description: 'Discover the culture and history of vibrant cities around the world.',
      price: 499,
      duration: '4 days',
      location: 'Paris'
    },
    {
      id: 4,
      name: 'Safari Experience',
      description: 'Witness amazing wildlife in their natural habitat on an unforgettable safari.',
      price: 1299,
      duration: '10 days',
      location: 'Kenya'
    }
  ],
  bookings: []
}

// Mock API endpoints
const mockAPI = {
  login: async (email, password) => {
    await new Promise(resolve => setTimeout(resolve, 500)) // Simulate network delay
    const user = mockData.users.find(u => u.email === email && u.password === password)
    if (user) {
      return {
        data: {
          token: 'mock-jwt-token-' + Date.now(),
          user: { id: user.id, email: user.email, name: user.name }
        }
      }
    }
    throw { response: { data: { message: 'Invalid credentials' } } }
  },

  getUser: async () => {
    await new Promise(resolve => setTimeout(resolve, 300))
    const token = localStorage.getItem('token')
    if (token) {
      return { data: { id: 1, email: 'user@example.com', name: 'John Doe' } }
    }
    throw { response: { status: 401 } }
  },

  getTours: async () => {
    await new Promise(resolve => setTimeout(resolve, 400))
    return { data: mockData.tours }
  },

  getBookings: async () => {
    await new Promise(resolve => setTimeout(resolve, 400))
    return { data: mockData.bookings }
  },

  createBooking: async (bookingData) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    const newBooking = {
      id: mockData.bookings.length + 1,
      ...bookingData,
      status: 'pending',
      created_at: new Date().toISOString()
    }
    mockData.bookings.push(newBooking)
    return { data: newBooking }
  },

  cancelBooking: async (bookingId) => {
    await new Promise(resolve => setTimeout(resolve, 400))
    const index = mockData.bookings.findIndex(b => b.id === bookingId)
    if (index !== -1) {
      mockData.bookings[index].status = 'cancelled'
      return { data: { success: true } }
    }
    throw { response: { data: { message: 'Booking not found' } } }
  }
}

// Override axios methods with mock implementations
api.get = async (url, config) => {
  if (url === '/user') return mockAPI.getUser()
  if (url === '/tours') return mockAPI.getTours()
  if (url === '/bookings') return mockAPI.getBookings()
  return axios.get(url, config)
}

api.post = async (url, data, config) => {
  if (url === '/login') return mockAPI.login(data.email, data.password)
  if (url === '/bookings') return mockAPI.createBooking(data)
  return axios.post(url, data, config)
}

api.delete = async (url, config) => {
  if (url.startsWith('/bookings/')) {
    const bookingId = parseInt(url.split('/')[2])
    return mockAPI.cancelBooking(bookingId)
  }
  return axios.delete(url, config)
}

export default api

