import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FiHome, 
  FiCalendar, 
  FiUser, 
  FiUsers,
  FiClock,
  FiSettings
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext.jsx';

const Sidebar = () => {
  const { user } = useAuth();
  
  const patientLinks = [
    { to: '/', label: 'Dashboard', icon: FiHome },
    { to: '/book', label: 'Book Appointment', icon: FiCalendar },
    { to: '/appointments', label: 'My Appointments', icon: FiClock },
    { to: '/profile', label: 'Profile', icon: FiUser },
  ];
  
  const doctorLinks = [
    { to: '/', label: 'Dashboard', icon: FiHome },
    { to: '/appointments', label: 'Appointments', icon: FiClock },
    { to: '/patients', label: 'Patients', icon: FiUsers },
    { to: '/profile', label: 'Profile', icon: FiUser },
    { to: '/settings', label: 'Settings', icon: FiSettings },
  ];
  
  const links = user?.role === 'doctor' ? doctorLinks : patientLinks;
  
  return (
    <aside className="hidden md:block w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)]">
      <nav className="p-4">
        <div className="mb-8">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Navigation
          </h3>
          <div className="space-y-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `flex items-center px-3 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 border-l-4 border-primary-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`
                }
              >
                <link.icon className="h-5 w-5 mr-3" />
                <span className="font-medium">{link.label}</span>
              </NavLink>
            ))}
          </div>
        </div>
        
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Quick Stats
          </h3>
          <div className="space-y-3">
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm font-medium text-blue-900">Today's Appointments</p>
              <p className="text-2xl font-bold text-blue-700">5</p>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <p className="text-sm font-medium text-green-900">Completed</p>
              <p className="text-2xl font-bold text-green-700">12</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Need Help?</h4>
          <p className="text-xs text-gray-600 mb-3">
            Contact our support team for assistance.
          </p>
          <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
            Contact Support →
          </button>
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;