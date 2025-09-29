
'use client';

import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

interface EnergyMixChartProps {
  timeRange?: string;
}

interface DrilldownData {
  time: string;
  grid: number;
  generator: number;
  solar: number;
  battery: number;
  totalLoad: number;
  efficiency: number;
  gridStability: number;
  fuelConsumption: number;
  solarOutput: number;
  batterySOC: number;
  details: {
    gridSources: { source: string; capacity: number; status: string }[];
    generators: { id: string; capacity: number; runtime: number; fuel: number }[];
    solarPanels: { location: string; output: number; efficiency: number }[];
    batteries: { bank: string; capacity: number; soc: number; temperature: number }[];
  };
}

type ChartType = 'area' | 'line' | 'bar' | 'pie';

export default function EnergyMixChart({ timeRange = '7d' }: EnergyMixChartProps) {
  const [showDrilldown, setShowDrilldown] = useState(false);
  const [selectedData, setSelectedData] = useState<DrilldownData | null>(null);
  const [chartType, setChartType] = useState<ChartType>('area');

  const getData = (range: string) => {
    const baseData = [
      { time: '00:00', grid: 1200, generator: 800, solar: 200, battery: 100 },
      { time: '02:00', grid: 1100, generator: 900, solar: 0, battery: 150 },
      { time: '04:00', grid: 1000, generator: 950, solar: 0, battery: 120 },
      { time: '06:00', grid: 1300, generator: 700, solar: 150, battery: 80 },
      { time: '08:00', grid: 1400, generator: 600, solar: 300, battery: 50 },
      { time: '10:00', grid: 1500, generator: 500, solar: 450, battery: 30 },
      { time: '12:00', grid: 1600, generator: 400, solar: 500, battery: 20 },
      { time: '14:00', grid: 1550, generator: 450, solar: 480, battery: 25 },
      { time: '16:00', grid: 1400, generator: 600, solar: 350, battery: 40 },
      { time: '18:00', grid: 1200, generator: 800, solar: 200, battery: 80 },
      { time: '20:00', grid: 1100, generator: 900, solar: 100, battery: 120 },
      { time: '22:00', grid: 1150, generator: 850, solar: 50, battery: 140 }
    ];

    // Adjust data based on time range
    const multiplier = range === '30d' ? 1.2 : range === '90d' ? 1.5 : range === 'custom' ? 1.1 : 1.0;
    return baseData.map(item => ({
      ...item,
      grid: Math.round(item.grid * multiplier),
      generator: Math.round(item.generator * multiplier),
      solar: Math.round(item.solar * multiplier),
      battery: Math.round(item.battery * multiplier)
    }));
  };

  // Get aggregated data for pie chart
  const getPieData = (data: any[]) => {
    const totals = data.reduce((acc, item) => ({
      grid: acc.grid + item.grid,
      generator: acc.generator + item.generator,
      solar: acc.solar + item.solar,
      battery: acc.battery + item.battery
    }), { grid: 0, generator: 0, solar: 0, battery: 0 });

    return [
      { name: 'Grid', value: totals.grid, color: '#3b82f6' },
      { name: 'Generator', value: totals.generator, color: '#ef4444' },
      { name: 'Solar', value: totals.solar, color: '#eab308' },
      { name: 'Battery', value: totals.battery, color: '#22c55e' }
    ];
  };

  const getDrilldownData = (time: string, data: any): DrilldownData => {
    const totalLoad = data.grid + data.generator + data.solar + data.battery;
    return {
      time,
      grid: data.grid,
      generator: data.generator,
      solar: data.solar,
      battery: data.battery,
      totalLoad,
      efficiency: Math.round(((totalLoad - data.generator * 0.3) / totalLoad) * 100),
      gridStability: Math.round(85 + Math.random() * 15),
      fuelConsumption: Math.round(data.generator * 0.25),
      solarOutput: data.solar,
      batterySOC: Math.round(60 + Math.random() * 30),
      details: {
        gridSources: [
          { source: 'PHCN Main Grid', capacity: Math.round(data.grid * 0.7), status: 'Stable' },
          { source: 'PHCN Backup Grid', capacity: Math.round(data.grid * 0.3), status: data.grid > 1000 ? 'Active' : 'Standby' }
        ],
        generators: [
          { id: 'GEN-001', capacity: Math.round(data.generator * 0.6), runtime: Math.round(8 + Math.random() * 16), fuel: Math.round(70 + Math.random() * 25) },
          { id: 'GEN-002', capacity: Math.round(data.generator * 0.4), runtime: Math.round(4 + Math.random() * 12), fuel: Math.round(60 + Math.random() * 30) }
        ],
        solarPanels: [
          { location: 'Rooftop Array A', output: Math.round(data.solar * 0.6), efficiency: Math.round(18 + Math.random() * 4) },
          { location: 'Ground Mount B', output: Math.round(data.solar * 0.4), efficiency: Math.round(20 + Math.random() * 3) }
        ],
        batteries: [
          { bank: 'Battery Bank 1', capacity: Math.round(data.battery * 0.5), soc: Math.round(60 + Math.random() * 30), temperature: Math.round(25 + Math.random() * 10) },
          { bank: 'Battery Bank 2', capacity: Math.round(data.battery * 0.5), soc: Math.round(55 + Math.random() * 35), temperature: Math.round(23 + Math.random() * 12) }
        ]
      }
    };
  };

  const data = getData(timeRange);
  const pieData = getPieData(data);

  const handleChartClick = (data: any) => {
    if (data && data.activePayload && data.activePayload.length > 0) {
      const clickedData = data.activePayload[0].payload;
      const drilldownData = getDrilldownData(clickedData.time, clickedData);
      setSelectedData(drilldownData);
      setShowDrilldown(true);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'stable': return 'text-green-600 bg-green-50';
      case 'active': return 'text-blue-600 bg-blue-50';
      case 'standby': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getSOCColor = (soc: number) => {
    if (soc >= 70) return 'text-green-600';
    if (soc >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getChartTypeIcon = (type: ChartType) => {
    switch (type) {
      case 'area': return 'ri-bar-chart-fill';
      case 'line': return 'ri-line-chart-line';
      case 'bar': return 'ri-bar-chart-2-line';
      case 'pie': return 'ri-pie-chart-line';
      default: return 'ri-bar-chart-fill';
    }
  };

  const getChartTypeLabel = (type: ChartType) => {
    switch (type) {
      case 'area': return 'Area Chart';
      case 'line': return 'Line Chart';
      case 'bar': return 'Bar Chart';
      case 'pie': return 'Pie Chart';
      default: return 'Area Chart';
    }
  };

  const renderChart = () => {
    const commonProps = {
      data: chartType === 'pie' ? undefined : data,
      onClick: chartType === 'pie' ? undefined : handleChartClick,
      style: { cursor: chartType === 'pie' ? 'default' : 'pointer' }
    };

    const tooltipProps = {
      contentStyle: {
        backgroundColor: 'white',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
      },
      formatter: (value: any, name: string) => [`${value}kW`, name.charAt(0).toUpperCase() + name.slice(1)],
      labelFormatter: (label: any) => chartType === 'pie' ? '' : `Time: ${label} (Click for details)`
    };

    switch (chartType) {
      case 'area':
        return (
          <AreaChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="time" stroke="#666" fontSize={12} />
            <YAxis stroke="#666" fontSize={12} tickFormatter={(value) => `${value}kW`} />
            <Tooltip {...tooltipProps} />
            <Area type="monotone" dataKey="grid" stackId="1" stroke="#3b82f6" fill="#3b82f6" />
            <Area type="monotone" dataKey="generator" stackId="1" stroke="#ef4444" fill="#ef4444" />
            <Area type="monotone" dataKey="solar" stackId="1" stroke="#eab308" fill="#eab308" />
            <Area type="monotone" dataKey="battery" stackId="1" stroke="#22c55e" fill="#22c55e" />
          </AreaChart>
        );

      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="time" stroke="#666" fontSize={12} />
            <YAxis stroke="#666" fontSize={12} tickFormatter={(value) => `${value}kW`} />
            <Tooltip {...tooltipProps} />
            <Line type="monotone" dataKey="grid" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} />
            <Line type="monotone" dataKey="generator" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} />
            <Line type="monotone" dataKey="solar" stroke="#eab308" strokeWidth={3} dot={{ r: 4 }} />
            <Line type="monotone" dataKey="battery" stroke="#22c55e" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        );

      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="time" stroke="#666" fontSize={12} />
            <YAxis stroke="#666" fontSize={12} tickFormatter={(value) => `${value}kW`} />
            <Tooltip {...tooltipProps} />
            <Bar dataKey="grid" stackId="a" fill="#3b82f6" />
            <Bar dataKey="generator" stackId="a" fill="#ef4444" />
            <Bar dataKey="solar" stackId="a" fill="#eab308" />
            <Bar dataKey="battery" stackId="a" fill="#22c55e" />
          </BarChart>
        );

      case 'pie':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="flex items-center space-x-8">
              <PieChart width={350} height={320}>
                <Pie
                  data={pieData}
                  cx={175}
                  cy={160}
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any, name: string) => [`${value.toLocaleString()}kW`, name]}
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
              </PieChart>
              
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 mb-4">Total Energy Distribution</h4>
                {pieData.map((entry, index) => {
                  const total = pieData.reduce((sum, item) => sum + item.value, 0);
                  const percentage = ((entry.value / total) * 100).toFixed(1);
                  return (
                    <div key={index} className="flex items-center justify-between min-w-48">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: entry.color }}
                        ></div>
                        <span className="text-sm text-gray-700">{entry.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-gray-900">{entry.value.toLocaleString()}kW</div>
                        <div className="text-xs text-gray-500">{percentage}%</div>
                      </div>
                    </div>
                  );
                })}
                <div className="pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Total</span>
                    <span className="text-sm font-bold text-gray-900">
                      {pieData.reduce((sum, item) => sum + item.value, 0).toLocaleString()}kW
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Energy Mix Distribution</h3>
            <p className="text-sm text-gray-600">
              {chartType === 'pie' ? 'Total power source distribution' : '24-hour power source breakdown (Click on chart points for details)'}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            {/* Chart Type Selector */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Chart Type:</span>
              <div className="flex bg-gray-100 p-1 rounded-lg">
                {(['area', 'line', 'bar', 'pie'] as ChartType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setChartType(type)}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap flex items-center space-x-1 ${
                      chartType === type 
                        ? 'bg-white text-gray-900 shadow-sm' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                    title={getChartTypeLabel(type)}
                  >
                    <i className={`${getChartTypeIcon(type)} text-sm`}></i>
                    <span className="hidden sm:inline">{type.charAt(0).toUpperCase() + type.slice(1)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Legend - Hide for pie chart as it has its own */}
            {chartType !== 'pie' && (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Grid</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Generator</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Solar</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Battery</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Chart Type Indicator */}
        <div className="mb-4">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <i className={`${getChartTypeIcon(chartType)} text-blue-600`}></i>
            <span>Displaying as: <span className="font-medium text-gray-700">{getChartTypeLabel(chartType)}</span></span>
            {chartType !== 'pie' && (
              <span className="text-gray-400">• Click data points for detailed analysis</span>
            )}
          </div>
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Drilldown Modal */}
      {showDrilldown && selectedData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Energy Distribution Details</h3>
                  <p className="text-sm text-gray-600">Time: {selectedData.time} - Detailed breakdown and system status</p>
                </div>
                <button
                  onClick={() => setShowDrilldown(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="text-2xl font-bold text-blue-600">{selectedData.totalLoad.toLocaleString()}kW</div>
                  <div className="text-sm text-blue-700">Total Load</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div className="text-2xl font-bold text-green-600">{selectedData.efficiency}%</div>
                  <div className="text-sm text-green-700">System Efficiency</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <div className="text-2xl font-bold text-purple-600">{selectedData.gridStability}%</div>
                  <div className="text-sm text-purple-700">Grid Stability</div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                  <div className="text-2xl font-bold text-orange-600">{selectedData.fuelConsumption}L</div>
                  <div className="text-sm text-orange-700">Fuel Consumption</div>
                </div>
              </div>

              {/* Energy Mix Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Energy Mix Breakdown</h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                        <span className="text-gray-700">Grid Power</span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900">{selectedData.grid.toLocaleString()}kW</div>
                        <div className="text-sm text-gray-600">{Math.round((selectedData.grid / selectedData.totalLoad) * 100)}%</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                        <span className="text-gray-700">Generator</span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900">{selectedData.generator.toLocaleString()}kW</div>
                        <div className="text-sm text-gray-600">{Math.round((selectedData.generator / selectedData.totalLoad) * 100)}%</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
                        <span className="text-gray-700">Solar Power</span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900">{selectedData.solar.toLocaleString()}kW</div>
                        <div className="text-sm text-gray-600">{Math.round((selectedData.solar / selectedData.totalLoad) * 100)}%</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                        <span className="text-gray-700">Battery Discharge</span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900">{selectedData.battery.toLocaleString()}kW</div>
                        <div className="text-sm text-gray-600">{Math.round((selectedData.battery / selectedData.totalLoad) * 100)}%</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Visual Distribution</h4>
                  <div className="space-y-4">
                    <div className="h-8 bg-gray-200 rounded-full overflow-hidden flex">
                      <div 
                        className="bg-blue-500 h-full"
                        style={{ width: `${(selectedData.grid / selectedData.totalLoad) * 100}%` }}
                        title={`Grid: ${selectedData.grid}kW`}
                      ></div>
                      <div 
                        className="bg-red-500 h-full"
                        style={{ width: `${(selectedData.generator / selectedData.totalLoad) * 100}%` }}
                        title={`Generator: ${selectedData.generator}kW`}
                      ></div>
                      <div 
                        className="bg-yellow-500 h-full"
                        style={{ width: `${(selectedData.solar / selectedData.totalLoad) * 100}%` }}
                        title={`Solar: ${selectedData.solar}kW`}
                      ></div>
                      <div 
                        className="bg-green-500 h-full"
                        style={{ width: `${(selectedData.battery / selectedData.totalLoad) * 100}%` }}
                        title={`Battery: ${selectedData.battery}kW`}
                      ></div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900">{selectedData.totalLoad.toLocaleString()}kW</div>
                      <div className="text-sm text-gray-600">Total Power Generation</div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="text-center">
                        <div className="font-semibold text-gray-900">{selectedData.batterySOC}%</div>
                        <div className="text-gray-600">Battery SOC</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold text-gray-900">{selectedData.solarOutput}kW</div>
                        <div className="text-gray-600">Solar Output</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detailed Equipment Status */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Grid Sources */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <i className="ri-plug-line text-blue-600 mr-2"></i>
                    Grid Sources
                  </h4>
                  <div className="space-y-3">
                    {selectedData.details.gridSources.map((source, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-900">{source.source}</div>
                          <div className="text-sm text-gray-600">{source.capacity.toLocaleString()}kW capacity</div>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(source.status)}`}>
                          {source.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Generators */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <i className="ri-gas-station-line text-red-600 mr-2"></i>
                    Generators
                  </h4>
                  <div className="space-y-3">
                    {selectedData.details.generators.map((gen, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-medium text-gray-900">{gen.id}</div>
                          <div className="text-sm font-semibold text-gray-900">{gen.capacity.toLocaleString()}kW</div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                          <div>Runtime: {gen.runtime}h</div>
                          <div>Fuel: {gen.fuel}%</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Solar Panels */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <i className="ri-sun-line text-yellow-600 mr-2"></i>
                    Solar Arrays
                  </h4>
                  <div className="space-y-3">
                    {selectedData.details.solarPanels.map((panel, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-medium text-gray-900">{panel.location}</div>
                          <div className="text-sm font-semibold text-gray-900">{panel.output.toLocaleString()}kW</div>
                        </div>
                        <div className="text-sm text-gray-600">Efficiency: {panel.efficiency}%</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Battery Banks */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <i className="ri-battery-charge-line text-green-600 mr-2"></i>
                    Battery Banks
                  </h4>
                  <div className="space-y-3">
                    {selectedData.details.batteries.map((battery, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-medium text-gray-900">{battery.bank}</div>
                          <div className="text-sm font-semibold text-gray-900">{battery.capacity.toLocaleString()}kW</div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className={`font-medium ${getSOCColor(battery.soc)}`}>SOC: {battery.soc}%</div>
                          <div className="text-gray-600">Temp: {battery.temperature}°C</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
                <button className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap">
                  Export Report
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
                  View Historical Data
                </button>
                <button
                  onClick={() => setShowDrilldown(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
