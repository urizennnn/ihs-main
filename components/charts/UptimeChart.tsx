
'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface UptimeChartProps {
  timeRange?: string;
}

export default function UptimeChart({ timeRange = '7d' }: UptimeChartProps) {
  const getData = (range: string) => {
    const labels = range === '7d' 
      ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      : range === '30d'
      ? ['Week 1', 'Week 2', 'Week 3', 'Week 4']
      : range === '90d'
      ? ['Jan', 'Feb', 'Mar']
      : ['Period 1', 'Period 2', 'Period 3', 'Period 4'];

    const baseValues = range === '7d'
      ? [98.5, 99.2, 98.8, 99.5, 99.1, 98.9, 99.3]
      : range === '30d'
      ? [98.8, 99.1, 98.6, 99.0]
      : range === '90d'
      ? [98.5, 98.9, 99.2]
      : [98.7, 99.0, 98.9, 99.1];

    return labels.map((label, index) => ({
      name: label,
      uptime: baseValues[index] || 99.0,
      target: 99.0
    }));
  };

  const data = getData(timeRange);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">System Uptime Trend</h3>
          <p className="text-sm text-gray-600">Network availability over time</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-sm text-gray-600">Actual</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-400 rounded-full"></div>
            <span className="text-sm text-gray-600">Target (99%)</span>
          </div>
        </div>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="name" 
              stroke="#666"
              fontSize={12}
            />
            <YAxis 
              domain={[97, 100]}
              stroke="#666"
              fontSize={12}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              formatter={(value: any) => [`${value}%`, 'Uptime']}
            />
            <Line 
              type="monotone" 
              dataKey="uptime" 
              stroke="#3b82f6" 
              strokeWidth={3}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
            />
            <Line 
              type="monotone" 
              dataKey="target" 
              stroke="#ef4444" 
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
