// 8 個關卡的設定：由 config/stages.json 提供（GDD 第 13 章）。
import data from '../../config/stages.json';

export const STAGES = data.stages;

export function getStage(id) {
  return STAGES.find((s) => s.id === id) || STAGES[0];
}
