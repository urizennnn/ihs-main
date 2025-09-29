'use client';

import { useState } from 'react';
import { useTheme } from '@/lib/ThemeContext';

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  lastGenerated?: string;
  frequency: string;
}

interface GenerateReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: ReportTemplate | null;
  selectedTimeRange: string;
}

function GenerateReportModal({ isOpen, onClose, report, selectedTimeRange }: GenerateReportModalProps) {
  const { isDark } = useTheme();
  const [reportType, setReportType] = useState('performance');
  const [contentOptions, setContentOptions] = useState({
    summary: true,
    trends: true,
    comparisons: false,
    recommendations: true
  });
  const [detailLevel, setDetailLevel] = useState('standard');
  const [includeCharts, setIncludeCharts] = useState(true);
  const [emailRecipients, setEmailRecipients] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationComplete, setGenerationComplete] = useState(false);

  if (!isOpen || !report) return null;

  const handleGenerate = async () => {
    setIsGenerating(true);
    
    // Simulate report generation
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    setIsGenerating(false);
    setGenerationComplete(true);
    
    // Auto close after showing success
    setTimeout(() => {
      setGenerationComplete(false);
      onClose();
    }, 2000);
  };

  const getEstimatedSize = () => {
    const baseSize = detailLevel === 'summary' ? 0.8 : detailLevel === 'standard' ? 1.5 : 2.8;
    const chartMultiplier = includeCharts ? 1.4 : 1;
    const contentMultiplier = Object.values(contentOptions).filter(Boolean).length * 0.3 + 0.7;
    return (baseSize * chartMultiplier * contentMultiplier).toFixed(1);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
        <div className={`p-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex items-center justify-between">
            <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Generate Report: {report.name}
            </h2>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
            >
              <i className={`ri-close-line text-xl ${isDark ? 'text-gray-400' : 'text-gray-500'}`}></i>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {isGenerating ? (
            <div className="text-center py-8">
              <div className="animate-spin w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full mx-auto mb-4"></div>
              <h3 className={`text-lg font-medium ${isDark ? 'text-white' : 'text-gray-900'} mb-2`}>
                Generating Report...
              </h3>
              <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Processing data and creating your custom report
              </p>
            </div>
          ) : generationComplete ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-check-line text-2xl text-green-600"></i>
              </div>
              <h3 className={`text-lg font-medium ${isDark ? 'text-white' : 'text-gray-900'} mb-2`}>
                Report Generated Successfully!
              </h3>
              <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
                Your report is ready for download
              </p>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <i className="ri-download-line mr-2"></i>
                Download Report
              </button>
            </div>
          ) : (
            <>
              {/* Report Configuration */}
              <div>
                <h3 className={`text-lg font-medium ${isDark ? 'text-white' : 'text-gray-900'} mb-4`}>
                  Report Configuration
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                      Report Type
                    </label>
                    <select
                      value={reportType}
                      onChange={(e) => setReportType(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
                    >
                      <option value="performance">Performance Analysis</option>
                      <option value="energy">Energy Analysis</option>
                      <option value="financial">Financial Report</option>
                      <option value="operations">Operations Report</option>
                      <option value="compliance">Compliance Report</option>
                      <option value="predictive">Predictive Analytics</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                      Time Range
                    </label>
                    <div className={`px-3 py-2 border rounded-lg text-sm ${isDark ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-gray-50 border-gray-300 text-gray-600'}`}>
                      {selectedTimeRange.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </div>
                  </div>
                </div>
              </div>

              {/* Content Options */}
              <div>
                <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-3`}>
                  Content Options
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(contentOptions).map(([key, value]) => (
                    <label key={key} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={(e) => setContentOptions(prev => ({ ...prev, [key]: e.target.checked }))}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {key.charAt(0).toUpperCase() + key.slice(1)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Detail Level */}
              <div>
                <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-3`}>
                  Detail Level
                </label>
                <div className="flex space-x-4">
                  {['summary', 'standard', 'detailed'].map((level) => (
                    <label key={level} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="detailLevel"
                        value={level}
                        checked={detailLevel === level}
                        onChange={(e) => setDetailLevel(e.target.value)}
                        className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      />
                      <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Additional Options */}
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeCharts}
                    onChange={(e) => setIncludeCharts(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Include Charts & Visualizations
                  </span>
                </label>
                
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Estimated size: ~{getEstimatedSize()} MB
                </div>
              </div>

              {/* Email Recipients */}
              <div>
                <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                  Email Recipients (Optional)
                </label>
                <input
                  type="text"
                  value={emailRecipients}
                  onChange={(e) => setEmailRecipients(e.target.value)}
                  placeholder="admin@company.com, manager@company.com"
                  className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 placeholder-gray-500'}`}
                />
              </div>

              {/* Data Scope Info */}
              <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <h4 className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'} mb-2`}>
                  Data Scope
                </h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Sites:</span>
                    <span className={`ml-2 font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>15,847 active sites</span>
                  </div>
                  <div>
                    <span className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Data Quality:</span>
                    <span className="ml-2 font-medium text-green-600">98.7% complete</span>
                  </div>
                  <div>
                    <span className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Regions:</span>
                    <span className={`ml-2 font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>All regions</span>
                  </div>
                  <div>
                    <span className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Est. Generation:</span>
                    <span className={`ml-2 font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>2-4 minutes</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {!isGenerating && !generationComplete && (
          <div className={`px-6 py-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'} flex justify-end space-x-3`}>
            <button
              onClick={onClose}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${isDark ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              Cancel
            </button>
            <button
              onClick={handleGenerate}
              className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <i className="ri-file-line mr-2"></i>
              Generate Report
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Reports() {
  const { isDark } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>('last_30_days');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ReportTemplate | null>(null);

  // ... existing reportTemplates array ...
  const reportTemplates: ReportTemplate[] = [
    {
      id: 'site_uptime',
      name: 'Site Uptime Report',
      description: 'Comprehensive uptime analysis across all sites with SLA metrics',
      category: 'Performance',
      icon: 'ri-time-line',
      lastGenerated: '2024-01-15 09:00:00',
      frequency: 'Daily'
    },
    {
      id: 'energy_consumption',
      name: 'Energy Consumption Analysis',
      description: 'Detailed breakdown of energy consumption by source and region',
      category: 'Energy',
      icon: 'ri-lightning-line',
      lastGenerated: '2024-01-15 08:30:00',
      frequency: 'Weekly'
    },
    {
      id: 'diesel_utilization',
      name: 'Diesel Utilization Report',
      description: 'Generator runtime and fuel consumption analytics',
      category: 'Fuel',
      icon: 'ri-gas-station-line',
      lastGenerated: '2024-01-14 18:00:00',
      frequency: 'Daily'
    },
    {
      id: 'alarm_summary',
      name: 'Alarm Summary Report',
      description: 'Critical alerts, response times, and resolution analytics',
      category: 'Alarms',
      icon: 'ri-alarm-warning-line',
      lastGenerated: '2024-01-15 07:45:00',
      frequency: 'Daily'
    },
    {
      id: 'sla_compliance',
      name: 'SLA Compliance Report',
      description: 'Service level agreement performance across regions and sites',
      category: 'Performance',
      icon: 'ri-shield-check-line',
      lastGenerated: '2024-01-14 23:59:00',
      frequency: 'Monthly'
    },
    {
      id: 'cost_analysis',
      name: 'Cost Analysis Report',
      description: 'Operational cost breakdown and savings analysis',
      category: 'Financial',
      icon: 'ri-money-dollar-circle-line',
      lastGenerated: '2024-01-14 16:30:00',
      frequency: 'Monthly'
    },
    {
      id: 'environmental_impact',
      name: 'Environmental Impact Report',
      description: 'Carbon footprint and sustainability metrics',
      category: 'Environmental',
      icon: 'ri-leaf-line',
      lastGenerated: '2024-01-13 12:00:00',
      frequency: 'Monthly'
    },
    {
      id: 'maintenance_schedule',
      name: 'Maintenance Schedule Report',
      description: 'Upcoming maintenance tasks and equipment health status',
      category: 'Maintenance',
      icon: 'ri-tools-line',
      lastGenerated: '2024-01-15 06:00:00',
      frequency: 'Weekly'
    }
  ];

  const categories = ['all', ...Array.from(new Set(reportTemplates.map(r => r.category)))];

  const filteredReports = reportTemplates.filter(report => 
    selectedCategory === 'all' || report.category === selectedCategory
  );

  const recentReports = [
    {
      name: 'Site Uptime Report - January 2024',
      generatedAt: '2024-01-15 09:00:00',
      status: 'Completed',
      size: '2.3 MB',
      downloadUrl: '#'
    },
    {
      name: 'Energy Consumption Analysis - Week 2',
      generatedAt: '2024-01-15 08:30:00',
      status: 'Completed',
      size: '1.8 MB',
      downloadUrl: '#'
    },
    {
      name: 'Diesel Utilization Report - Daily',
      generatedAt: '2024-01-14 18:00:00',
      status: 'Completed',
      size: '956 KB',
      downloadUrl: '#'
    },
    {
      name: 'SLA Compliance Report - December 2023',
      generatedAt: '2024-01-01 00:30:00',
      status: 'Completed',
      size: '3.1 MB',
      downloadUrl: '#'
    }
  ];

  const handleGenerateReport = (report: ReportTemplate) => {
    setSelectedReport(report);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Reports & Analytics</h1>
        <div className="flex items-center space-x-4">
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className={`px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8 ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          >
            <option value="last_7_days">Last 7 Days</option>
            <option value="last_30_days">Last 30 Days</option>
            <option value="last_90_days">Last 90 Days</option>
            <option value="last_year">Last Year</option>
            <option value="custom">Custom Range</option>
          </select>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors whitespace-nowrap">
            Schedule Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className={`rounded-lg shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className={`p-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <div className="flex items-center justify-between">
                <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Report Templates</h2>
                <div className="flex items-center space-x-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                        selectedCategory === category
                          ? 'bg-blue-100 text-blue-800'
                          : `${isDark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`
                      }`}
                    >
                      {category === 'all' ? 'All' : category}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredReports.map((report) => (
                  <div key={report.id} className={`border rounded-lg p-4 hover:border-blue-300 transition-colors ${isDark ? 'border-gray-600 hover:border-blue-500' : 'border-gray-200'}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <div className={`p-2 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                          <i className={`${report.icon} ${isDark ? 'text-gray-300' : 'text-gray-600'} w-5 h-5 flex items-center justify-center`}></i>
                        </div>
                        <div className="flex-1">
                          <h3 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{report.name}</h3>
                          <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{report.description}</p>
                          <div className="flex items-center mt-2 space-x-4">
                            <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                              <i className="ri-refresh-line mr-1"></i>
                              {report.frequency}
                            </span>
                            {report.lastGenerated && (
                              <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                                <i className="ri-time-line mr-1"></i>
                                {new Date(report.lastGenerated).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleGenerateReport(report)}
                        className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors whitespace-nowrap"
                      >
                        Generate
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className={`rounded-lg shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className={`p-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Recent Reports</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {recentReports.map((report, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className={`font-medium text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{report.name}</h4>
                      <div className="flex items-center mt-1 space-x-2">
                        <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>{report.generatedAt}</span>
                        <span className={`text-xs ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>•</span>
                        <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>{report.size}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                        {report.status}
                      </span>
                      <button className="text-blue-600 hover:text-blue-800 transition-colors">
                        <i className="ri-download-line w-4 h-4 flex items-center justify-center"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={`rounded-lg shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className={`p-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Quick Stats</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Reports Generated Today</span>
                  <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>8</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Scheduled Reports</span>
                  <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>12</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Data Exported (MB)</span>
                  <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>156.7</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Average Generation Time</span>
                  <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>2.3 min</span>
                </div>
              </div>
            </div>
          </div>

          <div className={`rounded-lg shadow-sm border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className="p-6">
              <h3 className={`font-medium mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>Export Options</h3>
              <div className="space-y-2">
                <button className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors ${isDark ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-50'}`}>
                  <span className="flex items-center">
                    <i className="ri-file-pdf-line mr-2 text-red-600"></i>
                    PDF Report
                  </span>
                  <i className={`ri-arrow-right-s-line ${isDark ? 'text-gray-500' : 'text-gray-400'}`}></i>
                </button>
                <button className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors ${isDark ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-50'}`}>
                  <span className="flex items-center">
                    <i className="ri-file-excel-line mr-2 text-green-600"></i>
                    Excel Export
                  </span>
                  <i className={`ri-arrow-right-s-line ${isDark ? 'text-gray-500' : 'text-gray-400'}`}></i>
                </button>
                <button className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors ${isDark ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-50'}`}>
                  <span className="flex items-center">
                    <i className="ri-database-line mr-2 text-blue-600"></i>
                    CSV Data
                  </span>
                  <i className={`ri-arrow-right-s-line ${isDark ? 'text-gray-500' : 'text-gray-400'}`}></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <GenerateReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        report={selectedReport}
        selectedTimeRange={selectedTimeRange}
      />
    </div>
  );
}