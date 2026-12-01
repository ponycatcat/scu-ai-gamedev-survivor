import { BALANCE } from '../config/balance.js';

// 升級選項的名稱與說明（三選一）
export const WEAPON_INFO = {
  fire: {
    name: '火球',
    icon: 'fireball',
    color: '#ff8a3d',
    tag: '火',
    desc: ['自動射向最近的敵人，造成燃燒', '火球傷害提升', '同時發射 2 顆火球', '火球命中時爆炸，波及周圍', '傷害大幅提升，發射 3 顆'],
  },
  ice: {
    name: '冰錐',
    icon: 'ice',
    color: '#8fe3ff',
    tag: '冰',
    desc: ['朝移動方向扇形射出，穿透並緩速', '冰錐傷害提升', '冰錐數量增加到 5', '穿透數提升', '傷害提升，6 支冰錐、冷卻縮短'],
  },
  lightning: {
    name: '連鎖閃電',
    icon: 'bolt',
    color: '#ffe95c',
    tag: '雷',
    desc: ['落雷擊中敵人並彈跳，造成感電', '彈跳次數 +1', '閃電傷害提升', '一次落下 2 道閃電', '傷害提升，彈跳 5 次'],
  },
  holy: {
    name: '聖光環',
    icon: 'orb',
    color: '#fff1a8',
    tag: '聖',
    desc: ['光球環繞身邊，擊殺有機率掉落回血心', '光球數量 +1', '光球傷害提升', '光球 +1，環繞半徑變大', '傷害提升，共 5 顆光球'],
  },
};

export const PASSIVE_INFO = {
  speed: { name: '疾風長靴', icon: 'player', color: '#c9f2ff', desc: '移動速度 +10%' },
  maxHp: { name: '守墓者之心', icon: 'heart', color: '#ff8aa0', desc: '最大生命 +20，並回復 20' },
  magnet: { name: '靈魂磁石', icon: 'gem_m', color: '#9dffc4', desc: '拾取範圍 +30%' },
  cooldown: { name: '咒文加速', icon: 'gem_l', color: '#ffb0c8', desc: '所有法術冷卻 -8%' },
  regen: { name: '月光祝福', icon: 'wisp', color: '#b9fff0', desc: '每秒回復 0.6 生命' },
};

export function rollChoices(state, rnd = Math.random) {
  const pool = [];
  for (const id of Object.keys(WEAPON_INFO)) {
    const lv = state.weapons[id] || 0;
    if (lv < 5) pool.push({ kind: 'weapon', id, nextLevel: lv + 1 });
  }
  for (const id of Object.keys(PASSIVE_INFO)) {
    const lv = state.passives[id] || 0;
    if (lv < BALANCE.passives[id].max) pool.push({ kind: 'passive', id, nextLevel: lv + 1 });
  }
  // 新元素出現機率稍高，讓玩家更容易湊出共鳴
  const weighted = pool.map((c) => ({ c, w: c.kind === 'weapon' && c.nextLevel === 1 ? 1.6 : 1 }));
  const picks = [];
  while (picks.length < 3 && weighted.length) {
    const total = weighted.reduce((s, x) => s + x.w, 0);
    let r = rnd() * total;
    let i = 0;
    for (; i < weighted.length - 1; i++) {
      r -= weighted[i].w;
      if (r <= 0) break;
    }
    picks.push(weighted[i].c);
    weighted.splice(i, 1);
  }
  if (picks.length === 0) picks.push({ kind: 'bonus', id: 'heal', nextLevel: 0 });
  return picks;
}

export function describeChoice(c) {
  if (c.kind === 'weapon') {
    const info = WEAPON_INFO[c.id];
    return {
      title: info.name,
      level: c.nextLevel === 1 ? '新元素' : `Lv ${c.nextLevel - 1} → ${c.nextLevel}`,
      desc: info.desc[c.nextLevel - 1],
      icon: info.icon,
      color: info.color,
    };
  }
  if (c.kind === 'passive') {
    const info = PASSIVE_INFO[c.id];
    return {
      title: info.name,
      level: c.nextLevel === 1 ? '新被動' : `Lv ${c.nextLevel - 1} → ${c.nextLevel}`,
      desc: info.desc,
      icon: info.icon,
      color: info.color,
    };
  }
  return { title: '月光泉水', level: '回復', desc: '回復 30 生命', icon: 'heart', color: '#ff8aa0' };
}
