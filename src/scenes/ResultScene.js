import Phaser from 'phaser';
import { FONT, formatTime } from '../systems/util.js';
import { sfx } from '../systems/sfx.js';
import { getStage, STAGES } from '../config/stages.js';
import { recordResult } from '../systems/progress.js';

export function rankFor(score, ranks) {
  if (score >= ranks.S) return 'S';
  if (score >= ranks.A) return 'A';
  if (score >= ranks.B) return 'B';
  return 'C';
}

export class ResultScene extends Phaser.Scene {
  constructor() {
    super('Result');
  }

  init(data) {
    this.r = data;
  }

  create() {
    const { width: W, height: H } = this.scale;
    const r = this.r;
    const st = getStage(r.stageId);
    const rank = r.victory ? rankFor(r.score, st.ranks) : '—';
    const rec = recordResult(st.id, r.victory, r.score, rank);
    const allClear = r.victory && st.id === STAGES.length;
    const hasNext = r.victory && st.id < STAGES.length;

    this.add.tileSprite(0, 0, W, H, 'ground').setOrigin(0).setAlpha(0.5);
    this.add.image(0, 0, 'vignette').setOrigin(0);

    this.add.text(W / 2, 46, `第 ${st.id} 關　${st.name}`, { fontFamily: FONT, fontSize: '18px', color: '#8fa0bf' }).setOrigin(0.5);
    const title = allClear ? '黎明到來' : r.victory ? '過關！' : '光芒熄滅…';
    this.add
      .text(W / 2, 96, title, { fontFamily: FONT, fontSize: '52px', color: r.victory ? '#fff1a8' : '#ff8a8a', stroke: '#000', strokeThickness: 8 })
      .setOrigin(0.5);
    const sub = allClear
      ? '你擊倒了守墓石像，墓園重歸寧靜。'
      : r.victory
        ? `你擊敗了 ${st.boss.name}。`
        : '亡者吞沒了最後的光。';
    this.add.text(W / 2, 148, sub, { fontFamily: FONT, fontSize: '18px', color: '#b8c4dc' }).setOrigin(0.5);

    const lines = [
      ['存活時間', formatTime(r.time)],
      ['擊殺數', String(r.kills)],
      ['等級', `Lv ${r.level}`],
      ['元素共鳴', `${r.resonances} 次`],
      ['分數', String(r.score)],
    ];
    lines.forEach(([k, v], i) => {
      const y = 196 + i * 34;
      this.add.text(W / 2 - 150, y, k, { fontFamily: FONT, fontSize: '20px', color: '#8fa0bf' });
      this.add.text(W / 2 + 60, y, v, { fontFamily: FONT, fontSize: '20px', color: '#ffffff' });
    });

    if (r.victory) {
      const rankColor = { S: '#ffd84a', A: '#7cf7ff', B: '#9dffc4', C: '#c0c8d8' }[rank];
      const rankTxt = this.add
        .text(W / 2 + 230, 266, rank, { fontFamily: FONT, fontSize: '96px', color: rankColor, stroke: '#000', strokeThickness: 8 })
        .setOrigin(0.5)
        .setScale(3)
        .setAlpha(0);
      this.tweens.add({ targets: rankTxt, scale: 1, alpha: 1, delay: 400, duration: 400, ease: 'Back.easeOut', onStart: () => sfx('slam', 0) });
      this.add.text(W / 2 + 230, 336, '評價', { fontFamily: FONT, fontSize: '14px', color: '#8fa0bf' }).setOrigin(0.5);
    }
    if (rec.isBest && r.score > 0) this.add.text(W / 2, 378, '★ 本關新紀錄！', { fontFamily: FONT, fontSize: '18px', color: '#ffd84a' }).setOrigin(0.5);
    else this.add.text(W / 2, 378, `本關最高分 ${rec.prevScore}`, { fontFamily: FONT, fontSize: '16px', color: '#8fa0bf' }).setOrigin(0.5);
    if (hasNext) this.add.text(W / 2, 404, `已解鎖第 ${st.id + 1} 關：${STAGES[st.id].name}`, { fontFamily: FONT, fontSize: '16px', color: '#9dffc4' }).setOrigin(0.5);

    const opts = hasNext ? '▶ N：下一關　　Enter：再玩一次　　S：關卡選擇' : '▶ Enter：再玩一次　　S：關卡選擇';
    const again = this.add.text(W / 2, 452, opts, { fontFamily: FONT, fontSize: '20px', color: '#fff1a8', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5);
    this.tweens.add({ targets: again, alpha: 0.4, duration: 700, yoyo: true, repeat: -1 });

    this.time.delayedCall(500, () => {
      const kb = this.input.keyboard;
      kb.once('keydown-ENTER', () => this.scene.start('Game', { stageId: st.id }));
      kb.once('keydown-S', () => this.scene.start('StageSelect', { select: hasNext ? st.id + 1 : st.id }));
      kb.once('keydown-ESC', () => this.scene.start('StageSelect', { select: st.id }));
      if (hasNext) kb.once('keydown-N', () => this.scene.start('Game', { stageId: st.id + 1 }));
    });
  }
}
