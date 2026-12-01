// 正式數值：由 config/game-balance.json 提供（STEP 11）。
// 單位：速度 px/s、時間 ms（spawn 內的時間點為秒）、傷害 = 扣除生命值、機率 0~1。說明見 GAME_BALANCE.md。
import data from '../../config/game-balance.json';

export const BALANCE = data;
