
'use client';

import { useState } from 'react';
import AddTenantModal from '@/components/modals/AddTenantModal';

interface Equipment {
  id: string;
  name: string;
  type: 'BTS' | 'RRU' | 'Rectifier' | 'AC' | 'Microwave' | 'Generator' | 'Server' | 'ATM' | 'POS' | 'Freezer' | 'Lighting' | 'HVAC' | 'UPS' | 'Router' | 'Switch' | 'Battery Bank';
  powerRating: number; // Watts
  currentLoad: number; // Current consumption in Watts
  status: 'active' | 'standby' | 'maintenance' | 'fault';
  location: string;
  installDate: string;
  lastMaintenance?: string;
  efficiency: number; // Percentage
  operatingHours: number;
  energyConsumption: {
    daily: number;
    monthly: number;
    yearly: number;
  };
  alerts: number;
  slaImpact: 'low' | 'medium' | 'high' | 'critical';
}

interface SLAMetrics {
  uptimeTarget: number; // Percentage
  currentUptime: number; // Percentage
  responseTime: number; // Minutes
  availabilityScore: number; // Percentage
  complianceStatus: 'compliant' | 'at-risk' | 'breach';
  breachCount: number;
  lastBreach?: string;
  penaltyAmount?: number;
}

interface EnergyProfile {
  totalConsumption: number; // kWh
  sourceBreakdown: {
    grid: { consumption: number; percentage: number; cost: number };
    generator: { consumption: number; percentage: number; cost: number };
    solar: { consumption: number; percentage: number; cost: number };
    battery: { consumption: number; percentage: number; cost: number };
  };
  peakDemand: {
    value: number; // kW
    timestamp: string;
    duration: number; // minutes
  };
  loadProfile: Array<{
    hour: number;
    consumption: number;
    source: string;
  }>;
  costImpact: {
    total: number;
    perKWh: number;
    trend: number; // percentage change
  };
}

interface MultiTenantAllocation {
  siteId: string;
  allocationMethod: 'ratio' | 'smart-meter' | 'equipment-based';
  allocations: Record<string, {
    percentage: number;
    fixedAllocation?: number; // kW
    meteringPoint?: string;
    equipmentList: string[];
  }>;
  totalCapacity: number; // kW
  utilizationLimit: number; // Percentage
  overagePolicy: 'alert' | 'throttle' | 'billing';
}

interface Tenant {
  id: string;
  name: string;
  type: 'telecom' | 'bank' | 'retail' | 'government';
  industry: string;
  status: 'active' | 'suspended' | 'inactive' | 'pending';
  sites: number;
  totalUsage: number;
  monthlyRevenue: number;
  contractType: 'annual' | 'monthly' | 'prepaid' | 'postpaid';
  contractStart: string;
  contractEnd: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  billingAddress: string;
  region: string[];
  // Enhanced properties
  equipment: Equipment[];
  slaMetrics: SLAMetrics;
  energyProfile: EnergyProfile;
  multiTenantSites: MultiTenantAllocation[];
  costPerKWh: {
    grid: number;
    generator: number;
    solar: number;
    battery: number;
  };
  alerts: {
    slaBreaches: number;
    equipmentFaults: number;
    energyOverage: number;
    total: number;
  };
  performance: {
    uptime: number;
    efficiency: number;
    peakUsage: number;
    avgDailyUsage: number;
    monthlyGrowth: number;
    slaCompliance: number;
    faultFrequency: number;
  };
  billing: {
    currentBill: number;
    lastPayment: string;
    paymentStatus: 'paid' | 'pending' | 'overdue';
    billingCycle: string;
    outstandingAmount: number;
    energyCharges: number;
    slaCredits: number;
    overageCharges: number;
  };
  energyMix: {
    grid: number;
    generator: number;
    solar: number;
    battery: number;
  };
  historicalData: Array<{
    date: string;
    consumption: number;
    cost: number;
    uptime: number;
    alerts: number;
  }>;
}

export default function TenantsUsage() {
  const [selectedView, setSelectedView] = useState<'overview' | 'billing' | 'usage' | 'equipment' | 'sla'>('overview');
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [showTenantDetails, setShowTenantDetails] = useState(false);
  const [showBillingHistory, setShowBillingHistory] = useState(false);
  const [showUsageStats, setShowUsageStats] = useState(false);
  const [showEquipmentModal, setShowEquipmentModal] = useState(false);
  const [showSLAModal, setShowSLAModal] = useState(false);
  const [showEnergyProfileModal, setShowEnergyProfileModal] = useState(false);
  const [showMultiTenantModal, setShowMultiTenantModal] = useState(false);
  const [showAddTenantModal, setShowAddTenantModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterRegion, setFilterRegion] = useState<string>('all');
  const [filterIndustry, setFilterIndustry] = useState<string>('all');
  const [filterSLARisk, setFilterSLARisk] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'usage' | 'revenue' | 'uptime' | 'alerts'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const [tenants, setTenants] = useState<Tenant[]>([
    {
      id: 'TNT-001',
      name: 'MTN Nigeria',
      type: 'telecom',
      industry: 'Telecommunications',
      status: 'active',
      sites: 8500,
      totalUsage: 12450,
      monthlyRevenue: 4200000,
      contractType: 'annual',
      contractStart: '2023-01-01',
      contractEnd: '2025-12-31',
      contactPerson: 'Adebayo Johnson',
      contactEmail: 'adebayo.johnson@mtn.ng',
      contactPhone: '+234-803-123-4567',
      billingAddress: 'MTN House, 1 Maroko Road, Victoria Island, Lagos',
      region: ['Lagos', 'Abuja', 'Kano', 'Port Harcourt', 'Ibadan'],
      equipment: [
        {
          id: 'BTS-001',
          name: 'Nokia Macro BTS',
          type: 'BTS',
          powerRating: 1200,
          currentLoad: 980,
          status: 'active',
          location: 'Tower A - Ground Floor',
          installDate: '2023-03-15',
          lastMaintenance: '2024-01-10',
          efficiency: 92,
          operatingHours: 8760,
          energyConsumption: { daily: 23.5, monthly: 705, yearly: 8586 },
          alerts: 0,
          slaImpact: 'high'
        },
        {
          id: 'RRU-001',
          name: 'Huawei Remote Radio Unit',
          type: 'RRU',
          powerRating: 300,
          currentLoad: 285,
          status: 'active',
          location: 'Tower A - Top',
          installDate: '2023-03-20',
          efficiency: 88,
          operatingHours: 8760,
          energyConsumption: { daily: 6.8, monthly: 204, yearly: 2482 },
          alerts: 1,
          slaImpact: 'medium'
        },
        {
          id: 'REC-001',
          name: 'Delta Rectifier System',
          type: 'Rectifier',
          powerRating: 2000,
          currentLoad: 1650,
          status: 'active',
          location: 'Power Room',
          installDate: '2023-02-28',
          efficiency: 94,
          operatingHours: 8760,
          energyConsumption: { daily: 39.6, monthly: 1188, yearly: 14454 },
          alerts: 0,
          slaImpact: 'critical'
        },
        {
          id: 'AC-001',
          name: 'Carrier HVAC Unit',
          type: 'AC',
          powerRating: 1500,
          currentLoad: 1200,
          status: 'active',
          location: 'Equipment Shelter',
          installDate: '2023-03-01',
          efficiency: 85,
          operatingHours: 6570,
          energyConsumption: { daily: 21.6, monthly: 648, yearly: 7884 },
          alerts: 2,
          slaImpact: 'medium'
        },
        {
          id: 'MW-001',
          name: 'Ericsson Microwave Link',
          type: 'Microwave',
          powerRating: 200,
          currentLoad: 180,
          status: 'active',
          location: 'Tower A - Mid Section',
          installDate: '2023-04-10',
          efficiency: 90,
          operatingHours: 8760,
          energyConsumption: { daily: 4.3, monthly: 129, yearly: 1569 },
          alerts: 0,
          slaImpact: 'low'
        }
      ],
      slaMetrics: {
        uptimeTarget: 99.5,
        currentUptime: 99.2,
        responseTime: 15,
        availabilityScore: 98.8,
        complianceStatus: 'compliant',
        breachCount: 2,
        lastBreach: '2024-01-05',
        penaltyAmount: 0
      },
      energyProfile: {
        totalConsumption: 12450,
        sourceBreakdown: {
          grid: { consumption: 7800, percentage: 62.6, cost: 144300 },
          generator: { consumption: 2100, percentage: 16.9, cost: 94500 },
          solar: { consumption: 1850, percentage: 14.9, cost: 12495 },
          battery: { consumption: 700, percentage: 5.6, cost: 8610 }
        },
        peakDemand: {
          value: 15.2,
          timestamp: '2024-01-15 14:30:00',
          duration: 180
        },
        loadProfile: Array.from({ length: 24 }, (_, i) => ({
          hour: i,
          consumption: 500 + Math.sin(i * Math.PI / 12) * 200 + Math.random() * 100,
          source: i >= 6 && i <= 18 ? 'grid' : 'generator'
        })),
        costImpact: {
          total: 259905,
          perKWh: 20.87,
          trend: 8.5
        }
      },
      multiTenantSites: [
        {
          siteId: 'LAG-SHARED-001',
          allocationMethod: 'ratio',
          allocations: {
            'MTN': { percentage: 40, equipmentList: ['BTS-001', 'RRU-001'] },
            'GLO': { percentage: 35, equipmentList: ['BTS-002', 'RRU-002'] },
            'Airtel': { percentage: 25, equipmentList: ['BTS-003'] }
          },
          totalCapacity: 5000,
          utilizationLimit: 85,
          overagePolicy: 'alert'
        }
      ],
      costPerKWh: { grid: 18.5, generator: 45.0, solar: 6.75, battery: 12.3 },
      alerts: { slaBreaches: 2, equipmentFaults: 3, energyOverage: 1, total: 6 },
      performance: {
        uptime: 99.2,
        efficiency: 94.5,
        peakUsage: 15200,
        avgDailyUsage: 12450,
        monthlyGrowth: 8.5,
        slaCompliance: 98.8,
        faultFrequency: 0.35
      },
      billing: {
        currentBill: 4200000,
        lastPayment: '2024-01-10',
        paymentStatus: 'paid',
        billingCycle: 'monthly',
        outstandingAmount: 0,
        energyCharges: 259905,
        slaCredits: 0,
        overageCharges: 15000
      },
      energyMix: { grid: 7800, generator: 2100, solar: 1850, battery: 700 },
      historicalData: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(2024, 0, i + 1).toISOString().split('T')[0],
        consumption: 12000 + Math.random() * 1000,
        cost: 250000 + Math.random() * 50000,
        uptime: 98 + Math.random() * 2,
        alerts: Math.floor(Math.random() * 5)
      }))
    },
    {
      id: 'TNT-005',
      name: 'First Bank of Nigeria',
      type: 'bank',
      industry: 'Banking & Financial Services',
      status: 'active',
      sites: 1200,
      totalUsage: 2400,
      monthlyRevenue: 960000,
      contractType: 'annual',
      contractStart: '2022-01-01',
      contractEnd: '2024-12-31',
      contactPerson: 'Fatima Abdullahi',
      contactEmail: 'fatima.abdullahi@firstbanknigeria.com',
      contactPhone: '+234-701-333-4444',
      billingAddress: 'First Bank Building, Marina, Lagos Island, Lagos',
      region: ['Lagos', 'Abuja', 'Kano', 'Port Harcourt'],
      equipment: [
        {
          id: 'ATM-001',
          name: 'NCR SelfServ ATM',
          type: 'ATM',
          powerRating: 400,
          currentLoad: 350,
          status: 'active',
          location: 'Branch Lobby',
          installDate: '2022-06-15',
          efficiency: 87,
          operatingHours: 8760,
          energyConsumption: { daily: 8.4, monthly: 252, yearly: 3066 },
          alerts: 0,
          slaImpact: 'high'
        },
        {
          id: 'SRV-001',
          name: 'HP ProLiant Server',
          type: 'Server',
          powerRating: 800,
          currentLoad: 720,
          status: 'active',
          location: 'Server Room',
          installDate: '2022-05-10',
          efficiency: 90,
          operatingHours: 8760,
          energyConsumption: { daily: 17.3, monthly: 519, yearly: 6307 },
          alerts: 1,
          slaImpact: 'critical'
        },
        {
          id: 'POS-001',
          name: 'Ingenico POS Terminal',
          type: 'POS',
          powerRating: 25,
          currentLoad: 20,
          status: 'active',
          location: 'Teller Counter',
          installDate: '2022-08-20',
          efficiency: 80,
          operatingHours: 2920,
          energyConsumption: { daily: 0.48, monthly: 14.4, yearly: 175 },
          alerts: 0,
          slaImpact: 'low'
        },
        {
          id: 'HVAC-001',
          name: 'Daikin VRV System',
          type: 'HVAC',
          powerRating: 1200,
          currentLoad: 950,
          status: 'active',
          location: 'Banking Hall',
          installDate: '2022-04-15',
          efficiency: 88,
          operatingHours: 3650,
          energyConsumption: { daily: 13.7, monthly: 411, yearly: 4993 },
          alerts: 2,
          slaImpact: 'medium'
        },
        {
          id: 'LGT-001',
          name: 'LED Lighting System',
          type: 'Lighting',
          powerRating: 300,
          currentLoad: 280,
          status: 'active',
          location: 'Entire Branch',
          installDate: '2022-03-10',
          efficiency: 93,
          operatingHours: 4380,
          energyConsumption: { daily: 3.4, monthly: 102, yearly: 1237 },
          alerts: 0,
          slaImpact: 'low'
        }
      ],
      slaMetrics: {
        uptimeTarget: 99.8,
        currentUptime: 99.5,
        responseTime: 5,
        availabilityScore: 99.2,
        complianceStatus: 'compliant',
        breachCount: 0,
        penaltyAmount: 0
      },
      energyProfile: {
        totalConsumption: 2400,
        sourceBreakdown: {
          grid: { consumption: 1800, percentage: 75, cost: 33300 },
          generator: { consumption: 300, percentage: 12.5, cost: 13500 },
          solar: { consumption: 250, percentage: 10.4, cost: 1687.5 },
          battery: { consumption: 50, percentage: 2.1, cost: 615 }
        },
        peakDemand: {
          value: 2.8,
          timestamp: '2024-01-15 11:00:00',
          duration: 120
        },
        loadProfile: Array.from({ length: 24 }, (_, i) => ({
          hour: i,
          consumption: i >= 8 && i <= 17 ? 120 + Math.random() * 40 : 40 + Math.random() * 20,
          source: 'grid'
        })),
        costImpact: {
          total: 49102.5,
          perKWh: 20.46,
          trend: 3.2
        }
      },
      multiTenantSites: [],
      costPerKWh: { grid: 18.5, generator: 45.0, solar: 6.75, battery: 12.3 },
      alerts: { slaBreaches: 0, equipmentFaults: 3, energyOverage: 0, total: 3 },
      performance: {
        uptime: 99.5,
        efficiency: 96.8,
        peakUsage: 2800,
        avgDailyUsage: 2400,
        monthlyGrowth: 3.2,
        slaCompliance: 99.2,
        faultFrequency: 0.15
      },
      billing: {
        currentBill: 960000,
        lastPayment: '2024-01-15',
        paymentStatus: 'paid',
        billingCycle: 'monthly',
        outstandingAmount: 0,
        energyCharges: 49102.5,
        slaCredits: 0,
        overageCharges: 0
      },
      energyMix: { grid: 1800, generator: 300, solar: 250, battery: 50 },
      historicalData: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(2024, 0, i + 1).toISOString().split('T')[0],
        consumption: 2300 + Math.random() * 200,
        cost: 45000 + Math.random() * 10000,
        uptime: 99 + Math.random() * 1,
        alerts: Math.floor(Math.random() * 3)
      }))
    },
    {
      id: 'TNT-008',
      name: 'Shoprite Nigeria',
      type: 'retail',
      industry: 'Retail & Supermarket',
      status: 'active',
      sites: 320,
      totalUsage: 1280,
      monthlyRevenue: 640000,
      contractType: 'monthly',
      contractStart: '2023-02-01',
      contractEnd: '2024-01-31',
      contactPerson: 'Sarah Musa',
      contactEmail: 'sarah.musa@shoprite.co.za',
      contactPhone: '+234-706-222-3333',
      billingAddress: 'Shoprite Holdings Ltd, The Palms Shopping Mall, Lekki, Lagos',
      region: ['Lagos', 'Abuja', 'Port Harcourt'],
      equipment: [
        {
          id: 'FRZ-001',
          name: 'Commercial Freezer Unit',
          type: 'Freezer',
          powerRating: 2200,
          currentLoad: 1980,
          status: 'active',
          location: 'Frozen Foods Section',
          installDate: '2023-02-15',
          efficiency: 85,
          operatingHours: 8760,
          energyConsumption: { daily: 47.5, monthly: 1425, yearly: 17338 },
          alerts: 1,
          slaImpact: 'critical'
        },
        {
          id: 'HVAC-002',
          name: 'Carrier Rooftop Unit',
          type: 'HVAC',
          powerRating: 1800,
          currentLoad: 1440,
          status: 'active',
          location: 'Main Shopping Area',
          installDate: '2023-02-10',
          efficiency: 82,
          operatingHours: 4380,
          energyConsumption: { daily: 17.3, monthly: 519, yearly: 6307 },
          alerts: 0,
          slaImpact: 'high'
        },
        {
          id: 'LGT-002',
          name: 'LED Store Lighting',
          type: 'Lighting',
          powerRating: 800,
          currentLoad: 720,
          status: 'active',
          location: 'Entire Store',
          installDate: '2023-02-05',
          efficiency: 90,
          operatingHours: 4380,
          energyConsumption: { daily: 8.6, monthly: 258, yearly: 3139 },
          alerts: 0,
          slaImpact: 'medium'
        },
        {
          id: 'POS-002',
          name: 'Retail POS System',
          type: 'POS',
          powerRating: 150,
          currentLoad: 120,
          status: 'active',
          location: 'Checkout Counters',
          installDate: '2023-02-20',
          efficiency: 80,
          operatingHours: 4380,
          energyConsumption: { daily: 1.4, monthly: 42, yearly: 511 },
          alerts: 0,
          slaImpact: 'low'
        }
      ],
      slaMetrics: {
        uptimeTarget: 98.5,
        currentUptime: 98.2,
        responseTime: 30,
        availabilityScore: 97.8,
        complianceStatus: 'at-risk',
        breachCount: 3,
        lastBreach: '2024-01-12',
        penaltyAmount: 25000
      },
      energyProfile: {
        totalConsumption: 1280,
        sourceBreakdown: {
          grid: { consumption: 980, percentage: 76.6, cost: 18130 },
          generator: { consumption: 150, percentage: 11.7, cost: 6750 },
          solar: { consumption: 120, percentage: 9.4, cost: 810 },
          battery: { consumption: 30, percentage: 2.3, cost: 369 }
        },
        peakDemand: {
          value: 4.2,
          timestamp: '2024-01-15 15:45:00',
          duration: 90
        },
        loadProfile: Array.from({ length: 24 }, (_, i) => ({
          hour: i,
          consumption: i >= 8 && i <= 22 ? 60 + Math.random() * 30 : 20 + Math.random() * 15,
          source: i >= 6 && i <= 18 ? 'grid' : 'generator'
        })),
        costImpact: {
          total: 26059,
          perKWh: 20.36,
          trend: 5.8
        }
      },
      multiTenantSites: [],
      costPerKWh: { grid: 18.5, generator: 45.0, solar: 6.75, battery: 12.3 },
      alerts: { slaBreaches: 3, equipmentFaults: 1, energyOverage: 2, total: 6 },
      performance: {
        uptime: 98.2,
        efficiency: 93.5,
        peakUsage: 1500,
        avgDailyUsage: 1280,
        monthlyGrowth: 5.8,
        slaCompliance: 97.8,
        faultFrequency: 0.28
      },
      billing: {
        currentBill: 640000,
        lastPayment: '2024-01-03',
        paymentStatus: 'paid',
        billingCycle: 'monthly',
        outstandingAmount: 0,
        energyCharges: 26059,
        slaCredits: 25000,
        overageCharges: 8500
      },
      energyMix: { grid: 980, generator: 150, solar: 120, battery: 30 },
      historicalData: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(2024, 0, i + 1).toISOString().split('T')[0],
        consumption: 1200 + Math.random() * 160,
        cost: 24000 + Math.random() * 4000,
        uptime: 97 + Math.random() * 2,
        alerts: Math.floor(Math.random() * 4)
      }))
    }
  ]);

  // Helper function to get tenant icon
  const getTenantIcon = (tenantId: string, type: string) => {
    const icons = {
      'TNT-001': 'ri-smartphone-line', // MTN - mobile/telecom
      'TNT-005': 'ri-bank-line', // First Bank - banking
      'TNT-008': 'ri-shopping-cart-line', // Shoprite - retail
    };
    return icons[tenantId as keyof typeof icons] || 'ri-building-line';
  };

  // Existing helper functions
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'telecom': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'bank': return 'bg-green-100 text-green-800 border-green-200';
      case 'retail': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'government': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 border-green-200';
      case 'suspended': return 'bg-red-100 text-red-800 border-red-200';
      case 'inactive': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSLAStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'bg-green-100 text-green-800 border-green-200';
      case 'at-risk': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'breach': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getEquipmentStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'standby': return 'bg-blue-100 text-blue-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      case 'fault': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEquipmentIcon = (type: string) => {
    switch (type) {
      case 'BTS': return 'ri-signal-tower-line';
      case 'RRU': return 'ri-wifi-line';
      case 'Rectifier': return 'ri-battery-charge-line';
      case 'AC':
      case 'HVAC': return 'ri-temp-cold-line';
      case 'Microwave': return 'ri-radar-line';
      case 'Generator': return 'ri-gas-station-line';
      case 'Server': return 'ri-server-line';
      case 'ATM': return 'ri-bank-card-line';
      case 'POS': return 'ri-bank-card-2-line';
      case 'Freezer': return 'ri-fridge-line';
      case 'Lighting': return 'ri-lightbulb-line';
      case 'UPS': return 'ri-battery-2-line';
      case 'Router':
      case 'Switch': return 'ri-router-line';
      case 'Battery Bank': return 'ri-battery-line';
      default: return 'ri-tools-line';
    }
  };

  const getSLAImpactColor = (impact: string) => {
    switch (impact) {
      case 'low': return 'text-gray-600';
      case 'medium': return 'text-yellow-600';
      case 'high': return 'text-orange-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  // Filter and sort functions
  const filteredTenants = tenants.filter(tenant => {
    const matchesSearch = searchQuery === '' ||
      tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tenant.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tenant.contactPerson.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || tenant.type === filterType;
    const matchesStatus = filterStatus === 'all' || tenant.status === filterStatus;
    const matchesRegion = filterRegion === 'all' || tenant.region.includes(filterRegion);
    const matchesIndustry = filterIndustry === 'all' || tenant.industry.toLowerCase().includes(filterIndustry.toLowerCase());
    const matchesSLARisk = filterSLARisk === 'all' || tenant.slaMetrics.complianceStatus === filterSLARisk;

    return matchesSearch && matchesType && matchesStatus && matchesRegion && matchesIndustry && matchesSLARisk;
  }).sort((a, b) => {
    let aValue, bValue;
    switch (sortBy) {
      case 'name':
        aValue = a.name;
        bValue = b.name;
        break;
      case 'usage':
        aValue = a.totalUsage;
        bValue = b.totalUsage;
        break;
      case 'revenue':
        aValue = a.monthlyRevenue;
        bValue = b.monthlyRevenue;
        break;
      case 'uptime':
        aValue = a.performance.uptime;
        bValue = b.performance.uptime;
        break;
      case 'alerts':
        aValue = a.alerts.total;
        bValue = b.alerts.total;
        break;
      default:
        aValue = a.name;
        bValue = b.name;
    }

    if (typeof aValue === 'string') {
      return sortOrder === 'asc' ? aValue.localeCompare(bValue as string) : (bValue as string).localeCompare(aValue);
    } else {
      return sortOrder === 'asc' ? (aValue as number) - (bValue as number) : (bValue as number) - (aValue as number);
    }
  });

  // Calculate aggregated metrics
  const totalRevenue = tenants.reduce((sum, tenant) => sum + tenant.monthlyRevenue, 0);
  const totalSites = tenants.reduce((sum, tenant) => sum + tenant.sites, 0);
  const totalUsage = tenants.reduce((sum, tenant) => sum + tenant.totalUsage, 0);
  const outstandingBills = tenants.reduce((sum, tenant) => sum + tenant.billing.outstandingAmount, 0);
  const totalEquipment = tenants.reduce((sum, tenant) => sum + tenant.equipment.length, 0);
  const totalSLABreaches = tenants.reduce((sum, tenant) => sum + tenant.alerts.slaBreaches, 0);
  const averageSLACompliance = tenants.reduce((sum, tenant) => sum + tenant.performance.slaCompliance, 0) / tenants.length;

  const tenantCounts = {
    total: tenants.length,
    active: tenants.filter(t => t.status === 'active').length,
    suspended: tenants.filter(t => t.status === 'suspended').length,
    inactive: tenants.filter(t => t.status === 'inactive').length,
    pending: tenants.filter(t => t.status === 'pending').length,
    slaAtRisk: tenants.filter(t => t.slaMetrics.complianceStatus === 'at-risk').length,
    slaBreach: tenants.filter(t => t.slaMetrics.complianceStatus === 'breach').length
  };

  const handleTenantClick = (tenant: Tenant) => {
    setSelectedTenant(tenant);
    setShowTenantDetails(true);
  };

  const handleEquipmentView = (tenant: Tenant) => {
    setSelectedTenant(tenant);
    setShowEquipmentModal(true);
  };

  const handleSLAView = (tenant: Tenant) => {
    setSelectedTenant(tenant);
    setShowSLAModal(true);
  };

  const handleEnergyProfileView = (tenant: Tenant) => {
    setSelectedTenant(tenant);
    setShowEnergyProfileModal(true);
  };

  const handleMultiTenantView = (tenant: Tenant) => {
    setSelectedTenant(tenant);
    setShowMultiTenantModal(true);
  };

  const handleBillingHistory = (tenant: Tenant) => {
    setSelectedTenant(tenant);
    setShowBillingHistory(true);
  };

  const handleUsageStats = (tenant: Tenant) => {
    setSelectedTenant(tenant);
    setShowUsageStats(true);
  };

  const handleAddTenant = (newTenantData: any) => {
    setTenants(prev => [newTenantData, ...prev]);

    setTimeout(() => {
      alert(`✅ New tenant "${newTenantData.name}" has been successfully created!\n\nTenant ID: ${newTenantData.id}\nStatus: Pending activation\n\nThe tenant will appear in your dashboard once activated.`);
    }, 500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tenants & Usage Management</h1>
          <p className="text-gray-600">Centralized monitoring of energy consumption and operational performance per tenant</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowAddTenantModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors whitespace-nowrap flex items-center space-x-2"
          >
            <i className="ri-user-add-line"></i>
            <span>Add New Tenant</span>
          </button>
          <button className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors whitespace-nowrap flex items-center space-x-2">
            <i className="ri-file-excel-line"></i>
            <span>Export Report</span>
          </button>
          <button className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors whitespace-nowrap flex items-center space-x-2">
            <i className="ri-refresh-line"></i>
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <i className="ri-money-dollar-circle-line text-blue-600 w-8 h-8 flex items-center justify-center"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Monthly Revenue</p>
              <p className="text-2xl font-bold text-blue-600">₦{(totalRevenue / 1000000).toFixed(1)}M</p>
              <p className="text-xs text-gray-500">Total across all tenants</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <i className="ri-building-line text-green-600 w-8 h-8 flex items-center justify-center"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Sites</p>
              <p className="text-2xl font-bold text-green-600">{(totalSites / 1000).toFixed(1)}K</p>
              <p className="text-xs text-gray-500">{tenantCounts.active} active tenants</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <i className="ri-flashlight-line text-purple-600 w-8 h-8 flex items-center justify-center"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Usage</p>
              <p className="text-2xl font-bold text-purple-600">{(totalUsage / 1000).toFixed(1)}MW</p>
              <p className="text-xs text-gray-500">Current consumption</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-lg">
              <i className="ri-tools-line text-orange-600 w-8 h-8 flex items-center justify-center"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Equipment</p>
              <p className="text-2xl font-bold text-orange-600">{totalEquipment}</p>
              <p className="text-xs text-gray-500">Monitored devices</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <i className="ri-shield-check-line text-yellow-600 w-8 h-8 flex items-center justify-center"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">SLA Compliance</p>
              <p className="text-2xl font-bold text-yellow-600">{averageSLACompliance.toFixed(1)}%</p>
              <p className="text-xs text-gray-500">{totalSLABreaches} breaches</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-100 rounded-lg">
              <i className="ri-alert-line text-red-600 w-8 h-8 flex items-center justify-center"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Outstanding Bills</p>
              <p className="text-2xl font-bold text-red-600">₦{(outstandingBills / 1000000).toFixed(1)}M</p>
              <p className="text-xs text-gray-500">Pending payments</p>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced View Toggle with new tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setSelectedView('overview')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                selectedView === 'overview' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ri-dashboard-line mr-2"></i>
              Overview
            </button>
            <button
              onClick={() => setSelectedView('equipment')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                selectedView === 'equipment' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ri-tools-line mr-2"></i>
              Equipment
            </button>
            <button
              onClick={() => setSelectedView('sla')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                selectedView === 'sla' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ri-shield-check-line mr-2"></i>
              SLA Monitor
            </button>
            <button
              onClick={() => setSelectedView('billing')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                selectedView === 'billing' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ri-bill-line mr-2"></i>
              Billing
            </button>
            <button
              onClick={() => setSelectedView('usage')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                selectedView === 'usage' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ri-line-chart-line mr-2"></i>
              Usage Analytics
            </button>
          </div>

          {/* Enhanced Filters */}
          <div className="flex items-center space-x-4">
            <input
              type="text"
              placeholder="Search tenants..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-64"
            />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
            >
              <option value="all">All Types</option>
              <option value="telecom">Telecom</option>
              <option value="bank">Banking</option>
              <option value="retail">Retail</option>
              <option value="government">Government</option>
            </select>
            <select
              value={filterSLARisk}
              onChange={(e) => setFilterSLARisk(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
            >
              <option value="all">All SLA Status</option>
              <option value="compliant">Compliant</option>
              <option value="at-risk">At Risk</option>
              <option value="breach">Breach</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
            >
              <option value="name">Sort by Name</option>
              <option value="usage">Sort by Usage</option>
              <option value="revenue">Sort by Revenue</option>
              <option value="uptime">Sort by Uptime</option>
              <option value="alerts">Sort by Alerts</option>
            </select>
          </div>
        </div>

        {/* Overview View - Enhanced with Icons */}
        {selectedView === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredTenants.map(tenant => (
              <div
                key={tenant.id}
                className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => handleTenantClick(tenant)}
              >
                {/* Header with Icon */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    {/* Tenant Icon */}
                    <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                      <i className={`${getTenantIcon(tenant.id, tenant.type)} text-2xl text-gray-600`}></i>
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{tenant.name}</h3>
                      <p className="text-sm text-gray-500">{tenant.id} • {tenant.industry}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getTypeColor(tenant.type)}`}>
                      {tenant.type}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getSLAStatusColor(tenant.slaMetrics.complianceStatus)}`}>
                      SLA {tenant.slaMetrics.complianceStatus}
                    </span>
                  </div>
                </div>

                {/* Enhanced Metrics */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Sites</p>
                    <p className="text-xl font-bold text-blue-600">{tenant.sites.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Usage</p>
                    <p className="text-xl font-bold text-green-600">{tenant.totalUsage.toLocaleString()}kW</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Equipment</p>
                    <p className="text-lg font-bold text-orange-600">{tenant.equipment.length} units</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">SLA Score</p>
                    <p className={`text-lg font-bold ${tenant.performance.slaCompliance >= 98 ? 'text-green-600' : tenant.performance.slaCompliance >= 95 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {tenant.performance.slaCompliance}%
                    </p>
                  </div>
                </div>

                {/* Energy Source Breakdown */}
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">Energy Sources</p>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden flex">
                    <div
                      className="bg-blue-500 h-full"
                      style={{ width: `${tenant.energyProfile.sourceBreakdown.grid.percentage}%` }}
                      title={`Grid: ${tenant.energyProfile.sourceBreakdown.grid.percentage.toFixed(1)}%`}
                    ></div>
                    <div
                      className="bg-red-500 h-full"
                      style={{ width: `${tenant.energyProfile.sourceBreakdown.generator.percentage}%` }}
                      title={`Generator: ${tenant.energyProfile.sourceBreakdown.generator.percentage.toFixed(1)}%`}
                    ></div>
                    <div
                      className="bg-yellow-500 h-full"
                      style={{ width: `${tenant.energyProfile.sourceBreakdown.solar.percentage}%` }}
                      title={`Solar: ${tenant.energyProfile.sourceBreakdown.solar.percentage.toFixed(1)}%`}
                    ></div>
                    <div
                      className="bg-green-500 h-full"
                      style={{ width: `${tenant.energyProfile.sourceBreakdown.battery.percentage}%` }}
                      title={`Battery: ${tenant.energyProfile.sourceBreakdown.battery.percentage.toFixed(1)}%`}
                    ></div>
                  </div>
                </div>

                {/* Alerts Summary */}
                <div className="mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Active Alerts</span>
                    <div className="flex items-center space-x-2">
                      {tenant.alerts.slaBreaches > 0 && (
                        <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full">
                          {tenant.alerts.slaBreaches} SLA
                        </span>
                      )}
                      {tenant.alerts.equipmentFaults > 0 && (
                        <span className="bg-orange-100 text-orange-600 text-xs px-2 py-1 rounded-full">
                          {tenant.alerts.equipmentFaults} Equipment
                        </span>
                      )}
                      {tenant.alerts.energyOverage > 0 && (
                        <span className="bg-yellow-100 text-yellow-600 text-xs px-2 py-1 rounded-full">
                          {tenant.alerts.energyOverage} Overage
                        </span>
                      )}
                      {tenant.alerts.total === 0 && (
                        <span className="text-xs text-green-600">No alerts</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Contact & Contract */}
                <div className="border-t border-gray-100 pt-4">
                  <div className="text-sm text-gray-600 mb-2">
                    <i className="ri-user-line mr-1"></i>
                    {selectedTenant?.contactPerson}
                  </div>
                  <div className="text-sm text-gray-600 mb-2">
                    <i className="ri-contract-line mr-1"></i>
                    {tenant.contractType} • Expires {tenant.contractEnd}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">{tenant.region.length} regions</span>
                    <span className="text-xs font-medium text-gray-700">
                      ₦{(tenant.energyProfile.costImpact.total / 1000).toFixed(0)}k energy cost
                    </span>
                  </div>
                </div>

                {/* Quick Action Buttons */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEquipmentView(tenant);
                    }}
                    className="text-sm text-blue-600 hover:text-blue-700 transition-colors whitespace-nowrap"
                  >
                    <i className="ri-tools-line mr-1"></i>
                    Equipment
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSLAView(tenant);
                    }}
                    className="text-sm text-green-600 hover:text-green-700 transition-colors whitespace-nowrap"
                  >
                    <i className="ri-shield-check-line mr-1"></i>
                    SLA
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEnergyProfileView(tenant);
                    }}
                    className="text-sm text-purple-600 hover:text-purple-700 transition-colors whitespace-nowrap"
                  >
                    <i className="ri-line-chart-line mr-1"></i>
                    Energy
                  </button>
                  <span className="text-xs text-gray-500">Click for details</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Equipment View */}
        {selectedView === 'equipment' && (
          <div className="space-y-6">
            {filteredTenants.map(tenant => (
              <div key={tenant.id} className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{tenant.name}</h3>
                      <p className="text-sm text-gray-600">{tenant.equipment.length} equipment units • {tenant.sites.toLocaleString()} sites</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getTypeColor(tenant.type)}`}>
                      {tenant.type}
                    </span>
                  </div>
                  <button
                    onClick={() => handleEquipmentView(tenant)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors whitespace-nowrap"
                  >
                    View All Equipment
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {tenant.equipment.slice(0, 8).map(equipment => (
                    <div key={equipment.id} className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <i className={`${getEquipmentIcon(equipment.type)} text-gray-600`}></i>
                          <span className="text-sm font-medium text-gray-900">{equipment.type}</span>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getEquipmentStatusColor(equipment.status)}`}>
                          {equipment.status}
                        </span>
                      </div>

                      <h4 className="font-medium text-gray-900 text-sm mb-2">{equipment.name}</h4>

                      <div className="space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Power Rating</span>
                          <span className="font-medium text-gray-900">{equipment.powerRating}W</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Current Load</span>
                          <span className="font-medium text-gray-900">{equipment.currentLoad}W</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Efficiency</span>
                          <span className="font-medium text-gray-900">{equipment.efficiency}%</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Monthly Usage</span>
                          <span className="font-medium text-gray-900">{equipment.energyConsumption.monthly}kWh</span>
                        </div>
                        {equipment.alerts > 0 && (
                          <div className="flex items-center justify-between">
                            <span className="text-red-600">Alerts</span>
                            <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                              {equipment.alerts}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">SLA Impact</span>
                          <span className={`font-medium ${getSLAImpactColor(equipment.slaImpact)}`}>
                            {equipment.slaImpact}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {tenant.equipment.length > 8 && (
                    <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-4 flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-sm font-medium text-gray-600">+{tenant.equipment.length - 8} more</p>
                        <button
                          onClick={() => handleEquipmentView(tenant)}
                          className="text-xs text-blue-600 hover:text-blue-700 transition-colors mt-1"
                        >
                          View all equipment
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SLA Monitor View */}
        {selectedView === 'sla' && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tenant</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SLA Target</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Uptime</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Compliance</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Breaches</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Response Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Penalties</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTenants.map(tenant => (
                  <tr key={tenant.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{tenant.name}</div>
                          <div className="text-sm text-gray-500">{tenant.id}</div>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getTypeColor(tenant.type)}`}>
                          {tenant.type}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{tenant.slaMetrics.uptimeTarget}%</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{tenant.slaMetrics.currentUptime}%</div>
                      <div className="w-20 bg-gray-200 rounded-full h-2 mt-1">
                        <div
                          className={`h-2 rounded-full ${tenant.slaMetrics.currentUptime >= tenant.slaMetrics.uptimeTarget ? 'bg-green-500' : 'bg-red-500'}`}
                          style={{ width: `${Math.min(tenant.slaMetrics.currentUptime, 100)}%` }}
                        ></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getSLAStatusColor(tenant.slaMetrics.complianceStatus)}`}>
                        {tenant.slaMetrics.complianceStatus}
                      </span>
                      <div className="text-xs text-gray-500 mt-1">{tenant.slaMetrics.availabilityScore}% score</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{tenant.slaMetrics.breachCount}</div>
                      {tenant.slaMetrics.lastBreach && (
                        <div className="text-xs text-gray-500">Last: {tenant.slaMetrics.lastBreach}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{tenant.slaMetrics.responseTime} min</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {tenant.slaMetrics.penaltyAmount ? (
                        <span className="text-sm font-medium text-red-600">
                          ₦{tenant.slaMetrics.penaltyAmount.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-sm text-green-600">None</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleSLAView(tenant)}
                        className="text-blue-600 hover:text-blue-800 transition-colors mr-3"
                      >
                        <i className="ri-eye-line w-4 h-4 flex items-center justify-center"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Billing View (original) */}
        {selectedView === 'billing' && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tenant</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contract</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Bill</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Outstanding</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Payment</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTenants.map(tenant => (
                  <tr key={tenant.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{tenant.name}</div>
                          <div className="text-sm text-gray-500">{tenant.id}</div>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getTypeColor(tenant.type)}`}>
                          {tenant.type}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 capitalize">{tenant.contractType}</div>
                      <div className="text-sm text-gray-500">Until {tenant.contractEnd}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">₦{tenant.billing.currentBill.toLocaleString()}</div>
                      <div className="text-sm text-gray-500">{tenant.billing.billingCycle}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(tenant.billing.paymentStatus)}`}>
                        {tenant.billing.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {tenant.billing.outstandingAmount > 0 ? (
                        <span className="text-sm font-medium text-red-600">
                          ₦{tenant.billing.outstandingAmount.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-sm text-green-600">₦0</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {tenant.billing.lastPayment}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleBillingHistory(tenant)}
                        className="text-blue-600 hover:text-blue-800 transition-colors mr-3"
                      >
                        <i className="ri-eye-line w-4 h-4 flex items-center justify-center"></i>
                      </button>
                      <button className="text-gray-600 hover:text-gray-800 transition-colors">
                        <i className="ri-download-line w-4 h-4 flex items-center justify-center"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Usage Analytics View (original) */}
        {selectedView === 'usage' && (
          <div className="space-y-6">
            {/* Usage by Tenant Type */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-gray-50 p-6 rounded-lg">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Usage by Tenant Type</h4>
                <div className="space-y-4">
                  {['telecom', 'bank', 'retail', 'government'].map(type => {
                    const typeUsage = tenants.filter(t => t.type === type).reduce((sum, t) => sum + t.totalUsage, 0);
                    const percentage = (typeUsage / totalUsage) * 100;
                    return (
                      <div key={type} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getTypeColor(type)}`}>
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-semibold text-gray-900">
                            {(typeUsage / 1000).toFixed(1)}MW
                          </div>
                          <div className="text-xs text-gray-500">{percentage.toFixed(1)}%</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-lg">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Top Consumers</h4>
                <div className="space-y-4">
                  {tenants
                    .sort((a, b) => b.totalUsage - a.totalUsage)
                    .slice(0, 5)
                    .map((tenant, index) => (
                      <div key={tenant.id} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <span className="w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-xs font-medium">
                            {index + 1}
                          </span>
                          <span className="text-sm font-medium text-gray-900">{tenant.name}</span>
                        </div>
                        <div className="text-sm font-semibold text-gray-900">
                          {(tenant.totalUsage / 1000).toFixed(1)}MW
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Revenue Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-gray-50 p-6 rounded-lg">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Revenue Distribution</h4>
                <div className="space-y-4">
                  {tenants
                    .sort((a, b) => b.monthlyRevenue - a.monthlyRevenue)
                    .slice(0, 6)
                    .map(tenant => {
                      const percentage = (tenant.monthlyRevenue / totalRevenue) * 100;
                      return (
                        <div key={tenant.id} className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <span className="text-sm font-medium text-gray-900">{tenant.name}</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getTypeColor(tenant.type)}`}>
                              {tenant.type}
                            </span>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-semibold text-gray-900">
                              ₦{(tenant.monthlyRevenue / 1000000).toFixed(1)}M
                            </div>
                            <div className="text-xs text-gray-500">{percentage.toFixed(1)}%</div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-lg">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Pending Bills</h4>
                <div className="space-y-4">
                  {tenants
                    .filter(t => t.billing.outstandingAmount > 0)
                    .sort((a, b) => b.billing.outstandingAmount - a.billing.outstandingAmount)
                    .map(tenant => (
                      <div key={tenant.id} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <span className="text-sm font-medium text-gray-900">{tenant.name}</span>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getPaymentStatusColor(tenant.billing.paymentStatus)}`}>
                            {tenant.billing.paymentStatus}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-red-600">
                          ₦{(tenant.billing.outstandingAmount / 1000000).toFixed(1)}M
                        </div>
                      </div>
                    ))}
                  {tenants.filter(t => t.billing.outstandingAmount > 0).length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <i className="ri-check-line text-2xl mb-2"></i>
                      <p className="text-sm">No outstanding bills</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tenant Details Modal */}
      {showTenantDetails && selectedTenant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedTenant.name}</h3>
                  <p className="text-sm text-gray-600">{selectedTenant.id} • {selectedTenant.contactPerson}</p>
                </div>
                <button
                  onClick={() => setShowTenantDetails(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Status Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-center">
                  <div className="text-2xl font-bold text-blue-600">{selectedTenant.sites.toLocaleString()}</div>
                  <div className="text-sm text-blue-700">Total Sites</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center">
                  <div className="text-2xl font-bold text-green-600">{selectedTenant.totalUsage.toLocaleString()}kW</div>
                  <div className="text-sm text-green-700">Current Usage</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 text-center">
                  <div className="text-2xl font-bold text-purple-600">₦{(selectedTenant.monthlyRevenue / 1000000).toFixed(1)}M</div>
                  <div className="text-sm text-purple-700">Monthly Revenue</div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200 text-center">
                  <div className="text-2xl font-bold text-orange-600">{selectedTenant.performance.uptime}%</div>
                  <div className="text-sm text-orange-700">Uptime</div>
                </div>
              </div>

              {/* Details Sections */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Contact Information */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Contact Person</span>
                      <span className="font-medium text-gray-900">{selectedTenant.contactPerson}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Email</span>
                      <span className="font-medium text-gray-900">{selectedTenant.contactEmail}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Phone</span>
                      <span className="font-medium text-gray-900">{selectedTenant.contactPhone}</span>
                    </div>
                    <div className="pt-2 border-t border-gray-100">
                      <span className="text-gray-600 text-sm">Billing Address</span>
                      <p className="text-sm text-gray-900 mt-1">{selectedTenant.billingAddress}</p>
                    </div>
                  </div>
                </div>

                {/* Contract Details */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Contract Details</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Contract Type</span>
                      <span className="font-medium text-gray-900 capitalize">{selectedTenant.contractType}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Start Date</span>
                      <span className="font-medium text-gray-900">{selectedTenant.contractStart}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">End Date</span>
                      <span className="font-medium text-gray-900">{selectedTenant.contractEnd}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Status</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(selectedTenant.status)}`}>
                        {selectedTenant.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-xl font-bold text-gray-900">{selectedTenant.performance.efficiency}%</div>
                    <div className="text-sm text-gray-600">Energy Efficiency</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-xl font-bold text-gray-900">{selectedTenant.performance.peakUsage.toLocaleString()}kW</div>
                    <div className="text-sm text-gray-600">Peak Usage</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-xl font-bold text-gray-900">{selectedTenant.performance.monthlyGrowth}%</div>
                    <div className="text-sm text-gray-600">Monthly Growth</div>
                  </div>
                </div>
              </div>

              {/* Energy Mix */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Energy Mix Breakdown</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-center">
                    <i className="ri-plug-line text-2xl text-blue-600 mb-2"></i>
                    <div className="text-xl font-bold text-blue-600">{selectedTenant.energyMix.grid.toLocaleString()}kW</div>
                    <div className="text-sm text-blue-700">Grid Power</div>
                  </div>
                  <div className="bg-red-50 p-4 rounded-lg border border-red-200 text-center">
                    <i className="ri-gas-station-line text-2xl text-red-600 mb-2"></i>
                    <div className="text-xl font-bold text-red-600">{selectedTenant.energyMix.generator.toLocaleString()}kW</div>
                    <div className="text-sm text-red-700">Generator</div>
                  </div>
                  <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-center">
                    <i className="ri-sun-line text-2xl text-yellow-600 mb-2"></i>
                    <div className="text-xl font-bold text-yellow-600">{selectedTenant.energyMix.solar.toLocaleString()}kW</div>
                    <div className="text-sm text-yellow-700">Solar</div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center">
                    <i className="ri-battery-charge-line text-2xl text-green-600 mb-2"></i>
                    <div className="text-xl font-bold text-green-600">{selectedTenant.energyMix.battery.toLocaleString()}kW</div>
                    <div className="text-sm text-green-700">Battery</div>
                  </div>
                </div>
              </div>

              {/* Regional Coverage */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Regional Coverage</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTenant.region.map(region => (
                    <span key={region} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                      {region}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                <button
                  onClick={() => {
                    setShowTenantDetails(false);
                    handleBillingHistory(selectedTenant);
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap"
                >
                  <i className="ri-bill-line mr-1"></i>
                  View Billing
                </button>
                <button
                  onClick={() => {
                    setShowTenantDetails(false);
                    handleUsageStats(selectedTenant);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                >
                  <i className="ri-line-chart-line mr-1"></i>
                  Usage Analytics
                </button>
                <button
                  onClick={() => setShowTenantDetails(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Billing History Modal */}
      {showBillingHistory && selectedTenant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Billing History - {selectedTenant.name}</h3>
                  <p className="text-sm text-gray-600">Contract: {selectedTenant.contractType} • {selectedTenant.id}</p>
                </div>
                <button
                  onClick={() => setShowBillingHistory(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Current Status */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="text-2xl font-bold text-blue-600">₦{selectedTenant.billing.currentBill.toLocaleString()}</div>
                  <div className="text-sm text-blue-700">Current Bill</div>
                </div>
                <div className={`p-4 rounded-lg border ${selectedTenant.billing.outstandingAmount > 0 ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                  <div className={`text-2xl font-bold ${selectedTenant.billing.outstandingAmount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    ₦{selectedTenant.billing.outstandingAmount.toLocaleString()}
                  </div>
                  <div className={`text-sm ${selectedTenant.billing.outstandingAmount > 0 ? 'text-red-700' : 'text-green-700'}`}>Outstanding</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <div className="text-lg font-bold text-purple-600">{selectedTenant.billing.lastPayment}</div>
                  <div className="text-sm text-purple-700">Last Payment</div>
                </div>
              </div>

              {/* Payment Status */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Payment Status</h4>
                <div className={`p-4 rounded-lg border ${getPaymentStatusColor(selectedTenant.billing.paymentStatus).replace('text-', 'bg-').replace('-800', '-50').replace('-600', '-50')} ${getPaymentStatusColor(selectedTenant.billing.paymentStatus).replace('bg-', 'border-').replace('-100', '-200')}`}>
                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPaymentStatusColor(selectedTenant.billing.paymentStatus)}`}>
                      {selectedTenant.billing.paymentStatus}
                    </span>
                    <span className="text-sm text-gray-600">Billing Cycle: {selectedTenant.billing.billingCycle}</span>
                  </div>
                </div>
              </div>

              {/* Billing History Table */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Transaction History</h4>
                <div className="overflow-x-auto">
                  <table className="w-full border border-gray-200 rounded-lg">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Paid Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      <tr>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">INV-2024-001</td>
                        <td className="px-4 py-3 text-sm text-gray-900">₦{selectedTenant.billing.currentBill.toLocaleString()}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">2024-02-15</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{selectedTenant.billing.paymentStatus === 'paid' ? selectedTenant.billing.lastPayment : '-'}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(selectedTenant.billing.paymentStatus)}`}>
                            {selectedTenant.billing.paymentStatus}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">INV-2023-012</td>
                        <td className="px-4 py-3 text-sm text-gray-900">₦{(selectedTenant.billing.currentBill * 0.95).toLocaleString()}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">2024-01-15</td>
                        <td className="px-4 py-3 text-sm text-gray-900">2024-01-10</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">paid</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">INV-2023-011</td>
                        <td className="px-4 py-3 text-sm text-gray-900">₦{(selectedTenant.billing.currentBill * 0.92).toLocaleString()}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">2023-12-15</td>
                        <td className="px-4 py-3 text-sm text-gray-900">2023-12-08</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">paid</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Contract Information */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h5 className="font-semibold text-gray-900 mb-3">Contract Terms</h5>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Contract Period:</span>
                    <span className="font-medium text-gray-900 ml-2">{selectedTenant.contractStart} - {selectedTenant.contractEnd}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Billing Type:</span>
                    <span className="font-medium text-gray-900 ml-2 capitalize">{selectedTenant.contractType}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Monthly Revenue:</span>
                    <span className="font-medium text-gray-900 ml-2">₦{selectedTenant.monthlyRevenue.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Sites Count:</span>
                    <span className="font-medium text-gray-900 ml-2">{selectedTenant.sites.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
                <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap">
                  <i className="ri-download-line mr-1"></i>
                  Export Invoice
                </button>
                {selectedTenant.billing.paymentStatus === 'overdue' && (
                  <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap">
                    <i className="ri-alarm-warning-line mr-1"></i>
                    Send Reminder
                  </button>
                )}
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
                  <i className="ri-printer-line mr-1"></i>
                  Print Invoice
                </button>
                <button
                  onClick={() => setShowBillingHistory(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Usage Statistics Modal (original) */}
      {showUsageStats && selectedTenant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Usage Analytics - {selectedTenant.name}</h3>
                  <p className="text-sm text-gray-600">Comprehensive energy consumption and performance metrics</p>
                </div>
                <button
                  onClick={() => setShowUsageStats(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Usage Summary */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="text-2xl font-bold text-blue-600">{selectedTenant.totalUsage.toLocaleString()}kW</div>
                  <div className="text-sm text-blue-700">Current Usage</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div className="text-2xl font-bold text-green-600">{selectedTenant.performance.peakUsage.toLocaleString()}kW</div>
                  <div className="text-sm text-green-700">Peak Usage</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <div className="text-2xl font-bold text-purple-600">{selectedTenant.performance.efficiency}%</div>
                  <div className="text-sm text-purple-700">Efficiency</div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                  <div className="text-2xl font-bold text-orange-600">{selectedTenant.performance.monthlyGrowth}%</div>
                  <div className="text-sm text-orange-700">Monthly Growth</div>
                </div>
              </div>

              {/* Energy Mix Distribution */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Energy Mix Distribution</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-white border-2 border-blue-200 rounded-xl p-4 text-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <i className="ri-plug-line text-2xl text-blue-600"></i>
                    </div>
                    <div className="text-xl font-bold text-blue-600">{selectedTenant.energyMix.grid.toLocaleString()}kW</div>
                    <div className="text-sm text-gray-600">Grid Power</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {Math.round((selectedTenant.energyMix.grid / selectedTenant.totalUsage) * 100)}% of total
                    </div>
                  </div>
                  <div className="bg-white border-2 border-red-200 rounded-xl p-4 text-center">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <i className="ri-gas-station-line text-2xl text-red-600"></i>
                    </div>
                    <div className="text-xl font-bold text-red-600">{selectedTenant.energyMix.generator.toLocaleString()}kW</div>
                    <div className="text-sm text-gray-600">Generator</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {Math.round((selectedTenant.energyMix.generator / selectedTenant.totalUsage) * 100)}% of total
                    </div>
                  </div>
                  <div className="bg-white border-2 border-yellow-200 rounded-xl p-4 text-center">
                    <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <i className="ri-sun-line text-2xl text-yellow-600"></i>
                    </div>
                    <div className="text-xl font-bold text-yellow-600">{selectedTenant.energyMix.solar.toLocaleString()}kW</div>
                    <div className="text-sm text-gray-600">Solar Power</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {Math.round((selectedTenant.energyMix.solar / selectedTenant.totalUsage) * 100)}% of total
                    </div>
                  </div>
                  <div className="bg-white border-2 border-green-200 rounded-xl p-4 text-center">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <i className="ri-battery-charge-line text-2xl text-green-600"></i>
                    </div>
                    <div className="text-xl font-bold text-green-600">{selectedTenant.energyMix.battery.toLocaleString()}kW</div>
                    <div className="text-sm text-gray-600">Battery</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {Math.round((selectedTenant.energyMix.battery / selectedTenant.totalUsage) * 100)}% of total
                    </div>
                  </div>
                </div>

                {/* Visual Distribution */}
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h5 className="font-semibold text-gray-900 mb-4">Visual Usage Distribution</h5>
                  <div className="h-8 bg-gray-200 rounded-full overflow-hidden flex mb-4">
                    <div
                      className="bg-blue-500 h-full"
                      style={{ width: `${(selectedTenant.energyMix.grid / selectedTenant.totalUsage) * 100}%` }}
                      title={`Grid: ${selectedTenant.energyMix.grid}kW`}
                    ></div>
                    <div
                      className="bg-red-500 h-full"
                      style={{ width: `${(selectedTenant.energyMix.generator / selectedTenant.totalUsage) * 100}%` }}
                      title={`Generator: ${selectedTenant.energyMix.generator}kW`}
                    ></div>
                    <div
                      className="bg-yellow-500 h-full"
                      style={{ width: `${(selectedTenant.energyMix.solar / selectedTenant.totalUsage) * 100}%` }}
                      title={`Solar: ${selectedTenant.energyMix.solar}kW`}
                    ></div>
                    <div
                      className="bg-green-500 h-full"
                      style={{ width: `${(selectedTenant.energyMix.battery / selectedTenant.totalUsage) * 100}%` }}
                      title={`Battery: ${selectedTenant.energyMix.battery}kW`}
                    ></div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span>Grid ({Math.round((selectedTenant.energyMix.grid / selectedTenant.totalUsage) * 100)}%)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span>Generator ({Math.round((selectedTenant.energyMix.generator / selectedTenant.totalUsage) * 100)}%)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <span>Solar ({Math.round((selectedTenant.energyMix.solar / selectedTenant.totalUsage) * 100)}%)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span>Battery ({Math.round((selectedTenant.energyMix.battery / selectedTenant.totalUsage) * 100)}%)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Performance Insights */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">System Uptime</span>
                      <span className="font-semibold text-green-600">{selectedTenant.performance.uptime}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Energy Efficiency</span>
                      <span className="font-semibold text-blue-600">{selectedTenant.performance.efficiency}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Average Daily Usage</span>
                      <span className="font-semibold text-gray-900">{selectedTenant.performance.avgDailyUsage.toLocaleString()}kW</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Usage Growth Rate</span>
                      <span className={`font-semibold ${selectedTenant.performance.monthlyGrowth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {selectedTenant.performance.monthlyGrowth > 0 ? '+' : ''}{selectedTenant.performance.monthlyGrowth}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Capacity Utilization</h4>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">Current vs Peak Usage</span>
                        <span className="text-sm font-medium text-gray-900">
                          {Math.round((selectedTenant.totalUsage / selectedTenant.performance.peakUsage) * 100)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 rounded-full h-2 transition-all"
                          style={{ width: `${(selectedTenant.totalUsage / selectedTenant.performance.peakUsage) * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Sites per MW:</span>
                        <span className="font-medium text-gray-900 ml-2">
                          {Math.round(selectedTenant.sites / (selectedTenant.totalUsage / 1000))}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Revenue per MW:</span>
                        <span className="font-medium text-gray-900 ml-2">
                          ₦{Math.round(selectedTenant.monthlyRevenue / (selectedTenant.totalUsage / 1000) / 1000)}K
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Usage Insights */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
                <h5 className="font-semibold text-blue-900 mb-3">Usage Insights & Recommendations</h5>
                <ul className="space-y-2 text-sm text-blue-800">
                  <li>• Primary energy dependency: {Object.entries(selectedTenant.energyMix).reduce((a, b) => selectedTenant.energyMix[a[0] as keyof typeof selectedTenant.energyMix] > selectedTenant.energyMix[b[0] as keyof typeof selectedTenant.energyMix] ? a : b)[0]} power</li>
                  <li>• Renewable energy adoption: {Math.round(((selectedTenant.energyMix.solar + selectedTenant.energyMix.battery) / selectedTenant.totalUsage) * 100)}% of total consumption</li>
                  <li>• Performance rating: {selectedTenant.performance.efficiency > 95 ? 'Excellent' : selectedTenant.performance.efficiency > 90 ? 'Good' : 'Needs Improvement'} efficiency levels</li>
                  <li>• Growth trend: {selectedTenant.performance.monthlyGrowth > 5 ? 'Rapid expansion' : selectedTenant.performance.monthlyGrowth > 0 ? 'Steady growth' : 'Declining usage'} pattern observed</li>
                  <li>• Cost optimization potential: Focus on {selectedTenant.energyMix.generator > selectedTenant.energyMix.solar ? 'increasing solar adoption' : 'grid stability improvements'}</li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap">
                  <i className="ri-download-line mr-1"></i>
                  Export Usage Report
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
                  <i className="ri-line-chart-line mr-1"></i>
                  View Historical Trends
                </button>
                <button
                  onClick={() => setShowUsageStats(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Tenant Modal */}
      <AddTenantModal
        isOpen={showAddTenantModal}
        onClose={() => setShowAddTenantModal(false)}
        onSubmit={handleAddTenant}
      />

      {/* Equipment Management Modal */}
      {showEquipmentModal && selectedTenant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedTenant.name} - Equipment Management</h3>
                  <p className="text-sm text-gray-600">{selectedTenant.equipment.length} equipment units • {selectedTenant.sites.toLocaleString()} sites</p>
                </div>
                <button
                  onClick={() => setShowEquipmentModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Equipment Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-center">
                  <div className="text-2xl font-bold text-blue-600">{selectedTenant.equipment.length}</div>
                  <div className="text-sm text-blue-700">Total Equipment</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {selectedTenant.equipment.filter(e => e.status === 'active').length}
                  </div>
                  <div className="text-sm text-green-700">Active</div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {selectedTenant.equipment.filter(e => e.status === 'maintenance').length}
                  </div>
                  <div className="text-sm text-yellow-700">Maintenance</div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg border border-red-200 text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {selectedTenant.equipment.filter(e => e.status === 'fault').length}
                  </div>
                  <div className="text-sm text-red-700">Faults</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {selectedTenant.equipment.reduce((sum, e) => sum + e.alerts, 0)}
                  </div>
                  <div className="text-sm text-purple-700">Total Alerts</div>
                </div>
              </div>

              {/* Equipment List Table */}
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-8">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                  <h4 className="text-lg font-semibold text-gray-900">Equipment Inventory</h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Equipment</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Power</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Efficiency</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Monthly Usage</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SLA Impact</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Alerts</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {selectedTenant.equipment.map(equipment => (
                        <tr key={equipment.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center space-x-3">
                              <div className={`p-2 rounded-lg border ${getEquipmentIcon(equipment.type) === 'ri-signal-tower-line' ? 'bg-blue-50 border-blue-200' : 
                                getEquipmentIcon(equipment.type) === 'ri-wifi-line' ? 'bg-green-50 border-green-200' :
                                getEquipmentIcon(equipment.type) === 'ri-battery-charge-line' ? 'bg-purple-50 border-purple-200' :
                                getEquipmentIcon(equipment.type) === 'ri-temp-cold-line' ? 'bg-cyan-50 border-cyan-200' :
                                getEquipmentIcon(equipment.type) === 'ri-radar-line' ? 'bg-orange-50 border-orange-200' :
                                getEquipmentIcon(equipment.type) === 'ri-gas-station-line' ? 'bg-red-50 border-red-200' :
                                getEquipmentIcon(equipment.type) === 'ri-server-line' ? 'bg-indigo-50 border-indigo-200' :
                                getEquipmentIcon(equipment.type) === 'ri-bank-card-line' ? 'bg-pink-50 border-pink-200' :
                                getEquipmentIcon(equipment.type) === 'ri-bank-card-2-line' ? 'bg-yellow-50 border-yellow-200' :
                                getEquipmentIcon(equipment.type) === 'ri-fridge-line' ? 'bg-teal-50 border-teal-200' :
                                getEquipmentIcon(equipment.type) === 'ri-lightbulb-line' ? 'bg-amber-50 border-amber-200' :
                                'bg-gray-50 border-gray-200'}`}>
                                <i className={`${getEquipmentIcon(equipment.type)} text-lg ${getEquipmentIcon(equipment.type) === 'ri-signal-tower-line' ? 'text-blue-600' : 
                                  getEquipmentIcon(equipment.type) === 'ri-wifi-line' ? 'text-green-600' :
                                  getEquipmentIcon(equipment.type) === 'ri-battery-charge-line' ? 'text-purple-600' :
                                  getEquipmentIcon(equipment.type) === 'ri-temp-cold-line' ? 'text-cyan-600' :
                                  getEquipmentIcon(equipment.type) === 'ri-radar-line' ? 'text-orange-600' :
                                  getEquipmentIcon(equipment.type) === 'ri-gas-station-line' ? 'text-red-600' :
                                  getEquipmentIcon(equipment.type) === 'ri-server-line' ? 'text-indigo-600' :
                                  getEquipmentIcon(equipment.type) === 'ri-bank-card-line' ? 'text-pink-600' :
                                  getEquipmentIcon(equipment.type) === 'ri-bank-card-2-line' ? 'text-yellow-600' :
                                  getEquipmentIcon(equipment.type) === 'ri-fridge-line' ? 'text-teal-600' :
                                  getEquipmentIcon(equipment.type) === 'ri-lightbulb-line' ? 'text-amber-600' :
                                  'text-gray-600'}`}></i>
                              </div>
                              <div>
                                <div className="text-sm font-medium text-gray-900">{equipment.name}</div>
                                <div className="text-sm text-gray-500">{equipment.id}</div>
                                <div className="text-xs text-gray-400">{equipment.location}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${equipment.type === 'BTS' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                              equipment.type === 'RRU' ? 'bg-green-100 text-green-800 border-green-200' :
                              equipment.type === 'Rectifier' ? 'bg-purple-100 text-purple-800 border-purple-200' :
                              equipment.type === 'AC' || equipment.type === 'HVAC' ? 'bg-cyan-100 text-cyan-800 border-cyan-200' :
                              equipment.type === 'Microwave' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                              equipment.type === 'Generator' ? 'bg-red-100 text-red-800 border-red-200' :
                              equipment.type === 'Server' ? 'bg-indigo-100 text-indigo-800 border-indigo-200' :
                              equipment.type === 'ATM' ? 'bg-pink-100 text-pink-800 border-pink-200' :
                              equipment.type === 'POS' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                              equipment.type === 'Freezer' ? 'bg-teal-100 text-teal-800 border-teal-200' :
                              equipment.type === 'Lighting' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                              'bg-gray-100 text-gray-800 border-gray-200'}`}>
                              {equipment.type}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${getEquipmentStatusColor(equipment.status)}`}>
                                {equipment.status}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{equipment.powerRating}W</div>
                            <div className="text-sm text-gray-500">Current: {equipment.currentLoad}W</div>
                            <div className="w-20 bg-gray-200 rounded-full h-1 mt-1">
                              <div
                                className={`h-1 rounded-full ${equipment.currentLoad / equipment.powerRating > 0.8 ? 'bg-red-500' : equipment.currentLoad / equipment.powerRating > 0.6 ? 'bg-yellow-500' : 'bg-green-500'}`}
                                style={{ width: `${Math.min((equipment.currentLoad / equipment.powerRating) * 100, 100)}%` }}
                              ></div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{equipment.efficiency}%</div>
                            <div className="w-16 bg-gray-200 rounded-full h-1 mt-1">
                              <div
                                className={`h-1 rounded-full ${equipment.efficiency >= 90 ? 'bg-green-500' : equipment.efficiency >= 75 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                style={{ width: `${equipment.efficiency}%` }}
                              ></div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{equipment.energyConsumption.monthly}kWh</div>
                            <div className="text-sm text-gray-500">Daily: {equipment.energyConsumption.daily}kWh</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`text-sm font-medium ${getSLAImpactColor(equipment.slaImpact)}`}>
                              {equipment.slaImpact}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {equipment.alerts > 0 ? (
                              <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-medium">
                                {equipment.alerts} alerts
                              </span>
                            ) : (
                              <span className="text-xs text-green-600">No alerts</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Equipment Summary by Type */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Equipment Summary by Type</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Object.entries(
                    selectedTenant.equipment.reduce((acc, equipment) => {
                      const type = equipment.type;
                      if (!acc[type]) {
                        acc[type] = {
                          count: 0,
                          totalPower: 0,
                          totalConsumption: 0,
                          alerts: 0,
                          active: 0
                        };
                      }
                      acc[type].count++;
                      acc[type].totalPower += equipment.powerRating;
                      acc[type].totalConsumption += equipment.energyConsumption.monthly;
                      acc[type].alerts += equipment.alerts;
                      if (equipment.status === 'active') acc[type].active++;
                      return acc;
                    }, {} as Record<string, any>)
                  ).map(([type, stats]) => (
                    <div key={type} className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className={`p-2 rounded-lg border ${type === 'BTS' ? 'bg-blue-50 border-blue-200' :
                          type === 'RRU' ? 'bg-green-50 border-green-200' :
                          type === 'Rectifier' ? 'bg-purple-50 border-purple-200' :
                          type === 'AC' || type === 'HVAC' ? 'bg-cyan-50 border-cyan-200' :
                          type === 'Microwave' ? 'bg-orange-50 border-orange-200' :
                          type === 'Generator' ? 'bg-red-50 border-red-200' :
                          type === 'Server' ? 'bg-indigo-50 border-indigo-200' :
                          type === 'ATM' ? 'bg-pink-50 border-pink-200' :
                          type === 'POS' ? 'bg-yellow-50 border-yellow-200' :
                          type === 'Freezer' ? 'bg-teal-50 border-teal-200' :
                          type === 'Lighting' ? 'bg-amber-50 border-amber-200' :
                          'bg-gray-50 border-gray-200'}`}>
                          <i className={`${getEquipmentIcon(type)} text-lg ${type === 'BTS' ? 'text-blue-600' :
                            type === 'RRU' ? 'text-green-600' :
                            type === 'Rectifier' ? 'text-purple-600' :
                            type === 'AC' || type === 'HVAC' ? 'text-cyan-600' :
                            type === 'Microwave' ? 'text-orange-600' :
                            type === 'Generator' ? 'text-red-600' :
                            type === 'Server' ? 'text-indigo-600' :
                            type === 'ATM' ? 'text-pink-600' :
                            type === 'POS' ? 'text-yellow-600' :
                            type === 'Freezer' ? 'text-teal-600' :
                            type === 'Lighting' ? 'text-amber-600' :
                            'text-gray-600'}`}></i>
                        </div>
                        <div>
                          <h5 className="font-semibold text-gray-900">{type}</h5>
                          <p className="text-sm text-gray-600">{stats.count} units</p>
                        </div>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Active:</span>
                          <span className="font-medium text-green-600">{stats.active}/{stats.count}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total Power:</span>
                          <span className="font-medium text-gray-900">{(stats.totalPower / 1000).toFixed(1)}kW</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Monthly Usage:</span>
                          <span className="font-medium text-gray-900">{(stats.totalConsumption / 1000).toFixed(1)}MWh</span>
                        </div>
                        {stats.alerts > 0 && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Alerts:</span>
                            <span className="font-medium text-red-600">{stats.alerts}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Equipment Performance Insights */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h5 className="font-semibold text-blue-900 mb-3">Equipment Performance Insights</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h6 className="font-medium text-blue-800 mb-2">Performance Metrics</h6>
                    <ul className="space-y-1 text-sm text-blue-800">
                      <li>• Average efficiency: {(selectedTenant.equipment.reduce((sum, e) => sum + e.efficiency, 0) / selectedTenant.equipment.length).toFixed(1)}%</li>
                      <li>• Total power capacity: {(selectedTenant.equipment.reduce((sum, e) => sum + e.powerRating, 0) / 1000).toFixed(1)}kW</li>
                      <li>• Current load utilization: {(selectedTenant.equipment.reduce((sum, e) => sum + e.currentLoad, 0) / selectedTenant.equipment.reduce((sum, e) => sum + e.powerRating, 0) * 100).toFixed(1)}%</li>
                      <li>• Monthly consumption total: {(selectedTenant.equipment.reduce((sum, e) => sum + e.energyConsumption.monthly, 0) / 1000).toFixed(1)}MWh</li>
                    </ul>
                  </div>
                  <div>
                    <h6 className="font-medium text-blue-800 mb-2">Operational Status</h6>
                    <ul className="space-y-1 text-sm text-blue-800">
                      <li>• {selectedTenant.equipment.filter(e => e.status === 'active').length} equipment units operational</li>
                      <li>• {selectedTenant.equipment.filter(e => e.status === 'maintenance').length} units under maintenance</li>
                      <li>• {selectedTenant.equipment.filter(e => e.status === 'fault').length} units requiring attention</li>
                      <li>• {selectedTenant.equipment.filter(e => e.slaImpact === 'critical').length} critical SLA impact units</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
                <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap">
                  <i className="ri-download-line mr-1"></i>
                  Export Equipment List
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
                  <i className="ri-calendar-line mr-1"></i>
                  Schedule Maintenance
                </button>
                <button
                  onClick={() => setShowEquipmentModal(false)}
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
