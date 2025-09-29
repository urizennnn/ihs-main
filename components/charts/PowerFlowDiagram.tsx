
'use client';

import { useState, useEffect } from 'react';

export default function PowerFlowDiagram() {
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [animatedReadings, setAnimatedReadings] = useState({
    gridVoltage: 415,
    gridFrequency: 50.2,
    gridLoad: 23.4,
    gridPower: 28.4,
    generatorRuntime: 19,
    generatorFuel: 79,
    generatorTemp: 32,
    generatorPower: 0,
    solarCurrent: 42.1,
    solarOutput: 12.9,
    solarEfficiency: 19.5,
    solarPower: 4,
    batteryVoltage: 48,
    batterySOC: 85,
    batteryLoad: 8.9,
    totalLoad: 45.2,
    rectifierLoad: 18.5,
    hvacLoad: 12.3,
    tenantLoad: 14.4
  });

  // Animate readings with slight variations
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimatedReadings(prev => ({
        gridVoltage: 415 + (Math.random() - 0.5) * 2,
        gridFrequency: 50.2 + (Math.random() - 0.5) * 0.2,
        gridLoad: 23.4 + (Math.random() - 0.5) * 1.5,
        gridPower: 28.4 + (Math.random() - 0.5) * 2,
        generatorRuntime: 19,
        generatorFuel: 79 + (Math.random() - 0.5) * 2,
        generatorTemp: 32 + (Math.random() - 0.5) * 2,
        generatorPower: 0,
        solarCurrent: 42.1 + (Math.random() - 0.5) * 3,
        solarOutput: 12.9 + (Math.random() - 0.5) * 1,
        solarEfficiency: 19.5 + (Math.random() - 0.5) * 1,
        solarPower: 4 + (Math.random() - 0.5) * 0.5,
        batteryVoltage: 48 + (Math.random() - 0.5) * 2,
        batterySOC: 85 + (Math.random() - 0.5) * 5,
        batteryLoad: 8.9 + (Math.random() - 0.5) * 1,
        totalLoad: 45.2 + (Math.random() - 0.5) * 2,
        rectifierLoad: 18.5 + (Math.random() - 0.5) * 1,
        hvacLoad: 12.3 + (Math.random() - 0.5) * 0.8,
        tenantLoad: 14.4 + (Math.random() - 0.5) * 1.2
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Energy sources - Updated to position all four sources on the left side
  const sources = [
    {
      id: 'grid',
      name: 'Grid (PHCN)',
      icon: 'ri-plug-line',
      status: 'Active',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      voltage: animatedReadings.gridVoltage.toFixed(0) + 'V',
      frequency: animatedReadings.gridFrequency.toFixed(1) + 'Hz',
      load: animatedReadings.gridLoad.toFixed(1) + 'kW',
      power: animatedReadings.gridPower.toFixed(1) + 'kW',
      active: true,
      position: { top: '20px', left: '40px' }
    },
    {
      id: 'generator',
      name: 'Generator',
      icon: 'ri-gas-station-line',
      status: 'Idle',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
      runtime: animatedReadings.generatorRuntime + 'h',
      fuel: animatedReadings.generatorFuel.toFixed(0) + '%',
      temperature: animatedReadings.generatorTemp.toFixed(0) + '°C',
      power: animatedReadings.generatorPower + 'kW',
      active: false,
      position: { top: '200px', left: '40px' }
    },
    {
      id: 'solar',
      name: 'Solar',
      icon: 'ri-sun-line',
      status: 'Active',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      current: animatedReadings.solarCurrent.toFixed(1) + 'A',
      charge: animatedReadings.solarOutput.toFixed(1) + 'kW',
      power: animatedReadings.solarPower.toFixed(0) + 'kW',
      active: true,
      position: { top: '380px', left: '40px' }
    },
    {
      id: 'battery',
      name: 'Battery',
      icon: 'ri-battery-charge-line',
      status: 'Active',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      voltage: animatedReadings.batteryVoltage.toFixed(0) + 'V',
      soc: animatedReadings.batterySOC.toFixed(0) + '%',
      load: animatedReadings.batteryLoad.toFixed(1) + 'kW',
      active: true,
      position: { bottom: '20px', left: '40px' }
    }
  ];

  // Central site load data
  const siteLoad = {
    total: animatedReadings.totalLoad.toFixed(1) + ' kW',
    breakdown: [
      { source: 'Grid', value: animatedReadings.gridPower.toFixed(1) + 'kW', color: 'text-blue-600', percentage: Math.round((animatedReadings.gridPower / animatedReadings.totalLoad) * 100) },
      { source: 'Solar', value: animatedReadings.solarPower.toFixed(1) + 'kW', color: 'text-yellow-600', percentage: Math.round((animatedReadings.solarPower / animatedReadings.totalLoad) * 100) },
      { source: 'Generator', value: animatedReadings.generatorPower + 'kW', color: 'text-orange-600', percentage: 0 },
      { source: 'Battery', value: animatedReadings.batteryLoad.toFixed(1) + 'kW', color: 'text-green-600', percentage: Math.round((animatedReadings.batteryLoad / animatedReadings.totalLoad) * 100) }
    ],
    autoSwitch: 'Grid Priority'
  };

  // Load components - Right side equipment
  const loads = [
    {
      id: 'rectifier',
      name: 'Rectifier',
      icon: 'ri-refresh-line',
      status: 'Active',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      load: animatedReadings.rectifierLoad.toFixed(1) + 'kW',
      efficiency: '94.2%',
      percentage: Math.round((animatedReadings.rectifierLoad / animatedReadings.totalLoad) * 100)
    },
    {
      id: 'hvac',
      name: 'HVAC',
      icon: 'ri-windy-line',
      status: 'Active',
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-50',
      borderColor: 'border-cyan-200',
      load: animatedReadings.hvacLoad.toFixed(1) + 'kW',
      temp: '26°C',
      percentage: Math.round((animatedReadings.hvacLoad / animatedReadings.totalLoad) * 100)
    },
    {
      id: 'tenant',
      name: 'Tenant Equipment',
      icon: 'ri-building-line',
      status: 'Active',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      load: animatedReadings.tenantLoad.toFixed(1) + 'kW',
      tenants: '4',
      percentage: Math.round((animatedReadings.tenantLoad / animatedReadings.totalLoad) * 100)
    }
  ];

  const handleComponentClick = (component) => {
    setSelectedComponent(component);
    setShowModal(true);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Power Flow Diagram</h3>
          <p className="text-sm text-gray-600">Real-time power flow monitoring and control system</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 text-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-gray-600">System Online</span>
          </div>
          <button className="px-3 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 border border-green-200">
            ⚡ Live Data
          </button>
        </div>
      </div>

      {/* Main Power Flow Diagram - Four Source Architecture */}
      <div className="relative bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl p-8 min-h-[700px] border border-gray-200">
        
        {/* Four Energy Sources positioned around the central site load */}
        {sources.map((source) => (
          <div
            key={source.id}
            onClick={() => handleComponentClick(source)}
            className={`absolute cursor-pointer transform hover:scale-105 transition-all duration-300 bg-white rounded-lg border-2 ${source.borderColor} ${source.bgColor} p-4 w-64 shadow-lg hover:shadow-xl group`}
            style={source.position}
          >
            {/* Source Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className={`w-8 h-8 rounded-lg ${source.bgColor} border ${source.borderColor} flex items-center justify-center`}>
                  <i className={`${source.icon} ${source.color} text-lg`}></i>
                </div>
                <span className="font-bold text-gray-900 text-sm">{source.name}</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className={`w-2 h-2 rounded-full ${source.active ? 'bg-green-500 animate-pulse' : 'bg-orange-500'}`}></div>
                <span className="text-xs font-medium text-gray-600">{source.status}</span>
              </div>
            </div>

            {/* Source Details */}
            <div className="space-y-2 text-xs">
              {source.id === 'grid' && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Voltage</span>
                    <span className="font-mono font-medium">{source.voltage}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Frequency</span>
                    <span className="font-mono font-medium">{source.frequency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Load</span>
                    <span className="font-mono font-medium">{source.load}</span>
                  </div>
                  <div className="flex justify-between border-t pt-1">
                    <span className="text-gray-600">Power</span>
                    <span className="font-mono font-bold text-lg">{source.power}</span>
                  </div>
                </>
              )}
              
              {source.id === 'generator' && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Runtime</span>
                    <span className="font-mono font-medium">{source.runtime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Fuel</span>
                    <span className="font-mono font-medium">{source.fuel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Load</span>
                    <span className="font-mono font-medium">{source.power}</span>
                  </div>
                  <div className="flex justify-between border-t pt-1">
                    <span className="text-gray-600">Temperature</span>
                    <span className="font-mono font-bold text-lg">{source.temperature}</span>
                  </div>
                </>
              )}
              
              {source.id === 'solar' && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Current</span>
                    <span className="font-mono font-medium">{source.current}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Charge</span>
                    <span className="font-mono font-medium">{source.charge}</span>
                  </div>
                  <div className="flex justify-between border-t pt-1">
                    <span className="text-gray-600">Power</span>
                    <span className="font-mono font-bold text-lg">{source.power}</span>
                  </div>
                </>
              )}
              
              {source.id === 'battery' && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Voltage</span>
                    <span className="font-mono font-medium">{source.voltage}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">SOC</span>
                    <span className="font-mono font-medium">{source.soc}</span>
                  </div>
                  <div className="flex justify-between border-t pt-1">
                    <span className="text-gray-600">Load</span>
                    <span className="font-mono font-bold text-lg">{source.load}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        ))}

        {/* Central Site Load */}
        <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <div 
            onClick={() => handleComponentClick(siteLoad)}
            className="cursor-pointer bg-white rounded-xl border-4 border-blue-500 p-6 text-center shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-105 w-64 relative"
          >
            {/* Enhanced pulsing ring animations */}
            <div className="absolute inset-0 rounded-xl border-2 border-blue-300 animate-ping opacity-20"></div>
            <div className="absolute inset-2 rounded-lg border-2 border-blue-400 animate-ping opacity-30" style={{ animationDelay: '0.5s' }}></div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-center mb-3">
                <i className="ri-flashlight-line text-3xl text-blue-600 mr-2 animate-pulse"></i>
                <span className="text-lg font-bold text-gray-900">Site Load</span>
              </div>
              <div className="text-3xl font-bold text-yellow-600 mb-2 transition-all duration-500">{siteLoad.total}</div>
              <div className="text-sm text-gray-600 mb-4">Total Consumption</div>
              
              {/* Power Sources Breakdown */}
              <div className="space-y-1 text-xs mb-4">
                {siteLoad.breakdown.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className={`flex items-center ${item.color}`}>
                      <div className={`w-2 h-2 rounded-full mr-2 animate-pulse ${item.color.replace('text-', 'bg-')}`}></div>
                      {item.source}:
                    </span>
                    <span className="font-mono font-medium">{item.value}</span>
                  </div>
                ))}
              </div>

              {/* Visual Distribution Bar */}
              <div className="mb-4">
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden flex">
                  {siteLoad.breakdown.map((item, index) => (
                    item.percentage > 0 && (
                      <div
                        key={index}
                        className={`h-full transition-all duration-1000 ${item.color.replace('text-', 'bg-')}`}
                        style={{ width: `${item.percentage}%` }}
                        title={`${item.source}: ${item.value}`}
                      >
                        <div className="h-full bg-gradient-to-r from-transparent via-white to-transparent opacity-30 animate-pulse"></div>
                      </div>
                    )
                  ))}
                </div>
              </div>
              
              {/* Auto Switch Status */}
              <div className="pt-2 border-t border-gray-200">
                <div className="flex items-center justify-center text-xs text-green-600">
                  <i className="ri-refresh-line mr-1 animate-spin" style={{ animationDuration: '3s' }}></i>
                  <span>Auto Switch: {siteLoad.autoSwitch}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Load Components - Right Side */}
        <div className="absolute right-8 top-16 space-y-4">
          {loads.map((load, index) => (
            <div
              key={load.id}
              onClick={() => handleComponentClick(load)}
              className={`cursor-pointer transform hover:scale-105 transition-all duration-300 bg-white rounded-lg border-2 ${load.borderColor} ${load.bgColor} p-4 w-64 shadow-lg hover:shadow-xl group`}
            >
              {/* Load Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <div className={`w-8 h-8 rounded-lg ${load.bgColor} border ${load.borderColor} flex items-center justify-center`}>
                    <i className={`${load.icon} ${load.color} text-lg`}></i>
                  </div>
                  <span className="font-bold text-gray-900 text-sm">{load.name}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-xs font-medium text-gray-600">{load.status}</span>
                </div>
              </div>

              {/* Load Details */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between border-b pb-1">
                  <span className="text-gray-600">Load:</span>
                  <span className="font-mono font-bold text-lg">{load.load}</span>
                </div>
                
                {load.id === 'rectifier' && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Efficiency:</span>
                    <span className="font-mono font-medium">{load.efficiency}</span>
                  </div>
                )}
                
                {load.id === 'hvac' && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Temp:</span>
                    <span className="font-mono font-medium">{load.temp}</span>
                  </div>
                )}
                
                {load.id === 'tenant' && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tenants:</span>
                    <span className="font-mono font-medium">{load.tenants}</span>
                  </div>
                )}

                <div className="flex justify-between pt-1">
                  <span className="text-gray-600">% Total:</span>
                  <div className="flex items-center space-x-1">
                    <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${load.color.replace('text-', 'bg-')}`}
                        style={{ width: `${load.percentage}%` }}
                      >
                        <div className="h-full bg-gradient-to-r from-transparent via-white to-transparent opacity-40 animate-pulse"></div>
                      </div>
                    </div>
                    <span className="font-mono font-medium text-xs">{load.percentage}%</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Connection Lines - Updated for left-side sources layout */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
          <defs>
            <marker id="arrowhead-blue" markerWidth="10" markerHeight="6" refX="10" refY="3" orient="auto">
              <polygon points="0 0, 10 3, 0 6" fill="#3b82f6" />
            </marker>
            <marker id="arrowhead-yellow" markerWidth="10" markerHeight="6" refX="10" refY="3" orient="auto">
              <polygon points="0 0, 10 3, 0 6" fill="#eab308" />
            </marker>
            <marker id="arrowhead-green" markerWidth="10" markerHeight="6" refX="10" refY="3" orient="auto">
              <polygon points="0 0, 10 3, 0 6" fill="#22c55e" />
            </marker>
            <marker id="arrowhead-orange" markerWidth="10" markerHeight="6" refX="10" refY="3" orient="auto">
              <polygon points="0 0, 10 3, 0 6" fill="#f97316" />
            </marker>
          </defs>
          
          {/* Grid to Site Load - Top left */}
          <path 
            d="M 300 80 Q 340 150 400 280" 
            stroke="#3b82f6" 
            strokeWidth="4" 
            fill="none"
            markerEnd="url(#arrowhead-blue)"
            strokeDasharray="8,4"
          >
            <animate attributeName="stroke-dashoffset" values="12;0" dur="1.5s" repeatCount="indefinite" />
          </path>
          
          {/* Generator to Site Load - Second from top left (inactive - dashed) */}
          <path 
            d="M 300 260 Q 340 270 400 300" 
            stroke="#f97316" 
            strokeWidth="2" 
            fill="none"
            strokeDasharray="4,4"
            opacity="0.5"
          />
          
          {/* Solar to Site Load - Third from top left */}
          <path 
            d="M 300 440 Q 340 400 400 350" 
            stroke="#eab308" 
            strokeWidth="4" 
            fill="none"
            markerEnd="url(#arrowhead-yellow)"
            strokeDasharray="6,3"
          >
            <animate attributeName="stroke-dashoffset" values="9;0" dur="1.2s" repeatCount="indefinite" />
          </path>
          
          {/* Battery to Site Load - Bottom left */}
          <path 
            d="M 300 620 Q 340 500 400 380" 
            stroke="#22c55e" 
            strokeWidth="4" 
            fill="none"
            markerEnd="url(#arrowhead-green)"
            strokeDasharray="6,3"
          >
            <animate attributeName="stroke-dashoffset" values="9;0" dur="1s" repeatCount="indefinite" />
          </path>
          
          {/* Site Load to Rectifier - Updated to go further right */}
          <path 
            d="M 530 280 L 680 120" 
            stroke="#3b82f6" 
            strokeWidth="4" 
            fill="none"
            markerEnd="url(#arrowhead-blue)"
            strokeDasharray="5,2"
          >
            <animate attributeName="stroke-dashoffset" values="7;0" dur="1s" repeatCount="indefinite" />
          </path>
          
          {/* Site Load to HVAC - Updated to go further right */}
          <path 
            d="M 530 340 L 680 300" 
            stroke="#3b82f6" 
            strokeWidth="4" 
            fill="none"
            markerEnd="url(#arrowhead-blue)"
            strokeDasharray="5,2"
          >
            <animate attributeName="stroke-dashoffset" values="7;0" dur="1s" repeatCount="indefinite" begin="0.3s" />
          </path>
          
          {/* Site Load to Tenant Equipment - Updated to go further right */}
          <path 
            d="M 530 380 L 680 480" 
            stroke="#3b82f6" 
            strokeWidth="4" 
            fill="none"
            markerEnd="url(#arrowhead-blue)"
            strokeDasharray="5,2"
          >
            <animate attributeName="stroke-dashoffset" values="7;0" dur="1s" repeatCount="indefinite" begin="0.6s" />
          </path>

          {/* Power Labels - Updated positions */}
          <g>
            <rect x="320" y="160" width="40" height="16" rx="8" fill="white" stroke="#3b82f6" strokeWidth="1" opacity="0.9" />
            <text x="340" y="172" textAnchor="middle" className="text-xs font-bold fill-blue-700">
              {animatedReadings.gridPower.toFixed(1)}kW
            </text>
          </g>
          
          <g>
            <rect x="320" y="400" width="30" height="16" rx="8" fill="white" stroke="#eab308" strokeWidth="1" opacity="0.9" />
            <text x="335" y="412" textAnchor="middle" className="text-xs font-bold fill-yellow-700">
              {animatedReadings.solarPower.toFixed(0)}kW
            </text>
          </g>

          <g>
            <rect x="320" y="520" width="40" height="16" rx="8" fill="white" stroke="#22c55e" strokeWidth="1" opacity="0.9" />
            <text x="340" y="532" textAnchor="middle" className="text-xs font-bold fill-green-700">
              {animatedReadings.batteryLoad.toFixed(1)}kW
            </text>
          </g>

          {/* Load Power Labels - Added for right side connections */}
          <g>
            <rect x="590" y="190" width="40" height="16" rx="8" fill="white" stroke="#3b82f6" strokeWidth="1" opacity="0.9" />
            <text x="610" y="202" textAnchor="middle" className="text-xs font-bold fill-blue-700">
              {animatedReadings.rectifierLoad.toFixed(1)}kW
            </text>
          </g>
          
          <g>
            <rect x="590" y="315" width="40" height="16" rx="8" fill="white" stroke="#3b82f6" strokeWidth="1" opacity="0.9" />
            <text x="610" y="327" textAnchor="middle" className="text-xs font-bold fill-blue-700">
              {animatedReadings.hvacLoad.toFixed(1)}kW
            </text>
          </g>

          <g>
            <rect x="590" y="430" width="40" height="16" rx="8" fill="white" stroke="#3b82f6" strokeWidth="1" opacity="0.9" />
            <text x="610" y="442" textAnchor="middle" className="text-xs font-bold fill-blue-700">
              {animatedReadings.tenantLoad.toFixed(1)}kW
            </text>
          </g>
        </svg>

      </div>

      {/* Component Details Modal */}
      {showModal && selectedComponent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-blue-100 border border-blue-200">
                    <i className="ri-flashlight-line text-xl text-blue-600"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{selectedComponent.name || 'Site Load'}</h3>
                    <p className="text-sm text-gray-600">Detailed system information</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-900 mb-3">System Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
                  <div>Power Flow Architecture: 4-Source Configuration</div>
                  <div>Operating Mode: Grid Priority with Solar Assistance</div>
                  <div>Load Distribution: Automatic Load Balancing</div>
                  <div>Backup Systems: Generator + Battery Redundancy</div>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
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
