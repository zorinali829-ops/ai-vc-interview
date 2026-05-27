"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import LoadingSpinner from "@/components/shared/LoadingSpinner";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/setup");
  }, [router]);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <LoadingSpinner text="Loading VentureAI..." />
    </div>
  );
}