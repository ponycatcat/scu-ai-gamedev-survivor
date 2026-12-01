import Phaser from 'phaser';
import { createPlaceholderTextures } from '../systems/textures.js';
import { ASSETS } from '../config/assetList.js';
import { FONT } from '../systems/util.js';

// 載入正式素材（若有），其餘用程式產生的暫用圖形補上
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const { width, height } = this.scale;
    const label = this.add.text(width / 2, height / 2, '載入中…', { fontFamily: FONT, fontSize: '18px', color: '#9fb4d8' }).setOrigin(0.5);
    this.load.on('progress', (v) => label.setText(`載入中… ${Math.round(v * 100)}%`));
    this.load.on('loaderror', (file) => console.warn('素材載入失敗，改用暫用圖形：', file.key));
    for (const a of ASSETS.images) this.load.image(a.key, a.path);
    for (const s of ASSETS.sheets) this.load.spritesheet(s.key, s.path, { frameWidth: s.frameWidth, frameHeight: s.frameHeight });
  }

  create() {
    // 等像素字型載入完成，避免文字先用系統字型畫出來
    const fontReady = document.fonts ? document.fonts.load('16px "Cubic11"', '墓光') : Promise.resolve();
    Promise.race([fontReady, new Promise((r) => setTimeout(r, 2500))])
      .catch(() => {})
      .then(() => this.finish());
  }

  finish() {
    createPlaceholderTextures(this);
    this.createVignette();
    for (const s of ASSETS.sheets) {
      if (!this.textures.exists(s.key) || !s.anim) continue;
      this.anims.create({
        key: s.anim,
        frames: this.anims.generateFrameNumbers(s.key, { start: 0, end: s.frames - 1 }),
        frameRate: s.fps,
        repeat: s.loop ? -1 : 0,
        hideOnComplete: !s.loop,
      });
    }
    this.scene.start('Title');
  }

  createVignette() {
    const { width, height } = this.scale;
    if (!this.textures.exists('darkness')) {
      const dk = this.textures.createCanvas('darkness', width, height);
      const c = dk.getContext();
      const gd = c.createRadialGradient(width / 2, height / 2, 90, width / 2, height / 2, 330);
      gd.addColorStop(0, 'rgba(0,0,0,0)');
      gd.addColorStop(1, 'rgba(0,0,0,1)');
      c.fillStyle = gd;
      c.fillRect(0, 0, width, height);
      dk.refresh();
    }
    if (this.textures.exists('vignette')) return;
    const tex = this.textures.createCanvas('vignette', width, height);
    const ctx = tex.getContext();
    const g = ctx.createRadialGradient(width / 2, height / 2, height * 0.28, width / 2, height / 2, width * 0.62);
    g.addColorStop(0, 'rgba(4,6,14,0)');
    g.addColorStop(1, 'rgba(4,6,14,0.78)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    tex.refresh();
  }
}
