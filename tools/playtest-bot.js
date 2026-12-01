// 《墓光》自動遊玩測試機器人（只用於開發測試，不會打包進遊戲）。
// 用法：開發伺服器執行中，在瀏覽器開 http://localhost:5173/?debug，於主控台執行：
//   const { runBot } = await import('/tools/playtest-bot.js');
//   await runBot(3);   // 測試第 3 關，回傳 Boss 登場時間、最低生命、勝負、分數
// 機器人行為：躲開敵人、子彈、預警圈與毒池；安全時撿經驗；升級優先選新元素。
// 它不會刻意追打 Boss，所以 Boss 戰時間比真人長。

const PREF = ['fire', 'ice', 'lightning', 'holy', 'cooldown', 'maxHp', 'magnet', 'speed', 'regen'];

export async function runBot(stageId, { maxMinutes = 10 } = {}) {
  const g = window.__GAME__;
  let T = performance.now();
  const step = () => {
    T += 16.667;
    g.step(T, 16.667);
  };
  for (const k of ['Title', 'StageSelect', 'Result', 'Game', 'LevelUp', 'Pause']) if (g.scene.isActive(k) || g.scene.isPaused(k)) g.scene.stop(k);
  step();
  g.scene.start('Game', { stageId });
  for (let i = 0; i < 3; i++) step();
  const s = g.scene.getScene('Game');
  const res = { stageId, bossAt: null, minHp: 100 };
  let frame = 0;
  for (;;) {
    if (g.scene.isActive('LevelUp')) {
      const lu = g.scene.getScene('LevelUp');
      let bi = 0;
      let bs = 99;
      lu.choices.forEach((c, i) => {
        const r = PREF.indexOf(c.id);
        const sc = (c.kind === 'weapon' ? 0 : 10) + (r < 0 ? 50 : r) + (c.nextLevel === 1 && c.kind === 'weapon' ? -5 : 0);
        if (sc < bs) {
          bs = sc;
          bi = i;
        }
      });
      lu.locked = false;
      lu.pick(bi);
      step();
      continue;
    }
    if (!g.scene.isActive('Game')) break;
    if (s.ended) {
      step();
      continue;
    }
    const p = s.player;
    let vx = 0;
    let vy = 0;
    for (const e of s.enemies.getChildren()) {
      if (!e.active) continue;
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 200 * 200) {
        const w = 1 / Math.max(d2, 100);
        vx += dx * w;
        vy += dy * w;
      }
    }
    for (const e of s.enemyShots.getChildren()) {
      if (!e.active) continue;
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 120 * 120) {
        const w = 2 / Math.max(d2, 100);
        vx += dx * w;
        vy += dy * w;
      }
    }
    for (const pl of s.pools) {
      const dx = p.x - pl.x;
      const dy = p.y - pl.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < pl.r + 40) {
        vx += (dx / d) * 0.03;
        vy += (dy / d) * 0.03;
      }
    }
    if (s.boss && !s.boss.dead) {
      const b = s.boss;
      if (!res.bossAt) res.bossAt = { t: Math.round(s.elapsedSec()), lv: s.state.level };
      const dx = p.x - b.x;
      const dy = p.y - b.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 200) {
        vx += (dx / d / d) * 4;
        vy += (dy / d / d) * 4;
      }
      for (const t of b.telegraphs) {
        if (t.harmless) continue;
        const tx = p.x - t.x;
        const ty = p.y - t.y;
        const td = Math.hypot(tx, ty) || 1;
        if (td < t.r + 30) {
          vx += (tx / td) * 0.05;
          vy += (ty / td) * 0.05;
        }
      }
    }
    if (Math.hypot(vx, vy) < 0.004) {
      let best = null;
      let bd = 1e12;
      for (const gm of s.pickups.getChildren()) {
        if (!gm.active) continue;
        const d2 = (gm.x - p.x) ** 2 + (gm.y - p.y) ** 2;
        if (d2 < bd) {
          bd = d2;
          best = gm;
        }
      }
      if (best && bd < 400 * 400) {
        vx = best.x - p.x;
        vy = best.y - p.y;
      } else {
        vx = Math.cos(frame / 240);
        vy = Math.sin(frame / 240);
      }
    } else {
      const ovx = vx;
      vx += -vy * 0.4;
      vy += ovx * 0.4;
    }
    const m = Math.hypot(vx, vy) || 1;
    vx /= m;
    vy /= m;
    const k = s.keys;
    k.D.isDown = vx > 0.35;
    k.A.isDown = vx < -0.35;
    k.S.isDown = vy > 0.35;
    k.W.isDown = vy < -0.35;
    step();
    frame++;
    res.minHp = Math.min(res.minHp, s.state.hp);
    if (frame % 600 === 0) await new Promise((r) => setTimeout(r, 0));
    if (frame > 3600 * maxMinutes) break;
  }
  const r = g.scene.getScene('Result').r || {};
  return { ...res, minHp: Math.round(res.minHp), victory: !!r.victory, time: Math.round(r.time || 0), level: r.level, score: r.score };
}

window.runBot = runBot;
