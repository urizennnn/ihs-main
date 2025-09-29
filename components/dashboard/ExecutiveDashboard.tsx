
'use client';

import { useState, useCallback, useEffect } from 'react';
import KPICard from '@/components/ui/KPICard';
import AlertsWidget from '@/components/ui/AlertsWidget';
import EnergyMixChart from '@/components/charts/EnergyMixChart';
import PowerFlowDiagram from '@/components/charts/PowerFlowDiagram';
import UptimeChart from '@/components/charts/UptimeChart';
import AlarmThresholds from './AlarmThresholds';

interface ExecutiveDashboardProps {
  onViewChange?: (view: string) => void;
}

interface KPIData {
  totalEnergy: number;
  gridUptime: number;
  generatorHours: number;
  batteryConsumption: number;
  solarContribution: number;
}

interface Region {
  id: string;
  name: string;
  sites: number;
  uptime: number;
}

interface Site {
  id: string;
  name: string;
  regionId: string;
  region: string;
  uptime: number;
  status: 'online' | 'warning' | 'critical' | 'offline';
  tenants: string[];
  lat?: number;
  lng?: number;
  energySource: 'grid' | 'generator' | 'solar' | 'battery';
  fuelLevel?: number;
  batterySOC?: number;
  monthlyConsumption: number;
  alerts: number;
}

interface Tenant {
  id: string;
  name: string;
  type: 'telecom' | 'bank' | 'retail' | 'government';
  sites: number;
}

interface Cluster {
  id: string;
  name: string;
  type: 'regional' | 'performance' | 'tenant';
  sites: Site[];
  totalSites: number;
  onlineSites: number;
  avgUptime: number;
  totalAlerts: number;
  primaryEnergySource: string;
  totalConsumption: number;
  region?: string;
  tenantType?: string;
  performanceCategory?: string;
}

export default function ExecutiveDashboard({ onViewChange }: ExecutiveDashboardProps) {
  const [timeRange, setTimeRange] = useState('7d');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customStartDate, setCustomStartDate] = useState('2024-01-15');
  const [customEndDate, setCustomEndDate] = useState('2024-02-15');
  const [currentTime, setCurrentTime] = useState('');
  
  // Filter states
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [selectedSite, setSelectedSite] = useState<string>('all');
  const [selectedTenant, setSelectedTenant] = useState<string>('all');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Alert states
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');

  // Export states
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState('pdf');
  const [exportDateRange, setExportDateRange] = useState('current');
  const [exportSections, setExportSections] = useState({
    summary: true,
    energyMix: true,
    siteDetails: true,
    alerts: true,
    performance: true
  });
  const [isExporting, setIsExporting] = useState(false);

  // NEW: Report Generation States
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [reportType, setReportType] = useState('performance');
  const [reportSchedule, setReportSchedule] = useState('immediate');
  const [reportRecipients, setReportRecipients] = useState(['']);
  const [reportCustomizations, setReportCustomizations] = useState({
    includeTrends: true,
    includeComparisons: true,
    includeRecommendations: true,
    includeExecutiveSummary: true,
    detailLevel: 'standard'
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReports, setGeneratedReports] = useState<any[]>([]);

  // Clusters states
  const [showClustersModal, setShowClustersModal] = useState(false);
  const [selectedClusterType, setSelectedClusterType] = useState<'regional' | 'performance' | 'tenant'>('regional');
  const [selectedCluster, setSelectedCluster] = useState<Cluster | null>(null);
  const [showClusterDetails, setShowClusterDetails] = useState(false);

  // NEW: Zone and Cluster View states
  const [viewMode, setViewMode] = useState<'zone' | 'cluster'>('cluster');
  const [showZoneModal, setShowZoneModal] = useState(false);
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [showZoneDetails, setShowZoneDetails] = useState(false);

  // Sample data - moved to useMemo or constants to prevent recreating
  const regions: Region[] = [
    { id: 'south-west', name: 'South-West Region', sites: 4892, uptime: 99.1 },
    { id: 'south-east', name: 'South-East Region', sites: 2156, uptime: 97.8 },
    { id: 'south-south', name: 'South-South Region', sites: 2834, uptime: 98.4 },
    { id: 'north-central', name: 'North-Central Region', sites: 2843, uptime: 98.3 },
    { id: 'north-west', name: 'North-West Region', sites: 2568, uptime: 97.6 },
    { id: 'north-east', name: 'North-East Region', sites: 1707, uptime: 96.9 }
  ];

  const sites: Site[] = [
    { id: 'LAG-001-NT', name: 'Lagos Ikeja Site', regionId: 'south-west', region: 'South-West', uptime: 99.5, status: 'online', tenants: ['MTN', 'GLO', 'First Bank'], lat: 6.5954, lng: 3.3615, energySource: 'grid', batterySOC: 85, monthlyConsumption: 27500, alerts: 0 },
    { id: 'LAG-002-MT', name: 'Lagos VI Site', regionId: 'south-west', region: 'South-West', uptime: 98.8, status: 'warning', tenants: ['Airtel', 'UBA'], lat: 6.4281, lng: 3.4219, energySource: 'generator', fuelLevel: 65, monthlyConsumption: 21000, alerts: 2 },
    { id: 'LAG-003-AT', name: 'Lagos Surulere Site', regionId: 'south-west', region: 'South-West', uptime: 99.1, status: 'online', tenants: ['9Mobile', 'GTBank', 'Shoprite'], lat: 6.5244, lng: 3.3792, energySource: 'solar', batterySOC: 78, monthlyConsumption: 18500, alerts: 0 },
    { id: 'OYO-001-NT', name: 'Ibadan Central Site', regionId: 'south-west', region: 'South-West', uptime: 99.2, status: 'online', tenants: ['MTN', 'GLO'], lat: 7.3775, lng: 3.9470, energySource: 'grid', batterySOC: 82, monthlyConsumption: 22000, alerts: 1 },
    { id: 'OGN-001-MT', name: 'Abeokuta Site', regionId: 'south-west', region: 'South-West', uptime: 98.9, status: 'online', tenants: ['Airtel', 'Zenith Bank'], lat: 7.1557, lng: 3.3440, energySource: 'solar', batterySOC: 75, monthlyConsumption: 16800, alerts: 0 },
    { id: 'ABJ-001-NT', name: 'Abuja Central Site', regionId: 'north-central', region: 'North-Central', uptime: 99.3, status: 'online', tenants: ['MTN', 'GLO', 'Zenith Bank'], lat: 9.0579, lng: 7.4951, energySource: 'solar', batterySOC: 92, monthlyConsumption: 33000, alerts: 0 },
    { id: 'ABJ-002-MT', name: 'Abuja Wuse Site', regionId: 'north-central', region: 'North-Central', uptime: 98.2, status: 'warning', tenants: ['Airtel', 'Access Bank'], lat: 9.0643, lng: 7.4892, energySource: 'generator', fuelLevel: 42, monthlyConsumption: 24000, alerts: 3 },
    { id: 'ABJ-003-XYZ', name: 'Abuja Garki Site', regionId: 'north-central', region: 'North-Central', uptime: 97.8, status: 'critical', tenants: ['9Mobile', 'FCMB'], lat: 9.0457, lng: 7.4906, energySource: 'generator', fuelLevel: 15, monthlyConsumption: 19500, alerts: 5 },
    { id: 'PLT-001-NT', name: 'Jos Central Site', regionId: 'north-central', region: 'North-Central', uptime: 98.1, status: 'online', tenants: ['MTN', 'Sterling Bank'], lat: 9.8965, lng: 8.8583, energySource: 'grid', batterySOC: 68, monthlyConsumption: 20500, alerts: 1 },
    { id: 'KN-001-NT', name: 'Kano Central Site', regionId: 'north-west', region: 'North-West', uptime: 98.7, status: 'online', tenants: ['MTN', 'GLO'], lat: 12.0022, lng: 8.5920, energySource: 'grid', batterySOC: 78, monthlyConsumption: 23100, alerts: 1 },
    { id: 'KN-002-AT', name: 'Kano Sabon Gari Site', regionId: 'north-west', region: 'North-West', uptime: 98.1, status: 'online', tenants: ['Airtel', 'Sterling Bank'], lat: 12.0154, lng: 8.5264, energySource: 'solar', batterySOC: 71, monthlyConsumption: 17800, alerts: 0 },
    { id: 'KD-001-NT', name: 'Kaduna Central Site', regionId: 'north-west', region: 'North-West', uptime: 97.9, status: 'online', tenants: ['MTN', 'Union Bank'], lat: 10.5105, lng: 7.4165, energySource: 'grid', batterySOC: 73, monthlyConsumption: 19200, alerts: 2 },
    { id: 'PH-001-NT', name: 'Port Harcourt GRA Site', regionId: 'south-south', region: 'South-South', uptime: 98.3, status: 'online', tenants: ['MTN', 'Heritage Bank'], lat: 4.8156, lng: 7.0498, energySource: 'battery', batterySOC: 88, monthlyConsumption: 15900, alerts: 0 },
    { id: 'PH-002-MT', name: 'Port Harcourt Trans Amadi Site', regionId: 'south-south', region: 'South-South', uptime: 97.1, status: 'critical', tenants: ['GLO', 'Union Bank'], lat: 4.7719, lng: 6.9912, energySource: 'generator', fuelLevel: 25, monthlyConsumption: 22300, alerts: 4 },
    { id: 'BN-001-NT', name: 'Benin Central Site', regionId: 'south-south', region: 'South-South', uptime: 98.6, status: 'online', tenants: ['MTN', 'First Bank'], lat: 6.3350, lng: 5.6037, energySource: 'grid', batterySOC: 79, monthlyConsumption: 18700, alerts: 1 },
    { id: 'EN-001-NT', name: 'Enugu Central Site', regionId: 'south-east', region: 'South-East', uptime: 98.5, status: 'online', tenants: ['MTN', 'GLO'], lat: 6.2649, lng: 7.3782, energySource: 'solar', batterySOC: 88, monthlyConsumption: 21600, alerts: 0 },
    { id: 'EN-002-AT', name: 'Enugu Independence Layout Site', regionId: 'south-east', region: 'South-East', uptime: 97.9, status: 'warning', tenants: ['Airtel', 'UBA'], lat: 6.2484, lng: 7.3447, energySource: 'battery', batterySOC: 42, monthlyConsumption: 16400, alerts: 3 },
    { id: 'AN-001-NT', name: 'Awka Central Site', regionId: 'south-east', region: 'South-East', uptime: 98.2, status: 'online', tenants: ['MTN', 'Access Bank'], lat: 6.2103, lng: 7.0717, energySource: 'grid', batterySOC: 76, monthlyConsumption: 14800, alerts: 0 },
    { id: 'MD-001-NT', name: 'Maiduguri Central Site', regionId: 'north-east', region: 'North-East', uptime: 96.8, status: 'warning', tenants: ['MTN', 'GLO'], lat: 11.8311, lng: 13.1510, energySource: 'generator', fuelLevel: 58, monthlyConsumption: 20900, alerts: 2 },
    { id: 'YB-001-NT', name: 'Yola Central Site', regionId: 'north-east', region: 'North-East', uptime: 97.1, status: 'online', tenants: ['Airtel', 'First Bank'], lat: 9.2780, lng: 12.4951, energySource: 'solar', batterySOC: 65, monthlyConsumption: 13500, alerts: 1 }
  ];

  const tenants: Tenant[] = [
    { id: 'mtn', name: 'MTN Nigeria', type: 'telecom', sites: 8500 },
    { id: 'glo', name: 'Globacom Limited', type: 'telecom', sites: 6200 },
    { id: 'airtel', name: 'Airtel Nigeria', type: 'telecom', sites: 5800 },
    { id: '9mobile', name: '9Mobile', type: 'telecom', sites: 3200 },
    { id: 'firstbank', name: 'First Bank of Nigeria', type: 'bank', sites: 1200 },
    { id: 'gtbank', name: 'Guaranty Trust Bank', type: 'bank', sites: 950 },
    { id: 'uba', name: 'United Bank for Africa', type: 'bank', sites: 880 },
    { id: 'zenith', name: 'Zenith Bank', type: 'bank', sites: 760 },
    { id: 'access', name: 'Access Bank', type: 'bank', sites: 650 },
    { id: 'shoprite', name: 'Shoprite Nigeria', type: 'retail', sites: 320 },
    { id: 'fcmb', name: 'First City Monument Bank', type: 'bank', sites: 450 },
    { id: 'sterling', name: 'Sterling Bank', type: 'bank', sites: 380 },
    { id: 'heritage', name: 'Heritage Bank', type: 'bank', sites: 290 },
    { id: 'union', name: 'Union Bank', type: 'bank', sites: 420 }
  ];

  // Filter functions - ADD THESE MISSING FUNCTIONS
  const getFilteredSites = useCallback(() => {
    let filteredSites = [...sites];
    
    if (selectedRegion !== 'all') {
      filteredSites = filteredSites.filter(site => site.regionId === selectedRegion);
    }
    
    if (selectedTenant !== 'all') {
      const tenant = tenants.find(t => t.id === selectedTenant);
      if (tenant) {
        filteredSites = filteredSites.filter(site => 
          site.tenants.some(siteTenant => siteTenant.includes(tenant.name.split(' ')[0]))
        );
      }
    }
    
    return filteredSites;
  }, [selectedRegion, selectedTenant, sites, tenants]);

  const getFilteredTenants = useCallback(() => {
    let filteredTenants = [...tenants];
    
    if (selectedRegion !== 'all') {
      const regionSites = sites.filter(site => site.regionId === selectedRegion);
      const regionTenantNames = new Set();
      regionSites.forEach(site => {
        site.tenants.forEach(tenant => {
          const tenantData = tenants.find(t => tenant.includes(t.name.split(' ')[0]));
          if (tenantData) regionTenantNames.add(tenantData.id);
        });
      });
      filteredTenants = filteredTenants.filter(tenant => regionTenantNames.has(tenant.id));
    }
    
    return filteredTenants;
  }, [selectedRegion, sites, tenants]);

  // Generate clusters based on different criteria
  const generateClusters = useCallback((type: 'regional' | 'performance' | 'tenant'): Cluster[] => {
    switch (type) {
      case 'regional':
        return regions.map(region => {
          const regionSites = sites.filter(site => site.regionId === region.id);
          const onlineSites = regionSites.filter(site => site.status === 'online').length;
          const avgUptime = regionSites.reduce((sum, site) => sum + site.uptime, 0) / regionSites.length;
          const totalAlerts = regionSites.reduce((sum, site) => sum + site.alerts, 0);
          const totalConsumption = regionSites.reduce((sum, site) => sum + site.monthlyConsumption, 0);
          
          // Find primary energy source
          const energySources = regionSites.reduce((acc, site) => {
            acc[site.energySource] = (acc[site.energySource] || 0) + 1;
            return acc;
          }, {} as Record<string, number>);
          const primaryEnergySource = Object.entries(energySources).reduce((a, b) => a[1] > b[1] ? a : b)[0];

          return {
            id: region.id,
            name: region.name,
            type: 'regional',
            sites: regionSites,
            totalSites: regionSites.length,
            onlineSites,
            avgUptime: Math.round(avgUptime * 10) / 10,
            totalAlerts,
            primaryEnergySource,
            totalConsumption,
            region: region.name
          };
        });

      case 'performance':
        const performanceClusters: Cluster[] = [];
        
        // High Performance (uptime >= 99%)
        const highPerfSites = sites.filter(site => site.uptime >= 99);
        if (highPerfSites.length > 0) {
          performanceClusters.push({
            id: 'high-performance',
            name: 'High Performance Sites',
            type: 'performance',
            sites: highPerfSites,
            totalSites: highPerfSites.length,
            onlineSites: highPerfSites.filter(site => site.status === 'online').length,
            avgUptime: Math.round(highPerfSites.reduce((sum, site) => sum + site.uptime, 0) / highPerfSites.length * 10) / 10,
            totalAlerts: highPerfSites.reduce((sum, site) => sum + site.alerts, 0),
            primaryEnergySource: 'grid',
            totalConsumption: highPerfSites.reduce((sum, site) => sum + site.monthlyConsumption, 0),
            performanceCategory: 'Excellent (≥99%)'
          });
        }

        // Medium Performance (95% - 99%)
        const mediumPerfSites = sites.filter(site => site.uptime >= 95 && site.uptime < 99);
        if (mediumPerfSites.length > 0) {
          performanceClusters.push({
            id: 'medium-performance',
            name: 'Medium Performance Sites',
            type: 'performance',
            sites: mediumPerfSites,
            totalSites: mediumPerfSites.length,
            onlineSites: mediumPerfSites.filter(site => site.status === 'online').length,
            avgUptime: Math.round(mediumPerfSites.reduce((sum, site) => sum + site.uptime, 0) / mediumPerfSites.length * 10) / 10,
            totalAlerts: mediumPerfSites.reduce((sum, site) => sum + site.alerts, 0),
            primaryEnergySource: 'generator',
            totalConsumption: mediumPerfSites.reduce((sum, site) => sum + site.monthlyConsumption, 0),
            performanceCategory: 'Good (95-99%)'
          });
        }

        // Low Performance (< 95%)
        const lowPerfSites = sites.filter(site => site.uptime < 95);
        if (lowPerfSites.length > 0) {
          performanceClusters.push({
            id: 'low-performance',
            name: 'Low Performance Sites',
            type: 'performance',
            sites: lowPerfSites,
            totalSites: lowPerfSites.length,
            onlineSites: lowPerfSites.filter(site => site.status === 'online').length,
            avgUptime: Math.round(lowPerfSites.reduce((sum, site) => sum + site.uptime, 0) / lowPerfSites.length * 10) / 10,
            totalAlerts: lowPerfSites.reduce((sum, site) => sum + site.alerts, 0),
            primaryEnergySource: 'generator',
            totalConsumption: lowPerfSites.reduce((sum, site) => sum + site.monthlyConsumption, 0),
            performanceCategory: 'Needs Attention (<95%)'
          });
        }

        return performanceClusters;

      case 'tenant':
        const tenantTypes = ['telecom', 'bank', 'retail', 'government'];
        return tenantTypes.map(tenantType => {
          const tenantSites = sites.filter(site => 
            site.tenants.some(tenant => {
              const tenantData = tenants.find(t => t.name === tenant || t.name.includes(tenant));
              return tenantData?.type === tenantType;
            })
          );
          
          if (tenantSites.length === 0) return null;

          const onlineSites = tenantSites.filter(site => site.status === 'online').length;
          const avgUptime = tenantSites.reduce((sum, site) => sum + site.uptime, 0) / tenantSites.length;
          const totalAlerts = tenantSites.reduce((sum, site) => sum + site.alerts, 0);
          const totalConsumption = tenantSites.reduce((sum, site) => sum + site.monthlyConsumption, 0);
          
          // Find primary energy source
          const energySources = tenantSites.reduce((acc, site) => {
            acc[site.energySource] = (acc[site.energySource] || 0) + 1;
            return acc;
          }, {} as Record<string, number>);
          const primaryEnergySource = Object.entries(energySources).reduce((a, b) => a[1] > b[1] ? a : b)[0];

          return {
            id: `tenant-${tenantType}`,
            name: `${tenantType.charAt(0).toUpperCase() + tenantType.slice(1)} Sites`,
            type: 'tenant',
            sites: tenantSites,
            totalSites: tenantSites.length,
            onlineSites,
            avgUptime: Math.round(avgUptime * 10) / 10,
            totalAlerts,
            primaryEnergySource,
            totalConsumption,
            tenantType
          };
        }).filter(Boolean) as Cluster[];

      default:
        return [];
    }
  }, [regions, sites, tenants]);

  // NEW: Zone interface
  interface Zone {
    id: string;
    name: string;
    type: 'metro' | 'urban' | 'rural' | 'industrial';
    sites: Site[];
    totalSites: number;
    onlineSites: number;
    avgUptime: number;
    totalAlerts: number;
    primaryEnergySource: string;
    totalConsumption: number;
    coordinates: { lat: number; lng: number; radius: number };
    population: number;
    networkDensity: string;
    mainTenants: string[];
    infrastructure: {
      fiberConnections: number;
      backupSites: number;
      redundancy: string;
    };
  }

  // Generate zones based on geographical and network criteria
  const generateZones = useCallback((): Zone[] => {
    return [
      {
        id: 'metro-lagos',
        name: 'Lagos Metropolitan Zone',
        type: 'metro',
        sites: sites.filter(site => site.region === 'South-West' && ['LAG-001-NT', 'LAG-002-MT', 'LAG-003-AT'].includes(site.id)),
        totalSites: 3,
        onlineSites: 2,
        avgUptime: 98.8,
        totalAlerts: 2,
        primaryEnergySource: 'grid',
        totalConsumption: 67000,
        coordinates: { lat: 6.5244, lng: 3.3792, radius: 25 },
        population: 15000000,
        networkDensity: 'Very High',
        mainTenants: ['MTN', 'GLO', 'Airtel', 'First Bank', 'UBA'],
        infrastructure: {
          fiberConnections: 8,
          backupSites: 12,
          redundancy: 'Triple Redundancy'
        }
      },
      {
        id: 'urban-abuja',
        name: 'Abuja Urban Zone',
        type: 'urban',
        sites: sites.filter(site => site.region === 'North-Central' && site.regionId === 'north-central'),
        totalSites: 4,
        onlineSites: 3,
        avgUptime: 98.1,
        totalAlerts: 8,
        primaryEnergySource: 'solar',
        totalConsumption: 96500,
        coordinates: { lat: 9.0579, lng: 7.4951, radius: 30 },
        population: 3500000,
        networkDensity: 'High',
        mainTenants: ['MTN', 'GLO', 'Airtel', 'Zenith Bank', 'Access Bank'],
        infrastructure: {
          fiberConnections: 6,
          backupSites: 8,
          redundancy: 'Dual Redundancy'
        }
      },
      {
        id: 'urban-kano',
        name: 'Kano Urban Zone',
        type: 'urban',
        sites: sites.filter(site => site.region === 'North-West'),
        totalSites: 3,
        onlineSites: 3,
        avgUptime: 98.2,
        totalAlerts: 3,
        primaryEnergySource: 'grid',
        totalConsumption: 60100,
        coordinates: { lat: 12.0022, lng: 8.5920, radius: 35 },
        population: 4000000,
        networkDensity: 'High',
        mainTenants: ['MTN', 'GLO', 'Airtel', 'Sterling Bank', 'Union Bank'],
        infrastructure: {
          fiberConnections: 4,
          backupSites: 6,
          redundancy: 'Dual Redundancy'
        }
      },
      {
        id: 'urban-portharcourt',
        name: 'Port Harcourt Industrial Zone',
        type: 'industrial',
        sites: sites.filter(site => site.region === 'South-South'),
        totalSites: 3,
        onlineSites: 2,
        avgUptime: 97.3,
        totalAlerts: 5,
        primaryEnergySource: 'generator',
        totalConsumption: 56900,
        coordinates: { lat: 4.8156, lng: 7.0498, radius: 40 },
        population: 2500000,
        networkDensity: 'Medium',
        mainTenants: ['MTN', 'GLO', 'Heritage Bank', 'Union Bank', 'First Bank'],
        infrastructure: {
          fiberConnections: 3,
          backupSites: 5,
          redundancy: 'Primary + Backup'
        }
      },
      {
        id: 'urban-enugu',
        name: 'Enugu Urban Zone',
        type: 'urban',
        sites: sites.filter(site => site.region === 'South-East'),
        totalSites: 3,
        onlineSites: 3,
        avgUptime: 98.2,
        totalAlerts: 3,
        primaryEnergySource: 'solar',
        totalConsumption: 52800,
        coordinates: { lat: 6.2649, lng: 7.3782, radius: 28 },
        population: 1800000,
        networkDensity: 'Medium',
        mainTenants: ['MTN', 'GLO', 'Airtel', 'UBA', 'Access Bank'],
        infrastructure: {
          fiberConnections: 3,
          backupSites: 4,
          redundancy: 'Dual Redundancy'
        }
      },
      {
        id: 'rural-northeast',
        name: 'North-East Rural Zone',
        type: 'rural',
        sites: sites.filter(site => site.region === 'North-East'),
        totalSites: 2,
        onlineSites: 2,
        avgUptime: 96.9,
        totalAlerts: 3,
        primaryEnergySource: 'generator',
        totalConsumption: 34400,
        coordinates: { lat: 10.5556, lng: 12.8930, radius: 80 },
        population: 800000,
        networkDensity: 'Low',
        mainTenants: ['MTN', 'GLO', 'Airtel', 'First Bank'],
        infrastructure: {
          fiberConnections: 1,
          backupSites: 2,
          redundancy: 'Single Point'
        }
      }
    ];
  }, [sites]);

  // Handle zone selection
  const handleZoneClick = useCallback((zone: Zone) => {
    setSelectedZone(zone);
    setShowZoneDetails(true);
  }, []);

  // Handle zone view mode
  const handleZoneView = useCallback(() => {
    setViewMode('zone');
    setShowZoneModal(true);
  }, []);

  // Handle cluster view mode
  const handleClusterView = useCallback(() => {
    setViewMode('cluster');
    setShowClustersModal(true);
  }, []);

  // Get zone type icon and color
  const getZoneTypeIcon = (type: string) => {
    switch (type) {
      case 'metro': return 'ri-building-2-line';
      case 'urban': return 'ri-community-line';
      case 'rural': return 'ri-landscape-line';
      case 'industrial': return 'ri-factory-line';
      default: return 'ri-map-2-line';
    }
  };

  const getZoneTypeColor = (type: string) => {
    switch (type) {
      case 'metro': return 'bg-purple-50 border-purple-200 text-purple-700';
      case 'urban': return 'bg-blue-50 border-blue-200 text-blue-700';
      case 'rural': return 'bg-green-50 border-green-200 text-green-700';
      case 'industrial': return 'bg-orange-50 border-orange-200 text-orange-700';
      default: return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  const getNetworkDensityColor = (density: string) => {
    switch (density) {
      case 'Very High': return 'text-purple-600';
      case 'High': return 'text-blue-600';
      case 'Medium': return 'text-yellow-600';
      case 'Low': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  // Update time on client side
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { 
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }));
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // KPI data based on time range and filters
  const getKPIData = useCallback((range: string): KPIData => {
    let baseData = {
      '7d': {
        totalEnergy: 2845000,
        gridUptime: 87.5,
        generatorHours: 156.8,
        batteryConsumption: 2340.5,
        solarContribution: 23.4
      },
      '30d': {
        totalEnergy: 11240000,
        gridUptime: 85.2,
        generatorHours: 624.3,
        batteryConsumption: 9250.8,
        solarContribution: 25.1
      },
      '90d': {
        totalEnergy: 34580000,
        gridUptime: 83.8,
        generatorHours: 1892.5,
        batteryConsumption: 28450.2,
        solarContribution: 27.3
      },
      'custom': {
        totalEnergy: 5680000,
        gridUptime: 86.1,
        generatorHours: 298.7,
        batteryConsumption: 4680.3,
        solarContribution: 24.8
      }
    };

    let data = baseData[range as keyof typeof baseData] || baseData['7d'];

    // Apply filters to adjust data
    if (selectedRegion !== 'all') {
      const region = regions.find(r => r.id === selectedRegion);
      if (region) {
        data.totalEnergy *= (region.sites / 16000);
        data.generatorHours *= (region.sites / 16000);
        data.batteryConsumption *= (region.sites / 16000);
      }
    }

    if (selectedSite !== 'all') {
      const site = sites.find(s => s.id === selectedSite);
      if (site) {
        data.totalEnergy *= 0.1;
        data.generatorHours *= 0.1;
        data.batteryConsumption *= 0.1;
      }
    }

    if (selectedTenant !== 'all') {
      const tenant = tenants.find(t => t.id === selectedTenant);
      if (tenant) {
        data.totalEnergy *= (tenant.sites / 16000);
        data.generatorHours *= (tenant.sites / 16000);
        data.batteryConsumption *= (tenant.sites / 16000);
      }
    }

    return data;
  }, [selectedRegion, selectedSite, selectedTenant, regions, sites, tenants]);

  const currentKPIs = getKPIData(timeRange);

  const handleTimeRangeChange = useCallback((value: string) => {
    setTimeRange(value);
    if (value === 'custom') {
      setShowDatePicker(true);
    } else {
      setShowDatePicker(false);
    }
  }, []);

  const getTimeRangeLabel = useCallback((range: string) => {
    const labels = {
      '7d': 'Last 7 Days',
      '30d': 'Last 30 Days',
      '90d': 'Last 90 Days',
      'custom': `${formatDate(customStartDate)} - ${formatDate(customEndDate)}`
    };
    return labels[range as keyof typeof labels] || 'Last 7 Days';
  }, [customStartDate, customEndDate]);

  const formatDate = useCallback((dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  }, []);

  const getChangePercentage = useCallback((range: string, metric: string) => {
    const changes = {
      '7d': { energy: '+5.2%', grid: '+2.3%', generator: '-5.1%', battery: '-3.2%', solar: '+8.7%' },
      '30d': { energy: '+3.8%', grid: '-1.2%', generator: '-8.9%', battery: '-2.1%', solar: '+12.4%' },
      '90d': { energy: '+2.1%', grid: '-3.8%', generator: '-15.2%', battery: '-4.5%', solar: '+18.9%' },
      'custom': { energy: '+4.5%', grid: '+1.8%', generator: '-10.1%', battery: '-2.8%', solar: '+14.2%' }
    };
    return changes[range as keyof typeof changes]?.[metric as keyof typeof changes['7d']] || '+0.0%';
  }, []);

  const getDaysDifference = useCallback(() => {
    const start = new Date(customStartDate);
    const end = new Date(customEndDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }, [customStartDate, customEndDate]);

  const applyCustomRange = useCallback(() => {
    setShowDatePicker(false);
  }, []);

  const getFilterSummary = useCallback(() => {
    const filters = [];
    if (selectedRegion !== 'all') {
      const region = regions.find(r => r.id === selectedRegion);
      if (region) filters.push(`Region: ${region.name}`);
    }
    if (selectedSite !== 'all') {
      const site = sites.find(s => s.id === selectedSite);
      if (site) filters.push(`Site: ${site.name}`);
    }
    if (selectedTenant !== 'all') {
      const tenant = tenants.find(t => t.id === selectedTenant);
      if (tenant) filters.push(`Tenant: ${tenant.name}`);
    }
    return filters.join(' • ');
  }, [selectedRegion, selectedSite, selectedTenant, regions, sites, tenants]);

  const getTenantTypeColor = (type: string) => {
    switch (type) {
      case 'telecom': return 'bg-blue-100 text-blue-800';
      case 'bank': return 'bg-green-100 text-green-800';
      case 'retail': return 'bg-purple-100 text-purple-800';
      case 'government': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Handle view all alerts function
  const handleViewAllAlerts = useCallback(() => {
    if (onViewChange) onViewChange('alarms');
  }, [onViewChange]);

  // Handle view historical data function
  const handleViewHistoricalData = useCallback(() => {
    if (onViewChange) onViewChange('reports');
  }, [onViewChange]);

  // Handle export usage report function
  const handleExportUsageReport = useCallback(() => {
    setShowExportModal(true);
  }, []);

  // Handle view clusters function
  const handleViewClusters = useCallback(() => {
    setShowClustersModal(true);
  }, []);

  // Handle cluster selection
  const handleClusterClick = useCallback((cluster: Cluster) => {
    setSelectedCluster(cluster);
    setShowClusterDetails(true);
  }, []);

  const handleExport = useCallback(async () => {
    setIsExporting(true);
    
    // Simulate export process
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Generate export data based on current filters and selections
    const exportData = {
      title: 'Energy Usage Report',
      dateRange: exportDateRange === 'current' ? getTimeRangeLabel(timeRange) : `${customStartDate} - ${customEndDate}`,
      filters: getFilterSummary(),
      timestamp: new Date().toLocaleString(),
      kpis: currentKPIs,
      format: exportFormat,
      sections: exportSections
    };

    // Create download based on format
    if (exportFormat === 'pdf') {
      // Simulate PDF download
      const blob = new Blob(['PDF Export Data: ' + JSON.stringify(exportData, null, 2)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `energy-usage-report-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else if (exportFormat === 'excel') {
      // Simulate Excel download
      const csvContent = [
        ['Energy Usage Report'],
        ['Date Range', exportData.dateRange],
        ['Filters', exportData.filters || 'None'],
        ['Generated', exportData.timestamp],
        '',
        ['KPI', 'Value'],
        ['Total Energy', `${(currentKPIs.totalEnergy / 1000000).toFixed(2)}M kWh`],
        ['Grid Uptime', `${currentKPIs.gridUptime.toFixed(2)}%`],
        ['Generator Hours', `${currentKPIs.generatorHours.toFixed(2)} hrs`],
        ['Battery Consumption', `${currentKPIs.batteryConsumption.toFixed(2)} L`],
        ['Solar Contribution', `${currentKPIs.solarContribution.toFixed(2)}%`]
      ].map(row => row.join(',')).join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `energy-usage-report-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else {
      // JSON format
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `energy-usage-report-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    setIsExporting(false);
    setShowExportModal(false);
  }, [exportFormat, exportDateRange, exportSections, currentKPIs, timeRange, customStartDate, customEndDate, getFilterSummary, getTimeRangeLabel]);

  // Get cluster type icon and color
  const getClusterTypeIcon = (type: string) => {
    switch (type) {
      case 'regional': return 'ri-map-2-line';
      case 'performance': return 'ri-bar-chart-2-line';
      case 'tenant': return 'ri-user-line';
      default: return 'ri-folder-line';
    }
  };

  const getClusterTypeColor = (type: string) => {
    switch (type) {
      case 'regional': return 'bg-blue-50 border-blue-200 text-blue-700';
      case 'performance': return 'bg-green-50 border-green-200 text-green-700';
      case 'tenant': return 'bg-purple-50 border-purple-200 text-purple-700';
      default: return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  const getPerformanceColor = (avgUptime: number) => {
    if (avgUptime >= 99) return 'text-green-600';
    if (avgUptime >= 95) return 'text-yellow-600';
    return 'text-red-600';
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-600 bg-green-50 border-green-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'offline': return 'text-gray-600 bg-gray-50 border-gray-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  // Sample alerts data
  const alerts = [
    {
      id: 'ALM001',
      severity: 'critical' as const,
      message: 'Generator fuel level critically low - 5% remaining',
      site: 'LGS-001-ABC',
      region: 'Lagos',
      timestamp: '2 mins ago',
      category: 'Power'
    },
    {
      id: 'ALM002',
      severity: 'critical' as const,
      message: 'Grid power outage detected - switching to backup',
      site: 'KN-005-DEF',
      region: 'Kano',
      timestamp: '5 mins ago',
      category: 'Grid'
    },
    {
      id: 'ALM003',
      severity: 'critical' as const,
      message: 'Cellular modem connectivity lost - site offline',
      site: 'KD-004-MNO',
      region: 'Kaduna',
      timestamp: '8 mins ago',
      category: 'Communication'
    },
    {
      id: 'ALM004',
      severity: 'warning' as const,
      message: 'Battery SOC below threshold - 20% remaining',
      site: 'ABJ-003-XYZ',
      region: 'Abuja',
      timestamp: '12 mins ago',
      category: 'Battery'
    },
    {
      id: 'ALM005',
      severity: 'warning' as const,
      message: 'HVAC temperature above normal - 38°C recorded',
      site: 'PH-007-GHI',
      region: 'Port Harcourt',
      timestamp: '15 mins ago',
      category: 'Temperature'
    },
    {
      id: 'ALM006',
      severity: 'warning' as const,
      message: 'Generator runtime exceeded recommended limit - 18 hours',
      site: 'LGS-008-PQR',
      region: 'Lagos',
      timestamp: '22 mins ago',
      category: 'Generator'
    },
    {
      id: 'ALM007',
      severity: 'info' as const,
      message: 'Solar panel cleaning maintenance due',
      site: 'IBD-002-JKL',
      region: 'Ibadan',
      timestamp: '35 mins ago',
      category: 'Solar'
    },
    {
      id: 'ALM008',
      severity: 'info' as const,
      message: 'Scheduled maintenance window approaching',
      site: 'ABJ-006-STU',
      region: 'Abuja',
      timestamp: '1 hour ago',
      category: 'Maintenance'
    }
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600';
      case 'warning': return 'text-yellow-600';
      case 'info': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return 'ri-error-warning-fill';
      case 'warning': return 'ri-alert-fill';
      case 'info': return 'ri-information-fill';
      default: return 'ri-question-fill';
    }
  };

  const getSeverityBg = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-50 border-red-200';
      case 'warning': return 'bg-yellow-50 border-yellow-200';
      case 'info': return 'bg-blue-50 border-blue-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  const filteredAlerts = selectedSeverity === 'all' 
    ? alerts 
    : alerts.filter(alert => alert.severity === selectedSeverity);

  const alertCounts = {
    critical: alerts.filter(a => a.severity === 'critical').length,
    warning: alerts.filter(a => a.severity === 'warning').length,
    info: alerts.filter(a => a.severity === 'info').length,
    total: alerts.length
  };

  // NEW: Handle Generate Report function
  const handleGenerateReport = useCallback(() => {
    setShowGenerateModal(true);
  }, []);

  // NEW: Execute Report Generation
  const handleExecuteGeneration = useCallback(async () => {
    setIsGenerating(true);
    
    try {
      // Simulate report generation process
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Create generated report data
      const newReport = {
        id: `RPT-${Date.now()}`,
        type: reportType,
        title: getReportTitle(reportType),
        generatedAt: new Date().toLocaleString(),
        status: 'completed',
        dataRange: reportSchedule === 'immediate' ? getTimeRangeLabel(timeRange) : 'Scheduled',
        filters: getFilterSummary() || 'No filters applied',
        recipients: reportRecipients.filter(email => email.trim() !== ''),
        customizations: reportCustomizations,
        metrics: {
          totalSites: getFilteredSites().length,
          avgUptime: getFilteredSites().reduce((sum, site) => sum + site.uptime, 0) / getFilteredSites().length,
          totalAlerts: getFilteredSites().reduce((sum, site) => sum + site.alerts, 0),
          energyUsage: currentKPIs.totalEnergy
        },
        insights: generateReportInsights(reportType),
        downloadUrl: '#', // In real implementation, this would be a file URL
        size: `${(Math.random() * 5 + 1).toFixed(1)}MB`
      };
      
      setGeneratedReports(prev => [newReport, ...prev]);
      setShowGenerateModal(false);
      
      // Reset form
      setReportType('performance');
      setReportSchedule('immediate');
      setReportRecipients(['']);
      setReportCustomizations({
        includeTrends: true,
        includeComparisons: true,
        includeRecommendations: true,
        includeExecutiveSummary: true,
        detailLevel: 'standard'
      });
      
    } catch (error) {
      console.error('Report generation failed:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [reportType, reportSchedule, reportRecipients, reportCustomizations, timeRange, getFilterSummary, getFilteredSites, currentKPIs]);

  // NEW: Get Report Title
  const getReportTitle = useCallback((type: string) => {
    const titles = {
      performance: 'Site Performance Analysis Report',
      energy: 'Energy Consumption & Efficiency Report',
      financial: 'Financial Performance & Cost Analysis',
      operational: 'Operational Excellence Report',
      compliance: 'Compliance & Safety Report',
      predictive: 'Predictive Analytics & Maintenance Report'
    };
    return titles[type as keyof typeof titles] || 'Custom Analysis Report';
  }, []);

  // NEW: Generate Report Insights
  const generateReportInsights = useCallback((type: string) => {
    const insightTemplates = {
      performance: [
        'Overall network uptime improved by 2.3% compared to previous period',
        'Top performing sites concentrated in Lagos and Abuja regions',
        'Generator dependency reduced through improved grid stability'
      ],
      energy: [
        'Solar contribution increased by 15.2% with new installations',
        'Peak energy consumption occurs between 10 AM - 2 PM',
        'Fuel consumption optimization saved ₦2.4M this quarter'
      ],
      financial: [
        'OPEX reduced by 8.7% through efficient energy management',
        'ROI on solar installations showing positive trajectory',
        'Maintenance costs optimized through predictive scheduling'
      ],
      operational: [
        'Mean time to repair (MTTR) decreased by 12 minutes',
        'Preventive maintenance program effectiveness at 94%',
        'Remote monitoring coverage expanded to 98.5% of sites'
      ],
      compliance: [
        'All sites maintain required safety certifications',
        'Environmental compliance at 100% with zero violations',
        'Regular audit schedule maintained across all regions'
      ],
      predictive: [
        'Equipment failure predictions with 89% accuracy',
        'Recommended maintenance windows optimized for minimal downtime',
        'Capacity planning suggests 15% network expansion needed'
      ]
    };
    return insightTemplates[type as keyof typeof insightTemplates] || [
      'Comprehensive analysis completed successfully',
      'Data quality verified across all parameters',
      'Recommendations generated based on current trends'
    ];
  }, []);

  // NEW: Add Recipient Email
  const handleAddRecipient = useCallback(() => {
    setReportRecipients(prev => [...prev, '']);
  }, []);

  // NEW: Remove Recipient Email
  const handleRemoveRecipient = useCallback((index: number) => {
    setReportRecipients(prev => prev.filter((_, i) => i !== index));
  }, []);

  // NEW: Update Recipient Email
  const handleUpdateRecipient = useCallback((index: number, email: string) => {
    setReportRecipients(prev => prev.map((item, i) => i === index ? email : item));
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Energy Monitor</h1>
          <p className="text-gray-600">Real-time overview of all telecom tower sites</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span suppressHydrationWarning={true}>Last updated: {currentTime || '10:06:46'}</span>
          </div>
          
          {/* Time Range Buttons */}
          <div className="flex items-center bg-white border border-gray-200 rounded-lg">
            <button
              onClick={() => handleTimeRangeChange('24h')}
              className={`px-4 py-2 text-sm font-medium rounded-l-lg transition-colors whitespace-nowrap ${
                timeRange === '24h' ? 'bg-gray-100 text-gray-900' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              24 Hours
            </button>
            <button
              onClick={() => handleTimeRangeChange('7d')}
              className={`px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                timeRange === '7d' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              7 Days
            </button>
            <button
              onClick={() => handleTimeRangeChange('30d')}
              className={`px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                timeRange === '30d' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              30 Days
            </button>
            <button
              onClick={() => handleTimeRangeChange('90d')}
              className={`px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                timeRange === '90d' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              90 Days
            </button>
            <button
              onClick={() => handleTimeRangeChange('custom')}
              className={`px-4 py-2 text-sm font-medium rounded-r-lg transition-colors whitespace-nowrap ${
                timeRange === 'custom' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Custom Range
            </button>
          </div>

          {/* Zone/Cluster View Toggle */}
          <div className="flex bg-gray-100 p-1 rounded-lg">
            <button
              onClick={handleZoneView}
              className={`px-3 py-1 text-sm font-medium rounded transition-colors whitespace-nowrap ${
                viewMode === 'zone' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Zone View
            </button>
            <button
              onClick={handleClusterView}
              className={`px-3 py-1 text-sm font-medium rounded transition-colors whitespace-nowrap ${
                viewMode === 'cluster' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Cluster View
            </button>
          </div>

          <button className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors whitespace-nowrap flex items-center space-x-2">
            <i className="ri-refresh-line"></i>
            <span>Refresh Data</span>
          </button>
        </div>
      </div>

      {/* Unified Advanced Filters Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div 
          className="p-4 cursor-pointer flex items-center justify-between hover:bg-gray-50 transition-colors"
          onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
        >
          <div className="flex items-center space-x-2">
            <i className="ri-filter-3-line text-gray-600"></i>
            <h3 className="text-lg font-semibold text-gray-900">Advanced Filter</h3>
            {getFilterSummary() && (
              <span className="text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                {getFilterSummary().split(' • ').length} active
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {getFilterSummary() && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedRegion('all');
                  setSelectedSite('all');
                  setSelectedTenant('all');
                }}
                className="text-sm text-blue-600 hover:text-blue-700 transition-colors whitespace-nowrap"
              >
                Clear All Filters
              </button>
            )}
            <i className={`ri-arrow-${showAdvancedFilters ? 'up' : 'down'}-s-line text-gray-400 transition-transform`}></i>
          </div>
        </div>
        
        {showAdvancedFilters && (
          <div className="px-6 pb-6 border-t border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
              {/* Region Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <i className="ri-map-2-line mr-1"></i>
                  Region
                </label>
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                >
                  <option value="all">All Regions ({regions.reduce((sum, r) => sum + r.sites, 0).toLocaleString()} sites)</option>
                  {regions.map((region) => (
                    <option key={region.id} value={region.id}>
                      {region.name} ({region.sites.toLocaleString()} sites)
                    </option>
                  ))}
                </select>
                {selectedRegion !== 'all' && (
                  <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
                    <i className="ri-information-line mr-1"></i>
                    Showing data for {regions.find(r => r.id === selectedRegion)?.name} - {regions.find(r => r.id === selectedRegion)?.sites.toLocaleString()} sites
                  </div>
                )}
              </div>

              {/* Site Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <i className="ri-building-line mr-1"></i>
                  Site
                </label>
                <select
                  value={selectedSite}
                  onChange={(e) => setSelectedSite(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                >
                  <option value="all">All Sites ({getFilteredSites().length} sites)</option>
                  {getFilteredSites().map((site) => (
                    <option key={site.id} value={site.id}>
                      {site.name} ({site.uptime}% uptime)
                    </option>
                  ))}
                </select>
                {selectedSite !== 'all' && (
                  <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded text-xs text-green-700">
                    <div className="flex items-center justify-between">
                      <span>
                        <i className="ri-signal-tower-line mr-1"></i>
                        {sites.find(s => s.id === selectedSite)?.name}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs ${
                        sites.find(s => s.id === selectedSite)?.status === 'online' ? 'bg-green-100 text-green-800' :
                        sites.find(s => s.id === selectedSite)?.status === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {sites.find(s => s.id === selectedSite)?.status}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Tenant Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <i className="ri-user-line mr-1"></i>
                  Tenant/Customer
                </label>
                <select
                  value={selectedTenant}
                  onChange={(e) => setSelectedTenant(e.target.value)}
                  className="w-100 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                >
                  <option value="all">All Tenants ({getFilteredTenants().length} customers)</option>
                  {getFilteredTenants().map((tenant) => (
                    <option key={tenant.id} value={tenant.id}>
                      {tenant.name} ({tenant.sites.toLocaleString()} sites)
                    </option>
                  ))}
                </select>
                {selectedTenant !== 'all' && (
                  <div className="mt-2 p-2 bg-purple-50 border border-purple-200 rounded text-xs text-purple-700">
                    <div className="flex items-center justify-between">
                      <span>
                        <i className="ri-building-2-line mr-1"></i>
                        {tenants.find(t => t.id === selectedTenant)?.name}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs ${getTenantTypeColor(tenants.find(t => t.id === selectedTenant)?.type || '')}`}>
                        {tenants.find(t => t.id === selectedTenant)?.type}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Tenant Type Quick Filters */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">Quick Filter by Customer Type</label>
              <div className="flex flex-wrap gap-2">
                {['telecom', 'bank', 'retail', 'government'].map((type) => {
                  const typeCount = tenants.filter(t => t.type === type).length;
                  const totalSites = tenants.filter(t => t.type === type).reduce((sum, t) => sum + t.sites, 0);
                  return (
                    <button
                      key={type}
                      onClick={() => {
                        const firstTenantOfType = tenants.find(t => t.type === type);
                        if (firstTenantOfType) setSelectedTenant(firstTenantOfType.id);
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${getTenantTypeColor(type)} hover:opacity-80 cursor-pointer`}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)} ({typeCount} customers, {totalSites.toLocaleString()} sites)
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter Summary Bar */}
            {getFilterSummary() && (
              <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm text-gray-700">
                    <i className="ri-filter-2-line"></i>
                    <span className="font-medium">Active Filters:</span>
                    <span>{getFilterSummary()}</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Showing filtered data for {getTimeRangeLabel(timeRange)}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Custom Date Range Picker */}
      {showDatePicker && (
        <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4 w-80 ml-auto">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-gray-900">Select Date Range</h4>
            <button
              onClick={() => setShowDatePicker(false)}
              className="text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <i className="ri-close-line"></i>
            </button>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-gray-500">
                {getDaysDifference()} days selected
              </span>
              <button
                onClick={applyCustomRange}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                Apply Range
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Current Time Range Display */}
      <div className="flex items-center justify-between text-sm text-gray-600">
        <div className="flex items-center space-x-2">
          <i className="ri-time-line"></i>
          <span>Showing data for: <span className="font-medium text-gray-900">{getTimeRangeLabel(timeRange)}</span></span>
          {timeRange === 'custom' && (
            <span className="text-gray-500">• {getDaysDifference()} days total</span>
          )}
        </div>
        {getFilterSummary() && (
          <div className="flex items-center space-x-2">
            <i className="ri-filter-line"></i>
            <span>Filters: <span className="font-medium text-gray-900">{getFilterSummary()}</span></span>
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <KPICard
          title="Total Energy"
          value={`${(currentKPIs.totalEnergy / 1000000).toFixed(2)}M kWh`}
          change={getChangePercentage(timeRange, 'energy')}
          trend={getChangePercentage(timeRange, 'energy').startsWith('+') ? 'up' : 'down'}
          icon="ri-flashlight-line"
          color="blue"
        />
        <KPICard
          title="Grid Uptime"
          value={`${currentKPIs.gridUptime.toFixed(2)}%`}
          change={getChangePercentage(timeRange, 'grid')}
          trend={getChangePercentage(timeRange, 'grid').startsWith('+') ? 'up' : 'down'}
          icon="ri-plug-line"
          color="green"
        />
        <KPICard
          title="Generator Hours"
          value={`${currentKPIs.generatorHours.toFixed(2)} hrs`}
          change={getChangePercentage(timeRange, 'generator')}
          trend="up"
          icon="ri-settings-3-line"
          color="orange"
        />
        <KPICard
          title="Buffer Consumption" 
          value={`${currentKPIs.batteryConsumption.toFixed(2)} L`}
          change={getChangePercentage(timeRange, 'battery')}
          trend="up"
          icon="ri-battery-line"
          color="purple"
        />
        <KPICard
          title="Solar Contribution"
          value={`${currentKPIs.solarContribution.toFixed(2)}%`}
          change={getChangePercentage(timeRange, 'solar')}
          trend="up"
          icon="ri-sun-line"
          color="yellow"
        />
      </div>

      {/* Energy Mix Distribution Chart */}
      <EnergyMixChart timeRange={timeRange} />

      {/* Power Flow Diagram */}
      <PowerFlowDiagram />

      {/* System Uptime Chart */}
      <UptimeChart timeRange={timeRange} />

      {/* Performance Summary and Active Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Filter-Aware Performance Summary */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Performance Summary - {getTimeRangeLabel(timeRange)}
          </h3>
          {getFilterSummary() && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="text-sm text-blue-800">
                <i className="ri-filter-line mr-1"></i>
                Filtered view: {getFilterSummary()}
              </div>
            </div>
          )}
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Total Energy Generated</span>
              <span className="font-semibold text-blue-600">{(currentKPIs.totalEnergy / 1000000).toFixed(2)}M kWh</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Grid Uptime Performance</span>
              <span className="font-semibold text-green-600">{currentKPIs.gridUptime.toFixed(2)}%</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Generator Runtime</span>
              <span className="font-semibold text-orange-600">{currentKPIs.generatorHours.toFixed(2)} hrs</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-gray-600">Solar Contribution</span>
              <span className="font-semibold text-yellow-600">{currentKPIs.solarContribution.toFixed(2)}%</span>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-blue-50">
            <div className="flex items-center space-x-2 mb-2">
              <i className="ri-information-line text-blue-600"></i>
              <span className="text-sm font-medium text-blue-900">Period Insights</span>
            </div>
            <p className="text-sm text-blue-800">
              {timeRange === '7d' && 'Strong performance this week with improved grid stability reducing generator dependency.'}
              {timeRange === '30d' && 'Monthly trends show consistent uptime with seasonal variations in energy mix.'}
              {timeRange === '90d' && 'Quarterly analysis reveals successful optimization in fuel consumption and solar adoption.'}
              {timeRange === 'custom' && 'Custom period analysis shows targeted improvements in operational efficiency.'}
            </p>
          </div>

          {/* Export Usage Report Button */}
          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <button
                onClick={handleExportUsageReport}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap flex items-center space-x-2"
              >
                <i className="ri-download-line"></i>
                <span>Export Usage Report</span>
              </button>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleViewClusters}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors whitespace-nowrap"
                >
                  View Clusters
                </button>
                <button
                  onClick={handleViewHistoricalData}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg text-sm hover:bg-gray-700 transition-colors whitespace-nowrap"
                >
                  Historical Data
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Active Alerts - Without Regional Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Active Alerts</h3>
            <button 
              onClick={handleViewAllAlerts}
              className="text-blue-600 hover:text-blue-700 font-medium text-sm whitespace-nowrap"
            >
              View All Alerts
            </button>
          </div>

          {/* Alert Summary */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center p-3 bg-red-50 rounded-lg border border-red-200">
              <div className="text-2xl font-bold text-red-600">{alertCounts.critical}</div>
              <div className="text-xs text-red-700">Critical</div>
            </div>
            <div className="text-center p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="text-2xl font-bold text-yellow-600">{alertCounts.warning}</div>
              <div className="text-xs text-yellow-700">Warning</div>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-2xl font-bold text-blue-600">{alertCounts.info}</div>
              <div className="text-xs text-blue-700">Info</div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex space-x-1 mb-4">
            {['all', 'critical', 'warning', 'info'].map((severity) => (
              <button
                key={severity}
                onClick={() => setSelectedSeverity(severity)}
                className={`px-3 py-1 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${
                  selectedSeverity === severity
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {severity.charAt(0).toUpperCase() + severity.slice(1)}
                {severity !== 'all' && ` (${alertCounts[severity as keyof typeof alertCounts]})`}
              </button>
            ))}
          </div>

          {/* Recent Alerts List */}
          <div className="space-y-3">
            {filteredAlerts.slice(0, 5).map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-lg border transition-colors hover:shadow-sm ${getSeverityBg(alert.severity)}`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`${getSeverityColor(alert.severity)} mt-0.5`}>
                    <i className={`${getSeverityIcon(alert.severity)} w-4 h-4 flex items-center justify-center`}></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-gray-900">{alert.site}</span>
                      <span className="text-xs text-gray-500">{alert.timestamp}</span>
                    </div>
                    <p className="text-sm text-gray-800 leading-tight mb-1">{alert.message}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-600">{alert.region}</span>
                      <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                        {alert.category}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {filteredAlerts.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <i className="ri-check-line text-2xl mb-2"></i>
                <p className="text-sm">No {selectedSeverity} alerts</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Zone Modal */}
      {showZoneModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Network Zone Analysis</h3>
                  <p className="text-sm text-gray-600">Geographical and operational zone breakdown</p>
                </div>
                <button
                  onClick={() => setShowZoneModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Zone Overview */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Zone Overview</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {generateZones().map(zone => (
                    <div
                      key={zone.id}
                      onClick={() => handleZoneClick(zone)}
                      className={`p-6 border-2 rounded-xl cursor-pointer hover:shadow-lg transition-all ${getZoneTypeColor(zone.type)}`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h5 className="font-semibold text-gray-900">{zone.name}</h5>
                        <i className={`${getZoneTypeIcon(zone.type)} text-xl text-gray-600`}></i>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Zone Type</span>
                          <span className="font-semibold text-gray-900 capitalize">{zone.type}</span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Total Sites</span>
                          <span className="font-semibold text-gray-900">{zone.totalSites}</span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Online Sites</span>
                          <span className="font-semibold text-green-600">{zone.onlineSites}</span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Avg Uptime</span>
                          <span className={`font-semibold ${getPerformanceColor(zone.avgUptime)}`}>
                            {zone.avgUptime}%
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Population</span>
                          <span className="font-semibold text-gray-900">
                            {(zone.population / 1000000).toFixed(1)}M
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Network Density</span>
                          <span className={`font-semibold ${getNetworkDensityColor(zone.networkDensity)}`}>
                            {zone.networkDensity}
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Primary Energy</span>
                          <div className="flex items-center space-x-1">
                            <i className={`${getEnergySourceIcon(zone.primaryEnergySource)} text-sm text-gray-600`}></i>
                            <span className="text-sm font-medium text-gray-900 capitalize">
                              {zone.primaryEnergySource}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-4 pt-3 border-t border-gray-200">
                        <div className="text-xs text-gray-600 mb-2">Main Tenants</div>
                        <div className="flex flex-wrap gap-1">
                          {zone.mainTenants.slice(0, 3).map(tenant => (
                            <span key={tenant} className="bg-white bg-opacity-50 text-xs px-2 py-0.5 rounded-full">
                              {tenant}
                            </span>
                          ))}
                          {zone.mainTenants.length > 3 && (
                            <span className="text-xs text-gray-600">+{zone.mainTenants.length - 3}</span>
                          )}
                        </div>
                      </div>
                      
                      <div className="mt-4 pt-3 border-t border-gray-200 text-xs text-gray-600 text-center">
                        Click for detailed analysis
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Zone Summary */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h5 className="font-semibold text-gray-900 mb-2">Zone Analysis Summary</h5>
                <div className="text-sm text-gray-600">
                  Network zones are organized by geographical coverage, population density, and infrastructure requirements. 
                  Each zone represents a strategic operational area with specific network characteristics and service demands.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Zone Details Modal */}
      {showZoneDetails && selectedZone && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedZone.name}</h3>
                  <p className="text-sm text-gray-600">Detailed zone analysis and coverage metrics</p>
                </div>
                <button
                  onClick={() => setShowZoneDetails(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Zone Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="text-2xl font-bold text-blue-600">{selectedZone.totalSites}</div>
                  <div className="text-sm text-blue-700">Total Sites</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div className="text-2xl font-bold text-green-600">{selectedZone.onlineSites}</div>
                  <div className="text-sm text-green-700">Online Sites</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <div className="text-2xl font-bold text-purple-600">{(selectedZone.population / 1000000).toFixed(1)}M</div>
                  <div className="text-sm text-purple-700">Population Served</div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                  <div className="text-2xl font-bold text-orange-600">{selectedZone.coordinates.radius}km</div>
                  <div className="text-sm text-orange-700">Coverage Radius</div>
                </div>
              </div>

              {/* Zone Infrastructure */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Infrastructure Details</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Fiber Connections</span>
                      <span className="font-semibold text-gray-900">{selectedZone.infrastructure.fiberConnections}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Backup Sites</span>
                      <span className="font-semibold text-gray-900">{selectedZone.infrastructure.backupSites}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Redundancy Level</span>
                      <span className="font-semibold text-gray-900">{selectedZone.infrastructure.redundancy}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Network Density</span>
                      <span className={`font-semibold ${getNetworkDensityColor(selectedZone.networkDensity)}`}>
                        {selectedZone.networkDensity}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Operational Metrics</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Zone Availability</span>
                      <span className={`font-semibold ${getPerformanceColor((selectedZone.onlineSites / selectedZone.totalSites) * 100)}`}>
                        {((selectedZone.onlineSites / selectedZone.totalSites) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Average Uptime</span>
                      <span className={`font-semibold ${getPerformanceColor(selectedZone.avgUptime)}`}>
                        {selectedZone.avgUptime}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Total Alerts</span>
                      <span className={`font-semibold ${selectedZone.totalAlerts > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                        {selectedZone.totalAlerts}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Monthly Consumption</span>
                      <span className="font-semibold text-gray-900">
                        {(selectedZone.totalConsumption / 1000).toFixed(0)}k kWh
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sites in Zone */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Sites in Zone</h4>
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Site</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Uptime</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Energy</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tenants</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Alerts</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {selectedZone.sites.map(site => (
                          <tr key={site.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <div>
                                <div className="text-sm font-medium text-gray-900">{site.name}</div>
                                <div className="text-xs text-gray-500">{site.id}</div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(site.status)}`}>
                                {site.status}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`font-medium ${getPerformanceColor(site.uptime)}`}>
                                {site.uptime}%
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center space-x-1">
                                <i className={`${getEnergySourceIcon(site.energySource)} text-sm text-gray-500`}></i>
                                <span className="text-sm text-gray-900 capitalize">{site.energySource}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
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
                            <td className="px-4 py-3">
                              {site.alerts > 0 ? (
                                <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-medium">
                                  {site.alerts}
                                </span>
                              ) : (
                                <span className="text-xs text-gray-500">None</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Zone Coverage Map Preview */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Zone Coverage</h4>
                <div className="bg-gray-100 p-6 rounded-lg">
                  <div className="h-64 bg-gray-200 rounded-lg relative overflow-hidden">
                    <iframe
                      src={`https://www.google.com/maps/embed/v1/view?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dOAV_Y_3yqjc_M&center=${selectedZone.coordinates.lat},${selectedZone.coordinates.lng}&zoom=10&maptype=roadmap`}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    ></iframe>
                  </div>
                  <div className="mt-4 text-center text-sm text-gray-600">
                    Zone Center: {selectedZone.coordinates.lat.toFixed(4)}, {selectedZone.coordinates.lng.toFixed(4)} 
                    • Coverage Radius: {selectedZone.coordinates.radius}km
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap">
                  Export Zone Report
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
                  Optimize Zone Coverage
                </button>
                <button
                  onClick={() => setShowZoneDetails(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clusters Modal */}
      {showClustersModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Site Clusters Analysis</h3>
                  <p className="text-sm text-gray-600">Group and analyze sites by different criteria</p>
                </div>
                <button
                  onClick={() => setShowClustersModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Cluster Type Selector */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Cluster Analysis Type</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { 
                      type: 'regional', 
                      title: 'Regional Clusters', 
                      description: 'Group sites by geographical regions',
                      icon: 'ri-map-2-line'
                    },
                    { 
                      type: 'performance', 
                      title: 'Performance Clusters', 
                      description: 'Group sites by uptime and performance metrics',
                      icon: 'ri-bar-chart-2-line'
                    },
                    { 
                      type: 'tenant', 
                      title: 'Tenant Type Clusters', 
                      description: 'Group sites by customer/tenant categories',
                      icon: 'ri-user-line'
                    }
                  ].map(clusterOption => (
                    <button
                      key={clusterOption.type}
                      onClick={() => setSelectedClusterType(clusterOption.type as 'regional' | 'performance' | 'tenant')}
                      className={`p-4 border-2 rounded-lg text-left transition-all ${
                        selectedClusterType === clusterOption.type
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center space-x-3 mb-2">
                        <i className={`${clusterOption.icon} text-2xl ${
                          selectedClusterType === clusterOption.type ? 'text-blue-600' : 'text-gray-400'
                        }`}></i>
                        <div className={`font-medium ${
                          selectedClusterType === clusterOption.type ? 'text-blue-900' : 'text-gray-900'
                        }`}>
                          {clusterOption.title}
                        </div>
                      </div>
                      <div className={`text-sm ${
                        selectedClusterType === clusterOption.type ? 'text-blue-700' : 'text-gray-600'
                      }`}>
                        {clusterOption.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Clusters Grid */}
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">
                  {selectedClusterType === 'regional' && 'Regional Clusters'}
                  {selectedClusterType === 'performance' && 'Performance-Based Clusters'}
                  {selectedClusterType === 'tenant' && 'Customer Type Clusters'}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {generateClusters(selectedClusterType).map(cluster => (
                    <div
                      key={cluster.id}
                      onClick={() => handleClusterClick(cluster)}
                      className={`p-6 border-2 rounded-xl cursor-pointer hover:shadow-lg transition-all ${getClusterTypeColor(cluster.type)}`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h5 className="font-semibold text-gray-900">{cluster.name}</h5>
                        <i className={`${getClusterTypeIcon(cluster.type)} text-xl text-gray-600`}></i>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Total Sites</span>
                          <span className="font-semibold text-gray-900">{cluster.totalSites}</span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Online Sites</span>
                          <span className="font-semibold text-green-600">{cluster.onlineSites}</span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Avg Uptime</span>
                          <span className={`font-semibold ${getPerformanceColor(cluster.avgUptime)}`}>
                            {cluster.avgUptime}%
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Total Alerts</span>
                          <span className={`font-semibold ${cluster.totalAlerts > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                            {cluster.totalAlerts}
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Primary Energy</span>
                          <div className="flex items-center space-x-1">
                            <i className={`${getEnergySourceIcon(cluster.primaryEnergySource)} text-sm text-gray-600`}></i>
                            <span className="text-sm font-medium text-gray-900 capitalize">
                              {cluster.primaryEnergySource}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Monthly Usage</span>
                          <span className="font-semibold text-gray-900">
                            {(cluster.totalConsumption / 1000).toFixed(1)}k kWh
                          </span>
                        </div>
                      </div>
                      
                      {/* Additional cluster-specific info */}
                      {cluster.type === 'performance' && cluster.performanceCategory && (
                        <div className="mt-4 p-2 bg-white bg-opacity-50 rounded-lg">
                          <div className="text-xs text-gray-600">Performance Category</div>
                          <div className="text-sm font-medium text-gray-900">{cluster.performanceCategory}</div>
                        </div>
                      )}
                      
                      {cluster.type === 'tenant' && cluster.tenantType && (
                        <div className="mt-4 p-2 bg-white bg-opacity-50 rounded-lg">
                          <div className="text-xs text-gray-600">Customer Type</div>
                          <div className="text-sm font-medium text-gray-900 capitalize">{cluster.tenantType}</div>
                        </div>
                      )}
                      
                      <div className="mt-4 pt-3 border-t border-gray-200 text-xs text-gray-600 text-center">
                        Click for detailed analysis
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cluster Summary */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h5 className="font-semibold text-gray-900 mb-2">Cluster Analysis Summary</h5>
                <div className="text-sm text-gray-600">
                  {selectedClusterType === 'regional' && `Analyzing ${generateClusters('regional').length} regional clusters across Nigeria with varying performance metrics and energy usage patterns.`}
                  {selectedClusterType === 'performance' && `Sites grouped by uptime performance levels, helping identify high-performing clusters and areas needing attention.`}
                  {selectedClusterType === 'tenant' && `Customer-focused clustering reveals usage patterns and service requirements across different business sectors.`}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cluster Details Modal */}
      {showClusterDetails && selectedCluster && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedCluster.name}</h3>
                  <p className="text-sm text-gray-600">Detailed cluster analysis and site breakdown</p>
                </div>
                <button
                  onClick={() => setShowClusterDetails(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Cluster Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="text-2xl font-bold text-blue-600">{selectedCluster.totalSites}</div>
                  <div className="text-sm text-blue-700">Total Sites</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div className="text-2xl font-bold text-green-600">{selectedCluster.onlineSites}</div>
                  <div className="text-sm text-green-700">Online Sites</div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                  <div className="text-2xl font-bold text-yellow-600">{selectedCluster.avgUptime}%</div>
                  <div className="text-sm text-yellow-700">Average Uptime</div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                  <div className="text-2xl font-bold text-red-600">{selectedCluster.totalAlerts}</div>
                  <div className="text-sm text-red-700">Total Alerts</div>
                </div>
              </div>

              {/* Sites Table */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Sites in Cluster</h4>
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Site</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Uptime</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Energy</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usage</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Alerts</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {selectedCluster.sites.map(site => (
                          <tr key={site.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <div>
                                <div className="text-sm font-medium text-gray-900">{site.name}</div>
                                <div className="text-xs text-gray-500">{site.region}</div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(site.status)}`}>
                                {site.status}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`font-medium ${getPerformanceColor(site.uptime)}`}>
                                {site.uptime}%
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center space-x-1">
                                <i className={`${getEnergySourceIcon(site.energySource)} text-sm text-gray-500`}></i>
                                <span className="text-sm text-gray-900 capitalize">{site.energySource}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-sm text-gray-900">
                                {(site.monthlyConsumption / 1000).toFixed(1)}k kWh
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              {site.alerts > 0 ? (
                                <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-medium">
                                  {site.alerts}
                                </span>
                              ) : (
                                <span className="text-xs text-gray-500">None</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Cluster Insights */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Energy Distribution */}
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h5 className="font-semibold text-gray-900 mb-4">Energy Source Distribution</h5>
                  <div className="space-y-3">
                    {(() => {
                      const energySources = selectedCluster.sites.reduce((acc, site) => {
                        acc[site.energySource] = (acc[site.energySource] || 0) + 1;
                        return acc;
                      }, {} as Record<string, number>);
                      
                      return Object.entries(energySources).map(([source, count]) => (
                        <div key={source} className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <i className={`${getEnergySourceIcon(source)} text-gray-600`}></i>
                            <span className="capitalize text-gray-700">{source}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-medium text-gray-900">{count} sites</span>
                            <div className="text-xs text-gray-500">
                              {((count / selectedCluster.totalSites) * 100).toFixed(1)}%
                            </div>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>

                {/* Performance Metrics */}
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h5 className="font-semibold text-gray-900 mb-4">Performance Metrics</h5>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Availability Rate</span>
                      <span className={`font-semibold ${getPerformanceColor((selectedCluster.onlineSites / selectedCluster.totalSites) * 100)}`}>
                        {((selectedCluster.onlineSites / selectedCluster.totalSites) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Alert Density</span>
                      <span className="font-semibold text-gray-900">
                        {(selectedCluster.totalAlerts / selectedCluster.totalSites).toFixed(1)} per site
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Avg Monthly Usage</span>
                      <span className="font-semibold text-gray-900">
                        {(selectedCluster.totalConsumption / selectedCluster.totalSites / 1000).toFixed(1)}k kWh
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap">
                  Export Cluster Report
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
                  Optimize Cluster
                </button>
                <button
                  onClick={() => setShowClusterDetails(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Export Usage Report</h3>
                  <p className="text-sm text-gray-600">Configure export settings and download your energy usage report</p>
                </div>
                <button
                  onClick={() => setShowExportModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Current Filters Display */}
              {getFilterSummary() && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <i className="ri-filter-line text-blue-600"></i>
                    <span className="text-sm font-medium text-blue-900">Current Filters Applied</span>
                  </div>
                  <p className="text-sm text-blue-800">{getFilterSummary()}</p>
                </div>
              )}

              <div className="space-y-6">
                {/* Export Format */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Export Format</label>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { value: 'pdf', label: 'PDF Report', icon: 'ri-file-pdf-line', desc: 'Formatted document' },
                      { value: 'excel', label: 'Excel/CSV', icon: 'ri-file-excel-line', desc: 'Spreadsheet data' },
                      { value: 'json', label: 'JSON Data', icon: 'ri-file-code-line', desc: 'Raw data format' }
                    ].map(format => (
                      <button
                        key={format.value}
                        onClick={() => setExportFormat(format.value)}
                        className={`p-4 border-2 rounded-lg text-left transition-colors ${
                          exportFormat === format.value
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <i className={`${format.icon} text-2xl ${exportFormat === format.value ? 'text-blue-600' : 'text-gray-400'} mb-2`}></i>
                        <div className={`font-medium ${exportFormat === format.value ? 'text-blue-900' : 'text-gray-900'}`}>
                          {format.label}
                        </div>
                        <div className={`text-xs ${exportFormat === format.value ? 'text-blue-700' : 'text-gray-600'}`}>
                          {format.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Date Range</label>
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3">
                      <input
                        type="radio"
                        value="current"
                        checked={exportDateRange === 'current'}
                        onChange={(e) => setExportDateRange(e.target.value)}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <div>
                        <div className="font-medium text-gray-900">Current Selection</div>
                        <div className="text-sm text-gray-600">{getTimeRangeLabel(timeRange)}</div>
                      </div>
                    </label>
                    <label className="flex items-center space-x-3">
                      <input
                        type="radio"
                        value="custom"
                        checked={exportDateRange === 'custom'}
                        onChange={(e) => setExportDateRange(e.target.value)}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <div>
                        <div className="font-medium text-gray-900">Custom Range</div>
                        <div className="text-sm text-gray-600">Select specific dates for export</div>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Report Sections */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Include Sections</label>
                  <div className="space-y-3">
                    {[
                      { key: 'summary', label: 'Executive Summary', desc: 'Key metrics and KPIs overview' },
                      { key: 'energyMix', label: 'Energy Mix Analysis', desc: 'Power source distribution and trends' },
                      { key: 'siteDetails', label: 'Site Performance', desc: 'Individual site metrics and status' },
                      { key: 'alerts', label: 'Active Alerts', desc: 'Current system alerts and warnings' },
                      { key: 'performance', label: 'Performance Metrics', desc: 'Uptime, efficiency, and utilization data' }
                    ].map(section => (
                      <label key={section.key} className="flex items-start space-x-3">
                        <input
                          type="checkbox"
                          checked={exportSections[section.key as keyof typeof exportSections]}
                          onChange={(e) => setExportSections(prev => ({
                            ...prev,
                            [section.key]: e.target.checked
                          }))}
                          className="mt-1 text-blue-600 focus:ring-blue-500"
                        />
                        <div>
                          <div className="font-medium text-gray-900">{section.label}</div>
                          <div className="text-sm text-gray-600">{section.desc}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Export Preview */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Export Preview</h4>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>Format: {exportFormat.toUpperCase()}</div>
                    <div>Date Range: {exportDateRange === 'current' ? getTimeRangeLabel(timeRange) : 'Custom range'}</div>
                    <div>Sections: {Object.values(exportSections).filter(Boolean).length} selected</div>
                    {getFilterSummary() && <div>Filters: Applied</div>}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setShowExportModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  onClick={handleExport}
                  disabled={isExporting}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isExporting ? (
                    <>
                      <i className="ri-loader-2-line animate-spin"></i>
                      <span>Exporting...</span>
                    </>
                  ) : (
                    <>
                      <i className="ri-download-line"></i>
                      <span>Export Report</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Generated Reports Display */}
      {generatedReports.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Generated Reports</h3>
            <span className="text-sm text-gray-600">{generatedReports.length} reports available</span>
          </div>
          
          <div className="space-y-4">
            {generatedReports.slice(0, 3).map((report) => (
              <div key={report.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900">{report.title}</h4>
                    <div className="text-sm text-gray-600 mt-1">
                      Generated: {report.generatedAt} • Size: {report.size}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                      {report.status}
                    </span>
                    <button className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors">
                      Download
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Sites:</span>
                    <span className="font-medium text-gray-900 ml-1">{report.metrics.totalSites}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Avg Uptime:</span>
                    <span className="font-medium text-gray-900 ml-1">{report.metrics.avgUptime.toFixed(1)}%</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Alerts:</span>
                    <span className="font-medium text-gray-900 ml-1">{report.metrics.totalAlerts}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Energy:</span>
                    <span className="font-medium text-gray-900 ml-1">{(report.metrics.energyUsage / 1000000).toFixed(1)}M kWh</span>
                  </div>
                </div>
                
                {report.insights.length > 0 && (
                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded">
                    <div className="text-sm font-medium text-blue-900 mb-2">Key Insights:</div>
                    <ul className="text-sm text-blue-800 space-y-1">
                      {report.insights.slice(0, 2).map((insight, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <i className="ri-arrow-right-s-line text-blue-600 mt-0.5 flex-shrink-0"></i>
                          <span>{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* NEW: Generate Report Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Generate Custom Report</h3>
                  <p className="text-sm text-gray-600">Create comprehensive analysis reports with advanced insights</p>
                </div>
                <button
                  onClick={() => setShowGenerateModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Current Context Display */}
              <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <i className="ri-information-line text-blue-600"></i>
                  <span className="text-sm font-medium text-blue-900">Current Context</span>
                </div>
                <div className="text-sm text-blue-800 space-y-1">
                  <div>Time Range: {getTimeRangeLabel(timeRange)}</div>
                  {getFilterSummary() && <div>Filters: {getFilterSummary()}</div>}
                  <div>Sites: {getFilteredSites().length} selected</div>
                  <div>Data Quality: Real-time verified</div>
                </div>
              </div>

              <div className="space-y-8">
                {/* Report Type Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-4">Report Type</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {[
                      { 
                        value: 'performance', 
                        label: 'Performance Analysis', 
                        desc: 'Site uptime, availability, and operational metrics',
                        icon: 'ri-bar-chart-2-line',
                        color: 'blue'
                      },
                      { 
                        value: 'energy', 
                        label: 'Energy Analysis', 
                        desc: 'Power consumption, generation, and efficiency',
                        icon: 'ri-flashlight-line',
                        color: 'green'
                      },
                      { 
                        value: 'financial', 
                        label: 'Financial Report', 
                        desc: 'Cost analysis, ROI, and budget optimization',
                        icon: 'ri-money-dollar-circle-line',
                        color: 'purple'
                      },
                      { 
                        value: 'operational', 
                        label: 'Operations Report', 
                        desc: 'Maintenance, incidents, and resource utilization',
                        icon: 'ri-settings-3-line',
                        color: 'orange'
                      },
                      { 
                        value: 'compliance', 
                        label: 'Compliance Report', 
                        desc: 'Safety standards, regulations, and certifications',
                        icon: 'ri-shield-check-line',
                        color: 'red'
                      },
                      { 
                        value: 'predictive', 
                        label: 'Predictive Analytics', 
                        desc: 'Future trends, capacity planning, and forecasts',
                        icon: 'ri-line-chart-line',
                        color: 'teal'
                      }
                    ].map(type => (
                      <button
                        key={type.value}
                        onClick={() => setReportType(type.value)}
                        className={`p-4 border-2 rounded-lg text-left transition-all ${
                          reportType === type.value
                            ? `border-${type.color}-500 bg-${type.color}-50`
                            : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center space-x-3 mb-2">
                          <i className={`${type.icon} text-2xl ${
                            reportType === type.value ? `text-${type.color}-600` : 'text-gray-400'
                          }`}></i>
                          <div className={`font-medium ${
                            reportType === type.value ? `text-${type.color}-900` : 'text-gray-900'
                          }`}>
                            {type.label}
                          </div>
                        </div>
                        <div className={`text-sm ${
                          reportType === type.value ? `text-${type.color}-700` : 'text-gray-600'
                        }`}>
                          {type.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Report Customizations */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Content Options */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-4">Report Content</label>
                    <div className="space-y-3">
                      {[
                        { key: 'includeExecutiveSummary', label: 'Executive Summary', desc: 'High-level overview for leadership' },
                        { key: 'includeTrends', label: 'Trend Analysis', desc: 'Historical patterns and changes over time' },
                        { key: 'includeComparisons', label: 'Comparative Analysis', desc: 'Regional and performance benchmarking' },
                        { key: 'includeRecommendations', label: 'Action Recommendations', desc: 'Strategic suggestions and next steps' }
                      ].map(option => (
                        <label key={option.key} className="flex items-start space-x-3">
                          <input
                            type="checkbox"
                            checked={reportCustomizations[option.key as keyof typeof reportCustomizations] as boolean}
                            onChange={(e) => setReportCustomizations(prev => ({
                              ...prev,
                              [option.key]: e.target.checked
                            }))}
                            className="mt-1 text-blue-600 focus:ring-blue-500"
                          />
                          <div>
                            <div className="font-medium text-gray-900">{option.label}</div>
                            <div className="text-sm text-gray-600">{option.desc}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Detail Level & Schedule */}
                  <div className="space-y-6">
                    {/* Detail Level */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">Detail Level</label>
                      <div className="space-y-2">
                        {[
                          { value: 'summary', label: 'Executive Summary', desc: 'Key metrics and insights only' },
                          { value: 'standard', label: 'Standard Report', desc: 'Comprehensive analysis with charts' },
                          { value: 'detailed', label: 'Detailed Analysis', desc: 'In-depth data with site-level breakdown' }
                        ].map(level => (
                          <label key={level.value} className="flex items-start space-x-3">
                            <input
                              type="radio"
                              value={level.value}
                              checked={reportCustomizations.detailLevel === level.value}
                              onChange={(e) => setReportCustomizations(prev => ({
                                ...prev,
                                detailLevel: e.target.value
                              }))}
                              className="mt-1 text-blue-600 focus:ring-blue-500"
                            />
                            <div>
                              <div className="font-medium text-gray-900">{level.label}</div>
                              <div className="text-sm text-gray-600">{level.desc}</div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Schedule */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">Generation Schedule</label>
                      <div className="space-y-2">
                        {[
                          { value: 'immediate', label: 'Generate Now', desc: 'Process immediately with current data' },
                          { value: 'scheduled', label: 'Schedule for Later', desc: 'Queue for off-peak processing' },
                          { value: 'recurring', label: 'Recurring Report', desc: 'Auto-generate on regular schedule' }
                        ].map(schedule => (
                          <label key={schedule.value} className="flex items-start space-x-3">
                            <input
                              type="radio"
                              value={schedule.value}
                              checked={reportSchedule === schedule.value}
                              onChange={(e) => setReportSchedule(e.target.value)}
                              className="mt-1 text-blue-600 focus:ring-blue-500"
                            />
                            <div>
                              <div className="font-medium text-gray-900">{schedule.label}</div>
                              <div className="text-sm text-gray-600">{schedule.desc}</div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Email Recipients */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Email Recipients (Optional)</label>
                  <div className="space-y-3">
                    {reportRecipients.map((email, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => handleUpdateRecipient(index, e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter email address"
                        />
                        {reportRecipients.length > 1 && (
                          <button
                            onClick={() => handleRemoveRecipient(index)}
                            className="w-8 h-8 flex items-center justify-center text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                          >
                            <i className="ri-close-line"></i>
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      onClick={handleAddRecipient}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center space-x-1"
                    >
                      <i className="ri-add-line"></i>
                      <span>Add Another Recipient</span>
                    </button>
                  </div>
                </div>

                {/* Report Preview */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h5 className="font-semibold text-gray-900 mb-3">Report Preview</h5>
                  <div className="text-sm text-gray-600 space-y-2">
                    <div className="flex items-center justify-between">
                      <span>Report Type:</span>
                      <span className="font-medium text-gray-900">{getReportTitle(reportType)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Detail Level:</span>
                      <span className="font-medium text-gray-900 capitalize">{reportCustomizations.detailLevel}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Data Range:</span>
                      <span className="font-medium text-gray-900">{getTimeRangeLabel(timeRange)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Sites Included:</span>
                      <span className="font-medium text-gray-900">{getFilteredSites().length} sites</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Recipients:</span>
                      <span className="font-medium text-gray-900">
                        {reportRecipients.filter(email => email.trim() !== '').length || 'Download only'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Estimated Size:</span>
                      <span className="font-medium text-gray-900">
                        {reportCustomizations.detailLevel === 'detailed' ? '8-12MB' : 
                         reportCustomizations.detailLevel === 'standard' ? '3-6MB' : '1-2MB'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setShowGenerateModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  onClick={handleExecuteGeneration}
                  disabled={isGenerating}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGenerating ? (
                    <>
                      <i className="ri-loader-2-line animate-spin"></i>
                      <span>Generating Report...</span>
                    </>
                  ) : (
                    <>
                      <i className="ri-file-chart-line"></i>
                      <span>Generate Report</span>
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
