
'use client';

import { useTheme } from '@/lib/ThemeContext';

interface SidebarProps {
  isOpen: boolean;
  activeView: string;
  onViewChange: (view: string) => void;
}

export default function Sidebar({ isOpen, activeView, onViewChange }: SidebarProps) {
  const { isDark } = useTheme();
  
  const menuItems = [
    { id: 'executive', icon: 'ri-dashboard-3-line', label: 'Executive Dashboard', count: null },
    { id: 'map', icon: 'ri-map-2-line', label: 'Site Map View', count: null },
    { id: 'regional', icon: 'ri-building-line', label: 'Regional View', count: null },
    { id: 'sources', icon: 'ri-flashlight-line', label: 'Energy Sources', count: null },
    { id: 'tenants', icon: 'ri-user-line', label: 'Tenants & Usage', count: null },
    { id: 'alarms', icon: 'ri-alarm-warning-line', label: 'Alarms & Alerts', count: 45 },
    { id: 'reports', icon: 'ri-file-chart-line', label: 'Reports & Analytics', count: null },
  ];

  const hierarchyItems = [
    { label: 'Lagos Region', sites: 3420, status: 'online' },
    { label: 'Abuja Region', sites: 2180, status: 'online' },
    { label: 'Port Harcourt', sites: 1890, status: 'warning' },
    { label: 'Kano Region', sites: 2670, status: 'online' },
  ];

  return (
    <aside className={`fixed left-0 top-16 h-[calc(100vh-4rem)] border-r transition-all duration-300 z-40 ${isOpen ? 'w-64' : 'w-16'} ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
      <div className="p-4 space-y-6">
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                activeView === item.id
                  ? isDark 
                    ? 'bg-blue-900/30 text-blue-300 border border-blue-700'
                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                  : isDark
                    ? 'text-gray-300 hover:bg-gray-700'
                    : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <i className={`${item.icon} text-lg`}></i>
              {isOpen && (
                <>
                  <span className="font-medium">{item.label}</span>
                  {item.count && (
                    <span className={`ml-auto text-xs px-2 py-1 rounded-full font-medium ${isDark ? 'bg-red-900/50 text-red-400' : 'bg-red-100 text-red-600'}`}>
                      {item.count}
                    </span>
                  )}
                </>
              )}
            </button>
          ))}
        </nav>

        {isOpen && (
          <div className={`border-t pt-4 ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <h3 className={`text-sm font-semibold uppercase tracking-wide px-3 mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Quick Access
            </h3>
            <div className="space-y-1">
              {hierarchyItems.map((region, index) => (
                <button
                  key={index}
                  className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors ${isDark ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${
                      region.status === 'online' ? 'bg-green-500' : 
                      region.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                    }`}></div>
                    <span>{region.label}</span>
                  </div>
                  <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{region.sites}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
