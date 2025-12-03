'use client';

import { useState } from 'react';
import { usePolicyMakerAuth } from '@/context/PolicyMakerAuthContext';
import { LayoutDashboard, BarChart3, MapPin, FileText, Users, Settings, TrendingUp, HeartPulse, TrendingDown, AlertCircle } from 'lucide-react';
import { Card, Title, Text, TabGroup, TabList, Tab, TabPanels, TabPanel, Metric, Grid, Col } from '@tremor/react';
import dynamic from 'next/dynamic';

// Dynamically import the MapComponent with SSR disabled
const MapComponent = dynamic(
  () => import('./MapComponent'),
  { 
    ssr: false,
    loading: () => (
      <div className="h-[600px] bg-gray-100 rounded-lg flex items-center justify-center">
        <p className="text-gray-500">Loading map...</p>
      </div>
    )
  }
);

// Tab types
type TabType = 'overview' | 'geography' | 'behavior' | 'rewards' | 'compliance' | 'settings';

// Mock data for the dashboard
const mockData = {
  nationalConsumption: 1250000, // in liters
  avgConsumptionPerCapita: 2.8, // liters per person
  healthImpact: {
    reducedCases: 2450,
    improvedMetrics: 12.5, // %
  },
  economicImpact: {
    savings: 18750000, // in local currency
    roi: 4.2, // return on investment in %
  },
  regionalData: [
    { region: 'North', consumption: 250000, change: -3.2 },
    { region: 'South', consumption: 320000, change: -1.8 },
    { region: 'East', consumption: 280000, change: -2.5 },
    { region: 'West', consumption: 400000, change: -4.1 },
  ],
  complianceRates: {
    national: 78.5,
    regions: {
      north: 82.1,
      south: 75.3,
      east: 81.7,
      west: 74.9,
    },
  },
};

// Tab Components
function OverviewTab({ data }: { data: typeof mockData }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* National Consumption */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">National Consumption</p>
            <p className="text-2xl font-bold">
              {(data.nationalConsumption / 1000).toLocaleString()}k L
            </p>
            <div className="flex items-center mt-2 text-sm text-green-500">
              <TrendingDown className="h-4 w-4 mr-1" />
              <span>2.8% decrease from last month</span>
            </div>
          </div>
          <BarChart3 className="h-10 w-10 text-blue-500" />
        </div>
      </div>

      {/* Health Impact */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Health Impact</p>
            <p className="text-2xl font-bold">{data.healthImpact.reducedCases.toLocaleString()}</p>
            <p className="text-sm text-gray-500 mt-2">Estimated cases of diet-related diseases prevented</p>
          </div>
          <HeartPulse className="h-10 w-10 text-green-500" />
        </div>
      </div>

      {/* Economic Impact */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Economic Impact</p>
            <p className="text-2xl font-bold">${(data.economicImpact.savings / 1000000).toFixed(1)}M</p>
            <p className="text-sm text-gray-500 mt-2">In healthcare cost savings (annual)</p>
          </div>
          <TrendingUp className="h-10 w-10 text-blue-500" />
        </div>
      </div>

      {/* Regional Breakdown */}
      <div className="col-span-1 md:col-span-3">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium mb-4">Regional Consumption</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {data.regionalData.map((region) => (
              <div key={region.region} className="p-4 border rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-gray-600">{region.region}</p>
                    <p className="text-xl font-semibold">
                      {(region.consumption / 1000).toFixed(1)}k L
                    </p>
                  </div>
                  <div className={`flex items-center ${region.change < 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {region.change < 0 ? (
                      <TrendingDown className="h-4 w-4 mr-1" />
                    ) : (
                      <TrendingUp className="h-4 w-4 mr-1" />
                    )}
                    <span>{Math.abs(region.change)}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function GeographyTab({ data }: { data: typeof mockData }) {
  return (
    <Card className="p-6">
      <div className="flex flex-col space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <Title>Geographic Distribution</Title>
            <Text className="mt-1">Oil consumption by region (liters per month)</Text>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center">
              <div className="w-4 h-4 bg-[#FFEDA0] rounded-sm mr-1"></div>
              <span className="text-xs text-gray-500">Low</span>
            </div>
            <div className="w-8 h-1 bg-gradient-to-r from-[#FFEDA0] via-[#FEB24C] to-[#800026] rounded-full"></div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-[#800026] rounded-sm ml-1"></div>
              <span className="text-xs text-gray-500 ml-1">High</span>
            </div>
          </div>
        </div>
        
        <div className="h-[600px] w-full rounded-lg overflow-hidden border border-gray-200">
          <MapComponent data={{ regionalData: data.regionalData }} />
        </div>
        
        <div className="text-sm text-gray-500">
          <p>Click on a region to view detailed consumption data and trends.</p>
        </div>
      </div>
    </Card>
  );
}

function BehaviorTab({ data }: { data: any }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-medium mb-4">Behavioral Insights</h3>
      <div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
        <p className="text-gray-500">Behavioral analytics charts will be displayed here</p>
      </div>
    </div>
  );
}

function RewardsTab({ data }: { data: any }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-medium mb-4">Reward Program Analytics</h3>
      <div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
        <p className="text-gray-500">Reward program metrics and visualizations will be displayed here</p>
      </div>
    </div>
  );
}

function ComplianceTab({ data }: { data: any }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-medium mb-4">Compliance Monitoring</h3>
      <div className="space-y-6">
        <div>
          <p className="text-sm text-gray-600 mb-2">National Compliance Rate</p>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div 
              className="bg-green-500 h-4 rounded-full" 
              style={{ width: `${data.complianceRates.national}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            {data.complianceRates.national}% of target met
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries(data.complianceRates.regions).map(([region, rate]: [string, any]) => (
            <div key={region} className="p-4 border rounded-lg">
              <p className="text-sm font-medium capitalize mb-2">{region} Region</p>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-blue-500 h-3 rounded-full" 
                  style={{ width: `${rate}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                {rate}% compliance
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SettingsTab() {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-medium mb-6">Settings</h3>
      <div className="space-y-6">
        <div>
          <h4 className="text-sm font-medium mb-4">Notification Preferences</h4>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Email notifications</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">SMS alerts</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </div>
        
        <div className="pt-4 border-t">
          <label className="block text-sm font-medium text-gray-700 mb-2">Data Refresh Rate</label>
          <select className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500">
            <option>Real-time (15s)</option>
            <option>5 minutes</option>
            <option>15 minutes</option>
            <option>1 hour</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export default function PolicyDashboard() {
  const { user } = usePolicyMakerAuth();
  const [selectedTab, setSelectedTab] = useState<TabType>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user) return null;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'geography', label: 'Geographic View', icon: <MapPin className="h-4 w-4" /> },
    { id: 'behavior', label: 'Behavioral Insights', icon: <TrendingUp className="h-4 w-4" /> },
    { id: 'rewards', label: 'Reward Tracking', icon: <HeartPulse className="h-4 w-4" /> },
    { id: 'compliance', label: 'Compliance', icon: <AlertCircle className="h-4 w-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Oil Consumption Policy Dashboard</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">Welcome, {user.name}</span>
            <button className="p-2 text-gray-500 hover:text-gray-700">
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        {/* Tab Navigation */}
        <div className="flex space-x-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id as TabType)}
              className={`px-4 py-2 text-sm font-medium rounded-md ${
                selectedTab === tab.id
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center space-x-2">
                {tab.icon}
                <span>{tab.label}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        <div className="mt-6">
          {selectedTab === 'overview' && <OverviewTab data={mockData} />}
          {selectedTab === 'geography' && <GeographyTab data={mockData} />}
          {selectedTab === 'behavior' && <BehaviorTab data={mockData} />}
          {selectedTab === 'rewards' && <RewardsTab data={mockData} />}
          {selectedTab === 'compliance' && <ComplianceTab data={mockData} />}
          {selectedTab === 'settings' && <SettingsTab />}
        </div>
      </main>
    </div>
  );
}
