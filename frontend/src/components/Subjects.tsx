import { lessons, subjects, subjectFor, type SubjectId } from "../learning";
import type { LearningState } from "../useLearning";
import { Icon } from "./Icon";
import { LessonCard } from "./LessonCard";
export function Subjects({
  learning,
  onOpen,
  filter,
  onFilter,
  query,
}: {
  learning: LearningState;
  onOpen: (id: string) => void;
  filter: SubjectId | "all";
  onFilter: (id: SubjectId | "all") => void;
  query: string;
}) {
  const filtered = lessons.filter(
    (l) =>
      (filter === "all" || l.subject === filter) &&
      `${l.title} ${l.description} ${subjectFor(l.subject).name}`
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  return (
    <div className="catalog-page">
      <div className="page-intro">
        <div>
          <p className="eyebrow">YOUR CURIOSITY, YOUR DIRECTION</p>
          <h1>Explore subjects</h1>
          <p>
            Learn the foundations, try a practice question, and build from
            there.
          </p>
        </div>
        <span className="catalog-count">
          {lessons.length} starter lessons · {subjects.length} subjects
        </span>
      </div>
      <div
        className="subject-filters"
        role="group"
        aria-label="Filter by subject"
      >
        <button
          className={filter === "all" ? "selected" : ""}
          aria-pressed={filter === "all"}
          onClick={() => onFilter("all")}
        >
          All subjects
        </button>
        {subjects.map((s) => (
          <button
            key={s.id}
            className={filter === s.id ? "selected" : ""}
            aria-pressed={filter === s.id}
            onClick={() => onFilter(s.id)}
          >
            <Icon name={s.icon} size={17} />
            {s.name}
          </button>
        ))}
      </div>
      <div className="results-heading">
        <h2>
          {query
            ? `Results for “${query}”`
            : filter === "all"
              ? "Start with a new idea"
              : subjectFor(filter).name}
        </h2>
        <span>
          {filtered.length} {filtered.length === 1 ? "lesson" : "lessons"}
        </span>
      </div>
      {filtered.length ? (
        <div className="lesson-grid catalog-grid">
          {filtered.map((l) => (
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
          <Icon name="search" size={30} />
          <h2>No lessons found</h2>
          <p>Try a different search or choose another subject.</p>
        </div>
      )}
    </div>
  );
}
