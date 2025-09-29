
'use client';

import { useState } from 'react';

// ... existing interfaces and types ...

// Add new interface for site details
interface SiteDetail {
  id: string;
  name: string;
  location: {
    address: string;
    coordinates: { lat: number; lng: number };
    region: string;
    state: string;
    localGovernment: string;
  };
  status: 'online' | 'warning' | 'critical' | 'offline';
  uptime: number;
  energySource: string;
  tenants: string[];
  monthlyConsumption: number;
  alerts: number;
  technical: {
    equipmentDetails: {
      towers: { count: number; height: string; type: string }[];
      generators: { model: string; capacity: string; fuelLevel: number; runtime: number }[];
      batteries: { type: string; capacity: string; soc: number; temperature: number }[];
      solar: { panels: number; capacity: string; efficiency: number; output: number }[];
      cooling: { units: number; temperature: number; humidity: number }[];
    };
    connectivity: {
      fiberConnections: number;
      backupConnections: number;
      bandwidth: string;
      latency: string;
    };
    security: {
      accessControl: string;
      surveillance: string;
      perimeter: string;
      lastInspection: string;
    };
  };
  operations: {
    maintenanceSchedule: {
      last: string;
      next: string;
      type: string;
      responsible: string;
    }[];
    performance: {
      availability: number;
      reliability: number;
      efficiency: number;
      costPerKWh: number;
    };
    environmental: {
      co2Emissions: number;
      fuelConsumption: number;
      solarGeneration: number;
      wasteReduction: number;
    };
  };
  financial: {
    monthlyOperatingCost: number;
    energyCost: number;
    maintenanceCost: number;
    revenue: number;
    profitability: number;
  };
  compliance: {
    licenses: { type: string; status: string; expiry: string }[];
    inspections: { type: string; date: string; result: string; nextDue: string }[];
    certifications: string[];
  };
}

interface EnergySource {
  id: string;
  name: string;
  type: 'grid' | 'generator' | 'solar' | 'battery' | 'wind' | 'hybrid';
  capacity: number;
  currentOutput: number;
  efficiency: number;
  status: 'online' | 'offline' | 'maintenance' | 'warning' | 'critical';
  uptime: number;
  location: string;
  region: string;
  siteId: string;
  clientId: string;
  installDate: string;
  lastMaintenance: string;
  nextMaintenance: string;
  utilization: number;
  costPerKWh: number;
  activeSites: number;
  reliability: number;
  trend: number;
  details: {
    manufacturer: string;
    model: string;
    serialNumber: string;
    warrantyExpiry: string;
    operatingHours: number;
    fuelLevel?: number;
    soc?: number;
    temperature?: number;
    voltage?: number;
    frequency?: number;
    powerFactor?: number;
  };
  performance: {
    dailyGeneration: number;
    monthlyGeneration: number;
    yearlyGeneration: number;
    co2Saved?: number;
    fuelConsumption?: number;
    costSavings?: number;
  };
  alerts: Array<{
    id: string;
    severity: 'info' | 'warning' | 'critical';
    message: string;
    timestamp: string;
  }>;
}

interface NewEnergySource {
  name: string;
  type: 'grid' | 'generator' | 'solar' | 'battery' | 'wind' | 'hybrid';
  capacity: number;
  location: string;
  region: string;
  siteId: string;
  manufacturer: string;
  model: string;
  serialNumber: string;
  installDate: string;
  warrantyExpiry: string;
  costPerKWh: number;
  fuelType?: string;
  panelType?: string;
  batteryType?: string;
  turbineHeight?: number;
  primarySource?: string;
  secondarySource?: string;
  notes: string;
}

interface RegionalData {
  id: string;
  name: string;
  percentage: number;
  sites: number;
  capacity: number;
  avgReliability: number;
  majorCities: string[];
  energyMix: {
    grid: number;
    generator: number;
    solar: number;
    battery: number;
  };
  monthlyConsumption: number;
  peakDemand: number;
  infrastructure: {
    fiberConnections: number;
    backupSites: number;
    maintenanceTeams: number;
  };
  challenges: string[];
  opportunities: string[];
  sites: Array<{
    id: string;
    name: string;
    lat: number;
    lng: number;
    status: 'online' | 'warning' | 'critical' | 'offline';
    uptime: number;
    energySource: string;
    tenants: string[];
    monthlyConsumption: number;
    alerts: number;
  }>;
}

interface EnergySourcesProps {
  onViewChange?: (view: string) => void;
}

 export default function EnergySources({ onViewChange }: EnergySourcesProps) {
  const [selectedSource, setSelectedSource] = useState<string>('all');
  const [showSourceDetails, setShowSourceDetails] = useState(false);
  const [selectedSourceData, setSelectedSourceData] = useState<EnergySource | null>(null);
  const [showRegionalModal, setShowRegionalModal] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState<RegionalData | null>(null);
  const [showRegionalSites, setShowRegionalSites] = useState(false);
  
  // Site details modal state
  const [showSiteDetails, setShowSiteDetails] = useState(false);
  const [selectedSiteDetail, setSelectedSiteDetail] = useState<SiteDetail | null>(null);

  // NEW: Add Source Modal States
  const [showAddSourceModal, setShowAddSourceModal] = useState(false);
  const [newSource, setNewSource] = useState<NewEnergySource>({
    name: '',
    type: 'grid',
    capacity: 0,
    location: '',
    region: '',
    siteId: '',
    manufacturer: '',
    model: '',
    serialNumber: '',
    installDate: '',
    warrantyExpiry: '',
    costPerKWh: 0,
    fuelType: '',
    panelType: '',
    batteryType: '',
    turbineHeight: 0,
    primarySource: '',
    secondarySource: '',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Energy source overview data
  const energySourceOverview = [
    {
      id: 'grid',
      name: 'Grid (PHCN)',
      type: 'grid' as const,
      icon: 'ri-plug-line',
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-600',
      utilization: 62.3,
      capacity: 1487.2,
      costPerKWh: 18.5,
      activeSites: 18500,
      reliability: 76.2,
      trend: 2.1,
      status: 'online' as const
    },
    {
      id: 'generator',
      name: 'Generator',
      type: 'generator' as const,
      icon: 'ri-gas-station-line',
      color: 'bg-red-500',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-600',
      utilization: 24.1,
      capacity: 423.3,
      costPerKWh: 45.2,
      activeSites: 16000,
      reliability: 94.6,
      trend: -8.7,
      status: 'warning' as const
    },
    {
      id: 'solar',
      name: 'Solar',
      type: 'solar' as const,
      icon: 'ri-sun-line',
      color: 'bg-yellow-500',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      textColor: 'text-yellow-600',
      utilization: 10.8,
      capacity: 215.3,
      costPerKWh: 6.75,
      activeSites: 3922,
      reliability: 65.4,
      trend: 15.2,
      status: 'online' as const
    },
    {
      id: 'battery',
      name: 'Battery',
      type: 'battery' as const,
      icon: 'ri-battery-charge-line',
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-600',
      utilization: 2.8,
      capacity: 82.4,
      costPerKWh: 12.3,
      activeSites: 14280,
      reliability: 89.1,
      trend: 3.4,
      status: 'online' as const
    }
  ];

  // Regional distribution data with site information
  const regionalData: RegionalData[] = [
    {
      id: 'south-west',
      name: 'South-West',
      percentage: 28.5,
      sites: 4892,
      capacity: 652.4,
      avgReliability: 82.3,
      majorCities: ['Lagos', 'Ibadan', 'Abeokuta', 'Ilorin', 'Akure'],
      energyMix: {
        grid: 65.2,
        generator: 18.5,
        solar: 12.8,
        battery: 3.5
      },
      monthlyConsumption: 89500,
      peakDemand: 485.2,
      infrastructure: {
        fiberConnections: 28,
        backupSites: 45,
        maintenanceTeams: 12
      },
      challenges: [
        'High population density increases demand',
        'Aging grid infrastructure needs upgrades',
        'Frequent power outages in some areas'
      ],
      opportunities: [
        'High solar potential throughout the year',
        'Strong economic activity supports investment',
        'Access to skilled technical workforce'
      ],
      sites: [
        { id: 'LAG-001-NT', name: 'Lagos Ikeja Site', lat: 6.5954, lng: 3.3615, status: 'online', uptime: 99.5, energySource: 'grid', tenants: ['MTN', 'GLO', 'First Bank'], monthlyConsumption: 27500, alerts: 0 },
        { id: 'LAG-002-MT', name: 'Lagos VI Site', lat: 6.4281, lng: 3.4219, status: 'warning', uptime: 98.8, energySource: 'generator', tenants: ['Airtel', 'UBA'], monthlyConsumption: 21000, alerts: 2 },
        { id: 'LAG-003-AT', name: 'Lagos Surulere Site', lat: 6.5244, lng: 3.3792, status: 'online', uptime: 99.1, energySource: 'solar', tenants: ['9Mobile', 'GTBank', 'Shoprite'], monthlyConsumption: 18500, alerts: 0 },
        { id: 'OYO-001-NT', name: 'Ibadan Central Site', lat: 7.3775, lng: 3.9470, status: 'online', uptime: 99.2, energySource: 'grid', tenants: ['MTN', 'GLO'], monthlyConsumption: 22000, alerts: 1 },
        { id: 'OGN-001-MT', name: 'Abeokuta Site', lat: 7.1557, lng: 3.3440, status: 'online', uptime: 98.9, energySource: 'solar', tenants: ['Airtel', 'Zenith Bank'], monthlyConsumption: 16800, alerts: 0 }
      ]
    },
    {
      id: 'south-east',
      name: 'South-East',
      percentage: 15.2,
      sites: 2156,
      capacity: 348.1,
      avgReliability: 78.9,
      majorCities: ['Enugu', 'Onitsha', 'Aba', 'Owerri', 'Abakaliki'],
      energyMix: {
        grid: 58.4,
        generator: 24.6,
        solar: 14.2,
        battery: 2.8
      },
      monthlyConsumption: 52400,
      peakDemand: 298.7,
      infrastructure: {
        fiberConnections: 18,
        backupSites: 32,
        maintenanceTeams: 8
      },
      challenges: [
        'Limited grid capacity in rural areas',
        'Higher generator dependency',
        'Seasonal weather variations affect solar'
      ],
      opportunities: [
        'Growing commercial activity',
        'Expanding fiber network infrastructure',
        'Government focus on regional development'
      ],
      sites: [
        { id: 'EN-001-NT', name: 'Enugu Central Site', lat: 6.2649, lng: 7.3782, status: 'online', uptime: 98.5, energySource: 'solar', tenants: ['MTN', 'GLO'], monthlyConsumption: 21600, alerts: 0 },
        { id: 'EN-002-AT', name: 'Enugu Independence Layout Site', lat: 6.2484, lng: 7.3447, status: 'warning', uptime: 97.9, energySource: 'battery', tenants: ['Airtel', 'UBA'], monthlyConsumption: 16400, alerts: 3 },
        { id: 'AN-001-NT', name: 'Awka Central Site', lat: 6.2103, lng: 7.0717, status: 'online', uptime: 98.2, energySource: 'grid', tenants: ['MTN', 'Access Bank'], monthlyConsumption: 14800, alerts: 0 }
      ]
    },
    {
      id: 'south-south',
      name: 'South-South',
      percentage: 18.3,
      sites: 2834,
      capacity: 419.3,
      avgReliability: 75.6,
      majorCities: ['Port Harcourt', 'Warri', 'Calabar', 'Uyo', 'Benin City'],
      energyMix: {
        grid: 52.8,
        generator: 31.2,
        solar: 11.5,
        battery: 4.5
      },
      monthlyConsumption: 68200,
      peakDemand: 356.8,
      infrastructure: {
        fiberConnections: 22,
        backupSites: 38,
        maintenanceTeams: 10
      },
      challenges: [
        'Harsh coastal environment affects equipment',
        'Higher humidity impacts performance',
        'Limited road access to some sites'
      ],
      opportunities: [
        'Oil and gas industry drives demand',
        'Strategic location for maritime operations',
        'Rich natural gas resources available'
      ],
      sites: [
        { id: 'PH-001-NT', name: 'Port Harcourt GRA Site', lat: 4.8156, lng: 7.0498, status: 'online', uptime: 98.3, energySource: 'battery', tenants: ['MTN', 'Heritage Bank'], monthlyConsumption: 15900, alerts: 0 },
        { id: 'PH-002-MT', name: 'Port Harcourt Trans Amadi Site', lat: 4.7719, lng: 6.9912, status: 'critical', uptime: 97.1, energySource: 'generator', tenants: ['GLO', 'Union Bank'], monthlyConsumption: 22300, alerts: 4 },
        { id: 'BN-001-NT', name: 'Benin Central Site', lat: 6.3350, lng: 5.6037, status: 'online', uptime: 98.6, energySource: 'grid', tenants: ['MTN', 'First Bank'], monthlyConsumption: 18700, alerts: 1 }
      ]
    },
    {
      id: 'north-central',
      name: 'North-Central',
      percentage: 16.8,
      sites: 2843,
      capacity: 384.7,
      avgReliability: 84.1,
      majorCities: ['Abuja', 'Jos', 'Lokoja', 'Minna', 'Lafia'],
      energyMix: {
        grid: 71.3,
        generator: 15.2,
        solar: 10.8,
        battery: 2.7
      },
      monthlyConsumption: 61800,
      peakDemand: 328.5,
      infrastructure: {
        fiberConnections: 35,
        backupSites: 42,
        maintenanceTeams: 11
      },
      challenges: [
        'Political capital creates high expectations',
        'Premium service requirements',
        'Security concerns in some areas'
      ],
      opportunities: [
        'Government presence ensures priority',
        'Excellent road and air connectivity',
        'Hub for national telecommunications'
      ],
      sites: [
        { id: 'ABJ-001-NT', name: 'Abuja Central Site', lat: 9.0579, lng: 7.4951, status: 'online', uptime: 99.3, energySource: 'solar', tenants: ['MTN', 'GLO', 'Zenith Bank'], monthlyConsumption: 33000, alerts: 0 },
        { id: 'ABJ-002-MT', name: 'Abuja Wuse Site', lat: 9.0643, lng: 7.4892, status: 'warning', uptime: 98.2, energySource: 'generator', tenants: ['Airtel', 'Access Bank'], monthlyConsumption: 24000, alerts: 3 },
        { id: 'ABJ-003-XYZ', name: 'Abuja Garki Site', lat: 9.0457, lng: 7.4906, status: 'critical', uptime: 97.8, energySource: 'generator', tenants: ['9Mobile', 'FCMB'], monthlyConsumption: 19500, alerts: 5 },
        { id: 'PLT-001-NT', name: 'Jos Central Site', lat: 9.8965, lng: 8.8583, status: 'online', uptime: 98.1, energySource: 'grid', tenants: ['MTN', 'Sterling Bank'], monthlyConsumption: 20500, alerts: 1 }
      ]
    },
    {
      id: 'north-west',
      name: 'North-West',
      percentage: 12.7,
      sites: 2568,
      capacity: 291.0,
      avgReliability: 72.4,
      majorCities: ['Kano', 'Kaduna', 'Zaria', 'Sokoto', 'Katsina'],
      energyMix: {
        grid: 68.9,
        generator: 19.8,
        solar: 8.7,
        battery: 2.6
      },
      monthlyConsumption: 45600,
      peakDemand: 248.9,
      infrastructure: {
        fiberConnections: 16,
        backupSites: 28,
        maintenanceTeams: 7
      },
      challenges: [
        'Security challenges in remote areas',
        'Dust storms affect solar panels',
        'Limited skilled technicians'
      ],
      opportunities: [
        'High solar irradiation levels',
        'Growing agricultural economy',
        'Cross-border trade opportunities'
      ],
      sites: [
        { id: 'KN-001-NT', name: 'Kano Central Site', lat: 12.0022, lng: 8.5920, status: 'online', uptime: 98.7, energySource: 'grid', tenants: ['MTN', 'GLO'], monthlyConsumption: 23100, alerts: 1 },
        { id: 'KN-002-AT', name: 'Kano Sabon Gari Site', lat: 12.0154, lng: 8.5264, status: 'online', uptime: 98.1, energySource: 'solar', tenants: ['Airtel', 'Sterling Bank'], monthlyConsumption: 17800, alerts: 0 },
        { id: 'KD-001-NT', name: 'Kaduna Central Site', lat: 10.5105, lng: 7.4165, status: 'online', uptime: 97.9, energySource: 'grid', tenants: ['MTN', 'Union Bank'], monthlyConsumption: 19200, alerts: 2 }
      ]
    },
    {
      id: 'north-east',
      name: 'North-East',
      percentage: 8.5,
      sites: 1707,
      capacity: 194.5,
      avgReliability: 69.8,
      majorCities: ['Maiduguri', 'Yola', 'Bauchi', 'Gombe', 'Jalingo'],
      energyMix: {
        grid: 45.6,
        generator: 38.2,
        solar: 13.1,
        battery: 3.1
      },
      monthlyConsumption: 28900,
      peakDemand: 166.3,
      infrastructure: {
        fiberConnections: 12,
        backupSites: 18,
        maintenanceTeams: 5
      },
      challenges: [
        'Security concerns limit operations',
        'Poor road infrastructure',
        'Limited local technical support'
      ],
      opportunities: [
        'Untapped market potential',
        'Government reconstruction efforts',
        'International development support'
      ],
      sites: [
        { id: 'MD-001-NT', name: 'Maiduguri Central Site', lat: 11.8311, lng: 13.1510, status: 'warning', uptime: 96.8, energySource: 'generator', tenants: ['MTN', 'GLO'], monthlyConsumption: 20900, alerts: 2 },
        { id: 'YB-001-NT', name: 'Yola Central Site', lat: 9.2780, lng: 12.4951, status: 'online', uptime: 97.1, energySource: 'solar', tenants: ['Airtel', 'First Bank'], monthlyConsumption: 13500, alerts: 1 }
      ]
    }
  ];

  // NEW: Add missing helper functions
  const getComplianceStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'valid':
      case 'active':
      case 'compliant':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'expired':
      case 'invalid':
      case 'non-compliant':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'expiring':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getInspectionResultColor = (result: string) => {
    switch (result.toLowerCase()) {
      case 'passed':
      case 'compliant':
      case 'approved':
        return 'text-green-600';
      case 'failed':
      case 'non-compliant':
      case 'rejected':
        return 'text-red-600';
      case 'pending':
      case 'scheduled':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return 'ri-arrow-up-line text-green-500';
    if (trend < 0) return 'ri-arrow-down-line text-red-500';
    return 'ri-arrow-right-line text-gray-500';
  };

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 80) return 'bg-green-500';
    if (utilization >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getEfficiencyColor = (efficiency: number) => {
    if (efficiency >= 90) return 'bg-green-500';
    if (efficiency >= 75) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const handleSourceClick = (source: any) => {
    // Generate detailed data for the selected source
    const detailedSource: EnergySource = {
      id: source.id,
      name: source.name,
      type: source.type,
      capacity: source.capacity * 1000, // Convert MW to kW
      currentOutput: Math.round(source.capacity * 1000 * (source.utilization / 100)),
      efficiency: source.reliability,
      status: source.status,
      uptime: source.reliability,
      location: 'Nigeria National Grid',
      region: 'National',
      siteId: 'NG-GRID-001',
      clientId: 'phcn',
      installDate: '2020-01-01',
      lastMaintenance: '2024-01-15',
      nextMaintenance: '2024-04-15',
      utilization: source.utilization,
      costPerKWh: source.costPerKWh,
      activeSites: source.activeSites,
      reliability: source.reliability,
      trend: source.trend,
      details: {
        manufacturer: source.type === 'grid' ? 'PHCN/EKEDC' : source.type === 'generator' ? 'Caterpillar Inc.' : source.type === 'solar' ? 'Jinko Solar' : 'Tesla Energy',
        model: source.type === 'grid' ? 'High Voltage Grid Connection' : source.type === 'generator' ? '3512B Series' : source.type === 'solar' ? 'JKM540M-7RL3-TV' : 'Powerpack 2',
        serialNumber: `${source.type.toUpperCase()}-NG-001`,
        warrantyExpiry: '2025-12-31',
        operatingHours: Math.round(Math.random() * 50000),
        fuelLevel: source.type === 'generator' ? Math.round(Math.random() * 100) : undefined,
        soc: source.type === 'battery' ? Math.round(Math.random() * 100) : undefined,
        temperature: Math.round(25 + Math.random() * 20),
        voltage: source.type === 'grid' ? 11000 : 415,
        frequency: 50.0,
        powerFactor: 0.95
      },
      performance: {
        dailyGeneration: Math.round(source.capacity * 1000 * 24 * (source.utilization / 100)),
        monthlyGeneration: Math.round(source.capacity * 1000 * 24 * 30 * (source.utilization / 100)),
        yearlyGeneration: Math.round(source.capacity * 1000 * 24 * 365 * (source.utilization / 100)),
        co2Saved: source.type === 'solar' ? Math.round(source.capacity * 100) : undefined,
        fuelConsumption: source.type === 'generator' ? Math.round(source.capacity * 0.25) : undefined,
        costSavings: Math.round(source.capacity * 1000 * source.costPerKWh)
      },
      alerts: []
    };

    setSelectedSourceData(detailedSource);
    setShowSourceDetails(true);
  };

  const handleRegionalClick = (regionName: string, percentage: number) => {
    const region = regionalData.find(r => r.name === regionName);
    if (region) {
      setSelectedRegion(region);
      setShowRegionalModal(true);
    }
  };

  const handleViewRegionalSites = (region: RegionalData) => {
    setSelectedRegion(region);
    setShowRegionalSites(true);
  };

  const getReliabilityColor = (reliability: number) => {
    if (reliability >= 80) return 'text-green-600';
    if (reliability >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getEnergyMixIcon = (source: string) => {
    switch (source) {
      case 'grid': return 'ri-plug-line';
      case 'generator': return 'ri-gas-station-line';
      case 'solar': return 'ri-sun-line';
      case 'battery': return 'ri-battery-charge-line';
      default: return 'ri-flashlight-line';
    }
  };

  const getEnergyMixColor = (source: string) => {
    switch (source) {
      case 'grid': return 'text-blue-600';
      case 'generator': return 'text-red-600';
      case 'solar': return 'text-yellow-600';
      case 'battery': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-600 bg-green-50 border-green-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'offline': return 'text-gray-600 bg-gray-50 border-gray-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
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

  // Generate detailed site data based on basic site info
  const generateSiteDetails = (basicSite: any): SiteDetail => {
    const baseId = basicSite.id;
    const siteType = baseId.includes('LAG') ? 'metro' : baseId.includes('ABJ') ? 'urban' : 'standard';
    
    return {
      id: basicSite.id,
      name: basicSite.name,
      location: {
        address: `${basicSite.name.split(' ')[0]} ${basicSite.name.split(' ')[1]} Complex, Nigeria`,
        coordinates: { lat: basicSite.lat, lng: basicSite.lng },
        region: basicSite.region || 'Unknown Region',
        state: basicSite.name.includes('Lagos') ? 'Lagos State' : 
               basicSite.name.includes('Abuja') ? 'FCT Abuja' :
               basicSite.name.includes('Kano') ? 'Kano State' :
               basicSite.name.includes('Port Harcourt') ? 'Rivers State' :
               basicSite.name.includes('Enugu') ? 'Enugu State' : 'Nigeria',
        localGovernment: basicSite.name.split(' ')[1] || 'Central'
      },
      status: basicSite.status,
      uptime: basicSite.uptime,
      energySource: basicSite.energySource,
      tenants: basicSite.tenants,
      monthlyConsumption: basicSite.monthlyConsumption,
      alerts: basicSite.alerts,
      technical: {
        equipmentDetails: {
          towers: [
            { count: siteType === 'metro' ? 3 : siteType === 'urban' ? 2 : 1, height: '45m', type: 'Self-Supporting' },
            ...(siteType === 'metro' ? [{ count: 1, height: '30m', type: 'Monopole' }] : [])
          ],
          generators: basicSite.energySource === 'generator' || Math.random() > 0.5 ? [
            { model: 'Caterpillar 3512B', capacity: '1250kVA', fuelLevel: Math.round(40 + Math.random() * 50), runtime: Math.round(Math.random() * 24) },
            ...(siteType === 'metro' ? [{ model: 'Perkins 2506A', capacity: '750kVA', fuelLevel: Math.round(30 + Math.random() * 60), runtime: Math.round(Math.random() * 18) }] : [])
          ] : [],
          batteries: [
            { type: 'Lead-Acid', capacity: '200Ah', soc: Math.round(50 + Math.random() * 40), temperature: Math.round(25 + Math.random() * 10) },
            { type: 'Lithium-Ion', capacity: '150Ah', soc: Math.round(60 + Math.random() * 30), temperature: Math.round(23 + Math.random() * 8) }
          ],
          solar: basicSite.energySource === 'solar' || Math.random() > 0.6 ? [
            { panels: Math.round(20 + Math.random() * 30), capacity: '15kW', efficiency: Math.round(18 + Math.random() * 4), output: Math.round(8 + Math.random() * 12) }
          ] : [],
          cooling: [
            { units: siteType === 'metro' ? 4 : siteType === 'urban' ? 2 : 1, temperature: Math.round(22 + Math.random() * 8), humidity: Math.round(45 + Math.random() * 20) }
          ]
        },
        connectivity: {
          fiberConnections: siteType === 'metro' ? 4 : siteType === 'urban' ? 2 : 1,
          backupConnections: siteType === 'metro' ? 2 : 1,
          bandwidth: siteType === 'metro' ? '10Gbps' : siteType === 'urban' ? '1Gbps' : '100Mbps',
          latency: `${Math.round(5 + Math.random() * 15)}ms`
        },
        security: {
          accessControl: 'Biometric + Card Access',
          surveillance: `${Math.round(8 + Math.random() * 16)} CCTV Cameras`,
          perimeter: 'Electric Fence + Motion Sensors',
          lastInspection: '2024-01-10'
        }
      },
      operations: {
        maintenanceSchedule: [
          { last: '2024-01-05', next: '2024-02-05', type: 'Preventive Maintenance', responsible: 'Tech Team A' },
          { last: '2023-12-15', next: '2024-03-15', type: 'Generator Service', responsible: 'Generator Specialist' },
          { last: '2024-01-20', next: '2024-07-20', type: 'Battery Replacement', responsible: 'Battery Tech' }
        ],
        performance: {
          availability: basicSite.uptime,
          reliability: Math.round(basicSite.uptime * 0.95),
          efficiency: Math.round(75 + Math.random() * 20),
          costPerKWh: Math.round((15 + Math.random() * 25) * 100) / 100
        },
        environmental: {
          co2Emissions: Math.round(basicSite.monthlyConsumption * 0.0005),
          fuelConsumption: basicSite.energySource === 'generator' ? Math.round(basicSite.monthlyConsumption * 0.25) : 0,
          solarGeneration: basicSite.energySource === 'solar' ? basicSite.monthlyConsumption : Math.round(basicSite.monthlyConsumption * 0.1),
          wasteReduction: Math.round(10 + Math.random() * 30)
        }
      },
      financial: {
        monthlyOperatingCost: Math.round(basicSite.monthlyConsumption * 0.02),
        energyCost: Math.round(basicSite.monthlyConsumption * 0.015),
        maintenanceCost: Math.round(50000 + Math.random() * 100000),
        revenue: Math.round(basicSite.monthlyConsumption * 0.035),
        profitability: Math.round(15 + Math.random() * 25)
      },
      compliance: {
        licenses: [
          { type: 'Operating License', status: 'Valid', expiry: '2024-12-31' },
          { type: 'Environmental Permit', status: 'Valid', expiry: '2024-06-30' },
          { type: 'Building Permit', status: 'Valid', expiry: '2025-03-15' }
        ],
        inspections: [
          { type: 'Safety Inspection', date: '2024-01-15', result: 'Passed', nextDue: '2024-07-15' },
          { type: 'Environmental Audit', date: '2023-11-20', result: 'Compliant', nextDue: '2024-05-20' },
          { type: 'Fire Safety Check', date: '2024-01-08', result: 'Passed', nextDue: '2024-04-08' }
        ],
        certifications: ['ISO 14001', 'ISO 45001', 'NCC Type Approval']
      }
    };
  };

  // Handle site details view
  const handleViewSiteDetails = (site: any) => {
    const detailedSite = generateSiteDetails(site);
    setSelectedSiteDetail(detailedSite);
    setShowSiteDetails(true);
  };

  // NEW: Form validation function
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!newSource.name.trim()) {
      errors.name = 'Source name is required';
    }

    if (!newSource.capacity || newSource.capacity <= 0) {
      errors.capacity = 'Capacity must be greater than 0';
    }

    if (!newSource.location.trim()) {
      errors.location = 'Location is required';
    }

    if (!newSource.region) {
      errors.region = 'Region selection is required';
    }

    if (!newSource.manufacturer.trim()) {
      errors.manufacturer = 'Manufacturer is required';
    }

    if (!newSource.model.trim()) {
      errors.model = 'Model is required';
    }

    if (!newSource.installDate) {
      errors.installDate = 'Installation date is required';
    }

    if (!newSource.costPerKWh || newSource.costPerKWh <= 0) {
      errors.costPerKWh = 'Cost per kWh must be greater than 0';
    }

    // Type-specific validations
    if (newSource.type === 'generator' && !newSource.fuelType?.trim()) {
      errors.fuelType = 'Fuel type is required for generators';
    }

    if (newSource.type === 'solar' && !newSource.panelType?.trim()) {
      errors.panelType = 'Panel type is required for solar systems';
    }

    if (newSource.type === 'battery' && !newSource.batteryType?.trim()) {
      errors.batteryType = 'Battery type is required for battery systems';
    }

    if (newSource.type === 'wind' && (!newSource.turbineHeight || newSource.turbineHeight <= 0)) {
      errors.turbineHeight = 'Turbine height is required for wind systems';
    }

    if (newSource.type === 'hybrid') {
      if (!newSource.primarySource?.trim()) {
        errors.primarySource = 'Primary source is required for hybrid systems';
      }
      if (!newSource.secondarySource?.trim()) {
        errors.secondarySource = 'Secondary source is required for hybrid systems';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // NEW: Handle form submission
  const handleAddSource = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Generate new source data
      const sourceData: EnergySource = {
        id: `${newSource.type.toUpperCase()}-${Date.now()}`,
        name: newSource.name,
        type: newSource.type,
        capacity: newSource.capacity,
        currentOutput: Math.round(newSource.capacity * 0.75),
        efficiency: 85 + Math.random() * 10,
        status: 'online',
        uptime: 95 + Math.random() * 5,
        location: newSource.location,
        region: newSource.region,
        siteId: newSource.siteId || `SITE-${Date.now()}`,
        clientId: 'new-client',
        installDate: newSource.installDate,
        lastMaintenance: new Date().toISOString().split('T')[0],
        nextMaintenance: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        utilization: 70 + Math.random() * 25,
        costPerKWh: newSource.costPerKWh,
        activeSites: 1,
        reliability: 85 + Math.random() * 10,
        trend: Math.random() * 20 - 10,
        details: {
          manufacturer: newSource.manufacturer,
          model: newSource.model,
          serialNumber: newSource.serialNumber,
          warrantyExpiry: newSource.warrantyExpiry,
          operatingHours: 0,
          temperature: 25 + Math.random() * 10,
          voltage: newSource.type === 'grid' ? 11000 : 415,
          frequency: 50.0,
          powerFactor: 0.95
        },
        performance: {
          dailyGeneration: newSource.capacity * 24 * 0.7,
          monthlyGeneration: newSource.capacity * 24 * 30 * 0.7,
          yearlyGeneration: newSource.capacity * 24 * 365 * 0.7,
          co2Saved: newSource.type === 'solar' ? newSource.capacity * 100 : undefined,
          fuelConsumption: newSource.type === 'generator' ? newSource.capacity * 0.25 : undefined,
          costSavings: newSource.capacity * newSource.costPerKWh
        },
        alerts: []
      };

      // Success notification (you can implement a toast notification system)
      console.log('New energy source added:', sourceData);

      // Reset form and close modal
      setNewSource({
        name: '',
        type: 'grid',
        capacity: 0,
        location: '',
        region: '',
        siteId: '',
        manufacturer: '',
        model: '',
        serialNumber: '',
        installDate: '',
        warrantyExpiry: '',
        costPerKWh: 0,
        fuelType: '',
        panelType: '',
        batteryType: '',
        turbineHeight: 0,
        primarySource: '',
        secondarySource: '',
        notes: ''
      });
      setValidationErrors({});
      setShowAddSourceModal(false);

    } catch (error) {
      console.error('Error adding energy source:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // NEW: Get source type specific fields
  const getSourceTypeFields = () => {
    switch (newSource.type) {
      case 'generator':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fuel Type <span className="text-red-500">*</span>
              </label>
              <select
                value={newSource.fuelType || ''}
                onChange={(e) => setNewSource(prev => ({ ...prev, fuelType: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8 ${
                  validationErrors.fuelType ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="">Select fuel type</option>
                <option value="diesel">Diesel</option>
                <option value="petrol">Petrol</option>
                <option value="natural-gas">Natural Gas</option>
                <option value="lpg">LPG</option>
              </select>
              {validationErrors.fuelType && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.fuelType}</p>
              )}
            </div>
          </div>
        );

      case 'solar':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Panel Type <span className="text-red-500">*</span>
              </label>
              <select
                value={newSource.panelType || ''}
                onChange={(e) => setNewSource(prev => ({ ...prev, panelType: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8 ${
                  validationErrors.panelType ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="">Select panel type</option>
                <option value="monocrystalline">Monocrystalline</option>
                <option value="polycrystalline">Polycrystalline</option>
                <option value="thin-film">Thin Film</option>
                <option value="bifacial">Bifacial</option>
              </select>
              {validationErrors.panelType && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.panelType}</p>
              )}
            </div>
          </div>
        );

      case 'battery':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Battery Type <span className="text-red-500">*</span>
              </label>
              <select
                value={newSource.batteryType || ''}
                onChange={(e) => setNewSource(prev => ({ ...prev, batteryType: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8 ${
                  validationErrors.batteryType ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="">Select battery type</option>
                <option value="lithium-ion">Lithium-Ion</option>
                <option value="lead-acid">Lead-Acid</option>
                <option value="nickel-cadmium">Nickel-Cadmium</option>
                <option value="flow-battery">Flow Battery</option>
              </select>
              {validationErrors.batteryType && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.batteryType}</p>
              )}
            </div>
          </div>
        );

      case 'wind':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Turbine Height (meters) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={newSource.turbineHeight || ''}
                onChange={(e) => setNewSource(prev => ({ ...prev, turbineHeight: Number(e.target.value) }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  validationErrors.turbineHeight ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter turbine height"
              />
              {validationErrors.turbineHeight && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.turbineHeight}</p>
              )}
            </div>
          </div>
        );

      case 'hybrid':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Primary Source <span className="text-red-500">*</span>
              </label>
              <select
                value={newSource.primarySource || ''}
                onChange={(e) => setNewSource(prev => ({ ...prev, primarySource: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8 ${
                  validationErrors.primarySource ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="">Select primary source</option>
                <option value="solar">Solar</option>
                <option value="wind">Wind</option>
                <option value="generator">Generator</option>
                <option value="grid">Grid</option>
              </select>
              {validationErrors.primarySource && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.primarySource}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Secondary Source <span className="text-red-500">*</span>
              </label>
              <select
                value={newSource.secondarySource || ''}
                onChange={(e) => setNewSource(prev => ({ ...prev, secondarySource: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8 ${
                  validationErrors.secondarySource ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="">Select secondary source</option>
                <option value="battery">Battery</option>
                <option value="generator">Generator</option>
                <option value="grid">Grid</option>
                <option value="solar">Solar</option>
              </select>
              {validationErrors.secondarySource && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.secondarySource}</p>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // NEW: Get source type icon
  const getSourceTypeIcon = (type: string) => {
    switch (type) {
      case 'grid': return 'ri-plug-line';
      case 'generator': return 'ri-gas-station-line';
      case 'solar': return 'ri-sun-line';
      case 'battery': return 'ri-battery-charge-line';
      case 'wind': return 'ri-windy-line';
      case 'hybrid': return 'ri-flashlight-line';
      default: return 'ri-flashlight-line';
    }
  };

  // NEW: Get source type color
  const getSourceTypeColor = (type: string) => {
    switch (type) {
      case 'grid': return 'text-green-600 bg-green-50 border-green-200';
      case 'generator': return 'text-red-600 bg-red-50 border-red-200';
      case 'solar': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'battery': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'wind': return 'text-teal-600 bg-teal-50 border-teal-200';
      case 'hybrid': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Energy Sources Overview</h1>
          <p className="text-gray-600">National power generation capacity and performance metrics</p>
        </div>
        <div className="flex items-center space-x-3">
          {/* NEW: Add Source Button */}
          <button 
            onClick={() => setShowAddSourceModal(true)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors whitespace-nowrap flex items-center space-x-2"
          >
            <i className="ri-add-line"></i>
            <span>Add Source</span>
          </button>
          <button className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors whitespace-nowrap flex items-center space-x-2">
            <i className="ri-refresh-line"></i>
            <span>Refresh Data</span>
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors whitespace-nowrap flex items-center space-x-2">
            <i className="ri-download-line"></i>
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Total Capacity Summary */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Total Generation Capacity</h3>
            <p className="text-sm text-gray-600">Combined power generation across all sources</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-gray-900">
              {energySourceOverview.reduce((sum, source) => sum + source.capacity, 0).toFixed(1)} MW
            </div>
            <div className="text-sm text-gray-600">Total Installed Capacity</div>
          </div>
        </div>
        
        {/* Capacity Distribution Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
            <span>Capacity Distribution</span>
            <span>100%</span>
          </div>
          <div className="h-4 bg-gray-200 rounded-full overflow-hidden flex">
            {energySourceOverview.map((source, index) => {
              const totalCapacity = energySourceOverview.reduce((sum, s) => sum + s.capacity, 0);
              const percentage = (source.capacity / totalCapacity) * 100;
              return (
                <div
                  key={source.id}
                  className={`h-full ${source.color}`}
                  style={{ width: `${percentage}%` }}
                  title={`${source.name}: ${percentage.toFixed(1)}%`}
                ></div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-6 text-sm">
          {energySourceOverview.map(source => {
            const totalCapacity = energySourceOverview.reduce((sum, s) => sum + s.capacity, 0);
            const percentage = (source.capacity / totalCapacity) * 100;
            return (
              <div key={source.id} className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${source.color}`}></div>
                <span className="text-gray-700">{source.name}</span>
                <span className="text-gray-500">({percentage.toFixed(1)}%)</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Energy Source Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {energySourceOverview.map(source => (
          <div
            key={source.id}
            onClick={() => handleSourceClick(source)}
            className={`bg-white rounded-xl shadow-sm border-2 p-6 hover:shadow-lg transition-all cursor-pointer ${source.borderColor} ${source.bgColor}`}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className={`w-12 h-12 rounded-xl ${source.bgColor} border ${source.borderColor} flex items-center justify-center`}>
                <i className={`${source.icon} text-2xl ${source.textColor}`}></i>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-1">
                  <i className={getTrendIcon(source.trend)}></i>
                  <span className={`text-sm font-medium ${source.trend > 0 ? 'text-green-600' : source.trend < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                    {source.trend > 0 ? '+' : ''}{source.trend}%
                  </span>
                </div>
                <div className="text-xs text-gray-500">7-day trend</div>
              </div>
            </div>

            {/* Source Name */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-gray-900">{source.name}</h3>
            </div>

            {/* Metrics */}
            <div className="space-y-4">
              {/* Utilization */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Utilization</span>
                  <span className="text-lg font-bold text-gray-900">{source.utilization}%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getUtilizationColor(source.utilization)} transition-all`}
                    style={{ width: `${source.utilization}%` }}
                  ></div>
                </div>
              </div>

              {/* Capacity */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Capacity</span>
                <span className="font-semibold text-gray-900">{source.capacity} MW</span>
              </div>

              {/* Cost/kWh */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Cost/kWh</span>
                <span className="font-semibold text-gray-900">₦{source.costPerKWh}</span>
              </div>

              {/* Active Sites */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Active Sites</span>
                <span className="font-semibold text-gray-900">{source.activeSites.toLocaleString()}</span>
              </div>

              {/* Reliability */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Reliability</span>
                  <span className="font-semibold text-gray-900">{source.reliability}%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getEfficiencyColor(source.reliability)} transition-all`}
                    style={{ width: `${source.reliability}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Click to expand */}
            <div className="mt-6 pt-4 border-t border-gray-200 text-center">
              <span className="text-xs text-gray-500">Click for detailed analysis</span>
            </div>
          </div>
        ))}
      </div>

      {/* Performance Summary */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Performance Summary</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-2xl font-bold text-blue-600">
              {energySourceOverview.reduce((sum, source) => sum + (source.capacity * source.utilization / 100), 0).toFixed(1)} MW
            </div>
            <div className="text-sm text-blue-700">Current Output</div>
          </div>
          
          <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="text-2xl font-bold text-green-600">
              {(energySourceOverview.reduce((sum, source) => sum + source.reliability, 0) / energySourceOverview.length).toFixed(1)}%
            </div>
            <div className="text-sm text-green-700">Average Reliability</div>
          </div>
          
          <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <div className="text-2xl font-bold text-yellow-600">
              ₦{(energySourceOverview.reduce((sum, source) => sum + (source.costPerKWh * source.capacity), 0) / energySourceOverview.reduce((sum, source) => sum + source.capacity, 0)).toFixed(1)}
            </div>
            <div className="text-sm text-yellow-700">Avg Cost/kWh</div>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
            <div className="text-2xl font-bold text-purple-600">
              {energySourceOverview.reduce((sum, source) => sum + source.activeSites, 0).toLocaleString()}
            </div>
            <div className="text-sm text-purple-700">Total Active Sites</div>
          </div>
        </div>
      </div>

      {/* Source Details Modal */}
      {showSourceDetails && selectedSourceData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-lg ${energySourceOverview.find(s => s.id === selectedSourceData.id)?.bgColor} border ${energySourceOverview.find(s => s.id === selectedSourceData.id)?.borderColor}`}>
                    <i className={`${energySourceOverview.find(s => s.id === selectedSourceData.id)?.icon} text-2xl ${energySourceOverview.find(s => s.id === selectedSourceData.id)?.textColor}`}></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{selectedSourceData.name} - Detailed Analysis</h3>
                    <p className="text-sm text-gray-600">Comprehensive performance metrics and operational data</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowSourceDetails(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-center">
                  <div className="text-2xl font-bold text-blue-600">{selectedSourceData.capacity.toLocaleString()} kW</div>
                  <div className="text-sm text-blue-700">Total Capacity</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center">
                  <div className="text-2xl font-bold text-green-600">{selectedSourceData.currentOutput.toLocaleString()} kW</div>
                  <div className="text-sm text-green-700">Current Output</div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-center">
                  <div className="text-2xl font-bold text-yellow-600">{selectedSourceData.utilization}%</div>
                  <div className="text-sm text-yellow-700">Utilization Rate</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 text-center">
                  <div className="text-2xl font-bold text-purple-600">{selectedSourceData.reliability}%</div>
                  <div className="text-sm text-purple-700">Reliability Score</div>
                </div>
              </div>

              {/* Regional Distribution Chart */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Regional Distribution</h4>
                <div className="bg-gray-50 p-6 rounded-lg">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {regionalData.map((region) => (
                      <div 
                        key={region.id} 
                        onClick={() => handleRegionalClick(region.name, region.percentage)}
                        className="bg-white p-4 rounded-lg border border-gray-200 cursor-pointer hover:shadow-md hover:border-blue-300 transition-all"
                      >
                        <div className="text-lg font-bold text-gray-900">{region.percentage}%</div>
                        <div className="text-sm text-gray-600">{region.name}</div>
                        <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-green-500"
                            style={{ width: `${region.percentage}%` }}
                          ></div>
                        </div>
                        <div className="mt-3 text-xs text-blue-600 font-medium">
                          Click for regional details
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Peak Usage Today</span>
                      <span className="font-semibold text-gray-900">{Math.round(selectedSourceData.capacity * 0.85).toLocaleString()} MW</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Efficiency Rating</span>
                      <span className="font-semibold text-gray-900">{selectedSourceData.reliability}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: `${selectedSourceData.reliability}%` }}></div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Cost Optimization</span>
                      <span className="font-semibold text-green-600">+₦2.4M saved</span>
                    </div>
                    <div className="text-xs text-gray-500">Compared to last month</div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Technical Details</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Manufacturer</span>
                      <span className="font-semibold text-gray-900">{selectedSourceData.details.manufacturer}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Model</span>
                      <span className="font-semibold text-gray-900">{selectedSourceData.details.model}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Operating Hours</span>
                      <span className="font-semibold text-gray-900">{selectedSourceData.details.operatingHours.toLocaleString()} hrs</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Power Factor</span>
                      <span className="font-semibold text-gray-900">{selectedSourceData.details.powerFactor}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Frequency</span>
                      <span className="font-semibold text-gray-900">{selectedSourceData.details.frequency} Hz</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap">
                  Export Detailed Report
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
                  Optimize Performance
                </button>
                <button
                  onClick={() => setShowSourceDetails(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Regional Details Modal */}
      {showRegionalModal && selectedRegion && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedRegion.name} Region Analysis</h3>
                  <p className="text-sm text-gray-600">Comprehensive regional energy infrastructure overview</p>
                </div>
                <button
                  onClick={() => setShowRegionalModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-center">
                  <div className="text-2xl font-bold text-blue-600">{selectedRegion.sites.toLocaleString()}</div>
                  <div className="text-sm text-blue-700">Active Sites</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center">
                  <div className="text-2xl font-bold text-green-600">{selectedRegion.capacity} MW</div>
                  <div className="text-sm text-green-700">Total Capacity</div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-center">
                  <div className={`text-2xl font-bold ${getReliabilityColor(selectedRegion.avgReliability)}`}>
                    {selectedRegion.avgReliability}%
                  </div>
                  <div className="text-sm text-yellow-700">Avg Reliability</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 text-center">
                  <div className="text-2xl font-bold text-purple-600">{selectedRegion.peakDemand} MW</div>
                  <div className="text-sm text-purple-700">Peak Demand</div>
                </div>
              </div>

              {/* Energy Mix Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Energy Mix Distribution</h4>
                  <div className="space-y-4">
                    {Object.entries(selectedRegion.energyMix).map(([source, percentage]) => (
                      <div key={source} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <i className={`${getEnergyMixIcon(source)} ${getEnergyMixColor(source)}`}></i>
                          <span className="capitalize text-gray-700">{source}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-gray-900">{percentage}%</div>
                          <div className="w-20 bg-gray-200 rounded-full h-2 mt-1">
                            <div
                              className={`h-2 rounded-full ${source === 'grid' ? 'bg-blue-500' : source === 'generator' ? 'bg-red-500' : source === 'solar' ? 'bg-yellow-500' : 'bg-green-500'}`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Infrastructure Overview</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Fiber Connections</span>
                      <span className="font-semibold text-gray-900">{selectedRegion.infrastructure.fiberConnections}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Backup Sites</span>
                      <span className="font-semibold text-gray-900">{selectedRegion.infrastructure.backupSites}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Maintenance Teams</span>
                      <span className="font-semibold text-gray-900">{selectedRegion.infrastructure.maintenanceTeams}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Monthly Consumption</span>
                      <span className="font-semibold text-gray-900">{selectedRegion.monthlyConsumption.toLocaleString()} kWh</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Major Cities */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Major Cities</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedRegion.majorCities.map(city => (
                    <span key={city} className="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">
                      {city}
                    </span>
                  ))}
                </div>
              </div>

              {/* Challenges and Opportunities */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-red-50 p-6 rounded-lg border border-red-200">
                  <h4 className="text-lg font-semibold text-red-900 mb-4 flex items-center">
                    <i className="ri-alert-line text-red-600 mr-2"></i>
                    Key Challenges
                  </h4>
                  <ul className="space-y-2">
                    {selectedRegion.challenges.map((challenge, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <i className="ri-arrow-right-s-line text-red-600 mt-0.5 flex-shrink-0"></i>
                        <span className="text-sm text-red-800">{challenge}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                  <h4 className="text-lg font-semibold text-green-900 mb-4 flex items-center">
                    <i className="ri-lightbulb-line text-green-600 mr-2"></i>
                    Growth Opportunities
                  </h4>
                  <ul className="space-y-2">
                    {selectedRegion.opportunities.map((opportunity, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <i className="ri-arrow-right-s-line text-green-600 mt-0.5 flex-shrink-0"></i>
                        <span className="text-sm text-green-800">{opportunity}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Regional Performance Insights */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
                <h5 className="font-semibold text-blue-900 mb-3 flex items-center">
                  <i class="ri-bar-chart-2-line text-blue-600 mr-2"></i>
                  Performance Insights
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
                  <div>
                    • Market share: {selectedRegion.percentage}% of national capacity
                  </div>
                  <div>
                    • Reliability rating: {selectedRegion.avgReliability >= 80 ? 'Excellent' : selectedRegion.avgReliability >= 70 ? 'Good' : 'Needs Improvement'}
                  </div>
                  <div>
                    • Primary energy source: {Object.entries(selectedRegion.energyMix).reduce((a, b) => a[1] > b[1] ? a : b)[0]}
                  </div>
                  <div>
                    • Growth potential: {selectedRegion.opportunities.length > 2 ? 'High' : 'Moderate'}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap">
                  Export Regional Report
                </button>
                <button 
                  onClick={() => handleViewRegionalSites(selectedRegion)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                >
                  View Regional Sites
                </button>
                <button
                  onClick={() => setShowRegionalModal(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Regional Sites Modal - Update the table with working View Details button */}
      {showRegionalSites && selectedRegion && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedRegion.name} Regional Sites</h3>
                  <p className="text-sm text-gray-600">Detailed view of all sites in {selectedRegion.name} region</p>
                </div>
                <button
                  onClick={() => setShowRegionalSites(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Region Summary */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-center">
                  <div className="text-2xl font-bold text-blue-600">{selectedRegion.sites.length}</div>
                  <div className="text-sm text-blue-700">Sample Sites</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {selectedRegion.sites.filter(site => site.status === 'online').length}
                  </div>
                  <div className="text-sm text-green-700">Online</div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {selectedRegion.sites.filter(site => site.status === 'warning').length}
                  </div>
                  <div className="text-sm text-yellow-700">Warning</div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg border border-red-200 text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {selectedRegion.sites.filter(site => site.status === 'critical').length}
                  </div>
                  <div className="text-sm text-red-700">Critical</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {selectedRegion.sites.reduce((sum, site) => sum + site.alerts, 0)}
                  </div>
                  <div className="text-sm text-purple-700">Total Alerts</div>
                </div>
              </div>

              {/* Sites Table */}
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                  <h4 className="text-lg font-semibold text-gray-900">Site Details</h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Site</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Uptime</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Energy Source</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tenants</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Consumption</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Alerts</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {selectedRegion.sites.map(site => (
                        <tr key={site.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{site.name}</div>
                              <div className="text-sm text-gray-500">{site.id}</div>
                              <div className="text-xs text-gray-400">
                                {site.lat.toFixed(4)}, {site.lng.toFixed(4)}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(site.status)}`}>
                              {site.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{site.uptime}%</div>
                            <div className="w-20 bg-gray-200 rounded-full h-2 mt-1">
                              <div
                                className={`h-2 rounded-full ${site.uptime >= 99 ? 'bg-green-500' : site.uptime >= 95 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                style={{ width: `${site.uptime}%` }}
                              ></div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center space-x-2">
                              <i className={`${getEnergySourceIcon(site.energySource)} text-sm text-gray-600`}></i>
                              <span className="text-sm text-gray-900 capitalize">{site.energySource}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1">
                              {site.tenants.slice(0, 2).map(tenant => (
                                <span key={tenant} className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full">
                                  {tenant}
                                </span>
                              ))}
                              {site.tenants.length > 2 && (
                                <span className="text-xs text-gray-500">+{site.tenants.length - 2}</span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {(site.monthlyConsumption / 1000).toFixed(1)}k kWh
                            </div>
                            <div className="text-xs text-gray-500">Monthly</div>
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
                            <div className="flex space-x-2">
                              <button
                                onClick={() => {
                                  if (onViewChange) {
                                    onViewChange('map');
                                  }
                                }}
                                className="text-blue-600 hover:text-blue-800 transition-colors"
                                title="View on Map"
                              >
                                <i className="ri-map-pin-line w-4 h-4 flex items-center justify-center"></i>
                              </button>
                              <button
                                onClick={() => handleViewSiteDetails(site)}
                                className="text-gray-600 hover:text-gray-800 transition-colors"
                                title="View Details"
                              >
                                <i className="ri-eye-line w-4 h-4 flex items-center justify-center"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Regional Map */}
              <div className="mt-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Regional Coverage Map</h4>
                <div className="bg-gray-100 p-4 rounded-lg">
                  <div className="h-64 bg-gray-200 rounded-lg relative overflow-hidden">
                    <iframe
                      src={`https://www.google.com/maps/embed/v1/view?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dOAV_Y_3yqjc_M&center=${selectedRegion.sites[0]?.lat || 9.0820},${selectedRegion.sites[0]?.lng || 8.6753}&zoom=8&maptype=roadmap`}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    ></iframe>
                  </div>
                  <div className="mt-4 text-center text-sm text-gray-600">
                    {selectedRegion.name} region showing {selectedRegion.sites.length} sample sites out of {selectedRegion.sites.toLocaleString()} total sites
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap">
                  Export Site List
                </button>
                <button
                  onClick={() => {
                    if (onViewChange) {
                      onViewChange('map');
                    }
                    setShowRegionalSites(false);
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap"
                >
                  View on Map
                </button>
                <button
                  onClick={() => setShowRegionalSites(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* NEW: Site Details Modal */}
      {showSiteDetails && selectedSiteDetail && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedSiteDetail.name}</h3>
                  <p className="text-sm text-gray-600">Site ID: {selectedSiteDetail.id} • Comprehensive site analysis and operational data</p>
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
              {/* Site Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-center">
                  <div className="text-2xl font-bold text-blue-600">{selectedSiteDetail.uptime}%</div>
                  <div className="text-sm text-blue-700">Uptime</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center">
                  <div className="text-2xl font-bold text-green-600">{(selectedSiteDetail.monthlyConsumption / 1000).toFixed(1)}k</div>
                  <div className="text-sm text-green-700">kWh/Month</div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-center">
                  <div className="text-2xl font-bold text-yellow-600">{selectedSiteDetail.tenants.length}</div>
                  <div className="text-sm text-yellow-700">Tenants</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 text-center">
                  <div className="text-2xl font-bold text-purple-600">{selectedSiteDetail.operations.performance.efficiency}%</div>
                  <div className="text-sm text-purple-700">Efficiency</div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200 text-center">
                  <div className="text-2xl font-bold text-orange-600">₦{(selectedSiteDetail.financial.profitability).toFixed(1)}%</div>
                  <div className="text-sm text-orange-700">Profitability</div>
                </div>
              </div>

              {/* Location & Status */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <i className="ri-map-pin-line text-blue-600 mr-2"></i>
                    Location Details
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Address</span>
                      <span className="font-medium text-gray-900 text-right">{selectedSiteDetail.location.address}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">State</span>
                      <span className="font-medium text-gray-900">{selectedSiteDetail.location.state}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">LGA</span>
                      <span className="font-medium text-gray-900">{selectedSiteDetail.location.localGovernment}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Coordinates</span>
                      <span className="font-mono text-sm text-gray-900">
                        {selectedSiteDetail.location.coordinates.lat.toFixed(4)}, {selectedSiteDetail.location.coordinates.lng.toFixed(4)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <i className="ri-dashboard-line text-green-600 mr-2"></i>
                    Operational Status
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Current Status</span>
                      <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(selectedSiteDetail.status)}`}>
                        {selectedSiteDetail.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Primary Energy</span>
                      <div className="flex items-center space-x-2">
                        <i className={`${getEnergySourceIcon(selectedSiteDetail.energySource)} text-gray-600`}></i>
                        <span className="font-medium text-gray-900 capitalize">{selectedSiteDetail.energySource}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Availability</span>
                      <span className="font-medium text-gray-900">{selectedSiteDetail.operations.performance.availability}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Active Alerts</span>
                      <span className={`font-medium ${selectedSiteDetail.alerts > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                        {selectedSiteDetail.alerts}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Technical Equipment */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <i className="ri-settings-3-line text-purple-600 mr-2"></i>
                  Technical Equipment
                </h4>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Towers */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h5 className="font-semibold text-gray-900 mb-3">Communication Towers</h5>
                    <div className="space-y-2">
                      {selectedSiteDetail.technical.equipmentDetails.towers.map((tower, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm text-gray-700">{tower.type}</span>
                          <span className="text-sm font-medium text-gray-900">{tower.count}x {tower.height}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Generators */}
                  {selectedSiteDetail.technical.equipmentDetails.generators.length > 0 && (
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <h5 className="font-semibold text-gray-900 mb-3">Generators</h5>
                      <div className="space-y-3">
                        {selectedSiteDetail.technical.equipmentDetails.generators.map((gen, index) => (
                          <div key={index} className="p-2 bg-gray-50 rounded">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-900">{gen.model}</span>
                              <span className="text-sm text-gray-600">{gen.capacity}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                              <span>Fuel: {gen.fuelLevel}%</span>
                              <span>Runtime: {gen.runtime}h</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Batteries */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h5 className="font-semibold text-gray-900 mb-3">Battery Systems</h5>
                    <div className="space-y-3">
                      {selectedSiteDetail.technical.equipmentDetails.batteries.map((battery, index) => (
                        <div key={index} className="p-2 bg-gray-50 rounded">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-gray-900">{battery.type}</span>
                            <span className="text-sm text-gray-600">{battery.capacity}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                            <span>SOC: {battery.soc}%</span>
                            <span>Temp: {battery.temperature}°C</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Solar */}
                  {selectedSiteDetail.technical.equipmentDetails.solar.length > 0 && (
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <h5 className="font-semibold text-gray-900 mb-3">Solar Systems</h5>
                      <div className="space-y-3">
                        {selectedSiteDetail.technical.equipmentDetails.solar.map((solar, index) => (
                          <div key={index} className="p-2 bg-gray-50 rounded">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-900">{solar.panels} Panels</span>
                              <span className="text-sm text-gray-600">{solar.capacity}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                              <span>Efficiency: {solar.efficiency}%</span>
                              <span>Output: {solar.output}kW</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Financial Performance */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <i className="ri-money-dollar-circle-line text-green-600 mr-2"></i>
                    Financial Performance
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Monthly Revenue</span>
                      <span className="font-semibold text-green-600">₦{selectedSiteDetail.financial.revenue.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Operating Cost</span>
                      <span className="font-semibold text-red-600">₦{selectedSiteDetail.financial.monthlyOperatingCost.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Energy Cost</span>
                      <span className="font-semibold text-gray-900">₦{selectedSiteDetail.financial.energyCost.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Maintenance Cost</span>
                      <span className="font-semibold text-gray-900">₦{selectedSiteDetail.financial.maintenanceCost.toLocaleString()}</span>
                    </div>
                    <div className="pt-2 border-t border-gray-200">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 font-medium">Profitability</span>
                        <span className={`font-bold ${selectedSiteDetail.financial.profitability > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {selectedSiteDetail.financial.profitability.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <i className="ri-leaf-line text-green-600 mr-2"></i>
                    Environmental Impact
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">CO₂ Emissions</span>
                      <span className="font-semibold text-gray-900">{selectedSiteDetail.operations.environmental.co2Emissions}kg/month</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Fuel Consumption</span>
                      <span className="font-semibold text-gray-900">{selectedSiteDetail.operations.environmental.fuelConsumption}L/month</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Solar Generation</span>
                      <span className="font-semibold text-green-600">{selectedSiteDetail.operations.environmental.solarGeneration}kWh</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Waste Reduction</span>
                      <span className="font-semibold text-green-600">{selectedSiteDetail.operations.environmental.wasteReduction}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Compliance Status */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <i className="ri-shield-check-line text-blue-600 mr-2"></i>
                  Compliance & Certifications
                </h4>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Licenses */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h5 className="font-semibold text-gray-900 mb-3">Active Licenses</h5>
                    <div className="space-y-2">
                      {selectedSiteDetail.compliance.licenses.map((license, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{license.type}</div>
                            <div className="text-xs text-gray-600">Expires: {license.expiry}</div>
                          </div>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getComplianceStatusColor(license.status)}`}>
                            {license.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Inspections */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h5 className="font-semibold text-gray-900 mb-3">Recent Inspections</h5>
                    <div className="space-y-2">
                      {selectedSiteDetail.compliance.inspections.map((inspection, index) => (
                        <div key={index} className="p-2 bg-gray-50 rounded">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-gray-900">{inspection.type}</span>
                            <span className={`text-xs font-medium ${getInspectionResultColor(inspection.result)}`}>
                              {inspection.result}
                            </span>
                          </div>
                          <div className="text-xs text-gray-600">
                            Last: {inspection.date} • Next Due: {inspection.nextDue}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Certifications */}
                <div className="mt-4">
                  <h5 className="font-semibold text-gray-900 mb-2">Certifications</h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedSiteDetail.compliance.certifications.map((cert, index) => (
                      <span key={index} className="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">
                        {cert}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tenant Information */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <i className="ri-user-line text-purple-600 mr-2"></i>
                  Active Tenants
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {selectedSiteDetail.tenants.map((tenant, index) => (
                    <div key={index} className="bg-white border border-gray-200 rounded-lg p-4 text-center">
                      <div className="font-semibold text-gray-900 mb-2">{tenant}</div>
                      <div className="text-sm text-gray-600">Active Tenant</div>
                      <div className="mt-2">
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                          Service Active
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap">
                  Export Site Report
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
                  Schedule Maintenance
                </button>
                <button
                  onClick={() => {
                    if (onViewChange) {
                      onViewChange('map');
                    }
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap"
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

      {/* NEW: Add Source Modal */}
      {showAddSourceModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Add New Energy Source</h3>
                  <p className="text-sm text-gray-600">Configure a new energy source for your network infrastructure</p>
                </div>
                <button
                  onClick={() => setShowAddSourceModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-6">
                {/* Source Type Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Energy Source Type <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {[
                      { type: 'grid', label: 'Grid Power', desc: 'PHCN/Utility grid connection' },
                      { type: 'generator', label: 'Generator', desc: 'Diesel/Gas powered generator' },
                      { type: 'solar', label: 'Solar Power', desc: 'Photovoltaic solar panels' },
                      { type: 'battery', label: 'Battery Storage', desc: 'Energy storage system' },
                      { type: 'wind', label: 'Wind Power', desc: 'Wind turbine generator' },
                      { type: 'hybrid', label: 'Hybrid System', desc: 'Combined energy sources' }
                    ].map(option => (
                      <button
                        key={option.type}
                        type="button"
                        onClick={() => setNewSource(prev => ({ ...prev, type: option.type as any }))}
                        className={`p-4 border-2 rounded-lg text-left transition-all ${
                          newSource.type === option.type
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center space-x-3 mb-2">
                          <i className={`${getSourceTypeIcon(option.type)} text-2xl ${
                            newSource.type === option.type ? 'text-blue-600' : 'text-gray-400'
                          }`}></i>
                          <div className={`font-medium ${
                            newSource.type === option.type ? 'text-blue-900' : 'text-gray-900'
                          }`}>
                            {option.label}
                          </div>
                        </div>
                        <div className={`text-xs ${
                          newSource.type === option.type ? 'text-blue-700' : 'text-gray-600'
                        }`}>
                          {option.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Basic Information */}
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Source Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newSource.name}
                        onChange={(e) => setNewSource(prev => ({ ...prev, name: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          validationErrors.name ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="Enter source name"
                      />
                      {validationErrors.name && (
                        <p className="mt-1 text-sm text-red-600">{validationErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Capacity (kW) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={newSource.capacity || ''}
                        onChange={(e) => setNewSource(prev => ({ ...prev, capacity: Number(e.target.value) }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          validationErrors.capacity ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="Enter capacity in kW"
                      />
                      {validationErrors.capacity && (
                        <p className="mt-1 text-sm text-red-600">{validationErrors.capacity}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Location <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newSource.location}
                        onChange={(e) => setNewSource(prev => ({ ...prev, location: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          validationErrors.location ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="Enter location address"
                      />
                      {validationErrors.location && (
                        <p className="mt-1 text-sm text-red-600">{validationErrors.location}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Region <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={newSource.region}
                        onChange={(e) => setNewSource(prev => ({ ...prev, region: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8 ${
                          validationErrors.region ? 'border-red-300' : 'border-gray-300'
                        }`}
                      >
                        <option value="">Select region</option>
                        <option value="south-west">South-West</option>
                        <option value="south-east">South-East</option>
                        <option value="south-south">South-South</option>
                        <option value="north-central">North-Central</option>
                        <option value="north-west">North-West</option>
                        <option value="north-east">North-East</option>
                      </select>
                      {validationErrors.region && (
                        <p className="mt-1 text-sm text-red-600">{validationErrors.region}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Site ID
                      </label>
                      <input
                        type="text"
                        value={newSource.siteId}
                        onChange={(e) => setNewSource(prev => ({ ...prev, siteId: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Optional site identifier"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cost per kWh (₦) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={newSource.costPerKWh || ''}
                        onChange={(e) => setNewSource(prev => ({ ...prev, costPerKWh: Number(e.target.value) }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          validationErrors.costPerKWh ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="Enter cost per kWh"
                      />
                      {validationErrors.costPerKWh && (
                        <p className="mt-1 text-sm text-red-600">{validationErrors.costPerKWh}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Equipment Details */}
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Equipment Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Manufacturer <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newSource.manufacturer}
                        onChange={(e) => setNewSource(prev => ({ ...prev, manufacturer: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          validationErrors.manufacturer ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="Enter manufacturer name"
                      />
                      {validationErrors.manufacturer && (
                        <p className="mt-1 text-sm text-red-600">{validationErrors.manufacturer}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Model <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newSource.model}
                        onChange={(e) => setNewSource(prev => ({ ...prev, model: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          validationErrors.model ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="Enter model number"
                      />
                      {validationErrors.model && (
                        <p className="mt-1 text-sm text-red-600">{validationErrors.model}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Serial Number
                      </label>
                      <input
                        type="text"
                        value={newSource.serialNumber}
                        onChange={(e) => setNewSource(prev => ({ ...prev, serialNumber: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter serial number"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Installation Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={newSource.installDate}
                        onChange={(e) => setNewSource(prev => ({ ...prev, installDate: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          validationErrors.installDate ? 'border-red-300' : 'border-gray-300'
                        }`}
                      />
                      {validationErrors.installDate && (
                        <p className="mt-1 text-sm text-red-600">{validationErrors.installDate}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Warranty Expiry
                      </label>
                      <input
                        type="date"
                        value={newSource.warrantyExpiry}
                        onChange={(e) => setNewSource(prev => ({ ...prev, warrantyExpiry: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Source Type Specific Fields */}
                {getSourceTypeFields() && (
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">
                      {newSource.type.charAt(0).toUpperCase() + newSource.type.slice(1)} Specific Details
                    </h4>
                    {getSourceTypeFields()}
                  </div>
                )}

                {/* Additional Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Notes
                  </label>
                  <textarea
                    value={newSource.notes}
                    onChange={(e) => setNewSource(prev => ({ ...prev, notes: e.target.value }))}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter any additional notes or specifications..."
                  />
                </div>

                {/* Preview */}
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h5 className="font-semibold text-blue-900 mb-3">Configuration Preview</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <i className={`${getSourceTypeIcon(newSource.type)} text-blue-600`}></i>
                        <span className="text-blue-800">
                          {newSource.name || 'Unnamed Source'} ({newSource.type})
                        </span>
                      </div>
                      <div className="text-blue-700">
                        Capacity: {newSource.capacity || 0} kW
                      </div>
                      <div className="text-blue-700">
                        Location: {newSource.location || 'Not specified'}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="text-blue-700">
                        Region: {newSource.region || 'Not selected'}
                      </div>
                      <div className="text-blue-700">
                        Manufacturer: {newSource.manufacturer || 'Not specified'}
                      </div>
                      <div className="text-blue-700">
                        Cost/kWh: ₦{newSource.costPerKWh || 0}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setShowAddSourceModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddSource}
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <i className="ri-loader-2-line animate-spin"></i>
                      <span>Adding Source...</span>
                    </>
                  ) : (
                    <>
                      <i className="ri-add-line"></i>
                      <span>Add Energy Source</span>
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

