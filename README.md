# 墓光 Graveglow

> 月夜的墓園裡，你是唯一的光。穿越 8 個關卡，擊倒甦醒的守墓石像。

《墓光》是一款**倖存者類型（Survivors-like）**的 2D 像素風動作遊戲。玩家扮演元素法師，在被亡者包圍的墓園中只需要移動走位，法術會自動施放；收集靈魂寶石升級、組合四種元素觸發「元素共鳴」，撐過時間後擊敗每一關的 Boss。

本專案是 AI 遊戲開發課程（吳英豪老師）的作業，依照老師提供的 `AGENTS.md` 規格驅動開發流程，以 AI 開發工具協作完成。

## 操作方式

| 操作 | 按鍵 |
|---|---|
| 移動（8 方向） | WASD 或 方向鍵 |
| 法術 | 自動施放 |
| 選擇升級 | 1 / 2 / 3 或滑鼠點擊 |
| 關卡選擇 | ←→ 選擇、Enter 出發 |
| 暫停 | ESC 或 P |
| 靜音 | M |
| 結算畫面 | N 下一關、Enter 再玩一次、S 回關卡選擇 |

## 遊戲特色

- **8 個關卡＋關卡選擇畫面**：墓園入口 → 枯樹林 → 骸骨小徑 → 廢棄禮拜堂 → 毒沼墓地 → 地下墓穴 → 血月祭壇 → 守墓者之門。過關解鎖下一關，記錄每關最佳評價（S/A/B/C）。
- **8 隻 Boss**：每隻都有兩個階段（血量 50% 以下暴怒），攻擊由 10 種模組組合：預警重擊、投擲、震波環、環狀／扇形／螺旋彈幕、衝刺、瞬移、召喚、毒池。
- **四種元素法術**：火球、冰錐、連鎖閃電、聖光環，各 5 級。
- **元素共鳴**：火＋冰＝蒸氣爆炸、冰＋雷＝碎裂（傷害加倍）、火＋雷＝過載（燃燒擴散）。
- **關卡規則**：蝙蝠群突襲、亡者包圍、毒池、視野變暗、血月強化、菁英敵人。

## 安裝與啟動

需要 [Node.js](https://nodejs.org/) 18 以上。

```bash
npm install
```

```bash
npm run dev
```

開啟終端機顯示的網址（預設 http://localhost:5173）。

建置正式版（輸出到 `dist/`）：

```bash
npm run build
```

測試用：網址加上 `?debug` 會解鎖全部關卡，並啟用 B（立即出 Boss）、L（升級）、T（時間 +30 秒）、G（無敵）、K（Boss −1000）。

## 使用技術

- Phaser 3.90.0（Arcade Physics）
- JavaScript、HTML、CSS
- Vite 8.4.0
- Node.js（素材處理工具 `tools/sprite-tool.mjs`，使用 pngjs、jpeg-js）

## 使用的 Skills

| Skill | 用途 |
|---|---|
| pixelfx（patch-gg/pixelfx，MIT） | 10 個戰鬥特效：重新配色後匯出 sprite sheet |
| game-feel | 受擊閃白、擊退、鏡頭震動、hit-stop |
| game-ui-ux | HUD、升級卡片、關卡選擇畫面 |
| level-design | 8 關的節奏、事件與難度曲線 |
| procedural-gen | 以區塊座標為種子的墓園裝飾隨機分佈、敵人生成位置 |
| agent-sprite-forge（generate2dsprite 等） | 提示詞撰寫規則與素材處理流程參考（本機無圖片生成路線，見 SKILLS_REGISTRY.md） |

## 素材來源與生成方式

- **角色、敵人、Boss、地面、場景物件**：AI 依 `ART_BIBLE.md` 撰寫提示詞（`CONCEPT_PROMPT.md`、`IMAGE_GENERATION.md`），開發者以圖片 AI 生成；原始圖存於 `art/raw/`，由 `tools/sprite-tool.mjs` 自動去背、以顯著度加權多數決縮小、限色後輸出到 `public/assets/`。
- **技能特效**：pixelfx 現成特效重新配色匯出（`config/vfx-generation.json`）。
- **子彈、寶石、回血心等小物件**：程式繪製。
- **音效**：WebAudio 即時合成，無音檔。
- **字型**：俐方體 11 號（Cubic 11），授權見 `public/fonts/Cubic_11-OFL.txt`。
- 尚未提供正式圖片的物件會自動改用程式繪製的暫用圖形（見 `config/asset-manifest.json`）。

## 規格文件

| 文件 | 內容 |
|---|---|
| `AGENTS.md` | 老師指定的開發規範與本專案追加規範 |
| `WORKFLOW.md` | 開發階段與依賴 |
| `GDD.md` | 遊戲設計（v2：8 關） |
| `ART_BIBLE.md` | 美術規範 |
| `CONCEPT_PROMPT.md` / `IMAGE_GENERATION.md` | 概念藝術與素材提示詞 |
| `VFX_DESIGN.md` | 特效設計 |
| `GAME_BALANCE.md` | 數值與平衡（`config/game-balance.json`、`config/stages.json`） |
| `SKILLS_REGISTRY.md` | Skills 安裝與驗證結果 |
| `PLAYTEST.md` | 測試紀錄 |
| `PROGRESS.json` | 開發進度 |

## 已知限制

- 角色只有一張定格圖，動作由程式的晃動、翻轉與壓縮伸展表現。
- 只支援桌面瀏覽器的鍵盤與滑鼠，沒有手機觸控。
- 進度存在瀏覽器 localStorage，換瀏覽器或清除網站資料會重置。

## 後續改善方向

更多元素（暗影、毒）、武器進化、角色選擇、背景音樂、手把支援。
