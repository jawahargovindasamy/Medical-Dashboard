import React from 'react';
import { FiLoader } from 'react-icons/fi';

const LoadingSpinner = ({ size = 'md', fullScreen = false, text = 'Loading...' }) => {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16'
  };
  
  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50">
        <div className="text-center">
          <div className={`${sizes[size]} animate-spin text-primary-600 mx-auto mb-4`}>
            <FiLoader className="h-full w-full" />
          </div>
          <p className="text-gray-600">{text}</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex items-center justify-center p-4">
      <div className={`${sizes[size]} animate-spin text-primary-600`}>
        <FiLoader className="h-full w-full" />
      </div>
      {text && <span className="ml-2 text-gray-600">{text}</span>}
    </div>
  );
};

export default LoadingSpinner;