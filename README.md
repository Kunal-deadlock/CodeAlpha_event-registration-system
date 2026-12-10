# Event Registration System

A full-stack Event Registration System built with **Node.js**, **Express.js**, and **MongoDB**, featuring JWT authentication, event CRUD, user registration/login, event booking, and a vanilla JavaScript frontend.

## Features

- **User Authentication** — Register, login, JWT-based sessions, password hashing with bcrypt
- **Event Management** — Create, list, view, update, and delete events (authenticated users)
- **Event Booking** — Register for events, view your bookings, cancel registrations
- **Double-booking prevention** — Users can't register for the same event twice
- **Capacity tracking** — Events respect their capacity limits
- **Ownership checks** — Users can only edit/delete their own events and cancel their own bookings
- **RESTful API** — Clean JSON endpoints for all resources
- **Vanilla JS Frontend** — No framework dependencies, works in any modern browser

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Testing | Jest + Supertest |

## Project Structure

```
event-registration-system/
├── server.js              # Express application entry point
├── .env                   # Environment variables (gitignored)
├── .env.example           # Example environment variables
├── package.json           # Dependencies and scripts
├── config/
│   └── db.js              # MongoDB/Mongoose connection
├── models/
│   ├── User.js            # User schema (name, email, password, role)
│   ├── Event.js           # Event schema (title, date, location, capacity, price)
│   └── Registration.js    # Booking schema (user, event, status)
├── controllers/
│   ├── authController.js  # Register/login logic
│   ├── eventController.js # Event CRUD logic
│   └── registrationController.js # Register/cancel/view bookings
├── middleware/
│   ├── authMiddleware.js  # JWT verification
│   └── errorMiddleware.js # Global error handler
├── routes/
│   ├── authRoutes.js      # POST /register, POST /login
│   ├── eventRoutes.js     # CRUD for events
│   └── registrationRoutes.js # Register/cancel/view bookings
├── tests/
│   ├── auth.test.js       # Authentication tests
│   ├── event.test.js      # Event CRUD tests
│   └── registration.test.js # Booking tests
└── public/                # Frontend (static files)
    ├── index.html         # Event listing page
    ├── login.html         # Login page
    ├── register.html      # Registration page
    ├── event.html         # Event details + register button
    ├── create-event.html  # Create new event form
    ├── dashboard.html     # View/cancel my bookings
    ├── app.js             # Frontend API integration
    └── style.css          # Shared styles
```

## Installation & Setup

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local instance or MongoDB Atlas)
- npm

### 1. Clone the repository

```bash
git clone https://github.com/your-username/event-registration-system.git
cd event-registration-system
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env`:

```
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/event_registration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.

### 4. Start the server

```bash
npm start
```

The server will run on `http://localhost:3000`.

### 5. Open the app

Open your browser to `http://localhost:3000` to use the application.

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Login and receive JWT | No |

**Register body:**
```json
{ "name": "John Doe", "email": "john@example.com", "password": "password123" }
```

**Login body:**
```json
{ "email": "john@example.com", "password": "password123" }
```

**Response:**
```json
{ "token": "eyJhbGciOiJIUzI1NiIs...", "user": { "id": "...", "name": "John Doe", "email": "john@example.com", "role": "user" } }
```

### Events

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/events` | List all events | No |
| GET | `/api/events/:id` | Get event details | No |
| POST | `/api/events` | Create an event | Yes |
| PUT | `/api/events/:id` | Update an event (owner only) | Yes |
| DELETE | `/api/events/:id` | Delete an event (owner only) | Yes |

**Create event body:**
```json
{ "title": "Tech Conference", "description": "...", "date": "2027-01-15T10:00:00Z", "location": "Online", "capacity": 100, "price": 50 }
```

Include JWT in the `Authorization` header: `Authorization: Bearer <token>`

### Registrations

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/registrations` | Register for an event | Yes |
| GET | `/api/registrations/me` | View my bookings | Yes |
| DELETE | `/api/registrations/:id` | Cancel a booking | Yes |

**Register for event body:**
```json
{ "eventId": "64a7b1c2d3e4f5a6b7c8d9e0" }
```

## Frontend Pages

| Page | Path | Description |
|------|------|-------------|
| Home | `/` | Browse all events |
| Login | `/login.html` | User login |
| Register | `/register.html` | User registration |
| Event Details | `/event.html?id=<id>` | View event details and register |
| Create Event | `/create-event.html` | Create a new event (auth required) |
| Dashboard | `/dashboard.html` | View and cancel your bookings |

## Testing

Run the test suite:

```bash
npm test
```

Tests use mocked Mongoose models, so no local MongoDB instance is required for testing.

## Frontend API Integration

The frontend (`public/app.js`) includes an `apiFetch()` wrapper that:

- Automatically attaches the JWT from `localStorage` to requests
- Handles 401 responses by clearing auth and redirecting to login
- Parses JSON responses and throws on non-OK statuses

Authentication state (token + user) is persisted in `localStorage`.

## Security

- Passwords are hashed with bcrypt (10 salt rounds)
- JWT tokens expire in 7 days
- Protected routes verify JWT and check resource ownership
- Input validation on all API endpoints
- CORS enabled for cross-origin requests

## License

MIT License — see [LICENSE](LICENSE) for details.
