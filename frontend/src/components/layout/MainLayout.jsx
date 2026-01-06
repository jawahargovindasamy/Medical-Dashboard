import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../common/Header.jsx';
import Sidebar from '../common/Sidebar.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const MainLayout = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;