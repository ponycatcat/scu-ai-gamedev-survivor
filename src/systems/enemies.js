import Phaser from 'phaser';
import { BALANCE } from '../config/balance.js';

const STATUS_TINT = { fire: 0xff9a5c, ice: 0x8fdcff, shock: 0xfff06a };

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'ghoul');
    this.kind = 'ghoul';
    this.statuses = { fire: 0, ice: 0, shock: 0 };
  }

  spawn(kind, x, y, hpMul, speedMul = 1, elite = false) {
    const cfg = BALANCE.enemies[kind];
    this.kind = kind;
    this.cfg = cfg;
    this.setTexture(kind);
    this.setPosition(x, y);
    this.setActive(true).setVisible(true);
    this.body.enable = true;
    this.body.reset(x, y);
    const r = cfg.radius;
    this.body.setCircle(r, this.width / 2 - r, this.height / 2 - r);
    this.elite = elite;
    this.speedMul = speedMul;
    this.maxHp = Math.round(cfg.hp * hpMul * (elite ? 5 : 1));
    this.hp = this.maxHp;
    this.statuses.fire = 0;
    this.statuses.ice = 0;
    this.statuses.shock = 0;
    this.burnTick = 0;
    this.kbx = 0;
    this.kby = 0;
    this.flashUntil = 0;
    this.holyHitAt = 0;
    this.nextShot = scene_now(this.scene) + Phaser.Math.Between(800, cfg.fireMs || 1000);
    this.phase = Math.random() * Math.PI * 2;
    this.setDepth(10);
    this.setAlpha(1);
    this.clearTint();
    this.setScale(elite ? 1.5 : 1);
    return this;
  }

  hasStatus(name, now) {
    return this.statuses[name] > now;
  }

  updateVisual(now) {
    if (this.flashUntil > now) {
      this.setTintFill(0xffffff);
      return;
    }
    if (this.hasStatus('shock', now)) this.setTint(STATUS_TINT.shock);
    else if (this.hasStatus('ice', now)) this.setTint(STATUS_TINT.ice);
    else if (this.hasStatus('fire', now)) this.setTint(STATUS_TINT.fire);
    else if (this.elite) this.setTint(0xff8a8a);
    else this.clearTint();
  }

  kill() {
    this.setActive(false).setVisible(false);
    this.body.enable = false;
    this.body.stop();
  }
}

function scene_now(scene) {
  return scene.elapsedMs || 0;
}

export class Shot extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'fireball');
    this.hitSet = new Set();
  }

  fire(tex, x, y, angle, speed, props) {
    this.setTexture(tex);
    this.setActive(true).setVisible(true);
    this.body.enable = true;
    this.body.reset(x, y);
    const r = Math.max(3, Math.min(this.width, this.height) / 2);
    this.body.setCircle(r, this.width / 2 - r, this.height / 2 - r);
    this.setRotation(angle);
    this.body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    this.kind = props.kind;
    this.damage = props.damage;
    this.pierce = props.pierce ?? 0;
    this.splash = props.splash ?? 0;
    this.life = props.life ?? 2000;
    this.hitSet.clear();
    this.setDepth(12);
    this.setScale(props.scale ?? 1);
    this.clearTint();
    this.setAlpha(1);
    return this;
  }

  kill() {
    this.setActive(false).setVisible(false);
    this.body.enable = false;
    this.body.stop();
  }
}
