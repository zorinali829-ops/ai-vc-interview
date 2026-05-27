"use client";

import { useRef, useEffect } from "react";
import { User } from "lucide-react";

interface Props {
  stream: MediaStream | null;
}

export default function VideoFeed({ stream }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  if (!stream) {
    return (
      <div className="w-full aspect-video rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center">
        <User className="w-16 h-16 text-white/20" />
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      autoPlay
      muted
      playsInline
      className="w-full aspect-video rounded-3xl object-cover bg-black border border-white/10"
    />
  );
}