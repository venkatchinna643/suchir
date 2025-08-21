export interface User {
  uid: string;
  email: string;
  role: 'admin' | 'employee';
}

export interface Profile {
  uid: string;
  email: string;
  fullName: string;
  phone?: string;
  unitId: string;
  departmentId: string;
  designation: string;
  joinDate: string;
  avatarUrl?: string;
  role: 'admin' | 'employee';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Unit {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
}

export interface AttendanceRecord {
  date: string; // YYYYMMDD format
  firstPunchAt?: string;
  lastPunchAt?: string;
  geo?: {
    lat: number;
    lng: number;
  };
  notes?: string;
  override?: {
    by: string;
    reason: string;
    at: string;
  };
}

export interface LeaveType {
  id: string;
  name: string;
  code: string;
  annualQuota: number;
}

export interface LeaveBalance {
  year: number;
  balance: number;
  consumed: number;
}

export interface Leave {
  id: string;
  uid: string;
  typeId: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approverId?: string;
  decidedAt?: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  attachments: string[];
  target: {
    unitIds?: string[];
    role?: 'admin' | 'employee';
  };
  createdBy: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorUid: string;
  action: string;
  entity: string;
  entityId: string;
  before?: any;
  after?: any;
  at: string;
}