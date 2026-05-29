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

function countWords(text: string): number {
  // Chinese: count characters (excluding punctuation and spaces)
  const chineseChars = text.replace(/[\s，。！？、；：""（）【】…—\-,.!?;:()\[\]]/g, "");
  return chineseChars.length;
}

export function useSpeechRecognition(onSpeechFinal: (text: string) => void): SpeechRecognitionHook {
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [accumulatedText, setAccumulatedText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const finalBuffer = useRef("");
  const silenceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restartTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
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
    recognition.lang = "zh-CN";

    recognition.onresult = (event: any) => {
      let interim = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalBuffer.current += text;
          setAccumulatedText(finalBuffer.current.trim());
        } else {
          interim += text;
        }
      }

      setInterimText(interim);

      if (silenceTimer.current) clearTimeout(silenceTimer.current);

      silenceTimer.current = setTimeout(() => {
        const cleaned = finalBuffer.current.trim();
        const charCount = countWords(cleaned);
        if (charCount >= INTERVIEW_CONFIG.MIN_WORDS_FOR_ANSWER) {
          finalBuffer.current = "";
          setAccumulatedText("");
          setInterimText("");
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
        // Debounce restart to avoid rapid start/stop cycles
        if (restartTimer.current) clearTimeout(restartTimer.current);
        restartTimer.current = setTimeout(() => {
          try {
            recognition.start();
          } catch {
            // Already started
          }
        }, 300);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch {}
      if (silenceTimer.current) clearTimeout(silenceTimer.current);
      if (restartTimer.current) clearTimeout(restartTimer.current);
    };
  }, [isSupported]);

  const start = useCallback(() => {
    if (!recognitionRef.current) return;
    setError(null);
    finalBuffer.current = "";
    setAccumulatedText("");
    setInterimText("");
    setIsListening(true);
    isListeningRef.current = true;
    try {
      recognitionRef.current.start();
    } catch {
      // May already be running — harmless
    }
  }, []);

  const stop = useCallback(() => {
    isListeningRef.current = false;
    setIsListening(false);
    setInterimText("");
    if (restartTimer.current) clearTimeout(restartTimer.current);
    try {
      recognitionRef.current?.stop();
    } catch {}
  }, []);

  return { isListening, interimText, accumulatedText, start, stop, isSupported, error };
}