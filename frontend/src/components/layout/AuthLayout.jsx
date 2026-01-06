import React from 'react';
import { Outlet } from 'react-router-dom';

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Medical Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your health appointments</p>
        </div>
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;