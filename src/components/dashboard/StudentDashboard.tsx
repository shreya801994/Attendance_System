import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import AttendanceCalendar from '../attendance/AttendanceCalendar';
import { 
  Calendar, 
  TrendingUp, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  User,
  GraduationCap
} from 'lucide-react';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'teacher' | 'student';
  rollNumber?: string;
}

interface AttendanceRecord {
  date: string;
  present: boolean;
  timestamp?: string;
}

interface Subject {
  id: string;
  name: string;
  totalClasses: number;
  attendedClasses: number;
  attendancePercentage: number;
}

interface StudentDashboardProps {
  user: User;
}

export default function StudentDashboard({ user }: StudentDashboardProps) {
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  useEffect(() => {
    // Mock attendance data for the student
    const mockRecords: AttendanceRecord[] = [];
    const today = new Date();
    
    // Generate 30 days of mock attendance data
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      
      if (!isWeekend) {
        const isPresent = Math.random() > 0.15; // 85% attendance rate
        mockRecords.push({
          date: date.toISOString().split('T')[0],
          present: isPresent,
          timestamp: isPresent 
            ? `${date.toLocaleDateString()} 09:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}` 
            : undefined
        });
      }
    }
    
    setAttendanceRecords(mockRecords);

    // Mock subjects data
    const mockSubjects: Subject[] = [
      {
        id: '1',
        name: 'Data Structures & Algorithms',
        totalClasses: 42,
        attendedClasses: 38,
        attendancePercentage: 90
      },
      {
        id: '2',
        name: 'Database Management Systems',
        totalClasses: 38,
        attendedClasses: 34,
        attendancePercentage: 89
      },
      {
        id: '3',
        name: 'Computer Networks',
        totalClasses: 40,
        attendedClasses: 32,
        attendancePercentage: 80
      },
      {
        id: '4',
        name:'Introduction to Robotics',
        totalClasses: 36,
        attendedClasses: 33,
        attendancePercentage: 92
      },
      {
        id: '5',
        name: 'Operating Systems',
        totalClasses: 44,
        attendedClasses: 35,
        attendancePercentage: 80
      }
    ];
    
    setSubjects(mockSubjects);
  }, []);

  // Calculate overall statistics
  const totalClasses = attendanceRecords.length;
  const presentClasses = attendanceRecords.filter(record => record.present).length;
  const overallAttendance = totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 0;
  const averageSubjectAttendance = Math.round(
    subjects.reduce((sum, subject) => sum + subject.attendancePercentage, 0) / subjects.length
  );

  // Check attendance requirement (75% minimum)
  const isAttendanceAdequate = overallAttendance >= 75;
  const classesNeededFor75 = Math.max(0, Math.ceil((0.75 * totalClasses) - presentClasses));

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
  };

  const getAttendanceStatus = () => {
    if (overallAttendance >= 90) return { color: 'text-green-600', icon: CheckCircle, text: 'Excellent' };
    if (overallAttendance >= 75) return { color: 'text-blue-600', icon: TrendingUp, text: 'Good' };
    return { color: 'text-red-600', icon: AlertTriangle, text: 'Below Requirement' };
  };

  const status = getAttendanceStatus();
  const StatusIcon = status.icon;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">My Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {user.name.toUpperCase()}</p>
        <p className="text-sm text-muted-foreground">Roll Number: {user.rollNumber}</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <StatusIcon className={`w-8 h-8 ${status.color}`} />
              <div>
                <p className="text-2xl font-bold">{overallAttendance}%</p>
                <p className="text-sm text-muted-foreground">Overall Attendance</p>
                <Badge 
                  variant={isAttendanceAdequate ? "default" : "destructive"}
                  className={`text-xs mt-1 ${isAttendanceAdequate ? "bg-green-100 text-green-800" : ""}`}
                >
                  {status.text}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{presentClasses}</p>
                <p className="text-sm text-muted-foreground">Classes Attended</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Clock className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{totalClasses}</p>
                <p className="text-sm text-muted-foreground">Total Classes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <GraduationCap className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{averageSubjectAttendance}%</p>
                <p className="text-sm text-muted-foreground">Subject Average</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Attendance Warning */}
      {!isAttendanceAdequate && (
        <Card className="mb-6 border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <div>
                <h3 className="font-medium text-red-800">Attendance Below Requirement</h3>
                <p className="text-sm text-red-700">
                  Your attendance is {overallAttendance}%. You need to attend the next{' '}
                  {classesNeededFor75} classes to meet the 75% requirement.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Calendar */}
        <div className="space-y-6">
          <AttendanceCalendar
            studentId={user.id}
            studentName={user.name}
            attendanceData={attendanceRecords}
            onDateSelect={handleDateSelect}
            viewMode="student"
          />
        </div>

        {/* Subject-wise Attendance */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <GraduationCap className="w-5 h-5" />
                <span>Subject-wise Attendance</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {subjects.map((subject) => (
                <div key={subject.id} className="p-4 border border-border rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-sm">{subject.name}</h4>
                    <Badge 
                      variant={subject.attendancePercentage >= 75 ? "default" : "destructive"}
                      className={`text-xs ${subject.attendancePercentage >= 75 ? "bg-green-100 text-green-800" : ""}`}
                    >
                      {subject.attendancePercentage}%
                    </Badge>
                  </div>
                  
                  <div className="text-sm text-muted-foreground mb-2">
                    {subject.attendedClasses} / {subject.totalClasses} classes
                  </div>
                  
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        subject.attendancePercentage >= 75 ? 'bg-green-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${subject.attendancePercentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="w-5 h-5" />
                <span>Recent Activity</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {attendanceRecords
                  .slice(0, 5)
                  .map((record, index) => {
                    const date = new Date(record.date);
                    return (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="text-sm font-medium">
                            {date.toLocaleDateString('en-US', { 
                              weekday: 'short', 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </p>
                          {record.timestamp && (
                            <p className="text-xs text-muted-foreground">
                              {record.timestamp}
                            </p>
                          )}
                        </div>
                        <Badge 
                          variant={record.present ? "default" : "destructive"}
                          className={`text-xs ${record.present ? "bg-green-100 text-green-800" : ""}`}
                        >
                          {record.present ? 'Present' : 'Absent'}
                        </Badge>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}