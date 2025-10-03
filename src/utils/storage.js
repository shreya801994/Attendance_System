// Local storage utilities for managing user data and attendance records

export const STORAGE_KEYS = {
  CURRENT_USER: 'currentUser',
  USERS: 'users',
  ATTENDANCE_RECORDS: 'attendanceRecords',
  STUDENTS: 'students'
};

// User management
export const saveUser = (user) => {
  try {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    return true;
  } catch (error) {
    console.error('Error saving user:', error);
    return false;
  }
};

export const getCurrentUser = () => {
  try {
    const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

export const clearCurrentUser = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    return true;
  } catch (error) {
    console.error('Error clearing current user:', error);
    return false;
  }
};

// Users database
export const getAllUsers = () => {
  try {
    const users = localStorage.getItem(STORAGE_KEYS.USERS);
    return users ? JSON.parse(users) : [];
  } catch (error) {
    console.error('Error getting users:', error);
    return [];
  }
};

export const addUser = (user) => {
  try {
    const users = getAllUsers();
    users.push(user);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    return true;
  } catch (error) {
    console.error('Error adding user:', error);
    return false;
  }
};

export const findUserByEmail = (email) => {
  const users = getAllUsers();
  return users.find(user => user.email === email);
};

// Attendance records
export const getAttendanceRecords = () => {
  try {
    const records = localStorage.getItem(STORAGE_KEYS.ATTENDANCE_RECORDS);
    return records ? JSON.parse(records) : [];
  } catch (error) {
    console.error('Error getting attendance records:', error);
    return [];
  }
};

export const saveAttendanceRecords = (records) => {
  try {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE_RECORDS, JSON.stringify(records));
    return true;
  } catch (error) {
    console.error('Error saving attendance records:', error);
    return false;
  }
};

export const addAttendanceRecord = (record) => {
  try {
    const records = getAttendanceRecords();
    records.push(record);
    return saveAttendanceRecords(records);
  } catch (error) {
    console.error('Error adding attendance record:', error);
    return false;
  }
};

export const getAttendanceForStudent = (studentId) => {
  const records = getAttendanceRecords();
  return records.filter(record => record.studentId === studentId);
};

export const getAttendanceForDate = (date) => {
  const records = getAttendanceRecords();
  return records.filter(record => record.date === date);
};

// Students data
export const getStudents = () => {
  try {
    const students = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    return students ? JSON.parse(students) : [];
  } catch (error) {
    console.error('Error getting students:', error);
    return [];
  }
};

export const saveStudents = (students) => {
  try {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    return true;
  } catch (error) {
    console.error('Error saving students:', error);
    return false;
  }
};

export const updateStudent = (studentId, updates) => {
  try {
    const students = getStudents();
    const index = students.findIndex(student => student.id === studentId);
    if (index !== -1) {
      students[index] = { ...students[index], ...updates };
      return saveStudents(students);
    }
    return false;
  } catch (error) {
    console.error('Error updating student:', error);
    return false;
  }
};

// Clear all data (for testing/development)
export const clearAllData = () => {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    return true;
  } catch (error) {
    console.error('Error clearing all data:', error);
    return false;
  }
};