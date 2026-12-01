import Phaser from 'phaser';
import { FONT } from '../systems/util.js';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super('Pause');
  }

  create() {
    const { width: W, height: H } = this.scale;
    this.add.rectangle(0, 0, W, H, 0x05060c, 0.7).setOrigin(0);
    this.add.text(W / 2, H / 2 - 50, '暫停', { fontFamily: FONT, fontSize: '44px', color: '#e8f4ff', stroke: '#000', strokeThickness: 6 }).setOrigin(0.5);
    this.add
      .text(W / 2, H / 2 + 20, 'ESC / P / Enter：繼續\nQ：回到關卡選擇', { fontFamily: FONT, fontSize: '18px', color: '#b8c4dc', align: 'center', lineSpacing: 8 })
      .setOrigin(0.5);
    const resume = () => {
      this.scene.stop();
      this.scene.resume('Game');
    };
    this.input.keyboard.once('keydown-ESC', resume);
    this.input.keyboard.once('keydown-P', resume);
    this.input.keyboard.once('keydown-ENTER', resume);
    this.input.keyboard.once('keydown-Q', () => {
      this.scene.stop('UI');
      this.scene.stop('Game');
      this.scene.stop();
      this.scene.start('StageSelect');
    });
  }
}
