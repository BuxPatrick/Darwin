import { useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";
import { LearningProfile } from "./LearningProfile";
import type { TutorState } from "../useTutor";
import { SpeakButton, VoiceInput } from "../Voice";
import { Icon } from "./Icon";

export function Tutor({ tutor, name }: { tutor: TutorState; name: string }) {
  const [showProfile, setShowProfile] = useState(false),
    end = useRef<HTMLDivElement>(null),
    input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (tutor.messages.length || tutor.busy)
      end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [tutor.messages, tutor.busy]);
  return (
    <div className="tutor-page">
      <div className="page-intro">
        <div>
          <p className="eyebrow">PERSONAL SUPPORT FOR EVERY SUBJECT</p>
          <h1>Your personal AI tutor</h1>
          <p>
            Ask a question. Work through an idea. Find your way to
            understanding.
          </p>
        </div>
        <button
          className="button secondary"
          disabled={tutor.busy}
          onClick={() => {
            tutor.fresh();
            input.current?.focus();
          }}
        >
          <Icon name="plus" size={17} />
          New question
        </button>
      </div>
      <div className="mobile-profile-bar">
        <button
          className="button secondary"
          onClick={() => setShowProfile(!showProfile)}
          aria-expanded={showProfile}
          aria-controls="learning-profile"
        >
          <Icon name="settings" size={17} />
          Learning profile
        </button>
      </div>
      <div className={`tutor-layout ${showProfile ? "profile-open" : ""}`}>
        <section className="tutor-surface" aria-label="AI tutoring workspace">
          <header className="tutor-toolbar">
            <span className="tutor-identity">
              <span className="tutor-small-icon">
                <Icon name="tutor" size={21} />
              </span>
              <strong>Darwin tutor</strong>
              <span className="ai-tag">AI</span>
            </span>
            <span className="tutor-session-label">
              {tutor.remaining === null
                ? "A new way to understand"
                : `${tutor.remaining} attempts left today`}
            </span>
          </header>
          {tutor.threads.length > 0 && (
            <nav className="thread-list" aria-label="Study threads">
              {tutor.threads.map((thread) => (
                <button
                  key={thread.id}
                  disabled={tutor.busy}
                  aria-pressed={tutor.active === thread.id}
                  onClick={() => tutor.openThread(thread.id)}
                >
                  {thread.title}
                </button>
              ))}
            </nav>
          )}
          <div className="tutor-scroll">
            {tutor.messages.length === 0 ? (
              <div className="tutor-welcome">
                <span className="tutor-welcome-icon">
                  <Icon name="tutor" size={36} />
                </span>
                <h2>What are we learning today?</h2>
                <p>
                  From a tricky formula to a new concept, we can work through it
                  together.
                </p>
                <div className="tutor-suggestions">
                  {[
                    {
                      icon: "math",
                      label: "Understand a math concept",
                      question:
                        "Explain derivatives using an everyday example.",
                    },
                    {
                      icon: "atom",
                      label: "Explore how the world works",
                      question: "How does gravity work?",
                    },
                    {
                      icon: "code",
                      label: "Get started with programming",
                      question:
                        "Explain programming variables with an example.",
                    },
                  ].map((s) => (
                    <button
                      key={s.label}
                      onClick={() => {
                        tutor.setQuestion(s.question);
                        tutor.setMode("text");
                        input.current?.focus();
                      }}
                    >
                      <Icon
                        name={s.icon as "math" | "atom" | "code"}
                        size={21}
                      />
                      <span>{s.label}</span>
                      <Icon name="arrow" size={16} />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="conversation" aria-label="Your conversation">
                {tutor.messages.map((m, i) => (
                  <article key={i} className={`message ${m.role}`}>
                    <div className="message-label">
                      <span
                        className={
                          m.role === "assistant" ? "tutor-small-icon" : "avatar"
                        }
                      >
                        {m.role === "assistant" ? (
                          <Icon name="tutor" size={19} />
                        ) : (
                          name.slice(0, 1).toUpperCase()
                        )}
                      </span>
                      <strong>
                        {m.role === "assistant" ? "Darwin" : "You"}
                      </strong>
                      {m.role === "assistant" && (
                        <span className="ai-tag">AI TUTOR</span>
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
              </div>
            )}
            {tutor.busy && (
              <div className="thinking" role="status">
                <span className="thinking-dot" />
                Working through your question…
              </div>
            )}
            {tutor.error && (
              <div className="error tutor-error" role="alert">
                <strong>Let’s try that again.</strong>
                <p>{tutor.error}</p>
                <span>Your question is still in the box below.</span>
              </div>
            )}
            <div ref={end} />
          </div>
          <form className="composer" onSubmit={tutor.ask}>
            <label className="sr-only" htmlFor="question">
              Your question
            </label>
            <textarea
              id="question"
              ref={input}
              value={tutor.question}
              onChange={(e) => {
                tutor.setQuestion(e.target.value);
                tutor.setMode("text");
              }}
              maxLength={2000}
              rows={2}
              placeholder="Ask a question about anything you’re learning…"
              disabled={tutor.busy}
              required
            />
            <div className="composer-bottom">
              <VoiceInput
                disabled={tutor.busy}
                onText={(text) => {
                  tutor.setQuestion(text.slice(0, 2000));
                  tutor.setMode("voice");
                }}
              />
              <span className="character-count">
                {tutor.question.length}/2000
              </span>
              <button
                className="button primary send-button"
                type="submit"
                disabled={tutor.busy || !tutor.question.trim()}
                aria-label="Ask Darwin"
              >
                Ask Darwin
                <Icon name="arrow" size={17} />
              </button>
            </div>
          </form>
          <p className="ai-note">
            AI can make mistakes. Check important facts with trusted sources.
            Conversations stay in this tab.
          </p>
        </section>
        <LearningProfile tutor={tutor} />
      </div>
    </div>
  );
}
