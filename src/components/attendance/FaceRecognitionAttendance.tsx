import { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import axios from "axios";

import type { DetectedStudent } from "../../types/attendance";

interface FaceRecognitionAttendanceProps {
  subjectId: number;
  onAttendanceMarked?: (detected: DetectedStudent[]) => void;
}

export default function FaceRecognitionAttendance({
  subjectId,
  onAttendanceMarked,
}: FaceRecognitionAttendanceProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const [message, setMessage] = useState("");
  const [isReady, setIsReady] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);

  /** ✅ Load Face API model once */
  useEffect(() => {
    async function loadModels() {
      try {
        await Promise.all([
          faceapi.nets.ssdMobilenetv1.loadFromUri("/models"),
          faceapi.nets.faceLandmark68Net.loadFromUri("/models"),
          faceapi.nets.faceRecognitionNet.loadFromUri("/models"),
        ]);
        setIsReady(true);
      } catch (error) {
        console.error("Failed to load face recognition models:", error);
      }
    }

    loadModels();
  }, []);

  /** ✅ Start webcam */
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;
      setMessage("Camera started. Look at the camera to scan your face.");
    } catch (err) {
      setMessage("❌ Unable to access camera");
      console.error("Camera access error:", err);
    }
  };

  /** ✅ Send attendance request to backend */
  const markAttendanceToBackend = async (studentId: number) => {
    try {
      const res = await axios.post("http://localhost:3000/api/attendance/mark", {
        studentId,
        subjectId,
        status: "present",
      });

      return res.data;
    } catch (err: any) {
      console.error("Error marking attendance:", err);
      throw err.response?.data || err;
    }
  };

  /** ✅ Detect face → mark attendance */
  const detectFace = async () => {
    if (!videoRef.current) return;

    setIsDetecting(true);

    const result = await faceapi
      .detectSingleFace(videoRef.current)
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!result) {
      setMessage("❌ No face detected. Try again.");
      setIsDetecting(false);
      return;
    }

    // 🌟 TODO — Replace with real recognition logic
    const detectedStudentId = 1; // temporary placeholder for demo

    try {
      await markAttendanceToBackend(detectedStudentId); // ✅ Send to backend

      setMessage("✅ Attendance Marked!");

      onAttendanceMarked?.([
        {
          id: detectedStudentId,
          confidence: 1.0,
          timestamp: new Date(),
        },
      ]);
    } catch (err: any) {
      setMessage("❌ Failed to mark attendance");
      console.error(err);
    }

    setIsDetecting(false);
  };

  return (
    <div className="p-4 border rounded-lg bg-gray-50">
      <h2 className="font-bold text-xl mb-3">Face Recognition Attendance</h2>

      {!isReady ? (
        <p>Loading face recognition model...</p>
      ) : (
        <>
          <video ref={videoRef} autoPlay muted className="w-80 h-60 border rounded-md" />

          <div className="flex gap-3 mt-3">
            <button
              onClick={startCamera}
              className="bg-blue-600 text-white px-4 py-2 rounded-md"
            >
              Start Camera
            </button>

            <button
              onClick={detectFace}
              disabled={!isReady || isDetecting}
              className="bg-green-600 text-white px-4 py-2 rounded-md"
            >
              {isDetecting ? "Scanning..." : "Scan & Mark Attendance"}
            </button>
          </div>

          <p className="mt-3 text-green-600">{message}</p>
        </>
      )}
    </div>
  );
}
