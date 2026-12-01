import Phaser from 'phaser';
import { BALANCE } from '../config/balance.js';
import { Enemy, Shot } from '../systems/enemies.js';
import { WeaponSystem } from '../systems/weapons.js';
import { FxSystem } from '../systems/fx.js';
import { Boss } from '../systems/boss.js';
import { rollChoices } from '../systems/upgrades.js';
import { sfx, toggleMute } from '../systems/sfx.js';
import { mulberry32, hash2, isDebug } from '../systems/util.js';
import { getStage } from '../config/stages.js';

const P = BALANCE.player;
const SP = BALANCE.spawn;
const R = BALANCE.resonance;
const CHUNK = 384;

const KILL_TINT = { ghoul: 0x8fbf5a, bat: 0xb455d6, archer: 0xe8e2cf };

export class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  init(data) {
    this.stage = getStage(data && data.stageId ? data.stageId : 1);
  }

  create() {
    const ST = this.stage;
    this.elapsedMs = 0;
    this.ended = false;
    this.hitStopping = false;
    this.pendingLevelUps = 0;
    this.state = {
      weapons: { fire: 1 },
      passives: {},
      level: 1,
      xp: 0,
      xpNeed: this.xpNeedFor(1),
      hp: P.maxHp,
      kills: 0,
      score: 0,
      resonances: 0,
    };
    this.facing = new Phaser.Math.Vector2(1, 0);
    this.spawnAcc = 0;
    this.eventsDone = new Set();
    this.pools = [];
    this.poolAcc = 0;
    this.poolTick = 0;
    this.boss = null;
    this.bossSpawned = false;
    this.regenAcc = 0;
    this.invulnUntil = 0;
    this.lastResPopup = 0;
    this.god = false;

    // 地面與裝飾
    const hasGround = this.textures.exists(ST.ground);
    this.ground = this.add
      .tileSprite(0, 0, this.scale.width, this.scale.height, hasGround ? ST.ground : 'ground')
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(0);
    // 該關地面圖尚未到位時，用第 1 關地面＋該關色調代替
    if (!hasGround || ST.ground === 'ground') this.ground.setTint(Phaser.Display.Color.HexStringToColor(ST.groundTint || '#ffffff').color);
    this.poolG = this.add.graphics().setDepth(1);
    this.chunks = new Map();

    // 玩家
    this.playerShadow = this.add.image(0, 0, 'shadow').setDepth(8);
    this.player = this.physics.add.sprite(0, 0, 'player').setDepth(15);
    this.player.body.setCircle(10, this.player.width / 2 - 10, this.player.height / 2 - 6);

    // 物件池
    this.enemies = this.physics.add.group({ classType: Enemy, maxSize: SP.maxEnemies, runChildUpdate: false });
    this.playerShots = this.physics.add.group({ classType: Shot, maxSize: 180, runChildUpdate: false });
    this.enemyShots = this.physics.add.group({ classType: Shot, maxSize: 220, runChildUpdate: false });
    this.pickups = this.add.group({ classType: Phaser.GameObjects.Image, maxSize: 500 });

    this.fx = new FxSystem(this);
    this.weapons = new WeaponSystem(this);

    // 碰撞
    this.physics.add.overlap(this.playerShots, this.enemies, (shot, enemy) => this.onShotHit(shot, enemy));
    this.physics.add.overlap(this.player, this.enemies, (pl, e) => {
      if (e.active) this.damagePlayer(e.cfg.damage * (this.stage.damageMul || 1) * (e.elite ? 1.5 : 1), e.kind);
    });
    this.physics.add.overlap(this.player, this.enemyShots, (pl, shot) => {
      if (!shot.active) return;
      shot.kill();
      this.damagePlayer(shot.damage, shot.kind);
    });
    this.physics.add.collider(this.enemies, this.enemies);

    // 鏡頭
    const cam = this.cameras.main;
    cam.startFollow(this.player, true, 0.14, 0.14);
    cam.setBackgroundColor('#0b0d14');
    this.vignette = this.add.image(0, 0, 'vignette').setOrigin(0).setScrollFactor(0).setDepth(50);
    const H = ST.hazards || {};
    if (H.darkness) this.add.image(0, 0, 'darkness').setOrigin(0).setScrollFactor(0).setDepth(49).setAlpha(H.darkness);
    if (H.bloodMoon) this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x8a0a1a, 0.16).setOrigin(0).setScrollFactor(0).setDepth(48);

    // 輸入
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,ESC,P,M');
    this.keys.ESC.on('down', () => this.openPause());
    this.keys.P.on('down', () => this.openPause());
    this.keys.M.on('down', () => {
      const m = toggleMute();
      this.showBanner(m ? '音效：關' : '音效：開', '#cfd8ff', 900);
    });
    if (isDebug()) this.setupDebug();

    this.scene.launch('UI', { game: this });
    this.events.once('shutdown', () => this.cleanup());
    this.showBanner(`第 ${ST.id} 關　${ST.name}`, '#cfe8ff', 2000);
  }

  // ───────── 工具 ─────────
  xpNeedFor(level) {
    const X = BALANCE.xp;
    const n = level - 1;
    return Math.floor(X.base + X.linear * n + X.quadratic * n * n);
  }

  passive(id) {
    return this.state.passives[id] || 0;
  }

  maxHp() {
    return P.maxHp + this.passive('maxHp') * BALANCE.passives.maxHp.perLevel;
  }

  speed() {
    return P.speed * (1 + this.passive('speed') * BALANCE.passives.speed.perLevel);
  }

  pickupRadius() {
    return P.pickupRadius * (1 + this.passive('magnet') * BALANCE.passives.magnet.perLevel);
  }

  cooldownMul() {
    return Math.max(0.5, 1 - this.passive('cooldown') * BALANCE.passives.cooldown.perLevel);
  }

  elapsedSec() {
    return this.elapsedMs / 1000;
  }

  activeEnemies() {
    return this.enemies.getChildren().filter((e) => e.active);
  }

  nearestTargets(x, y, n, maxDist) {
    const md2 = maxDist * maxDist;
    const list = [];
    for (const e of this.enemies.getChildren()) {
      if (!e.active) continue;
      const d = Phaser.Math.Distance.Squared(x, y, e.x, e.y);
      if (d <= md2) list.push({ e, d });
    }
    if (this.boss && !this.boss.dead && !this.boss.hidden) {
      const d = Phaser.Math.Distance.Squared(x, y, this.boss.x, this.boss.y);
      if (d <= md2 * 1.4) list.push({ e: this.boss, d: d * 0.6 });
    }
    list.sort((a, b) => a.d - b.d);
    return list.slice(0, n).map((o) => o.e);
  }

  targetsNear(x, y, r) {
    const out = [];
    const r2 = r * r;
    for (const e of this.enemies.getChildren()) {
      if (e.active && Phaser.Math.Distance.Squared(x, y, e.x, e.y) <= r2) out.push(e);
    }
    if (this.boss && !this.boss.dead && !this.boss.hidden && Phaser.Math.Distance.Squared(x, y, this.boss.x, this.boss.y) <= (r + 50) * (r + 50)) out.push(this.boss);
    return out;
  }

  playerInCircle(x, y, r) {
    return Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) <= r + 8;
  }

  hitStop(ms) {
    if (this.hitStopping) return;
    this.hitStopping = true;
    this.physics.pause();
    this.time.delayedCall(ms, () => {
      this.hitStopping = false;
      if (!this.ended) this.physics.resume();
    });
  }

  showBanner(text, color = '#ffffff', ms = 2200) {
    this.events.emit('banner', { text, color, ms });
  }

  // ───────── 生成 ─────────
  spawnEnemy(kind, x, y, forceElite = false) {
    const e = this.enemies.get(x, y);
    if (!e) return null;
    const ST = this.stage;
    const hpMul = ST.hpMul * (1 + (this.elapsedSec() / 60) * BALANCE.enemies.hpGrowthPerMin);
    const elite = forceElite || Math.random() < (ST.eliteChance || 0);
    e.spawn(kind, x, y, hpMul, ST.speedMul || 1, elite);
    return e;
  }

  spawnPos(extra = 0) {
    const a = Math.random() * Math.PI * 2;
    const r = 600 + extra + Math.random() * 60;
    return { x: this.player.x + Math.cos(a) * r, y: this.player.y + Math.sin(a) * r };
  }

  pickKind() {
    const w = Object.entries(this.stage.enemies);
    const total = w.reduce((s, x) => s + x[1], 0);
    let r = Math.random() * total;
    for (const [k, v] of w) {
      r -= v;
      if (r <= 0) return k;
    }
    return 'ghoul';
  }

  updateSpawner(dt) {
    const ST = this.stage;
    const t = this.elapsedSec();
    const k = Phaser.Math.Clamp(t / ST.surviveSec, 0, 1);
    let interval = Phaser.Math.Linear(ST.spawn.startIntervalMs, ST.spawn.endIntervalMs, k);
    if (this.bossSpawned) interval /= SP.bossSpawnFactor;
    this.spawnAcc += dt;
    while (this.spawnAcc >= interval) {
      this.spawnAcc -= interval;
      const batch = ST.spawn.batch + (k > 0.6 ? 1 : 0);
      for (let i = 0; i < batch; i++) {
        const pos = this.spawnPos();
        this.spawnEnemy(this.pickKind(), pos.x, pos.y);
      }
    }
    // 關卡事件：包圍波、蝙蝠群突襲
    ST.events.forEach((ev, i) => {
      if (this.eventsDone.has(i) || t < ev.at || this.bossSpawned) return;
      this.eventsDone.add(i);
      if (ev.type === 'ring') {
        this.showBanner('亡者包圍！', '#c6ff8a');
        for (let j = 0; j < ev.count; j++) {
          const a = (j / ev.count) * Math.PI * 2;
          this.spawnEnemy(ev.kind, this.player.x + Math.cos(a) * 440, this.player.y + Math.sin(a) * 440);
        }
      } else if (ev.type === 'swarm') {
        this.showBanner('蝙蝠群來襲！', '#e0a0ff');
        const a = Math.random() * Math.PI * 2;
        for (let j = 0; j < ev.count; j++) {
          const r = 560 + Math.random() * 80;
          const aa = a + (Math.random() - 0.5) * 0.5;
          this.spawnEnemy(ev.kind, this.player.x + Math.cos(aa) * r, this.player.y + Math.sin(aa) * r);
        }
      }
    });
    if (!this.bossSpawned && t >= ST.surviveSec) this.spawnBoss();
  }

  // 毒池：預警後出現，玩家站在裡面會持續受傷
  addPool(x, y, r, lifeMs, damage, warnMs = 0) {
    const now = this.elapsedMs;
    this.pools.push({ x, y, r, start: now + warnMs, warnStart: now, until: now + warnMs + lifeMs, damage });
  }

  updateHazards(dt) {
    const now = this.elapsedMs;
    const H = this.stage.hazards || {};
    if (H.poison && !this.ended) {
      this.poolAcc += dt;
      if (this.poolAcc >= H.poison.everyMs) {
        this.poolAcc = 0;
        const a = Math.random() * Math.PI * 2;
        const d = 60 + Math.random() * 220;
        this.addPool(this.player.x + Math.cos(a) * d, this.player.y + Math.sin(a) * d, H.poison.radius, H.poison.lifeMs, H.poison.damage, H.poison.warnMs);
      }
    }
    const g = this.poolG;
    g.clear();
    this.poolTick += dt;
    const tick = this.poolTick >= 500;
    if (tick) this.poolTick = 0;
    for (let i = this.pools.length - 1; i >= 0; i--) {
      const p = this.pools[i];
      if (now >= p.until) {
        this.pools.splice(i, 1);
        continue;
      }
      if (now < p.start) {
        const k = (now - p.warnStart) / Math.max(1, p.start - p.warnStart);
        g.lineStyle(2, 0x9adf4a, 0.4 + 0.4 * k).strokeEllipse(p.x, p.y, p.r * 2 * k, p.r * 1.4 * k);
        continue;
      }
      const fade = Math.min(1, (p.until - now) / 800);
      const wob = Math.sin(now / 200 + i) * 3;
      g.fillStyle(0x3f8a1e, 0.45 * fade).fillEllipse(p.x, p.y, p.r * 2 + wob, p.r * 1.4 - wob * 0.5);
      g.fillStyle(0x9adf4a, 0.35 * fade).fillEllipse(p.x - p.r * 0.2, p.y - p.r * 0.1, p.r * 0.9, p.r * 0.5);
      if (tick) {
        const dx = (this.player.x - p.x) / p.r;
        const dy = (this.player.y + 14 - p.y) / (p.r * 0.7);
        if (dx * dx + dy * dy <= 1) this.damagePlayer(p.damage, 'poison');
      }
    }
  }

  spawnBoss() {
    this.bossSpawned = true;
    const cfg = this.stage.boss;
    sfx('roar', 0);
    this.cameras.main.shake(700, 0.01);
    this.showBanner(`${cfg.name} 出現了！`, '#ff8a7a', 3000);
    this.boss = new Boss(this, this.player.x, this.player.y - 300, cfg);
    this.physics.add.overlap(this.playerShots, this.boss.sprite, (a, b) => {
      const shot = a.bossRef ? b : a;
      this.onShotHit(shot, this.boss);
    });
    this.physics.add.overlap(this.player, this.boss.sprite, () => {
      if (this.boss && !this.boss.dead && !this.boss.hidden) this.damagePlayer(this.boss.contactDamage, 'boss');
    });
  }

  // ───────── 戰鬥 ─────────
  onShotHit(shot, target) {
    if (!shot.active) return;
    if (!target.isBoss && !target.active) return;
    if (shot.hitSet.has(target)) return;
    shot.hitSet.add(target);
    this.damageTarget(target, shot.damage, shot.kind);
    if (shot.kind === 'fire') {
      if (!this.fx.playSheet('fx_fire_hit', shot.x, shot.y, { scale: 1 })) this.fx.burst(shot.x, shot.y, 0xff8a3d, 6, 120);
      if (shot.splash > 0) {
        this.fx.ring(shot.x, shot.y, shot.splash, 0xff9a4a, 220);
        for (const e of this.targetsNear(shot.x, shot.y, shot.splash)) {
          if (e !== target) this.damageTarget(e, shot.damage * 0.6, null);
        }
      }
    } else if (shot.kind === 'ice') {
      this.fx.burst(shot.x, shot.y, 0xaee9ff, 4, 100);
    }
    if (shot.pierce > 0) shot.pierce--;
    else shot.kill();
  }

  applyElement(target, element) {
    const st = target.statuses;
    if (!st || !element || element === 'holy') return 1;
    const now = this.elapsedMs;
    const has = (k) => st[k] > now;
    const W = BALANCE.weapons;
    if ((element === 'fire' && has('ice')) || (element === 'ice' && has('fire'))) {
      st.fire = 0;
      st.ice = 0;
      this.resonate('steam', target);
      return 1;
    }
    if ((element === 'shock' && has('ice')) || (element === 'ice' && has('shock'))) {
      st.ice = 0;
      st.shock = 0;
      this.resonate('shatter', target);
      return R.shatter.multiplier;
    }
    if ((element === 'fire' && has('shock')) || (element === 'shock' && has('fire'))) {
      st.shock = 0;
      st.fire = now + W.fire.burnMs;
      this.resonate('overload', target);
      return 1;
    }
    if (element === 'fire') st.fire = now + W.fire.burnMs;
    else if (element === 'ice') st.ice = now + W.ice.slowMs;
    else if (element === 'shock') st.shock = now + W.lightning.shockMs;
    return 1;
  }

  resonate(kind, target) {
    this.state.resonances++;
    const x = target.x;
    const y = target.y;
    const lvMul = 1 + this.state.level * 0.06;
    const now = this.elapsedMs;
    sfx('resonance', 80);
    const label = { steam: '蒸氣爆炸！', shatter: '碎裂！', overload: '過載！' }[kind];
    const color = { steam: '#e6f4ff', shatter: '#8fe3ff', overload: '#ffd25c' }[kind];
    if (now - this.lastResPopup > 220) {
      this.lastResPopup = now;
      this.fx.text(x, y - 10, label, color, 15);
    }
    const victims = this.targetsNear(x, y, R[kind].radius).filter((e) => e !== target);
    if (kind === 'steam') {
      this.fx.playSheet('fx_steam', x, y) || this.fx.burst(x, y, 0xe6f4ff, 18, 220);
      this.fx.ring(x, y, R.steam.radius, 0xe6f4ff, 320);
      this.damageTarget(target, R.steam.damage * lvMul, null);
      for (const e of victims) this.damageTarget(e, R.steam.damage * lvMul, null);
    } else if (kind === 'shatter') {
      this.fx.playSheet('fx_shatter', x, y, {}) || this.fx.burst(x, y, 0x8fe3ff, 16, 260);
      this.fx.ring(x, y, R.shatter.radius, 0x8fe3ff, 200);
      for (const e of victims) this.damageTarget(e, R.shatter.damage * lvMul, null);
    } else if (kind === 'overload') {
      this.fx.playSheet('fx_overload', x, y, {}) || this.fx.burst(x, y, 0xffd25c, 16, 220);
      this.fx.ring(x, y, R.overload.radius, 0xffb43a, 300);
      for (const e of victims) {
        if (e.statuses) e.statuses.fire = now + BALANCE.weapons.fire.burnMs;
        this.damageTarget(e, R.overload.damage * lvMul, null);
      }
    }
  }

  damageTarget(target, amount, element) {
    if (this.ended) return;
    const mul = this.applyElement(target, element);
    const dmg = amount * mul;
    const color = { fire: '#ffb27a', ice: '#bfefff', shock: '#fff27a', holy: '#fff6c8' }[element] || '#ffffff';
    if (target.isBoss) {
      if (target.dead) return;
      target.takeDamage(dmg);
      if (Math.random() < 0.5 || mul > 1) this.fx.number(target.x, target.y - 50, dmg, color, mul > 1);
      return;
    }
    if (!target.active) return;
    target.hp -= dmg;
    target.flashUntil = this.elapsedMs + 70;
    if (mul > 1 || Math.random() < 0.35) this.fx.number(target.x, target.y - 12, dmg, color, mul > 1);
    // 擊退
    const a = Math.atan2(target.y - this.player.y, target.x - this.player.x);
    const kb = target.cfg.knockback;
    target.kbx = Math.cos(a) * kb;
    target.kby = Math.sin(a) * kb;
    sfx('hit', 60);
    if (target.hp <= 0) this.killEnemy(target, element);
  }

  killEnemy(e, element) {
    const cfg = e.cfg;
    const x = e.x;
    const y = e.y;
    e.kill();
    this.state.kills++;
    this.state.score += cfg.score * (e.elite ? 5 : 1);
    if (!this.fx.playSheet('fx_death', x, y, { scale: e.elite ? 1.6 : 1 })) this.fx.burst(x, y, KILL_TINT[e.kind] || 0xffffff, 8, 140);
    sfx('kill', 70);
    const xp = e.elite ? 10 : cfg.xp;
    const gemKey = xp >= 10 ? 'gem_l' : xp >= 3 ? 'gem_m' : 'gem_s';
    this.dropPickup(gemKey, x, y, xp);
    if (e.elite) this.dropPickup('heart', x + 8, y, 0);
    if (element === 'holy' && Math.random() < BALANCE.weapons.holy.healDropChance) this.dropPickup('heart', x + 6, y, 0);
  }

  dropPickup(key, x, y, value) {
    const g = this.pickups.get(x, y, key);
    if (!g) {
      // 物件池滿了：直接把經驗加給玩家，避免遺失
      if (value > 0) this.gainXp(value * this.stage.xpMul);
      return;
    }
    g.setTexture(key).setActive(true).setVisible(true).setDepth(6).setPosition(x, y).setScale(1).setAlpha(1);
    g.value = value;
    g.kind = key === 'heart' ? 'heart' : 'gem';
    g.magnet = false;
  }

  updatePickups(dt) {
    const p = this.player;
    const pr2 = this.pickupRadius() ** 2;
    const step = (P.magnetSpeed * dt) / 1000;
    for (const g of this.pickups.getChildren()) {
      if (!g.active) continue;
      const d2 = Phaser.Math.Distance.Squared(g.x, g.y, p.x, p.y);
      if (d2 < pr2) g.magnet = true;
      if (g.magnet) {
        const d = Math.sqrt(d2) || 1;
        if (d < 14) {
          this.collect(g);
          continue;
        }
        const sp = Math.min(d, step * (1 + (this.elapsedMs % 1000) / 2000));
        g.x += ((p.x - g.x) / d) * sp;
        g.y += ((p.y - g.y) / d) * sp;
      } else if (d2 > 1600 * 1600) {
        // 太遠的寶石直接回收（經驗不浪費）
        if (g.kind === 'gem') this.gainXp(g.value * this.stage.xpMul);
        g.setActive(false).setVisible(false);
      }
    }
  }

  collect(g) {
    g.setActive(false).setVisible(false);
    if (g.kind === 'heart') {
      this.fx.playSheet('fx_heal', this.player.x, this.player.y - 10);
      this.heal(BALANCE.heart.heal);
      return;
    }
    sfx('gem', 35);
    this.gainXp(g.value * this.stage.xpMul);
  }

  heal(n) {
    const before = this.state.hp;
    this.state.hp = Math.min(this.maxHp(), this.state.hp + n);
    if (this.state.hp > before) {
      sfx('heal', 100);
      this.fx.number(this.player.x, this.player.y - 26, this.state.hp - before, '#7dff9a');
    }
  }

  gainXp(v) {
    const s = this.state;
    s.xp += v;
    while (s.xp >= s.xpNeed) {
      s.xp -= s.xpNeed;
      s.level++;
      s.xpNeed = this.xpNeedFor(s.level);
      this.pendingLevelUps++;
    }
    if (this.pendingLevelUps > 0 && !this.ended && !this.scene.isActive('LevelUp')) {
      // 等這一幀結束後再暫停，避免在碰撞回呼中切換場景
      this.time.delayedCall(0, () => this.openLevelUp());
    }
  }

  openLevelUp() {
    if (this.pendingLevelUps <= 0 || this.ended || this.scene.isActive('LevelUp')) return;
    sfx('levelup', 0);
    this.fx.playSheet('fx_levelup', this.player.x, this.player.y, {}) || this.fx.ring(this.player.x, this.player.y, 80, 0xfff1a8, 400);
    this.scene.pause();
    this.scene.launch('LevelUp', { game: this, choices: rollChoices(this.state) });
  }

  applyChoice(c) {
    const s = this.state;
    if (c.kind === 'weapon') s.weapons[c.id] = c.nextLevel;
    else if (c.kind === 'passive') {
      s.passives[c.id] = c.nextLevel;
      if (c.id === 'maxHp') s.hp = Math.min(this.maxHp(), s.hp + BALANCE.passives.maxHp.perLevel);
    } else s.hp = Math.min(this.maxHp(), s.hp + 30);
    this.pendingLevelUps--;
  }

  damagePlayer(amount, source) {
    const now = this.elapsedMs;
    if (this.ended || now < this.invulnUntil || this.god) return;
    this.invulnUntil = now + P.invulnMs;
    amount = Math.round(amount);
    this.state.hp -= amount;
    sfx('hurt', 120);
    this.cameras.main.shake(140, source === 'slam' ? 0.014 : 0.006);
    this.cameras.main.flash(90, 120, 0, 0, true);
    this.fx.number(this.player.x, this.player.y - 24, amount, '#ff5a5a', true);
    if (this.state.hp <= 0) {
      this.state.hp = 0;
      this.endGame(false);
    }
  }

  // ───────── 流程 ─────────
  openPause() {
    if (this.ended || this.scene.isActive('LevelUp') || this.scene.isActive('Pause')) return;
    this.scene.pause();
    this.scene.launch('Pause', { game: this });
  }

  onBossDefeated() {
    this.state.score += this.stage.boss.score;
    this.endGame(true);
  }

  endGame(victory) {
    if (this.ended) return;
    this.ended = true;
    this.physics.pause();
    this.player.setTint(victory ? 0xffffff : 0xff4a4a);
    const s = this.state;
    s.score += Math.floor(this.elapsedSec() * BALANCE.score.perSecond);
    if (!victory) {
      sfx('boom', 0);
      this.fx.burst(this.player.x, this.player.y, 0x8fb4ff, 30, 260);
      this.tweens.add({ targets: this.player, alpha: 0, angle: 90, duration: 900 });
    }
    this.time.delayedCall(victory ? 600 : 1300, () => {
      this.scene.stop('UI');
      this.scene.start('Result', {
        stageId: this.stage.id,
        victory,
        time: this.elapsedSec(),
        kills: s.kills,
        level: s.level,
        score: s.score,
        resonances: s.resonances,
      });
    });
  }

  cleanup() {
    this.weapons.reset();
    if (this.boss) this.boss.destroy();
    this.boss = null;
    for (const list of this.chunks.values()) for (const o of list) o.destroy();
    this.chunks.clear();
  }

  // ───────── 每幀更新 ─────────
  update(time, delta) {
    const dt = Math.min(delta, 50);
    this.fx.update(dt);
    if (this.ended || this.hitStopping) return;
    this.elapsedMs += dt;
    const now = this.elapsedMs;

    this.updatePlayer(dt, now);
    this.updateSpawner(dt);
    this.updateEnemies(dt, now);
    this.updateShots(this.playerShots, dt);
    this.updateShots(this.enemyShots, dt);
    this.updatePickups(dt);
    this.weapons.update(dt);
    if (this.boss) this.boss.update(now, dt);
    this.updateHazards(dt);
    this.updateWorld();
  }

  updatePlayer(dt, now) {
    const k = this.keys;
    let vx = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
    let vy = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
    const p = this.player;
    if (vx || vy) {
      const len = Math.hypot(vx, vy);
      vx /= len;
      vy /= len;
      this.facing.set(vx, vy);
      if (vx) p.setFlipX(vx < 0);
    }
    const sp = this.speed();
    p.body.setVelocity(vx * sp, vy * sp);
    // 走路晃動與受傷閃爍
    const moving = vx || vy;
    p.setScale(1, moving ? 1 + Math.sin(now / 70) * 0.05 : 1 + Math.sin(now / 400) * 0.02);
    p.setAlpha(now < this.invulnUntil ? (Math.floor(now / 60) % 2 ? 0.35 : 1) : 1);
    this.playerShadow.setPosition(p.x, p.y + 22);
    // 回血
    const regen = this.passive('regen') * BALANCE.passives.regen.perLevel + P.regenPerSec;
    if (regen > 0) {
      this.regenAcc += (regen * dt) / 1000;
      if (this.regenAcc >= 1) {
        const n = Math.floor(this.regenAcc);
        this.regenAcc -= n;
        this.state.hp = Math.min(this.maxHp(), this.state.hp + n);
      }
    }
  }

  updateEnemies(dt, now) {
    const p = this.player;
    const decay = Math.pow(0.86, dt / 16.67);
    for (const e of this.enemies.getChildren()) {
      if (!e.active) continue;
      const cfg = e.cfg;
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const d = Math.hypot(dx, dy) || 1;
      // 離太遠：移到玩家前方重新出現
      if (d > 950) {
        const pos = this.spawnPos();
        e.body.reset(pos.x, pos.y);
        continue;
      }
      let slow = e.hasStatus('ice', now) ? 1 - BALANCE.weapons.ice.slow : 1;
      let mx = dx / d;
      let my = dy / d;
      if (e.kind === 'bat') {
        const w = Math.sin(now / 1000 * cfg.weaveFreq + e.phase) * cfg.weaveAmp;
        const c = Math.cos(w);
        const s = Math.sin(w);
        const nx = mx * c - my * s;
        my = mx * s + my * c;
        mx = nx;
      } else if (e.kind === 'archer') {
        if (d < cfg.keepDist - 30) {
          mx = -mx;
          my = -my;
        } else if (d < cfg.keepDist + 30) {
          const t = mx;
          mx = -my * 0.6;
          my = t * 0.6;
        }
        if (now >= e.nextShot && d < 460) {
          e.nextShot = now + cfg.fireMs;
          const shot = this.enemyShots.get(e.x, e.y);
          if (shot) {
            shot.fire('arrow', e.x, e.y - 4, Math.atan2(dy, dx), cfg.arrowSpeed, { kind: 'arrow', damage: cfg.arrowDamage * (this.stage.damageMul || 1), life: 3000 });
            sfx('arrow', 120);
          }
        }
      }
      e.kbx *= decay;
      e.kby *= decay;
      const spd = cfg.speed * (e.speedMul || 1) * slow;
      e.body.setVelocity(mx * spd + e.kbx, my * spd + e.kby);
      if (e.kind !== 'bat') e.setFlipX(dx < 0);
      e.setDepth(10 + (e.y - p.y) * 0.001);
      // 燃燒傷害
      if (e.hasStatus('fire', now)) {
        e.burnTick += dt;
        if (e.burnTick >= 500) {
          e.burnTick = 0;
          const burn = BALANCE.weapons.fire.burnDps * 0.5 * (1 + this.state.level * 0.05);
          e.hp -= burn;
          e.flashUntil = now + 40;
          if (e.hp <= 0) {
            this.killEnemy(e, 'fire');
            continue;
          }
        }
      }
      e.updateVisual(now);
    }
  }

  updateShots(group, dt) {
    for (const s of group.getChildren()) {
      if (!s.active) continue;
      s.life -= dt;
      if (s.life <= 0) s.kill();
    }
  }

  updateWorld() {
    const cam = this.cameras.main;
    this.ground.setTilePosition(cam.scrollX, cam.scrollY);
    const ccx = Math.floor((cam.scrollX + cam.width / 2) / CHUNK);
    const ccy = Math.floor((cam.scrollY + cam.height / 2) / CHUNK);
    if (ccx === this.lastCcx && ccy === this.lastCcy) return;
    this.lastCcx = ccx;
    this.lastCcy = ccy;
    const keep = new Set();
    for (let cx = ccx - 2; cx <= ccx + 2; cx++) {
      for (let cy = ccy - 2; cy <= ccy + 2; cy++) {
        const key = `${cx},${cy}`;
        keep.add(key);
        if (!this.chunks.has(key)) this.chunks.set(key, this.buildChunk(cx, cy));
      }
    }
    for (const [key, list] of this.chunks) {
      if (!keep.has(key)) {
        for (const o of list) o.destroy();
        this.chunks.delete(key);
      }
    }
  }

  buildChunk(cx, cy) {
    const rnd = mulberry32(hash2(cx, cy));
    const list = [];
    const n = Math.floor(rnd() * 5);
    for (let i = 0; i < n; i++) {
      const x = cx * CHUNK + rnd() * CHUNK;
      const y = cy * CHUNK + rnd() * CHUNK;
      if (Math.hypot(x, y) < 120) continue; // 出生點保持空曠
      const r = rnd();
      let key = r < 0.25 ? 'tomb' : r < 0.45 ? 'tomb2' : r < 0.7 ? 'cross' : r < 0.88 ? 'deadtree' : 'wisp';
      if (!this.textures.exists(key)) key = 'tomb';
      const img = this.add.image(x, y, key).setDepth(key === 'deadtree' ? 3 : 2).setOrigin(0.5, 1);
      if (key === 'wisp') {
        img.setBlendMode(Phaser.BlendModes.ADD).setDepth(4);
        this.tweens.add({ targets: img, y: y - 10, alpha: 0.5, duration: 1200 + rnd() * 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      } else if (rnd() < 0.5) img.setFlipX(true);
      list.push(img);
    }
    return list;
  }

  setupDebug() {
    const kb = this.input.keyboard;
    kb.on('keydown-B', () => {
      if (!this.bossSpawned) {
        this.elapsedMs = this.stage.surviveSec * 1000;
      }
    });
    kb.on('keydown-L', () => this.gainXp(this.state.xpNeed - this.state.xp));
    kb.on('keydown-T', () => (this.elapsedMs += 30000));
    kb.on('keydown-G', () => {
      this.god = !this.god;
      this.showBanner(this.god ? 'DEBUG：無敵' : 'DEBUG：關閉無敵', '#ffff00', 900);
    });
    kb.on('keydown-K', () => this.boss && this.boss.takeDamage(1000));
  }
}
