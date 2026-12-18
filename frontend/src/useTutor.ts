import { useState, type FormEvent } from "react";
import { explain, apiMessage, type Profile, type Message } from "./api";
type Thread = { id: string; title: string; messages: Message[] };
export function useTutor() {
  const [threads, setThreads] = useState<Thread[]>([]),
    [active, setActive] = useState<string | null>(null),
    [messages, setMessages] = useState<Message[]>([]),
    [question, setQuestion] = useState(""),
    [profile, setProfile] = useState<Profile>({
      level: "beginner",
      style: "analogy",
      interest: "everyday life",
    }),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [remaining, setRemaining] = useState<number | null>(null),
    [mode, setMode] = useState<"text" | "voice">("text");
  async function ask(e: FormEvent) {
    e.preventDefault();
    const text = question.trim();
    if (!text || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await explain(text, profile, messages, mode);
      const next: Message[] = [
        ...messages,
        { role: "user", text },
        { role: "assistant", text: result.answer },
      ];
      setMessages(next);
      setQuestion("");
      setRemaining(result.remaining);
      setMode("text");
      const id = active || crypto.randomUUID();
      setActive(id);
      setThreads((current) =>
        [
          {
            id,
            title: next[0]?.text.slice(0, 50) || "Study session",
            messages: next,
          },
          ...current.filter((t) => t.id !== id),
        ].slice(0, 12),
      );
    } catch (e) {
      setError(apiMessage(e));
    } finally {
      setBusy(false);
    }
  }
  function fresh(prompt = "") {
    if (busy) return;
    setActive(null);
    setMessages([]);
    setQuestion(prompt);
    setError("");
    setMode("text");
  }
  function openThread(id: string) {
    if (busy) return;
    const thread = threads.find((t) => t.id === id);
    if (thread) {
      setActive(id);
      setMessages(thread.messages);
      setQuestion("");
      setError("");
      setMode("text");
    }
  }
  return {
    threads,
    active,
    messages,
    question,
    setQuestion,
    profile,
    setProfile,
    busy,
    error,
    remaining,
    mode,
    setMode,
    ask,
    fresh,
    openThread,
  };
}
export type TutorState = ReturnType<typeof useTutor>;
