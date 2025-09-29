
'use client';

import { useState, useCallback } from 'react';

interface Alarm {
  id: string;
  timestamp: string;
  site: string;
  region: string;
  severity: 'critical' | 'warning' | 'info';
  category: string;
  message: string;
  status: 'active' | 'acknowledged' | 'resolved';
  acknowledgedBy?: string;
  resolvedAt?: string;
  details?: {
    parameter: string;
    currentValue: string;
    threshold: string;
    location: string;
    equipment: string;
    impact: string;
    recommendations: string[];
  };
}

interface ThresholdRule {
  id: string;
  category: string;
  parameter: string;
  condition: string;
  value: number | string;
  unit: string;
  severity: 'critical' | 'high' | 'medium' | 'info';
  enabled: boolean;
  description: string;
  sites: string[];
  lastTriggered?: string;
  triggerCount: number;
}

export default function Alarms() {
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAckModal, setShowAckModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedAlarm, setSelectedAlarm] = useState<Alarm | null>(null);
  const [ackComment, setAckComment] = useState('');
  const [assignee, setAssignee] = useState('');

  // NEW: Alarm Configuration Modal States
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showThresholdModal, setShowThresholdModal] = useState(false);
  const [selectedThreshold, setSelectedThreshold] = useState<ThresholdRule | null>(null);
  const [showAddThresholdModal, setShowAddThresholdModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // NEW: Threshold configuration state
  const [newThreshold, setNewThreshold] = useState<Partial<ThresholdRule>>({
    category: 'Fuel',
    parameter: '',
    condition: '<=',
    value: '',
    unit: '',
    severity: 'critical',
    enabled: true,
    description: '',
    sites: [],
    triggerCount: 0
  });

  // NEW: Default threshold rules
  const [thresholdRules, setThresholdRules] = useState<ThresholdRule[]>([
    {
      id: 'fuel_low',
      category: 'Fuel',
      parameter: 'fuel_level',
      condition: '<=',
      value: 10,
      unit: 'cm',
      severity: 'critical',
      enabled: true,
      description: 'Fuel Low: fuel level <= 10 cm',
      sites: ['all'],
      lastTriggered: '2024-01-15 14:32:15',
      triggerCount: 156
    },
    {
      id: 'fuel_drop',
      category: 'Fuel',
      parameter: 'fuel_level_drop',
      condition: '>',
      value: 10,
      unit: 'L',
      severity: 'high',
      enabled: true,
      description: 'Fuel Drop: sudden drop > 10 L',
      sites: ['all'],
      lastTriggered: '2024-01-14 09:15:22',
      triggerCount: 89
    },
    {
      id: 'grid_available',
      category: 'Grid',
      parameter: 'phase_voltage',
      condition: '>=',
      value: 174,
      unit: 'V',
      severity: 'info',
      enabled: true,
      description: 'Grid Available: any phase voltage >= 174V',
      sites: ['all'],
      lastTriggered: '2024-01-15 13:45:10',
      triggerCount: 234
    },
    {
      id: 'battery_low',
      category: 'Battery',
      parameter: 'voltage',
      condition: '<=',
      value: 46,
      unit: 'V',
      severity: 'critical',
      enabled: true,
      description: 'Battery Low: voltage <= 46 V',
      sites: ['all'],
      lastTriggered: '2024-01-15 12:28:42',
      triggerCount: 67
    },
    {
      id: 'temp_high',
      category: 'Temperature',
      parameter: 'temperature',
      condition: '>',
      value: 30,
      unit: '°C',
      severity: 'high',
      enabled: true,
      description: 'Temp High: > 30 °C',
      sites: ['all'],
      lastTriggered: '2024-01-15 14:25:18',
      triggerCount: 123
    },
    {
      id: 'generator_runtime',
      category: 'Generator',
      parameter: 'runtime_hours',
      condition: '>',
      value: 18,
      unit: 'hours',
      severity: 'high',
      enabled: true,
      description: 'Generator Runtime: > 18 hours continuous',
      sites: ['all'],
      lastTriggered: '2024-01-15 14:05:21',
      triggerCount: 45
    },
    {
      id: 'communication_loss',
      category: 'Communication',
      parameter: 'signal_strength',
      condition: '<=',
      value: -85,
      unit: 'dBm',
      severity: 'critical',
      enabled: true,
      description: 'Communication Loss: signal <= -85 dBm',
      sites: ['all'],
      lastTriggered: '2024-01-15 14:10:55',
      triggerCount: 23
    },
    {
      id: 'solar_low',
      category: 'Solar',
      parameter: 'panel_efficiency',
      condition: '<',
      value: 15,
      unit: '%',
      severity: 'medium',
      enabled: true,
      description: 'Solar Efficiency Low: < 15%',
      sites: ['solar_sites'],
      lastTriggered: '2024-01-15 11:30:15',
      triggerCount: 34
    }
  ]);

  const alarms: Alarm[] = [
    {
      id: 'ALM001',
      timestamp: '2024-01-15 14:32:15',
      site: 'LGS-001-ABC',
      region: 'Lagos',
      severity: 'critical',
      category: 'Power',
      message: 'Generator fuel level critically low - 5% remaining',
      status: 'active',
      details: {
        parameter: 'Fuel Level',
        currentValue: '5%',
        threshold: '<=10%',
        location: 'Generator Room A',
        equipment: 'CAT 3512B Generator',
        impact: 'Site will lose power in ~2 hours if not refueled',
        recommendations: [
          'Dispatch fuel truck immediately',
          'Contact local fuel supplier',
          'Activate backup power if available',
          'Notify site technician on duty'
        ]
      }
    },
    {
      id: 'ALM002',
      timestamp: '2024-01-15 14:28:42',
      site: 'ABJ-003-XYZ',
      region: 'Abuja',
      severity: 'warning',
      category: 'Battery',
      message: 'Battery SOC below threshold - 20% remaining',
      status: 'acknowledged',
      acknowledgedBy: 'John Doe',
      details: {
        parameter: 'Battery State of Charge',
        currentValue: '20%',
        threshold: '<=25%',
        location: 'Battery Room',
        equipment: 'Lead-Acid Battery Bank (48V)',
        impact: 'Reduced backup time during power outages',
        recommendations: [
          'Check charging system',
          'Verify rectifier operation',
          'Schedule battery maintenance',
          'Monitor discharge patterns'
        ]
      }
    },
    {
      id: 'ALM003',
      timestamp: '2024-01-15 14:25:18',
      site: 'KN-005-DEF',
      region: 'Kano',
      severity: 'critical',
      category: 'Grid',
      message: 'Grid power outage detected - switching to backup',
      status: 'active',
      details: {
        parameter: 'Grid Voltage',
        currentValue: '0V',
        threshold: '>=174V',
        location: 'Main Electrical Panel',
        equipment: 'Grid Connection Point',
        impact: 'Site running on backup power, increased fuel consumption',
        recommendations: [
          'Contact utility company',
          'Monitor generator status',
          'Check backup fuel levels',
          'Prepare for extended outage'
        ]
      }
    },
    {
      id: 'ALM004',
      timestamp: '2024-01-15 14:20:33',
      site: 'PH-007-GHI',
      region: 'Port Harcourt',
      severity: 'warning',
      category: 'Temperature',
      message: 'HVAC temperature above normal - 38°C recorded',
      status: 'resolved',
      resolvedAt: '2024-01-15 14:45:12',
      details: {
        parameter: 'Ambient Temperature',
        currentValue: '38°C',
        threshold: '>30°C',
        location: 'Equipment Room',
        equipment: 'HVAC System',
        impact: 'Risk of equipment overheating and failure',
        recommendations: [
          'Check HVAC system operation',
          'Verify cooling capacity',
          'Clean air filters',
          'Check for equipment blockages'
        ]
      }
    },
    {
      id: 'ALM005',
      timestamp: '2024-01-15 14:15:07',
      site: 'IBD-002-JKL',
      region: 'Ibadan',
      severity: 'info',
      category: 'Solar',
      message: 'Solar panel cleaning maintenance due',
      status: 'acknowledged',
      acknowledgedBy: 'Jane Smith'
    },
    {
      id: 'ALM006',
      timestamp: '2024-01-15 14:10:55',
      site: 'KD-004-MNO',
      region: 'Kaduna',
      severity: 'critical',
      category: 'Communication',
      message: 'Cellular modem connectivity lost - site offline',
      status: 'active'
    },
    {
      id: 'ALM007',
      timestamp: '2024-01-15 14:05:21',
      site: 'LGS-008-PQR',
      region: 'Lagos',
      severity: 'warning',
      category: 'Generator',
      message: 'Generator runtime exceeded recommended limit - 18 hours',
      status: 'acknowledged',
      acknowledgedBy: 'Mike Johnson'
    },
    {
      id: 'ALM008',
      timestamp: '2024-01-15 14:00:44',
      site: 'ABJ-006-STU',
      region: 'Abuja',
      severity: 'info',
      category: 'Maintenance',
      message: 'Scheduled maintenance window approaching',
      status: 'resolved',
      resolvedAt: '2024-01-15 14:30:22'
    }
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'info': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return 'ri-error-warning-fill text-red-600';
      case 'warning': return 'ri-alert-fill text-yellow-600';
      case 'info': return 'ri-information-fill text-blue-600';
      default: return 'ri-question-fill text-gray-600';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-red-100 text-red-800';
      case 'acknowledged': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // NEW: Get threshold severity color
  const getThresholdSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'info': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // NEW: Get threshold severity icon
  const getThresholdSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return 'ri-error-warning-fill text-red-600';
      case 'high': return 'ri-alert-fill text-orange-600';
      case 'medium': return 'ri-alert-line text-yellow-600';
      case 'info': return 'ri-information-line text-blue-600';
      default: return 'ri-question-line text-gray-600';
    }
  };

  const handleAcknowledge = (alarm: Alarm) => {
    setSelectedAlarm(alarm);
    setShowAckModal(true);
  };

  const handleViewDetails = (alarm: Alarm) => {
    setSelectedAlarm(alarm);
    setShowDetailModal(true);
  };

  const handleResolve = (alarmId: string) => {
    // Handle resolve logic here
    console.log('Resolving alarm:', alarmId);
  };

  const submitAcknowledgment = () => {
    if (selectedAlarm) {
      // Handle acknowledgment logic here
      console.log('Acknowledging alarm:', selectedAlarm.id, {
        comment: ackComment,
        assignee: assignee
      });
      setShowAckModal(false);
      setAckComment('');
      setAssignee('');
      setSelectedAlarm(null);
    }
  };

  // NEW: Handle threshold configuration
  const handleConfigureAlarms = useCallback(() => {
    setShowConfigModal(true);
  }, []);

  const handleViewThresholds = useCallback(() => {
    setShowConfigModal(false);
    setShowThresholdModal(true);
  }, []);

  const handleEditThreshold = useCallback((threshold: ThresholdRule) => {
    setSelectedThreshold(threshold);
    setNewThreshold(threshold);
    setShowAddThresholdModal(true);
  }, []);

  const handleAddNewThreshold = useCallback(() => {
    setSelectedThreshold(null);
    setNewThreshold({
      category: 'Fuel',
      parameter: '',
      condition: '<=',
      value: '',
      unit: '',
      severity: 'critical',
      enabled: true,
      description: '',
      sites: ['all'],
      triggerCount: 0
    });
    setShowAddThresholdModal(true);
  }, []);

  const handleSaveThreshold = useCallback(() => {
    if (selectedThreshold) {
      // Update existing threshold
      setThresholdRules(prev => prev.map(rule => 
        rule.id === selectedThreshold.id ? { ...newThreshold as ThresholdRule } : rule
      ));
    } else {
      // Add new threshold
      const newRule: ThresholdRule = {
        ...newThreshold as ThresholdRule,
        id: `threshold_${Date.now()}`,
        description: `${newThreshold.parameter} ${newThreshold.condition} ${newThreshold.value} ${newThreshold.unit}`,
        triggerCount: 0
      };
      setThresholdRules(prev => [...prev, newRule]);
    }
    setShowAddThresholdModal(false);
  }, [selectedThreshold, newThreshold]);

  const handleToggleThreshold = useCallback((thresholdId: string) => {
    setThresholdRules(prev => prev.map(rule => 
      rule.id === thresholdId ? { ...rule, enabled: !rule.enabled } : rule
    ));
  }, []);

  const handleDeleteThreshold = useCallback((thresholdId: string) => {
    setThresholdRules(prev => prev.filter(rule => rule.id !== thresholdId));
  }, []);

  const filteredAlarms = alarms.filter(alarm => {
    const matchesSeverity = selectedSeverity === 'all' || alarm.severity === selectedSeverity;
    const matchesStatus = selectedStatus === 'all' || alarm.status === selectedStatus;
    const matchesSearch = searchQuery === '' || 
      alarm.site.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alarm.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alarm.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesSeverity && matchesStatus && matchesSearch;
  });

  const filteredThresholds = thresholdRules.filter(threshold => 
    selectedCategory === 'all' || threshold.category === selectedCategory
  );

  const alarmCounts = {
    total: alarms.length,
    critical: alarms.filter(a => a.severity === 'critical').length,
    warning: alarms.filter(a => a.severity === 'warning').length,
    info: alarms.filter(a => a.severity === 'info').length,
    active: alarms.filter(a => a.status === 'active').length,
    acknowledged: alarms.filter(a => a.status === 'acknowledged').length,
    resolved: alarms.filter(a => a.status === 'resolved').length
  };

  const thresholdStats = {
    total: thresholdRules.length,
    active: thresholdRules.filter(r => r.enabled).length,
    critical: thresholdRules.filter(r => r.severity === 'critical').length,
    totalTriggers: thresholdRules.reduce((sum, r) => sum + r.triggerCount, 0)
  };

  const categories = ['all', 'Fuel', 'Grid', 'Battery', 'Solar', 'Generator', 'Temperature', 'Communication', 'Maintenance'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Alarm Management</h1>
        <div className="flex items-center space-x-4">
          <button 
            onClick={handleConfigureAlarms}
            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition-colors whitespace-nowrap flex items-center space-x-2"
          >
            <i className="ri-settings-3-line"></i>
            <span>Alarm Configuration</span>
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors whitespace-nowrap">
            Export Alarms
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="p-2 bg-gray-100 rounded-lg">
              <i className="ri-alarm-line text-gray-600 w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Total Alarms</p>
              <p className="text-2xl font-bold text-gray-900">{alarmCounts.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <i className="ri-error-warning-fill text-red-600 w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Critical</p>
              <p className="text-2xl font-bold text-red-600">{alarmCounts.critical}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <i className="ri-alert-fill text-yellow-600 w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Warning</p>
              <p className="text-2xl font-bold text-yellow-600">{alarmCounts.warning}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <i className="ri-check-line text-green-600 w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Active</p>
              <p className="text-2xl font-bold text-green-600">{alarmCounts.active}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex items-center space-x-4">
              <div>
                <input
                  type="text"
                  placeholder="Search alarms..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
                />
              </div>
              <div>
                <select
                  value={selectedSeverity}
                  onChange={(e) => setSelectedSeverity(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                >
                  <option value="all">All Severities</option>
                  <option value="critical">Critical</option>
                  <option value="warning">Warning</option>
                  <option value="info">Info</option>
                </select>
              </div>
              <div>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="acknowledged">Acknowledged</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Severity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Site
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Message
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAlarms.map((alarm) => (
                <tr key={alarm.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <i className={`${getSeverityIcon(alarm.severity)} w-5 h-5 flex items-center justify-center mr-2`}></i>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getSeverityColor(alarm.severity)}`}>
                        {alarm.severity.charAt(0).toUpperCase() + alarm.severity.slice(1)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{alarm.site}</div>
                    <div className="text-sm text-gray-500">{alarm.region}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">{alarm.category}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div 
                      className="text-sm text-gray-900 max-w-xs truncate cursor-pointer hover:text-blue-600" 
                      title={alarm.message}
                      onClick={() => handleViewDetails(alarm)}
                    >
                      {alarm.message}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(alarm.status)}`}>
                      {alarm.status.charAt(0).toUpperCase() + alarm.status.slice(1)}
                    </span>
                    {alarm.acknowledgedBy && (
                      <div className="text-xs text-gray-500 mt-1">by {alarm.acknowledgedBy}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {alarm.timestamp}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      {alarm.status === 'active' && (
                        <button 
                          onClick={() => handleAcknowledge(alarm)}
                          className="text-blue-600 hover:text-blue-800 transition-colors whitespace-nowrap"
                        >
                          <i className="ri-check-line w-4 h-4 inline mr-1"></i>
                          Acknowledge
                        </button>
                      )}
                      {alarm.status === 'acknowledged' && (
                        <button 
                          onClick={() => handleResolve(alarm.id)}
                          className="text-green-600 hover:text-green-800 transition-colors whitespace-nowrap"
                        >
                          <i className="ri-check-double-line w-4 h-4 inline mr-1"></i>
                          Resolve
                        </button>
                      )}
                      <button 
                        onClick={() => handleViewDetails(alarm)}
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

        {filteredAlarms.length === 0 && (
          <div className="text-center py-12">
            <i className="ri-alarm-line text-gray-400 text-4xl mb-4"></i>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No alarms found</h3>
            <p className="text-gray-500">Try adjusting your search criteria or filters.</p>
          </div>
        )}
      </div>

      {/* NEW: Alarm Configuration Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Alarm Configuration</h3>
                  <p className="text-sm text-gray-600">Manage alarm thresholds and notification settings</p>
                </div>
                <button
                  onClick={() => setShowConfigModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Configuration Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-center">
                  <div className="text-2xl font-bold text-blue-600">{thresholdStats.total}</div>
                  <div className="text-sm text-blue-700">Total Rules</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center">
                  <div className="text-2xl font-bold text-green-600">{thresholdStats.active}</div>
                  <div className="text-sm text-green-700">Active Rules</div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg border border-red-200 text-center">
                  <div className="text-2xl font-bold text-red-600">{thresholdStats.critical}</div>
                  <div className="text-sm text-red-700">Critical Rules</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 text-center">
                  <div className="text-2xl font-bold text-purple-600">{thresholdStats.totalTriggers}</div>
                  <div className="text-sm text-purple-700">Total Triggers</div>
                </div>
              </div>

              {/* Configuration Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div 
                  onClick={handleViewThresholds}
                  className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <i className="ri-alarm-warning-line text-blue-600 text-2xl"></i>
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">Threshold Management</h4>
                      <p className="text-sm text-gray-600">Configure alarm thresholds and conditions</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div>• {thresholdStats.total} threshold rules configured</div>
                    <div>• {thresholdStats.active} active monitoring rules</div>
                    <div>• {categories.length - 1} categories available</div>
                  </div>
                  <div className="mt-4 text-blue-600 text-sm font-medium">
                    Click to manage thresholds →
                  </div>
                </div>

                <div className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-green-300 hover:shadow-md transition-all cursor-pointer">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-3 bg-green-100 rounded-lg">
                      <i className="ri-notification-3-line text-green-600 text-2xl"></i>
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">Notification Settings</h4>
                      <p className="text-sm text-gray-600">Configure alert notifications and escalation</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div>• Email notifications enabled</div>
                    <div>• SMS alerts for critical alarms</div>
                    <div>• Dashboard notifications active</div>
                  </div>
                  <div className="mt-4 text-green-600 text-sm font-medium">
                    Coming soon...
                  </div>
                </div>

                <div className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-purple-300 hover:shadow-md transition-all cursor-pointer">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-3 bg-purple-100 rounded-lg">
                      <i className="ri-time-line text-purple-600 text-2xl"></i>
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">Escalation Rules</h4>
                      <p className="text-sm text-gray-600">Define alarm escalation and response procedures</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div>• Automatic escalation after 30 min</div>
                    <div>• Critical alarms escalate immediately</div>
                    <div>• Management notifications enabled</div>
                  </div>
                  <div className="mt-4 text-purple-600 text-sm font-medium">
                    Coming soon...
                  </div>
                </div>

                <div className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-orange-300 hover:shadow-md transition-all cursor-pointer">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-3 bg-orange-100 rounded-lg">
                      <i className="ri-bar-chart-2-line text-orange-600 text-2xl"></i>
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">Alarm Analytics</h4>
                      <p className="text-sm text-gray-600">View alarm trends and performance metrics</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div>• {thresholdStats.totalTriggers} total triggers this month</div>
                    <div>• Trending categories and patterns</div>
                    <div>• MTTA and MTTR metrics</div>
                  </div>
                  <div className="mt-4 text-orange-600 text-sm font-medium">
                    Coming soon...
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* NEW: Threshold Management Modal */}
      {showThresholdModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Alarm Threshold Management</h3>
                  <p className="text-sm text-gray-600">Configure monitoring thresholds and trigger conditions</p>
                </div>
                <button
                  onClick={() => setShowThresholdModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Controls */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category === 'all' ? 'All Categories' : category}
                      </option>
                    ))}
                  </select>
                  <div className="text-sm text-gray-500">
                    {filteredThresholds.length} of {thresholdRules.length} rules
                  </div>
                </div>
                <button
                  onClick={handleAddNewThreshold}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors whitespace-nowrap flex items-center space-x-2"
                >
                  <i className="ri-add-line"></i>
                  <span>Add Threshold</span>
                </button>
              </div>

              {/* Thresholds Table */}
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Category
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Condition
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Severity
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Triggers
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Last Triggered
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredThresholds.map((threshold) => (
                        <tr key={threshold.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <label className="flex items-center">
                              <input
                                type="checkbox"
                                checked={threshold.enabled}
                                onChange={() => handleToggleThreshold(threshold.id)}
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                              />
                              <span className={`ml-2 text-sm ${threshold.enabled ? 'text-green-600' : 'text-gray-400'}`}>
                                {threshold.enabled ? 'Active' : 'Disabled'}
                              </span>
                            </label>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{threshold.category}</div>
                            <div className="text-sm text-gray-500">{threshold.parameter}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <code className="bg-gray-100 px-2 py-1 rounded text-sm text-gray-800">
                              {threshold.condition} {threshold.value} {threshold.unit}
                            </code>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <i className={`${getThresholdSeverityIcon(threshold.severity)} w-4 h-4 mr-2`}></i>
                              <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getThresholdSeverityColor(threshold.severity)}`}>
                                {threshold.severity}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{threshold.triggerCount}</div>
                            <div className="text-xs text-gray-500">times</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {threshold.lastTriggered ? new Date(threshold.lastTriggered).toLocaleDateString() : 'Never'}
                            </div>
                            {threshold.lastTriggered && (
                              <div className="text-xs text-gray-500">
                                {new Date(threshold.lastTriggered).toLocaleTimeString()}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleEditThreshold(threshold)}
                                className="text-blue-600 hover:text-blue-800 transition-colors"
                                title="Edit Threshold"
                              >
                                <i className="ri-edit-line w-4 h-4 flex items-center justify-center"></i>
                              </button>
                              <button
                                onClick={() => handleDeleteThreshold(threshold.id)}
                                className="text-red-600 hover:text-red-800 transition-colors"
                                title="Delete Threshold"
                              >
                                <i className="ri-delete-bin-line w-4 h-4 flex items-center justify-center"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Threshold Statistics */}
              <div className="mt-6 bg-gray-50 p-4 rounded-lg">
                <h5 className="font-semibold text-gray-900 mb-3">Threshold Statistics</h5>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-900">{thresholdStats.active}</div>
                    <div className="text-gray-600">Active Rules</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-red-600">{thresholdStats.critical}</div>
                    <div className="text-gray-600">Critical Rules</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-blue-600">{thresholdStats.totalTriggers}</div>
                    <div className="text-gray-600">Total Triggers</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-purple-600">
                      {(thresholdStats.totalTriggers / Math.max(thresholdStats.active, 1)).toFixed(1)}
                    </div>
                    <div className="text-gray-600">Avg per Rule</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* NEW: Add/Edit Threshold Modal */}
      {showAddThresholdModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {selectedThreshold ? 'Edit Threshold Rule' : 'Add New Threshold Rule'}
                  </h3>
                  <p className="text-sm text-gray-600">Configure monitoring conditions and alert parameters</p>
                </div>
                <button
                  onClick={() => setShowAddThresholdModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-6">
                {/* Basic Configuration */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select
                      value={newThreshold.category || 'Fuel'}
                      onChange={(e) => setNewThreshold(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                    >
                      {categories.slice(1).map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Parameter</label>
                    <input
                      type="text"
                      value={newThreshold.parameter || ''}
                      onChange={(e) => setNewThreshold(prev => ({ ...prev, parameter: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="e.g., fuel_level, temperature, voltage"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Condition</label>
                    <select
                      value={newThreshold.condition || '<='}
                      onChange={(e) => setNewThreshold(prev => ({ ...prev, condition: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                    >
                      <option value="<">Less than (&lt;)</option>
                      <option value="<=">Less than or equal (&lt;=)</option>
                      <option value="=">Equal (=)</option>
                      <option value=">=">Greater than or equal (&gt;=)</option>
                      <option value=">">Greater than (&gt;)</option>
                      <option value="!=">Not equal (!=)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Threshold Value</label>
                    <input
                      type="number"
                      value={newThreshold.value || ''}
                      onChange={(e) => setNewThreshold(prev => ({ ...prev, value: Number(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter threshold value"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Unit</label>
                    <input
                      type="text"
                      value={newThreshold.unit || ''}
                      onChange={(e) => setNewThreshold(prev => ({ ...prev, unit: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="e.g., cm, °C, V, %"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Severity Level</label>
                    <select
                      value={newThreshold.severity || 'critical'}
                      onChange={(e) => setNewThreshold(prev => ({ ...prev, severity: e.target.value as any }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
                    >
                      <option value="info">Info</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <input
                    type="text"
                    value={newThreshold.description || ''}
                    onChange={(e) => setNewThreshold(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Brief description of this threshold rule"
                  />
                </div>

                {/* Enable/Disable */}
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="threshold-enabled"
                    checked={newThreshold.enabled || false}
                    onChange={(e) => setNewThreshold(prev => ({ ...prev, enabled: e.target.checked }))}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <label htmlFor="threshold-enabled" className="ml-2 text-sm text-gray-700">
                    Enable this threshold rule immediately
                  </label>
                </div>

                {/* Preview */}
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h5 className="font-semibold text-blue-900 mb-2">Rule Preview</h5>
                  <div className="text-sm text-blue-800">
                    <strong>Trigger when:</strong> {newThreshold.parameter || '[parameter]'} {newThreshold.condition || '<='} {newThreshold.value || '[value]'} {newThreshold.unit || '[unit]'}
                  </div>
                  <div className="text-sm text-blue-800 mt-1">
                    <strong>Severity:</strong> {newThreshold.severity || 'critical'} • <strong>Status:</strong> {newThreshold.enabled ? 'Active' : 'Disabled'}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setShowAddThresholdModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveThreshold}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                >
                  {selectedThreshold ? 'Update Threshold' : 'Add Threshold'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Acknowledgment Modal */}
      {showAckModal && selectedAlarm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Acknowledge Alarm</h3>
                <button 
                  onClick={() => setShowAckModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
              
              <div className="mb-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <i className={`${getSeverityIcon(selectedAlarm.severity)} text-lg`}></i>
                    <span className="font-medium text-gray-900">{selectedAlarm.site}</span>
                  </div>
                  <p className="text-sm text-gray-700">{selectedAlarm.message}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Assign to
                  </label>
                  <select 
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                  >
                    <option value="">Select assignee</option>
                    <option value="John Doe">John Doe</option>
                    <option value="Jane Smith">Jane Smith</option>
                    <option value="Mike Johnson">Mike Johnson</option>
                    <option value="Sarah Wilson">Sarah Wilson</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Comments
                  </label>
                  <textarea
                    value={ackComment}
                    onChange={(e) => setAckComment(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Add comments about this alarm..."
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button 
                  onClick={() => setShowAckModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button 
                  onClick={submitAcknowledgment}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                >
                  Acknowledge
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedAlarm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">Alarm Details</h3>
                <button 
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
              
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Alarm ID</label>
                    <p className="text-sm font-mono text-gray-900">{selectedAlarm.id}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Timestamp</label>
                    <p className="text-sm text-gray-900">{selectedAlarm.timestamp}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Site</label>
                    <p className="text-sm font-medium text-gray-900">{selectedAlarm.site}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Region</label>
                    <p className="text-sm text-gray-900">{selectedAlarm.region}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Category</label>
                    <p className="text-sm text-gray-900">{selectedAlarm.category}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Severity</label>
                    <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full border ${getSeverityColor(selectedAlarm.severity)}`}>
                      <i className={`${getSeverityIcon(selectedAlarm.severity)} w-3 h-3 mr-1`}></i>
                      {selectedAlarm.severity.charAt(0).toUpperCase() + selectedAlarm.severity.slice(1)}
                    </span>
                  </div>
                </div>
                
                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-2">Message</label>
                  <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{selectedAlarm.message}</p>
                </div>
                
                {/* Technical Details */}
                {selectedAlarm.details && (
                  <div className="border-t pt-6">
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Technical Details</h4>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Parameter</label>
                        <p className="text-sm text-gray-900">{selectedAlarm.details.parameter}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Current Value</label>
                        <p className="text-sm font-semibold text-red-600">{selectedAlarm.details.currentValue}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Threshold</label>
                        <p className="text-sm font-mono text-gray-900">{selectedAlarm.details.threshold}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Equipment</label>
                        <p className="text-sm text-gray-900">{selectedAlarm.details.equipment}</p>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-500 mb-2">Location</label>
                      <p className="text-sm text-gray-900">{selectedAlarm.details.location}</p>
                    </div>
                    
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-500 mb-2">Impact</label>
                      <p className="text-sm text-gray-900 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        {selectedAlarm.details.impact}
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-2">Recommendations</label>
                      <ul className="space-y-2">
                        {selectedAlarm.details.recommendations.map((rec, index) => (
                          <li key={index} className="flex items-start space-x-2">
                            <i className="ri-arrow-right-s-line text-blue-600 mt-0.5 flex-shrink-0"></i>
                            <span className="text-sm text-gray-900">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
                
                {/* Status Info */}
                {selectedAlarm.acknowledgedBy && (
                  <div className="border-t pt-4">
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">
                        <i className="ri-user-line mr-1"></i>
                        Acknowledged by {selectedAlarm.acknowledgedBy}
                      </p>
                    </div>
                  </div>
                )}
                
                {selectedAlarm.resolvedAt && (
                  <div className="border-t pt-4">
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm text-green-800">
                        <i className="ri-check-line mr-1"></i>
                        Resolved at {selectedAlarm.resolvedAt}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex justify-end space-x-3 mt-6 pt-6 border-t">
                {selectedAlarm.status === 'active' && (
                  <button 
                    onClick={() => {
                      setShowDetailModal(false);
                      handleAcknowledge(selectedAlarm);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                  >
                    <i className="ri-check-line mr-1"></i>
                    Acknowledge
                  </button>
                )}
                {selectedAlarm.status === 'acknowledged' && (
                  <button 
                    onClick={() => handleResolve(selectedAlarm.id)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap"
                  >
                    <i className="ri-check-double-line mr-1"></i>
                    Resolve
                  </button>
                )}
                <button 
                  onClick={() => setShowDetailModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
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