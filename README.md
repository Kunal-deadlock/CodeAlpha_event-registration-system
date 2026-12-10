# 🎟️ Event Registration System

A full-stack **Event Registration System** developed as part of the **CodeAlpha Internship – Task 2**. The application provides a centralized platform where users can discover events, create and manage events, register for upcoming events, and manage their bookings.

Built using **Node.js, Express.js, MongoDB and Vanilla JavaScript**, the system provides RESTful APIs, JWT-based authentication, secure password hashing, and a responsive frontend.

---

## 📌 Project Overview

Managing event registrations manually can be time-consuming and difficult to organize. This project aims to simplify the process by providing a web-based system for event discovery, event management, and participant registration.

Users can create accounts, browse available events, view event details, register for events, and manage their bookings through an intuitive interface.

The backend handles authentication, event operations, registration management, and database interactions, while MongoDB stores application data persistently.

---

## ✨ Features

### 🔐 User Authentication
- User registration and login.
- Secure password hashing using `bcryptjs`.
- JWT-based authentication.
- Persistent authentication sessions using browser local storage.
- Protected API endpoints.

### 📅 Event Management
- Browse all available events.
- View detailed information about individual events.
- Create new events.
- Update existing events.
- Delete events.
- Ownership verification to prevent unauthorized modifications.

### 🎫 Event Registration
- Register for available events.
- View personal event bookings.
- Cancel existing registrations.
- Prevent duplicate registrations for the same event.
- Track event capacity to prevent overbooking.

### 🖥️ Frontend Interface
- Simple and responsive user interface.
- Dedicated pages for authentication and event management.
- Event listing and details pages.
- User dashboard for managing bookings.
- Integration with backend REST APIs.

### 🧪 Testing
- Automated API testing using Jest.
- HTTP request testing using Supertest.
- Mocked MongoDB models for isolated testing.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Frontend structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime environment |
| Express.js | Server-side framework |
| MongoDB | NoSQL database |
| Mongoose | MongoDB object modeling |
| JWT | Authentication and authorization |
| bcryptjs | Password hashing |
| dotenv | Environment configuration |
| Jest | Automated testing |
| Supertest | API endpoint testing |

---

## 📂 Project Structure

```text
CodeAlpha_event-registration-system/
│
├── config/
│   └── db.js
│
├── controllers/
│   ├── authController.js
│   ├── eventController.js
│   └── registrationController.js
│
├── middleware/
│   ├── authMiddleware.js
│   └── errorMiddleware.js
│
├── models/
│   ├── User.js
│   ├── Event.js
│   └── Registration.js
│
├── public/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── event.html
│   ├── create-event.html
│   ├── dashboard.html
│   ├── app.js
│   └── style.css
│
├── routes/
│   ├── authRoutes.js
│   ├── eventRoutes.js
│   └── registrationRoutes.js
│
├── tests/
│   ├── auth.test.js
│   ├── event.test.js
│   └── registration.test.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

---

## ⚙️ Installation and Setup

Follow these steps to run the project locally.

### 1. Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) (v16 or higher)
- [MongoDB](https://www.mongodb.com/) (Local installation or MongoDB Atlas)
- npm (Node Package Manager)
- Visual Studio Code or another code editor

### 2. Clone the Repository

```bash
git clone https://github.com/Kunal-deadlock/CodeAlpha_event-registration-system.git
```

Navigate to the project directory:

```bash
cd CodeAlpha_event-registration-system
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory.

You can use the provided `.env.example` as a reference.

Configure the following variables:

```env
PORT=3000

MONGODB_URI=mongodb://127.0.0.1:27017/event_registration

JWT_SECRET=your_secret_key
```

For MongoDB Atlas, replace the local MongoDB connection string with your Atlas connection URI.

**Important:** Keep your JWT secret and database credentials private. Never commit your `.env` file to GitHub.

### 5. Start the Application

Run the following command:

```bash
npm start
```

For development:

```bash
npm run dev
```

The application will start at:

```text
http://localhost:3000
```

Open the URL in your browser to access the Event Registration System.

---

## 🔗 API Endpoints

The backend exposes RESTful APIs to manage authentication, events, and registrations.

Base URL:

```text
http://localhost:3000/api
```

### 1. Authentication APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Not required |
| POST | `/api/auth/login` | Login and receive JWT | Not required |

**Registration Request:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Login Request:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### 2. Event APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/events` | Retrieve all events | Not required |
| GET | `/api/events/:id` | Retrieve event details | Not required |
| POST | `/api/events` | Create an event | Required |
| PUT | `/api/events/:id` | Update an event | Required |
| DELETE | `/api/events/:id` | Delete an event | Required |

**Create Event Request:**

```json
{
  "title": "Tech Conference",
  "description": "A technology and innovation conference.",
  "date": "2027-01-15T10:00:00Z",
  "location": "Online",
  "capacity": 100,
  "price": 50
}
```

### 3. Registration APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/registrations` | Register for an event | Required |
| GET | `/api/registrations/me` | View personal bookings | Required |
| DELETE | `/api/registrations/:id` | Cancel a registration | Required |

**Event Registration Request:**

```json
{
  "eventId": "64a7b1c2d3e4f5a6b7c8d9e0"
}
```

### Authentication Header

Protected API endpoints require a valid JWT token.

Include the token in the request header:

```text
Authorization: Bearer <your_jwt_token>
```

---

## 🗄️ Database Design

The application uses MongoDB with Mongoose for database management.

It maintains three primary collections:

| Collection | Description |
|---|---|
| Users | Stores user information, credentials and roles |
| Events | Stores event details such as title, date, location, capacity and price |
| Registrations | Stores booking information and references to users and events |

### Database Relationships

- A user can create multiple events.
- A user can register for multiple events.
- An event can have multiple registrations.
- Each registration references its associated user and event.

This structure helps maintain organized data and avoids unnecessary duplication.

---

## 🧪 Running Tests

The project includes automated tests for authentication, event management and registration functionality.

Run the test suite using:

```bash
npm test
```

Testing tools:

- **Jest:** Test execution and assertions.
- **Supertest:** HTTP API endpoint testing.
- **MongoDB Memory Server:** Isolated database testing.

The test suite uses mocked Mongoose models, so a separate local MongoDB instance is not required to execute the tests.

---

## 🔒 Security Implementation

The application incorporates several security measures:

- Passwords are hashed using bcryptjs with 10 salt rounds.
- JWT tokens are used for authenticated requests.
- Authentication middleware protects restricted endpoints.
- JWT tokens expire after seven days.
- Resource ownership is checked before modifying or cancelling resources.
- Input validation is implemented for API requests.
- Environment variables protect sensitive configuration.
- CORS is enabled for cross-origin requests.

---

## 🚀 Future Improvements

Potential enhancements for future versions include:

- Event search, filtering and sorting.
- Email notifications and booking confirmations.
- Event categories and advanced discovery.
- Admin dashboard with event analytics.
- Event image uploads.
- Pagination for large event listings.
- Deployment and cloud database integration.

---

## 🎯 Learning Outcomes

Through this project, the following concepts were explored and implemented:

- Backend development using Node.js and Express.js.
- Designing and developing RESTful APIs.
- MongoDB database integration using Mongoose.
- User authentication using JWT.
- Password security and hashing.
- CRUD operations and resource management.
- Database relationships and data validation.
- API testing using Jest and Supertest.
- Frontend and backend integration.

---

## 📜 License

This project is licensed under the [MIT License](LICENSE).

---

## 👨‍💻 Author

**Kunal Sable**

Developed as part of the **CodeAlpha Backend Development Internship – Task 2: Event Registration System**.

GitHub Repository: [CodeAlpha_event-registration-system](https://github.com/Kunal-deadlock/CodeAlpha_event-registration-system)
