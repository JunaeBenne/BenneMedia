import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizeAnswers, recommendRoute, scoreArchetype} from './scoring.ts'

const five = (q3: any, q4: any, q5: any, q6: any, q7: any) => ({q3, q4, q5, q6, q7})

test('highest score wins', () => {
  assert.equal(scoreArchetype(five('CMD', 'CMD', 'ART', 'CMD', 'MAV')).id, 'CMD')
})

test('tie: Q7 answer wins if it is among the tied', () => {
  // MAV 2, ART 2, Q7 = ART
  assert.equal(scoreArchetype(five('MAV', 'MAV', 'ART', 'REN', 'ART')).id, 'ART')
})

test('tie: otherwise the latest scored answer among the tied', () => {
  // MAV 2, ART 2, Q7 = ARC (not tied); latest tied answer is Q5 ART
  assert.equal(scoreArchetype(five('MAV', 'MAV', 'ART', 'ART', 'ARC')).id, 'ART')
  // MAV 2, REN 2, Q7 = CMD; latest tied is Q6 MAV
  assert.equal(scoreArchetype(five('REN', 'REN', 'MAV', 'MAV', 'CMD')).id, 'MAV')
})

test('all different: Q7 answer wins', () => {
  assert.equal(scoreArchetype(five('MAV', 'ALC', 'ART', 'CMD', 'REN')).id, 'REN')
})

test('three-way tie resolves to a tied archetype', () => {
  const r = scoreArchetype(five('MAV', 'MAV', 'ALC', 'ALC', 'ART'))
  assert.deepEqual(r.tied.sort(), ['ALC', 'MAV'])
  assert.equal(r.id, 'ALC') // latest tied answer is Q6 ALC
})

test('budget routing, stage cap and fallback', () => {
  assert.equal(recommendRoute({q8: 'launched', q10: 'under-1k', q11: 'execute'}), 'guides')
  assert.equal(recommendRoute({q8: 'launched', q10: '2.5k-5k', q11: 'diy'}), 'build')
  assert.equal(recommendRoute({q8: 'launched', q10: '25k-plus', q11: 'diy'}), 'consultation')
  assert.equal(recommendRoute({q8: 'idea', q10: '5k-10k', q11: 'execute'}), 'roadmap') // capped
  assert.equal(recommendRoute({q8: 'idea', q10: 'under-1k', q11: 'execute'}), 'guides') // not raised
  assert.equal(recommendRoute({q8: 'preparing', q10: 'not-finalized', q11: 'build'}), 'build')
})

test('normalizeAnswers rejects bad data and drops a stale Q2', () => {
  const ok = {q1: 'gaming', q2: 'gaming:wishlists', q3: 'MAV', q4: 'ALC', q5: 'ART', q6: 'CMD', q7: 'REN', q8: 'idea', q9: 'time', q10: 'under-1k', q11: 'diy'}
  assert.ok(normalizeAnswers(ok))
  assert.equal(normalizeAnswers({...ok, q1: 'technology'})!.q2, undefined) // industry changed
  assert.equal(normalizeAnswers({...ok, q3: 'XXX'}), null)
  assert.equal(normalizeAnswers({...ok, q10: undefined}), null)
  assert.equal(normalizeAnswers(null), null)
})
