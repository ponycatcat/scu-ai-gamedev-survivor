import Phaser from 'phaser';
import { FONT } from './util.js';
import { FX_DEFAULTS } from '../config/assetList.js';

// 戰鬥回饋特效：粒子、擴散環、閃電線、傷害數字。
// STEP 10 之後，若有 pixelfx 匯出的 sprite sheet，會優先播放（playSheet）。
export class FxSystem {
  constructor(scene) {
    this.scene = scene;
    const base = {
      emitting: false,
      lifespan: { min: 250, max: 520 },
      scale: { start: 1, end: 0 },
      alpha: { start: 1, end: 0.2 },
      angle: { min: 0, max: 360 },
    };
    this.emitter = scene.add.particles(0, 0, 'spark', { ...base, speed: { min: 40, max: 160 } }).setDepth(20);
    this.bigEmitter = scene.add
      .particles(0, 0, 'spark', { ...base, lifespan: { min: 350, max: 800 }, speed: { min: 120, max: 320 } })
      .setDepth(20);
    this.lineG = scene.add.graphics().setDepth(21);
    this.lines = [];
    this.rings = [];
    this.ringG = scene.add.graphics().setDepth(19);
    this.numbers = [];
    for (let i = 0; i < 36; i++) {
      const t = scene.add
        .text(0, 0, '', { fontFamily: FONT, fontSize: '13px', color: '#ffffff', stroke: '#000000', strokeThickness: 3 })
        .setDepth(30)
        .setOrigin(0.5)
        .setVisible(false);
      t.life = 0;
      this.numbers.push(t);
    }
    this.sheetPool = [];
  }

  burst(x, y, tint, count = 10, speed = 160) {
    const e = speed > 200 ? this.bigEmitter : this.emitter;
    e.setParticleTint(tint);
    e.explode(count, x, y);
  }

  ring(x, y, r, color = 0xffffff, ms = 280) {
    this.rings.push({ x, y, r, color, t: 0, ms });
  }

  bolt(points, color = 0xfff27a) {
    this.lines.push({ points, color, t: 0, ms: 160 });
  }

  number(x, y, value, color = '#ffffff', big = false) {
    const t = this.numbers.find((n) => n.life <= 0);
    if (!t) return;
    t.setText(String(Math.round(value)))
      .setPosition(x + Phaser.Math.Between(-6, 6), y - 10)
      .setColor(color)
      .setFontSize(big ? 20 : 13)
      .setVisible(true)
      .setAlpha(1);
    t.life = 600;
  }

  text(x, y, str, color = '#ffffff', size = 16) {
    const t = this.numbers.find((n) => n.life <= 0);
    if (!t) return;
    t.setText(str).setPosition(x, y - 18).setColor(color).setFontSize(size).setVisible(true).setAlpha(1);
    t.life = 900;
  }

  // 播放 pixelfx 匯出的特效動畫（若該動畫存在）
  playSheet(animKey, x, y, opts = {}) {
    if (!this.scene.anims.exists(animKey)) return false;
    let s = this.sheetPool.find((o) => !o.active);
    if (!s) {
      if (this.sheetPool.length > 60) return false;
      s = this.scene.add.sprite(0, 0, '__DEFAULT');
      s.on('animationcomplete', () => s.setActive(false).setVisible(false));
      this.sheetPool.push(s);
    }
    const d = FX_DEFAULTS[animKey] || { scale: 1, origin: [0.5, 0.5], blend: 'NORMAL' };
    const origin = opts.origin || d.origin;
    s.setActive(true).setVisible(true).setPosition(x, y).setDepth(opts.depth ?? 18);
    s.setScale(d.scale * (opts.scale ?? 1)).setRotation(opts.rotation ?? 0).setFlipX(!!opts.flip);
    s.setBlendMode(Phaser.BlendModes[d.blend] ?? Phaser.BlendModes.NORMAL);
    s.setOrigin(origin[0], origin[1]);
    s.play(animKey);
    return true;
  }

  update(dt) {
    for (const t of this.numbers) {
      if (t.life > 0) {
        t.life -= dt;
        t.y -= dt * 0.04;
        t.setAlpha(Math.min(1, t.life / 300));
        if (t.life <= 0) t.setVisible(false);
      }
    }
    const lg = this.lineG;
    lg.clear();
    for (let i = this.lines.length - 1; i >= 0; i--) {
      const l = this.lines[i];
      l.t += dt;
      const a = 1 - l.t / l.ms;
      if (a <= 0) {
        this.lines.splice(i, 1);
        continue;
      }
      lg.lineStyle(5, l.color, 0.35 * a);
      lg.strokePoints(l.points);
      lg.lineStyle(2, 0xffffff, a);
      lg.strokePoints(l.points);
    }
    const rg = this.ringG;
    rg.clear();
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.t += dt;
      const k = r.t / r.ms;
      if (k >= 1) {
        this.rings.splice(i, 1);
        continue;
      }
      rg.lineStyle(4 * (1 - k) + 1, r.color, 1 - k);
      rg.strokeCircle(r.x, r.y, r.r * (0.3 + 0.7 * Phaser.Math.Easing.Quartic.Out(k)));
    }
  }
}

// 產生鋸齒狀閃電路徑
export function jagged(x1, y1, x2, y2, segs = 6, amp = 10) {
  const pts = [new Phaser.Math.Vector2(x1, y1)];
  const nx = -(y2 - y1);
  const ny = x2 - x1;
  const len = Math.hypot(nx, ny) || 1;
  for (let i = 1; i < segs; i++) {
    const k = i / segs;
    const off = (Math.random() * 2 - 1) * amp;
    pts.push(new Phaser.Math.Vector2(x1 + (x2 - x1) * k + (nx / len) * off, y1 + (y2 - y1) * k + (ny / len) * off));
  }
  pts.push(new Phaser.Math.Vector2(x2, y2));
  return pts;
}
