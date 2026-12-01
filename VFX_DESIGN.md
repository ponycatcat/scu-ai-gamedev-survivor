# VFX_DESIGN.md：《墓光》技能與戰鬥特效

> 狀態：**等待開發者確認**（技能功能與色彩沿用已確認的 GDD.md、ART_BIBLE.md，不重複詢問）
> 結構化設定：`config/vfx-generation.json`（`pixelfxOptions` 是 pixelfx 實際支援的參數；其餘欄位為專案自訂）

## 工具

- **pixelfx**（SKILLS_REGISTRY.md：已驗證可用）：從 244 個現成特效中挑選，用 `palette` / `accent` 重新配色成 ART_BIBLE 的元素色，以 `node tools/render.mjs <id> --sheet --no-actor --fps 20` 匯出透明 sprite sheet（Aseprite 格式 JSON：畫格尺寸、錨點、畫格數）。
- **Phaser**：受擊閃白、狀態染色、傷害數字、閃電折線、擴散圓環、Boss 預警圈與震波、鏡頭震動與閃屏、hit-stop、備用粒子。
- 原始輸出保留在 `art/vfx/`，遊戲用的圖在 `public/assets/vfx/`。

## 特效清單

| 特效 | 觸發 | 來源 | 配色 | 遊戲內播放 |
|---|---|---|---|---|
| 火球命中 `fx_fire_hit` | 火球打到敵人 | pixelfx `impacts/hit-spark` | fire | 30fps、0.6× |
| 連鎖閃電 `fx_lightning` | 閃電擊中每個目標 | pixelfx `lightning/zap-hit`＋Phaser 鋸齒折線 | volt | 30fps、0.8×、加亮混合 |
| 冰錐命中 | 冰錐打到敵人 | Phaser 粒子 | 冰青 | — |
| 聖光環 | 光球環繞 | 程式繪製光球（加亮混合、脈動） | 聖金 | — |
| 蒸氣爆炸 `fx_steam` | 共鳴：火＋冰 | pixelfx `explosions/plasma-explosion` | 自訂蒸氣白藍 | 35fps、0.7× |
| 碎裂 `fx_shatter` | 共鳴：冰＋雷 | pixelfx `impacts/crit-hit` | ice | 30fps、0.6× |
| 過載 `fx_overload` | 共鳴：火＋雷 | pixelfx `explosions/plasma-explosion` | fire＋黃色電弧 | 35fps、0.8× |
| 敵人死亡 `fx_death` | 一般敵人死亡 | pixelfx `spawn/poof` | smoke | 40fps（加速）、0.5× |
| 升級 `fx_levelup` | 玩家升級 | pixelfx `pickups/collect-burst` | holy | 30fps |
| 回血 `fx_heal` | 撿到回血心 | pixelfx `pickups/collect-burst` | heal | 30fps、0.7× |
| Boss 重擊 `fx_slam` | 重擊地面、巨石落地 | pixelfx `impacts/blunt-hit` | stone | 30fps、1.8×（巨石 0.9×） |
| Boss 擊敗 `fx_boss_death` | 守墓石像倒下 | pixelfx `explosions/plasma-explosion` | cyber 青 | 20fps、2× |
| Boss 攻擊預警 | 重擊、巨石落點 | Phaser：紅色圈由內向外填滿 | `#ff4a3a` | 約 0.85～0.95 秒 |
| Boss 震波 | 第二階段重擊後 | Phaser：帶 60° 缺口的擴散環 | 暖白 | — |
| 敵人狀態 | 燃燒／冰凍／感電 | Phaser 染色 | 橘／青／黃 | 持續 |
| 受擊回饋 | 敵人受傷 | Phaser 70ms 閃白＋擊退＋傷害數字 | 白 | — |
| 玩家受傷 | 被打到 | 鏡頭震動、紅色閃屏、閃爍無敵 0.65 秒 | 紅 | — |
| 暴怒 hit-stop | Boss 進入第二階段 | 物理暫停 220ms＋震動 | — | — |

## 設計原則（game-feel）

- 共鳴特效比單一元素大、亮，並跳出「蒸氣爆炸！／碎裂！／過載！」文字，讓玩家知道組合成功。
- 敵方危險（預警圈、骨箭）一律用紅色與骨白，和玩家法術的顏色分開。
- 大量敵人死亡時，特效以物件池重用（上限 60 個同時播放），超過則改用便宜的粒子，避免掉幀。
- pixelfx 的光暈已烘焙進圖片 alpha，在暗色墓園背景上效果最好（符合 ART_BIBLE 的暗場景）。

## 驗收

- [x] 10 張 pixelfx sprite sheet 已匯出並在遊戲中播放（2026-11-30 瀏覽器測試：蒸氣爆炸、火球命中、死亡煙霧同時出現，無錯誤）
- [x] 程式特效已實作
- [ ] 開發者確認特效設計
