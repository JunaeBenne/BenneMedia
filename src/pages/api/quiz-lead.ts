// POST /api/quiz-lead — stores a completed quiz in D1.
// Needs a D1 binding named DB (see migrations/0001_quiz_leads.sql). Until the
// binding exists the route validates and returns { ok: true, stored: false }.
import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { CONTACT_FROM, CONTACT_TO, QUIZ_SALT } from "astro:env/server";
import {
  ARCHETYPES,
  BUDGETS,
  GOALS,
  INDUSTRIES,
  OBSTACLES,
  ROUTES,
  STAGES,
  SUPPORT,
} from "../../quiz/config";
import {
  buildResult,
  normalizeAnswers,
  type Answers,
} from "../../quiz/scoring";

export const prerender = false;

interface D1Like {
  prepare(sql: string): {
    bind(...v: unknown[]): {
      run(): Promise<unknown>;
      first<T = unknown>(): Promise<T | null>;
    };
  };
}

const json = (body: object, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const MAX_PER_HOUR = 10; // submissions per visitor per hour

const esc = (v: string) =>
  v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const label = (list: { value: string; text: string }[], v?: string) =>
  list.find((x) => x.value === v)?.text ?? "-";

/** Lead alert to the site owner. Only for visitors who left an email. Never blocks the response. */
async function sendLeadAlert(
  email: string,
  consent: number,
  a: Answers,
  archetype: keyof typeof ARCHETYPES,
  route: keyof typeof ROUTES
) {
  const e = (
    env as unknown as { EMAIL?: { send(m: object): Promise<unknown> } }
  ).EMAIL;
  if (!e) return;
  const rows: [string, string][] = [
    ["Email", email],
    ["Marketing Consent", consent ? "Yes" : "No"],
    ["Archetype", ARCHETYPES[archetype].name],
    ["Recommended", ROUTES[route].label],
    ["Industry", label(INDUSTRIES, a.q1)],
    ["Goal", label(GOALS[a.q1] ?? [], a.q2)],
    ["Stage", label(STAGES, a.q8)],
    ["Obstacle", label(OBSTACLES, a.q9)],
    ["90-Day Budget", label(BUDGETS, a.q10)],
    ["Support Wanted", label(SUPPORT, a.q11)],
  ];
  const html = rows
    .map(([k, v]) => `<p><strong>${k}:</strong> ${esc(v)}</p>`)
    .join("");
  try {
    await e.send({
      from: CONTACT_FROM,
      to: CONTACT_TO,
      replyTo: email,
      subject: `New Quiz Lead: ${ARCHETYPES[archetype].name} (${ROUTES[route].label})`,
      html,
    });
  } catch (err) {
    console.error("quiz lead alert failed", err);
  }
}

async function sha256(text: string) {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text)
  );
  return [...new Uint8Array(buf)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Bad request" }, 400);
  }

  const raw = (body.answers ?? null) as Record<string, unknown> | null;
  const answers = normalizeAnswers(raw);
  if (!answers) return json({ error: "Invalid answers" }, 400);
  const result = buildResult(answers); // recomputed here; the client's result is never trusted

  const email =
    typeof body.email === "string" ? body.email.trim().slice(0, 200) : "";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return json({ error: "Invalid email" }, 400);
  const consent = email && body.marketingConsent === true ? 1 : 0;

  const db = (env as unknown as { DB?: D1Like }).DB;
  if (!db) {
    console.warn('quiz-lead: no D1 binding "DB"; lead not stored');
    if (email)
      await sendLeadAlert(
        email,
        consent,
        answers,
        result.archetype,
        result.route
      );
    return json({ ok: true, stored: false });
  }

  try {
    const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
    // Salted so a leaked table can't be reversed by hashing every IPv4 address.
    const ipHash = await sha256(`quiz:${QUIZ_SALT ?? ""}:${ip}`);
    const since = Date.now() - 60 * 60 * 1000;
    const recent = await db
      .prepare(
        "SELECT COUNT(*) AS n FROM quiz_leads WHERE ip_hash = ? AND created_at > ?"
      )
      .bind(ipHash, since)
      .first<{ n: number }>();
    if ((recent?.n ?? 0) >= MAX_PER_HOUR)
      return json({ error: "Too many submissions" }, 429);

    await db
      .prepare(
        "INSERT INTO quiz_leads (id, created_at, result_id, route, answers, email, marketing_consent, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      )
      .bind(
        crypto.randomUUID(),
        Date.now(),
        result.archetype,
        result.route,
        JSON.stringify(answers),
        email || null,
        consent,
        ipHash
      )
      .run();
  } catch (err) {
    console.error("quiz-lead failed", err);
    return json({ error: "Could not save" }, 502);
  }
  if (email)
    await sendLeadAlert(
      email,
      consent,
      answers,
      result.archetype,
      result.route
    );
  return json({ ok: true, stored: true });
};
