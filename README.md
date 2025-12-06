# Tour Booking Web App

A responsive tour booking web application built with Vue 3, Vue Router, Pinia, and Axios.

## Features

- 🔐 User authentication with login system
- 🌴 Browse available tours
- 📝 Book tours with detailed booking form
- 📊 Track reservation status (pending, confirmed, cancelled)
- 📱 Fully responsive design
- 🎨 Modern and beautiful UI

## Tech Stack

- **Vue 3** - Progressive JavaScript framework
- **Vue Router** - Official router for Vue.js
- **Pinia** - State management for Vue
- **Axios** - HTTP client for API requests
- **Vite** - Next generation frontend tooling

## Project Structure

```
src/
├── components/     # Reusable components
├── views/          # Page components
│   ├── HomeView.vue
│   ├── LoginView.vue
│   ├── ToursView.vue
│   ├── BookTourView.vue
│   └── BookingsView.vue
├── stores/         # Pinia stores
│   ├── auth.js     # Authentication state
│   └── bookings.js # Bookings state
├── services/       # API services
│   └── api.js      # Axios configuration and mock API
├── router/         # Vue Router configuration
│   └── index.js
├── App.vue         # Root component
├── main.js         # Application entry point
└── style.css       # Global styles
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

4. Run tests:
```bash
npm test
```

5. Run tests with UI:
```bash
npm run test:ui
```

6. Run tests with coverage:
```bash
npm run test:coverage
```

## Demo Credentials

- **Email:** user@example.com
- **Password:** password

## Mock API

The application uses a mock API implementation that simulates a Laravel/PHP backend. The mock API includes:

- User authentication
- Tour listings
- Booking creation and management
- Reservation status tracking

In a production environment, replace the mock API in `src/services/api.js` with actual API endpoints pointing to your Laravel/PHP backend.

## Features in Detail

### Authentication
- Login with email and password
- Protected routes with navigation guards
- Token-based authentication (simulated)

### Tour Booking
- View available tours with details
- Select tour and fill booking form
- Submit booking with travel date, guests, and special requests

### Reservation Tracking
- View all bookings with status
- Track booking status (pending, confirmed, cancelled)
- Cancel bookings
- View booking details

## Testing

The project includes comprehensive test coverage using Vitest and Vue Test Utils:

### Test Structure
```
tests/
├── setup.js                    # Test setup and configuration
├── stores/                     # Store unit tests
│   ├── auth.test.js
│   └── bookings.test.js
├── services/                   # API service tests
│   └── api.test.js
├── router/                     # Router tests
│   └── router.test.js
├── components/                 # Component tests
│   ├── App.test.js
│   ├── LoginView.test.js
│   ├── ToursView.test.js
│   ├── BookTourView.test.js
│   └── BookingsView.test.js
└── integration/               # Integration tests
    └── booking-flow.test.js
```

### Test Types

1. **Unit Tests** - Test individual stores and services in isolation
2. **Component Tests** - Test Vue components with user interactions
3. **Router Tests** - Test route guards and navigation
4. **Integration Tests** - Test complete user flows (login → book → view)

### Test Coverage

- ✅ Authentication store (login, logout, auth check)
- ✅ Bookings store (fetch tours, create/cancel bookings)
- ✅ API service (mock endpoints)
- ✅ Router guards and navigation
- ✅ All Vue components and views
- ✅ Complete booking flow integration

## Responsive Design

The application is fully responsive and works seamlessly on:
- Desktop computers
- Tablets
- Mobile devices

## License

MIT

