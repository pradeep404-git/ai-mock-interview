"use client";

import { useEffect, useRef, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Video, VideoOff } from 'lucide-react';

const WebcamFeed = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    const enableWebcam = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing webcam:", err);
        setError("Could not access webcam. Please check permissions and try again.");
      }
    };

    enableWebcam();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <Card className="overflow-hidden shadow-lg">
      <CardContent className="p-0">
        <div className="relative aspect-video bg-muted flex items-center justify-center">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          {error && (
            <div className="absolute inset-0 flex items-center justify-center p-4 bg-black/50">
              <Alert variant="destructive" className="max-w-sm">
                <VideoOff className="h-4 w-4" />
                <AlertTitle>Webcam Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </div>
          )}
           {!error && (
            <div className="absolute bottom-2 left-2 bg-black/50 text-white p-2 rounded-lg flex items-center gap-2">
                <Video className="w-5 h-5 text-green-400" />
                <span className="text-sm font-medium">Live</span>
            </div>
           )}
        </div>
      </CardContent>
    </Card>
  );
};

export default WebcamFeed;
