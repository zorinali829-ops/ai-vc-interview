"use client";

import { InterviewProvider } from "@/hooks/useInterview";

export default function Providers({ children }: { children: React.ReactNode }) {
  return <InterviewProvider>{children}</InterviewProvider>;
}