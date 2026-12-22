export type TierId = 'low' | 'mid' | 'high' | 'ultra';
export interface Tier { id: TierId; std: boolean; tex: 512 | 1024; normal: boolean; shadow: number; post: boolean; msaa: number; maxPR: number; minScale: number; particles: number; puffs: number; aniso: number; far: number; decals: number; clouds: boolean; shells: boolean }
export const TIERS: Record<TierId, Tier> = {
  low: { id: 'low', std: false, tex: 512, normal: false, shadow: 0, post: false, msaa: 0, maxPR: 1, minScale: 0.5, particles: 260, puffs: 13, aniso: 1, far: 12, decals: 40, clouds: false, shells: false },
  mid: { id: 'mid', std: true, tex: 512, normal: true, shadow: 0, post: false, msaa: 0, maxPR: 1.25, minScale: 0.6, particles: 500, puffs: 20, aniso: 4, far: 20, decals: 90, clouds: true, shells: true },
  high: { id: 'high', std: true, tex: 1024, normal: true, shadow: 1024, post: true, msaa: 2, maxPR: 1.5, minScale: 0.65, particles: 900, puffs: 28, aniso: 8, far: 34, decals: 160, clouds: true, shells: true },
  ultra: { id: 'ultra', std: true, tex: 1024, normal: true, shadow: 2048, post: true, msaa: 4, maxPR: 2, minScale: 0.75, particles: 1400, puffs: 38, aniso: 16, far: 60, decals: 260, clouds: true, shells: true },
};
export const ORDER: TierId[] = ['low', 'mid', 'high', 'ultra'];
export const isTouch = () => matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1 && !matchMedia('(pointer: fine)').matches;

/** First guess for Auto. The governor corrects it once real frame times are known. */
export function guessTier(gl: WebGL2RenderingContext): TierId {
  const ext = gl.getExtension('WEBGL_debug_renderer_info'), name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)).toLowerCase(), cores = navigator.hardwareConcurrency || 4, mem = (navigator as any).deviceMemory ?? 4;
  if (/swiftshader|llvmpipe|software|basic render/.test(name)) return 'low';
  if (isTouch()) { if (/apple gpu/.test(name)) return 'mid'; const ad = name.match(/adreno[^0-9]*(\d+)/); if (ad) return +ad[1] >= 640 ? 'mid' : 'low'; return cores >= 8 && mem >= 8 ? 'mid' : 'low'; }
  if (/rtx [345]0[6-9]0|rx (6[7-9]|7[7-9]|9)\d\d|apple m\d (pro|max|ultra)/.test(name)) return 'ultra';
  if (/nvidia|geforce|rtx|gtx|radeon rx|apple m/.test(name)) return 'high'; return 'mid';
}

/** Keeps the frame rate up by changing resolution first, and suggesting a lower tier only if that is not enough. */
export class Governor {
  scale = 1; private acc = 0; private n = 0; private slow = 0; private fast = 0; private hold = 1.5; private step = 0.08; private tried: { scale: number; avg: number } | null = null; private rest = 0; suggest: -1 | 0 | 1 = 0;
  frame(ms: number, target: number, min: number): boolean {
    if (ms > 250) return false; this.acc += ms; this.n++; if (this.acc < 500) return false;
    const avg = this.acc / this.n; this.acc = 0; this.n = 0; if (this.hold > 0) { this.hold -= 0.5; return false; }
    const want = 1000 / target, old = this.scale; this.rest = Math.max(0, this.rest - 0.5);
    // If fewer pixels did not help, the processor is the limit: give the sharpness back.
    if (this.tried) { const t = this.tried; this.tried = null; if (avg > t.avg * 0.94 && avg > want * 1.12) { this.scale = t.scale; this.rest = 12; this.hold = 1; if (avg > want * 1.6) this.slow += 3; if (this.slow > 7) this.suggest = -1; return Math.abs(old - this.scale) > 0.02; } }
    if (this.rest > 0 && avg > want * 1.12) { if (avg > want * 1.6 && ++this.slow > 7) this.suggest = -1; return false; }
    if (avg > want * 1.12) { this.tried = { scale: old, avg }; this.scale = Math.max(min, this.scale * Math.max(0.8, Math.sqrt(want / avg))); this.fast = 0; this.slow = this.scale <= min + 0.01 && avg > want * 1.3 ? this.slow + 1 : 0; }
    else if (avg < want * 1.04) { this.slow = 0; if (++this.fast > 5 && this.scale < 1) { this.scale = Math.min(1, this.scale + this.step); this.fast = 0; } } else this.fast = 0;
    this.suggest = this.slow > 7 ? -1 : 0; if (Math.abs(old - this.scale) > 0.02) { this.hold = 1; return true; } this.scale = old; this.tried = null; return false;
  }
  reset(scale = 1) { this.scale = scale; this.tried = null; this.rest = 0; this.slow = this.fast = 0; this.hold = 2; this.suggest = 0; }
}
