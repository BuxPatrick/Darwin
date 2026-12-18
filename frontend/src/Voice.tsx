import { useEffect, useRef, useState } from "react";
type RecognitionEvent = {
  results: { [index: number]: { [index: number]: { transcript: string } } };
};
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: RecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type VoiceWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
export function VoiceInput({
  onText,
  disabled,
}: {
  onText: (text: string) => void;
  disabled: boolean;
}) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const current = useRef<Recognition | null>(null);
  useEffect(() => () => current.current?.abort(), []);
  const Constructor =
    (window as VoiceWindow).SpeechRecognition ||
    (window as VoiceWindow).webkitSpeechRecognition;
  function toggle() {
    if (listening) {
      current.current?.stop();
      return;
    }
    if (!Constructor) return;
    setError("");
    const recognition = new Constructor();
    current.current = recognition;
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (e) => onText(e.results[0]?.[0]?.transcript || "");
    recognition.onend = () => setListening(false);
    recognition.onerror = (e) => {
      setListening(false);
      setError(
        e.error === "not-allowed"
          ? "Microphone access was denied. You can type your question instead."
          : "Voice input couldn’t finish. Try again, or type your question.",
      );
    };
    try {
      recognition.start();
      setListening(true);
    } catch {
      setError("Voice input is unavailable. Please type your question.");
    }
  }
  return (
    <>
      <button
        className={`voice-button ${listening ? "listening" : ""}`}
        type="button"
        disabled={disabled || !Constructor}
        onClick={toggle}
        aria-label={listening ? "Stop voice input" : "Ask by voice"}
        title={
          Constructor
            ? "Your browser handles voice transcription."
            : "Voice input is unavailable in this browser."
        }
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          stroke="currentColor"
          fill="none"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <rect x="9" y="2" width="6" height="12" rx="3" />
          <path d="M5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8" />
        </svg>
        {listening ? "Listening…" : "Voice"}
      </button>
      {error && (
        <p className="voice-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
export function SpeakButton({ text }: { text: string }) {
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  function toggle() {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text.replace(/[#*`]/g, ""));
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  }
  if (!("speechSynthesis" in window)) return null;
  return (
    <button className="quiet-button" onClick={toggle} type="button">
      {speaking ? "Stop reading" : "Read aloud"}{" "}
      <span aria-hidden="true">◖))</span>
    </button>
  );
}
