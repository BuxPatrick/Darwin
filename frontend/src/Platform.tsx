import { lazy, Suspense, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { leave } from "./auth";
import { lessons, type SubjectId } from "./learning";
import { useLearning } from "./useLearning";
import { useTutor } from "./useTutor";
import { Brand, Icon, type IconName } from "./components/Icon";
import { Dashboard } from "./components/Dashboard";
import { Subjects } from "./components/Subjects";
import { MyLearning } from "./components/MyLearning";
import { LessonPage } from "./components/LessonPage";
const Tutor = lazy(() =>
  import("./components/Tutor").then((m) => ({ default: m.Tutor })),
);

type View = "dashboard" | "subjects" | "tutor" | "learning" | "lesson";
const navigation: {
  id: Exclude<View, "lesson">;
  label: string;
  icon: IconName;
}[] = [
  { id: "dashboard", label: "Dashboard", icon: "home" },
  { id: "subjects", label: "Subjects", icon: "subjects" },
  { id: "tutor", label: "AI tutor", icon: "tutor" },
  { id: "learning", label: "My learning", icon: "bookmark" },
];
export function Platform({ user }: { user: User }) {
  const [view, setView] = useState<View>("dashboard"),
    [filter, setFilter] = useState<SubjectId | "all">("all"),
    [query, setQuery] = useState(""),
    [lessonId, setLessonId] = useState(lessons[0].id),
    [mobileNav, setMobileNav] = useState(false),
    [signOutError, setSignOutError] = useState(false);
  const learning = useLearning(user.uid),
    tutor = useTutor();
  const name = (
    user.displayName ||
    user.email?.split("@")[0] ||
    "learner"
  ).split(" ")[0];
  const selectedLesson = lessons.find((l) => l.id === lessonId)!;
  const pageName =
    view === "lesson" ? "Lesson" : navigation.find((n) => n.id === view)?.label;
  function navigate(next: View) {
    setView(next);
    setQuery("");
    setMobileNav(false);
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() =>
      document.getElementById("main-content")?.focus({ preventScroll: true }),
    );
  }
  function showSubject(id: SubjectId | "all") {
    setFilter(id);
    navigate("subjects");
  }
  function openLesson(id: string) {
    learning.visit(id);
    setLessonId(id);
    navigate("lesson");
  }
  function openTutor(prompt?: string) {
    if (prompt) tutor.fresh(prompt);
    navigate("tutor");
  }
  function search(e: FormEvent) {
    e.preventDefault();
    setView("subjects");
    setFilter("all");
  }
  return (
    <div className="app-shell">
      <a className="skip" href="#main-content">
        Skip to learning content
      </a>
      <aside className={`sidebar ${mobileNav ? "nav-open" : ""}`}>
        <div className="sidebar-brand">
          <Brand />
          <button
            className="icon-button mobile-menu"
            aria-label={mobileNav ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileNav}
            aria-controls="main-navigation"
            onClick={() => setMobileNav(!mobileNav)}
          >
            <Icon name={mobileNav ? "close" : "menu"} />
          </button>
        </div>
        <div className="sidebar-content" id="main-navigation">
          <div className="workspace-switch">
            <span className="workspace-icon">
              <Icon name="book" size={19} />
            </span>
            <div>
              <strong>My classroom</strong>
              <span>Personal learning space</span>
            </div>
            <span className="workspace-status" />
          </div>
          <span className="nav-eyebrow">LEARN & EXPLORE</span>
          <nav aria-label="Main navigation">
            {navigation.map((n) => (
              <button
                className={`nav-link ${view === n.id || (view === "lesson" && n.id === "subjects") ? "active" : ""}`}
                key={n.id}
                aria-current={view === n.id ? "page" : undefined}
                onClick={() =>
                  n.id === "subjects" ? showSubject("all") : navigate(n.id)
                }
              >
                <Icon name={n.icon} size={20} />
                <span>{n.label}</span>
                {n.id === "tutor" && (
                  <span className="nav-ai-badge" aria-hidden="true">
                    AI
                  </span>
                )}
                {n.id === "learning" && learning.saved.length > 0 && (
                  <span className="nav-count">{learning.saved.length}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="sidebar-subjects">
            <span className="nav-eyebrow">YOUR STARTING POINT</span>
            <button onClick={() => showSubject("math")}>
              <span className="nav-subject-dot math-dot" />
              Mathematics
              <Icon name="chevron" size={14} />
            </button>
            <button onClick={() => showSubject("computing")}>
              <span className="nav-subject-dot computing-dot" />
              Computer science
              <Icon name="chevron" size={14} />
            </button>
            <button onClick={() => showSubject("physics")}>
              <span className="nav-subject-dot physics-dot" />
              Physics
              <Icon name="chevron" size={14} />
            </button>
          </div>
          <div className="sidebar-bottom">
            <div className="sidebar-help">
              <span className="help-icon">
                <Icon name="tutor" size={23} />
              </span>
              <h2>A question is a good start.</h2>
              <p>Get a little guidance from your personal tutor.</p>
              <button className="text-button" onClick={() => openTutor()}>
                Let’s work on it
                <Icon name="arrow" size={16} />
              </button>
            </div>
            <div className="user-row">
              <span className="avatar">{name.slice(0, 1).toUpperCase()}</span>
              <div>
                <strong>{name}</strong>
                <span>Student account</span>
              </div>
              <button
                className="icon-button"
                aria-label="Sign out"
                title="Sign out"
                onClick={() => {
                  setSignOutError(false);
                  void leave().catch(() => setSignOutError(true));
                }}
              >
                <Icon name="logout" size={18} />
              </button>
            </div>
            {signOutError && (
              <p className="signout-error" role="alert">
                Couldn’t sign out. Please try again.
              </p>
            )}
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="workspace-header">
          <div className="header-location">
            <span>My classroom</span>
            <Icon name="chevron" size={14} />
            <strong>{pageName}</strong>
          </div>
          <form className="lesson-search" role="search" onSubmit={search}>
            <Icon name="search" size={18} />
            <label className="sr-only" htmlFor="lesson-search">
              Search lessons
            </label>
            <input
              id="lesson-search"
              type="search"
              placeholder="What do you want to learn?"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setFilter("all");
                setView("subjects");
              }}
              maxLength={100}
            />
          </form>
          <span className="header-avatar" aria-label={`Signed in as ${name}`}>
            {name.slice(0, 1).toUpperCase()}
          </span>
        </header>
        <main id="main-content" className="main-content" tabIndex={-1}>
          {learning.storageUnavailable && (
            <p className="notice" role="status">
              Browser storage is unavailable. Your progress will stay in this
              tab until you close or reload it.
            </p>
          )}
          {view === "dashboard" && (
            <Dashboard
              name={name}
              learning={learning}
              onOpen={openLesson}
              onSubject={showSubject}
              onTutor={() => openTutor()}
            />
          )}
          {view === "subjects" && (
            <Subjects
              learning={learning}
              onOpen={openLesson}
              filter={filter}
              onFilter={setFilter}
              query={query}
            />
          )}
          {view === "learning" && (
            <MyLearning
              learning={learning}
              onOpen={openLesson}
              onBrowse={() => showSubject("all")}
            />
          )}
          {view === "lesson" && (
            <LessonPage
              key={lessonId}
              lesson={selectedLesson}
              learning={learning}
              onBack={() => showSubject(selectedLesson.subject)}
              onTutor={openTutor}
              onOpen={openLesson}
            />
          )}
          {view === "tutor" && (
            <Suspense
              fallback={
                <p className="notice" role="status">
                  Getting your tutor ready…
                </p>
              }
            >
              <Tutor tutor={tutor} name={name} />
            </Suspense>
          )}
          <footer className="workspace-footer">
            <span>Learning, one step at a time.</span>
            <span>Made for your next “I get it.”</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
