'use strict';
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
