
'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import ExecutiveDashboard from '@/components/dashboard/ExecutiveDashboard';
import MapView from '@/components/dashboard/MapView';
import RegionalView from '@/components/dashboard/RegionalView';
import EnergySources from '@/components/dashboard/EnergySources';
import TenantsUsage from '@/components/dashboard/TenantsUsage';
import Alarms from '@/components/dashboard/Alarms';
import Reports from '@/components/dashboard/Reports';
import Equipment from '@/components/dashboard/Equipment';
import EnergyManagement from '@/components/dashboard/EnergyManagement';
import { useTheme } from '@/lib/ThemeContext';

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeView, setActiveView] = useState('executive');
  const [mounted, setMounted] = useState(false);
  
  // Safely get theme after component mounts
  let isDark = false;
  try {
    const theme = useTheme();
    isDark = theme.isDark;
  } catch (error) {
    // Theme context not ready yet
  }

  useEffect(() => {
    setMounted(true);
  }, []);

  const renderContent = () => {
    switch (activeView) {
      case 'executive':
        return <ExecutiveDashboard onViewChange={setActiveView} />;
      case 'map':
        return <MapView />;
      case 'regional':
        return <RegionalView />;
      case 'sources':
        return <EnergySources />;
      case 'tenants':
        return <TenantsUsage />;
      case 'alarms':
        return <Alarms />;
      case 'reports':
        return <Reports />;
      case 'equipment':
        return <Equipment />;
      case 'energy':
        return <EnergyManagement />;
      default:
        return <ExecutiveDashboard onViewChange={setActiveView} />;
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="animate-pulse p-4">
          <div className="h-16 bg-gray-200 rounded mb-4"></div>
          <div className="flex">
            <div className="w-64 h-96 bg-gray-200 rounded mr-4"></div>
            <div className="flex-1 h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex">
        <Sidebar 
          isOpen={sidebarOpen} 
          activeView={activeView} 
          onViewChange={setActiveView} 
        />
        <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
          <div className="p-6">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}
