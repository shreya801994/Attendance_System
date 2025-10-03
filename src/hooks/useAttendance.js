import { useState, useEffect } from 'react';
import { 
  getAttendanceRecords, 
  saveAttendanceRecords, 
  getAttendanceForStudent, 
  getAttendanceForDate 
} from '../utils/storage';

export const useAttendance = (studentId = null) => {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Load attendance records
  useEffect(() => {
    loadAttendanceRecords();
  }, [studentId]);

  const loadAttendanceRecords = () => {
    try {
      setIsLoading(true);
      const records = studentId 
        ? getAttendanceForStudent(studentId)
        : getAttendanceRecords();
      setAttendanceRecords(records);
      setError('');
    } catch (err) {
      setError('Failed to load attendance records');
      console.error('Error loading attendance:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const markAttendance = (studentIds, date = null, timestamp = null) => {
    try {
      const attendanceDate = date || new Date().toISOString().split('T')[0];
      const attendanceTime = timestamp || new Date().toLocaleString();
      
      const newRecords = studentIds.map(id => ({
        id: `${id}-${attendanceDate}-${Date.now()}`,
        studentId: id,
        date: attendanceDate,
        present: true,
        timestamp: attendanceTime,
        method: 'face_recognition'
      }));

      // Get existing records
      const allRecords = getAttendanceRecords();
      
      // Remove any existing records for the same students on the same date
      const filteredRecords = allRecords.filter(record => 
        !(record.date === attendanceDate && studentIds.includes(record.studentId))
      );
      
      // Add new records
      const updatedRecords = [...filteredRecords, ...newRecords];
      
      // Save to storage
      saveAttendanceRecords(updatedRecords);
      
      // Update local state
      if (studentId) {
        const studentRecords = updatedRecords.filter(r => r.studentId === studentId);
        setAttendanceRecords(studentRecords);
      } else {
        setAttendanceRecords(updatedRecords);
      }

      return { success: true, records: newRecords };
    } catch (err) {
      setError('Failed to mark attendance');
      console.error('Error marking attendance:', err);
      return { success: false, error: 'Failed to mark attendance' };
    }
  };

  const updateAttendance = (recordId, updates) => {
    try {
      const allRecords = getAttendanceRecords();
      const recordIndex = allRecords.findIndex(r => r.id === recordId);
      
      if (recordIndex === -1) {
        throw new Error('Record not found');
      }
      
      allRecords[recordIndex] = { ...allRecords[recordIndex], ...updates };
      saveAttendanceRecords(allRecords);
      
      // Update local state
      loadAttendanceRecords();
      
      return { success: true };
    } catch (err) {
      setError('Failed to update attendance');
      console.error('Error updating attendance:', err);
      return { success: false, error: 'Failed to update attendance' };
    }
  };

  const deleteAttendance = (recordId) => {
    try {
      const allRecords = getAttendanceRecords();
      const filteredRecords = allRecords.filter(r => r.id !== recordId);
      saveAttendanceRecords(filteredRecords);
      
      // Update local state
      loadAttendanceRecords();
      
      return { success: true };
    } catch (err) {
      setError('Failed to delete attendance');
      console.error('Error deleting attendance:', err);
      return { success: false, error: 'Failed to delete attendance' };
    }
  };

  const getAttendanceStats = () => {
    const totalDays = attendanceRecords.length;
    const presentDays = attendanceRecords.filter(record => record.present).length;
    const absentDays = totalDays - presentDays;
    const attendancePercentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;
    
    return {
      totalDays,
      presentDays,
      absentDays,
      attendancePercentage,
      isAdequate: attendancePercentage >= 75
    };
  };

  const getAttendanceForDateRange = (startDate, endDate) => {
    return attendanceRecords.filter(record => {
      const recordDate = new Date(record.date);
      return recordDate >= startDate && recordDate <= endDate;
    });
  };

  const getRecentAttendance = (limit = 5) => {
    return attendanceRecords
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, limit);
  };

  return {
    attendanceRecords,
    isLoading,
    error,
    markAttendance,
    updateAttendance,
    deleteAttendance,
    getAttendanceStats,
    getAttendanceForDateRange,
    getRecentAttendance,
    refreshAttendance: loadAttendanceRecords
  };
};