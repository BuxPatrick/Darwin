import { lessons, subjects, subjectFor, type SubjectId } from "../learning";
import type { LearningState } from "../useLearning";
import { Icon, LearningArt } from "./Icon";
import { LessonCard } from "./LessonCard";
type BrowseProps = {
  learning: LearningState;
  onOpen: (id: string) => void;
  onSubject: (id: SubjectId | "all") => void;
  onTutor: () => void;
  name: string;
};
export function Dashboard({
  learning,
  onOpen,
  onSubject,
  onTutor,
  name,
}: BrowseProps) {
  const next =
    lessons.find(
      (l) => l.id === learning.recent && !learning.completed.includes(l.id),
    ) ||
    lessons.find((l) => !learning.completed.includes(l.id)) ||
    lessons[0];
  return (
    <div className="dashboard-layout">
      <div className="dashboard-main">
        <div className="page-intro">
          <div>
            <p className="eyebrow">LET’S LEARN SOMETHING NEW</p>
            <h1>
              Welcome back, {name}
              <span className="greeting-dot">.</span>
            </h1>
            <p>A little curiosity today. A little more confidence tomorrow.</p>
          </div>
          <span className="learner-badge">
            <Icon name="book" size={16} />
            Student workspace
          </span>
        </div>
        <section className="learning-hero">
          <div>
            <span className="hero-pill">
              <span className="status-dot" /> YOUR NEXT CHAPTER
            </span>
            <h2>
              Small steps.
              <br />
              <span>Big possibilities.</span>
            </h2>
            <p>
              Build your understanding, one concept at a time.
              <br />
              Choose a subject and make it yours.
            </p>
            <button className="button primary" onClick={() => onSubject("all")}>
              Explore subjects
              <Icon name="arrow" size={18} />
            </button>
          </div>
          <LearningArt />
        </section>
        <section className="subject-section" aria-labelledby="subjects-title">
          <div className="section-heading">
            <div>
              <h2 id="subjects-title">A world of things to learn</h2>
              <p>Find your subject. Follow your curiosity.</p>
            </div>
            <button className="text-button" onClick={() => onSubject("all")}>
              View all
              <Icon name="arrow" size={16} />
            </button>
          </div>
          <div className="subject-grid">
            {subjects.map((s) => (
              <button
                key={s.id}
                className={`subject-tile tone-${s.id}`}
                onClick={() => onSubject(s.id)}
              >
                <span className="subject-icon">
                  <Icon name={s.icon} size={25} />
                </span>
                <strong>{s.name}</strong>
                <span>
                  {lessons.filter((l) => l.subject === s.id).length} starter{" "}
                  {lessons.filter((l) => l.subject === s.id).length === 1
                    ? "lesson"
                    : "lessons"}
                  <Icon name="chevron" size={14} />
                </span>
              </button>
            ))}
          </div>
        </section>
        <section aria-labelledby="next-title">
          <div className="section-heading">
            <div>
              <h2 id="next-title">Your next learning moment</h2>
              <p>Short lessons. Useful ideas. A chance to practice.</p>
            </div>
            <span className="subtle-label">START WITH THE BASICS</span>
          </div>
          <div className="lesson-grid">
            {[
              next,
              lessons.find(
                (l) => l.id !== next.id && l.subject !== next.subject,
              )!,
            ].map((l) => (
              <LessonCard
                key={l.id}
                lesson={l}
                learning={learning}
                onOpen={onOpen}
              />
            ))}
          </div>
        </section>
      </div>
      <LearningOverview learning={learning} onOpen={onOpen} onTutor={onTutor} />
    </div>
  );
}

function LearningOverview({
  learning,
  onOpen,
  onTutor,
}: Pick<BrowseProps, "learning" | "onOpen" | "onTutor">) {
  const percent = Math.round(
    (learning.completed.length / lessons.length) * 100,
  );
  return (
    <aside className="dashboard-rail" aria-label="Your learning overview">
      <section className="progress-card">
        <div className="section-heading">
          <h2>Your learning</h2>
          <Icon name="target" size={19} />
        </div>
        <div className="progress-ring">
          <svg viewBox="0 0 132 132" aria-hidden="true">
            <circle className="ring-track" cx="66" cy="66" r="54" />
            <circle
              className="ring-fill"
              cx="66"
              cy="66"
              r="54"
              strokeDasharray={`${percent * 3.393} 339.3`}
            />
          </svg>
          <div>
            <strong>
              {percent}
              <small>%</small>
            </strong>
            <span>starter lessons</span>
          </div>
        </div>
        <p>
          {learning.completed.length === 0
            ? "Every expert started with a first lesson."
            : `You’ve completed ${learning.completed.length} ${learning.completed.length === 1 ? "lesson" : "lessons"}. Keep building on it.`}
        </p>
        <div className="progress-numbers">
          <div>
            <strong>
              {learning.completed.length}
              <span> / {lessons.length}</span>
            </strong>
            <span>Completed</span>
          </div>
          <div>
            <strong>{learning.saved.length}</strong>
            <span>Saved for later</span>
          </div>
        </div>
        <span className="browser-note">Progress on this browser</span>
      </section>
      <section className="tutor-promo">
        <span className="tutor-promo-icon">
          <Icon name="tutor" size={27} />
        </span>
        <span className="eyebrow">A LITTLE EXTRA GUIDANCE</span>
        <h2>
          Meet your
          <br />
          personal AI tutor.
        </h2>
        <p>
          Stuck on a concept? Get an explanation that meets you at your level.
        </p>
        <button className="button" onClick={onTutor}>
          Ask Darwin
          <Icon name="arrow" size={17} />
        </button>
      </section>
      <section className="study-plan">
        <div className="section-heading">
          <h2>A good place to start</h2>
          <span className="tiny-label">3 IDEAS</span>
        </div>
        {lessons
          .filter((l) =>
            ["functions", "variables", "photosynthesis"].includes(l.id),
          )
          .map((l, i) => (
            <button key={l.id} onClick={() => onOpen(l.id)}>
              <span className={`plan-icon tone-${l.subject}`}>
                <Icon name={subjectFor(l.subject).icon} size={19} />
              </span>
              <span>
                <strong>{l.title}</strong>
                <small>{l.minutes} min · Foundations</small>
              </span>
              <span className="plan-step">0{i + 1}</span>
            </button>
          ))}
      </section>
      <p className="rail-note">
        <Icon name="book" size={18} />
        Learning is a journey.
        <br />
        You set the pace.
      </p>
    </aside>
  );
}
