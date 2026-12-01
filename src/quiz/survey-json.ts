import {
  BUDGETS,
  GOALS,
  INDUSTRIES,
  OBSTACLES,
  SCORED_QUESTIONS,
  STAGES,
  SUPPORT,
} from "./config.ts";

const radio = (
  name: string,
  title: string,
  choices: { value: string; text: string }[],
  extra = {}
) => ({
  type: "radiogroup",
  name,
  title,
  isRequired: true,
  choices,
  ...extra,
});

/** SurveyJS model JSON: one question per screen, Q2 choices filtered by Q1. */
export const surveyJson = {
  showQuestionNumbers: "off",
  questionsOnPageMode: "questionPerPage",
  showProgressBar: "top",
  progressBarType: "questions",
  progressBarShowPageNumbers: false,
  completeText: "See My Result",
  pageNextText: "Next",
  pagePrevText: "Back",
  requiredText: "",
  elements: [
    radio("q1", "What are you bringing into the world?", INDUSTRIES),
    radio(
      "q2",
      "What would make your next launch a success?",
      Object.values(GOALS)
        .flat()
        .map((g) => ({ ...g, visibleIf: `{q1} = '${g.value.split(":")[0]}'` }))
    ),
    ...SCORED_QUESTIONS.map((q) => radio(q.name, q.title, q.choices)),
    radio("q8", "Where are you in your launch journey?", STAGES),
    radio("q9", "What is your biggest marketing obstacle?", OBSTACLES),
    radio(
      "q10",
      "What are you prepared to invest over the next 90 days?",
      BUDGETS
    ),
    radio(
      "q11",
      "What would your ideal marketing partnership look like?",
      SUPPORT
    ),
    {
      type: "panel",
      name: "q12",
      title: "Where should we send your launch strategy?",
      description:
        "Optional. Leave it blank to skip. You will see your result either way. See our [Privacy Policy](/legal/privacy-policy).",
      elements: [
        {
          type: "text",
          name: "email",
          title: "Email address",
          inputType: "email",
          placeholder: "you@example.com",
          isRequired: false,
          validators: [
            {
              type: "email",
              text: "Please enter a valid email address, or leave it blank.",
            },
          ],
        },
        {
          type: "boolean",
          name: "marketingConsent",
          title:
            "Send me occasional launch marketing tips and offers. You can unsubscribe at any time.",
          renderAs: "checkbox",
          visibleIf: "{email} notempty",
          isRequired: false,
        },
      ],
    },
  ],
};
