import { useState, useEffect } from "react";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Badge } from "../ui/badge";
import AttendanceCalendar from "../attendance/AttendanceCalendar";
import FaceRecognitionAttendance from "../attendance/FaceRecognitionAttendance";

import {
  Camera,
  Users,
  Calendar,
  Search,
  Download,
  BarChart3,
  User,
  Clock,
  TrendingUp,
} from "lucide-react";

import {
  getAttendanceBySubject,
  getStudentStats
} from "../../services/attendanceService";

import type {
  User as AppUser,
  Student,
  AttendanceRecord,
  DetectedStudent,
} from "../../types/attendance";

interface TeacherDashboardProps {
  user: AppUser;
}

export default function TeacherDashboard({ user }: TeacherDashboardProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [studentSubjectStats, setStudentSubjectStats] = useState<any[]>([]); // ✅ used in analytics
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "rollNumber" | "attendance">("name");

  /** ✅ Fetch attendance of subject from backend */
  useEffect(() => {
    async function fetchAttendanceFromBackend() {
      try {
        const subjectId = 1; // change dynamically as needed

        const response = await getAttendanceBySubject(subjectId);

        const backendData = response.data;

        const studentMap = new Map<number, Student>();

        backendData.forEach((rec: any) => {
          const studentId = rec.student_id;

          if (!studentMap.has(studentId)) {
            studentMap.set(studentId, {
              id: studentId,
              name: rec.student_name,
              rollNumber: rec.roll_number,
              email: "",
              totalClasses: 0,
              presentClasses: 0,
              attendancePercentage: 0,
            });
          }

          const student = studentMap.get(studentId)!;
          student.totalClasses += 1;
          if (rec.status === "present") student.presentClasses += 1;
        });

        const updatedStudents = Array.from(studentMap.values()).map((s) => ({
          ...s,
          attendancePercentage:
            s.totalClasses > 0
              ? Math.round((s.presentClasses / s.totalClasses) * 100)
              : 0,
        }));

        setStudents(updatedStudents);
      } catch (err) {
        console.error("Error fetching attendance:", err);
      }
    }

    fetchAttendanceFromBackend();
  }, []);

  /** ✅ Fetch subject-wise statistics for selected student */
  useEffect(() => {
    async function fetchStats() {
      if (!selectedStudent) return;

      try {
        const response = await getStudentStats(selectedStudent.id);
        setStudentSubjectStats(response.data);
      } catch (err) {
        console.error("Error fetching student subject stats:", err);
      }
    }

    fetchStats();
  }, [selectedStudent]);

  /** ✅ Update UI when face attendance marks */
  const handleAttendanceMarked = (detectedStudents: DetectedStudent[]) => {
    const today = new Date().toISOString().split("T")[0];
    const timestamp = new Date().toLocaleString();

    detectedStudents.forEach((student) => {
      setAttendanceRecords((prev) => [
        ...prev,
        { studentId: String(student.id), date: today, present: true, timestamp },
      ]);

      setStudents((prev) =>
        prev.map((s) =>
          s.id === student.id
            ? {
                ...s,
                presentClasses: s.presentClasses + 1,
                totalClasses: s.totalClasses + 1,
                attendancePercentage: Math.round(
                  ((s.presentClasses + 1) / (s.totalClasses + 1)) * 100
                ),
              }
            : s
        )
      );
    });
  };

  /** ✅ Search + sort logic */
  const filteredStudents = students
    .filter(
      (s) =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.rollNumber.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) =>
      sortBy === "name"
        ? a.name.localeCompare(b.name)
        : sortBy === "rollNumber"
        ? a.rollNumber.localeCompare(b.rollNumber)
        : b.attendancePercentage - a.attendancePercentage
    );

  const getAttendanceForStudent = (studentId: string) =>
    attendanceRecords.filter((record) => record.studentId === studentId);

  /** ✅ Overview Cards */
  const overallStats = {
    totalStudents: students.length,
    averageAttendance: students.length
      ? Math.round(
          students.reduce((sum, s) => sum + s.attendancePercentage, 0) /
            students.length
        )
      : 0,
    todayPresent: attendanceRecords.filter(
      (r) => r.date === new Date().toISOString().split("T")[0]
    ).length,
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-bold">Teacher Dashboard</h1>
      <p className="text-muted-foreground mb-6">Welcome back, {user.name}</p>

      {/* ✅ Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardContent className="p-6 flex items-center gap-3">
            <Users className="w-8 h-8 text-blue-600" />
            <div>
              <p className="text-2xl font-bold">{overallStats.totalStudents}</p>
              <p className="text-sm text-muted-foreground">Total Students</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-green-600" />
            <div>
              <p className="text-2xl font-bold">{overallStats.averageAttendance}%</p>
              <p className="text-sm text-muted-foreground">Average Attendance</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-3">
            <Clock className="w-8 h-8 text-purple-600" />
            <div>
              <p className="text-2xl font-bold">{overallStats.todayPresent}</p>
              <p className="text-sm text-muted-foreground">Present Today</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ✅ Tabs */}
      <Tabs defaultValue="camera" className="space-y-6">
        <TabsList className="grid grid-cols-3">
          <TabsTrigger value="camera"><Camera className="w-4 h-4 mr-2" /> Live Attendance</TabsTrigger>
          <TabsTrigger value="students"><Users className="w-4 h-4 mr-2" /> Students</TabsTrigger>
          <TabsTrigger value="analytics"><BarChart3 className="w-4 h-4 mr-2" /> Analytics</TabsTrigger>
        </TabsList>

        {/* ✅ Camera Tab */}
        <TabsContent value="camera">
          <FaceRecognitionAttendance subjectId={1} onAttendanceMarked={handleAttendanceMarked} />
        </TabsContent>

        {/* ✅ Students List */}
        <TabsContent value="students">
          <div className="space-y-6">

            <Card>
              <CardContent className="p-4 flex gap-4 items-center">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search students..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <Select
                  value={sortBy}
                  onValueChange={(val: "name" | "rollNumber" | "attendance") =>
                    setSortBy(val)
                  }
                >
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Sort" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name">Name</SelectItem>
                    <SelectItem value="rollNumber">Roll Number</SelectItem>
                    <SelectItem value="attendance">Attendance %</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline">
                  <Download className="w-4 h-4 mr-2" /> Export
                </Button>
              </CardContent>
            </Card>

            {filteredStudents.map((student) => (
              <Card key={student.id} className="hover:shadow-md transition">
                <CardContent className="p-4 flex justify-between items-center">

                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold">
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-medium">{student.name}</h3>
                      <p className="text-sm text-muted-foreground">{student.rollNumber}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-sm">{student.presentClasses}/{student.totalClasses} classes</p>
                      <Badge variant={student.attendancePercentage >= 75 ? "default" : "destructive"}>
                        {student.attendancePercentage}%
                      </Badge>
                    </div>
                    <Button variant="outline" onClick={() => setSelectedStudent(student)}>
                      View Details
                    </Button>
                  </div>

                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ✅ Analytics Tab */}
        <TabsContent value="analytics">
          {selectedStudent ? (
            <div className="space-y-6">

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  <h2 className="text-xl font-semibold">{selectedStudent.name}</h2>
                  <Badge variant="outline">{selectedStudent.rollNumber}</Badge>
                </div>
                <Button variant="outline" onClick={() => setSelectedStudent(null)}>
                  Back
                </Button>
              </div>

              {/* ✅ Subject-wise stats */}
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-4">Subject-Wise Attendance</h3>

                  {studentSubjectStats.map((sub: any) => (
                    <div key={sub.subject_id} className="flex justify-between py-2 border-b text-sm">
                      <span>{sub.subject_name} ({sub.subject_code})</span>
                      <span>{sub.attendance_percentage ?? 0}%</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* ✅ Calendar */}
              <AttendanceCalendar
                studentId={String(selectedStudent.id)}
                studentName={selectedStudent.name}
                attendanceData={getAttendanceForStudent(String(selectedStudent.id))}
                viewMode="teacher"
              />
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium">Select a student to view analytics</h3>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
