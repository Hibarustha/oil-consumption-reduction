// Mock data service for analytics
export interface ConsumptionData {
  id: string;
  region: string;
  state: string;
  district: string;
  currentMonth: number;
  previousMonth: number;
  yoyChange: number;
  target: number;
  lastUpdated: string;
}

export interface RegionalConsumption {
  region: string;
  current: number;
  previous: number;
  change: number;
  target: number;
}

// Mock data for demonstration
const mockConsumptionData: ConsumptionData[] = [
  {
    id: '1',
    region: 'North',
    state: 'Delhi',
    district: 'New Delhi',
    currentMonth: 12500,
    previousMonth: 12800,
    yoyChange: -2.34,
    target: 10000,
    lastUpdated: new Date().toISOString()
  },
  // Add more mock data as needed
];

export const fetchConsumptionData = async (): Promise<ConsumptionData[]> => {
  // In a real app, this would be an API call
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockConsumptionData), 500);
  });
};

export const fetchRegionalConsumption = async (): Promise<RegionalConsumption[]> => {
  // Mock data for regional consumption
  return [
    {
      region: 'North',
      current: 45000,
      previous: 48000,
      change: -6.25,
      target: 40000
    },
    {
      region: 'South',
      current: 38000,
      previous: 40000,
      change: -5.0,
      target: 35000
    },
    {
      region: 'East',
      current: 32000,
      previous: 35000,
      change: -8.57,
      target: 30000
    },
    {
      region: 'West',
      current: 42000,
      previous: 45000,
      change: -6.67,
      target: 40000
    }
  ];
};

export const generateReport = async (type: 'pdf' | 'csv' = 'pdf'): Promise<Blob> => {
  // In a real app, this would generate and return a report
  return new Promise((resolve) => {
    const content = type === 'csv' 
      ? 'Region,Current,Previous,Change,Target\n' +
        'North,45000,48000,-6.25,40000\n' +
        'South,38000,40000,-5.0,35000\n' +
        'East,32000,35000,-8.57,30000\n' +
        'West,42000,45000,-6.67,40000'
      : 'PDF_REPORT_CONTENT';
    
    const blob = new Blob([content], { type: type === 'csv' ? 'text/csv' : 'application/pdf' });
    setTimeout(() => resolve(blob), 1000);
  });
};
