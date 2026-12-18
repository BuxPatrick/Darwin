import { useEffect, useState } from "react";
import { lessons } from "./learning";
type Progress = { completed: string[]; saved: string[]; recent: string | null };
const empty: Progress = { completed: [], saved: [], recent: null };
const valid = (value: unknown): string[] =>
  Array.isArray(value)
    ? [
        ...new Set(
          value.filter(
            (id): id is string =>
              typeof id === "string" && lessons.some((l) => l.id === id),
          ),
        ),
      ]
    : [];
export function useLearning(uid: string) {
  const key = `darwin.learning.v1.${uid}`;
  const [progress, setProgress] = useState<Progress>(() => {
    try {
      const data = JSON.parse(localStorage.getItem(key) || "null");
      return data
        ? {
            completed: valid(data.completed),
            saved: valid(data.saved),
            recent: lessons.some((l) => l.id === data.recent)
              ? data.recent
              : null,
          }
        : empty;
    } catch {
      return empty;
    }
  });
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(progress));
      setStorageUnavailable(false);
    } catch {
      setStorageUnavailable(true);
    }
  }, [key, progress]);
  function complete(id: string) {
    setProgress((p) => ({
      ...p,
      completed: [...new Set([...p.completed, id])],
    }));
  }
  function toggleSaved(id: string) {
    setProgress((p) => ({
      ...p,
      saved: p.saved.includes(id)
        ? p.saved.filter((x) => x !== id)
        : [...p.saved, id],
    }));
  }
  function visit(id: string) {
    setProgress((p) => ({ ...p, recent: id }));
  }
  return { ...progress, complete, toggleSaved, visit, storageUnavailable };
}
export type LearningState = ReturnType<typeof useLearning>;
