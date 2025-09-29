
'use client';

import { useTheme } from '@/lib/ThemeContext';

interface KPICardProps {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
  icon: string;
  color: 'blue' | 'green' | 'yellow' | 'orange' | 'red' | 'purple';
}

export default function KPICard({ title, value, change, trend, icon, color }: KPICardProps) {
  const { isDark } = useTheme();
  
  const colorClasses = {
    blue: isDark ? 'bg-blue-900/30 text-blue-400 border-blue-700' : 'bg-blue-50 text-blue-600 border-blue-100',
    green: isDark ? 'bg-green-900/30 text-green-400 border-green-700' : 'bg-green-50 text-green-600 border-green-100',
    yellow: isDark ? 'bg-yellow-900/30 text-yellow-400 border-yellow-700' : 'bg-yellow-50 text-yellow-600 border-yellow-100',
    orange: isDark ? 'bg-orange-900/30 text-orange-400 border-orange-700' : 'bg-orange-50 text-orange-600 border-orange-100',
    red: isDark ? 'bg-red-900/30 text-red-400 border-red-700' : 'bg-red-50 text-red-600 border-red-100',
    purple: isDark ? 'bg-purple-900/30 text-purple-400 border-purple-700' : 'bg-purple-50 text-purple-600 border-purple-100'
  };

  return (
    <div className={`rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-lg ${colorClasses[color]} flex items-center justify-center border`}>
          <i className={`${icon} text-xl`}></i>
        </div>
        <div className={`flex items-center space-x-1 text-sm font-medium ${
          trend === 'up' ? 'text-green-600' : 'text-red-600'
        }`}>
          <i className={`${trend === 'up' ? 'ri-arrow-up-line' : 'ri-arrow-down-line'}`}></i>
          <span>{change}</span>
        </div>
      </div>
      <div>
        <h3 className={`text-2xl font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{value}</h3>
        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{title}</p>
      </div>
    </div>
  );
}
