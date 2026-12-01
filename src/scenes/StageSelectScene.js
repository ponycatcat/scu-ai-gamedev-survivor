import Phaser from 'phaser';
import { FONT, formatTime } from '../systems/util.js';
import { STAGES } from '../config/stages.js';
import { loadProgress } from '../systems/progress.js';
import { sfx, unlockAudio } from '../systems/sfx.js';

const RANK_COLOR = { S: '#ffd84a', A: '#7cf7ff', B: '#9dffc4', C: '#c0c8d8' };

// 關卡選擇：8 個節點連成一條墓園小路，方向鍵或滑鼠選擇
export class StageSelectScene extends Phaser.Scene {
  constructor() {
    super('StageSelect');
  }

  init(data) {
    this.progress = loadProgress();
    const want = data && data.select ? data.select : this.progress.unlocked;
    this.sel = Math.min(want, this.progress.unlocked);
  }

  create() {
    const { width: W, height: H } = this.scale;
    this.add.tileSprite(0, 0, W, H, 'ground').setOrigin(0).setAlpha(0.55);
    this.add.image(0, 0, 'vignette').setOrigin(0);
    this.add.text(W / 2, 34, '選擇關卡', { fontFamily: FONT, fontSize: '30px', color: '#e8f4ff', stroke: '#0b1830', strokeThickness: 6 }).setOrigin(0.5);

    // 節點位置：兩排之字形
    this.nodes = STAGES.map((st, i) => {
      const row = Math.floor(i / 4);
      const col = row === 0 ? i % 4 : 3 - (i % 4);
      return { st, x: 150 + col * 220, y: 120 + row * 150 };
    });
    const path = this.add.graphics();
    path.lineStyle(6, 0x3a4a70, 0.8);
    for (let i = 0; i < this.nodes.length - 1; i++) {
      const a = this.nodes[i];
      const b = this.nodes[i + 1];
      if (i + 1 < this.progress.unlocked) path.lineStyle(6, 0x7cf7ff, 0.6);
      else path.lineStyle(6, 0x3a4a70, 0.8);
      path.lineBetween(a.x, a.y, b.x, b.y);
    }

    this.cards = this.nodes.map((n, i) => {
      const id = n.st.id;
      const locked = id > this.progress.unlocked;
      const best = this.progress.best[id];
      const c = this.add.container(n.x, n.y);
      const bg = this.add.rectangle(0, 0, 170, 96, locked ? 0x0b0d14 : 0x101629, 0.95).setStrokeStyle(2, locked ? 0x2a3040 : 0x3a4a70);
      const num = this.add.text(-76, -42, `${id}`, { fontFamily: FONT, fontSize: '22px', color: locked ? '#3a4050' : '#7cf7ff' });
      const name = this.add.text(0, -16, locked ? '？？？' : n.st.name, { fontFamily: FONT, fontSize: '18px', color: locked ? '#4a5060' : '#ffffff' }).setOrigin(0.5);
      const boss = this.add.text(0, 10, locked ? '未解鎖' : `Boss：${n.st.boss.name}`, { fontFamily: FONT, fontSize: '12px', color: locked ? '#3a4050' : '#ffb0a0' }).setOrigin(0.5);
      const rankStr = best && best.cleared ? `★ ${best.rank}` : best ? '未通過' : '';
      const rank = this.add.text(0, 32, rankStr, { fontFamily: FONT, fontSize: '14px', color: best && best.rank ? RANK_COLOR[best.rank] : '#8fa0bf' }).setOrigin(0.5);
      c.add([bg, num, name, boss, rank]);
      if (!locked) {
        bg.setInteractive({ useHandCursor: true });
        bg.on('pointerover', () => this.select(i + 1));
        bg.on('pointerdown', () => (this.sel === i + 1 ? this.start() : this.select(i + 1)));
      }
      return { c, bg, locked };
    });

    // 下方資訊面板
    this.add.rectangle(W / 2, H - 92, W - 80, 120, 0x0b1020, 0.85).setStrokeStyle(1, 0x3a4a70);
    this.info = this.add.text(70, H - 140, '', { fontFamily: FONT, fontSize: '16px', color: '#dfe6f5', lineSpacing: 8 });
    this.hint = this.add
      .text(W - 70, H - 48, '←→ 選擇　Enter 出發　ESC 返回', { fontFamily: FONT, fontSize: '14px', color: '#8fa0bf' })
      .setOrigin(1, 0.5);

    const kb = this.input.keyboard;
    kb.on('keydown-RIGHT', () => this.select(this.sel + 1));
    kb.on('keydown-D', () => this.select(this.sel + 1));
    kb.on('keydown-LEFT', () => this.select(this.sel - 1));
    kb.on('keydown-A', () => this.select(this.sel - 1));
    kb.on('keydown-ENTER', () => this.start());
    kb.on('keydown-SPACE', () => this.start());
    kb.on('keydown-ESC', () => this.scene.start('Title'));
    this.select(this.sel, true);
  }

  select(n, silent = false) {
    n = Phaser.Math.Clamp(n, 1, this.progress.unlocked);
    if (n !== this.sel && !silent) sfx('click', 0);
    this.sel = n;
    this.cards.forEach((card, i) => {
      const on = i + 1 === n;
      card.bg.setStrokeStyle(on ? 3 : 2, on ? 0xfff1a8 : card.locked ? 0x2a3040 : 0x3a4a70);
      this.tweens.killTweensOf(card.c);
      card.c.setScale(on ? 1.08 : 1);
    });
    const st = STAGES[n - 1];
    const best = this.progress.best[st.id];
    const enemies = Object.keys(st.enemies)
      .map((k) => ({ ghoul: '屍鬼', bat: '吸血蝙蝠', archer: '骷髏弓手' })[k])
      .join('、');
    const rules = [];
    if (st.hazards.poison) rules.push('地面會出現毒池');
    if (st.hazards.darkness) rules.push('視野變暗');
    if (st.hazards.bloodMoon) rules.push('血月：敵人更強');
    if (st.eliteChance > 0) rules.push('出現菁英敵人');
    this.info.setText(
      [
        `第 ${st.id} 關　${st.name}　—　${st.subtitle}`,
        `撐過 ${formatTime(st.surviveSec)} 後 Boss「${st.boss.name}」登場　｜　敵人：${enemies}${rules.length ? '　｜　' + rules.join('、') : ''}`,
        best ? `最佳成績：${best.score} 分${best.rank ? `（${best.rank}）` : ''}` : '尚未挑戰',
      ].join('\n'),
    );
  }

  start() {
    unlockAudio();
    sfx('click', 0);
    this.scene.start('Game', { stageId: this.sel });
  }
}
