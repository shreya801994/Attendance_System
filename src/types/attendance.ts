// Centralized, shared types for attendance features

export type UserRole = 'teacher' | 'student';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  rollNumber?: string;
}

export interface Student {
  id: number; // unified to number
  name: string;
  rollNumber: string;
  email: string;
  totalClasses: number;
  presentClasses: number;
  attendancePercentage: number;
}

export interface AttendanceRecord {
  // Keep as string to avoid touching existing calendar component & storage shape
  studentId: string;
  date: string;
  present: boolean;
  timestamp?: string;
}

export interface DetectedStudent {
  id: number;             // <-- unified type (number)
  name?: string;
  rollNumber?: string;
  confidence?: number;
  timestamp?: Date;
}
