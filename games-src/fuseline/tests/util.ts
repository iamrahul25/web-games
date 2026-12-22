import { Actor, CT, Ev, Game, Options, T } from '../src/sim/game';
export const make = (o: Partial<Options> = {}) => new Game({ mode: 'defuse', level: 'medium', seed: 7, ...o });
/** Run for some seconds or until `stop`, collecting every event. */
export function run(g: Game, secs: number, stop?: (g: Game) => boolean) { const out: Ev[] = []; for (let i = 0; i < secs * 60; i++) { g.tick(1 / 60); out.push(...g.events); g.events.length = 0; if (stop?.(g)) break; } return out; }
/** Turn every bot off so only the test acts. */
export const quiet = (g: Game) => { for (const a of g.actors) a.bot = null; return g; };
export const put = (a: Actor, x: number, z: number, y = 0) => { a.p.x = x; a.p.y = y; a.p.z = z; a.vel.x = a.vel.y = a.vel.z = 0; a.prev = { ...a.p }; };
export const mid = (r: { x0: number; x1: number; z0: number; z1: number }) => [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2] as const;
export { CT, T };
