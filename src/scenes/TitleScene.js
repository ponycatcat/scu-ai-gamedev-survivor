import Phaser from 'phaser';
import { FONT } from '../systems/util.js';
import { loadProgress } from '../systems/progress.js';
import { STAGES } from '../config/stages.js';
import { unlockAudio, sfx } from '../systems/sfx.js';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    const { width: W, height: H } = this.scale;
    this.bg = this.add.tileSprite(0, 0, W, H, 'ground').setOrigin(0);
    // 背景的墓碑與鬼火
    const deco = [
      ['tomb', 140, 380], ['cross', 210, 420], ['deadtree', 90, 300], ['tomb', 820, 400],
      ['cross', 760, 360], ['deadtree', 880, 280], ['tomb', 300, 470], ['tomb', 660, 470],
    ];
    for (const [k, x, y] of deco) this.add.image(x, y, k).setOrigin(0.5, 1).setScale(1.6);
    this.add.particles(0, 0, 'wisp', {
      x: { min: 0, max: W },
      y: { min: H * 0.4, max: H },
      lifespan: 4000,
      speedY: { min: -18, max: -6 },
      alpha: { start: 0.8, end: 0 },
      scale: { min: 0.6, max: 1.2 },
      frequency: 260,
      blendMode: 'ADD',
    });
    this.add.image(0, 0, 'vignette').setOrigin(0);

    this.add.image(W / 2, 120, 'player').setScale(3);

    this.add
      .text(W / 2, 222, '墓 光', { fontFamily: FONT, fontSize: '72px', color: '#e8f4ff', fontStyle: 'bold', stroke: '#0b1830', strokeThickness: 8 })
      .setOrigin(0.5)
      .setShadow(0, 0, '#7cf7ff', 18, true, true);
    this.add.text(W / 2, 278, 'G R A V E G L O W', { fontFamily: FONT, fontSize: '16px', color: '#7cf7ff' }).setOrigin(0.5);
    this.add.text(W / 2, 312, '月夜的墓園裡，你是唯一的光。穿越 8 個關卡，擊倒甦醒的守墓石像。', { fontFamily: FONT, fontSize: '16px', color: '#b8c4dc' }).setOrigin(0.5);

    const start = this.add
      .text(W / 2, 382, '▶ 按 Enter 或點擊開始', { fontFamily: FONT, fontSize: '24px', color: '#fff1a8', stroke: '#000', strokeThickness: 4 })
      .setOrigin(0.5);
    this.tweens.add({ targets: start, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });

    const controls = 'WASD / 方向鍵：移動　　法術自動施放　　1 2 3：選擇升級　　ESC：暫停　　M：靜音';
    this.add.text(W / 2, 440, controls, { fontFamily: FONT, fontSize: '14px', color: '#8fa0bf' }).setOrigin(0.5);
    this.add
      .text(W / 2, 466, '元素共鳴：火＋冰＝蒸氣爆炸　冰＋雷＝碎裂　火＋雷＝過載', { fontFamily: FONT, fontSize: '14px', color: '#c9a8ff' })
      .setOrigin(0.5);

    const prog = loadProgress();
    const cleared = Object.values(prog.best).filter((b) => b.cleared).length;
    if (cleared > 0) this.add.text(W / 2, 506, `已通過 ${cleared} / ${STAGES.length} 關`, { fontFamily: FONT, fontSize: '14px', color: '#fff1a8' }).setOrigin(0.5);

    const go = () => {
      unlockAudio();
      sfx('click', 0);
      this.scene.start('StageSelect');
    };
    this.input.keyboard.once('keydown-ENTER', go);
    this.input.keyboard.once('keydown-SPACE', go);
    this.input.once('pointerdown', go);
  }

  update(t) {
    this.bg.tilePositionY = t * 0.01;
  }
}
