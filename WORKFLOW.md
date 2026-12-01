# WORKFLOW.md：《墓光》開發流程

## 專案目標

用 Phaser 3 + Vite 製作一款倖存者類型 2D 遊戲 Demo《墓光》（v2：8 關＋關卡選擇，每關一隻 Boss），在桌面瀏覽器可完整遊玩，並發布到 GitHub Pages 繳交。

## 階段總覽

| 階段 | 輸入 | 使用 Skills | 執行任務 | 輸出 | 前置依賴 | 完成條件 |
|---|---|---|---|---|---|---|
| STEP 00 類型確認 | 開發者選擇 | — | 詢問遊戲類型與範圍 | AGENTS.md 啟動紀錄 | 無 | 已確認倖存者類型、標準版 ✅ |
| STEP 01 Skills | game-skills.txt | 全部 | 安裝、讀 SKILL.md、最小測試 | SKILLS_REGISTRY.md、PROGRESS.json | STEP 00 | 已記錄可用性與替代方案 ✅ |
| STEP 02 開發規範 | 教師固定技術 | — | 確認工具、限制、品質標準 | AGENTS.md §12.9 | STEP 01 | 已寫入 ✅ |
| STEP 03 工作流程 | AGENTS.md | — | 建立本文件 | WORKFLOW.md | STEP 02 | 本文件 ✅ |
| STEP 04 GDD | 開發者訪談 | level-design | 主題、角色、敵人、Boss、元素、勝敗 | GDD.md | STEP 03 | 開發者確認 GDD |
| STEP 05 核心原型 | GDD.md | game-feel、procedural-gen | Vite 專案、幾何暫用圖形、核心循環 | src/、package.json | GDD 確認 | 下方 P0 清單全部可測 |
| STEP 06 Art Bible | GDD、開發者訪談 | game-ui-ux | 美術風格、技術規格 | ART_BIBLE.md | STEP 05 | 開發者確認 |
| STEP 07 概念藝術 | ART_BIBLE | generate2dsprite（提示詞規則） | 撰寫提示詞，開發者生成 | CONCEPT_PROMPT.md、references/ | STEP 06 | 開發者確認概念圖 |
| STEP 08 圖片生成設定 | 概念圖 | generate2dsprite（提示詞規則） | 素材清單與提示詞 | IMAGE_GENERATION.md、config/image-generation.json | STEP 07 | JSON 有效 |
| STEP 09 特效設定 | GDD、ART_BIBLE | pixelfx、game-feel | 選特效、配色 | VFX_DESIGN.md、config/vfx-generation.json | STEP 06 | JSON 有效 |
| STEP 10 素材處理 | 開發者提供的圖片、pixelfx | pixelfx | 去背、裁切、縮放、匯出特效 | art/raw/、public/assets/、config/asset-manifest.json | STEP 08、09 | 檔案實際存在並能載入 |
| STEP 11 數值平衡 | 原型 | level-design | 集中數值 | GAME_BALANCE.md、config/game-balance.json | STEP 05 | 程式讀取 JSON |
| STEP 12 整合 | 全部規格 | game-feel、game-ui-ux | 換正式素材、特效、UI | 完整 Demo | STEP 10、11 | 完整流程可玩 |
| STEP 13 測試交付 | Demo | — | 遊玩測試、修正、README、GitHub Pages | PLAYTEST.md、README.md、GitHub 網址 | STEP 12 | 可從網址遊玩 |

## STEP 05 核心玩法可測試清單（倖存者類型，P0）

1. 玩家以 WASD / 方向鍵 8 方向移動，畫面跟隨玩家，地圖可無限延伸。
2. 火球自動瞄準最近的敵人發射。
3. 敵人從畫面外圍生成並追向玩家（屍鬼、蝙蝠、骷髏弓手）。
4. 投射物命中敵人造成傷害；敵人死亡掉落經驗寶石。
5. 敵人接觸玩家、骨箭命中玩家會扣血，受傷後短暫無敵。
6. 撿取經驗寶石，經驗滿後暫停並顯示三選一升級。
7. HUD 顯示血量、經驗條、等級、存活時間、擊殺數。
8. 第 5 分鐘出現巨型守墓石像，擊敗即勝利。
9. 血量歸零顯示失敗畫面；勝利/失敗都可按鍵重新開始。
10. 元素共鳴：同一敵人身上有兩種元素狀態時觸發組合效果。

## 時間不足時的縮減方案

- 第一優先保留 P0 清單 1–9。
- 可縮減：聖光環、第二階段 Boss 攻擊、背景裝飾、音效。
- 正式圖片未到位時，保留幾何暫用素材並在 README 記錄。

## 規格變更紀錄

### 2026-11-30：單一關卡 → 8 關（開發者要求）

- 上游：GDD.md 第 12、13、14、15、16 章更新為 v2，開發者已確認。
- 下游同步：
  - IMAGE_GENERATION.md／config/image-generation.json：追加 7 張 Boss、7 張地面提示詞。
  - 新增 config/stages.json（8 關的時間、生成、事件、Boss 攻擊組合）。
  - 程式：關卡選擇畫面、資料驅動 Boss（10 種攻擊模組）、關卡事件與危險地形、菁英敵人、進度存檔。
  - GAME_BALANCE.md：改為依關卡設定。
- 不受影響：玩家、四元素、共鳴、被動、ART_BIBLE、VFX（沿用）。
