import { useState, type FormEvent } from "react";
import { lessons, subjectFor, type Lesson } from "../learning";
import type { LearningState } from "../useLearning";
import { Icon } from "./Icon";

export function LessonPage({
  lesson,
  learning,
  onBack,
  onTutor,
  onOpen,
}: {
  lesson: Lesson;
  learning: LearningState;
  onBack: () => void;
  onTutor: (question: string) => void;
  onOpen: (id: string) => void;
}) {
  const [answer, setAnswer] = useState<number | null>(null),
    [checked, setChecked] = useState(false);
  const subject = subjectFor(lesson.subject),
    correct = checked && answer === lesson.quiz.correct,
    complete = learning.completed.includes(lesson.id);
  const next =
    lessons[
      (lessons.findIndex((l) => l.id === lesson.id) + 1) % lessons.length
    ];
  function check(e: FormEvent) {
    e.preventDefault();
    if (answer === null) return;
    setChecked(true);
    if (answer === lesson.quiz.correct) learning.complete(lesson.id);
  }
  return (
    <div className="lesson-page">
      <button className="text-button back-button" onClick={onBack}>
        <Icon name="arrow" size={17} />
        Back to subjects
      </button>
      <div className="lesson-layout">
        <article className="lesson-reader">
          <header className="lesson-heading">
            <div className="lesson-breadcrumb">
              <span className={`subject-chip tone-${subject.id}`}>
                <Icon name={subject.icon} size={16} />
                {subject.name}
              </span>
              <span>Foundations</span>
              {complete && (
                <span className="completed-label">
                  <Icon name="check" size={15} />
                  Completed
                </span>
              )}
            </div>
            <h1>{lesson.title}</h1>
            <p>{lesson.description}</p>
            <div className="reader-meta">
              <span>
                <Icon name="clock" size={16} />
                {lesson.minutes} min read
              </span>
              <span>
                <Icon name="target" size={16} />1 practice question
              </span>
              <button
                className="text-button"
                aria-pressed={learning.saved.includes(lesson.id)}
                onClick={() => learning.toggleSaved(lesson.id)}
              >
                <Icon name="bookmark" size={16} />
                {learning.saved.includes(lesson.id) ? "Saved" : "Save lesson"}
              </button>
            </div>
          </header>
          <section className="lesson-copy" aria-label="Lesson content">
            <h2>The idea, explained</h2>
            {lesson.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div className="key-concept">
              <Icon name="book" size={22} />
              <div>
                <span>THE KEY IDEA</span>
                <p>{lesson.concept}</p>
              </div>
            </div>
            <h2>{lesson.example.title}</h2>
            <pre className="worked-example">{lesson.example.text}</pre>
          </section>
          <form className="practice-card" onSubmit={check}>
            <span className="eyebrow">
              <Icon name="target" size={16} /> PUT IT INTO PRACTICE
            </span>
            <h2>Check your understanding</h2>
            <fieldset>
              <legend>{lesson.quiz.question}</legend>
              {lesson.quiz.options.map((option, i) => (
                <label
                  key={option}
                  className={`quiz-option ${answer === i ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="practice-answer"
                    aria-label={option}
                    value={i}
                    checked={answer === i}
                    onChange={() => {
                      setAnswer(i);
                      setChecked(false);
                    }}
                  />

                  <span>{option}</span>
                </label>
              ))}
            </fieldset>
            {checked && (
              <div
                className={`quiz-feedback ${correct ? "correct" : "try-again"}`}
                role="status"
              >
                <strong>
                  {correct
                    ? "That’s right. Lesson completed!"
                    : "Not quite. Give it another try."}
                </strong>
                <p>{lesson.quiz.explanation}</p>
              </div>
            )}
            <div className="practice-actions">
              <button
                className="button primary"
                type="submit"
                disabled={answer === null}
              >
                {correct ? "Check again" : "Check answer"}
                <Icon name="check" size={17} />
              </button>
              {correct && (
                <button
                  className="text-button"
                  type="button"
                  onClick={() => onOpen(next.id)}
                >
                  Next lesson
                  <Icon name="arrow" size={17} />
                </button>
              )}
            </div>
          </form>
        </article>
        <aside className="lesson-rail">
          <div className="lesson-outline">
            <span className="eyebrow">IN THIS LESSON</span>
            <ol>
              <li>The idea, explained</li>
              <li>A worked example</li>
              <li>Check your understanding</li>
            </ol>
            <p>Read at your own pace, then try the practice question.</p>
          </div>
          <section className="tutor-promo">
            <span className="tutor-promo-icon">
              <Icon name="tutor" size={27} />
            </span>
            <h2>Need a different explanation?</h2>
            <p>
              Your tutor can break this concept down in a way that works for
              you.
            </p>
            <button
              className="button"
              onClick={() =>
                onTutor(
                  `Help me understand ${lesson.title.toLowerCase()}. Explain the key idea and walk me through an example.`,
                )
              }
            >
              Ask Darwin
              <Icon name="arrow" size={17} />
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
