import Phaser from 'phaser';
import { sfx } from './sfx.js';

// 資料驅動的 Boss：外型、數值與攻擊組合由 config/stages.json 的 boss 欄位決定。
// 攻擊模組：slam 重擊、lob 投擲（可留下毒池）、wave 震波環、ring 環狀彈幕、fan 扇形彈幕、
//          spiral 螺旋彈幕、dash 衝刺、teleport 瞬移、summon 召喚。
// 血量低於 50% 進入第二階段：攻擊更快、加入 phase2Add 的攻擊。
export class Boss {
  constructor(scene, x, y, cfg) {
    this.scene = scene;
    this.cfg = cfg;
    const hasArt = scene.textures.exists(cfg.key) && cfg.key !== '__MISSING';
    this.sprite = scene.physics.add.sprite(x, y, hasArt ? cfg.key : 'boss').setDepth(11);
    if (!hasArt) this.sprite.setTint(Phaser.Display.Color.HexStringToColor(cfg.tint || '#ffffff').color);
    this.baseTint = hasArt ? null : Phaser.Display.Color.HexStringToColor(cfg.tint || '#ffffff').color;
    const r = cfg.radius;
    const w = this.sprite.width;
    const h = this.sprite.height;
    this.sprite.body.setCircle(r, w / 2 - r, Math.max(0, h - r * 2 - 4));
    this.sprite.body.pushable = false;
    this.sprite.bossRef = this;
    this.footOffset = h / 2 - 4;
    this.shadow = scene.add.image(x, y + this.footOffset, 'shadow').setScale(Math.max(1.5, w / 32), Math.max(1.5, w / 50)).setDepth(9);
    this.maxHp = cfg.hp;
    this.hp = cfg.hp;
    this.phase = 1;
    this.dead = false;
    this.nextAttack = scene.elapsedMs + 2200;
    this.busyUntil = 0;
    this.flashUntil = 0;
    this.telegraphs = [];
    this.lines = [];
    this.waves = [];
    this.spiral = null;
    this.dash = null;
    this.hidden = false;
    this.lastAttack = null;
    this.tg = scene.add.graphics().setDepth(5);
    this.wg = scene.add.graphics().setDepth(13);
    this.statuses = { fire: 0, ice: 0, shock: 0 };
    this.isBoss = true;
    this.sprite.setAlpha(0).setScale(0.6);
    scene.tweens.add({ targets: this.sprite, alpha: 1, scale: 1, duration: 1200, ease: 'Back.easeOut' });
  }

  get x() {
    return this.sprite.x;
  }

  get y() {
    return this.sprite.y;
  }

  get contactDamage() {
    return this.dash ? this.dash.damage : this.cfg.contactDamage;
  }

  P(name) {
    return this.cfg.params[name] || {};
  }

  takeDamage(amount) {
    if (this.dead || this.hidden) return;
    this.hp -= amount;
    this.flashUntil = this.scene.elapsedMs + 60;
    if (this.phase === 1 && this.hp <= this.maxHp * 0.5) this.enterPhase2();
    if (this.hp <= 0) {
      this.hp = 0;
      this.die();
    }
  }

  enterPhase2() {
    this.phase = 2;
    sfx('roar', 0);
    this.scene.cameras.main.shake(500, 0.012);
    this.scene.hitStop(220);
    this.scene.showBanner(`${this.cfg.name} 暴怒了！`, '#ff6a5c');
    if (this.cfg.attacks.includes('summon') || this.cfg.phase2Add.includes('summon')) this.summon(this.P('summon'));
  }

  die() {
    this.dead = true;
    this.sprite.body.enable = false;
    this.telegraphs.length = 0;
    this.lines.length = 0;
    this.waves.length = 0;
    this.spiral = null;
    this.dash = null;
    this.tg.clear();
    this.wg.clear();
    sfx('boom', 0);
    this.scene.cameras.main.shake(900, 0.02);
    this.scene.cameras.main.flash(300, 255, 255, 255);
    this.scene.fx.playSheet('fx_boss_death', this.x, this.y, { depth: 25 });
    this.scene.fx.burst(this.x, this.y, 0xbfc6d6, 60, 260);
    this.scene.fx.burst(this.x, this.y, 0x7cf7ff, 40, 200);
    this.scene.tweens.add({
      targets: [this.sprite, this.shadow],
      alpha: 0,
      scaleY: 0.2,
      duration: 1400,
      ease: 'Quad.easeIn',
      onComplete: () => this.scene.onBossDefeated(),
    });
  }

  // ───────── 每幀 ─────────
  update(now, dt) {
    if (this.dead) return;
    const s = this.scene;
    const p = s.player;
    const spr = this.sprite;

    if (this.dash) {
      if (now >= this.dash.until) {
        this.dash = null;
        spr.body.setVelocity(0, 0);
      }
    } else if (!this.hidden && now > this.busyUntil) {
      const speed = this.phase === 2 ? this.cfg.speedPhase2 : this.cfg.speed;
      const slow = this.statuses.ice > now ? 0.7 : 1;
      s.physics.moveToObject(spr, p, speed * slow);
    } else {
      spr.body.setVelocity(0, 0);
    }
    if (!this.dash) spr.setFlipX(p.x < spr.x);
    this.shadow.setPosition(spr.x, spr.y + this.footOffset).setAlpha(this.hidden ? 0 : 1);

    if (this.flashUntil > now) spr.setTintFill(0xffffff);
    else if (this.phase === 2) spr.setTint(0xff9a8a);
    else if (this.baseTint !== null) spr.setTint(this.baseTint);
    else spr.clearTint();

    if (this.statuses.fire > now) {
      this.burnAcc = (this.burnAcc || 0) + dt;
      if (this.burnAcc >= 500) {
        this.burnAcc = 0;
        this.takeDamage(6);
      }
    }

    if (now >= this.nextAttack && !this.hidden && !this.dash && !this.spiral) {
      const every = this.phase === 2 ? this.cfg.attackEveryMsPhase2 : this.cfg.attackEveryMs;
      this.nextAttack = now + every;
      this.attack(now);
    }

    this.updateSpiral(now, dt);
    this.updateTelegraphs(now);
    this.updateWaves(dt);
  }

  attack(now) {
    const list = [...this.cfg.attacks, ...(this.phase === 2 ? this.cfg.phase2Add : [])];
    const p = this.scene.player;
    const d = Phaser.Math.Distance.Between(this.x, this.y, p.x, p.y);
    let pick;
    if (list.includes('slam') && d < 180 && Math.random() < 0.7) pick = 'slam';
    else {
      const options = list.filter((a) => a !== this.lastAttack);
      pick = Phaser.Utils.Array.GetRandom(options.length ? options : list);
    }
    this.lastAttack = pick;
    const P = this.P(pick);
    switch (pick) {
      case 'slam': return this.slam(now, P);
      case 'lob': return this.lob(now, P);
      case 'wave': return this.waveAttack(now, P);
      case 'ring': return this.ring(now, P);
      case 'fan': return this.fan(now, P);
      case 'spiral': return this.startSpiral(now, P);
      case 'dash': return this.startDash(now, P);
      case 'teleport': return this.teleport(now, P);
      case 'summon': return this.summon(P);
      default: return null;
    }
  }

  // ───────── 攻擊模組 ─────────
  slam(now, P) {
    const t = P.telegraphMs;
    this.busyUntil = now + t + 300;
    this.scene.tweens.add({ targets: this.sprite, scaleY: 1.12, scaleX: 0.94, duration: t * 0.8, yoyo: true, ease: 'Sine.easeInOut' });
    this.telegraphs.push({
      x: this.x,
      y: this.y + this.footOffset * 0.5,
      r: P.radius,
      start: now,
      end: now + t,
      onEnd: (tg) => {
        sfx('slam', 0);
        this.scene.cameras.main.shake(260, 0.012);
        this.scene.fx.ring(tg.x, tg.y, tg.r, 0xd9c7a0);
        this.scene.fx.playSheet('fx_slam', tg.x, tg.y + 20, { scale: P.radius / 125 }) || this.scene.fx.burst(tg.x, tg.y, 0x8a8f9c, 24, 220);
        if (this.scene.playerInCircle(tg.x, tg.y, tg.r)) this.scene.damagePlayer(P.damage, 'slam');
        if (P.waveInPhase2 && this.phase === 2) this.spawnWave(tg.x, tg.y, this.P('wave'));
      },
    });
  }

  lob(now, P) {
    const p = this.scene.player;
    const n = this.phase === 2 ? P.countPhase2 : P.count;
    this.busyUntil = now + 500;
    for (let i = 0; i < n; i++) {
      const tx = p.x + (i === 0 ? 0 : Phaser.Math.Between(-P.spread, P.spread));
      const ty = p.y + (i === 0 ? 0 : Phaser.Math.Between(-P.spread, P.spread));
      const delay = i * 90;
      const proj = this.scene.add.image(this.x, this.y - 30, P.tex || 'rock').setDepth(14);
      this.scene.tweens.add({
        targets: proj,
        x: tx,
        y: ty,
        delay,
        duration: P.telegraphMs,
        ease: 'Quad.easeIn',
        onUpdate: (tw) => {
          proj.setScale(1 + Math.sin(tw.progress * Math.PI) * 1.2);
          proj.rotation += 0.12;
        },
        onComplete: () => proj.destroy(),
      });
      this.telegraphs.push({
        x: tx,
        y: ty,
        r: P.radius,
        start: now + delay,
        end: now + delay + P.telegraphMs,
        onEnd: (tg) => {
          sfx('boom', 60);
          this.scene.cameras.main.shake(120, 0.006);
          if (P.pool) this.scene.addPool(tg.x, tg.y, P.pool.radius, P.pool.lifeMs, P.pool.damage, 0);
          this.scene.fx.playSheet('fx_slam', tg.x, tg.y + 8, { scale: 0.5 }) || this.scene.fx.burst(tg.x, tg.y, 0x7a8190, 14, 160);
          if (this.scene.playerInCircle(tg.x, tg.y, tg.r)) this.scene.damagePlayer(P.damage, 'lob');
        },
      });
    }
  }

  waveAttack(now, P) {
    const t = P.telegraphMs || 600;
    this.busyUntil = now + t + 200;
    this.scene.tweens.add({ targets: this.sprite, scale: 1.15, duration: t / 2, yoyo: true });
    this.telegraphs.push({
      x: this.x,
      y: this.y,
      r: 40,
      start: now,
      end: now + t,
      onEnd: (tg) => {
        sfx('slam', 0);
        this.scene.cameras.main.shake(200, 0.01);
        this.spawnWave(tg.x, tg.y, P);
      },
    });
  }

  spawnWave(x, y, P) {
    this.waves.push({ x, y, r: 20, gap: Math.random() * Math.PI * 2, hit: false, P });
  }

  shoot(tex, angle, speed, damage) {
    const shot = this.scene.enemyShots.get(this.x, this.y);
    if (!shot) return;
    shot.fire(tex, this.x, this.y, angle, speed, { kind: 'boss', damage, life: 3400 });
  }

  ring(now, P) {
    this.busyUntil = now + 500;
    this.scene.tweens.add({ targets: this.sprite, scale: 1.12, duration: 180, yoyo: true });
    const n = this.phase === 2 ? P.countPhase2 || P.count : P.count;
    const off = Math.random() * Math.PI * 2;
    this.scene.time.delayedCall(250, () => {
      if (this.dead) return;
      sfx('zap', 0);
      for (let i = 0; i < n; i++) this.shoot(P.tex, off + (i / n) * Math.PI * 2, P.speed, P.damage);
    });
  }

  fan(now, P) {
    this.busyUntil = now + P.volleys * P.gapMs + 300;
    const spread = Phaser.Math.DegToRad(P.spreadDeg);
    for (let v = 0; v < P.volleys; v++) {
      this.scene.time.delayedCall(200 + v * P.gapMs, () => {
        if (this.dead || this.hidden) return;
        const p = this.scene.player;
        const base = Math.atan2(p.y - this.y, p.x - this.x);
        sfx('arrow', 0);
        for (let i = 0; i < P.count; i++) {
          const a = base + (P.count === 1 ? 0 : (i / (P.count - 1) - 0.5) * spread);
          this.shoot(P.tex, a, P.speed, P.damage);
        }
      });
    }
  }

  startSpiral(now, P) {
    this.busyUntil = now + P.durationMs;
    this.spiral = { until: now + P.durationMs, acc: 0, angle: Math.random() * Math.PI * 2, P };
  }

  updateSpiral(now, dt) {
    const sp = this.spiral;
    if (!sp) return;
    if (now >= sp.until || this.dead) {
      this.spiral = null;
      return;
    }
    const P = sp.P;
    const rate = P.ratePerSec * (this.phase === 2 ? 1.3 : 1);
    sp.angle += (P.rotSpeed * dt) / 1000;
    sp.acc += (rate * dt) / 1000;
    while (sp.acc >= 1) {
      sp.acc -= 1;
      for (let a = 0; a < P.arms; a++) this.shoot(P.tex, sp.angle + (a / P.arms) * Math.PI * 2, P.speed, P.damage);
    }
  }

  startDash(now, P) {
    const p = this.scene.player;
    const ang = Math.atan2(p.y - this.y, p.x - this.x);
    const len = (P.speed * P.durationMs) / 1000;
    this.busyUntil = now + P.telegraphMs + P.durationMs + 300;
    this.sprite.setFlipX(Math.cos(ang) < 0);
    this.lines.push({ x: this.x, y: this.y, ang, len, w: P.width, start: now, end: now + P.telegraphMs });
    this.scene.time.delayedCall(P.telegraphMs, () => {
      if (this.dead) return;
      sfx('roar', 200);
      this.dash = { until: this.scene.elapsedMs + P.durationMs, damage: P.damage };
      this.sprite.body.setVelocity(Math.cos(ang) * P.speed, Math.sin(ang) * P.speed);
      this.scene.fx.burst(this.x, this.y, 0xd9c7a0, 10, 160);
    });
  }

  teleport(now, P) {
    const p = this.scene.player;
    const a = Math.random() * Math.PI * 2;
    const tx = p.x + Math.cos(a) * P.distance;
    const ty = p.y + Math.sin(a) * P.distance;
    this.busyUntil = now + P.telegraphMs + 500;
    this.hidden = true;
    this.sprite.body.enable = false;
    this.scene.fx.burst(this.x, this.y, 0x9a7cff, 18, 200);
    this.scene.tweens.add({ targets: this.sprite, alpha: 0, duration: 180 });
    this.telegraphs.push({
      x: tx,
      y: ty,
      r: 46,
      start: now,
      end: now + P.telegraphMs,
      harmless: true,
      onEnd: () => {
        if (this.dead) return;
        this.sprite.setPosition(tx, ty);
        this.sprite.body.reset(tx, ty);
        this.sprite.body.enable = true;
        this.hidden = false;
        this.scene.tweens.add({ targets: this.sprite, alpha: 1, duration: 150 });
        this.scene.fx.ring(tx, ty, 70, 0x9a7cff, 260);
        sfx('zap', 0);
      },
    });
  }

  summon(P) {
    const n = P.count || 5;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      this.scene.spawnEnemy(P.kind || 'ghoul', this.x + Math.cos(a) * 90, this.y + Math.sin(a) * 90);
    }
  }

  // ───────── 繪製預警 ─────────
  updateTelegraphs(now) {
    const g = this.tg;
    g.clear();
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const t = this.telegraphs[i];
      if (now < t.start) continue;
      const k = Phaser.Math.Clamp((now - t.start) / (t.end - t.start), 0, 1);
      if (t.harmless) {
        g.lineStyle(2, 0x9a7cff, 0.8).strokeCircle(t.x, t.y, t.r * (1.4 - 0.4 * k));
      } else {
        g.fillStyle(0xff2a2a, 0.12 + 0.18 * k).fillCircle(t.x, t.y, t.r);
        g.fillStyle(0xff4a3a, 0.35).fillCircle(t.x, t.y, t.r * k);
        g.lineStyle(2, 0xff6a5c, 0.9).strokeCircle(t.x, t.y, t.r);
      }
      if (now >= t.end) {
        this.telegraphs.splice(i, 1);
        t.onEnd(t);
      }
    }
    for (let i = this.lines.length - 1; i >= 0; i--) {
      const l = this.lines[i];
      const k = Phaser.Math.Clamp((now - l.start) / (l.end - l.start), 0, 1);
      const ex = l.x + Math.cos(l.ang) * l.len;
      const ey = l.y + Math.sin(l.ang) * l.len;
      g.lineStyle(l.w, 0xff2a2a, 0.15 + 0.2 * k).lineBetween(l.x, l.y, ex, ey);
      g.lineStyle(2, 0xff6a5c, 0.9).lineBetween(l.x, l.y, l.x + Math.cos(l.ang) * l.len * k, l.y + Math.sin(l.ang) * l.len * k);
      if (now >= l.end) this.lines.splice(i, 1);
    }
  }

  updateWaves(dt) {
    const g = this.wg;
    g.clear();
    const p = this.scene.player;
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      const W = w.P;
      const gapHalf = Phaser.Math.DegToRad(W.gapDeg) / 2;
      w.r += (W.speed * dt) / 1000;
      if (w.r > W.maxRadius) {
        this.waves.splice(i, 1);
        continue;
      }
      const alpha = 1 - w.r / W.maxRadius;
      g.lineStyle(W.thickness, 0xffc08a, 0.25 + 0.6 * alpha);
      g.beginPath();
      g.arc(w.x, w.y, w.r, w.gap + gapHalf, w.gap - gapHalf + Math.PI * 2, false);
      g.strokePath();
      g.lineStyle(3, 0xfff0d0, alpha);
      g.beginPath();
      g.arc(w.x, w.y, w.r, w.gap + gapHalf, w.gap - gapHalf + Math.PI * 2, false);
      g.strokePath();
      if (!w.hit) {
        const d = Phaser.Math.Distance.Between(w.x, w.y, p.x, p.y);
        if (Math.abs(d - w.r) < W.thickness / 2 + 8) {
          const ang = Math.atan2(p.y - w.y, p.x - w.x);
          const diff = Math.abs(Phaser.Math.Angle.Wrap(ang - w.gap));
          if (diff > gapHalf) {
            w.hit = true;
            this.scene.damagePlayer(W.damage, 'wave');
          }
        }
      }
    }
  }

  destroy() {
    this.tg.destroy();
    this.wg.destroy();
    this.shadow.destroy();
    this.sprite.destroy();
  }
}
