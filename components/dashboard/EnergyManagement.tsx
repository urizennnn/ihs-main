'use client';

import { useState, useCallback } from 'react';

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
  costPerKWh: number;
  utilization: number;
  trend: number;
  lastMaintenance: string;
  nextMaintenance: string;
  alerts: number;
  details: {
    manufacturer: string;
    model: string;
    serialNumber: string;
    installDate: string;
    warrantyExpiry: string;
    operatingHours: number;
    temperature: number;
    voltage: number;
    frequency: number;
    fuelLevel?: number;
    soc?: number;
    powerFactor: number;
  };
  performance: {
    dailyGeneration: number;
    monthlyGeneration: number;
    yearlyGeneration: number;
    co2Emissions: number;
    fuelConsumption: number;
    maintenanceCost: number;
    operatingCost: number;
  };
}

interface EnergyConsumption {
  siteId: string;
  siteName: string;
  region: string;
  currentLoad: number;
  peakLoad: number;
  avgLoad: number;
  dailyConsumption: number;
  monthlyConsumption: number;
  efficiency: number;
  powerFactor: number;
  loadProfile: Array<{ time: string; load: number; predicted: number }>;
  tenants: string[];
  energySources: string[];
  costAnalysis: {
    dailyCost: number;
    monthlyCost: number;
    costPerKWh: number;
    savingsOpportunity: number;
  };
}

interface EnergyOptimization {
  id: string;
  type: 'load_balancing' | 'energy_mix' | 'demand_response' | 'efficiency' | 'cost_reduction';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  savings: number;
  implementation: string;
  timeframe: string;
  status: 'recommended' | 'in_progress' | 'completed' | 'rejected';
  priority: number;
  requirements: string[];
  benefits: string[];
}

interface EnergyForecast {
  period: string;
  demandForecast: number;
  generationForecast: number;
  gridAvailability: number;
  solarPotential: number;
  windPotential: number;
  batteryRequirement: number;
  fuelRequirement: number;
  costForecast: number;
  recommendations: string[];
}

export default function EnergyManagement() {
  const [activeTab, setActiveTab] = useState<'overview' | 'sources' | 'consumption' | 'optimization' | 'forecasting'>('overview');
  const [selectedSource, setSelectedSource] = useState<EnergySource | null>(null);
  const [selectedConsumption, setSelectedConsumption] = useState<EnergyConsumption | null>(null);
  const [showSourceDetails, setShowSourceDetails] = useState(false);
  const [showConsumptionDetails, setShowConsumptionDetails] = useState(false);
  const [showOptimizationModal, setShowOptimizationModal] = useState(false);
  const [selectedOptimization, setSelectedOptimization] = useState<EnergyOptimization | null>(null);
  const [timeRange, setTimeRange] = useState('24h');
  const [filterRegion, setFilterRegion] = useState('all');
  const [filterSourceType, setFilterSourceType] = useState('all');

  // Sample energy sources data
  const energySources: EnergySource[] = [
    {
      id: 'GRID-001',
      name: 'PHCN Main Grid',
      type: 'grid',
      capacity: 1200000,
      currentOutput: 850000,
      efficiency: 87.5,
      status: 'online',
      uptime: 76.2,
      location: 'National Grid',
      region: 'National',
      costPerKWh: 18.5,
      utilization: 70.8,
      trend: 2.1,
      lastMaintenance: '2024-01-15',
      nextMaintenance: '2024-04-15',
      alerts: 2,
      details: {
        manufacturer: 'PHCN/EKEDC',
        model: 'High Voltage Grid Connection',
        serialNumber: 'GRID-NG-001',
        installDate: '2020-01-01',
        warrantyExpiry: '2025-12-31',
        operatingHours: 35040,
        temperature: 28,
        voltage: 11000,
        frequency: 50.0,
        powerFactor: 0.95
      },
      performance: {
        dailyGeneration: 20400000,
        monthlyGeneration: 612000000,
        yearlyGeneration: 7446000000,
        co2Emissions: 3723000,
        fuelConsumption: 0,
        maintenanceCost: 5200000,
        operatingCost: 142500000
      }
    },
    {
      id: 'GEN-001',
      name: 'Diesel Generator Array',
      type: 'generator',
      capacity: 450000,
      currentOutput: 320000,
      efficiency: 94.6,
      status: 'warning',
      uptime: 91.4,
      location: 'Multiple Sites',
      region: 'National',
      costPerKWh: 45.2,
      utilization: 71.1,
      trend: -8.7,
      lastMaintenance: '2024-01-20',
      nextMaintenance: '2024-03-20',
      alerts: 5,
      details: {
        manufacturer: 'Caterpillar Inc.',
        model: '3512B Series',
        serialNumber: 'GEN-NG-001',
        installDate: '2021-06-15',
        warrantyExpiry: '2024-06-14',
        operatingHours: 22500,
        temperature: 65,
        voltage: 415,
        frequency: 50.0,
        fuelLevel: 68,
        powerFactor: 0.92
      },
      performance: {
        dailyGeneration: 7680000,
        monthlyGeneration: 230400000,
        yearlyGeneration: 2803200000,
        co2Emissions: 2242560,
        fuelConsumption: 112500,
        maintenanceCost: 8500000,
        operatingCost: 127500000
      }
    },
    {
      id: 'SOL-001',
      name: 'Solar Panel Network',
      type: 'solar',
      capacity: 180000,
      currentOutput: 125000,
      efficiency: 22.1,
      status: 'online',
      uptime: 65.4,
      location: 'Multiple Sites',
      region: 'National',
      costPerKWh: 6.75,
      utilization: 69.4,
      trend: 15.2,
      lastMaintenance: '2024-01-10',
      nextMaintenance: '2024-04-10',
      alerts: 1,
      details: {
        manufacturer: 'Jinko Solar',
        model: 'JKM540M-7RL3-TV',
        serialNumber: 'SOL-NG-001',
        installDate: '2022-03-20',
        warrantyExpiry: '2032-03-19',
        operatingHours: 15600,
        temperature: 35,
        voltage: 415,
        frequency: 50.0,
        powerFactor: 0.98
      },
      performance: {
        dailyGeneration: 3000000,
        monthlyGeneration: 90000000,
        yearlyGeneration: 1095000000,
        co2Emissions: 0,
        fuelConsumption: 0,
        maintenanceCost: 2100000,
        operatingCost: 7400000
      }
    },
    {
      id: 'BAT-001',
      name: 'Battery Storage System',
      type: 'battery',
      capacity: 85000,
      currentOutput: 35000,
      efficiency: 89.1,
      status: 'online',
      uptime: 94.8,
      location: 'Multiple Sites',
      region: 'National',
      costPerKWh: 12.3,
      utilization: 41.2,
      trend: 3.4,
      lastMaintenance: '2024-01-25',
      nextMaintenance: '2024-04-25',
      alerts: 0,
      details: {
        manufacturer: 'Tesla Energy',
        model: 'Powerpack 2',
        serialNumber: 'BAT-NG-001',
        installDate: '2022-08-10',
        warrantyExpiry: '2032-08-09',
        operatingHours: 12480,
        temperature: 25,
        voltage: 415,
        frequency: 50.0,
        soc: 75,
        powerFactor: 0.96
      },
      performance: {
        dailyGeneration: 840000,
        monthlyGeneration: 25200000,
        yearlyGeneration: 306600000,
        co2Emissions: 0,
        fuelConsumption: 0,
        maintenanceCost: 1800000,
        operatingCost: 3800000
      }
    }
  ];

  // Sample consumption data
  const consumptionData: EnergyConsumption[] = [
    {
      siteId: 'LAG-001-NT',
      siteName: 'Lagos Ikeja Site',
      region: 'South-West',
      currentLoad: 2450,
      peakLoad: 3200,
      avgLoad: 2150,
      dailyConsumption: 51600,
      monthlyConsumption: 1548000,
      efficiency: 87.2,
      powerFactor: 0.94,
      loadProfile: [
        { time: '00:00', load: 1800, predicted: 1850 },
        { time: '06:00', load: 2200, predicted: 2150 },
        { time: '12:00', load: 3200, predicted: 3100 },
        { time: '18:00', load: 2800, predicted: 2900 },
        { time: '23:00', load: 1900, predicted: 1950 }
      ],
      tenants: ['MTN', 'GLO', 'First Bank'],
      energySources: ['grid', 'solar', 'battery'],
      costAnalysis: {
        dailyCost: 948600,
        monthlyCost: 28458000,
        costPerKWh: 18.4,
        savingsOpportunity: 2100000
      }
    },
    {
      siteId: 'ABJ-001-NT',
      siteName: 'Abuja Central Site',
      region: 'North-Central',
      currentLoad: 3200,
      peakLoad: 4100,
      avgLoad: 2850,
      dailyConsumption: 68400,
      monthlyConsumption: 2052000,
      efficiency: 91.5,
      powerFactor: 0.96,
      loadProfile: [
        { time: '00:00', load: 2100, predicted: 2050 },
        { time: '06:00', load: 2900, predicted: 2850 },
        { time: '12:00', load: 4100, predicted: 4000 },
        { time: '18:00', load: 3500, predicted: 3600 },
        { time: '23:00', load: 2200, predicted: 2250 }
      ],
      tenants: ['MTN', 'GLO', 'Zenith Bank'],
      energySources: ['grid', 'solar', 'generator'],
      costAnalysis: {
        dailyCost: 1095600,
        monthlyCost: 32868000,
        costPerKWh: 16.0,
        savingsOpportunity: 1800000
      }
    },
    {
      siteId: 'KN-001-NT',
      siteName: 'Kano Central Site',
      region: 'North-West',
      currentLoad: 1950,
      peakLoad: 2600,
      avgLoad: 1750,
      dailyConsumption: 42000,
      monthlyConsumption: 1260000,
      efficiency: 84.8,
      powerFactor: 0.91,
      loadProfile: [
        { time: '00:00', load: 1400, predicted: 1450 },
        { time: '06:00', load: 1800, predicted: 1750 },
        { time: '12:00', load: 2600, predicted: 2550 },
        { time: '18:00', load: 2200, predicted: 2300 },
        { time: '23:00', load: 1500, predicted: 1550 }
      ],
      tenants: ['MTN', 'GLO'],
      energySources: ['grid', 'generator'],
      costAnalysis: {
        dailyCost: 850200,
        monthlyCost: 25506000,
        costPerKWh: 20.2,
        savingsOpportunity: 2400000
      }
    }
  ];

  // Sample optimization recommendations
  const optimizations: EnergyOptimization[] = [
    {
      id: 'OPT-001',
      type: 'energy_mix',
      title: 'Increase Solar Integration',
      description: 'Deploy additional solar panels across high-consumption sites to reduce grid dependency and operational costs.',
      impact: 'high',
      savings: 18500000,
      implementation: 'Install 50MW additional solar capacity across 15 key sites',
      timeframe: '6-8 months',
      status: 'recommended',
      priority: 1,
      requirements: [
        'Site surveys and feasibility studies',
        'Grid integration approval',
        'Installation team deployment',
        'Equipment procurement'
      ],
      benefits: [
        'Reduce monthly energy costs by ₦18.5M',
        'Lower carbon footprint by 2,400 tons CO₂/year',
        'Improve energy independence',
        'Enhance system resilience'
      ]
    },
    {
      id: 'OPT-002',
      type: 'load_balancing',
      title: 'Smart Load Distribution',
      description: 'Implement intelligent load balancing to optimize energy distribution across different sources based on real-time demand.',
      impact: 'medium',
      savings: 12200000,
      implementation: 'Deploy AI-powered energy management system',
      timeframe: '3-4 months',
      status: 'in_progress',
      priority: 2,
      requirements: [
        'Smart meter installation',
        'Control system integration',
        'Staff training',
        'System configuration'
      ],
      benefits: [
        'Optimize energy source utilization',
        'Reduce peak demand charges',
        'Improve system efficiency by 8%',
        'Real-time monitoring and control'
      ]
    },
    {
      id: 'OPT-003',
      type: 'demand_response',
      title: 'Peak Demand Management',
      description: 'Implement demand response programs to shift non-critical loads to off-peak hours.',
      impact: 'medium',
      savings: 8900000,
      implementation: 'Deploy automated demand response systems',
      timeframe: '2-3 months',
      status: 'recommended',
      priority: 3,
      requirements: [
        'Load analysis and categorization',
        'Automated control systems',
        'Tenant coordination',
        'Backup power planning'
      ],
      benefits: [
        'Reduce peak demand costs',
        'Improve grid stability',
        'Lower energy bills',
        'Enhanced load flexibility'
      ]
    },
    {
      id: 'OPT-004',
      type: 'efficiency',
      title: 'Equipment Upgrade Program',
      description: 'Replace aging generators and cooling systems with high-efficiency alternatives.',
      impact: 'high',
      savings: 15300000,
      implementation: 'Phased equipment replacement over 12 months',
      timeframe: '10-12 months',
      status: 'recommended',
      priority: 2,
      requirements: [
        'Equipment assessment',
        'Vendor selection',
        'Installation scheduling',
        'System integration'
      ],
      benefits: [
        'Improve overall efficiency by 12%',
        'Reduce maintenance costs',
        'Lower fuel consumption',
        'Enhanced reliability'
      ]
    }
  ];

  // Sample forecasting data
  const forecastData: EnergyForecast[] = [
    {
      period: 'Next 24 Hours',
      demandForecast: 2850000,
      generationForecast: 3100000,
      gridAvailability: 78.5,
      solarPotential: 65.2,
      windPotential: 12.1,
      batteryRequirement: 180000,
      fuelRequirement: 45000,
      costForecast: 52500000,
      recommendations: [
        'Maximize solar utilization during peak sun hours',
        'Prepare backup generators for evening peak',
        'Charge batteries during low-cost grid periods'
      ]
    },
    {
      period: 'Next 7 Days',
      demandForecast: 19950000,
      generationForecast: 21700000,
      gridAvailability: 82.1,
      solarPotential: 71.8,
      windPotential: 15.6,
      batteryRequirement: 1260000,
      fuelRequirement: 315000,
      costForecast: 367500000,
      recommendations: [
        'Schedule maintenance during low-demand periods',
        'Optimize energy mix for cost efficiency',
        'Monitor weather patterns for solar output'
      ]
    },
    {
      period: 'Next 30 Days',
      demandForecast: 85500000,
      generationForecast: 93100000,
      gridAvailability: 85.3,
      solarPotential: 74.2,
      windPotential: 18.9,
      batteryRequirement: 5400000,
      fuelRequirement: 1350000,
      costForecast: 1575000000,
      recommendations: [
        'Plan seasonal equipment maintenance',
        'Negotiate better grid tariff rates',
        'Explore additional renewable energy investments'
      ]
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-600 bg-green-50 border-green-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'offline': return 'text-gray-600 bg-gray-50 border-gray-200';
      case 'maintenance': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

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

  const getSourceTypeColor = (type: string) => {
    switch (type) {
      case 'grid': return 'text-blue-600';
      case 'generator': return 'text-red-600';
      case 'solar': return 'text-yellow-600';
      case 'battery': return 'text-green-600';
      case 'wind': return 'text-teal-600';
      case 'hybrid': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getOptimizationStatusColor = (status: string) => {
    switch (status) {
      case 'recommended': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'in_progress': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'completed': return 'text-green-600 bg-green-50 border-green-200';
      case 'rejected': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return 'ri-arrow-up-line text-green-500';
    if (trend < 0) return 'ri-arrow-down-line text-red-500';
    return 'ri-arrow-right-line text-gray-500';
  };

  const getEfficiencyColor = (efficiency: number) => {
    if (efficiency >= 90) return 'text-green-600';
    if (efficiency >= 75) return 'text-yellow-600';
    return 'text-red-600';
  };

  const handleSourceClick = useCallback((source: EnergySource) => {
    setSelectedSource(source);
    setShowSourceDetails(true);
  }, []);

  const handleConsumptionClick = useCallback((consumption: EnergyConsumption) => {
    setSelectedConsumption(consumption);
    setShowConsumptionDetails(true);
  }, []);

  const handleOptimizationClick = useCallback((optimization: EnergyOptimization) => {
    setSelectedOptimization(optimization);
    setShowOptimizationModal(true);
  }, []);

  const getFilteredSources = useCallback(() => {
    let filtered = energySources;
    
    if (filterRegion !== 'all') {
      filtered = filtered.filter(source => source.region.toLowerCase().includes(filterRegion.toLowerCase()));
    }
    
    if (filterSourceType !== 'all') {
      filtered = filtered.filter(source => source.type === filterSourceType);
    }
    
    return filtered;
  }, [filterRegion, filterSourceType]);

  const totalCapacity = energySources.reduce((sum, source) => sum + source.capacity, 0);
  const totalOutput = energySources.reduce((sum, source) => sum + source.currentOutput, 0);
  const avgEfficiency = energySources.reduce((sum, source) => sum + source.efficiency, 0) / energySources.length;
  const totalAlerts = energySources.reduce((sum, source) => sum + source.alerts, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Energy Management System</h1>
          <p className="text-gray-600">Comprehensive energy monitoring, optimization, and forecasting</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors whitespace-nowrap flex items-center space-x-2">
            <i className="ri-add-line"></i>
            <span>Add Energy Source</span>
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors whitespace-nowrap flex items-center space-x-2">
            <i className="ri-download-line"></i>
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="flex items-center space-x-1 p-2">
          {[
            { id: 'overview', label: 'System Overview', icon: 'ri-dashboard-line' },
            { id: 'sources', label: 'Energy Sources', icon: 'ri-flashlight-line' },
            { id: 'consumption', label: 'Consumption Analysis', icon: 'ri-bar-chart-2-line' },
            { id: 'optimization', label: 'Optimization', icon: 'ri-lightbulb-line' },
            { id: 'forecasting', label: 'Forecasting', icon: 'ri-line-chart-line' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap flex items-center space-x-2 ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <i className={tab.icon}></i>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* System Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-center">
                  <i className="ri-flashlight-line text-2xl text-blue-600"></i>
                </div>
                <span className="text-sm text-gray-500">Total Capacity</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">{(totalCapacity / 1000).toFixed(1)}MW</div>
              <div className="text-sm text-gray-600">Installed Capacity</div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-50 border border-green-200 rounded-lg flex items-center justify-center">
                  <i className="ri-settings-3-line text-2xl text-green-600"></i>
                </div>
                <span className="text-sm text-gray-500">Current Output</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">{(totalOutput / 1000).toFixed(1)}MW</div>
              <div className="text-sm text-gray-600">{((totalOutput / totalCapacity) * 100).toFixed(1)}% Utilization</div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center justify-center">
                  <i className="ri-bar-chart-2-line text-2xl text-yellow-600"></i>
                </div>
                <span className="text-sm text-gray-500">Avg Efficiency</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">{avgEfficiency.toFixed(1)}%</div>
              <div className="text-sm text-gray-600">System Performance</div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-lg flex items-center justify-center">
                  <i className="ri-alert-line text-2xl text-red-600"></i>
                </div>
                <span className="text-sm text-gray-500">Active Alerts</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">{totalAlerts}</div>
              <div className="text-sm text-gray-600">Requires Attention</div>
            </div>
          </div>

          {/* Energy Mix Chart */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Energy Mix</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                {energySources.map(source => {
                  const percentage = (source.currentOutput / totalOutput) * 100;
                  return (
                    <div key={source.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <i className={`${getSourceTypeIcon(source.type)} ${getSourceTypeColor(source.type)}`}></i>
                        <span className="text-gray-700">{source.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900">{(source.currentOutput / 1000).toFixed(1)}MW</div>
                        <div className="text-sm text-gray-600">{percentage.toFixed(1)}%</div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-center">
                <div className="w-64 h-64 relative">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    {energySources.map((source, index) => {
                      const percentage = (source.currentOutput / totalOutput) * 100;
                      const circumference = 2 * Math.PI * 30;
                      const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
                      const colors = ['#3b82f6', '#ef4444', '#eab308', '#22c55e'];
                      
                      return (
                        <circle
                          key={source.id}
                          cx="50"
                          cy="50"
                          r="30"
                          fill="none"
                          stroke={colors[index % colors.length]}
                          strokeWidth="8"
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={-circumference * 0.25}
                          opacity="0.8"
                        />
                      );
                    })}
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900">{(totalOutput / 1000).toFixed(1)}</div>
                      <div className="text-sm text-gray-600">MW Output</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Alerts */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent Energy Alerts</h3>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View All</button>
            </div>
            <div className="space-y-3">
              <div className="flex items-start space-x-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <i className="ri-alert-fill text-yellow-600 mt-0.5"></i>
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">Generator Fuel Level Low</div>
                  <div className="text-xs text-gray-600">GEN-001 fuel level at 68% - refueling recommended</div>
                  <div className="text-xs text-gray-500 mt-1">5 minutes ago</div>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                <i className="ri-error-warning-fill text-red-600 mt-0.5"></i>
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">Grid Voltage Fluctuation</div>
                  <div className="text-xs text-gray-600">Voltage instability detected on main grid connection</div>
                  <div className="text-xs text-gray-500 mt-1">12 minutes ago</div>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <i className="ri-information-fill text-blue-600 mt-0.5"></i>
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">Solar Panel Cleaning Due</div>
                  <div className="text-xs text-gray-600">Scheduled maintenance for optimal solar performance</div>
                  <div className="text-xs text-gray-500 mt-1">2 hours ago</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Energy Sources Tab */}
      {activeTab === 'sources' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Region:</label>
                <select
                  value={filterRegion}
                  onChange={(e) => setFilterRegion(e.target.value)}
                  className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                >
                  <option value="all">All Regions</option>
                  <option value="national">National</option>
                  <option value="south-west">South-West</option>
                  <option value="north-central">North-Central</option>
                </select>
              </div>
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Type:</label>
                <select
                  value={filterSourceType}
                  onChange={(e) => setFilterSourceType(e.target.value)}
                  className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                >
                  <option value="all">All Types</option>
                  <option value="grid">Grid</option>
                  <option value="generator">Generator</option>
                  <option value="solar">Solar</option>
                  <option value="battery">Battery</option>
                </select>
              </div>
            </div>
          </div>

          {/* Energy Sources Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {getFilteredSources().map(source => (
              <div
                key={source.id}
                onClick={() => handleSourceClick(source)}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-center">
                      <i className={`${getSourceTypeIcon(source.type)} text-2xl ${getSourceTypeColor(source.type)}`}></i>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{source.name}</h3>
                      <p className="text-sm text-gray-600 capitalize">{source.type} • {source.region}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(source.status)}`}>
                      {source.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <div className="text-sm text-gray-600">Capacity</div>
                    <div className="font-semibold text-gray-900">{(source.capacity / 1000).toFixed(1)}MW</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Current Output</div>
                    <div className="font-semibold text-gray-900">{(source.currentOutput / 1000).toFixed(1)}MW</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Efficiency</div>
                    <div className={`font-semibold ${getEfficiencyColor(source.efficiency)}`}>{source.efficiency}%</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Utilization</div>
                    <div className="font-semibold text-gray-900">{source.utilization}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <i className={getTrendIcon(source.trend)}></i>
                    <span className="text-sm text-gray-600">
                      {source.trend > 0 ? '+' : ''}{source.trend}% trend
                    </span>
                  </div>
                  {source.alerts > 0 && (
                    <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-medium">
                      {source.alerts} alerts
                    </span>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-gray-200 text-center">
                  <span className="text-xs text-gray-500">Click for detailed analysis</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Consumption Analysis Tab */}
      {activeTab === 'consumption' && (
        <div className="space-y-6">
          {/* Consumption Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="text-2xl font-bold text-blue-600">{consumptionData.reduce((sum, site) => sum + site.currentLoad, 0).toLocaleString()}kW</div>
              <div className="text-sm text-gray-600">Total Current Load</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="text-2xl font-bold text-green-600">{consumptionData.reduce((sum, site) => sum + site.dailyConsumption, 0).toLocaleString()}kWh</div>
              <div className="text-sm text-gray-600">Daily Consumption</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="text-2xl font-bold text-purple-600">₦{consumptionData.reduce((sum, site) => sum + site.costAnalysis.dailyCost, 0).toLocaleString()}</div>
              <div className="text-sm text-gray-600">Daily Energy Cost</div>
            </div>
          </div>

          {/* Site Consumption Details */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Site Energy Consumption</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Site</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Current Load</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Daily Consumption</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Efficiency</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Daily Cost</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Savings Opportunity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {consumptionData.map(site => (
                    <tr key={site.siteId} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-medium text-gray-900">{site.siteName}</div>
                          <div className="text-sm text-gray-600">{site.region} • {site.tenants.length} tenants</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{site.currentLoad.toLocaleString()}kW</div>
                        <div className="text-sm text-gray-600">Peak: {site.peakLoad.toLocaleString()}kW</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{site.dailyConsumption.toLocaleString()}kWh</div>
                        <div className="text-sm text-gray-600">Monthly: {(site.monthlyConsumption / 1000).toFixed(0)}MWh</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className={`font-medium ${getEfficiencyColor(site.efficiency)}`}>{site.efficiency}%</div>
                        <div className="text-sm text-gray-600">PF: {site.powerFactor}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">₦{site.costAnalysis.dailyCost.toLocaleString()}</div>
                        <div className="text-sm text-gray-600">₦{site.costAnalysis.costPerKWh}/kWh</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-green-600">₦{site.costAnalysis.savingsOpportunity.toLocaleString()}</div>
                        <div className="text-sm text-gray-600">Monthly potential</div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleConsumptionClick(site)}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Optimization Tab */}
      {activeTab === 'optimization' && (
        <div className="space-y-6">
          {/* Optimization Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="text-2xl font-bold text-blue-600">{optimizations.filter(opt => opt.status === 'recommended').length}</div>
              <div className="text-sm text-gray-600">Pending Recommendations</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="text-2xl font-bold text-yellow-600">{optimizations.filter(opt => opt.status === 'in_progress').length}</div>
              <div className="text-sm text-gray-600">In Progress</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="text-2xl font-bold text-green-600">₦{optimizations.reduce((sum, opt) => sum + opt.savings, 0).toLocaleString()}</div>
              <div className="text-sm text-gray-600">Total Savings Potential</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="text-2xl font-bold text-purple-600">{optimizations.filter(opt => opt.impact === 'high').length}</div>
              <div className="text-sm text-gray-600">High Impact Opportunities</div>
            </div>
          </div>

          {/* Optimization Recommendations */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Optimization Recommendations</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {optimizations.map(optimization => (
                <div
                  key={optimization.id}
                  onClick={() => handleOptimizationClick(optimization)}
                  className="p-6 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="font-semibold text-gray-900">{optimization.title}</h4>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getImpactColor(optimization.impact)}`}>
                          {optimization.impact} impact
                        </span>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getOptimizationStatusColor(optimization.status)}`}>
                          {optimization.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{optimization.description}</p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Potential Savings:</span>
                          <span className="font-medium text-green-600 ml-2">₦{optimization.savings.toLocaleString()}/month</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Timeframe:</span>
                          <span className="font-medium text-gray-900 ml-2">{optimization.timeframe}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Priority:</span>
                          <span className="font-medium text-gray-900 ml-2">#{optimization.priority}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">₦{(optimization.savings / 1000000).toFixed(1)}M</div>
                      <div className="text-xs text-gray-500">Monthly Savings</div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 text-center pt-3 border-t border-gray-100">
                    Click for implementation details
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Forecasting Tab */}
      {activeTab === 'forecasting' && (
        <div className="space-y-6">
          {/* Forecasting Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {forecastData.map((forecast, index) => (
              <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">{forecast.period}</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Demand Forecast</span>
                    <span className="font-semibold text-gray-900">{(forecast.demandForecast / 1000).toFixed(1)}MW</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Generation Forecast</span>
                    <span className="font-semibold text-gray-900">{(forecast.generationForecast / 1000).toFixed(1)}MW</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Grid Availability</span>
                    <span className="font-semibold text-green-600">{forecast.gridAvailability}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Solar Potential</span>
                    <span className="font-semibold text-yellow-600">{forecast.solarPotential}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Cost Forecast</span>
                    <span className="font-semibold text-purple-600">₦{(forecast.costForecast / 1000000).toFixed(1)}M</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Recommendations</h4>
                  <ul className="space-y-1">
                    {forecast.recommendations.slice(0, 2).map((rec, idx) => (
                      <li key={idx} className="text-xs text-gray-600 flex items-start space-x-1">
                        <i className="ri-arrow-right-s-line text-blue-600 mt-0.5 flex-shrink-0"></i>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {/* Demand vs Generation Chart */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">24-Hour Demand vs Generation Forecast</h3>
            <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
              <div className="text-center text-gray-500">
                <i className="ri-line-chart-line text-4xl mb-2"></i>
                <div>Interactive demand forecasting chart</div>
                <div className="text-sm">Real-time predictions based on historical data and weather patterns</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Source Details Modal */}
      {showSourceDetails && selectedSource && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-center">
                    <i className={`${getSourceTypeIcon(selectedSource.type)} text-2xl ${getSourceTypeColor(selectedSource.type)}`}></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{selectedSource.name}</h3>
                    <p className="text-sm text-gray-600">Detailed energy source analysis and performance metrics</p>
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
              {/* Performance Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-center">
                  <div className="text-2xl font-bold text-blue-600">{(selectedSource.capacity / 1000).toFixed(1)}MW</div>
                  <div className="text-sm text-blue-700">Total Capacity</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center">
                  <div className="text-2xl font-bold text-green-600">{(selectedSource.currentOutput / 1000).toFixed(1)}MW</div>
                  <div className="text-sm text-green-700">Current Output</div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-center">
                  <div className="text-2xl font-bold text-yellow-600">{selectedSource.efficiency}%</div>
                  <div className="text-sm text-yellow-700">Efficiency</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 text-center">
                  <div className="text-2xl font-bold text-purple-600">{selectedSource.uptime}%</div>
                  <div className="text-sm text-purple-700">Uptime</div>
                </div>
              </div>

              {/* Technical Details */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Technical Specifications</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Manufacturer</span>
                      <span className="font-medium text-gray-900">{selectedSource.details.manufacturer}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Model</span>
                      <span className="font-medium text-gray-900">{selectedSource.details.model}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Serial Number</span>
                      <span className="font-mono text-sm text-gray-900">{selectedSource.details.serialNumber}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Operating Hours</span>
                      <span className="font-medium text-gray-900">{selectedSource.details.operatingHours.toLocaleString()}h</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Temperature</span>
                      <span className="font-medium text-gray-900">{selectedSource.details.temperature}°C</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Voltage</span>
                      <span className="font-medium text-gray-900">{selectedSource.details.voltage}V</span>
                    </div>
                    {selectedSource.details.fuelLevel && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Fuel Level</span>
                        <span className="font-medium text-gray-900">{selectedSource.details.fuelLevel}%</span>
                      </div>
                    )}
                    {selectedSource.details.soc && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">State of Charge</span>
                        <span className="font-medium text-gray-900">{selectedSource.details.soc}%</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Performance Analytics</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Daily Generation</span>
                      <span className="font-medium text-gray-900">{(selectedSource.performance.dailyGeneration / 1000).toFixed(1)}MWh</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Monthly Generation</span>
                      <span className="font-medium text-gray-900">{(selectedSource.performance.monthlyGeneration / 1000000).toFixed(1)}GWh</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">CO₂ Emissions</span>
                      <span className="font-medium text-gray-900">{(selectedSource.performance.co2Emissions / 1000).toFixed(1)}t/month</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Operating Cost</span>
                      <span className="font-medium text-gray-900">₦{(selectedSource.performance.operatingCost / 1000000).toFixed(1)}M/month</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Maintenance Cost</span>
                      <span className="font-medium text-gray-900">₦{(selectedSource.performance.maintenanceCost / 1000000).toFixed(1)}M/month</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Cost per kWh</span>
                      <span className="font-medium text-gray-900">₦{selectedSource.costPerKWh}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap">
                  Export Data
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
                  Schedule Maintenance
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

      {/* Optimization Details Modal */}
      {showOptimizationModal && selectedOptimization && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedOptimization.title}</h3>
                  <p className="text-sm text-gray-600">Implementation plan and impact analysis</p>
                </div>
                <button
                  onClick={() => setShowOptimizationModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Overview */}
              <div className="bg-blue-50 p-6 rounded-lg border border-blue-200 mb-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">₦{selectedOptimization.savings.toLocaleString()}</div>
                    <div className="text-sm text-gray-600">Monthly Savings</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-2xl font-bold ${
                      selectedOptimization.impact === 'high' ? 'text-red-600' :
                      selectedOptimization.impact === 'medium' ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {selectedOptimization.impact.toUpperCase()}
                    </div>
                    <div className="text-sm text-gray-600">Impact Level</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{selectedOptimization.timeframe}</div>
                    <div className="text-sm text-gray-600">Implementation</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">#{selectedOptimization.priority}</div>
                    <div className="text-sm text-gray-600">Priority Rank</div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Description</h4>
                <p className="text-gray-700 leading-relaxed">{selectedOptimization.description}</p>
              </div>

              {/* Implementation Plan */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Implementation Plan</h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-700">{selectedOptimization.implementation}</p>
                </div>
              </div>

              {/* Requirements and Benefits */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h4>
                  <ul className="space-y-2">
                    {selectedOptimization.requirements.map((req, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <i className="ri-checkbox-circle-line text-blue-600 mt-0.5 flex-shrink-0"></i>
                        <span className="text-gray-700">{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">Expected Benefits</h4>
                  <ul className="space-y-2">
                    {selectedOptimization.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <i className="ri-star-line text-green-600 mt-0.5 flex-shrink-0"></i>
                        <span className="text-gray-700">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap">
                  Export Plan
                </button>
                <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap">
                  Approve Implementation
                </button>
                <button
                  onClick={() => setShowOptimizationModal(false)}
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