import {
  ARCHETYPE_IDS, BUDGETS, BUDGET_ROUTE, EARLY_STAGES, EARLY_STAGE_CAP, GOALS, INDUSTRIES,
  OBSTACLES, ROUTE_ORDER, SCORED_QUESTIONS, STAGES, SUPPORT, SUPPORT_ROUTE,
  type ArchetypeId, type Route,
} from './config.ts'

export interface Answers {
  q1: string
  q2?: string
  q3: ArchetypeId
  q4: ArchetypeId
  q5: ArchetypeId
  q6: ArchetypeId
  q7: ArchetypeId
  q8: string
  q9: string
  q10: string
  q11: string
}

const allowed = (list: {value: string}[]) => new Set(list.map((c) => c.value))
const str = (v: unknown) => (typeof v === 'string' ? v : undefined)

/** Validates raw survey data (client or server) into clean answers, or null if
 *  a required answer is missing or unknown. Q2 is dropped if it doesn't belong to the chosen industry. */
export function normalizeAnswers(raw: Record<string, unknown> | null | undefined): Answers | null {
  if (!raw) return null
  const q1 = str(raw.q1)
  if (!q1 || !allowed(INDUSTRIES).has(q1)) return null

  const scored: Partial<Record<'q3' | 'q4' | 'q5' | 'q6' | 'q7', ArchetypeId>> = {}
  for (const q of SCORED_QUESTIONS) {
    const v = str(raw[q.name])
    if (!v || !ARCHETYPE_IDS.includes(v as ArchetypeId)) return null
    scored[q.name as 'q3'] = v as ArchetypeId
  }

  const pick = (key: string, list: {value: string}[]) => {
    const v = str(raw[key])
    return v && allowed(list).has(v) ? v : undefined
  }
  const q8 = pick('q8', STAGES), q9 = pick('q9', OBSTACLES), q10 = pick('q10', BUDGETS), q11 = pick('q11', SUPPORT)
  if (!q8 || !q9 || !q10 || !q11) return null

  const q2raw = str(raw.q2)
  const q2 = q2raw && (GOALS[q1] ?? []).some((g) => g.value === q2raw) ? q2raw : undefined

  return {q1, q2, ...(scored as Record<'q3' | 'q4' | 'q5' | 'q6' | 'q7', ArchetypeId>), q8, q9, q10, q11}
}

export interface Scored {
  id: ArchetypeId
  scores: Record<ArchetypeId, number>
  tied: ArchetypeId[]
}

/** One point per Q3-Q7 answer; highest wins. Ties go to the Q7 answer if it is
 *  among the tied archetypes, otherwise the latest scored answer that is. */
export function scoreArchetype(a: Pick<Answers, 'q3' | 'q4' | 'q5' | 'q6' | 'q7'>): Scored {
  const order = [a.q3, a.q4, a.q5, a.q6, a.q7]
  const scores = Object.fromEntries(ARCHETYPE_IDS.map((id) => [id, 0])) as Record<ArchetypeId, number>
  for (const id of order) scores[id] += 1
  const top = Math.max(...Object.values(scores))
  const tied = ARCHETYPE_IDS.filter((id) => scores[id] === top)
  const id = tied.length === 1 ? tied[0] : [...order].reverse().find((x) => tied.includes(x))!
  return {id, scores, tied}
}

const rank = (r: Route) => ROUTE_ORDER.indexOf(r)

/** Budget decides the route; "not finalized" falls back to the support
 *  preference; very early stages are capped. Never affects the archetype. */
export function recommendRoute(a: Pick<Answers, 'q8' | 'q10' | 'q11'>): Route {
  let route = BUDGET_ROUTE[a.q10] ?? SUPPORT_ROUTE[a.q11] ?? 'roadmap'
  if (EARLY_STAGES.includes(a.q8) && rank(route) > rank(EARLY_STAGE_CAP)) route = EARLY_STAGE_CAP
  return route
}

export function buildResult(a: Answers) {
  const scored = scoreArchetype(a)
  return {archetype: scored.id, scores: scored.scores, route: recommendRoute(a)}
}
