# SKILLS_REGISTRY.md

這份文件記錄專案中每個 Skill 的實際狀態：安裝位置、驗證結果、用途和限制。
AI 開發工具：Claude Code（課程範本以 Codex 為主，本專案以 Claude Code 執行同一套流程）。

安裝方式：`npx skills@latest add <repo> --skill <name> -a claude-code -y`（專案層級）
安裝位置：`.claude/skills/<skill>/`
驗證日期：2026-11-28

| Skill | 來源 | 狀態 | 驗證結果 | 用途 / 適用階段 | 費用 |
|---|---|---|---|---|---|
| game-feel | gamedev-skills/awesome-gamedev-agent-skills | 已安裝 | 已讀 SKILL.md 描述；純設計指引，無腳本依賴，可用 | 打擊感、畫面震動、hit-stop、回饋設計（STEP 05/09/12） | 無 |
| game-ui-ux | gamedev-skills/awesome-gamedev-agent-skills | 已安裝 | 已讀 SKILL.md 描述；純設計指引，可用 | HUD、升級選單、標題/結算畫面（STEP 06/12） | 無 |
| level-design | gamedev-skills/awesome-gamedev-agent-skills | 已安裝 | 已讀 SKILL.md 描述；純設計指引，可用 | 波次節奏、難度曲線、Boss 時機（STEP 04/11） | 無 |
| procedural-gen | gamedev-skills/awesome-gamedev-agent-skills | 已安裝 | 已讀 SKILL.md 描述；純設計指引，可用 | 敵人生成位置、地面裝飾隨機分佈（STEP 05/10） | 無 |
| shader-programming | gamedev-skills/awesome-gamedev-agent-skills | 已安裝 | 已讀 SKILL.md 描述；純設計指引，可用 | 受傷閃白等效果的參考；Demo 以 Phaser 內建 tint/FX 為主 | 無 |
| pixelfx | patch-gg/pixelfx | 已安裝並驗證 | `vendor/pixelfx`（MIT）已 clone；`node tools/render.mjs fire/torch` 成功輸出 contact.png；共 244 個特效 | 技能特效、命中、爆炸、拾取特效，匯出 sprite sheet 給 Phaser（STEP 09/10） | 無 |
| generate2dsprite | 0x0funky/agent-sprite-forge | 已安裝，**無可用圖片生成路線** | 需要 API Key（OpenAI/Gemini 等）或 Codex/Grok CLI；本機都沒有，且系統 Python 為 3.9（需 3.10+、Pillow） | 角色/敵人素材生成流程參考（提示詞撰寫規則、透明背景、縮放原則） | API 需付費 |
| generate2dmap / generate2dmedia / video2dsprite / codeart2d | 0x0funky/agent-sprite-forge（整組） | 已安裝，未使用 | 同上，需 Python 3.10+ 與圖片/影片生成路線 | 不使用；保留參考 | — |
| setup-matt-pocock-skills / grill-with-docs / improve-codebase-architecture | mattpocock/skills | 已安裝 | 已讀 SKILL.md 描述；標記為 disable-model-invocation，只能由開發者以 `/grill-with-docs` 等指令手動啟動 | 需求釐清與修改範圍檢查（選用） | 無 |

## 替代方案（開發者已確認，2026-11-28）

- **角色、敵人、Boss、背景圖片**：由 AI 依 ART_BIBLE 撰寫圖片生成提示詞，**開發者自行用圖片 AI 生成後提供給 AI**；AI 負責去背、裁切、縮放、整合（以 Node 處理，不需開發者手動加工）。
- **特效**：使用 pixelfx 匯出 sprite sheet，搭配 Phaser 粒子與 Tween。
- 圖片尚未提供前，以程式繪製的幾何圖形作為暫用素材，不阻擋核心玩法開發。

## 環境

- Node.js v24.22.3（安裝於 `~/.local/node`，從 nodejs.org 官方下載並驗證 SHA-256）
- git 2.50.1
- Python 3.9.6（不符合 sprite-forge 需求，不使用）
