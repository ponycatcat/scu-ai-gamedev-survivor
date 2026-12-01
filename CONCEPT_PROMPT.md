# CONCEPT_PROMPT.md：《墓光》概念藝術

## 設計目的

在大量生成素材前，先用兩張圖確認整體視覺方向：
1. **遊戲畫面概念圖**：確認氛圍、色彩、角色與敵人在畫面中的大小與辨識度。只用來確認方向，**不會切割成遊戲素材**。
2. **法師標準設定圖（master）**：玩家角色的正式外型，之後所有素材都以它為風格參考。

## 生成方式

本機沒有可用的圖片生成 Skill（見 SKILLS_REGISTRY.md）。由開發者把下面的英文提示詞貼到自己的圖片 AI（ChatGPT 圖片生成、Gemini 等），生成後把圖片交給 AI 存到 `references/`：
- `references/concept.jpg`
- `references/player_master.jpg`（圖片 AI 輸出為 JPG）

提示詞用英文寫，因為多數圖片 AI 對英文的風格描述較準確。

---

## 圖 1：遊戲畫面概念圖

**構圖**：俯視角遊戲截圖，16:9。畫面中央是法師，周圍一圈屍鬼、蝙蝠、骷髏弓手逼近；火球、冰錐、閃電正在擊中敵人，一處發生蒸氣爆炸。上方有血條、經驗條與計時器。

```text
A 16:9 screenshot of a 2D top-down pixel art survivor game, 16-bit SNES era style, crisp pixel art with no anti-aliasing.
Setting: a haunted graveyard at night under cold blue moonlight. Dark mossy green grass, grey stone path tiles, scattered tombstones, stone crosses, leafless dead trees, small teal will-o'-wisps floating.
In the center: a small chibi wizard (2.5 heads tall) in a deep navy blue pointed hat and cloak with gold trim, holding a wooden staff topped with a glowing cyan crystal. He is the brightest thing on screen.
Surrounding him: a horde of green rotting ghouls with glowing yellow-green eyes shambling in, purple vampire bats with red eyes swooping, ivory skeleton archers in tattered brown cloaks shooting bone arrows.
Spells in action: orange fireballs, pale cyan ice shards flying in a fan, a yellow lightning bolt chaining between enemies, and a white steam explosion where fire and ice meet. Glowing XP gems on the ground.
Simple HUD: red health bar top-left, thin blue experience bar across the top, a timer "05:00" top-center.
Color mood: cold, dark, desaturated environment (navy, dark green, grey) with warm, bright magic (orange, gold, cyan). Top-left moonlight.
Readable silhouettes, limited palette, clean pixel clusters.
No text other than the HUD numbers, no watermark, no signature, no photorealism, no 3D render, no blur.
```

---

## 圖 2：法師標準設定圖（玩家 master）

**用途**：成為正式玩家素材的來源與所有素材的風格基準。必須是單一角色、面向右、純洋紅背景，方便去背。

```text
A single pixel art game sprite of a chibi wizard character, 16-bit SNES era style, crisp hard-edged pixels, no anti-aliasing, limited palette of about 14 colors.
Character: young mage, 2.5 heads tall chibi proportions. Deep navy blue (#1d2b5e / #2c3f86) wide-brimmed pointed hat and long cloak with thin gold (#e8b84a) trim, small glowing cyan eyes visible under the hat brim, holding a wooden staff with a glowing pale cyan (#9ff3ff) crystal at the top.
View: top-down 3/4 front view, the character faces RIGHT, full body visible, standing idle pose.
Lighting: light from the top-left, darker shading on the bottom-right. Outline drawn with the darkest navy color, not pure black.
Composition: one character only, centered, filling about 70% of the image height, nothing touching the edges.
Background: perfectly flat solid magenta #FF00FF, no gradient, no ground, no shadow, no floor.
No text, no watermark, no signature, no extra characters, no UI, no checkerboard, no blur, no 3D render.
```

---

## 需要避免的元素

- 文字（HUD 數字除外）、浮水印、簽名
- 寫實照片、3D 渲染、柔焦、過多反鋸齒
- 角色圖中的地面陰影與背景物件
- 假的透明棋盤格背景（要純洋紅色）

## 參考圖片

- 尚無外部參考圖；本文件與 ART_BIBLE.md 為唯一規格。
- 確認後的 `references/player_master.png` 會成為之後敵人、Boss 提示詞的風格參考（生成時一併附上這張圖）。

## 確認狀態

- [x] 概念圖已生成並確認（2026-11-30，`references/concept.jpg`）
- [x] 法師 master 已生成並確認（2026-11-30，`references/player_master.jpg`；處理後 39×48）
