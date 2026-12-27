"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function useSpeech(speechLang = "fr-FR") {
  const [speakingOut, setSpeakingOut] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [sttSupported, setSttSupported] = useState(false);
  const recRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setTtsSupported("speechSynthesis" in window);
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    setSttSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);

  const speak = useCallback(
    (text: string, rate = 1.0) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setSpeechError("Speech playback is not supported in this browser.");
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = speechLang;
      utterance.rate = rate;
      utterance.onstart = () => setSpeakingOut(true);
      utterance.onend = () => setSpeakingOut(false);
      utterance.onerror = () => setSpeakingOut(false);
      window.speechSynthesis.speak(utterance);
    },
    [speechLang]
  );

  const startListening = useCallback(
    (onResult?: (text: string) => void) => {
      setSpeechError(null);
      if (typeof window === "undefined") return;

      const w = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionInstance;
        webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
      };
      const RecognitionCtor = w.SpeechRecognition || w.webkitSpeechRecognition;

      if (!RecognitionCtor) {
        setSpeechError(
          "Microphone speech recognition is unavailable in this browser. Type your spoken response below instead."
        );
        return;
      }

      try {
        recRef.current?.stop();
      } catch {
        // ignore
      }

      const rec = new RecognitionCtor();
      rec.lang = speechLang;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.continuous = false;

      rec.onresult = (event) => {
        const text = event.results?.[0]?.[0]?.transcript ?? "";
        setTranscript(text);
        onResult?.(text);
      };
      rec.onerror = (event) => {
        setSpeechError(
          event.error === "not-allowed"
            ? "Microphone access was denied. Enable mic permission or type your phrase below."
            : `Speech capture notice: ${event.error}`
        );
        setListening(false);
      };
      rec.onend = () => setListening(false);

      recRef.current = rec;
      setListening(true);
      rec.start();
    },
    [speechLang]
  );

  const stopListening = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch {
      // ignore
    }
    setListening(false);
  }, []);

  return {
    speak,
    startListening,
    stopListening,
    speakingOut,
    listening,
    transcript,
    setTranscript,
    speechError,
    ttsSupported,
    sttSupported,
  };
}
