
'use client';

import { useState, useCallback } from 'react';
import KPICard from '@/components/ui/KPICard';

// Existing interfaces and types
interface ZoneData {
  id: string;
  name: string;
  state: string;
  clusters: number;
  sites: number;
  uptime: number;
  energyMix: {
    grid: number;
    generator: number;
    solar: number;
    battery: number;
  };
  alerts: number;
  dieselConsumption: number;
  gridSupply: number;
  genHours: number;
}

interface RegionData {
  id: string;
  name: string;
  zones: ZoneData[];
  totalSites: number;
  avgUptime: number;
  totalEnergy: number;
  totalAlerts: number;
  totalDiesel: number;
  avgGridSupply: number;
  totalGenHours: number;
}

interface RegionalViewProps {
  onViewChange?: (view: string) => void;
}

export default function RegionalView({ onViewChange }: RegionalViewProps) {
  const [selectedRegion, setSelectedRegion] = useState('south-west');
  const [viewMode, setViewMode] = useState<'zone' | 'cluster'>('zone');
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  // NEW: Create Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createType, setCreateType] = useState<'region' | 'zone' | 'cluster'>('region');
  const [isCreating, setIsCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    type: 'region',
    parentRegion: '',
    coverage: '',
    description: '',
    coordinates: {
      lat: '',
      lng: '',
      radius: ''
    },
    capacity: '',
    energySources: [] as string[],
    tenantTypes: [] as string[],
    priority: 'medium'
  });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Existing regional data and functions
  const regionalData: Record<string, RegionData> = {
    'south-west': {
      id: 'south-west',
      name: 'South-West Region',
      totalSites: 4892,
      avgUptime: 99.1,
      totalEnergy: 892000,
      totalAlerts: 28,
      totalDiesel: 45600,
      avgGridSupply: 71.2,
      totalGenHours: 12840,
      zones: [
        { id: 'lagos', name: 'Lagos Zone', state: 'Lagos', clusters: 12, sites: 1850, uptime: 99.5, energyMix: { grid: 75, generator: 20, solar: 4, battery: 1 }, alerts: 8, dieselConsumption: 15200, gridSupply: 75.3, genHours: 3420 },
        { id: 'ogun', name: 'Ogun Zone', state: 'Ogun', clusters: 8, sites: 890, uptime: 98.9, energyMix: { grid: 68, generator: 28, solar: 3, battery: 1 }, alerts: 5, dieselConsumption: 9800, gridSupply: 68.7, genHours: 2890 },
        { id: 'oyo', name: 'Oyo Zone', state: 'Oyo', clusters: 10, sites: 1120, uptime: 99.2, energyMix: { grid: 72, generator: 24, solar: 3, battery: 1 }, alerts: 6, dieselConsumption: 11400, gridSupply: 72.1, genHours: 3190 },
        { id: 'osun', name: 'Osun Zone', state: 'Osun', clusters: 6, sites: 540, uptime: 98.7, energyMix: { grid: 65, generator: 30, solar: 4, battery: 1 }, alerts: 4, dieselConsumption: 5800, gridSupply: 65.4, genHours: 1850 },
        { id: 'ondo', name: 'Ondo Zone', state: 'Ondo', clusters: 5, sites: 342, uptime: 98.3, energyMix: { grid: 62, generator: 34, solar: 3, battery: 1 }, alerts: 3, dieselConsumption: 2900, gridSupply: 62.8, genHours: 1210 },
        { id: 'ekiti', name: 'Ekiti Zone', state: 'Ekiti', clusters: 3, sites: 150, uptime: 97.9, energyMix: { grid: 58, generator: 38, solar: 3, battery: 1 }, alerts: 2, dieselConsumption: 500, gridSupply: 58.2, genHours: 280 }
      ]
    },
    'south-east': {
      id: 'south-east',
      name: 'South-East Region',
      totalSites: 2156,
      avgUptime: 97.8,
      totalEnergy: 445000,
      totalAlerts: 34,
      totalDiesel: 38200,
      avgGridSupply: 52.4,
      totalGenHours: 8920,
      zones: [
        { id: 'anambra', name: 'Anambra Zone', state: 'Anambra', clusters: 8, sites: 620, uptime: 98.5, energyMix: { grid: 58, generator: 35, solar: 5, battery: 2 }, alerts: 7, dieselConsumption: 12100, gridSupply: 58.2, genHours: 2640 },
        { id: 'enugu', name: 'Enugu Zone', state: 'Enugu', clusters: 7, sites: 540, uptime: 97.9, energyMix: { grid: 55, generator: 38, solar: 5, battery: 2 }, alerts: 9, dieselConsumption: 10800, gridSupply: 55.1, genHours: 2380 },
        { id: 'imo', name: 'Imo Zone', state: 'Imo', clusters: 6, sites: 450, uptime: 97.2, energyMix: { grid: 48, generator: 44, solar: 6, battery: 2 }, alerts: 8, dieselConsumption: 8900, gridSupply: 48.7, genHours: 2140 },
        { id: 'abia', name: 'Abia Zone', state: 'Abia', clusters: 5, sites: 380, uptime: 97.5, energyMix: { grid: 51, generator: 41, solar: 6, battery: 2 }, alerts: 6, dieselConsumption: 4200, gridSupply: 51.3, genHours: 1450 },
        { id: 'ebonyi', name: 'Ebonyi Zone', state: 'Ebonyi', clusters: 3, sites: 166, uptime: 96.8, energyMix: { grid: 45, generator: 47, solar: 6, battery: 2 }, alerts: 4, dieselConsumption: 2200, gridSupply: 45.2, genHours: 310 }
      ]
    },
    'north-central': {
      id: 'north-central',
      name: 'North-Central Region',
      totalSites: 2843,
      avgUptime: 98.3,
      totalEnergy: 612000,
      totalAlerts: 19,
      totalDiesel: 32800,
      avgGridSupply: 68.7,
      totalGenHours: 9340,
      zones: [
        { id: 'abuja', name: 'FCT Zone', state: 'Abuja', clusters: 9, sites: 890, uptime: 99.2, energyMix: { grid: 78, generator: 18, solar: 3, battery: 1 }, alerts: 4, dieselConsumption: 8900, gridSupply: 78.1, genHours: 2140 },
        { id: 'niger', name: 'Niger Zone', state: 'Niger', clusters: 7, sites: 540, uptime: 97.8, energyMix: { grid: 65, generator: 28, solar: 5, battery: 2 }, alerts: 6, dieselConsumption: 7200, gridSupply: 65.4, genHours: 1980 },
        { id: 'kwara', name: 'Kwara Zone', state: 'Kwara', clusters: 6, sites: 420, uptime: 98.1, energyMix: { grid: 70, generator: 25, solar: 4, battery: 1 }, alerts: 3, dieselConsumption: 5800, gridSupply: 70.2, genHours: 1560 },
        { id: 'plateau', name: 'Plateau Zone', state: 'Plateau', clusters: 5, sites: 380, uptime: 97.9, energyMix: { grid: 62, generator: 32, solar: 4, battery: 2 }, alerts: 4, dieselConsumption: 4900, gridSupply: 62.8, genHours: 1420 },
        { id: 'benue', name: 'Benue Zone', state: 'Benue', clusters: 4, sites: 340, uptime: 97.5, energyMix: { grid: 58, generator: 36, solar: 4, battery: 2 }, alerts: 2, dieselConsumption: 3600, gridSupply: 58.3, genHours: 1180 },
        { id: 'kogi', name: 'Kogi Zone', state: 'Kogi', clusters: 4, sites: 183, uptime: 98.2, energyMix: { grid: 68, generator: 27, solar: 4, battery: 1 }, alerts: 0, dieselConsumption: 1800, gridSupply: 68.1, genHours: 720 },
        { id: 'nasarawa', name: 'Nasarawa Zone', state: 'Nasarawa', clusters: 2, sites: 90, uptime: 97.1, energyMix: { grid: 60, generator: 34, solar: 4, battery: 2 }, alerts: 0, dieselConsumption: 600, gridSupply: 60.2, genHours: 330 }
      ]
    }
  };

  const currentRegion = regionalData[selectedRegion];
  const selectedZoneData = selectedZone ? currentRegion?.zones.find(z => z.id === selectedZone) : null;

  const getUptimeColor = (uptime: number) => {
    if (uptime >= 98) return 'text-green-600';
    if (uptime >= 95) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getAlertColor = (alerts: number) => {
    if (alerts <= 5) return 'text-green-600';
    if (alerts <= 10) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getUptimeBadgeColor = (uptime: number) => {
    if (uptime >= 98) return 'bg-green-100 text-green-800';
    if (uptime >= 95) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getAlertBadgeColor = (alerts: number) => {
    if (alerts <= 5) return 'bg-green-100 text-green-800';
    if (alerts <= 10) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  if (!currentRegion) return null;

  // NEW: Handle Create Button
  const handleCreateClick = useCallback(() => {
    setShowCreateModal(true);
  }, []);

  // NEW: Form Validation
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!createForm.name.trim()) {
      errors.name = 'Name is required';
    }

    if (createType === 'zone' || createType === 'cluster') {
      if (!createForm.parentRegion) {
        errors.parentRegion = 'Parent region is required';
      }
    }

    if (createType === 'zone') {
      if (!createForm.coordinates.lat || !createForm.coordinates.lng) {
        errors.coordinates = 'Coordinates are required for zones';
      }
      if (!createForm.coordinates.radius) {
        errors.radius = 'Coverage radius is required for zones';
      }
    }

    if (createType === 'cluster') {
      if (createForm.energySources.length === 0) {
        errors.energySources = 'At least one energy source is required for clusters';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // NEW: Handle Form Submission
  const handleCreateSubmit = useCallback(async () => {
    if (!validateForm()) {
      return;
    }

    setIsCreating(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Generate new entity data based on type
      const newEntity = {
        id: `${createType.toUpperCase()}-${Date.now()}`,
        name: createForm.name,
        type: createType,
        parentRegion: createForm.parentRegion,
        coverage: createForm.coverage,
        description: createForm.description,
        coordinates: createType === 'zone' ? {
          lat: parseFloat(createForm.coordinates.lat),
          lng: parseFloat(createForm.coordinates.lng),
          radius: parseFloat(createForm.coordinates.radius)
        } : null,
        capacity: createForm.capacity ? parseFloat(createForm.capacity) : null,
        energySources: createForm.energySources,
        tenantTypes: createForm.tenantTypes,
        priority: createForm.priority,
        status: 'active',
        createdAt: new Date().toISOString(),
        sites: 0,
        onlineSites: 0,
        avgUptime: 0,
        totalAlerts: 0
      };

      console.log(`New ${createType} created:`, newEntity);

      // Reset form and close modal
      setCreateForm({
        name: '',
        type: 'region',
        parentRegion: '',
        coverage: '',
        description: '',
        coordinates: { lat: '', lng: '', radius: '' },
        capacity: '',
        energySources: [],
        tenantTypes: [],
        priority: 'medium'
      });
      setValidationErrors({});
      setShowCreateModal(false);

      // Show success message (you can implement a toast notification system)
      alert(`${createType.charAt(0).toUpperCase() + createType.slice(1)} "${createForm.name}" created successfully!`);

    } catch (error) {
      console.error(`Error creating ${createType}:`, error);
      alert(`Failed to create ${createType}. Please try again.`);
    } finally {
      setIsCreating(false);
    }
  }, [createType, createForm, validateForm]);

  // NEW: Handle Energy Source Toggle
  const handleEnergySourceToggle = useCallback((source: string) => {
    setCreateForm(prev => ({
      ...prev,
      energySources: prev.energySources.includes(source)
        ? prev.energySources.filter(s => s !== source)
        : [...prev.energySources, source]
    }));
  }, []);

  // NEW: Handle Tenant Type Toggle
  const handleTenantTypeToggle = useCallback((type: string) => {
    setCreateForm(prev => ({
      ...prev,
      tenantTypes: prev.tenantTypes.includes(type)
        ? prev.tenantTypes.filter(t => t !== type)
        : [...prev.tenantTypes, type]
    }));
  }, []);

  // NEW: Get type-specific fields
  const getTypeSpecificFields = () => {
    switch (createType) {
      case 'region':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Coverage Area</label>
              <input
                type="text"
                value={createForm.coverage}
                onChange={(e) => setCreateForm(prev => ({ ...prev, coverage: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Lagos, Ogun, Oyo States"
              />
            </div>
          </div>
        );

      case 'zone':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Parent Region <span className="text-red-500">*</span>
              </label>
              <select
                value={createForm.parentRegion}
                onChange={(e) => setCreateForm(prev => ({ ...prev, parentRegion: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8 ${
                  validationErrors.parentRegion ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="">Select parent region</option>
                <option value="south-west">South-West</option>
                <option value="south-east">South-East</option>
                <option value="north-central">North-Central</option>
                <option value="south-south">South-South</option>
                <option value="north-west">North-West</option>
                <option value="north-east">North-East</option>
              </select>
              {validationErrors.parentRegion && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.parentRegion}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Latitude <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={createForm.coordinates.lat}
                  onChange={(e) => setCreateForm(prev => ({ 
                    ...prev, 
                    coordinates: { ...prev.coordinates, lat: e.target.value }
                  }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    validationErrors.coordinates ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="6.5244"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Longitude <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={createForm.coordinates.lng}
                  onChange={(e) => setCreateForm(prev => ({ 
                    ...prev, 
                    coordinates: { ...prev.coordinates, lng: e.target.value }
                  }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    validationErrors.coordinates ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="3.3792"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Radius (km) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={createForm.coordinates.radius}
                  onChange={(e) => setCreateForm(prev => ({ 
                    ...prev, 
                    coordinates: { ...prev.coordinates, radius: e.target.value }
                  }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    validationErrors.radius ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="25"
                />
              </div>
            </div>
            {validationErrors.coordinates && (
              <p className="text-sm text-red-600">{validationErrors.coordinates}</p>
            )}
            {validationErrors.radius && (
              <p className="text-sm text-red-600">{validationErrors.radius}</p>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Zone Type</label>
              <select
                value={createForm.coverage}
                onChange={(e) => setCreateForm(prev => ({ ...prev, coverage: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
              >
                <option value="">Select zone type</option>
                <option value="metro">Metropolitan</option>
                <option value="urban">Urban</option>
                <option value="rural">Rural</option>
                <option value="industrial">Industrial</option>
              </select>
            </div>
          </div>
        );

      case 'cluster':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Parent Region <span className="text-red-500">*</span>
              </label>
              <select
                value={createForm.parentRegion}
                onChange={(e) => setCreateForm(prev => ({ ...prev, parentRegion: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8 ${
                  validationErrors.parentRegion ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="">Select parent region</option>
                <option value="south-west">South-West</option>
                <option value="south-east">South-East</option>
                <option value="north-central">North-Central</option>
                <option value="south-south">South-South</option>
                <option value="north-west">North-West</option>
                <option value="north-east">North-East</option>
              </select>
              {validationErrors.parentRegion && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.parentRegion}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Energy Sources <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {['grid', 'generator', 'solar', 'battery'].map(source => (
                  <label key={source} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={createForm.energySources.includes(source)}
                      onChange={() => handleEnergySourceToggle(source)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="capitalize text-gray-700">{source}</span>
                  </label>
                ))}
              </div>
              {validationErrors.energySources && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.energySources}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Tenant Types</label>
              <div className="grid grid-cols-2 gap-3">
                {['telecom', 'bank', 'retail', 'government'].map(type => (
                  <label key={type} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={createForm.tenantTypes.includes(type)}
                      onChange={() => handleTenantTypeToggle(type)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="capitalize text-gray-700">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cluster Type</label>
              <select
                value={createForm.coverage}
                onChange={(e) => setCreateForm(prev => ({ ...prev, coverage: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
              >
                <option value="">Select cluster type</option>
                <option value="performance">Performance-based</option>
                <option value="tenant">Tenant-based</option>
                <option value="energy">Energy source-based</option>
                <option value="geographic">Geographic-based</option>
              </select>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // NEW: Get create type icon
  const getCreateTypeIcon = (type: string) => {
    switch (type) {
      case 'region': return 'ri-map-2-line';
      case 'zone': return 'ri-building-2-line';
      case 'cluster': return 'ri-group-line';
      default: return 'ri-add-line';
    }
  };

  // NEW: Get create type color
  const getCreateTypeColor = (type: string) => {
    switch (type) {
      case 'region': return 'blue';
      case 'zone': return 'green';
      case 'cluster': return 'purple';
      default: return 'gray';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Create Button */}
      <div className="flex items-center justify-between">
        <div>
          <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-2">
            <span>Dashboard</span>
            <i className="ri-arrow-right-s-line"></i>
            <span>Regional View</span>
            <i className="ri-arrow-right-s-line"></i>
            <span className="text-gray-900 font-medium">
              {selectedRegion === 'south-west' ? 'South-West Region' : 
               selectedRegion === 'south-east' ? 'South-East Region' : 
               selectedRegion === 'north-central' ? 'North-Central Region' :
               selectedRegion === 'south-south' ? 'South-South Region' :
               selectedRegion === 'north-west' ? 'North-West Region' :
               selectedRegion === 'north-east' ? 'North-East Region' : 'Region'}
            </span>
          </nav>
          <h1 className="text-2xl font-bold text-gray-900">
            {selectedRegion === 'south-west' ? 'South-West Region' : 
             selectedRegion === 'south-east' ? 'South-East Region' : 
             selectedRegion === 'north-central' ? 'North-Central Region' :
             selectedRegion === 'south-south' ? 'South-South Region' :
             selectedRegion === 'north-west' ? 'North-West Region' :
             selectedRegion === 'north-east' ? 'North-East Region' : 'Region'}
          </h1>
          <p className="text-gray-600">Zone-level performance monitoring and drill-down analysis</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('zone')}
              className={`px-3 py-1 text-sm font-medium rounded transition-colors whitespace-nowrap ${
                viewMode === 'zone' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
              }`}
            >
              Zone View
            </button>
            <button
              onClick={() => setViewMode('cluster')}
              className={`px-3 py-1 text-sm font-medium rounded transition-colors whitespace-nowrap ${
                viewMode === 'cluster' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
              }`}
            >
              Cluster View
            </button>
          </div>

          {/* NEW: Create Button */}
          <button
            onClick={handleCreateClick}
            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors whitespace-nowrap flex items-center space-x-2"
          >
            <i className="ri-add-line"></i>
            <span>Create {viewMode === 'zone' ? 'Zone' : 'Cluster'}</span>
          </button>

          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
          >
            <option value="south-west">South-West</option>
            <option value="south-east">South-East</option>
            <option value="north-central">North-Central</option>
            <option value="south-south">South-South</option>
            <option value="north-west">North-West</option>
            <option value="north-east">North-East</option>
          </select>
        </div>
      </div>

      {/* Existing content */}
      {/* Regional KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Total Sites"
          value={currentRegion.totalSites.toLocaleString()}
          change="+2.3%"
          changeType="positive"
          icon="ri-building-line"
        />
        <KPICard
          title="Average Uptime"
          value={`${currentRegion.avgUptime.toFixed(1)}%`}
          change="+0.5%"
          changeType="positive"
          icon="ri-time-line"
        />
        <KPICard
          title="Active Alerts"
          value={currentRegion.totalAlerts}
          change="-12.1%"
          changeType="positive"
          icon="ri-alarm-warning-line"
        />
        <KPICard
          title="Grid Supply"
          value={`${currentRegion.avgGridSupply.toFixed(1)}%`}
          change="+3.2%"
          changeType="positive"
          icon="ri-plug-line"
        />
      </div>

      {/* Zone Performance Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {currentRegion.zones.map((zone) => (
          <div
            key={zone.id}
            className={`bg-white rounded-lg shadow-sm border p-6 cursor-pointer transition-all hover:shadow-md ${
              selectedZone === zone.id ? 'ring-2 ring-blue-500' : ''
            }`}
            onClick={() => setSelectedZone(selectedZone === zone.id ? null : zone.id)}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{zone.name}</h3>
                <p className="text-sm text-gray-500">{zone.state} State • {zone.clusters} clusters</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">{zone.sites.toLocaleString()}</div>
                <div className="text-xs text-gray-500">sites</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <div className="text-sm text-gray-600">Uptime</div>
                <div className={`text-lg font-semibold ${getUptimeColor(zone.uptime)}`}>
                  {zone.uptime}%
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Alerts</div>
                <div className={`text-lg font-semibold ${getAlertColor(zone.alerts)}`}>
                  {zone.alerts}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Grid Supply</div>
                <div className="text-lg font-semibold text-gray-900">{zone.gridSupply}%</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Gen Hours</div>
                <div className="text-lg font-semibold text-gray-900">{zone.genHours.toLocaleString()}</div>
              </div>
            </div>

            {/* Energy Mix Visualization */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">Energy Mix</span>
              </div>
              <div className="flex h-2 rounded-full overflow-hidden">
                <div
                  className="bg-blue-500"
                  style={{ width: `${zone.energyMix.grid}%` }}
                  title={`Grid: ${zone.energyMix.grid}%`}
                ></div>
                <div
                  className="bg-orange-500"
                  style={{ width: `${zone.energyMix.generator}%` }}
                  title={`Generator: ${zone.energyMix.generator}%`}
                ></div>
                <div
                  className="bg-yellow-500"
                  style={{ width: `${zone.energyMix.solar}%` }}
                  title={`Solar: ${zone.energyMix.solar}%`}
                ></div>
                <div
                  className="bg-green-500"
                  style={{ width: `${zone.energyMix.battery}%` }}
                  title={`Battery: ${zone.energyMix.battery}%`}
                ></div>
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Grid {zone.energyMix.grid}%</span>
                <span>Gen {zone.energyMix.generator}%</span>
                <span>Solar {zone.energyMix.solar}%</span>
                <span>Battery {zone.energyMix.battery}%</span>
              </div>
            </div>

            {selectedZone === zone.id && (
              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors whitespace-nowrap">
                    View Clusters
                  </button>
                  <div className="text-xs text-gray-500">
                    Diesel: {zone.dieselConsumption.toLocaleString()}L
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Zone Performance Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Zone Performance Details</h3>
          <div className="flex items-center space-x-2">
            <button className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 whitespace-nowrap">
              Export Data
            </button>
            <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 whitespace-nowrap">
              Generate Report
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Zone</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Sites</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Clusters</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Uptime</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Grid %</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Gen Hours</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Diesel (L)</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Alerts</th>
                <th className="w-20"></th>
              </tr>
            </thead>
            <tbody>
              {currentRegion.zones.map((zone, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => setSelectedZone(zone.id)}
                >
                  <td className="py-4 px-4">
                    <div>
                      <div className="font-medium text-gray-900">{zone.name}</div>
                      <div className="text-sm text-gray-500">{zone.state} State</div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right font-medium text-gray-900">
                    {zone.sites.toLocaleString()}
                  </td>
                  <td className="py-4 px-4 text-right text-gray-700">
                    {zone.clusters}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getUptimeBadgeColor(zone.uptime)}`}>
                      {zone.uptime}%
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right text-gray-700">
                    {zone.gridSupply}%
                  </td>
                  <td className="py-4 px-4 text-right text-gray-700">
                    {zone.genHours.toLocaleString()}
                  </td>
                  <td className="py-4 px-4 text-right text-gray-700">
                    {zone.dieselConsumption.toLocaleString()}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getAlertBadgeColor(zone.alerts)}`}>
                      {zone.alerts}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button className="text-blue-600 hover:text-blue-700 transition-colors">
                      <i className="ri-arrow-right-s-line text-lg"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Regional Summary Stats */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Regional Performance Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{currentRegion.avgUptime.toFixed(1)}%</div>
            <div className="text-sm text-gray-600">Average Uptime</div>
            <div className="text-xs text-gray-500 mt-1">+0.3% from last month</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{(currentRegion.totalDiesel / 1000).toFixed(0)}k</div>
            <div className="text-sm text-gray-600">Diesel Consumed (L)</div>
            <div className="text-xs text-gray-500 mt-1">-8.2% from last month</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600">{(currentRegion.totalGenHours / 1000).toFixed(1)}k</div>
            <div className="text-sm text-gray-600">Generator Hours</div>
            <div className="text-xs text-gray-500 mt-1">-5.1% from last month</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">{currentRegion.avgGridSupply.toFixed(1)}%</div>
            <div className="text-sm text-gray-600">Grid Contribution</div>
            <div className="text-xs text-gray-500 mt-1">+2.4% from last month</div>
          </div>
        </div>
      </div>

      {/* New Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Create New {createType.charAt(0).toUpperCase() + createType.slice(1)}</h3>
                  <p className="text-sm text-gray-600">Add a new organizational unit to your network infrastructure</p>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Type Selection */}
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-4">Entity Type</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { 
                      type: 'region', 
                      label: 'Region', 
                      desc: 'Large geographical area with multiple zones',
                      icon: 'ri-map-2-line',
                      color: 'blue'
                    },
                    { 
                      type: 'zone', 
                      label: 'Zone', 
                      desc: 'Specific geographical area within a region',
                      icon: 'ri-building-2-line',
                      color: 'green'
                    },
                    { 
                      type: 'cluster', 
                      label: 'Cluster', 
                      desc: 'Logical grouping of sites by criteria',
                      icon: 'ri-group-line',
                      color: 'purple'
                    }
                  ].map(option => (
                    <button
                      key={option.type}
                      type="button"
                      onClick={() => setCreateType(option.type as 'region' | 'zone' | 'cluster')}
                      className={`p-4 border-2 rounded-lg text-left transition-all ${
                        createType === option.type
                          ? `border-${option.color}-500 bg-${option.color}-50`
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center space-x-3 mb-2">
                        <i className={`${option.icon} text-2xl ${
                          createType === option.type ? `text-${option.color}-600` : 'text-gray-400'
                        }`}></i>
                        <div className={`font-medium ${
                          createType === option.type ? `text-${option.color}-900` : 'text-gray-900'
                        }`}>
                          {option.label}
                        </div>
                      </div>
                      <div className={`text-sm ${
                        createType === option.type ? `text-${option.color}-700` : 'text-gray-600'
                      }`}>
                        {option.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                {/* Basic Information */}
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={createForm.name}
                        onChange={(e) => setCreateForm(prev => ({ ...prev, name: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          validationErrors.name ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder={`Enter ${createType} name`}
                      />
                      {validationErrors.name && (
                        <p className="mt-1 text-sm text-red-600">{validationErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      <textarea
                        value={createForm.description}
                        onChange={(e) => setCreateForm(prev => ({ ...prev, description: e.target.value }))}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder={`Describe the ${createType} and its purpose`}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Priority Level</label>
                      <select
                        value={createForm.priority}
                        onChange={(e) => setCreateForm(prev => ({ ...prev, priority: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                      >
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="high">High Priority</option>
                        <option value="critical">Critical Priority</option>
                      </select>
                    </div>

                    {createForm.capacity && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Expected Capacity (MW)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={createForm.capacity}
                          onChange={(e) => setCreateForm(prev => ({ ...prev, capacity: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter expected power capacity"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Type-specific Fields */}
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">
                    {createType.charAt(0).toUpperCase() + createType.slice(1)}-Specific Configuration
                  </h4>
                  {getTypeSpecificFields()}
                </div>

                {/* Preview */}
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h5 className="font-semibold text-blue-900 mb-3">Configuration Preview</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <i className={`${getCreateTypeIcon(createType)} text-blue-600`}></i>
                        <span className="text-blue-800">
                          {createForm.name || 'Unnamed'} ({createType})
                        </span>
                      </div>
                      <div className="text-blue-700">
                        Priority: {createForm.priority}
                      </div>
                      {createForm.parentRegion && (
                        <div className="text-blue-700">
                          Parent: {createForm.parentRegion}
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      {createForm.coverage && (
                        <div className="text-blue-700">
                          Type: {createForm.coverage}
                        </div>
                      )}
                      {createForm.energySources.length > 0 && (
                        <div className="text-blue-700">
                          Energy Sources: {createForm.energySources.join(', ')}
                        </div>
                      )}
                      {createForm.tenantTypes.length > 0 && (
                        <div className="text-blue-700">
                          Tenant Types: {createForm.tenantTypes.join(', ')}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateSubmit}
                  disabled={isCreating}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCreating ? (
                    <>
                      <i className="ri-loader-2-line animate-spin"></i>
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <i className={getCreateTypeIcon(createType)}></i>
                      <span>Create {createType.charAt(0).toUpperCase() + createType.slice(1)}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
