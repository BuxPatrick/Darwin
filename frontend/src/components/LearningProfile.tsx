import type { Profile } from "../api";
import type { TutorState } from "../useTutor";
import { Icon } from "./Icon";
export function LearningProfile({ tutor }: { tutor: TutorState }) {
  const { profile, setProfile } = tutor;
  return (
    <aside id="learning-profile" className="profile-panel">
      <div className="profile-title">
        <span className="profile-title-icon">
          <Icon name="settings" size={22} />
        </span>
        <div>
          <h2>Learning profile</h2>
          <p>An explanation that fits you.</p>
        </div>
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
        <legend>How do you like to learn?</legend>
        {(
          [
            [
              "analogy",
              "globe",
              "Everyday analogies",
              "Connect new ideas to familiar things.",
            ],
            [
              "steps",
              "subjects",
              "Step by step",
              "Build an idea, one step at a time.",
            ],
            [
              "concise",
              "target",
              "Keep it concise",
              "A clear and focused overview.",
            ],
          ] as const
        ).map(([value, icon, title, subtitle]) => (
          <label
            className={`style-option ${profile.style === value ? "selected" : ""}`}
            key={value}
          >
            <input
              type="radio"
              name="learning-style"
              value={value}
              checked={profile.style === value}
              onChange={() => setProfile({ ...profile, style: value })}
            />
            <Icon name={icon} size={20} />
            <span>
              <strong>{title}</strong>
              <small>{subtitle}</small>
            </span>
          </label>
        ))}
      </fieldset>
      <label>
        Something you’re into
        <input
          value={profile.interest}
          onChange={(e) => setProfile({ ...profile, interest: e.target.value })}
          maxLength={100}
          placeholder="Music, football, cooking…"
        />
      </label>
      <p className="profile-hint">
        Darwin can connect an explanation to your interests.
      </p>
      <div className="tutor-tip">
        <Icon name="book" size={21} />
        <h3>A helpful study habit</h3>
        <p>
          After an explanation, try describing the idea in your own words. Ask a
          follow-up if something is unclear.
        </p>
      </div>
      <p className="profile-privacy">
        Your preferences stay in this tab. Your question, recent conversation,
        and learning profile are sent to the AI when you ask.
      </p>
    </aside>
  );
}
