'use strict';
/* 星屑ラボ: プログラムで生成するアセット(音・BGM・宝箱アート・エンディングムービー) */
const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const LL = s => (typeof L === 'function' ? L(s) : s);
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

const NZ = () => { const c = AUD.ctx; if (!NZ.b) { const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; NZ.b = b; } return NZ.b; };
function noise(t0, d, f0, f1, v, dest) {
  const c = AUD.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = NZ(); s.loop = true; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + d);
  g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + d * .9); g.gain.exponentialRampToValueAtTime(.0001, t0 + d + .3);
  s.connect(f); f.connect(g); g.connect(dest); s.start(t0); s.stop(t0 + d + .4);
}
function boom(t0, v, dest) {
  const c = AUD.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(120, t0); o.frequency.exponentialRampToValueAtTime(35, t0 + 1.4);
  g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + 1.8);
  o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + 1.9); noise(t0, .05, 4000, 300, v * .8, dest);
}
const CHM = [[261.6, 329.6, 392], [196, 246.9, 293.7], [220, 261.6, 329.6], [174.6, 220, 261.6]];
function score(kind) {
  const c = S.sound ? AUD.get() : null; if (!c) return null;
  const M = c.createGain(), K = c.createDynamicsCompressor(); M.connect(K); K.connect(c.destination);
  const t0 = c.currentTime + .2, n = kind === 'op' ? 7 : 14;
  for (let i = 0; i < n; i++) {
    const ch = (kind === 'op' ? CH : CHM)[i % 4], t = t0 + i * 6;
    ch.forEach(f => tone(f, t, 6.5, 'sine', .05, M, 2));
    tone(ch[0] / 2, t, 6.5, 'sine', .07, M, .5);
    for (let k = 0; k < 12; k++) tone(PENT[(i * 3 + k * 2) % 6] * (kind === 'op' ? 1 : 2) * (k % 2 ? 1 : .5), t + k * .5 + .25, 1.8, 'triangle', .03, M, .02);
  }
  if (kind === 'op') { noise(t0 + 26, 6, 200, 6000, .12, M); boom(t0 + 32, .35, M); }
  else { noise(t0 + 12, 6, 200, 6000, .12, M); boom(t0 + 18, .35, M); noise(t0 + 30, 6, 200, 7000, .12, M); boom(t0 + 36, .4, M); }
  return M;
}
const playEnding = done => cinema('ed', done), playOpening = done => cinema('op', done);
function cinema(kind, done) {
  if (document.getElementById('ending')) return;
  const ED = kind === 'ed';
  BGM.stop(); AUD.lock = true;
  const box = document.createElement('div'); box.id = 'ending';
  box.innerHTML = '<canvas></canvas><button id="eskip">スキップ ⏭</button>'; document.body.append(box);
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'), DPR = Math.min(2, window.devicePixelRatio || 1);
  let W = 0, H = 0, raf = 0, fin = false, btn = false, lastFw = 0;
  const fit = () => { W = cv.width = Math.floor(innerWidth * DPR); H = cv.height = Math.floor(innerHeight * DPR); };
  fit(); addEventListener('resize', fit);
  const rnd = (a, b) => a + Math.random() * (b - a), ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const glow = (x, y, r, c0, c1) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const planet = (x, y, r, h, ring) => {
    const q = g.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); q.addColorStop(0, `hsl(${h},70%,72%)`); q.addColorStop(1, `hsl(${h + 20},60%,12%)`);
    g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    if (ring) { g.strokeStyle = `hsla(${h},60%,78%,.6)`; g.lineWidth = r * .14; g.beginPath(); g.ellipse(x, y, r * 1.8, r * .45, -.35, 0, 7); g.stroke(); }
  };
  const stars = Array.from({ length: 260 }, () => ({ x: Math.random(), y: Math.random(), z: rnd(.2, 1), p: Math.random() * 6 }));
  const neb = Array.from({ length: 7 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(.25, .6), h: rnd(210, 320), p: Math.random() * 6 }));
  const warp = Array.from({ length: 170 }, () => ({ a: Math.random() * 6.283, d: Math.random(), s: rnd(.4, 1) }));
  const arms = Array.from({ length: 1500 }, (_, i) => ({ r: Math.pow(Math.random(), .6), arm: i % 3, h: rnd(190, 330), j: rnd(-.3, .3) }));
  const shoot = [], fw = [];
  const CAP = ED ? [[1, 7, '最初は、ひとつの星屑だった。'], [9, 16, '掘って、集めて、育てて。'], [19, 27, 'やがて、星は銀河になり——'], [29, 37, 'ひとつの宇宙が、生まれた。']]
    : [[1, 5.5, '宇宙のはてに、ちいさな研究所があった。'], [7, 14, '星屑を集めて、育てて、また集めて——'], [16, 23, 'そのくり返しが、やがて宇宙になる。'], [25, 31, 'さあ、はじめよう。']];
  const FL = ED ? [18, 36] : [32];
  const cred = ['STARDUST LAB', '星屑ラボ', '', 'クリアおめでとう！', '', 'プレイ時間  ' + tm(S.clr[1] || S.play), '累計星屑  ' + fmt(S.total), '転生  ' + S.pres + '回', '', '映像・音楽  すべてコードで生成', 'Created with Claude', '', 'Thank you for playing'];
  const music = score(kind);
  const finish = () => {
    if (fin) return; fin = true; cancelAnimationFrame(raf); removeEventListener('resize', fit);
    if (music && AUD.ctx) music.gain.setTargetAtTime(0, AUD.ctx.currentTime, .3);
    box.remove(); AUD.lock = false; if (done) done();
  };
  box.querySelector('#eskip').onclick = finish;
  let last = performance.now(); const t0 = last, TC = 42;
  function frame(now) {
    if (fin) return;
    const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
    const m = Math.min(W, H), cx = W / 2, cy = H / 2, maxR = Math.hypot(W, H) / 2, lh = Math.max(34 * DPR, H * .06), v = 50 * DPR, tEnd = TC + (H + cred.length * lh) / v;
    const w = ED ? Math.max(t >= 36 && t < 41 ? 1 - (t - 36) / 5 : 0, t >= 18 && t < 22 ? .8 * (1 - (t - 18) / 4) : 0) : (t < 6 ? 0 : t < 10 ? (t - 6) / 4 : t < 16 ? 1 : t < 20 ? 1 - (t - 16) / 4 : 0);
    const sh = RM ? 0 : FL.reduce((a, f) => a + (t >= f && t < f + 1.2 ? (1 - (t - f) / 1.2) * 8 * DPR : 0), 0);
    g.save(); g.translate(rnd(-sh, sh), rnd(-sh, sh));
    g.globalAlpha = 1; const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#05050f'); bg.addColorStop(1, '#0d0824'); g.fillStyle = bg; g.fillRect(-20, -20, W + 40, H + 40);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const na = ED ? ease((t - 12) / 8) : ease((t - 2) / 8);
    g.globalCompositeOperation = 'lighter';
    neb.forEach(b => glow(b.x * W + Math.sin(t * .05 + b.p) * m * .1, b.y * H + Math.cos(t * .04 + b.p) * m * .08, b.r * m, `hsla(${b.h},70%,45%,${.2 * na})`, `hsla(${b.h},70%,45%,0)`));
    g.globalCompositeOperation = 'source-over';
    stars.forEach(s => { g.globalAlpha = Math.min(1, t / 3) * (.3 + .7 * (.5 + .5 * Math.sin(t * 2 * s.z + s.p))) * s.z * (1 - .8 * w); g.fillStyle = '#fff'; g.fillRect(s.x * W, ((s.y + t * .004 * s.z) % 1) * H, 1.5 * DPR * s.z, 1.5 * DPR * s.z); });
    if (w > .02) {
      g.strokeStyle = '#b4d2ff';
      warp.forEach(x => {
        x.d += dt * (.06 + w * 1.6) * x.s; if (x.d > 1) x.d = .02;
        const r0 = x.d * maxR, r1 = Math.min(1.1, x.d * (1 + w * .35)) * maxR, ca = Math.cos(x.a), sa = Math.sin(x.a);
        g.globalAlpha = Math.min(1, x.d * 2) * w; g.lineWidth = 1.2 * DPR * x.s; g.beginPath(); g.moveTo(cx + ca * r0, cy + sa * r0); g.lineTo(cx + ca * r1, cy + sa * r1); g.stroke();
      });
    }
    g.globalAlpha = 1;
    if (t > 3 && Math.random() < dt * .6) shoot.push({ x: rnd(.2, 1) * W, y: rnd(0, .5) * H, vx: -rnd(.6, 1.1) * W, vy: rnd(.2, .5) * H, l: 1 });
    g.strokeStyle = '#fff'; g.lineWidth = 2 * DPR;
    for (let i = shoot.length - 1; i >= 0; i--) { const s = shoot[i]; s.x += s.vx * dt * .8; s.y += s.vy * dt * .8; s.l -= dt * 1.2; if (s.l <= 0) { shoot.splice(i, 1); continue; } g.globalAlpha = s.l; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * .07, s.y - s.vy * .07); g.stroke(); }
    g.globalAlpha = 1;
    if (!ED) {
      if (t > 15) {
        const e = ease((t - 16) / 6), R = m * 1.15, my = H + R - m * .36 * e, top = my - R, dr = m * .06;
        const mg = g.createRadialGradient(cx - R * .3, my - R * .45, R * .1, cx, my, R); mg.addColorStop(0, '#aab6d8'); mg.addColorStop(.6, '#3d4670'); mg.addColorStop(1, '#0b0d1c');
        g.globalAlpha = Math.min(1, (t - 15) / 1.5); g.fillStyle = mg; g.beginPath(); g.arc(cx, my, R, 0, 7); g.fill();
        g.strokeStyle = 'rgba(130,170,255,.45)'; g.lineWidth = 3 * DPR; g.stroke();
        [[-.35, .1, .08], [.3, .06, .06], [-.1, .2, .05], [.5, .22, .07]].forEach(c => { g.fillStyle = 'rgba(20,25,50,.35)'; g.beginPath(); g.arc(cx + c[0] * R * .8, top + c[1] * R * .8, c[2] * R, 0, 7); g.fill(); });
        g.fillStyle = '#1c2140'; g.fillRect(cx - dr * 1.3, top - dr * .12, dr * 2.6, dr * .3);
        const dg = g.createLinearGradient(0, top - dr, 0, top); dg.addColorStop(0, 'rgba(160,210,255,.85)'); dg.addColorStop(1, 'rgba(60,90,160,.7)'); g.fillStyle = dg; g.beginPath(); g.arc(cx, top, dr, Math.PI, 0); g.fill();
        const lit = ease((t - 20) / 4);
        for (let k = -1; k <= 1; k++) { glow(cx + k * dr * .45, top - dr * .3, dr * .5, `rgba(255,220,140,${lit * .8})`, 'rgba(255,220,140,0)'); }
        g.strokeStyle = '#8fa0d0'; g.lineWidth = 2 * DPR; g.beginPath(); g.moveTo(cx + dr * .5, top - dr * .85); g.lineTo(cx + dr * .5, top - dr * 1.6); g.stroke();
        if (Math.sin(t * 5) > 0) glow(cx + dr * .5, top - dr * 1.6, dr * .25, 'rgba(255,80,80,.95)', 'rgba(255,80,80,0)');
        g.globalAlpha = 1;
        if (t > 24) {
          g.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 40; i++) { const u = (t * .4 + i / 40) % 1, ty = top - dr, oy = H * .34; glow(cx + Math.sin(u * 6 + i) * m * .04 * (1 - u), ty + (oy - ty) * u, m * .008, `rgba(200,190,255,${Math.sin(u * Math.PI) * .9})`, 'rgba(200,190,255,0)'); }
          g.globalCompositeOperation = 'source-over';
        }
      }
      const r = m * (.012 + .11 * ease((t - 24) / 8)) * (1 + .05 * Math.sin(t * 3)), oy = H * .34, oa = ease(t / 3);
      g.globalAlpha = oa; glow(cx, oy, r * 3, 'rgba(140,110,255,.55)', 'rgba(124,92,255,0)'); glow(cx, oy, r * 1.2, 'rgba(255,255,255,.95)', 'rgba(200,190,255,0)');
      if (t > 26) for (let k = 0; k < 3; k++) { const q = (t * .5 + k / 3) % 1; g.globalAlpha = (1 - q) * .5; g.strokeStyle = '#c8bcff'; g.lineWidth = 2 * DPR; g.beginPath(); g.arc(cx, oy, q * m * .5, 0, 7); g.stroke(); }
      g.globalAlpha = 1;
    } else {
      const orb = Math.min(1, t / 6) * (t < 18 ? 1 : Math.max(0, 1 - (t - 18) / 6));
      if (orb > 0) { const r = m * .06 * orb * (1 + .06 * Math.sin(t * 3)); glow(cx, cy, r * 3, 'rgba(140,110,255,.6)', 'rgba(124,92,255,0)'); glow(cx, cy, r * 1.1, 'rgba(255,255,255,.95)', 'rgba(200,190,255,0)'); }
      if (t > 8 && t < 30) {
        const k = Math.min(1, (t - 8) / 6) * (t > 24 ? Math.max(0, (30 - t) / 6) : 1);
        for (let i = 0; i < 48; i++) { const a = t * (.6 + (i % 5) * .15) + i, rr = m * (.12 + (i % 8) * .04) * (1 + .1 * Math.sin(t + i)); g.fillStyle = `hsla(${200 + i * 5},90%,70%,${k * .9})`; g.beginPath(); g.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .55, (1.5 + i % 3) * DPR, 0, 7); g.fill(); }
      }
      if (t > 18) {
        const k = Math.min(1, (t - 18) / 12), sc = m * (.1 + .38 * k) * (1 + Math.max(0, t - 36) * .004), rot = t * .15, gal = t > TC ? Math.max(.35, 1 - (t - TC) * .1) : 1;
        g.globalCompositeOperation = 'lighter';
        arms.forEach(p => { const ang = p.arm * 2.094 + p.r * 5 + rot + p.j * (.3 + p.r), rad = p.r * sc, s = (1 + (1 - p.r) * 2) * DPR; g.globalAlpha = k * gal * (.3 + .6 * (1 - p.r)); g.fillStyle = `hsl(${p.h},80%,${55 + (1 - p.r) * 30}%)`; g.fillRect(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * .6, s, s); });
        g.globalAlpha = k * gal; glow(cx, cy, sc * .4, 'rgba(255,240,200,.9)', 'rgba(255,200,120,0)');
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        if (t > 30) for (let i = 0; i < 4; i++) { const a = t * (.35 - .06 * i) + i * 1.7, rad = sc * (.55 + .22 * i); g.globalAlpha = ease((t - 30) / 3) * gal; planet(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * .5, m * (.018 + .006 * i) * (1 + Math.sin(a) * .15), [200, 20, 320, 140][i], i % 2); }
        g.globalAlpha = 1;
      }
      if (t > 36 && t - lastFw > rnd(.5, 1.2)) {
        lastFw = t; const fx = rnd(.15, .85) * W, fy = rnd(.12, .5) * H, h = rnd(0, 360);
        for (let i = 0; i < 80; i++) { const a = rnd(0, 6.283), sp = rnd(.1, .5) * m; fw.push({ x: fx, y: fy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, l: rnd(.9, 1.6), h: h + rnd(-20, 20) }); }
        try { if (music) tone(PENT[Math.floor(Math.random() * 6)] * 2, AUD.ctx.currentTime, .5, 'triangle', .05, music); } catch (e) { }
      }
      g.globalCompositeOperation = 'lighter';
      for (let i = fw.length - 1; i >= 0; i--) { const p = fw[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += m * .25 * dt; p.vx *= .99; p.l -= dt; if (p.l <= 0) { fw.splice(i, 1); continue; } g.globalAlpha = Math.min(1, p.l); g.fillStyle = `hsl(${p.h},100%,65%)`; g.fillRect(p.x, p.y, 2.5 * DPR, 2.5 * DPR); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    g.restore(); g.textAlign = 'center'; g.textBaseline = 'middle';
    CAP.forEach(x => {
      const a = Math.min(1, t - x[0], x[1] - t); if (a <= 0) return;
      g.globalAlpha = a; g.fillStyle = '#fff'; g.shadowColor = '#000'; g.shadowBlur = 8 * DPR; g.font = `${Math.min(W * .05, Math.max(22 * DPR, m * .04))}px sans-serif`; g.fillText(LL(x[2]), cx, H * .82); g.shadowBlur = 0;
    });
    if (ED && t > TC - 1) {
      const y0 = H * 1.02 - (t - TC) * v;
      cred.forEach((s, i) => {
        const y = y0 + i * lh, a = Math.max(0, Math.min(1, y / (H * .2), (H * .95 - y) / (H * .2)));
        if (!s || a <= 0) return;
        g.globalAlpha = a; g.fillStyle = i < 2 ? '#ffd84d' : '#fff'; g.font = `${i < 2 ? lh * .95 : lh * .6}px sans-serif`; g.fillText(LL(s), cx, y);
      });
    }
    if (ED && t > tEnd) {
      g.globalAlpha = Math.min(1, (t - tEnd) / 2); g.fillStyle = '#fff'; g.shadowColor = '#ffd84d'; g.shadowBlur = 30 * DPR; g.font = `700 ${m * .09}px sans-serif`; g.fillText('THE END', cx, cy); g.shadowBlur = 0;
    }
    if (!ED && t > 32) {
      const full = 'STARDUST LAB', shown = Math.min(full.length, Math.floor((t - 32.5) * 7));
      g.globalAlpha = Math.min(1, (t - 32) / 1.5); g.font = `800 ${Math.min(W * .11, m * .12)}px sans-serif`;
      if ('letterSpacing' in g) g.letterSpacing = Math.round(m * .012) + 'px';
      const tw = g.measureText(full).width, gr = g.createLinearGradient(cx - tw / 2, 0, cx + tw / 2, 0);
      gr.addColorStop(0, '#ffe9a8'); gr.addColorStop(.5, '#ffd84d'); gr.addColorStop(1, '#ff9f43');
      g.textAlign = 'left'; g.fillStyle = gr; g.shadowColor = '#ffb347'; g.shadowBlur = 30 * DPR; if (shown > 0) g.fillText(full.slice(0, shown), cx - tw / 2, H * .6);
      g.shadowBlur = 0; if ('letterSpacing' in g) g.letterSpacing = '0px'; g.textAlign = 'center';
      g.globalAlpha = ease((t - 35) / 1.5); g.fillStyle = '#fff'; g.font = `${Math.min(W * .045, m * .04)}px sans-serif`; g.fillText(LL('星屑ラボ — 宇宙を、育てよう。'), cx, H * .68);
    }
    const fa = FL.reduce((a, f) => { const x = t - f; return Math.max(a, x < -.25 ? 0 : x < 0 ? 1 + x / .25 : Math.max(0, 1 - x / 1.4)); }, 0);
    if (fa > 0) { g.globalAlpha = fa; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); }
    g.globalAlpha = 1; const vg = g.createRadialGradient(cx, cy, m * .35, cx, cy, maxR); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    const bar = H * .08 * ease(t / 1.5); g.fillStyle = '#000'; g.fillRect(0, 0, W, bar); g.fillRect(0, H - bar, W, bar);
    if (!btn && (ED ? t > tEnd : t > 36)) { btn = true; const b = document.createElement('button'); b.id = 'econt'; b.textContent = ED ? 'つづけて遊ぶ' : 'はじめる'; b.onclick = finish; box.append(b); }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
}
