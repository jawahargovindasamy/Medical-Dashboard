
🏥 Medical Dashboard MVP
========================

A full-stack medical appointment management system built with a React frontend and Node.js + Express backend.  
The application supports JWT authentication, role-based access control, appointment booking, and slot availability management for Doctors and Patients.

* * *

🏗️ Project Structure
---------------------

    medical-dashboard/
    ├── backend/        # Node.js + Express REST API
    ├── frontend/       # React + Tailwind CSS
    └── README.md       # Shared documentation
    

* * *

🚀 Quick Start
--------------

### Prerequisites

*   Node.js v16+
    
*   MongoDB (local or MongoDB Atlas)
    
*   npm
    

* * *

🔧 Backend Setup
----------------

    cd backend
    npm install
    npm run dev
    

### Backend Environment Variables (`backend/.env`)

    PORT=5000
    MONGODB_URI=mongodb://localhost:27017/medical_dashboard
    JWT_SECRET=your_super_secret_key
    JWT_EXPIRE=7d
    NODE_ENV=development
    

📍 Backend URL: **http://localhost:5000**

* * *

🎨 Frontend Setup
-----------------

    cd frontend
    npm install
    npm run dev
    

### Frontend Environment Variables (`frontend/.env`)

    VITE_API_URL=http://localhost:5000/api
    VITE_APP_NAME=Medical Dashboard
    

📍 Frontend URL: **http://localhost:5173**

* * *

🧩 Database Schema
------------------

### Users Collection

    {
      name: String,
      email: String,          // unique
      password: String,       // hashed (bcrypt)
      role: "Doctor" | "Patient",
      specialization: String, // Doctor only
      phone: String,
      createdAt: Date
    }
    

* * *

### Appointments Collection

    {
      patient: ObjectId,      // ref User
      doctor: ObjectId,       // ref User
      date: String,           // YYYY-MM-DD
      timeSlot: String,       // e.g. "10:00 AM"
      status: "Pending" | "Completed",
      createdAt: Date
    }
    

* * *

🔐 Authentication & Authorization
---------------------------------

### User Roles

#### Patient

*   Book appointments
    
*   View own appointments
    

#### Doctor

*   View assigned appointments
    
*   Mark appointments as completed
    

* * *

### JWT Authentication

*   Token expiry: **7 days**
    
*   Token stored in **localStorage**
    
*   Sent via request header:
    

    Authorization: Bearer <JWT_TOKEN>
    

*   Protected routes require a valid token
    
*   Role-based middleware restricts access
    

* * *

📡 API Endpoints
----------------

### Authentication

MethodEndpointDescriptionPOST`/api/auth/register`Register new userPOST`/api/auth/login`Login user

* * *

### Appointments

MethodEndpointRolePOST`/api/appointments`PatientGET`/api/appointments`Doctor / PatientPATCH`/api/appointments/:id/complete`Doctor

* * *

🧪 Request / Response Examples
------------------------------

### Register User

    POST /api/auth/register
    Content-Type: application/json
    

    {
      "name": "John Doe",
      "email": "john@example.com",
      "password": "password123",
      "role": "Patient",
      "phone": "1234567890"
    }
    

* * *

### Login User

    POST /api/auth/login
    

    {
      "email": "john@example.com",
      "password": "password123"
    }
    

**Response**

    {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
    

* * *

### Book Appointment (Patient)

    POST /api/appointments
    Authorization: Bearer <token>
    

    {
      "doctorId": "64f1a2b3c4d5e6f7890a1b2d",
      "date": "2026-01-15",
      "timeSlot": "10:00 AM"
    }
    

* * *

⏰ Slot Availability Logic
-------------------------

### Rules

*   Working hours: **9:00 AM – 5:00 PM**
    
*   Slot duration: **30 minutes**
    
*   No overlapping appointments
    
*   One appointment per doctor per slot
    

### Logic

*   Checks existing appointments
    
*   Prevents duplicate bookings
    
*   Validates working hours
    
*   Rejects unavailable slots
    

* * *

🎨 Frontend Features
--------------------

### Pages

*   Login / Register
    
*   Patient Dashboard
    
*   Doctor Dashboard
    

### UI & UX

*   Tailwind CSS
    
*   Responsive design
    
*   Role-based rendering
    
*   Clean dashboards
    

* * *

🛠️ Troubleshooting
-------------------

### MongoDB Connection Failed

*   Ensure MongoDB is running
    
*   Verify `MONGODB_URI`
    
*   Check terminal logs
    

* * *

### JWT Issues

*   Ensure token is sent in header
    
*   Token not expired
    
*   Correct user role
    

* * *

### CORS Errors

*   Backend must allow frontend origin
    
*   Verify request headers
    

* * *

🧪 Testing with Postman
-----------------------

Recommended order:

1.  Register Doctor
    
2.  Register Patient
    
3.  Login Doctor
    
4.  Login Patient
    
5.  Book Appointment (Patient)
    
6.  Get Appointments
    
7.  Complete Appointment (Doctor)
    

* * *

🚀 Deployment Notes
-------------------

### Backend

*   Use MongoDB Atlas
    
*   Set production environment variables
    
*   Deploy on Render / Railway / Heroku
    

### Frontend

*   Build using `npm run build`
    
*   Deploy on Vercel or Netlify
    
*   Set `VITE_API_URL` to backend URL
    

* * *

🔒 Security Features (MVP)
--------------------------

*   Password hashing (bcrypt)
    
*   JWT authentication
    
*   Role-based access control
    
*   Input validation
    
*   CORS configuration
    

* * *

📱 Responsive Design
--------------------

*   Mobile-first layout
    
*   Tailwind utility classes
    
*   Touch-friendly components
    

* * *

🚧 Future Enhancements
----------------------

*   Calendar-based slot selection
    
*   Doctor availability scheduling
    
*   Email notifications
    
*   Payments
    
*   Admin dashboard
    
*   Video consultation  
      
      
this is my readme file
