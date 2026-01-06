import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext.jsx';
import PrivateRoute from './components/auth/PrivateRoute.jsx';
import Login from './components/auth/Login.jsx';
import Register from './components/auth/Register.jsx';
import MainLayout from './components/layout/MainLayout.jsx';
import PatientDashboard from './components/patient/Dashboard.jsx';
import DoctorDashboard from './components/doctor/Dashboard.jsx';
import BookAppointment from './components/patient/BookAppointment.jsx';
import MyAppointments from './components/patient/MyAppointments.jsx';
import DoctorAppointments from './components/doctor/AppointmentsList.jsx';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected Routes */}
            <Route path="/" element={
              <PrivateRoute>
                <MainLayout />
              </PrivateRoute>
            }>
              <Route index element={
                <PrivateRoute>
                  {({ user }) => user?.role === 'doctor' ? <DoctorDashboard /> : <PatientDashboard />}
                </PrivateRoute>
              } />
              
              {/* Patient Routes */}
              <Route path="book" element={
                <PrivateRoute roles={['patient']}>
                  <BookAppointment />
                </PrivateRoute>
              } />
              <Route path="appointments" element={
                <PrivateRoute>
                  {({ user }) => user?.role === 'patient' ? <MyAppointments /> : <DoctorAppointments />}
                </PrivateRoute>
              } />
              
              {/* Doctor Routes */}
              <Route path="doctor/appointments" element={
                <PrivateRoute roles={['doctor']}>
                  <DoctorAppointments />
                </PrivateRoute>
              } />
            </Route>
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#363636',
                color: '#fff',
                borderRadius: '8px',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;