# MediSlot – Clinic Appointment Booking System

MediSlot is a full-stack clinic appointment booking application built using React, Node.js, Express.js, and MongoDB. Patients can register, log in, view available doctors, book appointments, view their appointments, and cancel bookings. Doctors can access a protected doctor panel and manage appointment-related operations.

## 1. Technology Stack

### Frontend
- React.js
- Vite
- React Router DOM
- HTML and CSS
- JavaScript

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- node-cache
- Node.js EventEmitter

## 2. Project Structure

```text
MediSlot/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   └── appointmentController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateAppointment.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   └── Appointment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   └── appointmentRoutes.js
│   ├── seed/
│   │   └── seedDoctors.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── MyAppointmentsPage.jsx
│   │   │   └── DoctorPanel.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## 3. Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account or MongoDB server
- Git

### Step 1: Clone the repository

```bash
git clone https://github.com/24ce004-oss/itue301-exam-24CE004-A1.git
cd itue301-exam-24CE004-A1
```

### Step 2: Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm run dev
```

Seed the doctors (run in another terminal):

```bash
cd backend
npm run seed
```

The backend runs at:

`http://localhost:5000`

### Step 3: Frontend setup

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000
```

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

## 4. Main Features

- Patient registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access for patients and doctors.
- Display of available doctors.
- Appointment booking with date and time slots.
- In-person and video consultations.
- Video consultation fee calculated at 80% of the normal fee.
- Appointment cancellation.
- Appointment status tracking.
- Filtering appointments by status and visit type.
- Lazy loading of the Doctor Panel.
- Doctor availability management.
- Doctor list caching.
- Event-driven appointment reminder simulation.

## 5. Database Models

### User
- name
- email
- password
- phone
- role

### Doctor
- name
- specialization
- consultationFee
- isAvailable

### Appointment
- appointmentNo
- patientId
- doctorId
- date
- timeSlot
- visitType
- fee
- status

Timestamps are enabled for the schemas.

The appointment model uses indexes to improve appointment lookup and prevent active bookings for the same doctor, date, and time slot.

## 6. REST API Endpoints

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /auth/register | Public | Register patient |
| POST | /auth/login | Public | Login |
| GET | /doctors | Public | Get doctors |
| PATCH | /doctors/:id | Doctor | Update availability |
| POST | /appointments | Patient | Book appointment |
| GET | /appointments/my | Patient | Get own appointments |
| PATCH | /appointments/:id/cancel | Owner | Cancel appointment |
| PATCH | /appointments/:id/status | Doctor | Update appointment status |

Protected endpoints require a valid JWT Bearer token.

## 7. Richardson Maturity Model

The MediSlot REST API follows **Richardson Maturity Model Level 2**.

It uses:
- Resource-based URLs such as `/doctors` and `/appointments`.
- HTTP methods such as GET, POST, and PATCH.
- HTTP status codes such as 200, 201, 400, 401, 403, and 409.
- JSON request and response formats.

The API does not implement HATEOAS links, so it does not reach Level 3.

## 8. React Lazy Loading and Bundle Size

The Doctor Panel is loaded using React `lazy()` and `Suspense`.

```jsx
const DoctorPanel = lazy(() => import("./pages/DoctorPanel"));
```

This creates a separate JavaScript chunk for the Doctor Panel. It is fetched when the doctor route is opened instead of being included in the initial application load.

### Bundle size measurements

| Measurement | Before Lazy Loading | After Lazy Loading |
|---|---:|---:|
| Main JavaScript | 274.11 KB | 274.88 KB |
| Main JavaScript (Gzip) | 86.69 KB | 86.99 KB |
| DoctorPanel separate chunk | Not separate | 0.50 KB |
| DoctorPanel chunk (Gzip) | Not separate | 0.29 KB |

The build was tested using:

```bash
npm run build
```

The browser Network tab was used to verify that the Doctor Panel JavaScript file is requested when the `/doctor` route is opened.

The Doctor Panel is small, so the main bundle size changes only slightly. The important result is that it is split into a separate chunk and loaded on demand.

## 9. Backend Caching

The doctors list endpoint uses `node-cache` with a TTL of 60 seconds.

- Cache key: `doctors:all`
- Cache duration: 60 seconds
- Cache MISS: Data is fetched from MongoDB and stored in the cache.
- Cache HIT: Cached data is returned.
- Cache invalidation: Updating doctor availability removes the cached doctors list.
- Response header: `X-Cache`

### Actual caching measurements

| Request | Cache Status | Response Time |
|---|---|---:|
| 1 | MISS | 1174 ms |
| 2 | HIT | 86 ms |
| 3 | MISS | 46 ms |
| 4 | HIT | 21 ms |
| 5 | MISS | 56 ms |
| 6 | HIT | 18 ms |

### Average response time

- Average MISS response time: 425.33 ms
- Average HIT response time: 41.67 ms
- Average response-time reduction: approximately 90.2%

The HIT requests were faster on average because the doctors list was returned from memory rather than fetched from MongoDB.

These values are based on the recorded local test measurements and may vary between runs.

## 10. Event-Driven Appointment Reminder

MediSlot uses Node.js EventEmitter for appointment reminder simulation.

When an appointment is successfully saved:

1. The appointment controller emits an `appointment-booked` event.
2. The reminder listener receives the event.
3. The listener logs the reminder start.
4. It simulates an SMS reminder with a 2-second delay.
5. It logs the reminder completion.

The appointment API does not wait for the simulated reminder to finish. It returns the successful booking response independently.

Example log sequence:

```text
[POST] [/api/v1/appointments] [201] [RESPONSE-TIME ms]
[REMINDER] start
[REMINDER] done
```

The actual response time and timestamps depend on the execution environment.

## 11. Scaling Analysis

The current caching system uses in-memory NodeCache. If multiple backend instances run independently, each instance may have a different cached doctors list. Redis can provide shared caching across instances.

The EventEmitter works within a single Node.js process, so a shared message broker or queue such as RabbitMQ or Redis-based queues would be more suitable for distributed deployments.

Simultaneous appointment requests can also cause booking conflicts. Database-level unique constraints and atomic operations help prevent duplicate active bookings.

A stateless backend design with shared infrastructure makes the application easier to scale horizontally.

## 12. Conclusion

MediSlot demonstrates a full-stack clinic appointment booking system using React, Express.js, and MongoDB. It implements authentication, role-based access, appointment management, input validation, lazy loading, caching, and event-driven reminder simulation.

The project demonstrates REST API development, database integration, frontend routing, performance optimization, and backend scalability concepts.
