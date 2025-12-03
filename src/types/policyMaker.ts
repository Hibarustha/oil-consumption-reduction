export interface PolicyMakerUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'analyst' | 'viewer';
  organization: string;
  region: string;
  lastLogin?: string;
  permissions: string[];
}

export interface PolicyDashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalAudits: number;
  avgOilConsumption: number;
  regions: {
    name: string;
    usage: number;
    trend: 'up' | 'down' | 'stable';
  }[];
  recentActivity: {
    id: string;
    type: string;
    description: string;
    timestamp: string;
  }[];
}

export interface PolicyReport {
  id: string;
  title: string;
  description: string;
  created: string;
  updated: string;
  status: 'draft' | 'published' | 'archived';
  data: any;
}
