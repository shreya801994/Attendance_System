// src/services/attendanceService.ts
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL;

// ✅ 1. Get all attendance of a student (across all subjects)
export const getAttendanceByStudent = async (studentId: number, startDate?: string, endDate?: string) => {
  const response = await axios.get(`${API_BASE_URL}/student/${studentId}`, {
    params: { startDate, endDate },
  });
  return response.data;
};

// ✅ 2. Get attendance of a specific subject (all students)
export const getAttendanceBySubject = async (subjectId: number, startDate?: string, endDate?: string) => {
  const response = await axios.get(`${API_BASE_URL}/subject/${subjectId}`, {
    params: { startDate, endDate },
  });
  return response.data;
};

// ✅ 3. Get attendance stats for all subjects of a student
export const getStudentStats = async (studentId: number) => {
  const response = await axios.get(`${API_BASE_URL}/student/${studentId}/subjects-stats`);
  return response.data;
};
