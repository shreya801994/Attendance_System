import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import CameraFeed from '../attendance/CameraFeed';
import AttendanceCalendar from '../attendance/AttendanceCalendar';
import { 
  Camera, 
  Users, 
  Calendar, 
  Search, 
  Download, 
  BarChart3,
  User,
  Clock,
  TrendingUp
} from 'lucide-react';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'teacher' | 'student';
  rollNumber?: string;
}

interface Student {
  id: string;
  name: string;
  rollNumber: string;
  email: string;
  totalClasses: number;
  presentClasses: number;
  attendancePercentage: number;
}

interface AttendanceRecord {
  studentId: string;
  date: string;
  present: boolean;
  timestamp?: string;
}

interface DetectedStudent {
  id: string;
  name: string;
  rollNumber: string;
  confidence?: number;
  timestamp?: Date;
}

interface TeacherDashboardProps {
  user: User;
}

export default function TeacherDashboard({ user }: TeacherDashboardProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');

  // Mock data initialization
  useEffect(() => {
    const mockStudents: Student[] = [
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
      }
    ];
    setStudents(mockStudents);

    // Generate mock attendance records
    const records: AttendanceRecord[] = [];
    const today = new Date();
    
    mockStudents.forEach(student => {
      for (let i = 0; i < 30; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const isWeekend = date.getDay() === 0 || date.getDay() === 6;
        
        if (!isWeekend) {
          records.push({
            studentId: student.id,
            date: date.toISOString().split('T')[0],
            present: Math.random() > (1 - student.attendancePercentage / 100),
            timestamp: `${date.toLocaleDateString()} 09:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`
          });
        }
      }
    });
    
    setAttendanceRecords(records);
  }, []);

  const handleAttendanceMarked = (detectedStudents: DetectedStudent[]) => {
    const today = new Date().toISOString().split('T')[0];
    const timestamp = new Date().toLocaleString();
    
    const newRecords: AttendanceRecord[] = detectedStudents.map(student => ({
      studentId: student.id,
      date: today,
      present: true,
      timestamp: timestamp
    }));

    setAttendanceRecords(prev => {
      // Remove existing records for today for these students
      const filtered = prev.filter(record => 
        !(record.date === today && detectedStudents.some(s => s.id === record.studentId))
      );
      return [...filtered, ...newRecords];
    });

    // Update student statistics
    setStudents(prev => prev.map(student => {
      const detected = detectedStudents.find(s => s.id === student.id);
      if (detected) {
        const newPresentClasses = student.presentClasses + 1;
        const newTotalClasses = student.totalClasses + 1;
        return {
          ...student,
          presentClasses: newPresentClasses,
          totalClasses: newTotalClasses,
          attendancePercentage: Math.round((newPresentClasses / newTotalClasses) * 100)
        };
      }
      return student;
    }));
  };

  const filteredStudents = students
    .filter(student => 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'rollNumber':
          return a.rollNumber.localeCompare(b.rollNumber);
        case 'attendance':
          return b.attendancePercentage - a.attendancePercentage;
        default:
          return 0;
      }
    });

  const getAttendanceForStudent = (studentId: string) => {
    return attendanceRecords.filter(record => record.studentId === studentId);
  };

  const overallStats = {
    totalStudents: students.length,
    averageAttendance: Math.round(students.reduce((sum, s) => sum + s.attendancePercentage, 0) / students.length),
    todayPresent: attendanceRecords.filter(r => r.date === new Date().toISOString().split('T')[0] && r.present).length
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Teacher Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {user.name}</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Users className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{overallStats.totalStudents}</p>
                <p className="text-sm text-muted-foreground">Total Students</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{overallStats.averageAttendance}%</p>
                <p className="text-sm text-muted-foreground">Average Attendance</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Clock className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{overallStats.todayPresent}</p>
                <p className="text-sm text-muted-foreground">Present Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="camera" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="camera" className="flex items-center space-x-2">
            <Camera className="w-4 h-4" />
            <span>Live Attendance</span>
          </TabsTrigger>
          <TabsTrigger value="students" className="flex items-center space-x-2">
            <Users className="w-4 h-4" />
            <span>Students</span>
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center space-x-2">
            <BarChart3 className="w-4 h-4" />
            <span>Analytics</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="camera">
          <CameraFeed onAttendanceMarked={handleAttendanceMarked} />
        </TabsContent>

        <TabsContent value="students">
          <div className="space-y-6">
            {/* Search and Filter Controls */}
            <Card>
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search students by name or roll number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <Select value={sortBy} onValueChange={(value) => setSortBy(value)}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="name">Name</SelectItem>
                      <SelectItem value="rollNumber">Roll Number</SelectItem>
                      <SelectItem value="attendance">Attendance %</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" className="flex items-center space-x-2">
                    <Download className="w-4 h-4" />
                    <span>Export</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Students List */}
            <div className="grid gap-4">
              {filteredStudents.map((student) => (
                <Card key={student.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-medium">
                          {student.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-medium">{student.name}</h3>
                          <p className="text-sm text-muted-foreground">{student.rollNumber}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="text-sm font-medium">
                            {student.presentClasses}/{student.totalClasses} classes
                          </p>
                          <Badge 
                            variant={student.attendancePercentage >= 75 ? "default" : "destructive"}
                            className={student.attendancePercentage >= 75 ? "bg-green-100 text-green-800" : ""}
                          >
                            {student.attendancePercentage}%
                          </Badge>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedStudent(student)}
                        >
                          View Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          {selectedStudent ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <User className="w-5 h-5" />
                  <h2 className="text-xl font-semibold">{selectedStudent.name}</h2>
                  <Badge variant="outline">{selectedStudent.rollNumber}</Badge>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setSelectedStudent(null)}
                >
                  Back to Overview
                </Button>
              </div>
              
              <AttendanceCalendar
                studentId={selectedStudent.id}
                studentName={selectedStudent.name}
                attendanceData={getAttendanceForStudent(selectedStudent.id)}
                viewMode="teacher"
              />
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium mb-2">Select a Student</h3>
                <p className="text-muted-foreground">
                  Choose a student from the Students tab to view their detailed attendance analytics.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}