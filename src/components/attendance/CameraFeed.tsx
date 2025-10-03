import { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Camera, Square, Play, Users, CheckCircle } from 'lucide-react';

interface Student {
  id: string;
  name: string;
  rollNumber: string;
  confidence?: number;
  timestamp?: Date;
}

interface CameraFeedProps {
  onAttendanceMarked: (students: Student[]) => void;
}

export default function CameraFeed({ onAttendanceMarked }: CameraFeedProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [detectedStudents, setDetectedStudents] = useState<Student[]>([]);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Mock student database for face recognition simulation
  const mockStudents: Student[] = [
    { id: '1', name: 'Amit Sharma', rollNumber: '2021UGCS001' },
    { id: '2', name: 'Priya Patel', rollNumber: '2021UGCS002' },
    { id: '3', name: 'Rohit Kumar', rollNumber: '2021UGCS003' },
    { id: '4', name: 'Sneha Singh', rollNumber: '2021UGCS004' },
    { id: '5', name: 'Vikash Gupta', rollNumber: '2021UGCS005' }
  ];

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 },
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setIsRecording(true);
      
      // Start mock face detection
      startMockDetection();
    } catch (error) {
      console.error('Error accessing camera:', error);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsRecording(false);
    setDetectedStudents([]);
  };

  const startMockDetection = () => {
    // Simulate face detection every 3-5 seconds
    const detectInterval = setInterval(() => {
      if (!isRecording) {
        clearInterval(detectInterval);
        return;
      }

      // Randomly detect 1-3 students
      const numDetected = Math.floor(Math.random() * 3) + 1;
      const detected: Student[] = [];
      
      for (let i = 0; i < numDetected; i++) {
        const randomStudent = mockStudents[Math.floor(Math.random() * mockStudents.length)];
        const confidence = 85 + Math.random() * 15; // 85-100% confidence
        
        // Check if student already detected
        if (!detected.find(s => s.id === randomStudent.id)) {
          detected.push({
            ...randomStudent,
            confidence: Math.round(confidence),
            timestamp: new Date()
          });
        }
      }
      
      setDetectedStudents(prev => {
        const newDetected = [...prev];
        detected.forEach(student => {
          if (!newDetected.find(s => s.id === student.id)) {
            newDetected.push(student);
          }
        });
        return newDetected;
      });
    }, 3000 + Math.random() * 2000);

    return detectInterval;
  };

  const markAttendance = () => {
    if (detectedStudents.length > 0) {
      onAttendanceMarked(detectedStudents);
      setDetectedStudents([]);
    }
  };

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Camera className="w-5 h-5" />
            <span>Live Camera Feed</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: '4/3' }}>
              {isRecording ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white">
                  <div className="text-center">
                    <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>Camera not active</p>
                    <p className="text-sm opacity-75">Click start to begin attendance tracking</p>
                  </div>
                </div>
              )}
              
              {/* Recording indicator */}
              {isRecording && (
                <div className="absolute top-4 left-4 flex items-center space-x-2 bg-red-600 text-white px-3 py-1 rounded-full text-sm">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  <span>LIVE</span>
                </div>
              )}
            </div>

            <div className="flex space-x-4">
              {!isRecording ? (
                <Button onClick={startCamera} className="flex items-center space-x-2">
                  <Play className="w-4 h-4" />
                  <span>Start Camera</span>
                </Button>
              ) : (
                <Button onClick={stopCamera} variant="destructive" className="flex items-center space-x-2">
                  <Square className="w-4 h-4" />
                  <span>Stop Camera</span>
                </Button>
              )}
              
              {detectedStudents.length > 0 && (
                <Button 
                  onClick={markAttendance}
                  className="flex items-center space-x-2"
                  variant="default"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Mark Attendance ({detectedStudents.length})</span>
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detected Students */}
      {detectedStudents.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Detected Students</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {detectedStudents.map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg"
                >
                  <div>
                    <p className="font-medium">{student.name}</p>
                    <p className="text-sm text-muted-foreground">{student.rollNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-green-600">
                      {student.confidence}% match
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {student.timestamp?.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}