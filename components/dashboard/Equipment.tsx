'use client';

import { useState, useCallback } from 'react';

interface Equipment {
  id: string;
  name: string;
  type: 'generator' | 'battery' | 'solar' | 'hvac' | 'rectifier' | 'ups' | 'tower' | 'antenna';
  siteId: string;
  siteName: string;
  region: string;
  status: 'operational' | 'maintenance' | 'fault' | 'offline';
  manufacturer: string;
  model: string;
  serialNumber: string;
  installDate: string;
  lastMaintenance: string;
  nextMaintenance: string;
  operatingHours: number;
  specifications: {
    capacity?: string;
    voltage?: string;
    frequency?: string;
    efficiency?: number;
    powerRating?: string;
    fuelType?: string;
    batteryType?: string;
    coolingType?: string;
  };
  monitoring: {
    temperature?: number;
    voltage?: number;
    current?: number;
    power?: number;
    fuelLevel?: number;
    batterySOC?: number;
    efficiency?: number;
    runtime?: number;
  };
  maintenance: {
    lastService: string;
    nextService: string;
    serviceType: string;
    technician: string;
    notes: string;
  };
  alerts: number;
  warranty: {
    provider: string;
    expiryDate: string;
    coverage: string;
  };
}

interface MaintenanceRecord {
  id: string;
  equipmentId: string;
  date: string;
  type: 'preventive' | 'corrective' | 'emergency' | 'inspection';
  description: string;
  technician: string;
  duration: number;
  cost: number;
  partsUsed: string[];
  status: 'completed' | 'scheduled' | 'in-progress' | 'cancelled';
  nextScheduled?: string;
}

export default function Equipment() {
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [showAddEquipmentModal, setShowAddEquipmentModal] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedSite, setSelectedSite] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Equipment data
  const equipment: Equipment[] = [
    {
      id: 'GEN-LAG-001',
      name: 'Primary Generator',
      type: 'generator',
      siteId: 'LAG-001-NT',
      siteName: 'Lagos Ikeja Site',
      region: 'South-West',
      status: 'operational',
      manufacturer: 'Caterpillar',
      model: '3512B',
      serialNumber: 'CAT3512B-001',
      installDate: '2022-03-15',
      lastMaintenance: '2024-01-10',
      nextMaintenance: '2024-04-10',
      operatingHours: 3245,
      specifications: {
        capacity: '1250kVA',
        voltage: '415V',
        frequency: '50Hz',
        fuelType: 'Diesel',
        efficiency: 92
      },
      monitoring: {
        temperature: 78,
        voltage: 415,
        current: 850,
        power: 750,
        fuelLevel: 85,
        efficiency: 91.5,
        runtime: 2.5
      },
      maintenance: {
        lastService: '2024-01-10',
        nextService: '2024-04-10',
        serviceType: 'Preventive Maintenance',
        technician: 'John Doe',
        notes: 'Oil change and filter replacement completed'
      },
      alerts: 1,
      warranty: {
        provider: 'Caterpillar Inc.',
        expiryDate: '2025-03-15',
        coverage: 'Full warranty including parts and labor'
      }
    },
    {
      id: 'BAT-LAG-001',
      name: 'Battery Bank A',
      type: 'battery',
      siteId: 'LAG-001-NT',
      siteName: 'Lagos Ikeja Site',
      region: 'South-West',
      status: 'operational',
      manufacturer: 'Exide',
      model: 'PowerSafe SBS190F',
      serialNumber: 'EXI-SBS190F-001',
      installDate: '2022-03-15',
      lastMaintenance: '2023-12-20',
      nextMaintenance: '2024-06-20',
      operatingHours: 8760,
      specifications: {
        capacity: '190Ah',
        voltage: '12V',
        batteryType: 'VRLA',
        efficiency: 95
      },
      monitoring: {
        temperature: 28,
        voltage: 12.8,
        batterySOC: 88,
        current: 45
      },
      maintenance: {
        lastService: '2023-12-20',
        nextService: '2024-06-20',
        serviceType: 'Battery Test & Cleaning',
        technician: 'Jane Smith',
        notes: 'Battery performance within normal parameters'
      },
      alerts: 0,
      warranty: {
        provider: 'Exide Technologies',
        expiryDate: '2024-03-15',
        coverage: 'Battery replacement warranty'
      }
    },
    {
      id: 'SOL-ABJ-001',
      name: 'Solar Array A',
      type: 'solar',
      siteId: 'ABJ-001-NT',
      siteName: 'Abuja Central Site',
      region: 'North-Central',
      status: 'operational',
      manufacturer: 'Jinko Solar',
      model: 'JKM540M-7RL3-TV',
      serialNumber: 'JKS540M-001',
      installDate: '2023-01-20',
      lastMaintenance: '2024-01-05',
      nextMaintenance: '2024-04-05',
      operatingHours: 4380,
      specifications: {
        capacity: '25kW',
        voltage: '600V',
        efficiency: 21
      },
      monitoring: {
        temperature: 45,
        voltage: 580,
        current: 42,
        power: 18.5,
        efficiency: 19.8
      },
      maintenance: {
        lastService: '2024-01-05',
        nextService: '2024-04-05',
        serviceType: 'Panel Cleaning & Inspection',
        technician: 'Mike Johnson',
        notes: 'Panels cleaned, minor dust accumulation removed'
      },
      alerts: 0,
      warranty: {
        provider: 'Jinko Solar',
        expiryDate: '2028-01-20',
        coverage: '25-year performance warranty'
      }
    },
    {
      id: 'HVAC-KN-001',
      name: 'HVAC Unit 1',
      type: 'hvac',
      siteId: 'KN-001-NT',
      siteName: 'Kano Central Site',
      region: 'North-West',
      status: 'maintenance',
      manufacturer: 'Daikin',
      model: 'VRV IV-S',
      serialNumber: 'DAI-VRV4S-001',
      installDate: '2022-06-10',
      lastMaintenance: '2024-01-12',
      nextMaintenance: '2024-04-12',
      operatingHours: 5840,
      specifications: {
        capacity: '12kW',
        coolingType: 'VRF',
        efficiency: 85
      },
      monitoring: {
        temperature: 26,
        power: 8.5,
        efficiency: 82
      },
      maintenance: {
        lastService: '2024-01-12',
        nextService: '2024-04-12',
        serviceType: 'Filter Replacement',
        technician: 'Sarah Wilson',
        notes: 'Filters replaced, system operating normally'
      },
      alerts: 2,
      warranty: {
        provider: 'Daikin Industries',
        expiryDate: '2025-06-10',
        coverage: 'Parts and compressor warranty'
      }
    },
    {
      id: 'REC-PH-001',
      name: 'Rectifier System',
      type: 'rectifier',
      siteId: 'PH-001-NT',
      siteName: 'Port Harcourt GRA Site',
      region: 'South-South',
      status: 'operational',
      manufacturer: 'Emerson',
      model: 'NetSure 531',
      serialNumber: 'EMR-NS531-001',
      installDate: '2022-05-25',
      lastMaintenance: '2023-11-15',
      nextMaintenance: '2024-05-15',
      operatingHours: 6205,
      specifications: {
        capacity: '3000W',
        voltage: '48V',
        efficiency: 94
      },
      monitoring: {
        temperature: 42,
        voltage: 48.2,
        current: 58,
        power: 28,
        efficiency: 93.8
      },
      maintenance: {
        lastService: '2023-11-15',
        nextService: '2024-05-15',
        serviceType: 'System Calibration',
        technician: 'Alex Brown',
        notes: 'System calibrated and tested successfully'
      },
      alerts: 0,
      warranty: {
        provider: 'Emerson Network Power',
        expiryDate: '2025-05-25',
        coverage: 'Full system warranty'
      }
    },
    {
      id: 'UPS-EN-001',
      name: 'UPS System',
      type: 'ups',
      siteId: 'EN-001-NT',
      siteName: 'Enugu Central Site',
      region: 'South-East',
      status: 'fault',
      manufacturer: 'APC',
      model: 'Smart-UPS SRT 10kVA',
      serialNumber: 'APC-SRT10K-001',
      installDate: '2022-09-12',
      lastMaintenance: '2024-01-08',
      nextMaintenance: '2024-04-08',
      operatingHours: 4920,
      specifications: {
        capacity: '10kVA',
        voltage: '230V',
        efficiency: 96
      },
      monitoring: {
        temperature: 38,
        voltage: 228,
        current: 35,
        power: 7.8,
        batterySOC: 45,
        efficiency: 94.2
      },
      maintenance: {
        lastService: '2024-01-08',
        nextService: '2024-04-08',
        serviceType: 'Battery Replacement',
        technician: 'David Lee',
        notes: 'Battery replacement required - showing low capacity'
      },
      alerts: 3,
      warranty: {
        provider: 'Schneider Electric',
        expiryDate: '2025-09-12',
        coverage: 'UPS unit and battery warranty'
      }
    }
  ];

  // Maintenance records
  const maintenanceRecords: MaintenanceRecord[] = [
    {
      id: 'MAINT-001',
      equipmentId: 'GEN-LAG-001',
      date: '2024-01-10',
      type: 'preventive',
      description: 'Routine oil change and filter replacement',
      technician: 'John Doe',
      duration: 4,
      cost: 15000,
      partsUsed: ['Engine Oil 15W40', 'Oil Filter', 'Air Filter'],
      status: 'completed',
      nextScheduled: '2024-04-10'
    },
    {
      id: 'MAINT-002',
      equipmentId: 'HVAC-KN-001',
      date: '2024-01-15',
      type: 'corrective',
      description: 'Repair compressor fault',
      technician: 'Sarah Wilson',
      duration: 6,
      cost: 45000,
      partsUsed: ['Compressor Valve', 'Refrigerant R410A'],
      status: 'scheduled'
    },
    {
      id: 'MAINT-003',
      equipmentId: 'UPS-EN-001',
      date: '2024-01-20',
      type: 'emergency',
      description: 'Replace faulty battery bank',
      technician: 'David Lee',
      duration: 3,
      cost: 85000,
      partsUsed: ['Battery Bank 12V 100Ah x8'],
      status: 'in-progress'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'bg-green-100 text-green-800 border-green-200';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'fault': return 'bg-red-100 text-red-800 border-red-200';
      case 'offline': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'operational': return 'ri-checkbox-circle-fill text-green-600';
      case 'maintenance': return 'ri-tools-fill text-yellow-600';
      case 'fault': return 'ri-error-warning-fill text-red-600';
      case 'offline': return 'ri-close-circle-fill text-gray-600';
      default: return 'ri-question-fill text-gray-600';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'generator': return 'ri-gas-station-line';
      case 'battery': return 'ri-battery-charge-line';
      case 'solar': return 'ri-sun-line';
      case 'hvac': return 'ri-windy-line';
      case 'rectifier': return 'ri-refresh-line';
      case 'ups': return 'ri-shield-line';
      case 'tower': return 'ri-signal-tower-line';
      case 'antenna': return 'ri-radio-line';
      default: return 'ri-tools-line';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'generator': return 'bg-orange-50 border-orange-200 text-orange-700';
      case 'battery': return 'bg-green-50 border-green-200 text-green-700';
      case 'solar': return 'bg-yellow-50 border-yellow-200 text-yellow-700';
      case 'hvac': return 'bg-cyan-50 border-cyan-200 text-cyan-700';
      case 'rectifier': return 'bg-blue-50 border-blue-200 text-blue-700';
      case 'ups': return 'bg-purple-50 border-purple-200 text-purple-700';
      case 'tower': return 'bg-indigo-50 border-indigo-200 text-indigo-700';
      case 'antenna': return 'bg-pink-50 border-pink-200 text-pink-700';
      default: return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  const getMaintenanceTypeColor = (type: string) => {
    switch (type) {
      case 'preventive': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'corrective': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'emergency': return 'bg-red-100 text-red-800 border-red-200';
      case 'inspection': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleViewDetails = useCallback((equipment: Equipment) => {
    setSelectedEquipment(equipment);
    setShowDetailModal(true);
  }, []);

  const handleViewMaintenance = useCallback((equipment: Equipment) => {
    setSelectedEquipment(equipment);
    setShowMaintenanceModal(true);
  }, []);

  const filteredEquipment = equipment.filter(item => {
    const matchesType = selectedType === 'all' || item.type === selectedType;
    const matchesStatus = selectedStatus === 'all' || item.status === selectedStatus;
    const matchesSite = selectedSite === 'all' || item.siteId === selectedSite;
    const matchesSearch = searchQuery === '' || 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.manufacturer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.serialNumber.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesType && matchesStatus && matchesSite && matchesSearch;
  });

  const equipmentStats = {
    total: equipment.length,
    operational: equipment.filter(e => e.status === 'operational').length,
    maintenance: equipment.filter(e => e.status === 'maintenance').length,
    fault: equipment.filter(e => e.status === 'fault').length,
    offline: equipment.filter(e => e.status === 'offline').length,
    totalAlerts: equipment.reduce((sum, e) => sum + e.alerts, 0)
  };

  const uniqueSites = [...new Set(equipment.map(e => ({ id: e.siteId, name: e.siteName })))];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Equipment Management</h1>
          <p className="text-gray-600">Monitor and manage all site equipment across the network</p>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => setShowAddEquipmentModal(true)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition-colors whitespace-nowrap flex items-center space-x-2"
          >
            <i className="ri-add-line"></i>
            <span>Add Equipment</span>
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors whitespace-nowrap flex items-center space-x-2">
            <i className="ri-download-line"></i>
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="p-2 bg-gray-100 rounded-lg">
              <i className="ri-tools-line text-gray-600 w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Total Equipment</p>
              <p className="text-2xl font-bold text-gray-900">{equipmentStats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <i className="ri-checkbox-circle-fill text-green-600 w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Operational</p>
              <p className="text-2xl font-bold text-green-600">{equipmentStats.operational}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <i className="ri-tools-fill text-yellow-600 w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Maintenance</p>
              <p className="text-2xl font-bold text-yellow-600">{equipmentStats.maintenance}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <i className="ri-error-warning-fill text-red-600 w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Faults</p>
              <p className="text-2xl font-bold text-red-600">{equipmentStats.fault}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="p-2 bg-gray-100 rounded-lg">
              <i className="ri-close-circle-fill text-gray-600 w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Offline</p>
              <p className="text-2xl font-bold text-gray-600">{equipmentStats.offline}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <i className="ri-alarm-warning-line text-orange-600 w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Active Alerts</p>
              <p className="text-2xl font-bold text-orange-600">{equipmentStats.totalAlerts}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex items-center space-x-4">
              <div>
                <input
                  type="text"
                  placeholder="Search equipment..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
                />
              </div>
              <div>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                >
                  <option value="all">All Types</option>
                  <option value="generator">Generator</option>
                  <option value="battery">Battery</option>
                  <option value="solar">Solar</option>
                  <option value="hvac">HVAC</option>
                  <option value="rectifier">Rectifier</option>
                  <option value="ups">UPS</option>
                  <option value="tower">Tower</option>
                  <option value="antenna">Antenna</option>
                </select>
              </div>
              <div>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                >
                  <option value="all">All Status</option>
                  <option value="operational">Operational</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="fault">Fault</option>
                  <option value="offline">Offline</option>
                </select>
              </div>
              <div>
                <select
                  value={selectedSite}
                  onChange={(e) => setSelectedSite(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                >
                  <option value="all">All Sites</option>
                  {uniqueSites.map((site) => (
                    <option key={site.id} value={site.id}>{site.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Equipment Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Equipment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Site
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Specifications
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Next Maintenance
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Alerts
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredEquipment.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className={`p-2 rounded-lg border ${getTypeColor(item.type)}`}>
                        <i className={`${getTypeIcon(item.type)} text-lg`}></i>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{item.name}</div>
                        <div className="text-sm text-gray-500">{item.manufacturer} {item.model}</div>
                        <div className="text-xs text-gray-400">{item.serialNumber}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getTypeColor(item.type)}`}>
                      {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{item.siteName}</div>
                    <div className="text-sm text-gray-500">{item.region}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <i className={`${getStatusIcon(item.status)} w-4 h-4 mr-2`}></i>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(item.status)}`}>
                        {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {item.specifications.capacity && <div>Capacity: {item.specifications.capacity}</div>}
                      {item.specifications.voltage && <div>Voltage: {item.specifications.voltage}</div>}
                      {item.specifications.powerRating && <div>Power: {item.specifications.powerRating}</div>}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{new Date(item.nextMaintenance).toLocaleDateString()}</div>
                    <div className="text-sm text-gray-500">
                      {(() => {
                        const days = Math.ceil((new Date(item.nextMaintenance).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                        return days > 0 ? `in ${days} days` : `${Math.abs(days)} days overdue`;
                      })()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {item.alerts > 0 ? (
                      <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-medium">
                        {item.alerts} alerts
                      </span>
                    ) : (
                      <span className="text-xs text-gray-500">No alerts</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewDetails(item)}
                        className="text-blue-600 hover:text-blue-800 transition-colors"
                        title="View Details"
                      >
                        <i className="ri-eye-line w-4 h-4 flex items-center justify-center"></i>
                      </button>
                      <button
                        onClick={() => handleViewMaintenance(item)}
                        className="text-green-600 hover:text-green-800 transition-colors"
                        title="Maintenance"
                      >
                        <i className="ri-tools-line w-4 h-4 flex items-center justify-center"></i>
                      </button>
                      <button className="text-gray-600 hover:text-gray-800 transition-colors" title="Edit">
                        <i className="ri-edit-line w-4 h-4 flex items-center justify-center"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredEquipment.length === 0 && (
          <div className="text-center py-12">
            <i className="ri-tools-line text-gray-400 text-4xl mb-4"></i>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No equipment found</h3>
            <p className="text-gray-500">Try adjusting your search criteria or filters.</p>
          </div>
        )}
      </div>

      {/* Equipment Detail Modal */}
      {showDetailModal && selectedEquipment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-lg border ${getTypeColor(selectedEquipment.type)}`}>
                    <i className={`${getTypeIcon(selectedEquipment.type)} text-2xl`}></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{selectedEquipment.name}</h3>
                    <p className="text-sm text-gray-600">{selectedEquipment.manufacturer} {selectedEquipment.model}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Equipment ID:</span>
                      <span className="font-mono font-medium text-gray-900">{selectedEquipment.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Serial Number:</span>
                      <span className="font-mono font-medium text-gray-900">{selectedEquipment.serialNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Install Date:</span>
                      <span className="font-medium text-gray-900">{new Date(selectedEquipment.installDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Operating Hours:</span>
                      <span className="font-medium text-gray-900">{selectedEquipment.operatingHours.toLocaleString()} hrs</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(selectedEquipment.status)}`}>
                        {selectedEquipment.status.charAt(0).toUpperCase() + selectedEquipment.status.slice(1)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Current Monitoring</h4>
                  <div className="space-y-3">
                    {selectedEquipment.monitoring.temperature && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Temperature:</span>
                        <span className="font-medium text-gray-900">{selectedEquipment.monitoring.temperature}°C</span>
                      </div>
                    )}
                    {selectedEquipment.monitoring.voltage && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Voltage:</span>
                        <span className="font-medium text-gray-900">{selectedEquipment.monitoring.voltage}V</span>
                      </div>
                    )}
                    {selectedEquipment.monitoring.power && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Power:</span>
                        <span className="font-medium text-gray-900">{selectedEquipment.monitoring.power}kW</span>
                      </div>
                    )}
                    {selectedEquipment.monitoring.fuelLevel && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Fuel Level:</span>
                        <span className="font-medium text-gray-900">{selectedEquipment.monitoring.fuelLevel}%</span>
                      </div>
                    )}
                    {selectedEquipment.monitoring.batterySOC && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Battery SOC:</span>
                        <span className="font-medium text-gray-900">{selectedEquipment.monitoring.batterySOC}%</span>
                      </div>
                    )}
                    {selectedEquipment.monitoring.efficiency && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Efficiency:</span>
                        <span className="font-medium text-gray-900">{selectedEquipment.monitoring.efficiency}%</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Specifications */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Technical Specifications</h4>
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {Object.entries(selectedEquipment.specifications).map(([key, value]) => (
                      <div key={key}>
                        <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                        <span className="font-medium text-gray-900 ml-2">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Maintenance Information */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Maintenance Information</h4>
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <span className="text-gray-600">Last Service:</span>
                      <span className="font-medium text-gray-900 ml-2">{new Date(selectedEquipment.maintenance.lastService).toLocaleDateString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Next Service:</span>
                      <span className="font-medium text-gray-900 ml-2">{new Date(selectedEquipment.maintenance.nextService).toLocaleDateString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Service Type:</span>
                      <span className="font-medium text-gray-900 ml-2">{selectedEquipment.maintenance.serviceType}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Technician:</span>
                      <span className="font-medium text-gray-900 ml-2">{selectedEquipment.maintenance.technician}</span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <span className="text-gray-600">Notes:</span>
                    <p className="text-gray-900 mt-1">{selectedEquipment.maintenance.notes}</p>
                  </div>
                </div>
              </div>

              {/* Warranty Information */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Warranty Information</h4>
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <span className="text-gray-600">Provider:</span>
                      <span className="font-medium text-gray-900 ml-2">{selectedEquipment.warranty.provider}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Expiry Date:</span>
                      <span className="font-medium text-gray-900 ml-2">{new Date(selectedEquipment.warranty.expiryDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <span className="text-gray-600">Coverage:</span>
                    <p className="text-gray-900 mt-1">{selectedEquipment.warranty.coverage}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap">
                  Export Details
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
                  Schedule Maintenance
                </button>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Maintenance Modal */}
      {showMaintenanceModal && selectedEquipment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Maintenance Records</h3>
                  <p className="text-sm text-gray-600">{selectedEquipment.name} - {selectedEquipment.id}</p>
                </div>
                <button
                  onClick={() => setShowMaintenanceModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Maintenance Records Table */}
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                  <h4 className="text-lg font-semibold text-gray-900">Recent Maintenance History</h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Technician</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {maintenanceRecords
                        .filter(record => record.equipmentId === selectedEquipment.id)
                        .map((record) => (
                        <tr key={record.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(record.date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getMaintenanceTypeColor(record.type)}`}>
                              {record.type.charAt(0).toUpperCase() + record.type.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900">{record.description}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {record.technician}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {record.duration}h
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            ₦{record.cost.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              record.status === 'completed' ? 'bg-green-100 text-green-800' :
                              record.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                              record.status === 'scheduled' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 mt-6 pt-6 border-t border-gray-200">
                <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap">
                  Export Maintenance Log
                </button>
                <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap">
                  Schedule New Maintenance
                </button>
                <button
                  onClick={() => setShowMaintenanceModal(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}