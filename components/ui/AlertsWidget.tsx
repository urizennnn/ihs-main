
'use client';

import { useState } from 'react';

interface AlertsWidgetProps {
  onViewAllAlerts?: () => void;
}

interface Alert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  message: string;
  site: string;
  region: string;
  timestamp: string;
  category: string;
}

export default function AlertsWidget({ onViewAllAlerts }: AlertsWidgetProps) {
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');

  const alerts: Alert[] = [
    {
      id: 'ALM001',
      severity: 'critical',
      message: 'Generator fuel level critically low - 5% remaining',
      site: 'LGS-001-ABC',
      region: 'Lagos',
      timestamp: '2 mins ago',
      category: 'Power'
    },
    {
      id: 'ALM002',
      severity: 'critical',
      message: 'Grid power outage detected - switching to backup',
      site: 'KN-005-DEF',
      region: 'Kano',
      timestamp: '5 mins ago',
      category: 'Grid'
    },
    {
      id: 'ALM003',
      severity: 'critical',
      message: 'Cellular modem connectivity lost - site offline',
      site: 'KD-004-MNO',
      region: 'Kaduna',
      timestamp: '8 mins ago',
      category: 'Communication'
    },
    {
      id: 'ALM004',
      severity: 'warning',
      message: 'Battery SOC below threshold - 20% remaining',
      site: 'ABJ-003-XYZ',
      region: 'Abuja',
      timestamp: '12 mins ago',
      category: 'Battery'
    },
    {
      id: 'ALM005',
      severity: 'warning',
      message: 'HVAC temperature above normal - 38°C recorded',
      site: 'PH-007-GHI',
      region: 'Port Harcourt',
      timestamp: '15 mins ago',
      category: 'Temperature'
    },
    {
      id: 'ALM006',
      severity: 'warning',
      message: 'Generator runtime exceeded recommended limit - 18 hours',
      site: 'LGS-008-PQR',
      region: 'Lagos',
      timestamp: '22 mins ago',
      category: 'Generator'
    },
    {
      id: 'ALM007',
      severity: 'info',
      message: 'Solar panel cleaning maintenance due',
      site: 'IBD-002-JKL',
      region: 'Ibadan',
      timestamp: '35 mins ago',
      category: 'Solar'
    },
    {
      id: 'ALM008',
      severity: 'info',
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

  const regionalAlerts = alerts.reduce((acc, alert) => {
    acc[alert.region] = (acc[alert.region] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Active Alerts</h3>
        <button 
          onClick={onViewAllAlerts}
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
      <div className="space-y-3 mb-6">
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

      {/* Regional Alert Summary */}
      <div className="border-t pt-4">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Regional Alert Distribution</h4>
        <div className="space-y-2">
          {Object.entries(regionalAlerts).slice(0, 4).map(([region, count]) => (
            <div key={region} className="flex items-center justify-between">
              <span className="text-sm text-gray-600">{region}</span>
              <span className={`text-sm font-medium ${
                count >= 3 ? 'text-red-600' : count >= 2 ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {count} alert{count !== 1 ? 's' : ''}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
