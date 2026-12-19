import { initializeApp } from "./fb.js";
import { getDatabase, ref, onValue } from "./fb.js";
export * from "./fb.js";

export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const SH = [
  '<svg class="shape" viewBox="0 0 40 40"><path d="M20 5 37 34H3z" fill="#fff"/></svg>',
  '<svg class="shape" viewBox="0 0 40 40"><path d="M20 3 37 20 20 37 3 20z" fill="#fff"/></svg>',
  '<svg class="shape" viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#2a1d00"/></svg>',
  '<svg class="shape" viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="3" fill="#fff"/></svg>'];

export function connect() {
  const url = (window.QUIZ_CONFIG || {}).databaseURL || '';
  if (!/^https?:\/\//.test(url)) throw new Error('還沒設定資料庫網址：請打開 config.js，把 Firebase Realtime Database 的網址貼進去。');
  const app = initializeApp({ databaseURL: url.replace(/\/+$/, '') });
  const db = getDatabase(app);
  let offset = 0;
  onValue(ref(db, '.info/serverTimeOffset'), s => { offset = s.val() || 0; });
  const now = () => Date.now() + offset;
  return { db, now };
}

let ac = null; export let sound = { on: true };
export function beep(f, d, v = .15) {
  if (!sound.on) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.type = 'triangle';
    g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch (e) {}
}
export const fanfare = () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .25), i * 110));

// 計分：答對 500～1000 分，越快越高；答錯 0 分
export function points(ms, dur) { return Math.round(1000 * (1 - 0.5 * Math.min(1, Math.max(0, ms) / (dur * 1000)))); }

export function confetti() {
  const c = document.createElement('canvas'); c.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99';
  document.body.appendChild(c); const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#d9413a', '#2a66cc', '#efb230', '#24935a', '#e9d7b5', '#fff'];
  const P = Array.from({ length: 160 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * .6, vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 4, r: Math.random() * 6.3, s: 6 + Math.random() * 8, col: cols[Math.random() * 6 | 0] }));
  let t = 0; (function f() { x.clearRect(0, 0, c.width, c.height);
    P.forEach(p => { p.x += p.vx; p.y += p.vy; p.r += .1; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.col; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
    if (++t < 260) requestAnimationFrame(f); else c.remove(); })();
}
