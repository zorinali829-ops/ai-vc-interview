"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import VideoFeed from "./VideoFeed";
import QuestionOverlay from "./QuestionOverlay";
import TranscriptPanel from "./TranscriptPanel";
import InterviewControls from "./InterviewControls";
import ListeningIndicator from "./ListeningIndicator";
import ThinkingIndicator from "./ThinkingIndicator";
import StatusBar from "./StatusBar";
import EndInterviewDialog from "./EndInterviewDialog";
import { useMediaStream } from "@/hooks/useMediaStream";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useInterview } from "@/hooks/useInterview";
import { useAIChat } from "@/hooks/useAIChat";
import ErrorDisplay from "@/components/shared/ErrorDisplay";
import LoadingSpinner from "@/components/shared/LoadingSpinner";

export default function InterviewRoom() {
  const router = useRouter();
  const {
    phase,
    transcript,
    startupDetails,
    persona,
    aiConfig,
    report,
    exchangeCount,
    error: interviewError,
    transition,
    setError,
    endInterview,
    addTranscriptItem,
    incrementExchange,
    setReport,
  } = useInterview();

  const { stream, error: mediaError } = useMediaStream();
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [isNewQuestion, setIsNewQuestion] = useState(false);
  const [showEndDialog, setShowEndDialog] = useState(false);
  const [textInput, setTextInput] = useState("");
  const openingStartedRef = useRef(false);
  const transcriptRef = useRef(transcript);
  transcriptRef.current = transcript;

  const { sendMessage, isLoading, error: aiError, retry } = useAIChat(aiConfig, startupDetails, persona);

  const generateAIResponse = useCallback(async (userText: string) => {
    if (!startupDetails || !persona || !aiConfig) return;

    transition("in-progress");

    const currentTranscript = transcriptRef.current;
    const result = await sendMessage("chat", [
      ...currentTranscript,
      { speaker: "user" as const, text: userText, time: Date.now() },
    ]);

    if (!result?.content) {
      setError("Failed to get AI response");
      return;
    }

    let content = result.content;
    if (content.includes("[END_INTERVIEW]")) {
      content = content.replace("[END_INTERVIEW]", "").trim();
      addTranscriptItem("ai", content);
      setCurrentQuestion(content);
      setIsNewQuestion(true);
      setTimeout(() => transition("ending"), 3000);
    } else {
      addTranscriptItem("ai", content);
      setCurrentQuestion(content);
      setIsNewQuestion(true);
    }
  }, [startupDetails, persona, aiConfig, sendMessage, addTranscriptItem, transition, setError]);

  const handleTextSubmit = useCallback((text: string) => {
    if (!text.trim() || isLoading) return;
    addTranscriptItem("user", text.trim());
    setTextInput("");
    incrementExchange();
    generateAIResponse(text.trim());
  }, [isLoading, addTranscriptItem, incrementExchange, generateAIResponse]);

  const handleSpeechFinal = useCallback((text: string) => {
    addTranscriptItem("user", text);
    incrementExchange();
    generateAIResponse(text);
  }, [addTranscriptItem, incrementExchange, generateAIResponse]);

  const speech = useSpeechRecognition(handleSpeechFinal);
  const useTextFallback = !speech.isSupported;

  // Opening flow
  useEffect(() => {
    if (phase === "opening" && !openingStartedRef.current && startupDetails && persona && aiConfig) {
      openingStartedRef.current = true;
      (async () => {
        const result = await sendMessage("opening", []);
        if (result?.content) {
          addTranscriptItem("ai", result.content);
          setCurrentQuestion(result.content);
          setIsNewQuestion(true);
          setTimeout(() => {
            transition("in-progress");
            if (!useTextFallback) speech.start();
          }, 1500);
        } else {
          setError("Failed to start interview. Check your API configuration.");
        }
      })();
    }
  }, [phase, startupDetails, persona, aiConfig]);

  // Ending flow
  useEffect(() => {
    if (phase !== "ending") return;
    speech.stop();

    (async () => {
      const closing = await sendMessage("chat", [
        ...transcriptRef.current,
        { speaker: "system" as const, text: "End the interview now. Give a brief closing remark and thank the founder.", time: Date.now() },
      ]);
      if (closing?.content) {
        addTranscriptItem("ai", closing.content);
        setCurrentQuestion(closing.content);
        setIsNewQuestion(true);
      }
      setTimeout(() => transition("scoring"), 2000);
    })();
  }, [phase]);

  // Scoring flow
  useEffect(() => {
    if (phase !== "scoring") return;
    (async () => {
      const result = await sendMessage("scoring", transcriptRef.current);
      if (result?.report) {
        setReport(result.report);
      } else {
        setError("Failed to generate report.");
      }
    })();
  }, [phase]);

  // Completed: navigate to report
  useEffect(() => {
    if (phase === "completed" && report) {
      router.push("/report");
    }
  }, [phase, report, router]);

  // Edge: if no config, redirect back
  useEffect(() => {
    if (!startupDetails || !persona || !aiConfig) {
      router.replace("/setup");
    }
  }, [startupDetails, persona, aiConfig, router]);

  // Media error
  useEffect(() => {
    if (mediaError) setError(mediaError);
  }, [mediaError, setError]);

  const handleToggleMic = () => {
    if (speech.isListening) speech.stop();
    else speech.start();
  };

  if (aiError || interviewError) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-8">
        <ErrorDisplay message={aiError || interviewError || "Unknown error"} onRetry={retry || (() => router.replace("/setup"))} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-8 max-w-4xl mx-auto">
      <StatusBar phase={phase} exchangeCount={exchangeCount} />

      <VideoFeed stream={stream} />

      {(phase === "opening" || phase === "in-progress" || phase === "ending") && (
        <>
          {isLoading ? (
            <ThinkingIndicator />
          ) : (
            <QuestionOverlay question={currentQuestion || "Get ready..."} isNew={isNewQuestion} />
          )}
        </>
      )}

      {phase === "scoring" && (
        <div className="flex flex-col items-center justify-center py-12">
          <LoadingSpinner text="Analyzing your interview..." />
        </div>
      )}

      {useTextFallback && phase === "in-progress" && !isLoading && (
        <div className="flex gap-3 max-w-xl mx-auto mt-4">
          <input
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && textInput.trim()) handleTextSubmit(textInput);
            }}
            placeholder="Type your answer..."
            className="flex-1 bg-black border border-white/10 rounded-xl p-4 text-white placeholder:text-white/30 focus:border-teal-500/50 focus:outline-none transition"
          />
          <button
            onClick={() => handleTextSubmit(textInput)}
            disabled={!textInput.trim() || isLoading}
            className="px-6 py-4 rounded-xl bg-teal-500 hover:bg-teal-400 disabled:opacity-40 disabled:cursor-not-allowed transition font-medium"
          >
            Send
          </button>
        </div>
      )}

      {!useTextFallback && (
        <ListeningIndicator interimText={speech.interimText} accumulatedText={speech.accumulatedText} isListening={speech.isListening} />
      )}

      {phase === "in-progress" && (
        <InterviewControls
          isListening={speech.isListening}
          onToggleMic={handleToggleMic}
          onEndInterview={() => setShowEndDialog(true)}
        />
      )}

      <TranscriptPanel items={transcript} />

      <EndInterviewDialog
        open={showEndDialog}
        onClose={() => setShowEndDialog(false)}
        onConfirm={() => { setShowEndDialog(false); endInterview(); }}
      />
    </div>
  );
}