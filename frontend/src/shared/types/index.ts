export type Role = 'ADMIN' | 'ASSET_MANAGER' | 'DEPARTMENT_HEAD' | 'EMPLOYEE';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: string;
  departmentId?: string | null;
  department?: { id: string; name: string } | null;
}

export interface Department {
  id: string;
  name: string;
  status: string;
  headId?: string | null;
  parentId?: string | null;
  head?: { id: string; name: string; email?: string } | null;
  parent?: { id: string; name: string } | null;
  _count?: { members: number };
}

export interface AssetCategory {
  id: string;
  name: string;
  status: string;
  customFields?: string | null;
}

export interface Asset {
  id: string;
  name: string;
  tag: string;
  serialNumber?: string | null;
  categoryId: string;
  category: AssetCategory;
  acquisitionDate?: string | null;
  acquisitionCost?: number | null;
  condition: string;
  location?: string | null;
  isBookable: boolean;
  status: string;
  photoUrl?: string | null;
  allocations?: Allocation[];
  maintenanceRequests?: MaintenanceRequest[];
}

export interface Allocation {
  id: string;
  assetId: string;
  asset: Asset;
  employeeId?: string | null;
  employee?: { id: string; name: string; email?: string } | null;
  departmentId?: string | null;
  department?: { id: string; name: string } | null;
  allocatedAt: string;
  expectedReturnDate?: string | null;
  returnedAt?: string | null;
  status: string;
  conditionNotes?: string | null;
}

export interface TransferRequest {
  id: string;
  assetId: string;
  asset: Asset;
  fromUser: { id: string; name: string; email?: string };
  toUser: { id: string; name: string; email?: string };
  status: string;
  notes?: string | null;
  approvedBy?: { id: string; name: string } | null;
  createdAt: string;
}

export interface Booking {
  id: string;
  assetId: string;
  asset: { id: string; name: string; tag: string; location?: string | null };
  user: { id: string; name: string; email?: string };
  startTime: string;
  endTime: string;
  status: string;
  notes?: string | null;
}

export interface MaintenanceRequest {
  id: string;
  assetId: string;
  asset: Asset;
  raisedBy: { id: string; name: string; email?: string };
  description: string;
  priority: string;
  status: string;
  photoUrl?: string | null;
  approvedBy?: { id: string; name: string } | null;
  technician?: { id: string; name: string } | null;
  resolutionNotes?: string | null;
  createdAt: string;
}

export interface AuditCycle {
  id: string;
  name: string;
  scope: string;
  startDate: string;
  endDate: string;
  status: string;
  createdBy: { id: string; name: string };
  assignments: { auditor: { id: string; name: string; email?: string } }[];
  results?: AuditResult[];
  _count?: { results: number };
}

export interface AuditResult {
  id: string;
  assetId: string;
  asset: Asset;
  auditor: { id: string; name: string };
  status?: string | null;
  notes?: string | null;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  link?: string | null;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  details?: string | null;
  createdAt: string;
  user?: { id: string; name: string; email: string; role: string } | null;
}

export interface DashboardData {
  kpis: {
    assetsAvailable: number;
    assetsAllocated: number;
    maintenanceToday: number;
    activeBookings: number;
    pendingTransfers: number;
    upcomingReturnsCount: number;
    overdueReturnsCount: number;
  };
  upcomingReturns: Allocation[];
  overdueReturns: Allocation[];
  recentAllocations: Allocation[];
  recentMaintenance: MaintenanceRequest[];
}
