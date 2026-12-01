import { useEffect, useMemo, useRef, useState } from "react";
import { Model } from "survey-core";
import { Survey } from "survey-react-ui";
import "survey-core/survey-core.min.css";
import { surveyJson } from "../../quiz/survey-json.ts";
import { quizTheme } from "../../quiz/theme.ts";
import {
  buildResult,
  normalizeAnswers,
  type Answers,
} from "../../quiz/scoring.ts";
import QuizResult, { type QuizLinks } from "./QuizResult";

type Done = { answers: Answers } & Pick<
  ReturnType<typeof buildResult>,
  "archetype" | "route"
>;

/** `compact` is for the narrower home-page card: the result stacks in one column. */
export default function LaunchQuiz({
  links,
  compact = false,
}: {
  links: QuizLinks;
  compact?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  // A new run gets a brand-new model. Resetting a completed SurveyJS model leaves it
  // in a "completed" state with the page and the buttons out of sync.
  const [run, setRun] = useState(0);
  const model = useMemo(() => {
    const m = new Model(surveyJson);
    m.applyTheme(quizTheme);
    m.showCompletedPage = false; // we render the result ourselves
    m.onTextMarkdown.add((_s, o) => {
      const safe = o.text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      o.html = safe.replace(
        /\[([^\]]+)\]\((\/[^)\s]*)\)/g,
        '<a href="$2">$1</a>'
      );
    });
    return m;
  }, [run]);
  const [done, setDone] = useState<Done | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Result is calculated once from the final answers, not from navigation events.
    const handler = (sender: Model) => {
      const answers = normalizeAnswers(sender.data);
      if (!answers) {
        setError(true);
        return;
      }
      const result = buildResult(answers);
      setError(false);
      setDone({ answers, archetype: result.archetype, route: result.route });
      root.current?.scrollIntoView({ behavior: "smooth", block: "start" });

      // Lead capture must never block the result.
      const email =
        typeof sender.data.email === "string" ? sender.data.email.trim() : "";
      fetch("/api/quiz-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: sender.data,
          email: email || undefined,
          marketingConsent: email
            ? sender.data.marketingConsent === true
            : false,
        }),
      }).catch(() => {});
    };
    model.onComplete.add(handler);
    return () => model.onComplete.remove(handler);
  }, [model]);

  return (
    <div ref={root} className="quiz-root">
      {done ? (
        <QuizResult
          compact={compact}
          archetype={done.archetype}
          route={done.route}
          answers={done.answers}
          links={links}
          onRetake={() => {
            setDone(null);
            setRun((r) => r + 1);
          }}
        />
      ) : (
        <div className="quiz-shell-inner">
          {error && (
            <p className="quiz-error" role="alert">
              Something went wrong reading your answers. Please go back and
              check each question.
            </p>
          )}
          <Survey key={run} model={model} />
        </div>
      )}
    </div>
  );
}
