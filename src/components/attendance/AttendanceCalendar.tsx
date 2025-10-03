import { useState } from 'react';
import { Calendar } from '../ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { CalendarDays, Users, CheckCircle, XCircle } from 'lucide-react';

interface AttendanceRecord {
  date: string;
  present: boolean;
  timestamp?: string;
}

interface AttendanceCalendarProps {
  studentId?: string;
  studentName?: string;
  attendanceData: AttendanceRecord[];
  onDateSelect?: (date: Date) => void;
  viewMode?: 'student' | 'teacher';
}

export default function AttendanceCalendar({ 
  studentId, 
  studentName, 
  attendanceData, 
  onDateSelect,
  viewMode = 'student'
}: AttendanceCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // Convert attendance data to a map for quick lookup
  const attendanceMap = new Map(
    attendanceData.map(record => [record.date, record])
  );

  // Get attendance for selected date
  const selectedDateAttendance = attendanceMap.get(
    selectedDate.toISOString().split('T')[0]
  );

  // Calculate attendance statistics
  const totalDays = attendanceData.length;
  const presentDays = attendanceData.filter(record => record.present).length;
  const attendancePercentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date);
      onDateSelect?.(date);
    }
  };

  return (
    <div className="space-y-6">
      {/* Statistics Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CalendarDays className="w-5 h-5" />
            <span>
              {viewMode === 'student' ? 'My Attendance' : `${studentName}'s Attendance`}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{totalDays}</div>
              <div className="text-sm text-muted-foreground">Total Days</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{presentDays}</div>
              <div className="text-sm text-muted-foreground">Present</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{attendancePercentage}%</div>
              <div className="text-sm text-muted-foreground">Attendance</div>
            </div>
          </div>
          
          <div className="mt-4 flex items-center justify-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-500 rounded-full"></div>
              <span className="text-sm">Present</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-red-500 rounded-full"></div>
              <span className="text-sm">Absent</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calendar */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance Calendar</CardTitle>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleDateSelect}
            className="rounded-md border"
            modifiers={{
              present: (date: Date) => {
                const dateStr = date.toISOString().split('T')[0];
                const attendance = attendanceMap.get(dateStr);
                return attendance?.present === true;
              },
              absent: (date: Date) => {
                const dateStr = date.toISOString().split('T')[0];
                const attendance = attendanceMap.get(dateStr);
                return attendance?.present === false;
              }
            }}
            modifiersStyles={{
              present: { 
                backgroundColor: '#22c55e',
                color: 'white',
                fontWeight: 'bold'
              },
              absent: { 
                backgroundColor: '#ef4444',
                color: 'white',
                fontWeight: 'bold'
              }
            }}
          />
        </CardContent>
      </Card>

      {/* Selected Date Details */}
      {selectedDateAttendance && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CalendarDays className="w-5 h-5" />
              <span>
                {selectedDate.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              {selectedDateAttendance.present ? (
                <>
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <div>
                    <Badge variant="default" className="bg-green-100 text-green-800">
                      Present
                    </Badge>
                    {selectedDateAttendance.timestamp && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Marked at: {selectedDateAttendance.timestamp}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <XCircle className="w-6 h-6 text-red-600" />
                  <div>
                    <Badge variant="destructive">Absent</Badge>
                    <p className="text-sm text-muted-foreground mt-1">
                      No attendance recorded
                    </p>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}