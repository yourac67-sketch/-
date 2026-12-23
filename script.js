'use strict';
const $ = s => document.querySelector(s), KEY = 'stardustLab', VER = 3, VERSION = '1.0.0';
const SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
const fmt = n => {
  if (!isFinite(n) || isNaN(n)) return '∞';
  if (n < 1000) return n < 10 && n % 1 ? n.toFixed(2) : n < 100 && n % 1 ? n.toFixed(1) : '' + Math.floor(n);
  if (S.notn) return n.toExponential(2).replace('+', '');
  const e = Math.floor(Math.log10(n) / 3);
  if (e >= SUF.length) return n.toExponential(2).replace('+', '');
  return (n / 10 ** (e * 3)).toFixed(2) + SUF[e];
};
const tm = s => `${s / 3600 | 0}h ${s % 3600 / 60 | 0}m ${s % 60 | 0}s`;
// [icon, name, base cost, base production/sec]
const GEN = [['⛏️', '星屑採集機', 15, .2], ['🌙', '月面ドリル', 120, 1.5], ['☄️', '彗星ネット', 1300, 9], ['🛰️', '軌道工房', 14e3, 55], ['🕳️', 'ブラックホール炉', 150e3, 320], ['🌌', '銀河鉱山', 1.7e6, 1900], ['⏳', '時空ファクトリー', 24e6, 12e3], ['👁️', '宇宙意志', 400e6, 80e3]];
const GROW = 1.15, MILE = [25, 50, 100, 200, 400];
// [icon, name, desc, base cost, growth, max]
const UPS = [['👆', 'クリック強化', 'クリック基礎値 +2', 50, 1.55], ['⚡', 'クリティカル率', '+1%(基本5%・最大50%)', 400, 1.9, 45], ['💥', 'クリティカル倍率', '+0.5倍(基本5倍)', 900, 1.8], ['🌟', '全体倍率', '全体 +10%', 5e3, 2.6], ['🔗', 'シナジー', 'クリックが毎秒産出の1%×Lv加算', 2e4, 2.4], ['🧲', '宝箱マグネット', '宝箱を自動で回収(Lvごとに速く・鉱石ショップの回収ドローンと重なる)', 5e4, 3, 5]];
const PUP = [['🖱️', '永続クリック倍率', 'クリック ×1.5', 1, 2.2, 30], ['🏭', '永続生産倍率', '生産 ×1.5', 1, 2.2, 30], ['💤', 'オフライン強化', '効率+10%・上限+2時間', 2, 2.5, 8], ['💰', '開拓資金', '転生後の初期資金 +1,000', 3, 3, 10], ['🤖', 'オートクリッカー', '毎秒2クリック×Lv', 5, 2.5, 10], ['⚙️', '自動購入', '施設・強化・DM強化・鉱石強化を自動購入。Lvごとに速くなる(1秒→0.1秒間隔)', 20, 1.6, 10], ['🌠', 'ボーナス延長', 'ボーナスタイムが10秒長くなる', 4, 2.2, 10], ['🔮', '共鳴するボーナス', 'ボーナス倍率のDM係数 +0.25', 6, 2.4, 10], ['🎲', '宝箱の導き', '宝箱の出現間隔 -8%', 6, 2.3, 8], ['💎', '鉱石の導き', '虹の鉱石のドロップ率 +25%', 8, 2.4, 8], ['🗡️', 'クリティカル極意', 'クリティカル倍率 +1倍', 3, 2, 20], ['🌑', '暗黒の共鳴', 'DM1つの全体ボーナス +0.5%', 10, 2.6, 10]];
const ACH = [['👆', '100クリック', s => s.clicks >= 100], ['🖱️', '1,000クリック', s => s.clicks >= 1e3], ['🔥', '10,000クリック', s => s.clicks >= 1e4], ['💫', '累計 1K', s => s.total >= 1e3], ['🌠', '累計 1M', s => s.total >= 1e6], ['🌌', '累計 1B', s => s.total >= 1e9], ['🪐', '累計 1T', s => s.total >= 1e12], ['🏭', '施設100基', s => s.gen.reduce((a, b) => a + b) >= 100], ['♻️', '初転生', s => s.pres >= 1], ['💥', 'クリティカル50回', s => s.crits >= 50], ['🎁', '福の神', s => s.luckies >= 3, 1], ['🌙', '夜更かし', s => s.play >= 7200, 1], ['🌈', '虹の発見', s => s.oreE >= 1, 1], ['👑', '伝説の宝箱', s => s.chest[3] >= 1, 1], ['🤖', '自動化の始まり', s => s.pu[5] >= 1], ['🧰', '宝箱20個', s => s.luckies >= 20], ['📈', '毎秒 1M', s => s.best >= 1e6], ['🔮', '転生10回', s => s.pres >= 10], ['⭐', 'Lv20', s => s.lv >= 20], ['💎', '鉱石10個', s => s.oreE >= 10], ['🔬', '研究者', s => s.rs.some(x => x)], ['🌌', '宇宙の完成', s => s.clr[0]], ['🎮', 'ミニゲーム初挑戦', s => s.mg[0] || s.mg[1] || s.mg[2]]];
// [icon, name, desc, cost, seconds]
const RS = [['🔬', '効率化研究', '全体 +10%', 1e4, 60], ['🧪', 'クリック理論', 'クリック ×1.5', 1e5, 180], ['📡', '宝箱レーダー', '宝箱の出現間隔 -15%', 1e6, 300], ['🧬', '生産最適化', '施設の生産 ×1.5', 1e7, 600], ['⛏️', '深宇宙探査', '虹の鉱石のドロップ +50%', 5e7, 900], ['⚛️', '量子錬成', '全体 ×2', 1e9, 1800]];
// クリア条件 [名前, 現在値, 目標]
const CL = [['累計星屑 1Qa', s => s.total, 1e15], ['転生 2回', s => s.pres, 2], ['研究をすべて完了', s => s.rs.filter(x => x).length, RS.length], ['実績を15個解除', s => Object.keys(s.ach).length, 15]];
const def = () => ({ v: VER, cash: 0, run: 0, total: 0, clicks: 0, crits: 0, gen: GEN.map(() => 0), up: UPS.map(() => 0), pu: PUP.map(() => 0), dm: 0, dmE: 0, pres: 0, lv: 1, xp: 0, ach: {}, play: 0, last: Date.now(), daily: '', streak: 0, best: 0, sound: true, amt: 1, luckies: 0, ore: 0, oreE: 0, ou: [0, 0, 0], theme: 0, notn: 0, bgm: 0, vib: 1, wake: 0, op: 0, mg: [0, 0, 0, 0, 0, 0], auto: [1, 1, 1, 1], nt: [1, 1], clr: [0, 0], rq: [0, 0], rs: RS.map(() => 0), chest: [0, 0, 0, 0], ms: null });
function norm(o) {
  const d = def();
  if (!o || typeof o !== 'object') return d;
  for (const k in d) { const v = o[k]; if (typeof v === typeof d[k] && (typeof v !== 'number' || isFinite(v))) d[k] = v; }
  ['gen', 'up', 'pu', 'ou', 'chest', 'auto', 'nt', 'rq', 'rs', 'clr', 'mg'].forEach(k => { const src = Array.isArray(o[k]) ? o[k] : []; d[k] = def()[k].map((_, i) => Math.max(0, Math.floor(+src[i]) || 0)); });
  d.ach = o.ach && typeof o.ach === 'object' ? o.ach : {};
  if (!Array.isArray(o.auto)) d.auto = [1, 1, 1, 1];
  if (!Array.isArray(o.nt)) d.nt = [1, 1];
  d.lv = Math.max(1, d.lv); d.v = VER;
  return d;
}
const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } };
let AC = {}; try { AC = JSON.parse(LS('stardustAcc')) || {}; } catch (e) { }
let cur = LS('stardustCur') || ''; if (cur && !Object.hasOwn(AC, cur)) cur = '';
const sk = () => cur ? KEY + ':' + cur : KEY;
const has = n => Object.hasOwn(AC, n) || n === '__proto__';
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const hash = t => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
const saveAcc = () => LS('stardustAcc', JSON.stringify(AC));
const setCur = n => { cur = n; LS('stardustCur', n); watchCloud(); };
let db = null, unsub = null, firstSnap = false, lastPush = 0, pushing = false, FB = false, FBA = null, freshLocal = !!cur && !LS(sk()), cloudErrorCode = '';
const DEV = Math.random().toString(36).slice(2), cdoc = n => db.doc(n.startsWith('google:') ? 'gsaves/' + n.slice(7) : 'acc/' + hash(n));
async function initCloud() {
  try {
    if (window.FIREBASE_CONFIG) { await initFirebase(); return; }
    if (!window.claude || !claude.use) return;
    db = await claude.use('db');
    if (db) { log('☁️ クラウド同期が有効です(別の端末からもログインできます)'); watchCloud(); }
  } catch (e) {
    db = null;
    log('⚠ クラウド初期化に失敗しました。Firebase設定と公開ドメインを確認してください');
    console.error('Cloud initialization failed:', e);
  }
}
function pushCloud(force) {
  if (!db || !cur || pushing || !has(cur) || (FB && !cur.startsWith('google:'))) return;
  if (firstSnap && !force) return;
  const n = Date.now(); if (!force && n - lastPush < 8000) return;
  lastPush = n; pushing = true;
  cdoc(cur).set({ n: cur, s: AC[cur].s, h: AC[cur].h, t: n, by: DEV, d: JSON.stringify(S) })
    .then(() => { cloudErrorCode = ''; })
    .catch(e => {
      const code = e && e.code || 'unknown';
      if (code !== cloudErrorCode) {
        cloudErrorCode = code;
        log(code === 'permission-denied'
          ? '⚠ Firebaseの保存権限がありません。FirestoreルールとGoogleログイン状態を確認してください'
          : '⚠ クラウド保存に失敗しました。通信状態を確認してください');
        console.error('Cloud save failed:', e);
      }
    }).finally(() => { pushing = false; });
}
function watchCloud() {
  if (unsub) { try { unsub(); } catch (e) { } unsub = null; }
  if (!db || !cur || (FB && !cur.startsWith('google:'))) return;
  firstSnap = true;
  try {
    unsub = cdoc(cur).onSnapshot(snap => {
      const d = snap.exists ? snap.data() : null;
      if (!d) { if (firstSnap && !snap.metadata.fromCache) { firstSnap = false; pushCloud(true); } return; }
      if (d.by === DEV) { firstSnap = false; return; }
      peerT = Date.now();
      if (firstSnap) { if (snap.metadata.fromCache) return; firstSnap = false; if (!freshLocal && !(d.t > S.last)) return pushCloud(true); freshLocal = false; } else if (document.hasFocus()) return;
      try { S = norm(JSON.parse(d.d)); msInit(); localStorage.setItem(sk(), JSON.stringify(S)); render(true); ui(); } catch (e) { }
    }, e => {
      const code = e && e.code || 'unknown';
      log(code === 'permission-denied'
        ? '⚠ Firebaseの読み込み権限がありません。Firestoreルールを確認してください'
        : '⚠ クラウド同期が切断されました。通信状態を確認してください');
      console.error('Cloud listener failed:', e);
    });
  } catch (e) { }
}
const FBV = '10.12.2';
const loadJs = src => new Promise((res, rej) => { const e = document.createElement('script'); e.src = src; e.onload = res; e.onerror = rej; document.head.append(e); });
async function initFirebase() {
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg || typeof cfg !== 'object' || !cfg.apiKey || !cfg.authDomain || !cfg.projectId || !cfg.appId) {
    throw new Error('firebase-config.js に apiKey / authDomain / projectId / appId が設定されていません');
  }
  const base = 'https://www.gstatic.com/firebasejs/' + FBV + '/';
  await loadJs(base + 'firebase-app-compat.js');
  await Promise.all([loadJs(base + 'firebase-auth-compat.js'), loadJs(base + 'firebase-firestore-compat.js')]);
  if (!firebase.apps.length) firebase.initializeApp(cfg);
  FBA = firebase.auth();
  db = firebase.firestore();
  FB = true;
  FBA.getRedirectResult().catch(e => {
    console.error('Google redirect sign-in failed:', e);
    log('⚠ Googleログインに失敗しました。承認済みドメインとGoogleログイン設定を確認してください');
  });
  FBA.onAuthStateChanged(user => {
    try { onGoogle(user); }
    catch (e) { console.error('Google auth state failed:', e); log('⚠ Googleアカウント情報の読み込みに失敗しました'); }
  });
  log('☁️ Firebase接続完了。Googleログインとクラウド同期が利用できます');
}
function onGoogle(user) {
  if (!user) { if (cur.startsWith('google:')) { switchTo(''); render(true); ui(); } return; }
  const n = 'google:' + user.uid, name = user.displayName || user.email || 'Google';
  if (cur === n) {
    AC[n] = AC[n] || { s: '', h: '' };
    AC[n].name = name; saveAcc(); watchCloud(); return;
  }
  if (has(n)) switchTo(n);
  else {
    save();
    AC[n] = { s: '', h: '', name };
    saveAcc();
    freshLocal = !LS(KEY + ':' + n);
    setCur(n);
    log('👤 「' + name + '」でログインしました');
  }
  render(true); ui();
}
async function googleLogin() {
  if (!FBA) { log('⚠ Firebaseを準備中です。数秒待ってからもう一度試してください'); return; }
  try {
    const p = new firebase.auth.GoogleAuthProvider();
    if (matchMedia('(pointer:coarse)').matches) {
      await FBA.signInWithRedirect(p);
    } else {
      try { await FBA.signInWithPopup(p); }
      catch (e) {
        if (e && e.code === 'auth/popup-blocked') {
          await FBA.signInWithRedirect(p);
          return;
        }
        throw e;
      }
    }
  } catch (e) {
    console.error('Google sign-in failed:', e);
    const code = e && e.code || '';
    log(code === 'auth/unauthorized-domain'
      ? '⚠ このサイトのドメインがFirebaseの承認済みドメインに登録されていません'
      : code === 'auth/operation-not-allowed'
        ? '⚠ Firebase AuthenticationでGoogleログインを有効にしてください'
        : '⚠ Googleログインに失敗しました。通信状態とFirebaseの設定を確認してください');
  }
}
async function cloudHas(n) { try { return (await cdoc(n).get()).exists; } catch (e) { return false; } }
async function cloudLogin(n, p) {
  const err = m => { $('#qe').textContent = m; return false; };
  if (!n || n === '__proto__') return err('アカウント名を入力してください');
  try {
    const snap = await cdoc(n).get(); if (!snap.exists) return err('クラウドにそのアカウントがありません');
    const d = snap.data();
    if (d.h && hash(d.s + p) !== d.h) return err('パスワードが違います');
    save(); AC[n] = { s: String(d.s), h: String(d.h) }; saveAcc(); setCur(n); S = norm(JSON.parse(d.d)); msInit(); save(); log('👤 「' + n + '」でログインしました(クラウド)'); return true;
  } catch (e) { return err('クラウドに接続できませんでした'); }
}
let peerT = 0; const follower = () => !document.hasFocus() && Date.now() - peerT < 6000;
function load() { try { return norm(JSON.parse(localStorage.getItem(sk()))); } catch (e) { return def(); } }
let S = load(), tab = 'shop', boostEnd = 0, combo = 0, lastClick = 0, acA = 0, autoT = 0, lastT = Date.now(), luckyT = Date.now() + 60000, rT = 0, lastH = '', logs = [], ac;

function save() { if (follower()) return true; S.last = Date.now(); try { localStorage.setItem(sk(), JSON.stringify(S)); pushCloud(); return true; } catch (e) { log('⚠ 保存に失敗しました'); return false; } }
function log(m) { logs.push(new Date().toLocaleTimeString('ja-JP', { hour12: false }) + ' ' + esc(m)); logs = logs.slice(-30); if (m.startsWith('⚠') || m.startsWith('👤') || (S.nt[1] && ['🏆', '⬆', '🔬'].some(x => m.startsWith(x)))) toast(m); if (tab === 'stats') render(true); }
function beep(f) {
  if (!S.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + .1);
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(t + .1);
  } catch (e) { }
}

const ms = n => MILE.filter(x => n >= x).length;
const need = lv => 40 * 1.3 ** lv;
const bmul = () => 7 + S.dm * (.5 + .25 * S.pu[7]), bdur = () => 1e4 * S.pu[6];
const gm = () => (1 + .1 * S.up[3]) * (1 + .05 * S.ou[1]) * (1 + .1 * S.rs[0]) * 2 ** S.rs[5] * (1 + .25 * S.clr[0]) * (1 + .1 * cosmos()) * (1 + (.02 + .005 * S.pu[11]) * S.dmE ** .75) * (1 + .02 * S.lv) * (1 + .02 * Object.keys(S.ach).length) * (Date.now() < boostEnd ? bmul() : 1);
const genPs = i => GEN[i][3] * 2 ** ms(S.gen[i]) * gm() * 1.5 ** S.pu[1] * 1.5 ** S.rs[3];
const ps = () => GEN.reduce((a, g, i) => a + genPs(i) * S.gen[i], 0);
const clickVal = () => (1 + 2 * S.up[0]) * gm() * 1.5 ** S.pu[0] * 1.5 ** S.rs[1] + ps() * .01 * S.up[4];
const gain = () => S.run >= 1e6 ? Math.max(0, Math.floor(Math.sqrt(S.total / 1e6)) - S.dmE) : 0;
const bulk = (b, g, n, k) => b * g ** n * (g ** k - 1) / (g - 1);
const maxK = (b, g, n, cash, cap) => Math.max(0, Math.min(Math.floor(Math.log(cash * (g - 1) / (b * g ** n) + 1) / Math.log(g)), cap));

function add(x) {
  if (!(x > 0) || !isFinite(x)) return;
  x = Math.min(x, 1e300); S.cash = Math.min(1e300, S.cash + x); S.run = Math.min(1e300, S.run + x); S.total = Math.min(1e300, S.total + x); S.xp += Math.log10(x + 1) * .5;
  while (S.xp >= need(S.lv)) { S.xp -= need(S.lv); S.lv++; log('⬆ レベル ' + S.lv + ' に上がった！(全体+2%)'); sfx('level'); }
}
function click(x, y, auto) {
  const n = Date.now();
  if (!auto) { combo = n - lastClick < 800 ? combo + 1 : 1; lastClick = n; }
  let v = clickVal() * (1 + Math.min(combo, 50) * .02);
  const crit = Math.random() < .05 + .01 * S.up[1];
  if (crit) { v *= 5 + .5 * S.up[2] + S.pu[10]; S.crits++; }
  add(v); S.clicks++;
  if (auto) return;
  beep(crit ? 880 : 300 + Math.min(combo, 50) * 6);
  if (S.vib && navigator.vibrate) navigator.vibrate(crit ? [10, 25, 10] : 6);
  const f = $('#floats');
  if (f.children.length > 40) f.firstChild.remove();
  const e = document.createElement('div');
  e.className = 'fl' + (crit ? ' cr' : ''); e.textContent = '+' + fmt(v);
  e.style.left = x + 'px'; e.style.top = y + 'px';
  f.append(e); setTimeout(() => e.remove(), 950);
}

function buyG(i) {
  const g = GEN[i], n = S.gen[i], k = S.amt || Math.max(1, maxK(g[2], GROW, n, S.cash, 9999)), c = bulk(g[2], GROW, n, k);
  if (c > S.cash || !isFinite(c)) return;
  S.cash -= c; S.gen[i] += k; S.xp += k;
}
function buyU(i) {
  const u = UPS[i], lv = S.up[i], c = u[3] * u[4] ** lv;
  if (lv >= (u[5] || 999) || c > S.cash) return;
  S.cash -= c; S.up[i]++;
}
function buyP(i) {
  const u = PUP[i], lv = S.pu[i], c = Math.ceil(u[3] * u[4] ** lv);
  if (lv >= u[5] || c > S.dm) return;
  S.dm -= c; S.pu[i]++;
}
const TT = ['見習い', '採掘師', '開拓者', '探検家', '航海士', '星守', '星屑の賢者', '銀河の主', '宇宙の覇者'];
const THM = [['#7c5cff', '#27d3ff', '星雲'], ['#ff5c8a', '#ffb347', '夕焼け'], ['#2ecc71', '#27d3ff', '深緑'], ['#f1c40f', '#ff7a59', '黄金']];
let thA = -1;
function applyTheme() { if (thA === S.theme) return; thA = S.theme; const t = THM[S.theme] || THM[0], r = document.documentElement.style; r.setProperty('--a', t[0]); r.setProperty('--a2', t[1]); }
/* 星屑ラボ: ミニゲーム(星キャッチ / 神経衰弱 / ゲージストップ) */
const MG = [['⭐', '星キャッチ', '30秒、降ってくる星をタップ。☄️はマイナスなので避けよう'], ['🃏', '神経衰弱', '同じ絵柄のペアを、少ない手数で見つけよう'], ['🎯', 'ゲージストップ', '動くゲージを緑のゾーンで止める(5回勝負)']];
const MG_CD = 180000;
const mgLeft = i => Math.max(0, S.mg[i] + MG_CD - Date.now());
function startMG(i) {
  if (document.getElementById('mg')) return;
  const left = mgLeft(i); if (left > 0) return log('⚠ あと' + Math.ceil(left / 60000) + '分で遊べます');
  const box = document.createElement('div'); box.id = 'mg';
  box.innerHTML = `<div class="mgbar"><b>${MG[i][0]} ${MG[i][1]}</b><span id="mgs"></span><button id="mgx">やめる</button></div><div id="mga"></div>`;
  document.body.append(box);
  const area = box.querySelector('#mga'), sc = box.querySelector('#mgs'), cl = [];
  let over = false;
  const close = () => { over = true; cl.forEach(f => f()); box.remove(); };
  const end = (rating, text) => { if (over) return; close(); mgResult(i, rating, text); };
  box.querySelector('#mgx').onclick = () => { if (!over) close(); };
  [starGame, memGame, gaugeGame][i](area, sc, end, cl);
}
function mgResult(i, rating, text) {
  const base = Math.max(ps() * 120, 500), r = base * (.3 + 1.7 * rating);
  add(r);
  const ore = Math.random() < (rating >= .8 ? .5 : rating >= .5 ? .15 : 0);
  if (ore) { S.ore++; S.oreE++; }
  const pt = Math.round(rating * 100); S.mg[i] = Date.now(); if (pt > S.mg[3 + i]) S.mg[3 + i] = pt;
  sfx('chest', rating >= .8 ? 3 : rating >= .5 ? 1 : 0);
  modal(`<h3>${MG[i][0]} ${MG[i][1]} 結果</h3><p>${text}</p><p>評価: <b>${pt}点</b>(ベスト ${S.mg[3 + i]}点)<br>報酬: 星屑 <b>+${fmt(r)}</b>${ore ? '<br>🌈 虹の鉱石 ×1 !' : ''}</p><p><small>あと${MG_CD / 60000}分で再挑戦できます</small></p>`);
  render(true); ui(); save();
}
function starGame(area, sc, end, cl) {
  area.innerHTML = '<div class="mgnote">降ってくる⭐をタップ! ☄️はマイナス(30秒)</div>';
  let score = 0, t = 30;
  const show = () => { sc.textContent = `スコア ${score}　残り ${Math.ceil(t)}秒`; };
  const mk = () => {
    const r = Math.random(), k = r < .15 ? 1 : r < .3 ? 2 : 0, e = document.createElement('button');
    e.className = 'mgstar'; e.textContent = ['⭐', '☄️', '🌟'][k];
    e.style.left = 5 + Math.random() * 80 + '%'; e.style.animationDuration = Math.max(1.4, 2.6 + Math.random() * 1.6 - (30 - t) * .03) + 's';
    e.onpointerdown = ev => { ev.preventDefault(); e.remove(); score = Math.max(0, score + [1, -3, 3][k]); if (k !== 1) sfx('buy'); show(); };
    e.addEventListener('animationend', () => e.remove()); area.append(e);
  };
  const sp = setInterval(mk, 420), tk = setInterval(() => { t -= .1; show(); if (t <= 0) end(Math.min(1, score / 45), 'スコア ' + score); }, 100);
  cl.push(() => { clearInterval(sp); clearInterval(tk); }); show();
}
function memGame(area, sc, end, cl) {
  const em = ['⭐', '🌙', '☄️', '🪐', '🚀', '👁️'], deck = [...em, ...em].sort(() => Math.random() - .5), cards = [];
  area.innerHTML = '<div class="mgnote">同じ絵柄のペアを探そう</div><div class="mggrid"></div>';
  const grid = area.querySelector('.mggrid'); let open = [], moves = 0, found = 0, lock = false;
  sc.textContent = '手数 0';
  deck.forEach((c, k) => {
    const b = document.createElement('button'); b.className = 'mgcard'; b.textContent = '❔';
    b.onclick = () => {
      if (lock || b.disabled || open.includes(k)) return;
      b.textContent = c; b.classList.add('up'); open.push(k);
      if (open.length < 2) return;
      moves++; sc.textContent = '手数 ' + moves; const x = open[0], y = open[1];
      if (deck[x] === deck[y]) { cards[x].disabled = cards[y].disabled = true; open = []; if (++found === 6) setTimeout(() => end(Math.max(0, Math.min(1, (18 - moves) / 12)), moves + '手でクリア'), 500); sfx('buy'); }
      else { lock = true; setTimeout(() => { [x, y].forEach(j => { cards[j].textContent = '❔'; cards[j].classList.remove('up'); }); open = []; lock = false; }, 700); }
    };
    cards.push(b); grid.append(b);
  });
}
function gaugeGame(area, sc, end, cl) {
  area.innerHTML = '<div class="mgnote">ゲージが緑のゾーンに来たときに「ストップ」(Space / Enterキーでも)</div><div class="mgbarwrap"><div class="mgzone"></div><div class="mgmark"></div></div><button id="mgstop" class="big ok">ストップ</button>';
  const zone = area.querySelector('.mgzone'), mark = area.querySelector('.mgmark'), stop = area.querySelector('#mgstop');
  let round = 0, total = 0, t0 = performance.now(), c = .5, z = .12, sp = 1.6, raf = 0, last = '';
  const pos = () => .5 - .5 * Math.cos((performance.now() - t0) / 1000 * sp * 2.2);
  const setup = () => { z = .12 - round * .016; c = .2 + Math.random() * .6; sp = 1.6 + round * .45; zone.style.left = (c - z) * 100 + '%'; zone.style.width = z * 200 + '%'; t0 = performance.now(); sc.textContent = `${round + 1}/5　${last}`; };
  const loop = () => { mark.style.left = pos() * 100 + '%'; raf = requestAnimationFrame(loop); };
  const hit = () => { const pts = Math.max(0, 1 - Math.abs(pos() - c) / (2 * z)); total += pts; last = '前回 ' + Math.round(pts * 100) + '点'; round++; sfx(pts > .5 ? 'chest' : 'buy', 0); if (round >= 5) end(total / 5, '合計 ' + Math.round(total * 20) + '点'); else setup(); };
  stop.onpointerdown = e => { e.preventDefault(); hit(); };
  const kd = e => { if (e.repeat) return; if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); hit(); } };
  document.addEventListener('keydown', kd); cl.push(() => { cancelAnimationFrame(raf); document.removeEventListener('keydown', kd); });
  setup(); loop();
}
const TABS = ['shop', 'ups', 'rsc', 'pres', 'ore', 'mis', 'goal', 'ach', 'stats', 'save'];
function gTip(i) { const g = GEN[i], one = genPs(i), tot = one * S.gen[i], P = ps(); return g[1] + '\n1基: 毎秒 ' + fmt(one) + '\n合計: 毎秒 ' + fmt(tot) + '(全体の ' + (P > 0 ? (tot / P * 100).toFixed(1) : '0') + '%)'; }
function toggleFs() { try { Promise.resolve(document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => toast('全画面にできませんでした')); } catch (e) { toast('全画面にできませんでした'); } }
function help() { modal('<h3>⌨ ショートカット</h3><p>Space: クリック(押しっぱなしで連打)<br>1〜9, 0: タブ切り替え(施設・強化・研究・転生・鉱石・ミッション・目標・実績・統計・設定)<br>B: 開いているタブで「買えるものを全て購入」<br>Z / X / C / V: 購入数 ×1 / ×10 / ×100 / MAX<br>M: 効果音ON/OFF　F: 全画面　?: この一覧<br>Esc: 閉じる・ムービーをスキップ</p>'); }
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tg = e.target.tagName, M = $('#modal');
  if (e.key === 'Escape') { const sk = document.getElementById('eskip'); if (sk) sk.click(); else if (document.getElementById('mgx')) document.getElementById('mgx').click(); else M.hidden = true; return; }
  if (tg === 'INPUT' || tg === 'TEXTAREA' || !M.hidden || document.getElementById('ending') || document.getElementById('mg')) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : '', ti = '1234567890'.indexOf(k);
  if (!k) return;
  if (ti >= 0) { const b = document.querySelector(`#menu [data-t="${TABS[ti]}"]`); if (b) b.click(); }
  else if (k === 'b') { if (ALLT.includes(tab)) { A.all(); render(true); ui(); } }
  else if ('zxcv'.includes(k)) { S.amt = [1, 10, 100, 0]['zxcv'.indexOf(k)]; toast('購入数 ' + (S.amt ? '×' + S.amt : 'MAX')); render(true); }
  else if (k === 'm') { S.sound = !S.sound; toast(S.sound ? '🔊 効果音 ON' : '🔇 効果音 OFF'); render(true); }
  else if (k === 'f') toggleFs();
  else if (k === '?' || k === 'h') help();
});
let cosA = -1;
const cosmos = () => S.clr[0] ? Math.max(0, Math.floor(Math.log(S.total / 1e15) / Math.log(1000)) + 1) : 0;
function checkClear() {
  if (!S.clr[0] && CL.every(c => c[1](S) >= c[2])) { S.clr = [1, Math.floor(S.play)]; log('🎉 クリア！星屑ラボは宇宙になりました'); save(); playEnding(showClear); }
  const k = cosmos(); if (cosA >= 0 && k > cosA) log('🌌 宇宙レベル ' + k + ' に到達！(全体+10%)'); cosA = k;
}
function showClear() {
  modal(`<h3>🎉 クリアおめでとう！</h3><p>星屑ラボは、ひとつの宇宙になりました。</p><p>クリアまでのプレイ時間: <b>${tm(S.clr[1])}</b><br>累計星屑: <b>${fmt(S.total)}</b>　転生: <b>${S.pres}回</b><br>研究: <b>${S.rs.filter(x => x).length}/${RS.length}</b></p><p>🎁 クリア報酬: 全体 +25%(永続)<br>🌌 これからは「宇宙レベル」を上げる遊びが続きます。累計が 1Qa の1000倍になるたびに、全体 +10% です。</p><p>このあとも、そのまま遊びつづけられます。</p>`);
}
function goalText() { if (S.clicks < 3 && S.pres === 0 && S.gen.every(n => !n)) return '👆 ✦をタップして星屑を集めよう！'; return goalBase() + rsText(); }
function rsText() { const q = S.rq; if (!q[0]) return ''; const l = Math.max(0, (q[1] - Date.now()) / 1000); return ' ／ 🔬 ' + RS[q[0] - 1][1] + ' 残り' + (l / 60 | 0) + '分' + (l % 60 | 0) + '秒'; }
function goalBase() {
  let best = null; GEN.forEach((g, i) => { const c = g[2] * GROW ** S.gen[i]; if (c > S.cash && (!best || c < best[0])) best = [c, g[1]]; });
  if (!best) return '🎉 すべての施設を購入できます';
  const p = ps(); return `💡 次の目標: ${best[1]}(あと ${p > 0 ? tm((best[0] - S.cash) / p) : '—'})`;
}
function langUI() {
  const cur = LANGS.indexOf(LANG);
  return `<div class="box">🌐 Language</div><div class="amt">${['日本語', 'English', '中文'].map((n, i) => `<button translate="no" data-a="lang" data-i="${i}" class="${cur === i ? 'on' : ''}">${n}</button>`).join('')}</div>`;
}
function prefUI() {
  return `<button class="it ok" data-a="ntn"><span class="ic">🔢</span><span class="tx"><b>数字表記: ${S.notn ? '指数(1.00e6)' : '短縮(1.00M)'}</b></span></button><div class="amt">${THM.map((t, i) => `<button data-a="thm" data-i="${i}" class="${S.theme === i ? 'on' : ''}">${t[2]}</button>`).join('')}</div>`;
}
const ALLT = ['shop', 'ups', 'pres', 'ore'], SETC = ['データ', '自動購入', '表示・音', '通知', '情報'];
let setTab = 0;
const autoMs = () => Math.max(100, 1000 * .75 ** (S.pu[5] - 1)), AN = ['施設', '強化', 'ダークマター強化', '鉱石強化'];
function autoBuy() {
  const a = S.auto;
  if (a[0]) GEN.forEach((g, i) => { const c = g[2] * GROW ** S.gen[i]; if (S.cash >= c) { S.cash -= c; S.gen[i]++; } });
  if (a[1]) UPS.forEach((u, i) => buyU(i));
  if (a[2]) PUP.forEach((u, i) => buyP(i));
  if (a[3]) OU.forEach((u, i) => A.buyOU(i));
}
function autoUI() {
  if (!S.pu[5]) return '<div class="box"><small>⚙️ 自動購入は、ダークマター強化で解放されます</small></div>';
  return AN.map((n, i) => `<button class="it ${S.auto[i] ? 'ok' : ''}" data-a="atg" data-i="${i}"><span class="ic">⚙️</span><span class="tx"><b>自動購入: ${n}</b><small>${S.auto[i] ? 'ON' : 'OFF'}(${Math.round(autoMs())}msごと)</small></span></button>`).join('');
}

const RAR = [['木の宝箱', '📦', 60, 13], ['銀の宝箱', '🧰', 25, 10], ['金の宝箱', '🏆', 12, 8], ['虹の宝箱', '🌈', 3, 6]], RC = ['#c9a36b', '#cfe', '#ffd84d', '#ff7cf2'];
const ORE = [['👝', '星屑の袋', '毎秒産出30分ぶんの星屑', 1], ['⏳', '時の砂', '毎秒産出2時間ぶんの星屑', 3], ['✨', 'ボーナスタイム', '全体ボーナスを60秒(倍率は所持ダークマターで増加)', 2]];
const OU = [['🍀', '幸運のお守り', '高レア宝箱が出やすくなる', 5, 2, 6], ['🌈', '虹の加速器', '全体 +5%', 10, 2, 10], ['🛸', '回収ドローン', '宝箱を自動で回収(Lvごとに速い)', 8, 2.2, 5]];
const MS = [['クリック300回', () => S.clicks - S.ms.c, 300, '星屑30分ぶん', () => add(Math.max(ps() * 1800, 500))], ['宝箱を3個開ける', () => S.luckies - S.ms.l, 3, '🌈 虹の鉱石 ×1', () => { S.ore++; S.oreE++; }], ['10分プレイ', () => S.play - S.ms.p, 600, '星屑1時間ぶん', () => add(Math.max(ps() * 3600, 1000))]];
function msInit() { const t = new Date().toDateString(); if (!S.ms || S.ms.d !== t || !Array.isArray(S.ms.got)) S.ms = { d: t, c: S.clicks, l: S.luckies, p: S.play, got: [0, 0, 0] }; }
function rollRar() { const w = RAR.map((r, i) => r[2] * (i ? 1 + .25 * S.ou[0] * i : 1)); let x = Math.random() * w.reduce((a, b) => a + b); const k = w.findIndex(v => (x -= v) < 0); return k < 0 ? 0 : k; }
function spawnLucky() {
  luckyT = Date.now() + (45 + Math.random() * 60) * 1000 * .92 ** S.pu[8] * .85 ** S.rs[2];
  const r = rollRar(), e = document.createElement('button');
  e.className = 'lucky'; e.innerHTML = chestSVG(r); e.setAttribute('aria-label', RAR[r][0]);
  e.style.cssText = `left:${10 + Math.random() * 75}%;top:${12 + Math.random() * 65}%;filter:drop-shadow(0 0 12px ${RC[r]})`;
  e.onclick = () => { e.remove(); lucky(r); };
  document.body.append(e); setTimeout(() => e.remove(), RAR[r][3] * 1000);
  if (S.nt[0]) { toast('🎁 ' + RAR[r][0] + 'が出現！'); beep(420 + r * 120); }
  const al = S.up[5] + S.ou[2];
  if (al) setTimeout(() => { if (e.isConnected) e.click(); }, Math.max(800, 5500 - 900 * al));
}
function lucky(r) {
  S.luckies++; S.chest[r]++;
  const g = Math.max(ps() * 300 * [1, 3, 10, 40][r], 50), out = ['星屑 +' + fmt(g)];
  add(g);
  if (Math.random() < .35 + .15 * r) { boostEnd = Math.max(boostEnd, Date.now()) + (20 + 10 * r) * 1000 + bdur(); out.push('ボーナスタイム ×' + fmt(bmul())); }
  if (Math.random() < [.02, .08, .25, 1][r] * (1 + .25 * S.pu[9] + .5 * S.rs[4])) { const o = r === 3 ? 2 + Math.floor(Math.random() * 3) : 1 + (r === 2 && Math.random() < .3 ? 1 : 0); S.ore += o; S.oreE += o; out.push('🌈 虹の鉱石 ×' + o); }
  log(`${RAR[r][1]} ${RAR[r][0]}: ${out.join(' ／ ')}`); sfx('chest', r);
}
function checkAch() { msInit(); ACH.forEach((a, i) => { if (!S.ach[i] && a[2](S)) { S.ach[i] = 1; log('🏆 実績解除: ' + a[1] + '(全体+2%)'); beep(660); } }); }

function modal(h, ok) {
  const M = $('#modal');
  M.innerHTML = `<div class="mb">${h}<div class="row">${ok ? '<button id="mo" class="big ok">OK</button>' : ''}<button id="mc" class="big">${ok ? 'キャンセル' : '閉じる'}</button></div></div>`;
  M.hidden = false;
  $('#mc').onclick = () => { M.hidden = true; };
  if (ok) $('#mo').onclick = () => { ok(); M.hidden = true; render(true); ui(); };
}
const encode = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
const A = {
  amt: i => { S.amt = i; },
  buyG, buyU, buyP,
  prestige() {
    const g = gain();
    if (g < 1) return modal('転生で獲得できるダークマターが、まだありません。累計がもっと増えてから転生しましょう。');
    modal(`<h3>転生しますか？</h3><p>施設・強化・通貨をリセットし、<b>${fmt(g)} 🌑</b> を獲得します。</p>`, () => {
      S.dm += g; S.dmE += g; S.pres++; S.cash = S.pu[3] * 1000; S.run = 0; S.gen = GEN.map(() => 0); S.up = UPS.map(() => 0);
      log('♻️ 転生した！ダークマター +' + fmt(g)); save();
    });
  },
  save() { if (save()) log('💾 セーブしました'); },
  exp() { save(); modal(`<h3>エクスポート</h3><p>下のコードを保存してください。</p><textarea readonly onclick="this.select()">${encode()}</textarea>`); },
  imp() {
    modal('<h3>インポート</h3><p>エクスポートしたコードを貼り付けます。現在のデータは上書きされます。</p><textarea id="ta"></textarea>', () => {
      try { S = norm(JSON.parse(decodeURIComponent(escape(atob($('#ta').value.trim()))))); save(); log('📥 インポートしました'); }
      catch (e) { log('⚠ コードが正しくありません'); }
    });
  },
  reset() { modal('<h3>データをリセット</h3><p>すべての進行状況が消えます。元に戻せません。</p>', () => { localStorage.removeItem(sk()); S = def(); save(); log('データをリセットしました'); }); },
  stab(i) { setTab = i; },
  rstart(i) { const r = RS[i]; if (S.rs[i]) return; if (S.rq[0]) return log('⚠ 研究は同時に1つだけです'); if (S.cash < r[3]) return log('⚠ 星屑が足りません(必要 ' + fmt(r[3]) + ')'); S.cash -= r[3]; S.rq = [i + 1, Date.now() + r[4] * 1000]; log('🔬 研究開始: ' + r[1]); },
  replay() { playEnding(showClear); },
  opn() { playOpening(); },
  lang(i) { if (LANGS[i] === LANG) return; save(); LS('stardustLang', LANGS[i]); location.reload(); },
  how() { modal('<h3>📖 遊び方</h3><p>✦をタップ(押しっぱなしでも)して星屑を集め、施設を買うと、自動で星屑が増えていきます。強化・研究・自動購入で成長を加速させましょう。</p><p><b>転生</b>で施設をリセットして「ダークマター」を獲得すると、永続的に強くなります。未使用のダークマターは、ボーナスタイムの倍率になります。</p><p>ときどき出る<b>宝箱</b>をタップすると、星屑やボーナスタイム、まれに虹の鉱石が手に入ります。ミニゲームやミッションも報酬が出ます。</p><p>目標は「星屑ラボを宇宙にする」こと。クリア後も遊びつづけられます。</p>'); },
  news() { modal('<h3>📝 更新履歴</h3><p><b>v' + VERSION + '</b>(公開版)<br>・クリッカー、施設、強化、転生<br>・宝箱とレア度、虹の鉱石ショップ<br>・研究、ミッション、ミニゲーム<br>・クリア目標、オープニングとエンディング<br>・自動購入、BGMと効果音、テーマ変更<br>・スマホ・PC対応、アカウントとセーブの移行</p>'); },
  cred() { modal('<h3>ℹ️ 星屑ラボ v' + VERSION + '</h3><p>Created with Claude<br>映像・音楽・イラストは、すべてコードで生成しています。</p><p><b>データの扱い</b><br>セーブはこのブラウザの中に保存されます。ブラウザのデータを消すと失われるので、大切なデータは「設定 → データ → エクスポート」でバックアップしてください。</p>'); },
  mg(i) { startMG(i); },
  fs() { toggleFs(); },
  help() { help(); },
  rskip() { if (S.rq[0] && S.ore > 0) { S.ore--; S.rq[1] = 0; } },
  ntg(i) { S.nt[i] = S.nt[i] ? 0 : 1; },
  atg(i) { S.auto[i] = S.auto[i] ? 0 : 1; },
  vib() { S.vib = S.vib ? 0 : 1; },
  wake() { S.wake = S.wake ? 0 : 1; },
  bgm() { S.bgm = S.bgm ? 0 : 1; },
  ntn() { S.notn = S.notn ? 0 : 1; },
  thm(i) { S.theme = i; },
  all() {
    const f = {
      shop: () => GEN.reduce((b, g, i) => { const c = g[2] * GROW ** S.gen[i]; if (S.cash >= c) { S.cash -= c; S.gen[i]++; return 1; } return b; }, 0),
      ups: () => UPS.reduce((b, u, i) => { const n = S.up[i]; buyU(i); return b || S.up[i] > n; }, 0),
      pres: () => PUP.reduce((b, u, i) => { const n = S.pu[i]; buyP(i); return b || S.pu[i] > n; }, 0),
      ore: () => OU.reduce((b, u, i) => { const n = S.ou[i]; A.buyOU(i); return b || S.ou[i] > n; }, 0)
    }[tab];
    if (f) for (let i = 0; i < 300 && f(); i++);
  },
  snd() { S.sound = !S.sound; },
  buyO(i) { const c = ORE[i][3]; if (S.ore < c) return; S.ore -= c; if (i === 0) add(Math.max(ps() * 1800, 100)); else if (i === 1) add(Math.max(ps() * 7200, 300)); else boostEnd = Math.max(boostEnd, Date.now()) + 60000 + bdur(); log(`🌈 ${ORE[i][1]} を購入`); },
  buyOU(i) { const u = OU[i], c = Math.ceil(u[3] * u[4] ** S.ou[i]); if (S.ou[i] >= u[5] || S.ore < c) return; S.ore -= c; S.ou[i]++; },
  claim(i) { msInit(); const m = MS[i]; if (!S.ms.got[i] && m[1]() >= m[2]) { S.ms.got[i] = 1; m[4](); log('📜 ミッション達成: ' + m[0] + ' → ' + m[3]); beep(700); } }
};

const item = (ic, name, lv, desc, cost, ok, act, i, tip) => `<button data-a="${act}" data-i="${i}" title="${esc(tip || '')}" class="it ${ok ? 'ok' : ''}"><span class="ic">${ic}</span><span class="tx"><b>${name}</b> <em>${lv}</em><small>${desc}</small></span><span class="c">${cost}</span></button>`;
const T = {
  mini() {
    return '<div class="box">🎮 遊ぶと星屑がもらえます。結果がよいと報酬が増え、高得点なら虹の鉱石も出ます。各ゲームは3分ごとに挑戦できます。</div>' + MG.map((g, i) => { const l = mgLeft(i); return item(g[0], g[1], S.mg[3 + i] ? 'ベスト' + S.mg[3 + i] + '点' : '', g[2], l > 0 ? (l < 60000 ? '1分未満' : 'あと' + Math.ceil(l / 60000) + '分') : 'あそぶ', l === 0, 'mg', i); }).join('');
  },
  goal() {
    if (S.clr[0]) return `<div class="box">🎉 <b>クリア済み</b>(クリアまで ${tm(S.clr[1])})<br>クリア報酬: 全体 +25%<br>🌌 宇宙レベル <b>${cosmos()}</b>(全体 +${cosmos() * 10}%)<br><small>次の宇宙レベル: 累計 ${fmt(1e15 * 1000 ** cosmos())}</small><button data-a="replay" class="big ok">エンディングをもう一度見る</button></div><div class="box"><small>クリア後も、これまで通り遊べます。</small></div>`;
    return `<div class="box">🌌 <b>目標: 星屑ラボを宇宙にする</b><br><small>すべての条件を満たすとクリアです。クリア後も遊びつづけられます。</small></div>` + CL.map(c => { const v = Math.min(c[1](S), c[2]); return `<div class="box">${c[0]}<b style="float:right">${v >= c[2] ? '✔' : fmt(v) + ' / ' + fmt(c[2])}</b><div class="bar"><i style="width:${v / c[2] * 100}%"></i></div></div>`; }).join('');
  },
  rsc() {
    const q = S.rq, act = q[0] > 0;
    const prog = act ? `<br><b>研究中: ${RS[q[0] - 1][1]}</b> <span id="rst"></span><div class="bar"><i id="rspi"></i></div>` + (S.ore > 0 ? '<button class="big ok" data-a="rskip">🌈 鉱石1個で今すぐ完了</button>' : '') : '';
    return `<div class="box">🔬 星屑を払って研究を始めると、時間がたつと完了して永続ボーナスがつきます(閉じていても進みます)。同時に研究できるのは1つです。${prog}</div>` + RS.map((r, i) => S.rs[i] ? `<div class="it done">✔ ${r[0]} ${r[1]}</div>` : item(r[0], r[1], r[4] >= 60 ? r[4] / 60 + '分' : r[4] + '秒', r[2] + (act ? ' ／ 研究中は始められません' : S.cash < r[3] ? ' ／ 星屑が足りません' : ''), fmt(r[3]), !act && S.cash >= r[3], 'rstart', i)).join('');
  },
  save() {
    const it = (a, ic, t, sm, i) => `<button class="it ok" data-a="${a}"${i === undefined ? '' : ` data-i="${i}"`}><span class="ic">${ic}</span><span class="tx"><b>${t}</b>${sm ? `<small>${sm}</small>` : ''}</span></button>`;
    const head = `<div class="amt">${SETC.map((n, i) => `<button data-a="stab" data-i="${i}" class="${setTab === i ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    return head + [
      it('save', '💾', '今すぐセーブ', '2秒ごとに自動保存され、他のタブにも即反映されます') + it('exp', '📤', 'エクスポート') + it('imp', '📥', 'インポート') + it('opn', '🎬', 'オープニングを見る', 'はじめのムービーをもう一度見ます') + (S.clr[0] ? it('replay', '🎞️', 'エンディングを見る') : '') + it('reset', '🗑️', 'データをリセット'),
      autoUI(),
      langUI() + prefUI() + it('snd', S.sound ? '🔊' : '🔇', '効果音 ' + (S.sound ? 'ON' : 'OFF')) + it('bgm', '🎵', 'BGM ' + (S.bgm ? 'ON' : 'OFF'), '落ち着いたアンビエント曲(効果音ONのときだけ鳴ります)') + it('vib', '📳', '振動(クリック時): ' + (S.vib ? 'ON' : 'OFF'), 'Androidのスマホで有効です') + it('wake', '🔆', '画面を点けたままにする: ' + (S.wake ? 'ON' : 'OFF'), '放置中に画面が消えにくくなります(対応ブラウザのみ)') + it('fs', '🖥️', '全画面表示(F)') + it('help', '⌨️', 'ショートカット一覧(?)'),
      it('ntg', '🎁', '宝箱の出現通知: ' + (S.nt[0] ? 'ON' : 'OFF'), '出現をポップアップと音で知らせます', 0) + it('ntg', '🏆', '実績・レベル・研究の通知: ' + (S.nt[1] ? 'ON' : 'OFF'), '達成時にポップアップで知らせます', 1),
    it('how', '📖', '遊び方') + it('news', '📝', '更新履歴') + it('cred', 'ℹ️', 'バージョン ' + VERSION, 'クレジット・データの扱い')
    ][setTab];
  },
  ore() {
    return `<div class="box">🌈 虹の鉱石 <b>${S.ore}</b>(累計 ${S.oreE})<br><small>宝箱から稀に出ます。高レアほど出やすく、ミッションでも入手できます。</small></div>` + ORE.map((o, i) => item(o[0], o[1], '', o[2], o[3] + ' 🌈', S.ore >= o[3], 'buyO', i)).join('') + OU.map((u, i) => { const lv = S.ou[i], c = Math.ceil(u[3] * u[4] ** lv); return lv >= u[5] ? `<div class="it done">${u[0]} ${u[1]} MAX</div>` : item(u[0], u[1], 'Lv' + lv, u[2], c + ' 🌈', S.ore >= c, 'buyOU', i); }).join('');
  },
  mis() {
    msInit();
    return `<div class="box">毎日リセットされるミッションです。</div>` + MS.map((m, i) => { const p = Math.min(m[1](), m[2]); return S.ms.got[i] ? `<div class="it done">✔ ${m[0]}</div>` : item('📜', m[0], Math.floor(p) + '/' + m[2], '報酬: ' + m[3], p >= m[2] ? '受け取る' : '', p >= m[2], 'claim', i); }).join('');
  },
  shop() {
    const k = S.amt;
    return `<div class="amt">${[1, 10, 100, 0].map(a => `<button data-a="amt" data-i="${a}" class="${S.amt === a ? 'on' : ''}">${a ? '×' + a : 'MAX'}</button>`).join('')}</div>` + GEN.map((g, i) => {
      const n = S.gen[i];
      if (i > 0 && n === 0 && S.total < g[2] * .3) return '<div class="it lock">🔒 ???</div>';
      const kk = k || Math.max(1, maxK(g[2], GROW, n, S.cash, 9999)), c = bulk(g[2], GROW, n, kk);
      return item(g[0], g[1], n, `毎秒 ${fmt(genPs(i))} ／ 次の倍増 ${ms(n) < 5 ? MILE[ms(n)] : 'MAX'}基`, '×' + kk + '<br>' + fmt(c), c <= S.cash, 'buyG', i, gTip(i));
    }).join('');
  },
  ups() {
    return UPS.map((u, i) => {
      const lv = S.up[i], c = u[3] * u[4] ** lv;
      return lv >= (u[5] || 999) ? `<div class="it done">${u[0]} ${u[1]} MAX</div>` : item(u[0], u[1], 'Lv' + lv, u[2], fmt(c), c <= S.cash, 'buyU', i);
    }).join('');
  },
  pres() {
    const g = gain();
    return `<div class="box">転生で施設と強化をリセットし、<b>ダークマター</b>を獲得します。累計DM1つにつき全体+2%。<br>未使用(所持)のDMは、ボーナスタイムの倍率を1つにつき+0.5します(現在 ×${fmt(bmul())})。使うか貯めるかが選べます。<br>獲得予定: <b>+${fmt(g)} 🌑</b>${g < 1 ? '(今回の累計 1M 以上で転生でき、累計がさらに増えると獲得量が増えます)' : ''}<br><button data-a="prestige" class="big ${g > 0 ? 'ok' : ''}">転生する</button></div>` + PUP.map((u, i) => {
      const lv = S.pu[i], c = Math.ceil(u[3] * u[4] ** lv);
      return lv >= u[5] ? `<div class="it done">${u[0]} ${u[1]} MAX</div>` : item(u[0], u[1], 'Lv' + lv, u[2], fmt(c) + ' 🌑', c <= S.dm, 'buyP', i);
    }).join('');
  },
  ach() {
    return `<div class="ag">${ACH.map((a, i) => S.ach[i] ? `<div class="got"><span>${a[0]}</span>${a[1]}</div>` : `<div><span>${a[3] ? '❔' : '🔒'}</span>${a[3] ? '???' : a[1]}</div>`).join('')}</div>`;
  },
  stats() {
    return [['現在の通貨', fmt(S.cash)], ['累計獲得', fmt(S.total)], ['今回の累計', fmt(S.run)], ['クリック数', S.clicks], ['クリティカル', S.crits], ['最高 毎秒', fmt(S.best)], ['転生回数', S.pres], ['ダークマター累計', fmt(S.dmE)], ['宝箱(木/銀/金/虹)', S.chest.join(' / ')], ['虹の鉱石 累計', S.oreE], ['クリア', S.clr[0] ? 'クリア済み(' + tm(S.clr[1]) + ')' : '未クリア'], ['プレイ時間', tm(S.play)], ['実績', Object.keys(S.ach).length + '/' + ACH.length], ['連続ログイン', S.streak + '日']].map(x => `<div class="box">${x[0]}<b style="float:right">${x[1]}</b></div>`).join('') + `<div class="box"><b>ログ</b><br><small>${logs.length ? logs.slice().reverse().join('<br>') : 'まだありません'}</small></div>`;
  }
};
function render(force) {
  const n = Date.now();
  if (!force && n - rT < 400) return;
  rT = n;
  const h = (ALLT.includes(tab) ? '<button class="it ok" data-a="all"><span class="ic">⏩</span><span class="tx"><b>買えるものを全て購入</b></span></button>' : '') + T[tab]();
  if (force || h !== lastH) { const P = $('#panel'), st = P.scrollTop; P.innerHTML = h; P.scrollTop = st; lastH = h; }
}
function ui() {
  $('#cur').textContent = fmt(S.cash); $('#ps').textContent = fmt(ps()); $('#lv').textContent = S.lv + ' ' + TT[Math.min(TT.length - 1, (S.lv - 1) / 5 | 0)] + (S.clr[0] ? ' 👑' : ''); $('#dm').textContent = fmt(S.dm); $('#ore').textContent = S.ore; $('#goal').textContent = goalText();
  const rt = $('#rst'); if (rt && S.rq[0]) { const l = Math.max(0, (S.rq[1] - Date.now()) / 1000); rt.textContent = '残り ' + (l / 60 | 0) + '分' + (l % 60 | 0) + '秒'; $('#rspi').style.width = Math.min(100, (1 - l / RS[S.rq[0] - 1][4]) * 100) + '%'; } applyTheme(); $('#who').textContent = '👤 ' + (cur ? (AC[cur] && AC[cur].name || cur) : 'ゲスト');
  $('#xp').style.width = Math.min(100, S.xp / need(S.lv) * 100) + '%';
  $('#combo').textContent = combo > 1 ? `COMBO ×${combo}(+${Math.min(combo, 50) * 2}%)` : Date.now() < boostEnd ? '✨ ボーナスタイム ×' + fmt(bmul()) + '(残り' + Math.ceil((boostEnd - Date.now()) / 1000) + '秒)' : '';
  document.title = fmt(S.cash) + ' - 星屑ラボ';
  render();
}
function tick() {
  const n = Date.now(), dt = Math.max(0, Math.min((n - lastT) / 1000, 86400));
  lastT = n; S.play += dt;
  const p = ps(); S.best = Math.max(S.best, p); add(p * dt);
  acA += S.pu[4] * 2 * dt;
  for (let i = 0; acA >= 1 && i < 50; i++) { acA--; click(0, 0, true); }
  acA = Math.min(acA, 1);
  if (n - lastClick > 800) combo = 0;
  if (S.pu[5] && n > autoT) { autoT = n + autoMs(); autoBuy(); }
  if (n > luckyT) spawnLucky();
  if (S.rq[0] && n >= S.rq[1]) { const i = S.rq[0] - 1; S.rs[i] = 1; S.rq = [0, 0]; log('🔬 研究完了: ' + RS[i][1]); beep(760); }
  checkAch(); checkClear(); ui();
}

let hold = null;
const stopHold = () => { clearInterval(hold); hold = null; };
$('#orb').addEventListener('pointerdown', e => { e.preventDefault(); const x = e.clientX, y = e.clientY; click(x, y); ui(); stopHold(); hold = setInterval(() => { click(x, y); ui(); }, 130); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(t => $('#orb').addEventListener(t, stopHold));
window.addEventListener('blur', stopHold);
document.addEventListener('keydown', e => {
  if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'BUTTON'].includes(e.target.tagName) && $('#modal').hidden && !document.getElementById('mg')) { e.preventDefault(); const r = $('#orb').getBoundingClientRect(); click(r.left + r.width / 2, r.top + r.height / 3); ui(); }
});
$('#orb').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const r = e.target.getBoundingClientRect(); click(r.left + r.width / 2, r.top + r.height / 3); ui(); } });
$('#panel').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { const c0 = S.cash, d0 = S.dm, o0 = S.ore; A[b.dataset.a](+b.dataset.i); if (S.cash < c0 || S.dm < d0 || S.ore < o0) sfx('buy'); render(true); ui(); } });
$('#menu').addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  tab = b.dataset.t; document.querySelectorAll('#menu button').forEach(x => x.classList.toggle('on', x === b)); render(true); $('#panel').scrollTop = 0;
  const mn = $('#menu'); mn.scrollLeft = b.offsetLeft - mn.clientWidth / 2 + b.clientWidth / 2;
});

function toast(m) { const e = document.createElement('div'); e.className = 'toast'; e.textContent = m; document.body.append(e); setTimeout(() => e.remove(), 2600); }
function switchTo(n) { save(); freshLocal = !!n && !localStorage.getItem(KEY + ':' + n); setCur(n); S = load(); msInit(); boostEnd = 0; combo = 0; log(n ? '👤 「' + n + '」でログインしました' : '👤 ゲストで遊びます'); }
function askPw(n) { modal(`<h3>🔒 ${esc(n)}</h3><input id="ap" type="password" placeholder="パスワード" autofocus>`, () => { if (hash(AC[n].s + $('#ap').value) === AC[n].h) switchTo(n); else log('⚠ パスワードが違います'); }); }
function quick() {
  const rows = Object.keys(AC).map((n, i) => `<button class="it ok" data-q="in" data-i="${i}"><span class="ic">${n === cur ? '✅' : '👤'}</span><span class="tx"><b>${esc(AC[n].name || n)}</b><small>${n.startsWith('google:') ? '🔵 Googleアカウント' : AC[n].h ? '🔒 パスワードあり' : 'タップですぐログイン'}</small></span></button>`).join('');
  modal(`<h3>👤 ログイン</h3><p><small>アカウントをタップするだけ。最後に使ったアカウントは次回も自動でログインされます。サーバーは使わず、データはこのブラウザ内に保存されます。</small></p>
<div class="ql">${rows}<button class="it ok" data-q="guest"><span class="ic">🎮</span><span class="tx"><b>ゲストで遊ぶ</b><small>ログイン不要</small></span></button></div>
<p><b>新しく作る</b>(今の進行状況を引き継ぎます)</p><input id="an" maxlength="16" placeholder="名前を入力"><details><summary>パスワードを付ける(任意)</summary><input id="ap" type="password" placeholder="パスワード"></details><p id="qe"></p><button class="big ok" data-q="new">作成してログイン</button>
${FBA ? '<button class="it ok" data-q="google"><span class="ic">🔵</span><span class="tx"><b>Googleアカウントでログイン</b><small>どの端末でも同じセーブを使えます</small></span></button>' : window.FIREBASE_CONFIG ? '<div class="box"><small>☁️ Firebaseを準備中です。数秒待ってからアカウント画面を開き直してください。</small></div>' : '<div class="box"><small>☁️ Googleログインを使うには firebase-config.js の FIREBASE_CONFIG にFirebaseウェブアプリの設定を貼り付けてください。</small></div>'}
${db && !FB ? '<p><b>☁️ 他の端末のアカウントでログイン</b></p><input id="cn" maxlength="16" placeholder="アカウント名"><input id="cp" type="password" placeholder="パスワード(なければ空欄)"><button class="big ok" data-q="cloud">クラウドからログイン</button>' : '<p><small>☁️ 端末間のログインは、公開版ページ(Claudeで開く版)で使えます。</small></p>'}
<div class="row"><button class="it" data-q="imp"><span class="tx"><b>📥 移行コードを読み込む</b></span></button>${cur ? '<button class="it" data-q="exp"><span class="tx"><b>📤 移行コードを作る</b></span></button>' : ''}</div>`);
}
function accExp() {
  save(); const c = btoa(unescape(encodeURIComponent(JSON.stringify({ n: cur, s: AC[cur].s, h: AC[cur].h, d: S }))));
  modal(`<h3>移行コード</h3><p>別の端末の「移行コードを読み込む」に貼り付けてください。</p><textarea readonly onclick="this.select()">${c}</textarea>`);
}
function accImp() {
  modal('<h3>移行コードを読み込む</h3><p>アカウントとセーブを復元します。</p><textarea id="ta"></textarea>', () => {
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob($('#ta').value.trim())))), n = String(o.n).slice(0, 16);
      if (!n || n === '__proto__' || !o.d || typeof o.d !== 'object') throw 0;
      if (has(n) && AC[n].h !== o.h) return log('⚠ 同名で別のアカウントが既にあります');
      save(); AC[n] = { s: String(o.s), h: String(o.h) }; saveAcc(); setCur(n); S = norm(o.d); msInit(); save(); log('👤 「' + n + '」を復元しました');
    } catch (e) { log('⚠ 移行コードが正しくありません'); }
  });
}
$('#who').onclick = quick;
$('#modal').addEventListener('click', async e => {
  const b = e.target.closest('[data-q]'); if (!b) return;
  const q = b.dataset.q, n = Object.keys(AC)[+b.dataset.i], M = $('#modal');
  if (q === 'new') {
    const nm = $('#an').value.trim(), p = $('#ap').value;
    if (!nm || has(nm)) return void ($('#qe').textContent = '名前が空か、すでに使われています');
    if (db && !FB && await cloudHas(nm)) return void ($('#qe').textContent = 'この名前はクラウドで使用済みです。下の「他の端末のアカウント」からログインしてください');
    const sa = Math.random().toString(36).slice(2); AC[nm] = { s: sa, h: p ? hash(sa + p) : '' }; saveAcc(); setCur(nm); save(); log('👤 「' + nm + '」を作成しました');
  } else if (q === 'in') { if (n !== cur) { if (AC[n].h) { M.hidden = true; return askPw(n); } switchTo(n); } }
  else if (q === 'guest') { if (cur) { if (cur.startsWith('google:') && FBA) FBA.signOut().catch(() => { }); switchTo(''); } }
  else if (q === 'google') { M.hidden = true; googleLogin(); return; }
  else if (q === 'cloud') { if (!(await cloudLogin($('#cn').value.trim(), $('#cp').value))) return; }
  else return q === 'exp' ? accExp() : accImp();
  M.hidden = true; render(true); ui();
});
$('#modal').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { const o = $('#mo') || document.querySelector('[data-q=new]'); if (o) o.click(); } });
window.addEventListener('storage', e => {
  if (e.storageArea !== localStorage) return;
  try {
    if (e.key === 'stardustAcc') AC = JSON.parse(e.newValue) || {};
    else if (e.key === 'stardustCur') {
      const n = e.newValue || '';
      if (!document.hasFocus() && n !== cur && (n === '' || has(n))) { cur = n; S = load(); msInit(); boostEnd = 0; combo = 0; peerT = Date.now(); log('🔄 他のタブに合わせて「' + (n || 'ゲスト') + '」に切り替えました'); render(true); ui(); }
    } else if (e.key === sk()) {
      peerT = Date.now();
      if (!document.hasFocus() && e.newValue) { S = norm(JSON.parse(e.newValue)); msInit(); render(true); ui(); }
    }
  } catch (err) { }
});
function welcome() {
  const n = Date.now(), parts = [];
  const dt = Math.min((n - S.last) / 1000, (4 + 2 * S.pu[2]) * 3600), real = (n - S.last) / 1000;
  if (real >= 60) {
    const r = ps() * dt * Math.min(1, .5 + .1 * S.pu[2]);
    if (r > 0) { add(r); parts.push(`<p>🌙 ${tm(real)} の不在中に <b>${fmt(r)}</b> 星屑を集めました。</p>`); }
  }
  const today = new Date().toDateString(), yest = new Date(n - 864e5).toDateString();
  if (S.daily !== today) {
    S.streak = S.daily === yest ? S.streak + 1 : 1; S.daily = today;
    const r = Math.max(ps() * 1800, 1000) * (1 + .1 * Math.min(S.streak, 10));
    add(r); parts.push(`<p>🎁 デイリーボーナス(${S.streak}日連続)<br><b>+${fmt(r)}</b></p>`);
  }
  if (parts.length) modal('<h3>おかえりなさい</h3>' + parts.join(''));
}

log('✦ 星屑を集めて、宇宙を育てよう');
welcome(); render(true); ui(); save();
if (!S.op) { S.op = 1; if (S.clicks < 5 && S.play < 60) setTimeout(() => playOpening(), 300); }
setInterval(() => { try { tick(); } catch (e) { console.error(e); } }, 100);
initCloud();
let wl = null;
async function wake() {
  try {
    if (S.wake && navigator.wakeLock && !wl && !document.hidden) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); }
    else if (!S.wake && wl) { await wl.release(); wl = null; }
  } catch (e) { wl = null; }
}
setInterval(wake, 2000);
document.addEventListener('contextmenu', e => { if (e.target.closest('#orb,.lucky')) e.preventDefault(); });
setInterval(save, 2000);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
window.addEventListener('beforeunload', save);
