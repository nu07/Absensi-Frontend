export const AttendanceStatus = { PRESENT: "PRESENT", LATE: "LATE", ABSENT: "ABSENT", LEAVE: "LEAVE", HOLIDAY: "HOLIDAY" } as const;
export type AttendanceStatus = (typeof AttendanceStatus)[keyof typeof AttendanceStatus];

export const LeaveType = { SICK: "SICK", PERSONAL: "PERSONAL", ANNUAL: "ANNUAL", OTHER: "OTHER" } as const;
export type LeaveType = (typeof LeaveType)[keyof typeof LeaveType];

export const LeaveStatus = { PENDING: "PENDING", APPROVED: "APPROVED", REJECTED: "REJECTED" } as const;
export type LeaveStatus = (typeof LeaveStatus)[keyof typeof LeaveStatus];

export interface Role {
  id: number;
  name: string;
  level: number;
  description?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  phone?: string | null;
  photoUrl?: string | null;
  isActive: boolean;
  roleId: number;
  shiftId?: number | null;
  role: { id: number; name: string; level: number };
  shift?: { id: number; name: string } | null;
  createdAt: string;
}

export interface Shift {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  toleranceMinutes: number;
  defaultRoleId?: number | null;
  createdAt: string;
}

export interface Location {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  radius: number;
  createdAt: string;
}

export interface UserLocation {
  id: number;
  userId: number;
  locationId: number;
  radius: number | null;
  isActive: boolean;
  user: { id: number; name: string; email: string };
  location: Location;
}

export interface Schedule {
  id: number;
  userId: number;
  shiftId: number;
  date: string;
  isHoliday: boolean;
  notes?: string | null;
  user: { id: number; name: string; email: string; role: { name: string } };
  shift: Shift;
}

export interface Attendance {
  id: number;
  userId: number;
  scheduleId: number | null;
  checkInTime: string | null;
  checkOutTime: string | null;
  checkInPhoto?: string | null;
  checkOutPhoto?: string | null;
  checkInLat: number | null;
  checkInLng: number | null;
  checkOutLat: number | null;
  checkOutLng: number | null;
  status: AttendanceStatus;
  notes?: string | null;
  user: { id: number; name: string; email: string; role: { name: string } };
  schedule: Schedule | null;
}

export interface LeaveRequest {
  id: number;
  userId: number;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  approvedBy: number | null;
  approvedAt: string | null;
  createdAt: string;
  user?: { id: number; name: string; email: string; role: { name: string } };
  approver?: { id: number; name: string } | null;
}

export interface Holiday {
  id: number;
  name: string;
  date: string;
  isNational: boolean;
  createdAt: string;
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  token?: string;
  user?: {
    id: number;
    email: string;
    name: string;
    role: string;
    roleId: number;
    roleLevel: number;
    phone?: string | null;
    photoUrl?: string | null;
  };
}
