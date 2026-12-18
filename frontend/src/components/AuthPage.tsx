import { useState, type FormEvent } from "react";
import { enter, recover, authMessage } from "../auth";
import { Brand, Icon, LearningArt } from "./Icon";

export function AuthPage() {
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
  function changeMode(next: "signin" | "signup" | "reset") {
    setSignup(next === "signup");
    setReset(next === "reset");
    setError("");
    setNotice("");
  }
  return (
    <div className="auth-page">
      <header className="auth-header">
        <Brand />
        <span>Your next chapter starts here.</span>
      </header>
      <main className="auth-layout">
        <section className="auth-story">
          <span className="eyebrow">
            <span className="status-dot" /> LEARN WITH DARWIN
          </span>
          <h1>
            Big ideas.
            <br />
            Small steps.
            <br />
            <span>Real understanding.</span>
          </h1>
          <p>
            Explore subjects, put your knowledge into practice, and get help
            from a tutor that adapts to you.
          </p>
          <LearningArt />
          <div className="auth-subjects">
            <span>
              <Icon name="math" size={18} /> Mathematics
            </span>
            <span>
              <Icon name="atom" size={18} /> Science
            </span>
            <span>
              <Icon name="code" size={18} /> Computing
            </span>
          </div>
        </section>
        <div className="auth-form-area">
          <form className="auth-card" onSubmit={submit}>
            <span className="auth-form-icon">
              <Icon name={reset ? "bookmark" : "book"} size={26} />
            </span>
            <span className="eyebrow">YOUR PERSONAL LEARNING PLATFORM</span>
            <h2>
              {reset
                ? "Reset your password"
                : signup
                  ? "Start your learning journey"
                  : "Welcome to Darwin"}
            </h2>
            <p className="muted">
              {reset
                ? "Enter the email you use for Darwin."
                : signup
                  ? "A little progress starts with a little curiosity."
                  : "Sign in to explore, practice, and keep learning."}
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
                  placeholder="How should we call you?"
                />
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                disabled={busy}
                placeholder="you@example.com"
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
                  placeholder={
                    signup ? "At least 12 characters" : "Enter your password"
                  }
                />
              </label>
            )}
            {!signup && !reset && (
              <button
                className="text-button forgot"
                type="button"
                onClick={() => changeMode("reset")}
              >
                Forgot password?
              </button>
            )}
            {signup && !reset && (
              <span className="field-hint">
                Use at least 12 characters for your password.
              </span>
            )}
            <button
              className="button primary auth-submit"
              type="submit"
              disabled={busy}
            >
              {busy
                ? "Please wait…"
                : reset
                  ? "Send reset email"
                  : signup
                    ? "Create account"
                    : "Sign in"}
              <Icon name="arrow" size={18} />
            </button>
            <p className="switch-auth">
              {reset ? (
                <button type="button" onClick={() => changeMode("signin")}>
                  Back to sign in
                </button>
              ) : (
                <>
                  {signup ? "Already learning with us?" : "New to Darwin?"}{" "}
                  <button
                    type="button"
                    onClick={() => changeMode(signup ? "signin" : "signup")}
                  >
                    {signup ? "Sign in" : "Create an account"}
                  </button>
                </>
              )}
            </p>
            <div className="auth-trust">
              <Icon name="target" size={17} />
              <span>At your level. At your pace. Made for you.</span>
            </div>
          </form>
        </div>
      </main>
      <footer className="auth-footer">
        <span>Darwin · A little more understanding, every day.</span>
        <span>Explore. Understand. Apply.</span>
      </footer>
    </div>
  );
}
