"use client";

import { useRouter } from "next/navigation";
import FeedbackReport from "@/components/report/FeedbackReport";
import AppShell from "@/components/layout/AppShell";
import { useInterview } from "@/hooks/useInterview";
import { useConversation } from "@/hooks/useConversation";

export default function ReportPage() {
  const router = useRouter();
  const { report, resetInterview } = useInterview();
  const { messages } = useConversation();

  if (!report) {
    return (
      <AppShell>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center space-y-4">
            <p className="text-white/50">No report found.</p>
            <button
              onClick={() => router.replace("/setup")}
              className="px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 font-medium transition"
            >
              Start an Interview
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  const handleNewInterview = () => {
    resetInterview();
    router.push("/setup");
  };

  return (
    <AppShell>
      <FeedbackReport
        report={report}
        transcript={messages}
        onNewInterview={handleNewInterview}
      />
    </AppShell>
  );
}