
import axios from "axios";
const API = "http://localhost:3000/api";

export const markAttendance = (studentId: number, subjectId: number, status: string) =>
  axios.post(`${API}/attendance/mark`, { studentId, subjectId, status });

export const getAttendanceStats = (studentId: number, subjectId: number) =>
  axios.get(`${API}/attendance/stats/${studentId}/${subjectId}`);

export const notifyShortage = (studentId: number, message: string) =>
  axios.post(`${API}/notification/send`, { studentId, message });
