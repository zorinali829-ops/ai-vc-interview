"use client";

import ErrorDisplay from "@/components/shared/ErrorDisplay";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-8">
      <ErrorDisplay message={error.message || "Something went wrong"} onRetry={reset} />
    </div>
  );
}