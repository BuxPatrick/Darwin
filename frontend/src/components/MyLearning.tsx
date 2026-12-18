import { useState } from "react";
import { lessons } from "../learning";
import type { LearningState } from "../useLearning";
import { Icon } from "./Icon";
import { LessonCard } from "./LessonCard";
export function MyLearning({
  learning,
  onOpen,
  onBrowse,
}: {
  learning: LearningState;
  onOpen: (id: string) => void;
  onBrowse: () => void;
}) {
  const [tab, setTab] = useState<"saved" | "completed">("saved");
  const selected = lessons.filter((l) => learning[tab].includes(l.id));
  return (
    <div className="catalog-page">
      <div className="page-intro">
        <div>
          <p className="eyebrow">BUILD YOUR OWN LEARNING JOURNEY</p>
          <h1>My learning</h1>
          <p>Your saved lessons and the concepts you’ve put into practice.</p>
        </div>
      </div>
      <div
        className="learning-tabs"
        role="tablist"
        aria-label="Your lessons"
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
            e.preventDefault();
            const next =
              e.key === "Home"
                ? "saved"
                : e.key === "End"
                  ? "completed"
                  : tab === "saved"
                    ? "completed"
                    : "saved";
            setTab(next);
            document.getElementById(`${next}-tab`)?.focus();
          }
        }}
      >
        <button
          id="saved-tab"
          role="tab"
          aria-selected={tab === "saved"}
          aria-controls="learning-list"
          tabIndex={tab === "saved" ? 0 : -1}
          onClick={() => setTab("saved")}
        >
          Saved lessons <span>{learning.saved.length}</span>
        </button>
        <button
          id="completed-tab"
          role="tab"
          aria-selected={tab === "completed"}
          aria-controls="learning-list"
          tabIndex={tab === "completed" ? 0 : -1}
          onClick={() => setTab("completed")}
        >
          Completed <span>{learning.completed.length}</span>
        </button>
      </div>
      <div id="learning-list" role="tabpanel" aria-labelledby={`${tab}-tab`}>
        {selected.length ? (
          <div className="lesson-grid catalog-grid">
            {selected.map((l) => (
              <LessonCard
                key={l.id}
                lesson={l}
                learning={learning}
                onOpen={onOpen}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">
              <Icon name={tab === "saved" ? "bookmark" : "target"} size={30} />
            </span>
            <h2>
              {tab === "saved"
                ? "Make room for your next idea"
                : "Your first milestone is ahead"}
            </h2>
            <p>
              {tab === "saved"
                ? "Save any lesson to find it here when you’re ready to learn."
                : "Complete a lesson’s practice question to see it here."}
            </p>
            <button className="button primary" onClick={onBrowse}>
              Browse lessons
              <Icon name="arrow" size={17} />
            </button>
          </div>
        )}
      </div>
      <p className="learning-storage-note">
        Saved lessons and progress stay in this browser, separately for each
        account. Tutor conversations stay in the current tab.
      </p>
    </div>
  );
}
