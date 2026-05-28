"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { INTERVIEW_CONFIG } from "@/config/interview";

interface SpeechRecognitionHook {
  isListening: boolean;
  interimText: string;
  accumulatedText: string;
  start: () => void;
  stop: () => void;
  isSupported: boolean;
  error: string | null;
}

export function useSpeechRecognition(onSpeechFinal: (text: string) => void): SpeechRecognitionHook {
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [accumulatedText, setAccumulatedText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const finalBuffer = useRef("");
  const silenceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onSpeechFinalRef = useRef(onSpeechFinal);
  onSpeechFinalRef.current = onSpeechFinal;
  const isListeningRef = useRef(false);

  const isSupported =
    typeof window !== "undefined" &&
    !!((window as any).webkitSpeechRecognition || (window as any).SpeechRecognition);

  useEffect(() => {
    if (!isSupported) return;

    const SpeechRecognition =
      (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      let interim = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalBuffer.current += " " + text;
          setAccumulatedText(finalBuffer.current.trim());
        } else {
          interim += text;
        }
      }

      setInterimText(interim);

      if (silenceTimer.current) clearTimeout(silenceTimer.current);

      silenceTimer.current = setTimeout(() => {
        const cleaned = finalBuffer.current.trim();
        const wordCount = cleaned.split(/\s+/).filter(w => w.length > 0).length;
        if (wordCount >= INTERVIEW_CONFIG.MIN_WORDS_FOR_ANSWER) {
          finalBuffer.current = "";
          setAccumulatedText("");
          onSpeechFinalRef.current(cleaned);
        }
      }, INTERVIEW_CONFIG.SILENCE_TIMEOUT_MS);
    };

    recognition.onerror = (event: any) => {
      if (event.error === "no-speech") return;
      if (event.error === "aborted") return;
      setError(event.error || "Speech recognition error");
    };

    recognition.onend = () => {
      if (isListeningRef.current) {
        try {
          recognition.start();
        } catch {
          // already started, ignore
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch {}
      if (silenceTimer.current) clearTimeout(silenceTimer.current);
    };
  }, [isSupported]);

  const start = useCallback(() => {
    if (!recognitionRef.current) return;
    setError(null);
    finalBuffer.current = "";
    setAccumulatedText("");
    try {
      recognitionRef.current.start();
      setIsListening(true);
      isListeningRef.current = true;
    } catch {
      setIsListening(true);
      isListeningRef.current = true;
    }
  }, []);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
    isListeningRef.current = false;
    setInterimText("");
  }, []);

  return { isListening, interimText, accumulatedText, start, stop, isSupported, error };
}