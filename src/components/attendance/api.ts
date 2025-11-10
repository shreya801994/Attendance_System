import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const markAttendance = (studentId: number, subjectId: number, status: string) =>
  axios.post(`${API_BASE_URL}/api/attendance/mark`, {
    studentId,
    subjectId,
    status,
  });

export const getAttendanceStats = (studentId: number, subjectId: number) =>
  axios.get(`${API_BASE_URL}/api/attendance/stats/${studentId}/${subjectId}`);

export const notifyShortage = (studentId: number, message: string) =>
  axios.post(`${API_BASE_URL}/api/notification/send`, {
    studentId,
    message,
  });
