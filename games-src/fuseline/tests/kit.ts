// The little of a test runner these tests need. Every file runs on its own: scripts/check-fuseline.mjs runs them side by side.
import { isDeepStrictEqual } from 'node:util';
let failed = 0, group = '';
export function describe(name: string, fn: () => void) { group = name + ': '; fn(); group = ''; }
export function it(name: string, fn: () => void, _limit?: number) { const t = performance.now(); try { fn(); console.log(`  ok    ${group}${name} (${Math.round(performance.now() - t)} ms)`); } catch (e) { failed++; console.log(`  FAIL  ${group}${name}\n        ${(e as Error).stack?.split('\n').slice(0, 4).join('\n        ')}`); } process.exitCode = failed ? 1 : 0; }
const show = (v: unknown) => { const s = JSON.stringify(v) ?? String(v); return s.length > 200 ? s.slice(0, 200) + '…' : s; };
export function expect(got: any, note = '') {
  const make = (flip: boolean) => { const say = (ok: boolean, what: string, want?: unknown) => { if (ok === flip) throw new Error(`${note ? note + ': ' : ''}${show(got)} should ${flip ? 'not ' : ''}${what}${want === undefined ? '' : ' ' + show(want)}`); };
    return { toBe: (w: unknown) => say(Object.is(got, w), 'be', w), toEqual: (w: unknown) => say(isDeepStrictEqual(got, w), 'equal', w), toBeGreaterThan: (w: number) => say(got > w, 'be over', w), toBeGreaterThanOrEqual: (w: number) => say(got >= w, 'be at least', w), toBeLessThan: (w: number) => say(got < w, 'be under', w), toBeCloseTo: (w: number) => say(Math.abs(got - w) < 0.005, 'be about', w), toBeNull: () => say(got === null, 'be null'), toBeTruthy: () => say(!!got, 'be set') }; };
  return { ...make(false), not: make(true) };
}
