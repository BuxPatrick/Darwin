import axios from "axios";
import { auth } from "./auth";
export type Profile = {
  level: "beginner" | "intermediate" | "advanced";
  style: "analogy" | "steps" | "concise";
  interest: string;
};
export type Message = { role: "user" | "assistant"; text: string };
const api = axios.create({ baseURL: "/api", timeout: 45000 });
api.interceptors.request.use(async (config) => {
  const token = await auth.currentUser?.getIdToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export async function explain(
  question: string,
  profile: Profile,
  history: Message[],
  mode: "text" | "voice",
) {
  const { data } = await api.post<{
    answer: string;
    remaining: number;
    source: "gemini";
  }>("/explain", {
    question,
    profile,
    history: history
      .slice(-6)
      .map((m) => ({ ...m, text: m.text.slice(0, 1200) })),
    mode,
  });
  return data;
}
export function apiMessage(error: unknown) {
  if (axios.isAxiosError(error))
    return (
      error.response?.data?.error?.message ||
      "Darwin couldn’t connect. Your question is still here; please try again."
    );
  return "Something went wrong. Your question is still here; please try again.";
}
