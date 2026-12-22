import * as THREE from 'three';
import { clamp, wrap } from '../sim/math';
import type { Settings } from '../sim/progress';

export interface Frame { yaw: number; pitch: number }
/** Default touch layout, in percent from the right/left and bottom edges. */
export const TOUCH: Record<string, { x: number; y: number; s: number; icon: string; label: string }> = {
  fire: { x: 88, y: 60, s: 84, icon: 'fire', label: 'Fire' }, fire2: { x: 8, y: 30, s: 56, icon: 'fire', label: 'Fire (left)' }, ads: { x: 76, y: 78, s: 58, icon: 'ads', label: 'Aim' }, jump: { x: 94, y: 84, s: 54, icon: 'jump', label: 'Jump' }, crouch: { x: 85, y: 88, s: 50, icon: 'crouch', label: 'Crouch' }, reload: { x: 75, y: 56, s: 48, icon: 'reload', label: 'Reload' }, swap: { x: 66, y: 90, s: 48, icon: 'swap', label: 'Switch weapon' }, nade: { x: 94, y: 36, s: 50, icon: 'nade', label: 'Grenade' }, use: { x: 62, y: 62, s: 60, icon: 'use', label: 'Use' }, buy: { x: 22, y: 12, s: 46, icon: 'buy', label: 'Buy' }, knife: { x: 57, y: 91, s: 42, icon: 'knife', label: 'Knife' },
};
export class Input {
  keys = new Set<string>(); fire = false; ads = false; locked = false; touch: boolean; dyaw = 0; dpitch = 0; stick = { x: 0, y: 0, on: false, ox: 0, oy: 0 }; crouchOn = false; adsOn = false; private hits: string[] = []; enabled = false; editing = false; onLock: (l: boolean) => void = () => {}; onEdit: (id: string, x: number, y: number) => void = () => {}; private roles = new Map<number, { r: string; x: number; y: number; id?: string }>(); private gq: { yaw: number; pitch: number } | null = null; slow = 1; zoom = 1; lastTouch = 0;
  constructor(private el: HTMLElement, private pad: HTMLElement, public s: Settings, touch: boolean) {
    this.touch = touch; const press = (k: string) => this.hits.push(k);
    addEventListener('keydown', (e) => { if (!this.enabled) return; if (['Tab', 'Space', 'AltLeft', 'F1'].includes(e.code) || (e.ctrlKey && e.code !== 'KeyR' && e.code !== 'KeyI')) e.preventDefault(); if (!e.repeat) press(e.code); this.keys.add(e.code); }); addEventListener('keyup', (e) => this.keys.delete(e.code)); addEventListener('blur', () => this.reset());
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === el; this.onLock(this.locked); if (!this.locked) this.reset(); });
    addEventListener('mousemove', (e) => { if (!this.locked || !this.enabled) return; if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return; const k = 0.0021 * this.s.sens * (this.zoom > 1.05 ? this.s.adsSens / Math.pow(this.zoom, 0.85) : 1); this.dyaw -= e.movementX * k; this.dpitch -= e.movementY * k * (this.s.invert ? -1 : 1); });
    addEventListener('mousedown', (e) => { if (!this.enabled || !this.locked) return; press('Mouse' + e.button); if (e.button === 0) this.fire = true; if (e.button === 2) { if (this.s.holdAds) this.ads = true; else this.ads = !this.ads; } }); addEventListener('mouseup', (e) => { if (e.button === 0) this.fire = false; if (e.button === 2 && this.s.holdAds) this.ads = false; }); addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('wheel', (e) => { if (this.enabled && this.locked) press(e.deltaY > 0 ? 'WheelDown' : 'WheelUp'); }, { passive: true });
    pad.addEventListener('pointerdown', (e) => this.down(e)); pad.addEventListener('pointermove', (e) => this.move(e)); for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, (e) => this.up(e as PointerEvent)); pad.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    addEventListener('deviceorientation', (e) => { if (!this.enabled || !this.s.gyro || e.alpha === null) { this.gq = null; return; } const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(THREE.MathUtils.degToRad(e.beta ?? 0), THREE.MathUtils.degToRad(e.alpha), -THREE.MathUtils.degToRad(e.gamma ?? 0), 'YXZ')).multiply(new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -THREE.MathUtils.degToRad(screen.orientation?.angle ?? 0))); const f = new THREE.Vector3(0, 0, -1).applyQuaternion(q), n = { yaw: Math.atan2(-f.x, -f.z), pitch: Math.asin(clamp(f.y, -1, 1)) }; if (this.gq) { const k = this.s.gyroSens / Math.pow(this.zoom, 0.6), a = wrap(n.yaw - this.gq.yaw), b = n.pitch - this.gq.pitch; if (Math.abs(a) < 0.5 && Math.abs(b) < 0.5) { this.dyaw += a * k; this.dpitch += b * k; } } this.gq = n; });
  }
  async askGyro(): Promise<boolean> { const D = (window as any).DeviceOrientationEvent; if (!D) return false; if (D.requestPermission) { try { return (await D.requestPermission()) === 'granted'; } catch { return false; } } return true; }
  lock() { if (!this.touch && !this.locked) { const p = (this.el as any).requestPointerLock?.({ unadjustedMovement: true }); p?.catch?.(() => { try { const q: any = this.el.requestPointerLock(); q?.catch?.(() => {}); } catch { /* the user can click again */ } }); } }
  unlock() { if (this.locked) document.exitPointerLock(); }
  reset() { this.keys.clear(); this.fire = this.ads = this.adsOn = false; this.stick.on = false; this.stick.x = this.stick.y = 0; this.roles.clear(); }
  taps() { const h = this.hits; this.hits = []; return h; }
  has(...k: string[]) { return k.some((x) => this.keys.has(x)); }
  private down(e: PointerEvent) {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-t]'), id = b?.dataset.t; this.lastTouch = performance.now(); this.pad.setPointerCapture?.(e.pointerId);
    if (this.editing) { if (b) this.roles.set(e.pointerId, { r: 'edit', x: e.clientX, y: e.clientY, id }); return; } if (!this.enabled) return;
    if (id) { b!.classList.add('on'); this.roles.set(e.pointerId, { r: id, x: e.clientX, y: e.clientY }); if (id === 'fire' || id === 'fire2') this.fire = true; else if (id === 'crouch') this.crouchOn = !this.crouchOn; else if (id === 'ads') this.adsOn = !this.adsOn; else if (id === 'use') this.keys.add('KeyE'); else this.hits.push('t:' + id); navigator.vibrate?.(8); return; }
    if (e.clientX < innerWidth * 0.42 && !this.stick.on) { this.stick = { x: 0, y: 0, on: true, ox: e.clientX, oy: e.clientY }; this.roles.set(e.pointerId, { r: 'move', x: e.clientX, y: e.clientY }); } else this.roles.set(e.pointerId, { r: 'look', x: e.clientX, y: e.clientY });
  }
  private move(e: PointerEvent) {
    const o = this.roles.get(e.pointerId); if (!o) return; if (o.r === 'edit') { this.onEdit(o.id!, clamp((e.clientX / innerWidth) * 100, 3, 97), clamp((e.clientY / innerHeight) * 100, 5, 95)); return; }
    if (o.r === 'move') { const R = Math.min(70, innerHeight * 0.17) * this.s.touchScale; let x = (e.clientX - this.stick.ox) / R, y = (e.clientY - this.stick.oy) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.stick.x = Math.abs(l) < 0.14 ? 0 : x; this.stick.y = Math.abs(l) < 0.14 ? 0 : y; return; }
    const dx = e.clientX - o.x, dy = e.clientY - o.y; o.x = e.clientX; o.y = e.clientY; if (['look', 'fire', 'ads', 'jump'].includes(o.r)) { const sp = Math.hypot(dx, dy), acc = 1 + clamp((sp - 6) / 40, 0, 0.9), k = (0.0052 * this.s.touchSens * acc * this.slow * (420 / Math.max(320, Math.min(innerHeight, innerWidth)))) / Math.pow(this.zoom, 0.75); this.dyaw -= dx * k; this.dpitch -= dy * k * (this.s.invert ? -1 : 1); }
  }
  private up(e: PointerEvent) { const o = this.roles.get(e.pointerId); if (!o) return; this.roles.delete(e.pointerId); this.pad.querySelector(`[data-t="${o.r}"]`)?.classList.remove('on'); if (o.r === 'move') { this.stick.on = false; this.stick.x = this.stick.y = 0; } if (o.r === 'fire' || o.r === 'fire2') this.fire = [...this.roles.values()].some((q) => q.r === 'fire' || q.r === 'fire2'); if (o.r === 'use') this.keys.delete('KeyE'); }
}
