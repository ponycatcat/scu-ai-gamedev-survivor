import Phaser from 'phaser';
import { BALANCE } from '../config/balance.js';
import { sfx } from './sfx.js';
import { jagged } from './fx.js';

const W = BALANCE.weapons;

// 四種元素法術，全部自動施放
export class WeaponSystem {
  constructor(scene) {
    this.scene = scene;
    this.timers = { fire: 400, ice: 600, lightning: 900 };
    this.orbs = [];
    this.orbAngle = 0;
  }

  level(id) {
    return this.scene.state.weapons[id] || 0;
  }

  stats(id) {
    const lv = this.level(id);
    return lv > 0 ? W[id].levels[lv - 1] : null;
  }

  update(dt) {
    const s = this.scene;
    const cdMul = s.cooldownMul();
    for (const id of ['fire', 'ice', 'lightning']) {
      const st = this.stats(id);
      if (!st) continue;
      this.timers[id] -= dt;
      if (this.timers[id] <= 0) {
        const fired = this[id](st);
        this.timers[id] = fired ? st.cooldown * cdMul : 150;
      }
    }
    this.updateOrbs(dt);
  }

  fire(st) {
    const s = this.scene;
    const p = s.player;
    const targets = s.nearestTargets(p.x, p.y, st.count, 520);
    if (targets.length === 0) return false;
    for (let i = 0; i < st.count; i++) {
      const t = targets[i % targets.length];
      let a = Math.atan2(t.y - p.y, t.x - p.x);
      if (i >= targets.length) a += (i - targets.length + 1) * 0.25;
      const shot = s.playerShots.get(p.x, p.y);
      if (!shot) continue;
      shot.fire('fireball', p.x, p.y - 6, a, W.fire.speed, { kind: 'fire', damage: st.damage, splash: st.splash, life: 1800 });
    }
    sfx('fire');
    return true;
  }

  ice(st) {
    const s = this.scene;
    const p = s.player;
    const base = Math.atan2(s.facing.y, s.facing.x);
    for (let i = 0; i < st.count; i++) {
      const a = base + (i - (st.count - 1) / 2) * W.ice.spread;
      const shot = s.playerShots.get(p.x, p.y);
      if (!shot) continue;
      shot.fire('ice', p.x, p.y - 4, a, W.ice.speed, { kind: 'ice', damage: st.damage, pierce: st.pierce, life: 1100 });
    }
    sfx('ice');
    return true;
  }

  lightning(st) {
    const s = this.scene;
    const p = s.player;
    const pool = s.nearestTargets(p.x, p.y, 8, W.lightning.range);
    if (pool.length === 0) return false;
    for (let k = 0; k < st.strikes; k++) {
      let cur = Phaser.Utils.Array.GetRandom(pool);
      const hit = new Set([cur]);
      // 從天而降的第一道
      s.fx.bolt(jagged(cur.x + Phaser.Math.Between(-30, 30), cur.y - 220, cur.x, cur.y, 8, 14));
      s.fx.playSheet('fx_lightning', cur.x, cur.y) ||
        s.fx.burst(cur.x, cur.y, 0xfff27a, 10, 150);
      s.damageTarget(cur, st.damage, 'shock');
      for (let b = 0; b < st.bounces; b++) {
        const next = s.nearestTargets(cur.x, cur.y, 6, W.lightning.bounceRange).find((t) => !hit.has(t));
        if (!next) break;
        s.fx.bolt(jagged(cur.x, cur.y, next.x, next.y, 6, 10));
        hit.add(next);
        s.damageTarget(next, st.damage * 0.85, 'shock');
        cur = next;
      }
    }
    sfx('zap');
    return true;
  }

  updateOrbs(dt) {
    const s = this.scene;
    const st = this.stats('holy');
    if (!st) return;
    while (this.orbs.length < st.orbs) {
      const o = s.add.image(0, 0, 'orb').setDepth(13).setBlendMode(Phaser.BlendModes.ADD);
      this.orbs.push(o);
    }
    this.orbAngle += (W.holy.rotSpeed * dt) / 1000;
    const now = s.elapsedMs;
    const p = s.player;
    const r = st.radius;
    const hitR2 = 20 * 20;
    for (let i = 0; i < this.orbs.length; i++) {
      const a = this.orbAngle + (i / this.orbs.length) * Math.PI * 2;
      const o = this.orbs[i];
      o.setPosition(p.x + Math.cos(a) * r, p.y - 6 + Math.sin(a) * r);
      o.setScale(1 + 0.15 * Math.sin(now / 90 + i));
      // 命中判定
      for (const e of s.targetsNear(o.x, o.y, 40)) {
        const rr = e.isBoss ? 60 * 60 : hitR2;
        if (Phaser.Math.Distance.Squared(o.x, o.y, e.x, e.y) > rr) continue;
        if ((e.holyHitAt || 0) > now) continue;
        e.holyHitAt = now + W.holy.hitCooldownMs;
        s.damageTarget(e, st.damage, 'holy');
      }
    }
  }

  reset() {
    for (const o of this.orbs) o.destroy();
    this.orbs = [];
  }
}
