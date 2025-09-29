
'use client';

import { useState } from 'react';
import { useTheme } from '@/lib/ThemeContext';

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const [notifications] = useState(23);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} shadow-sm border-b sticky top-0 z-50 transition-all duration-300`}>
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={onMenuClick}
            className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          >
            <i className={`ri-menu-line text-xl ${isDark ? 'text-gray-300' : 'text-gray-600'}`}></i>
          </button>
          <div className="flex items-center space-x-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDark ? 'bg-blue-500' : 'bg-blue-600'}`}>
              <i className="ri-dashboard-3-line text-white text-lg"></i>
            </div>
            <div>
              <h1 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>IHS Energy Monitor</h1>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Telecom Tower Management</p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className={`hidden md:flex items-center space-x-2 px-3 py-1 rounded-full ${isDark ? 'bg-green-900/30' : 'bg-green-50'}`}>
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className={`text-sm font-medium ${isDark ? 'text-green-300' : 'text-green-700'}`}>15,847 Sites Online</span>
          </div>

          <button 
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            <i className={`text-xl transition-all ${isDark ? 'ri-sun-line text-yellow-500' : 'ri-moon-line text-gray-600'}`}></i>
          </button>

          <button className={`relative p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}>
            <i className={`ri-notification-3-line text-xl ${isDark ? 'text-gray-300' : 'text-gray-600'}`}></i>
            {notifications > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                {notifications > 99 ? '99+' : notifications}
              </span>
            )}
          </button>

          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className={`flex items-center space-x-2 p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isDark ? 'bg-blue-900' : 'bg-blue-100'}`}>
                <i className={`ri-user-line ${isDark ? 'text-blue-400' : 'text-blue-600'}`}></i>
              </div>
              <span className={`hidden md:block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Admin User</span>
              <i className={`ri-arrow-down-s-line text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}></i>
            </button>

            {isProfileOpen && (
              <div className={`absolute right-0 mt-2 w-48 rounded-lg shadow-lg border py-2 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <button className={`w-full px-4 py-2 text-left text-sm flex items-center space-x-2 transition-colors ${isDark ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-50'}`}>
                  <i className="ri-user-settings-line"></i>
                  <span>Profile Settings</span>
                </button>
                <button className={`w-full px-4 py-2 text-left text-sm flex items-center space-x-2 transition-colors ${isDark ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-50'}`}>
                  <i className="ri-settings-3-line"></i>
                  <span>System Config</span>
                </button>
                <hr className={`my-1 ${isDark ? 'border-gray-600' : 'border-gray-200'}`} />
                <button className={`w-full px-4 py-2 text-left text-sm flex items-center space-x-2 transition-colors ${isDark ? 'text-red-400 hover:bg-red-900/20' : 'text-red-600 hover:bg-red-50'}`}>
                  <i className="ri-logout-box-line"></i>
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
