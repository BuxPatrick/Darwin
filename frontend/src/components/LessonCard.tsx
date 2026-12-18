import { subjectFor, type Lesson } from "../learning";
import type { LearningState } from "../useLearning";
import { Icon } from "./Icon";
import { SubjectArt } from "./SubjectArt";
export function LessonCard({
  lesson,
  learning,
  onOpen,
}: {
  lesson: Lesson;
  learning: LearningState;
  onOpen: (id: string) => void;
}) {
  const subject = subjectFor(lesson.subject),
    complete = learning.completed.includes(lesson.id),
    saved = learning.saved.includes(lesson.id);
  return (
    <article className="lesson-card">
      <div className={`lesson-cover tone-${subject.id}`}>
        <span className="level-badge">FOUNDATIONS</span>
        <SubjectArt subject={subject.id} />
        <button
          className={`save-button ${saved ? "is-saved" : ""}`}
          onClick={() => learning.toggleSaved(lesson.id)}
          aria-label={`${saved ? "Unsave" : "Save"} ${lesson.title}`}
          aria-pressed={saved}
        >
          <Icon name="bookmark" size={18} />
        </button>
      </div>
      <div className="lesson-card-body">
        <span className={`subject-label ink-${subject.id}`}>
          {subject.name}
        </span>
        <h3>
          <button className="lesson-title" onClick={() => onOpen(lesson.id)}>
            {lesson.title}
          </button>
        </h3>
        <p>{lesson.description}</p>
        <div className="lesson-meta">
          <span>
            <Icon name="clock" size={14} />
            {lesson.minutes} min read
          </span>
          <span className={complete ? "completed-label" : ""}>
            {complete ? (
              <>
                <Icon name="check" size={15} />
                Completed
              </>
            ) : (
              <>
                Lesson + practice
                <Icon name="arrow" size={16} />
              </>
            )}
          </span>
        </div>
      </div>
    </article>
  );
}
