import Phaser from 'phaser';
import { FONT, formatTime, isDebug } from '../systems/util.js';
import { WEAPON_INFO, PASSIVE_INFO } from '../systems/upgrades.js';

// 遊戲中的 HUD：生命、經驗、時間、擊殺、元素、Boss 血條
export class UIScene extends Phaser.Scene {
  constructor() {
    super('UI');
  }

  init(data) {
    this.g = data.game;
  }

  create() {
    const { width: W, height: H } = this.scale;
    this.bars = this.add.graphics();
    this.txtLevel = this.add.text(W - 12, 12, '', { fontFamily: FONT, fontSize: '14px', color: '#cfe8ff', stroke: '#000', strokeThickness: 3 }).setOrigin(1, 0);
    this.txtHp = this.add.text(20, 22, '', { fontFamily: FONT, fontSize: '13px', color: '#ffffff', stroke: '#000', strokeThickness: 3 });
    this.txtTime = this.add.text(W / 2, 14, '', { fontFamily: FONT, fontSize: '26px', color: '#ffffff', stroke: '#000', strokeThickness: 5 }).setOrigin(0.5, 0);
    this.txtKills = this.add.text(W / 2, 46, '', { fontFamily: FONT, fontSize: '13px', color: '#b8c4dc', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5, 0);
    this.txtRes = this.add.text(20, 52, '', { fontFamily: FONT, fontSize: '13px', color: '#c9a8ff', stroke: '#000', strokeThickness: 3 });
    this.txtStage = this.add.text(20, 72, `第 ${this.g.stage.id} 關　${this.g.stage.name}`, { fontFamily: FONT, fontSize: '13px', color: '#8fa0bf', stroke: '#000', strokeThickness: 3 });
    this.txtBoss = this.add.text(W / 2, H - 52, this.g.stage.boss.name, { fontFamily: FONT, fontSize: '16px', color: '#ffb0a0', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5).setVisible(false);
    this.banner = this.add.text(W / 2, H * 0.3, '', { fontFamily: FONT, fontSize: '30px', color: '#ffffff', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5).setAlpha(0);
    this.debugTxt = isDebug() ? this.add.text(10, H - 22, '', { fontFamily: 'monospace', fontSize: '12px', color: '#ffff66' }) : null;

    // 右側元素圖示
    this.slots = [];
    for (let i = 0; i < 9; i++) {
      const x = W - 24 - (i % 5) * 34;
      const y = 50 + Math.floor(i / 5) * 36;
      const frame = this.add.rectangle(x, y, 30, 30, 0x0b1020, 0.7).setStrokeStyle(1, 0x3a4a70).setVisible(false);
      const icon = this.add.image(x, y - 2, 'spark').setVisible(false);
      const lv = this.add.text(x + 13, y + 14, '', { fontFamily: FONT, fontSize: '10px', color: '#ffffff', stroke: '#000', strokeThickness: 2 }).setOrigin(1, 1);
      this.slots.push({ frame, icon, lv });
    }

    const onBanner = ({ text, color, ms }) => {
      this.banner.setText(text).setColor(color).setAlpha(1).setScale(0.7);
      this.tweens.killTweensOf(this.banner);
      this.tweens.add({ targets: this.banner, scale: 1, duration: 250, ease: 'Back.easeOut' });
      this.tweens.add({ targets: this.banner, alpha: 0, delay: ms, duration: 500 });
    };
    this.g.events.on('banner', onBanner);
    // 遊戲場景關閉時，HUD 一起關閉，避免讀到已銷毀的物件
    const stopSelf = () => this.scene.stop();
    this.g.events.once('shutdown', stopSelf);
    this.events.once('shutdown', () => {
      this.g.events.off('banner', onBanner);
      this.g.events.off('shutdown', stopSelf);
    });
  }

  update() {
    const g = this.g;
    if (!g || !g.state || !g.enemies || !g.enemies.children) return;
    const s = g.state;
    const { width: W, height: H } = this.scale;
    const b = this.bars;
    b.clear();
    // 經驗條（最上方）
    b.fillStyle(0x0b1020, 0.85).fillRect(0, 0, W, 8);
    b.fillStyle(0x4fb4ff).fillRect(0, 0, (W * s.xp) / s.xpNeed, 8);
    // 生命
    const maxHp = g.maxHp();
    b.fillStyle(0x0b1020, 0.85).fillRect(16, 20, 200, 20);
    b.fillStyle(s.hp / maxHp < 0.3 ? 0xff3a3a : 0xe0465a).fillRect(18, 22, (196 * s.hp) / maxHp, 16);
    b.lineStyle(1, 0x5a6a90).strokeRect(16, 20, 200, 20);
    this.txtHp.setText(`生命 ${Math.ceil(s.hp)} / ${maxHp}`);
    this.txtLevel.setText(`Lv ${s.level}`);
    const remain = g.stage.surviveSec - g.elapsedSec();
    if (!g.bossSpawned && remain > 0) this.txtTime.setText(formatTime(remain)).setColor(remain <= 10 ? '#ff8a7a' : '#ffffff');
    else this.txtTime.setText(g.boss && !g.boss.dead ? 'BOSS' : formatTime(g.elapsedSec())).setColor('#ffb0a0');
    this.txtKills.setText(`擊殺 ${s.kills}　分數 ${s.score}`);
    this.txtRes.setText(s.resonances > 0 ? `元素共鳴 ×${s.resonances}` : '');

    // 元素與被動圖示
    const owned = [
      ...Object.entries(s.weapons).map(([id, lv]) => ({ icon: WEAPON_INFO[id].icon, lv })),
      ...Object.entries(s.passives).map(([id, lv]) => ({ icon: PASSIVE_INFO[id].icon, lv })),
    ];
    this.slots.forEach((slot, i) => {
      const o = owned[i];
      slot.frame.setVisible(!!o);
      slot.icon.setVisible(!!o);
      slot.lv.setVisible(!!o);
      if (o) {
        slot.icon.setTexture(o.icon);
        const tex = slot.icon.frame;
        slot.icon.setScale(Math.min(22 / tex.width, 22 / tex.height, 2));
        slot.lv.setText(o.lv >= 5 ? 'MAX' : String(o.lv));
      }
    });

    // Boss 血條
    const boss = g.boss;
    const showBoss = boss && !boss.dead;
    this.txtBoss.setVisible(!!showBoss);
    if (showBoss) {
      const bw = 520;
      const x = (W - bw) / 2;
      const y = H - 38;
      b.fillStyle(0x0b1020, 0.9).fillRect(x - 2, y - 2, bw + 4, 18);
      b.fillStyle(boss.phase === 2 ? 0xff5a3a : 0xc9a06a).fillRect(x, y, (bw * boss.hp) / boss.maxHp, 14);
      b.lineStyle(1, 0xffd0a0).strokeRect(x - 2, y - 2, bw + 4, 18);
      b.lineStyle(2, 0x000000, 0.6).lineBetween(x + bw / 2, y, x + bw / 2, y + 14);
    }
    if (this.debugTxt) {
      this.debugTxt.setText(`FPS ${Math.round(this.game.loop.actualFps)}  敵人 ${g.activeEnemies().length}  [B]Boss [L]升級 [T]+30s [G]無敵 [K]Boss-1000`);
    }
  }
}
