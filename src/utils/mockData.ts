// Mock data generators for development and testing

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  email: string;
  totalClasses: number;
  presentClasses: number;
  attendancePercentage: number;
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  role: 'teacher';
  department: string;
  subjects: string[];
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  present: boolean;
  timestamp?: string;
  method: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  totalClasses: number;
  attendedClasses: number;
  attendancePercentage: number;
}

export const generateMockStudents = (): Student[] => {
  return [
    {
      id: '1',
      name: 'Amit Sharma',
      rollNumber: '2021UGCS001',
      email: 'amit.sharma@iiitnr.edu.in',
      totalClasses: 45,
      presentClasses: 42,
      attendancePercentage: 93
    },
    {
      id: '2',
      name: 'Priya Patel',
      rollNumber: '2021UGCS002',
      email: 'priya.patel@iiitnr.edu.in',
      totalClasses: 45,
      presentClasses: 38,
      attendancePercentage: 84
    },
    {
      id: '3',
      name: 'Rohit Kumar',
      rollNumber: '2021UGCS003',
      email: 'rohit.kumar@iiitnr.edu.in',
      totalClasses: 45,
      presentClasses: 35,
      attendancePercentage: 78
    },
    {
      id: '4',
      name: 'Sneha Singh',
      rollNumber: '2021UGCS004',
      email: 'sneha.singh@iiitnr.edu.in',
      totalClasses: 45,
      presentClasses: 44,
      attendancePercentage: 98
    },
    {
      id: '5',
      name: 'Vikash Gupta',
      rollNumber: '2021UGCS005',
      email: 'vikash.gupta@iiitnr.edu.in',
      totalClasses: 45,
      presentClasses: 32,
      attendancePercentage: 71
    },
    {
      id: '6',
      name: 'Anita Verma',
      rollNumber: '2021UGCS006',
      email: 'anita.verma@iiitnr.edu.in',
      totalClasses: 45,
      presentClasses: 40,
      attendancePercentage: 89
    },
    {
      id: '7',
      name: 'Rahul Agarwal',
      rollNumber: '2021UGCS007',
      email: 'rahul.agarwal@iiitnr.edu.in',
      totalClasses: 45,
      presentClasses: 36,
      attendancePercentage: 80
    },
    {
      id: '8',
      name: 'Kavya Reddy',
      rollNumber: '2021UGCS008',
      email: 'kavya.reddy@iiitnr.edu.in',
      totalClasses: 45,
      presentClasses: 43,
      attendancePercentage: 96
    }
  ];
};

export const generateMockSubjects = (): Subject[] => {
  return [
    {
      id: '1',
      name: 'Data Structures & Algorithms',
      code: 'CS201',
      totalClasses: 42,
      attendedClasses: 38,
      attendancePercentage: 90
    },
    {
      id: '2',
      name: 'Database Management Systems',
      code: 'CS202',
      totalClasses: 38,
      attendedClasses: 34,
      attendancePercentage: 89
    },
    {
      id: '3',
      name: 'Computer Networks',
      code: 'CS203',
      totalClasses: 40,
      attendedClasses: 32,
      attendancePercentage: 80
    },
    {
      id: '4',
      name: 'Software Engineering',
      code: 'CS204',
      totalClasses: 36,
      attendedClasses: 33,
      attendancePercentage: 92
    },
    {
      id: '5',
      name: 'Operating Systems',
      code: 'CS205',
      totalClasses: 44,
      attendedClasses: 35,
      attendancePercentage: 80
    }
  ];
};

export const generateMockAttendanceRecords = (students: Student[], days: number = 30): AttendanceRecord[] => {
  const records: AttendanceRecord[] = [];
  const today = new Date();
  
  students.forEach(student => {
    for (let i = 0; i < days; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      
      if (!isWeekend) {
        const isPresent = Math.random() > (1 - student.attendancePercentage / 100);
        records.push({
          id: `${student.id}-${date.toISOString().split('T')[0]}`,
          studentId: student.id,
          date: date.toISOString().split('T')[0],
          present: isPresent,
          timestamp: isPresent 
            ? `${date.toLocaleDateString()} 09:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`
            : undefined,
          method: isPresent ? 'face_recognition' : 'absent'
        });
      }
    }
  });
  
  return records;
};

export const generateRandomDetectedStudents = (students: Student[], maxCount: number = 3): Student[] => {
  const shuffled = [...students].sort(() => 0.5 - Math.random());
  const count = Math.floor(Math.random() * maxCount) + 1;
  
  return shuffled.slice(0, count).map(student => ({
    ...student,
    confidence: Math.floor(Math.random() * 15) + 85, // 85-100% confidence
    timestamp: new Date()
  }));
};

export const generateMockTeachers = (): Teacher[] => {
  return [
    {
      id: 't1',
      name: 'Dr. Rajesh Kumar',
      email: 'rajesh.kumar@iiitnr.edu.in',
      role: 'teacher',
      department: 'Computer Science',
      subjects: ['CS201', 'CS203']
    },
    {
      id: 't2',
      name: 'Prof. Sunita Sharma',
      email: 'sunita.sharma@iiitnr.edu.in',
      role: 'teacher',
      department: 'Computer Science',
      subjects: ['CS202', 'CS204']
    }
  ];
};

// Initialize mock data in localStorage
export const initializeMockData = () => {
  const students = generateMockStudents();
  const teachers = generateMockTeachers();
  const attendanceRecords = generateMockAttendanceRecords(students);
  const subjects = generateMockSubjects();
  
  // Save to localStorage
  localStorage.setItem('students', JSON.stringify(students));
  localStorage.setItem('teachers', JSON.stringify(teachers));
  localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
  localStorage.setItem('subjects', JSON.stringify(subjects));
  
  // Create combined users array
  const users = [...students.map(s => ({ ...s, role: 'student' as const })), ...teachers];
  localStorage.setItem('users', JSON.stringify(users));
  
  return {
    students,
    teachers,
    attendanceRecords,
    subjects,
    users
  };
};