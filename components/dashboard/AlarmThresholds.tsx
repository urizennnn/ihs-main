
'use client';

import { useState } from 'react';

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
}

export default function AlarmThresholds() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const defaultThresholds: ThresholdRule[] = [
    {
      id: 'fuel_low',
      category: 'Fuel',
      parameter: 'fuel_level',
      condition: '<=',
      value: 10,
      unit: 'cm',
      severity: 'critical',
      enabled: true,
      description: 'Fuel Low: fuel level <= 10 cm'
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
      description: 'Fuel Drop: sudden drop > 10 L'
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
      description: 'Grid Available: any phase voltage >= 174V'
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
      description: 'Battery Low: voltage <= 46 V'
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
      description: 'Temp High: > 30 °C'
    }
  ];

  const categories = ['all', 'Fuel', 'Grid', 'Battery', 'Solar', 'Generator', 'Temperature', 'Power State', 'Tenant'];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'info': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return 'ri-error-warning-fill text-red-600';
      case 'high': return 'ri-alert-fill text-orange-600';
      case 'medium': return 'ri-alert-line text-yellow-600';
      case 'info': return 'ri-information-line text-blue-600';
      default: return 'ri-question-line text-gray-600';
    }
  };

  const filteredThresholds = defaultThresholds.filter(threshold => 
    selectedCategory === 'all' || threshold.category === selectedCategory
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Alarm Thresholds</h3>
          <p className="text-sm text-gray-600">Quick overview of threshold configurations</p>
        </div>
        <button className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 whitespace-nowrap cursor-pointer">
          View All
        </button>
      </div>

      <div className="space-y-4">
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
            {filteredThresholds.length} rules configured
          </div>
        </div>

        <div className="space-y-2 max-h-60 overflow-y-auto">
          {filteredThresholds.slice(0, 5).map((rule) => (
            <div key={rule.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    readOnly
                    className="rounded border-gray-300 text-blue-600 cursor-pointer"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 flex items-center justify-center">
                    <i className={getSeverityIcon(rule.severity)}></i>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getSeverityColor(rule.severity)}`}>
                    {rule.severity}
                  </span>
                </div>
                <span className="text-sm font-medium text-gray-900">{rule.category}</span>
              </div>
              <div className="text-sm text-gray-600">
                <code className="bg-white px-2 py-1 rounded text-xs border">
                  {rule.condition} {rule.value} {rule.unit}
                </code>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-4 pt-4 border-t">
          <div className="text-center">
            <div className="text-lg font-bold text-gray-900">{defaultThresholds.length}</div>
            <div className="text-xs text-gray-600">Total Rules</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">{defaultThresholds.filter(r => r.enabled).length}</div>
            <div className="text-xs text-gray-600">Active</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-red-600">{defaultThresholds.filter(r => r.severity === 'critical').length}</div>
            <div className="text-xs text-gray-600">Critical</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-orange-600">1</div>
            <div className="text-xs text-gray-600">Overrides</div>
          </div>
        </div>
      </div>
    </div>
  );
}
