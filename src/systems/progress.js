// 關卡解鎖與最佳成績（存在瀏覽器 localStorage；無法存取時仍可正常遊玩）
import { safeStorageGet, safeStorageSet, isDebug } from './util.js';
import { STAGES } from '../config/stages.js';

const KEY = 'graveglow.progress';
const ORDER = { S: 4, A: 3, B: 2, C: 1 };

export function loadProgress() {
  const p = safeStorageGet(KEY, null);
  const prog = p && typeof p.unlocked === 'number' && p.best ? p : { unlocked: 1, best: {} };
  if (isDebug()) prog.unlocked = STAGES.length;
  return prog;
}

export function recordResult(stageId, victory, score, rank) {
  const p = safeStorageGet(KEY, null) || { unlocked: 1, best: {} };
  if (!p.best) p.best = {};
  const prev = p.best[stageId];
  const isBest = !prev || score > prev.score;
  if (victory) {
    p.best[stageId] = {
      score: Math.max(score, prev?.score || 0),
      rank: !prev || ORDER[rank] > ORDER[prev.rank] ? rank : prev.rank,
      cleared: true,
    };
    p.unlocked = Math.max(p.unlocked || 1, Math.min(STAGES.length, stageId + 1));
  } else if (!prev) {
    p.best[stageId] = { score, rank: null, cleared: false };
  } else if (score > prev.score) {
    p.best[stageId] = { ...prev, score };
  }
  safeStorageSet(KEY, p);
  return { isBest, prevScore: prev?.score || 0 };
}
