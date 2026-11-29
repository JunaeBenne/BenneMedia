import { useState } from "react";
import {
  ARCHETYPES,
  INDUSTRIES,
  GOALS,
  ROUTES,
  type ArchetypeId,
  type Route,
} from "../../quiz/config.ts";
import type { Answers } from "../../quiz/scoring.ts";

export interface QuizLinks {
  /** Where each recommendation sends the visitor. */
  routes: Record<Route, string>;
  booking: string;
  pageUrl: string;
}

interface Props {
  archetype: ArchetypeId;
  route: Route;
  answers: Answers;
  links: QuizLinks;
  compact?: boolean;
  onRetake: () => void;
}

export default function QuizResult({
  archetype,
  route,
  answers,
  links,
  compact = false,
  onRetake,
}: Props) {
  const a = ARCHETYPES[archetype];
  const r = ROUTES[route];
  const [copied, setCopied] = useState(false);

  const industry = INDUSTRIES.find((i) => i.value === answers.q1)?.text;
  const goal = (GOALS[answers.q1] ?? []).find(
    (g) => g.value === answers.q2
  )?.text;

  // Shares only the archetype and the quiz link, never answers or budget.
  async function share() {
    const text = `I'm ${a.name} (${a.superpower}). What's your launch superpower?`;
    try {
      if (navigator.share)
        await navigator.share({
          title: "Launch Superpower Quiz",
          text,
          url: links.pageUrl,
        });
      else {
        await navigator.clipboard.writeText(`${text} ${links.pageUrl}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      /* share dismissed */
    }
  }

  return (
    <div
      className={`quiz-result${compact ? " quiz-result--compact" : ""}`}
      role="region"
      aria-labelledby="quiz-result-title"
    >
      <div className="quiz-card glass-card" data-archetype={archetype}>
        {a.image ? (
          <img
            src={a.image}
            alt=""
            className="quiz-card-art"
            width="320"
            height="440"
          />
        ) : (
          <div
            className="quiz-card-art quiz-card-art--placeholder"
            aria-hidden="true"
          >
            {archetype}
          </div>
        )}
        <p className="quiz-card-label">Your Launch Superpower</p>
        <h2 id="quiz-result-title">{a.name}</h2>
        <p className="quiz-card-tagline">{a.tagline}</p>
      </div>

      <div className="quiz-result-body">
        <dl className="quiz-facts">
          <div>
            <dt>Superpower</dt>
            <dd>{a.superpower}</dd>
          </div>
          <div>
            <dt>Blind Spot</dt>
            <dd>{a.blindSpot}</dd>
          </div>
        </dl>

        <h3>Your Next Moves</h3>
        <p>{a.nextMoves}</p>
        {industry && goal && (
          <p className="quiz-goal">
            You're aiming for <strong>{goal.toLowerCase()}</strong> in{" "}
            {industry}. Keep that goal in front of every move above.
          </p>
        )}

        <div className="quiz-rec glass-card">
          <p className="quiz-rec-label">Recommended for You</p>
          <h3>{r.label}</h3>
          <p>{r.blurb}</p>
          <a className="btn" href={links.routes[route]}>
            {route === "consultation" ? "Book a Call" : `Explore ${r.label}`}
          </a>
        </div>

        <div className="quiz-actions">
          <a className="btn btn-outline" href={links.booking}>
            Book a Call
          </a>
          <button type="button" className="btn btn-outline" onClick={share}>
            {copied ? "Link Copied" : "Share My Result"}
          </button>
          <button type="button" className="quiz-retake" onClick={onRetake}>
            Retake the Quiz
          </button>
        </div>
        <p className="quiz-note">
          A marketing segmentation tool for fun and focus, not a validated
          personality assessment.
        </p>
      </div>
    </div>
  );
}
