
'use client';

import { useState, useEffect } from 'react';

interface Site {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  status: 'online' | 'warning' | 'critical' | 'offline';
  uptime: number;
  tenants: string[];
  lastUpdate: string;
  alerts: number;
  energySource: 'grid' | 'generator' | 'solar' | 'battery';
  fuelLevel?: number;
  batterySOC?: number;
  energySources: {
    grid: { capacity: number; status: string; uptime: number };
    generator: { capacity: number; status: string; fuelLevel: number; runtime: number };
    solar: { capacity: number; status: string; efficiency: number; output: number };
    battery: { capacity: number; status: string; soc: number; temperature: number };
  };
  tenantUsage: {
    [key: string]: {
      totalUsage: number;
      sources: {
        grid: number;
        generator: number;
        solar: number;
        battery: number;
      };
      peakHours: string;
      monthlyConsumption: number;
    };
  };
}

interface MapFilters {
  region: string;
  status: string;
  tenant: string;
  energySource: string;
}

export default function MapView() {
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [showSiteDetails, setShowSiteDetails] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<string | null>(null);
  const [showTenantUsage, setShowTenantUsage] = useState(false);
  const [filters, setFilters] = useState<MapFilters>({
    region: 'all',
    status: 'all',
    tenant: 'all',
    energySource: 'all'
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  const sites: Site[] = [
    {
      id: 'LAG-001-NT',
      name: 'Lagos Ikeja Site',
      region: 'Lagos',
      lat: 6.5954,
      lng: 3.3615,
      status: 'online',
      uptime: 99.5,
      tenants: ['MTN', 'GLO', 'First Bank'],
      lastUpdate: '2 mins ago',
      alerts: 0,
      energySource: 'grid',
      batterySOC: 85,
      energySources: {
        grid: { capacity: 1200, status: 'stable', uptime: 98.5 },
        generator: { capacity: 800, status: 'standby', fuelLevel: 85, runtime: 2.5 },
        solar: { capacity: 300, status: 'active', efficiency: 22, output: 280 },
        battery: { capacity: 200, status: 'charging', soc: 85, temperature: 28 }
      },
      tenantUsage: {
        'MTN': {
          totalUsage: 450,
          sources: { grid: 320, generator: 50, solar: 60, battery: 20 },
          peakHours: '18:00-22:00',
          monthlyConsumption: 13500
        },
        'GLO': {
          totalUsage: 380,
          sources: { grid: 280, generator: 40, solar: 45, battery: 15 },
          peakHours: '17:00-21:00',
          monthlyConsumption: 11400
        },
        'First Bank': {
          totalUsage: 120,
          sources: { grid: 90, generator: 10, solar: 15, battery: 5 },
          peakHours: '08:00-17:00',
          monthlyConsumption: 3600
        }
      }
    },
    {
      id: 'LAG-002-MT',
      name: 'Lagos VI Site',
      region: 'Lagos',
      lat: 6.4281,
      lng: 3.4219,
      status: 'warning',
      uptime: 98.8,
      tenants: ['Airtel', 'UBA'],
      lastUpdate: '5 mins ago',
      alerts: 2,
      energySource: 'generator',
      fuelLevel: 65,
      energySources: {
        grid: { capacity: 1000, status: 'unstable', uptime: 85.2 },
        generator: { capacity: 900, status: 'active', fuelLevel: 65, runtime: 8.5 },
        solar: { capacity: 250, status: 'active', efficiency: 20, output: 200 },
        battery: { capacity: 180, status: 'discharging', soc: 45, temperature: 32 }
      },
      tenantUsage: {
        'Airtel': {
          totalUsage: 520,
          sources: { grid: 280, generator: 180, solar: 45, battery: 15 },
          peakHours: '19:00-23:00',
          monthlyConsumption: 15600
        },
        'UBA': {
          totalUsage: 180,
          sources: { grid: 100, generator: 60, solar: 15, battery: 5 },
          peakHours: '08:00-18:00',
          monthlyConsumption: 5400
        }
      }
    },
    {
      id: 'ABJ-001-NT',
      name: 'Abuja Central Site',
      region: 'Abuja',
      lat: 9.0579,
      lng: 7.4951,
      status: 'online',
      uptime: 99.3,
      tenants: ['MTN', 'GLO', 'Zenith Bank'],
      lastUpdate: '1 min ago',
      alerts: 0,
      energySource: 'solar',
      batterySOC: 92,
      energySources: {
        grid: { capacity: 1400, status: 'stable', uptime: 99.1 },
        generator: { capacity: 750, status: 'standby', fuelLevel: 92, runtime: 1.2 },
        solar: { capacity: 400, status: 'active', efficiency: 24, output: 380 },
        battery: { capacity: 220, status: 'charging', soc: 92, temperature: 26 }
      },
      tenantUsage: {
        'MTN': {
          totalUsage: 480,
          sources: { grid: 300, generator: 30, solar: 120, battery: 30 },
          peakHours: '18:00-22:00',
          monthlyConsumption: 14400
        },
        'GLO': {
          totalUsage: 420,
          sources: { grid: 280, generator: 25, solar: 95, battery: 20 },
          peakHours: '17:00-21:00',
          monthlyConsumption: 12600
        },
        'Zenith Bank': {
          totalUsage: 200,
          sources: { grid: 130, generator: 15, solar: 45, battery: 10 },
          peakHours: '08:00-17:00',
          monthlyConsumption: 6000
        }
      }
    },
    {
      id: 'ABJ-002-MT',
      name: 'Abuja Wuse Site',
      region: 'Abuja',
      lat: 9.0643,
      lng: 7.4892,
      status: 'critical',
      uptime: 95.2,
      tenants: ['Airtel', 'Access Bank'],
      lastUpdate: '15 mins ago',
      alerts: 5,
      energySource: 'generator',
      fuelLevel: 15,
      energySources: {
        grid: { capacity: 800, status: 'failed', uptime: 45.8 },
        generator: { capacity: 1100, status: 'active', fuelLevel: 15, runtime: 18.5 },
        solar: { capacity: 200, status: 'limited', efficiency: 18, output: 120 },
        battery: { capacity: 150, status: 'critical', soc: 12, temperature: 38 }
      },
      tenantUsage: {
        'Airtel': {
          totalUsage: 580,
          sources: { grid: 150, generator: 380, solar: 35, battery: 15 },
          peakHours: '19:00-23:00',
          monthlyConsumption: 17400
        },
        'Access Bank': {
          totalUsage: 220,
          sources: { grid: 60, generator: 140, solar: 15, battery: 5 },
          peakHours: '08:00-17:00',
          monthlyConsumption: 6600
        }
      }
    },
    {
      id: 'KN-001-NT',
      name: 'Kano Central Site',
      region: 'Kano',
      lat: 12.0022,
      lng: 8.5920,
      status: 'online',
      uptime: 98.7,
      tenants: ['MTN', 'GLO'],
      lastUpdate: '3 mins ago',
      alerts: 1,
      energySource: 'grid',
      batterySOC: 78,
      energySources: {
        grid: { capacity: 1100, status: 'stable', uptime: 97.8 },
        generator: { capacity: 650, status: 'standby', fuelLevel: 78, runtime: 3.8 },
        solar: { capacity: 280, status: 'active', efficiency: 21, output: 250 },
        battery: { capacity: 190, status: 'standby', soc: 78, temperature: 30 }
      },
      tenantUsage: {
        'MTN': {
          totalUsage: 420,
          sources: { grid: 310, generator: 35, solar: 60, battery: 15 },
          peakHours: '18:00-22:00',
          monthlyConsumption: 12600
        },
        'GLO': {
          totalUsage: 350,
          sources: { grid: 260, generator: 30, solar: 50, battery: 10 },
          peakHours: '17:00-21:00',
          monthlyConsumption: 10500
        }
      }
    },
    {
      id: 'PH-001-NT',
      name: 'Port Harcourt GRA Site',
      region: 'Port Harcourt',
      lat: 4.8156,
      lng: 7.0498,
      status: 'warning',
      uptime: 97.1,
      tenants: ['MTN', 'Heritage Bank'],
      lastUpdate: '8 mins ago',
      alerts: 3,
      energySource: 'battery',
      batterySOC: 45,
      energySources: {
        grid: { capacity: 900, status: 'intermittent', uptime: 78.5 },
        generator: { capacity: 800, status: 'active', fuelLevel: 42, runtime: 12.3 },
        solar: { capacity: 220, status: 'limited', efficiency: 19, output: 180 },
        battery: { capacity: 250, status: 'discharging', soc: 45, temperature: 35 }
      },
      tenantUsage: {
        'MTN': {
          totalUsage: 380,
          sources: { grid: 180, generator: 140, solar: 40, battery: 20 },
          peakHours: '18:00-22:00',
          monthlyConsumption: 11400
        },
        'Heritage Bank': {
          totalUsage: 160,
          sources: { grid: 80, generator: 60, solar: 15, battery: 5 },
          peakHours: '08:00-17:00',
          monthlyConsumption: 4800
        }
      }
    },
    {
      id: 'EN-001-NT',
      name: 'Enugu Central Site',
      region: 'Enugu',
      lat: 6.2649,
      lng: 7.3782,
      status: 'online',
      uptime: 98.5,
      tenants: ['MTN', 'GLO'],
      lastUpdate: '4 mins ago',
      alerts: 0,
      energySource: 'solar',
      batterySOC: 88,
      energySources: {
        grid: { capacity: 1000, status: 'stable', uptime: 96.8 },
        generator: { capacity: 700, status: 'standby', fuelLevel: 88, runtime: 2.1 },
        solar: { capacity: 350, status: 'active', efficiency: 23, output: 320 },
        battery: { capacity: 200, status: 'charging', soc: 88, temperature: 27 }
      },
      tenantUsage: {
        'MTN': {
          totalUsage: 400,
          sources: { grid: 220, generator: 30, solar: 120, battery: 30 },
          peakHours: '18:00-22:00',
          monthlyConsumption: 12000
        },
        'GLO': {
          totalUsage: 340,
          sources: { grid: 190, generator: 25, solar: 100, battery: 25 },
          peakHours: '17:00-21:00',
          monthlyConsumption: 10200
        }
      }
    },
    {
      id: 'IBD-001-NT',
      name: 'Ibadan Central Site',
      region: 'Ibadan',
      lat: 7.3775,
      lng: 3.9470,
      status: 'offline',
      uptime: 0,
      tenants: ['Airtel', 'First Bank'],
      lastUpdate: '45 mins ago',
      alerts: 8,
      energySource: 'generator',
      fuelLevel: 5,
      energySources: {
        grid: { capacity: 800, status: 'failed', uptime: 0 },
        generator: { capacity: 600, status: 'failed', fuelLevel: 5, runtime: 0 },
        solar: { capacity: 180, status: 'inactive', efficiency: 0, output: 0 },
        battery: { capacity: 120, status: 'depleted', soc: 2, temperature: 42 }
      },
      tenantUsage: {
        'Airtel': {
          totalUsage: 0,
          sources: { grid: 0, generator: 0, solar: 0, battery: 0 },
          peakHours: 'N/A',
          monthlyConsumption: 0
        },
        'First Bank': {
          totalUsage: 0,
          sources: { grid: 0, generator: 0, solar: 0, battery: 0 },
          peakHours: 'N/A',
          monthlyConsumption: 0
        }
      }
    }
  ];

  const regions = [
    'Lagos', 'Abuja', 'Kano', 'Port Harcourt', 'Enugu', 'Ibadan'
  ];

  const tenants = [
    'MTN', 'GLO', 'Airtel', '9Mobile', 'First Bank', 'UBA', 'Zenith Bank', 'Access Bank', 'Heritage Bank'
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return '#22c55e';
      case 'warning': return '#eab308';
      case 'critical': return '#f97316';
      case 'offline': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return 'ri-checkbox-circle-fill';
      case 'warning': return 'ri-error-warning-fill';
      case 'critical': return 'ri-alert-fill';
      case 'offline': return 'ri-close-circle-fill';
      default: return 'ri-question-fill';
    }
  };

  const getEnergySourceIcon = (source: string) => {
    switch (source) {
      case 'grid': return 'ri-plug-line';
      case 'generator': return 'ri-gas-station-line';
      case 'solar': return 'ri-sun-line';
      case 'battery': return 'ri-battery-line';
      default: return 'ri-flashlight-line';
    }
  };

  const getEnergyStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'stable': case 'active': case 'charging': return 'text-green-600 bg-green-50 border-green-200';
      case 'standby': case 'limited': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'unstable': case 'intermittent': case 'discharging': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'failed': case 'critical': case 'depleted': case 'inactive': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const filteredSites = sites.filter(site => {
    const matchesRegion = filters.region === 'all' || site.region === filters.region;
    const matchesStatus = filters.status === 'all' || site.status === filters.status;
    const matchesTenant = filters.tenant === 'all' || site.tenants.includes(filters.tenant);
    const matchesEnergySource = filters.energySource === 'all' || site.energySource === filters.energySource;
    const matchesSearch = searchQuery === '' || 
      site.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      site.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesRegion && matchesStatus && matchesTenant && matchesEnergySource && matchesSearch;
  });

  const handleSiteClick = (site: Site) => {
    setSelectedSite(site);
    setShowSiteDetails(true);
  };

  const handleTenantClick = (tenantName: string) => {
    setSelectedTenant(tenantName);
    setShowTenantUsage(true);
  };

  const siteCounts = {
    total: sites.length,
    online: sites.filter(s => s.status === 'online').length,
    warning: sites.filter(s => s.status === 'warning').length,
    critical: sites.filter(s => s.status === 'critical').length,
    offline: sites.filter(s => s.status === 'offline').length
  };

  const alertCounts = sites.reduce((sum, site) => sum + site.alerts, 0);

  // Function to convert lat/lng to map coordinates
  const convertToMapCoordinates = (lat: number, lng: number) => {
    // Nigeria bounds: North: 13.9°, South: 4.3°, East: 14.7°, West: 2.7°
    const bounds = {
      north: 13.9,
      south: 4.3,
      east: 14.7,
      west: 2.7
    };
    
    const x = ((lng - bounds.west) / (bounds.east - bounds.west)) * 100;
    const y = ((bounds.north - lat) / (bounds.north - bounds.south)) * 100;
    
    return {
      x: Math.max(5, Math.min(95, x)),
      y: Math.max(5, Math.min(95, y))
    };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Site Map View</h1>
          <p className="text-gray-600">Geographic overview of all telecom tower sites</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex bg-white border border-gray-200 rounded-lg">
            <button
              onClick={() => setViewMode('map')}
              className={`px-4 py-2 text-sm font-medium rounded-l-lg transition-colors whitespace-nowrap ${
                viewMode === 'map' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ri-map-2-line mr-2"></i>
              Map View
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 text-sm font-medium rounded-r-lg transition-colors whitespace-nowrap ${
                viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ri-list-check mr-2"></i>
              List View
            </button>
          </div>
          <button className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors whitespace-nowrap flex items-center space-x-2">
            <i className="ri-refresh-line"></i>
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <i className="ri-building-line text-blue-600 w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Total Sites</p>
              <p className="text-2xl font-bold text-gray-900">{siteCounts.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <i className="ri-checkbox-circle-fill text-green-600 w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Online</p>
              <p className="text-2xl font-bold text-green-600">{siteCounts.online}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <i className="ri-error-warning-fill text-yellow-600 w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Warning</p>
              <p className="text-2xl font-bold text-yellow-600">{siteCounts.warning}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <i className="ri-alert-fill text-red-600 w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Critical</p>
              <p className="text-2xl font-bold text-red-600">{siteCounts.critical}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="p-2 bg-gray-100 rounded-lg">
              <i className="ri-alarm-warning-line text-gray-600 w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Total Alerts</p>
              <p className="text-2xl font-bold text-gray-900">{alertCounts}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex items-center space-x-4">
            <div>
              <input
                type="text"
                placeholder="Search sites..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-64"
              />
            </div>
            <div>
              <select
                value={filters.region}
                onChange={(e) => setFilters(prev => ({ ...prev, region: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
              >
                <option value="all">All Regions</option>
                <option value="Lagos">Lagos</option>
                <option value="Abuja">Abuja</option>
                <option value="Kano">Kano</option>
                <option value="Port Harcourt">Port Harcourt</option>
                <option value="Enugu">Enugu</option>
                <option value="Ibadan">Ibadan</option>
              </select>
            </div>
            <div>
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
              >
                <option value="all">All Status</option>
                <option value="online">Online</option>
                <option value="warning">Warning</option>
                <option value="critical">Critical</option>
                <option value="offline">Offline</option>
              </select>
            </div>
            <div>
              <select
                value={filters.tenant}
                onChange={(e) => setFilters(prev => ({ ...prev, tenant: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
              >
                <option value="all">All Tenants</option>
                <option value="MTN">MTN</option>
                <option value="GLO">GLO</option>
                <option value="Airtel">Airtel</option>
                <option value="9Mobile">9Mobile</option>
                <option value="First Bank">First Bank</option>
                <option value="UBA">UBA</option>
                <option value="Zenith Bank">Zenith Bank</option>
                <option value="Access Bank">Access Bank</option>
                <option value="Heritage Bank">Heritage Bank</option>
              </select>
            </div>
            <div>
              <select
                value={filters.energySource}
                onChange={(e) => setFilters(prev => ({ ...prev, energySource: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
              >
                <option value="all">All Energy Sources</option>
                <option value="grid">Grid Power</option>
                <option value="generator">Generator</option>
                <option value="solar">Solar</option>
                <option value="battery">Battery</option>
              </select>
            </div>
          </div>
          
          <div className="text-sm text-gray-600">
            Showing {filteredSites.length} of {sites.length} sites
          </div>
        </div>
      </div>

      {/* Main Content */}
      {viewMode === 'map' ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Map Container */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="h-96 bg-gradient-to-br from-green-50 to-blue-50 rounded-lg relative overflow-hidden border-2 border-green-200">
                {/* Nigeria Map SVG Background */}
                <svg 
                  className="absolute inset-0 w-full h-full" 
                  viewBox="0 0 400 300" 
                  preserveAspectRatio="xMidYMid meet"
                >
                  {/* Nigeria country outline */}
                  <path 
                    d="M 60 120 L 80 100 L 120 95 L 160 90 L 200 85 L 240 90 L 280 95 L 320 105 L 340 125 L 350 150 L 345 180 L 330 200 L 310 215 L 280 225 L 240 230 L 200 235 L 160 230 L 120 225 L 90 210 L 70 190 L 55 165 L 60 140 Z" 
                    fill="rgba(34, 197, 94, 0.1)" 
                    stroke="#22c55e" 
                    strokeWidth="2"
                  />
                  
                  {/* Nigeria label */}
                  <text x="200" y="50" textAnchor="middle" className="text-lg font-bold fill-green-800">
                    NIGERIA
                  </text>
                  
                  {/* State/City labels */}
                  <text x="100" y="180" textAnchor="middle" className="text-sm font-semibold fill-green-700">
                    Lagos
                  </text>
                  <text x="220" y="130" textAnchor="middle" className="text-sm font-semibold fill-green-700">
                    Abuja
                  </text>
                  <text x="280" y="110" textAnchor="middle" className="text-sm font-semibold fill-green-700">
                    Kano
                  </text>
                  <text x="280" y="200" textAnchor="middle" className="text-sm font-semibold fill-green-700">
                    Port Harcourt
                  </text>
                  <text x="240" y="170" textAnchor="middle" className="text-sm font-semibold fill-green-700">
                    Enugu
                  </text>
                  <text x="150" y="155" textAnchor="middle" className="text-sm font-semibold fill-green-700">
                    Ibadan
                  </text>
                </svg>

                {/* Site Markers */}
                {filteredSites.map((site) => {
                  const coords = convertToMapCoordinates(site.lat, site.lng);
                  
                  return (
                    <div
                      key={site.id}
                      className="absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 group z-10"
                      style={{ 
                        left: `${coords.x}%`, 
                        top: `${coords.y}%` 
                      }}
                      onClick={() => handleSiteClick(site)}
                    >
                      {/* Site Marker Circle */}
                      <div 
                        className="w-6 h-6 rounded-full border-3 border-white shadow-lg transition-all duration-200 hover:scale-125 hover:shadow-xl flex items-center justify-center"
                        style={{ backgroundColor: getStatusColor(site.status) }}
                      >
                        <i className={`${getStatusIcon(site.status)} text-white text-xs`}></i>
                      </div>
                      
                      {/* Site Info Tooltip */}
                      <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-90 text-white text-xs px-3 py-2 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-20 min-w-max">
                        <div className="font-semibold">{site.name}</div>
                        <div className="text-gray-300">{site.region} • {site.uptime}% uptime</div>
                        <div className="flex items-center space-x-1 mt-1">
                          <i className={`${getEnergySourceIcon(site.energySource)} text-xs`}></i>
                          <span className="capitalize">{site.energySource}</span>
                          {site.alerts > 0 && (
                            <span className="bg-red-500 text-white text-xs px-1 py-0.5 rounded ml-2">
                              {site.alerts} alerts
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">Click for details</div>
                      </div>
                      
                      {/* Pulse animation for critical sites */}
                      {site.status === 'critical' && (
                        <div 
                          className="absolute inset-0 rounded-full animate-ping"
                          style={{ backgroundColor: getStatusColor(site.status) }}
                        ></div>
                      )}
                    </div>
                  );
                })}

                {/* Map Controls */}
                <div className="absolute top-4 right-4 flex flex-col space-y-2 z-30">
                  <button 
                    className="bg-white shadow-lg rounded-lg p-2 hover:bg-gray-50 transition-colors"
                    title="Center Map"
                  >
                    <i className="ri-home-4-line text-gray-600"></i>
                  </button>
                  <button 
                    className="bg-white shadow-lg rounded-lg p-2 hover:bg-gray-50 transition-colors"
                    title="Refresh Map"
                  >
                    <i className="ri-refresh-line text-gray-600"></i>
                  </button>
                </div>

                {/* Map Attribution */}
                <div className="absolute bottom-2 right-2 text-xs text-gray-500 bg-white bg-opacity-75 px-2 py-1 rounded">
                  Nigeria Telecom Sites
                </div>
              </div>
              
              {/* Map Legend */}
              <div className="mt-4 flex items-center justify-center space-x-6">
                {[
                  { status: 'online', label: 'Online', count: siteCounts.online },
                  { status: 'warning', label: 'Warning', count: siteCounts.warning },
                  { status: 'critical', label: 'Critical', count: siteCounts.critical },
                  { status: 'offline', label: 'Offline', count: siteCounts.offline }
                ].map(item => (
                  <div key={item.status} className="flex items-center space-x-2">
                    <div 
                      className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: getStatusColor(item.status) }}
                    ></div>
                    <span className="text-sm text-gray-600">{item.label} ({item.count})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Site List Sidebar */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Sites</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredSites.map(site => (
                <div
                  key={site.id}
                  className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => handleSiteClick(site)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900 text-sm">{site.name}</span>
                    <i className={`${getStatusIcon(site.status)} text-sm`} style={{ color: getStatusColor(site.status) }}></i>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <span>{site.region}</span>
                    <span>{site.uptime}% uptime</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center space-x-1">
                      <i className={`${getEnergySourceIcon(site.energySource)} text-xs text-gray-500`}></i>
                      <span className="text-xs text-gray-500">{site.energySource}</span>
                    </div>
                    {site.alerts > 0 && (
                      <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full">
                        {site.alerts} alerts
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Site</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Region</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Uptime</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Energy</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tenants</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Alerts</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredSites.map(site => (
                  <tr key={site.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{site.name}</div>
                        <div className="text-sm text-gray-500">{site.id}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <i className={`${getStatusIcon(site.status)} text-sm`} style={{ color: getStatusColor(site.status) }}></i>
                        <span className="text-sm capitalize">{site.status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{site.region}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{site.uptime}%</div>
                      <div className="text-xs text-gray-500">{site.lastUpdate}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <i className={`${getEnergySourceIcon(site.energySource)} text-sm text-gray-500`}></i>
                        <span className="text-sm text-gray-900 capitalize">{site.energySource}</span>
                      </div>
                      {site.fuelLevel && (
                        <div className="text-xs text-gray-500">Fuel: {site.fuelLevel}%</div>
                      )}
                      {site.batterySOC && (
                        <div className="text-xs text-gray-500">Battery: {site.batterySOC}%</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {site.tenants.slice(0, 2).map(tenant => (
                          <span key={tenant} className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full">
                            {tenant}
                          </span>
                        ))}
                        {site.tenants.length > 2 && (
                          <span className="text-xs text-gray-500">+{site.tenants.length - 2} more</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {site.alerts > 0 ? (
                        <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-medium">
                          {site.alerts} alerts
                        </span>
                      ) : (
                        <span className="text-xs text-gray-500">No alerts</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleSiteClick(site)}
                        className="text-blue-600 hover:text-blue-800 transition-colors mr-3"
                      >
                        <i className="ri-eye-line w-4 h-4 flex items-center justify-center"></i>
                      </button>
                      <button
                        onClick={() => handleZoomToSite(site)}
                        className="text-gray-600 hover:text-gray-800 transition-colors"
                      >
                        <i className="ri-map-pin-line w-4 h-4 flex items-center justify-center"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Enhanced Site Details Modal */}
      {showSiteDetails && selectedSite && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedSite.name}</h3>
                  <p className="text-sm text-gray-600">{selectedSite.id} • {selectedSite.region}</p>
                </div>
                <button
                  onClick={() => setShowSiteDetails(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Status Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <i className={`${getStatusIcon(selectedSite.status)} text-2xl`} style={{ color: getStatusColor(selectedSite.status) }}></i>
                    <div>
                      <div className="text-sm text-gray-600">Status</div>
                      <div className="font-semibold text-gray-900 capitalize">{selectedSite.status}</div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <i className="ri-time-line text-2xl text-blue-600"></i>
                    <div>
                      <div className="text-sm text-gray-600">Uptime</div>
                      <div className="font-semibold text-gray-900">{selectedSite.uptime}%</div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <i className={`${getEnergySourceIcon(selectedSite.energySource)} text-2xl text-green-600`}></i>
                    <div>
                      <div className="text-sm text-gray-600">Primary Source</div>
                      <div className="font-semibold text-gray-900 capitalize">{selectedSite.energySource}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* All Energy Sources with Large Icons */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Energy Sources Status</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Grid Power */}
                  <div className="bg-white border-2 border-gray-200 rounded-xl p-6 text-center hover:shadow-lg transition-shadow">
                    <div className="flex justify-center mb-4">
                      <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                        <i className="ri-plug-line text-3xl text-blue-600"></i>
                      </div>
                    </div>
                    <h5 className="font-semibold text-gray-900 mb-2">Grid Power</h5>
                    <div className="space-y-2">
                      <div className="text-2xl font-bold text-blue-600">{selectedSite.energySources.grid.capacity}kW</div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getEnergyStatusColor(selectedSite.energySources.grid.status)}`}>
                        {selectedSite.energySources.grid.status}
                      </div>
                      <div className="text-sm text-gray-600">Uptime: {selectedSite.energySources.grid.uptime}%</div>
                    </div>
                  </div>

                  {/* Generator */}
                  <div className="bg-white border-2 border-gray-200 rounded-xl p-6 text-center hover:shadow-lg transition-shadow">
                    <div className="flex justify-center mb-4">
                      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                        <i className="ri-gas-station-line text-3xl text-red-600"></i>
                      </div>
                    </div>
                    <h5 className="font-semibold text-gray-900 mb-2">Generator</h5>
                    <div className="space-y-2">
                      <div className="text-2xl font-bold text-red-600">{selectedSite.energySources.generator.capacity}kW</div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getEnergyStatusColor(selectedSite.energySources.generator.status)}`}>
                        {selectedSite.energySources.generator.status}
                      </div>
                      <div className="text-sm text-gray-600">Fuel: {selectedSite.energySources.generator.fuelLevel}%</div>
                      <div className="text-sm text-gray-600">Runtime: {selectedSite.energySources.generator.runtime}h</div>
                    </div>
                  </div>

                  {/* Solar Power */}
                  <div className="bg-white border-2 border-gray-200 rounded-xl p-6 text-center hover:shadow-lg transition-shadow">
                    <div className="flex justify-center mb-4">
                      <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center">
                        <i className="ri-sun-line text-3xl text-yellow-600"></i>
                      </div>
                    </div>
                    <h5 className="font-semibold text-gray-900 mb-2">Solar Power</h5>
                    <div className="space-y-2">
                      <div className="text-2xl font-bold text-yellow-600">{selectedSite.energySources.solar.capacity}kW</div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getEnergyStatusColor(selectedSite.energySources.solar.status)}`}>
                        {selectedSite.energySources.solar.status}
                      </div>
                      <div className="text-sm text-gray-600">Output: {selectedSite.energySources.solar.output}kW</div>
                      <div className="text-sm text-gray-600">Efficiency: {selectedSite.energySources.solar.efficiency}%</div>
                    </div>
                  </div>

                  {/* Battery */}
                  <div className="bg-white border-2 border-gray-200 rounded-xl p-6 text-center hover:shadow-lg transition-shadow">
                    <div className="flex justify-center mb-4">
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                        <i className="ri-battery-charge-line text-3xl text-green-600"></i>
                      </div>
                    </div>
                    <h5 className="font-semibold text-gray-900 mb-2">Battery</h5>
                    <div className="space-y-2">
                      <div className="text-2xl font-bold text-green-600">{selectedSite.energySources.battery.capacity}kW</div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getEnergyStatusColor(selectedSite.energySources.battery.status)}`}>
                        {selectedSite.energySources.battery.status}
                      </div>
                      <div className="text-sm text-gray-600">SOC: {selectedSite.energySources.battery.soc}%</div>
                      <div className="text-sm text-gray-600">Temp: {selectedSite.energySources.battery.temperature}°C</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tenants with Click Functionality */}
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Tenants & Usage</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {selectedSite.tenants.map(tenant => {
                    const usage = selectedSite.tenantUsage[tenant];
                    const totalUsage = usage?.totalUsage || 0;
                    return (
                      <div
                        key={tenant}
                        onClick={() => handleTenantClick(tenant)}
                        className="bg-blue-50 border border-blue-200 rounded-lg p-4 cursor-pointer hover:bg-blue-100 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-semibold text-blue-900">{tenant}</span>
                          <i className="ri-arrow-right-s-line text-blue-600"></i>
                        </div>
                        <div className="space-y-2">
                          <div className="text-2xl font-bold text-blue-800">{totalUsage}kW</div>
                          <div className="text-sm text-blue-700">Total Usage</div>
                          <div className="text-xs text-blue-600">Peak: {usage?.peakHours || 'N/A'}</div>
                          <div className="text-xs text-blue-600">Monthly: {usage?.monthlyConsumption?.toLocaleString() || 0} kWh</div>
                        </div>
                        <div className="mt-3 text-xs text-blue-700 font-medium">
                          Click for detailed breakdown
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Alerts */}
              {selectedSite.alerts > 0 && (
                <div className="mb-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">Alerts</h4>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <i className="ri-alarm-warning-line text-red-600"></i>
                      <span className="text-red-800 font-medium">{selectedSite.alerts} active alerts</span>
                    </div>
                    <p className="text-sm text-red-700 mt-2">
                      This site requires immediate attention. Click "View Alerts" for detailed information.
                    </p>
                  </div>
                </div>
              )}

              {/* Location */}
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Location</h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Latitude:</span>
                      <span className="font-mono text-gray-900 ml-2">{selectedSite.lat}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Longitude:</span>
                      <span className="font-mono text-gray-900 ml-2">{selectedSite.lng}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                {selectedSite.alerts > 0 && (
                  <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap">
                    View Alerts
                  </button>
                )}
                <button 
                  onClick={() => handleZoomToSite(selectedSite)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                >
                  View on Map
                </button>
                <button
                  onClick={() => setShowSiteDetails(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tenant Usage Details Modal */}
      {showTenantUsage && selectedTenant && selectedSite && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedTenant} Usage Details</h3>
                  <p className="text-sm text-gray-600">{selectedSite.name} • {selectedSite.region}</p>
                </div>
                <button
                  onClick={() => setShowTenantUsage(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {(() => {
                const usage = selectedSite.tenantUsage[selectedTenant];
                if (!usage) return <div>No usage data available</div>;
                
                return (
                  <>
                    {/* Usage Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <div className="text-2xl font-bold text-blue-600">{usage.totalUsage}kW</div>
                        <div className="text-sm text-blue-700">Current Total Usage</div>
                      </div>
                      <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                        <div className="text-2xl font-bold text-green-600">{usage.monthlyConsumption.toLocaleString()}</div>
                        <div className="text-sm text-green-700">Monthly Consumption (kWh)</div>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                        <div className="text-lg font-bold text-purple-600">{usage.peakHours}</div>
                        <div className="text-sm text-purple-700">Peak Usage Hours</div>
                      </div>
                    </div>

                    {/* Energy Sources Breakdown */}
                    <div className="mb-8">
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">Energy Sources Breakdown</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Grid Usage */}
                        <div className="bg-white border-2 border-blue-200 rounded-xl p-4 text-center">
                          <div className="flex justify-center mb-3">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                              <i className="ri-plug-line text-2xl text-blue-600"></i>
                            </div>
                          </div>
                          <div className="text-xl font-bold text-blue-600">{usage.sources.grid}kW</div>
                          <div className="text-sm text-gray-600">Grid Power</div>
                          <div className="text-xs text-gray-500 mt-1">
                            {Math.round((usage.sources.grid / usage.totalUsage) * 100)}% of total
                          </div>
                        </div>

                        {/* Generator Usage */}
                        <div className="bg-white border-2 border-red-200 rounded-xl p-4 text-center">
                          <div className="flex justify-center mb-3">
                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                              <i className="ri-gas-station-line text-2xl text-red-600"></i>
                            </div>
                          </div>
                          <div className="text-xl font-bold text-red-600">{usage.sources.generator}kW</div>
                          <div className="text-sm text-gray-600">Generator</div>
                          <div className="text-xs text-gray-500 mt-1">
                            {Math.round((usage.sources.generator / usage.totalUsage) * 100)}% of total
                          </div>
                        </div>

                        {/* Solar Usage */}
                        <div className="bg-white border-2 border-yellow-200 rounded-xl p-4 text-center">
                          <div className="flex justify-center mb-3">
                            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                              <i className="ri-sun-line text-2xl text-yellow-600"></i>
                            </div>
                          </div>
                          <div className="text-xl font-bold text-yellow-600">{usage.sources.solar}kW</div>
                          <div className="text-sm text-gray-600">Solar Power</div>
                          <div className="text-xs text-gray-500 mt-1">
                            {Math.round((usage.sources.solar / usage.totalUsage) * 100)}% of total
                          </div>
                        </div>

                        {/* Battery Usage */}
                        <div className="bg-white border-2 border-green-200 rounded-xl p-4 text-center">
                          <div className="flex justify-center mb-3">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                              <i className="ri-battery-charge-line text-2xl text-green-600"></i>
                            </div>
                          </div>
                          <div className="text-xl font-bold text-green-600">{usage.sources.battery}kW</div>
                          <div className="text-sm text-gray-600">Battery</div>
                          <div className="text-xs text-gray-500 mt-1">
                            {Math.round((usage.sources.battery / usage.totalUsage) * 100)}% of total
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Visual Usage Distribution */}
                    <div className="mb-8">
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">Usage Distribution</h4>
                      <div className="bg-gray-50 p-6 rounded-lg">
                        <div className="h-8 bg-gray-200 rounded-full overflow-hidden flex mb-4">
                          <div 
                            className="bg-blue-500 h-full"
                            style={{ width: `${(usage.sources.grid / usage.totalUsage) * 100}%` }}
                            title={`Grid: ${usage.sources.grid}kW`}
                          ></div>
                          <div 
                            className="bg-red-500 h-full"
                            style={{ width: `${(usage.sources.generator / usage.totalUsage) * 100}%` }}
                            title={`Generator: ${usage.sources.generator}kW`}
                          ></div>
                          <div 
                            className="bg-yellow-500 h-full"
                            style={{ width: `${(usage.sources.solar / usage.totalUsage) * 100}%` }}
                            title={`Solar: ${usage.sources.solar}kW`}
                          ></div>
                          <div 
                            className="bg-green-500 h-full"
                            style={{ width: `${(usage.sources.battery / usage.totalUsage) * 100}%` }}
                            title={`Battery: ${usage.sources.battery}kW`}
                          ></div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                            <span>Grid ({Math.round((usage.sources.grid / usage.totalUsage) * 100)}%)</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                            <span>Generator ({Math.round((usage.sources.generator / usage.totalUsage) * 100)}%)</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                            <span>Solar ({Math.round((usage.sources.solar / usage.totalUsage) * 100)}%)</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <span>Battery ({Math.round((usage.sources.battery / usage.totalUsage) * 100)}%)</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Usage Insights */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                      <h5 className="font-semibold text-blue-900 mb-2">Usage Insights</h5>
                      <ul className="space-y-1 text-sm text-blue-800">
                        <li>• Primary energy source: {Object.entries(usage.sources).reduce((a, b) => usage.sources[a[0] as keyof typeof usage.sources] > usage.sources[b[0] as keyof typeof usage.sources] ? a : b)[0]}</li>
                        <li>• Peak usage during: {usage.peakHours}</li>
                        <li>• Monthly consumption trend: {usage.monthlyConsumption > 10000 ? 'High' : usage.monthlyConsumption > 5000 ? 'Medium' : 'Low'}</li>
                        <li>• Renewable energy usage: {Math.round(((usage.sources.solar + usage.sources.battery) / usage.totalUsage) * 100)}%</li>
                      </ul>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                      <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap">
                        Export Usage Report
                      </button>
                      <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
                        View Historical Data
                      </button>
                      <button
                        onClick={() => setShowTenantUsage(false)}
                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap"
                      >
                        Close
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
