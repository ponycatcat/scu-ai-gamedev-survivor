import Phaser from 'phaser';
import { FONT } from '../systems/util.js';
import { describeChoice, rollChoices } from '../systems/upgrades.js';
import { sfx } from '../systems/sfx.js';

// 升級三選一
export class LevelUpScene extends Phaser.Scene {
  constructor() {
    super('LevelUp');
  }

  init(data) {
    this.g = data.game;
    this.choices = data.choices;
    this.locked = false;
  }

  create() {
    const { width: W, height: H } = this.scale;
    this.add.rectangle(0, 0, W, H, 0x05060c, 0.72).setOrigin(0);
    const title = this.add
      .text(W / 2, 96, `升級！ Lv ${this.g.state.level - this.g.pendingLevelUps + 1}`, { fontFamily: FONT, fontSize: '36px', color: '#fff1a8', stroke: '#000', strokeThickness: 6 })
      .setOrigin(0.5);
    this.tweens.add({ targets: title, scale: { from: 0.6, to: 1 }, duration: 300, ease: 'Back.easeOut' });
    this.add.text(W / 2, 140, '選擇一項強化（按 1 / 2 / 3 或點擊）', { fontFamily: FONT, fontSize: '16px', color: '#b8c4dc' }).setOrigin(0.5);

    const cw = 240;
    const ch = 250;
    const gap = 28;
    const total = this.choices.length * cw + (this.choices.length - 1) * gap;
    this.choices.forEach((c, i) => {
      const d = describeChoice(c);
      const x = (W - total) / 2 + i * (cw + gap) + cw / 2;
      const y = 315;
      const col = Phaser.Display.Color.HexStringToColor(d.color).color;
      const card = this.add.rectangle(x, y, cw, ch, 0x101629, 0.96).setStrokeStyle(2, col, 0.8).setInteractive({ useHandCursor: true });
      this.add.text(x - cw / 2 + 12, y - ch / 2 + 10, String(i + 1), { fontFamily: FONT, fontSize: '18px', color: '#5a6a90' });
      const icon = this.add.image(x, y - 62, d.icon);
      icon.setScale(Math.min(56 / icon.width, 56 / icon.height, 4));
      this.add.text(x, y + 2, d.title, { fontFamily: FONT, fontSize: '22px', color: d.color, stroke: '#000', strokeThickness: 4 }).setOrigin(0.5);
      this.add.text(x, y + 32, d.level, { fontFamily: FONT, fontSize: '14px', color: '#fff1a8' }).setOrigin(0.5);
      this.add
        .text(x, y + 72, d.desc, { fontFamily: FONT, fontSize: '15px', color: '#dfe6f5', align: 'center', wordWrap: { width: cw - 30, useAdvancedWrap: true } })
        .setOrigin(0.5);
      card.on('pointerover', () => card.setFillStyle(0x1a2340, 1));
      card.on('pointerout', () => card.setFillStyle(0x101629, 0.96));
      card.on('pointerdown', () => this.pick(i));
      card.setScale(0.85).setAlpha(0);
      this.tweens.add({ targets: card, scale: 1, alpha: 1, delay: i * 70, duration: 220, ease: 'Back.easeOut' });
    });

    this.input.keyboard.on('keydown-ONE', () => this.pick(0));
    this.input.keyboard.on('keydown-TWO', () => this.pick(1));
    this.input.keyboard.on('keydown-THREE', () => this.pick(2));
  }

  pick(i) {
    if (this.locked || i >= this.choices.length) return;
    this.locked = true;
    sfx('click', 0);
    this.g.applyChoice(this.choices[i]);
    if (this.g.pendingLevelUps > 0) {
      this.scene.restart({ game: this.g, choices: rollChoices(this.g.state) });
    } else {
      this.scene.stop();
      this.scene.resume('Game');
    }
  }
}
