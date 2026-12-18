import { useEffect, useRef, useState, type FormEvent } from "react";
import Markdown from "react-markdown";
import type { User } from "firebase/auth";
import { useIdentity, enter, leave, recover, authMessage } from "./auth";
import { explain, apiMessage, type Message, type Profile } from "./api";
import { SpeakButton, VoiceInput } from "./Voice";
import "./styles.css";
function Brand() {
  return (
    <a className="brand" href="/" aria-label="Darwin home">
      <svg
        viewBox="0 0 32 32"
        width="30"
        height="30"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M16 28V14M16 21C3 22 2 12 3 7c9-1 15 5 13 14ZM16 16C16 3 25 2 30 3c1 9-5 15-14 13Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      darwin<span>.</span>
    </a>
  );
}
function Botanical() {
  return (
    <svg viewBox="0 0 440 330" fill="none" aria-hidden="true">
      <circle cx="230" cy="165" r="125" fill="#e5e9cf" />
      <circle cx="230" cy="165" r="97" stroke="#8a9b79" strokeDasharray="3 8" />
      <path
        d="M220 290V130m0 80c-85 5-100-65-92-95 65-7 102 40 92 95Zm0-50c0-80 65-90 95-80 5 65-40 95-95 80Z"
        fill="#5f7a5d"
        stroke="#2d4c3c"
        strokeWidth="2"
      />
      <path d="m130 120 90 90m0-50 90-75" stroke="#c5d2a3" strokeWidth="2" />
      <circle cx="95" cy="240" r="24" fill="#eed6b7" />
      <path
        d="m95 229 0 22m-11-11h22M340 210h32m-16-16v32"
        stroke="#8c805f"
        strokeWidth="1.5"
      />
      <path d="m64 55 25 13m-22 8 18-28" stroke="#658064" strokeWidth="1.5" />
    </svg>
  );
}
function AuthPage() {
  const [signup, setSignup] = useState(false),
    [reset, setReset] = useState(false),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [name, setName] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      if (reset) {
        await recover(email.trim());
        setNotice(
          "If an account exists, a reset email is on its way. Check your inbox and spam folder.",
        );
      } else await enter(email.trim(), password, signup ? name : undefined);
    } catch (e) {
      setError(authMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <header>
        <Brand />
        <span>For the endlessly curious.</span>
      </header>
      <main className="auth-layout">
        <section className="auth-story">
          <span className="eyebrow">UNDERSTANDING IS A JOURNEY</span>
          <h1>
            A different way
            <br />
            to <em>understand.</em>
          </h1>
          <p>
            Big ideas don’t need to feel out of reach. Find an explanation that
            meets you where you are.
          </p>
          <Botanical />
          <span className="art-caption">
            A little curiosity. A new connection.
          </span>
        </section>
        <form className="auth-card" onSubmit={submit}>
          <span className="small-symbol">↗</span>
          <span className="eyebrow">YOUR NEXT LIGHTBULB MOMENT</span>
          <h2>
            {reset
              ? "Find your way back"
              : signup
                ? "Room to grow"
                : "Welcome to Darwin"}
          </h2>
          <p className="muted">
            {reset
              ? "Enter your email to reset your password."
              : signup
                ? "Create a space for your curiosity."
                : "Sign in and follow your curiosity."}
          </p>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="notice" role="status">
              {notice}
            </p>
          )}
          {signup && !reset && (
            <label>
              Your name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={60}
                autoComplete="name"
                disabled={busy}
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              disabled={busy}
            />
          </label>
          {!reset && (
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={signup ? "new-password" : "current-password"}
                minLength={signup ? 12 : 1}
                required
                disabled={busy}
              />
            </label>
          )}
          {signup && !reset && (
            <span className="field-hint">Use at least 12 characters.</span>
          )}
          <button className="primary" type="submit" disabled={busy}>
            {busy
              ? "One moment…"
              : reset
                ? "Send reset email"
                : signup
                  ? "Create account"
                  : "Sign in"}{" "}
            <span aria-hidden="true">↗</span>
          </button>
          {!signup && !reset && (
            <button
              className="text-button"
              type="button"
              onClick={() => {
                setReset(true);
                setError("");
              }}
            >
              Forgot password?
            </button>
          )}
          <p className="switch-auth">
            {reset ? (
              <button
                type="button"
                onClick={() => {
                  setReset(false);
                  setError("");
                  setNotice("");
                }}
              >
                Back to sign in
              </button>
            ) : (
              <>
                {signup ? "Already have an account?" : "New here?"}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setSignup(!signup);
                    setError("");
                  }}
                >
                  {signup ? "Sign in" : "Create an account"}
                </button>
              </>
            )}
          </p>
          <span className="auth-note">
            Your curiosity, with a little guidance from AI.
          </span>
        </form>
      </main>
      <footer>
        <span>Darwin · Keep wondering.</span>
        <span>Small questions. Growing minds.</span>
      </footer>
    </div>
  );
}
type Thread = { id: string; title: string; messages: Message[] };
const SUGGESTIONS = [
  {
    icon: "◌",
    title: "The science of everyday things",
    question: "Why does the sky change color at sunset?",
    tag: "SCIENCE",
  },
  {
    icon: "∑",
    title: "Make the numbers make sense",
    question: "Explain derivatives using an everyday example.",
    tag: "MATHEMATICS",
  },
  {
    icon: "⌘",
    title: "Under the hood of technology",
    question: "How does a computer remember information?",
    tag: "COMPUTER SCIENCE",
  },
];
function Study({ user }: { user: User }) {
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
    [mode, setMode] = useState<"text" | "voice">("text"),
    [mobileProfile, setMobileProfile] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);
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
            title: next[0]?.text.slice(0, 50) || "A new idea",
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
  function fresh() {
    if (busy) return;
    setActive(null);
    setMessages([]);
    setQuestion("");
    setError("");
    input.current?.focus();
  }
  const firstName = (
    user.displayName ||
    user.email?.split("@")[0] ||
    "curious mind"
  ).split(" ")[0];
  return (
    <div className="app-shell">
      <a className="skip" href="#study">
        Skip to learning space
      </a>
      <aside className="sidebar">
        <Brand />
        <span className="workspace-label">
          <span className="live-dot" />
          YOUR LEARNING SPACE
        </span>
        <button className="new-thread" onClick={fresh} disabled={busy}>
          ＋ A new question <span>↗</span>
        </button>
        <div className="sidebar-section">
          <span className="eyebrow">THIS TAB’S THREADS</span>
          {threads.length === 0 ? (
            <p className="sidebar-note">Your ideas will find a home here.</p>
          ) : (
            <nav aria-label="Study threads">
              {threads.map((t) => (
                <button
                  key={t.id}
                  disabled={busy}
                  className={active === t.id ? "active-thread" : ""}
                  onClick={() => {
                    setActive(t.id);
                    setMessages(t.messages);
                    setQuestion("");
                    setError("");
                  }}
                >
                  <span>↗</span>
                  {t.title}
                </button>
              ))}
            </nav>
          )}
        </div>
        <div className="sidebar-bottom">
          <div className="little-note">
            <span className="little-spark">✳</span>
            <p>
              You don’t have to know
              <br />
              everything.
              <br />
              <strong>Just keep asking.</strong>
            </p>
          </div>
          <div className="user-row">
            <span className="avatar">
              {firstName.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <strong>{firstName}</strong>
              <span>Personal study space</span>
            </div>
            <button
              className="text-button"
              aria-label="Sign out"
              title="Sign out"
              onClick={() => void leave()}
            >
              ↪
            </button>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="workspace-header">
          <div>
            <span className="breadcrumb-label">Your workspace</span>
            <span className="crumb-divider">/</span>
            <strong>Explore & understand</strong>
          </div>
          <div className="header-actions">
            <span className="private-label">
              <span className="live-dot" />A space for your curiosity
            </span>
            <button
              className="profile-toggle"
              onClick={() => setMobileProfile(!mobileProfile)}
              aria-expanded={mobileProfile}
              aria-controls="learning-profile"
            >
              Learning profile
            </button>
          </div>
        </header>
        <div className="learning-layout">
          <main id="study" className="study-main">
            <div className="study-content">
              {messages.length === 0 ? (
                <>
                  <div className="welcome">
                    <p className="eyebrow">
                      HELLO, {firstName.toUpperCase()}{" "}
                      <span aria-hidden="true">✺</span>
                    </p>
                    <h1>
                      Let’s make
                      <br />
                      <em>something click.</em>
                    </h1>
                    <p className="intro">
                      Follow a thought. Untangle an idea.
                      <br />
                      There’s more than one way to understand.
                    </p>
                  </div>
                  <section
                    className="idea-section"
                    aria-labelledby="ideas-heading"
                  >
                    <div className="section-heading">
                      <h2>A good place to start</h2>
                      <span>Let curiosity lead. ↗</span>
                    </div>
                    <div className="idea-grid">
                      {SUGGESTIONS.map((s) => (
                        <button
                          className="idea-card"
                          key={s.tag}
                          onClick={() => {
                            setQuestion(s.question);
                            input.current?.focus();
                          }}
                        >
                          <span className="idea-icon" aria-hidden="true">
                            {s.icon}
                          </span>
                          <span className="idea-tag">{s.tag}</span>
                          <strong>{s.title}</strong>
                          <span className="idea-question">{s.question}</span>
                          <span className="idea-arrow" aria-hidden="true">
                            ↗
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                  <div className="learning-note">
                    <span aria-hidden="true">✳</span>
                    <p>
                      <strong>Made for the way you think.</strong> Adjust your
                      learning profile to explore an idea through a different
                      lens.
                    </p>
                  </div>
                </>
              ) : (
                <section
                  className="conversation"
                  aria-label="Your conversation"
                >
                  {messages.map((m, i) => (
                    <article key={i} className={`message ${m.role}`}>
                      <div className="message-label">
                        <span
                          className={
                            m.role === "assistant" ? "darwin-avatar" : "avatar"
                          }
                        >
                          {m.role === "assistant"
                            ? "✳"
                            : firstName.slice(0, 1).toUpperCase()}
                        </span>
                        <strong>
                          {m.role === "assistant" ? "Darwin" : "You"}
                        </strong>
                        {m.role === "assistant" && (
                          <span className="explanation-style">
                            A little more clarity
                          </span>
                        )}
                      </div>
                      <div className="message-body">
                        {m.role === "assistant" ? (
                          <Markdown
                            components={{
                              a: (props) => (
                                <a
                                  {...props}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                />
                              ),
                            }}
                          >
                            {m.text}
                          </Markdown>
                        ) : (
                          <p>{m.text}</p>
                        )}
                      </div>
                      {m.role === "assistant" && <SpeakButton text={m.text} />}
                    </article>
                  ))}
                </section>
              )}
              {busy && (
                <div className="thinking" role="status">
                  <span>✳</span>Finding a way to make it click
                  <span className="thinking-dots">…</span>
                </div>
              )}
              {error && (
                <div className="error" role="alert">
                  <strong>A small pause, not a dead end.</strong>
                  <p>{error}</p>
                  <span>Your question is still below. You can try again.</span>
                </div>
              )}
              <div ref={end} />
            </div>
            <form className="composer" onSubmit={ask}>
              <label className="sr-only" htmlFor="question">
                Your question
              </label>
              <textarea
                ref={input}
                id="question"
                value={question}
                onChange={(e) => {
                  setQuestion(e.target.value);
                  setMode("text");
                }}
                maxLength={2000}
                rows={2}
                placeholder="What’s on your mind? Ask a question…"
                disabled={busy}
                required
              />
              <div className="composer-bottom">
                <VoiceInput
                  disabled={busy}
                  onText={(text) => {
                    setQuestion(text.slice(0, 2000));
                    setMode("voice");
                  }}
                />
                <span className="composer-hint">No question is too small.</span>
                <span className="character-count">{question.length}/2000</span>
                <button
                  className="send-button"
                  type="submit"
                  disabled={busy || !question.trim()}
                  aria-label="Ask Darwin"
                >
                  ↗
                </button>
              </div>
            </form>
            <p className="ai-note">
              Darwin is an AI learning companion. Check important facts with
              trusted sources.
              {remaining !== null &&
                ` ${remaining} generation attempts left today.`}
            </p>
          </main>
          <aside
            id="learning-profile"
            className={`profile-panel ${mobileProfile ? "profile-open" : ""}`}
          >
            <div className="profile-heading">
              <span className="eyebrow">YOUR LEARNING LENS</span>
              <h2>
                Made for
                <br />
                <em>your mind.</em>
              </h2>
              <p>A different angle can make all the difference.</p>
            </div>
            <label>
              Where are you starting?
              <select
                value={profile.level}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    level: e.target.value as Profile["level"],
                  })
                }
              >
                <option value="beginner">Just getting started</option>
                <option value="intermediate">I know the basics</option>
                <option value="advanced">Let’s go deeper</option>
              </select>
            </label>
            <fieldset className="style-options">
              <legend>How does it click?</legend>
              {(
                [
                  [
                    "analogy",
                    "◒",
                    "Everyday analogies",
                    "Connect it to what I know.",
                  ],
                  [
                    "steps",
                    "≋",
                    "Step by step",
                    "Build it up, one piece at a time.",
                  ],
                  [
                    "concise",
                    "↗",
                    "Keep it concise",
                    "The idea, without the detour.",
                  ],
                ] as const
              ).map(([value, icon, title, subtitle]) => (
                <label
                  key={value}
                  className={`style-option ${profile.style === value ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="learning-style"
                    value={value}
                    checked={profile.style === value}
                    onChange={() => setProfile({ ...profile, style: value })}
                  />
                  <span className="style-icon" aria-hidden="true">
                    {icon}
                  </span>
                  <span>
                    <strong>{title}</strong>
                    <small>{subtitle}</small>
                  </span>
                  <span className="radio-mark" />
                </label>
              ))}
            </fieldset>
            <label>
              Something you’re into
              <input
                value={profile.interest}
                onChange={(e) =>
                  setProfile({ ...profile, interest: e.target.value })
                }
                maxLength={100}
                placeholder="Music, football, cooking…"
              />
            </label>
            <p className="profile-hint">
              We’ll use this to make new ideas feel more familiar.
            </p>
            <div className="profile-art">
              <Botanical />
              <p>
                Understanding grows
                <br />
                one connection at a time.
              </p>
            </div>
            <p className="profile-privacy">
              Your profile stays in this tab. Only the context needed for your
              explanation is sent to the tutor.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
export default function App() {
  const { user, loading } = useIdentity();
  if (loading)
    return (
      <div className="loading-page" role="status">
        <Brand />
        <p>Making a little room for curiosity…</p>
      </div>
    );
  return user ? <Study key={user.uid} user={user} /> : <AuthPage />;
}
