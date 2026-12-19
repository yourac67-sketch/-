'use strict';
/* 星屑ラボ: プログラムで生成するアセット(音・BGM・宝箱アート・エンディングムービー) */
const AUD = {
  ctx: null, lock: false,
  get() {
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    } catch (e) { return null; }
  }
};
function tone(f, t0, d, type, v, dest, att) {
  const c = AUD.ctx, o = c.createOscillator(), g = c.createGain(), a = att || .04;
  o.type = type || 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + Math.min(a, d / 2)); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
  o.connect(g); g.connect(dest || c.destination); o.start(t0); o.stop(t0 + d + .05);
}
const SFX = {
  buy: [[660, 0, .08], [880, .06, .1]],
  level: [[523, 0, .12], [659, .1, .12], [784, .2, .25]],
  chest: [[784, 0, .1], [988, .07, .1], [1175, .14, .1], [1568, .21, .3]]
};
function sfx(name, r) {
  try {
    if (!S.sound) return;
    const c = AUD.get(); if (!c) return;
    const t = c.currentTime, list = SFX[name] || [];
    list.slice(0, name === 'chest' ? 2 + (r || 0) : 9).forEach(n => tone(n[0], t + n[1], n[2], 'triangle', .06));
  } catch (e) { }
}
const CH = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7]], PENT = [440, 523.3, 587.3, 659.3, 784, 880];
function chordBar(t, i, v, dest) {
  CH[i % 4].forEach(f => tone(f, t, 6.5, 'sine', v, dest, 2));
  for (let k = 0; k < 6; k++) tone(PENT[(i * 3 + k * 2) % 6] * (k % 2 ? 1 : .5), t + k + .5, 2, 'triangle', v * .7, dest, .02);
}
const BGM = {
  on: false, timer: 0, bar: 0, next: 0, g: null,
  start() {
    const c = AUD.get(); if (!c) return;
    this.on = true; this.g = c.createGain(); this.g.gain.value = 1; this.g.connect(c.destination);
    this.next = c.currentTime + .1; this.timer = setInterval(() => this.sched(), 1000); this.sched();
  },
  stop() {
    this.on = false; clearInterval(this.timer);
    if (this.g && AUD.ctx) this.g.gain.setTargetAtTime(0, AUD.ctx.currentTime, .15);
  },
  sched() { const c = AUD.ctx; while (this.next < c.currentTime + 3) { chordBar(this.next, this.bar++, .022, this.g); this.next += 6; } }
};
setInterval(() => {
  try { const want = S.bgm && S.sound && !AUD.lock; if (want && !BGM.on) BGM.start(); if (!want && BGM.on) BGM.stop(); } catch (e) { }
}, 500);
document.addEventListener('pointerdown', () => { if (AUD.ctx) AUD.get(); });

const CHC = [['#8b5a2b', '#a9743c'], ['#7b8794', '#b5c0cb'], ['#c99100', '#ffd84d'], ['#7c5cff', '#ff7cf2']];
function chestSVG(r) {
  const a = CHC[r][0], b = CHC[r][1], id = 'cg' + r + Math.random().toString(36).slice(2, 6);
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5c8a"/><stop offset=".35" stop-color="#ffd84d"/><stop offset=".7" stop-color="#2ecc71"/><stop offset="1" stop-color="#27d3ff"/></linearGradient></defs><rect x="8" y="26" width="48" height="28" rx="4" fill="${r === 3 ? `url(#${id})` : a}"/><path d="M8 30V22a8 8 0 0 1 8-8h32a8 8 0 0 1 8 8v8z" fill="${b}"/><rect x="8" y="30" width="48" height="5" fill="#0004"/><rect x="28" y="28" width="8" height="12" rx="2" fill="#ffe9a8" stroke="#0006"/><circle cx="32" cy="34" r="2" fill="#0007"/><path d="M50 8l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#fff" opacity=".9"/></svg>`;
}

function playEnding(done) {
  if (document.getElementById('ending')) return;
  BGM.stop(); AUD.lock = true;
  const box = document.createElement('div'); box.id = 'ending';
  box.innerHTML = '<canvas></canvas><button id="eskip">スキップ ⏭</button>';
  document.body.append(box);
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'), DPR = Math.min(2, window.devicePixelRatio || 1);
  let W = 0, H = 0, raf = 0, fin = false, music = null, btn = false;
  const fit = () => { W = cv.width = Math.floor(innerWidth * DPR); H = cv.height = Math.floor(innerHeight * DPR); };
  fit(); addEventListener('resize', fit);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const stars = Array.from({ length: 220 }, () => ({ x: Math.random(), y: Math.random(), z: rnd(.2, 1), p: Math.random() * 6 }));
  const arms = Array.from({ length: 1100 }, (_, i) => ({ r: Math.pow(Math.random(), .6), arm: i % 3, h: rnd(200, 300), j: rnd(-.3, .3) }));
  const TXT = [[1, 7, '最初は、ひとつの星屑だった。'], [9, 16, '掘って、集めて、育てて。'], [19, 27, 'やがて、星は銀河になり——'], [29, 37, 'ひとつの宇宙が、生まれた。']];
  const cred = ['STARDUST LAB', '星屑ラボ', '', 'クリアおめでとう！', '', 'プレイ時間  ' + tm(S.clr[1] || S.play), '累計星屑  ' + fmt(S.total), '転生  ' + S.pres + '回', '', 'Created with Claude', 'Thank you for playing'];
  if (S.sound) { const c = AUD.get(); if (c) { music = c.createGain(); music.connect(c.destination); for (let i = 0; i < 12; i++) chordBar(c.currentTime + .2 + i * 6, i, .05, music); } }
  const finish = () => {
    if (fin) return; fin = true; cancelAnimationFrame(raf); removeEventListener('resize', fit);
    if (music && AUD.ctx) music.gain.setTargetAtTime(0, AUD.ctx.currentTime, .3);
    box.remove(); AUD.lock = false; if (done) done();
  };
  box.querySelector('#eskip').onclick = finish;
  const t0 = performance.now(), TC = 38;
  function frame(now) {
    if (fin) return;
    const t = (now - t0) / 1000, m = Math.min(W, H), cx = W / 2, cy = H / 2, lh = Math.max(34 * DPR, H * .06), v = 50 * DPR, tEnd = TC + (H + cred.length * lh) / v;
    g.globalAlpha = 1; g.fillStyle = '#05050f'; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    stars.forEach(s => { g.globalAlpha = Math.min(1, t / 3) * (.3 + .7 * (.5 + .5 * Math.sin(t * 2 * s.z + s.p))) * s.z; g.fillStyle = '#fff'; g.fillRect(s.x * W, ((s.y + t * .004 * s.z) % 1) * H, 1.5 * DPR * s.z, 1.5 * DPR * s.z); });
    g.globalAlpha = 1;
    const orb = Math.min(1, t / 6) * (t < 18 ? 1 : Math.max(0, 1 - (t - 18) / 6));
    if (orb > 0) {
      const r = m * .06 * orb * (1 + .06 * Math.sin(t * 3)), gr = g.createRadialGradient(cx, cy, 0, cx, cy, r * 3);
      gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.3, 'rgba(124,92,255,.8)'); gr.addColorStop(1, 'rgba(124,92,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r * 3, 0, 7); g.fill();
    }
    if (t > 8 && t < 30) {
      const k = Math.min(1, (t - 8) / 6) * (t > 24 ? Math.max(0, (30 - t) / 6) : 1);
      for (let i = 0; i < 48; i++) {
        const a = t * (.6 + (i % 5) * .15) + i, rr = m * (.12 + (i % 8) * .04) * (1 + .1 * Math.sin(t + i));
        g.fillStyle = `hsla(${200 + i * 5},90%,70%,${k * .9})`; g.beginPath(); g.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .55, (1.5 + i % 3) * DPR, 0, 7); g.fill();
      }
    }
    if (t > 18) {
      const k = Math.min(1, (t - 18) / 12), sc = m * (.1 + .38 * k) * (t > 38 ? 1 + (t - 38) * .005 : 1), rot = t * .15, gal = t > TC ? Math.max(.35, 1 - (t - TC) * .1) : 1;
      arms.forEach(p => {
        const ang = p.arm * 2.094 + p.r * 5 + rot + p.j * (.3 + p.r), rad = p.r * sc;
        g.globalAlpha = k * gal * (.35 + .65 * (1 - p.r)); g.fillStyle = `hsl(${p.h},80%,${60 + (1 - p.r) * 30}%)`;
        const s = (1 + (1 - p.r) * 2) * DPR; g.fillRect(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * .6, s, s);
      });
      g.globalAlpha = k * gal; const cg = g.createRadialGradient(cx, cy, 0, cx, cy, sc * .35);
      cg.addColorStop(0, 'rgba(255,240,200,.9)'); cg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = cg; g.beginPath(); g.arc(cx, cy, sc * .35, 0, 7); g.fill(); g.globalAlpha = 1;
    }
    TXT.forEach(x => {
      const a = Math.min(1, t - x[0], x[1] - t); if (a <= 0) return;
      g.globalAlpha = a; g.fillStyle = '#fff'; g.font = `${Math.min(W * .05, Math.max(22 * DPR, m * .04))}px sans-serif`; g.fillText(x[2], cx, H * .84);
    });
    if (t > TC - 1) {
      const y0 = H * 1.02 - (t - TC) * v;
      cred.forEach((s, i) => {
        const y = y0 + i * lh, a = Math.max(0, Math.min(1, y / (H * .2), (H * .95 - y) / (H * .2)));
        if (!s || a <= 0) return;
        g.globalAlpha = a; g.fillStyle = i < 2 ? '#ffd84d' : '#fff'; g.font = `${i < 2 ? lh * .95 : lh * .6}px sans-serif`; g.fillText(s, cx, y);
      });
    }
    if (t > tEnd) {
      g.globalAlpha = Math.min(1, (t - tEnd) / 2); g.fillStyle = '#fff'; g.font = `700 ${m * .09}px sans-serif`; g.fillText('THE END', cx, cy);
      if (!btn) { btn = true; const b = document.createElement('button'); b.id = 'econt'; b.textContent = 'つづけて遊ぶ'; b.onclick = finish; box.append(b); }
    }
    g.globalAlpha = 1; raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
}
