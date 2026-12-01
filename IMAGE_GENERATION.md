# IMAGE_GENERATION.md：《墓光》圖片生成規格

> 依據：GDD.md、ART_BIBLE.md、CONCEPT_PROMPT.md（概念圖與法師 master 已確認）
> 結構化清單：`config/image-generation.json`（專案自訂格式，不是任何 Skill 的官方格式；由 AI 讀取後撰寫提示詞與執行處理）

## 生成方式

本機沒有圖片生成路線，由**開發者**把下方提示詞貼到圖片 AI 生成：
1. **每次都附上 `references/player_master.jpg` 當風格參考圖**（讓所有角色的像素粗細、描邊、配色和法師一致）。
2. 一次生成一張；生成後把圖片傳給 AI。
3. AI 負責：存入 `art/raw/` → 去背、裁切、縮小、限色（`tools/sprite-tool.mjs`）→ 放到 `public/assets/` → 登記到 `config/asset-manifest.json`。

## 素材清單

| 優先 | id | 用途 | 處理後尺寸 | 狀態 |
|---|---|---|---|---|
| 1 | player | 玩家法師 | 39×48 | ✅ 完成 |
| 2 | ghoul | 一般敵人：屍鬼 | 高 40 | ✅ 完成 |
| 3 | bat | 一般敵人：吸血蝙蝠 | 高 26 | ✅ 完成 |
| 4 | archer | 一般敵人：骷髏弓手 | 高 44 | ✅ 完成 |
| 5 | ground | 可無縫拼接的地面 | 128×128 | ✅ 完成 |
| 6 | boss | Boss：巨型守墓石像 | 高 144 | ✅ 完成 |
| 7 | props | 墓碑×2、石十字架、枯樹（一張圖切成 4 個） | 高 36 / 36 / 36 / 72 | ✅ 完成 |

子彈、寶石、回血心、鬼火由程式繪製；技能特效由 pixelfx 產生（見 VFX_DESIGN.md）。

## 共通風格句（已包含在每段提示詞中）

> 16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, light from the top-left, perfectly flat solid magenta #FF00FF background, no shadow, no ground, no text, no watermark.

## 提示詞

### 2. 屍鬼 ghoul
```text
A single pixel art enemy sprite for a graveyard survivor game: a hunched rotting ghoul (zombie), chibi proportions about 2.5 heads tall, grey-green decaying skin (#4f6b3a, #6d8b4f), glowing yellow-green eyes (#d4ff5c), torn dark brown rags, both arms reaching forward, shambling pose.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, light from the top-left.
One character only, centered, filling about 70% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

### 3. 吸血蝙蝠 bat
```text
A single pixel art enemy sprite for a graveyard survivor game: a vampire bat with wings spread wide, small round dark purple body (#3a1648, #5a2a6e), glowing red eyes (#ff4a6a), two tiny white fangs, pointed ears, membrane wings with lighter purple veins. Wide and short silhouette, about twice as wide as tall.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, flying, facing RIGHT, light from the top-left.
One creature only, centered, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no text, no watermark, no checkerboard.
```

### 4. 骷髏弓手 archer
```text
A single pixel art enemy sprite for a graveyard survivor game: a skeleton archer, chibi proportions about 2.5 heads tall, ivory bones (#e8e2cf, #c9c1a6), a tattered dark brown hooded cloak over the shoulders, tiny red glowing eye sockets (#ff4a4a), holding a wooden bow drawn and aimed to the right.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, light from the top-left.
One character only, centered, filling about 70% of the image height, nothing touching the edges, no arrow flying separately.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

### 5. 地面 ground（這張不用洋紅背景）
```text
A seamless tileable top-down pixel art ground texture for a haunted graveyard at night, 16-bit SNES era style, viewed straight from above with no perspective.
Mostly dark mossy green grass (#151b14, #1a2119, #222b20) with a few small patches of worn grey stone paving tiles (#262a2e, #3d4148), tiny pebbles and short grass tufts. Low contrast and dark so characters stand out on top of it. Cold blue moonlight tint.
The texture must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no tombstones, no trees, no characters, no shadows from objects, no vignette, no border, no text, no watermark.
Square image.
```

### 6. 巨型守墓石像 boss
```text
A single pixel art boss sprite for a graveyard survivor game: a giant stone graveyard guardian golem, like an ancient knight statue come to life. Weathered grey stone blocks (#3a3e48, #4a4f5c, #5c6270) with patches of dark green moss, glowing cyan cracks and carved runes across its chest and arms (#7cf7ff), two glowing cyan eyes in a helm-like stone head, very broad shoulders, massive heavy fists, short thick legs. Menacing and heavy.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, standing pose, light from the top-left.
One character only, centered, filling about 80% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

### 7. 場景物件 props（一張圖 4 個物件）
```text
A pixel art prop sheet for a haunted graveyard survivor game: exactly four separate objects in ONE horizontal row, left to right, with wide empty space between them:
1) a rounded grey stone tombstone with a small engraved cross,
2) a cracked, slightly tilted grey tombstone with moss,
3) a weathered stone cross grave marker,
4) a tall leafless twisted dead tree (about twice as tall as the tombstones).
Grey stone (#3d4148, #52575f, #7a8190), dark moss green, dark brown-black bark (#2b2320).
16-bit SNES era pixel art, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, light from the top-left. Objects do not overlap or touch.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no grass, no text, no watermark, no checkerboard.
```

## 品質要求

- 角色必須面向右、單一物件、不碰邊緣、背景為純洋紅單色。
- 不能出現文字、浮水印、地面陰影、棋盤格。
- 生成結果不符合時，用「編輯」修改單一問題（例如「改成面向右」），而不是整張重骰。

---

# 追加：8 關版本素材（GDD v2，2026-11-30）

開發者把遊戲改為 8 關，每關一隻新 Boss、一張新地面。原本的 `ground` 用於第 1 關、`boss`（巨型守墓石像）用於第 8 關。以下 14 張一樣**附上 `references/player_master.jpg` 當風格參考**。

## 追加素材清單

| 優先 | id | 關卡 | 用途 | 處理後尺寸 | 狀態 |
|---|---|---|---|---|---|
| 8 | boss1 | 1 墓園入口 | Boss：掘墓人 | 高 96 | ✅ 完成 |
| 9 | ground2 | 2 枯樹林 | 地面：落葉泥土 | 128×128 | ✅ 完成 |
| 10 | boss2 | 2 枯樹林 | Boss：蝙蝠王 | 高 80 | ✅ 完成 |
| 11 | ground3 | 3 骸骨小徑 | 地面：白骨碎石路 | 128×128 | ✅ 完成 |
| 12 | boss3 | 3 骸骨小徑 | Boss：骷髏將軍 | 高 104 | ✅ 完成 |
| 13 | ground4 | 4 廢棄禮拜堂 | 地面：破碎彩色地磚 | 128×128 | ✅ 完成 |
| 14 | boss4 | 4 廢棄禮拜堂 | Boss：鐘樓幽靈 | 高 104 | ✅ 完成 |
| 15 | ground5 | 5 毒沼墓地 | 地面：綠色沼澤泥地 | 128×128 | ✅ 完成 |
| 16 | boss5 | 5 毒沼墓地 | Boss：沼澤腐屍巨獸 | 高 120 | ✅ 完成 |
| 17 | ground6 | 6 地下墓穴 | 地面：骨堆石磚地 | 128×128 | ✅ 完成 |
| 18 | boss6 | 6 地下墓穴 | Boss：骸骨聚合體 | 高 120 | ✅ 完成 |
| 19 | ground7 | 7 血月祭壇 | 地面：暗紅石地 | 128×128 | ✅ 完成 |
| 20 | boss7 | 7 血月祭壇 | Boss：吸血鬼伯爵 | 高 104 | ✅ 完成 |
| 21 | ground8 | 8 守墓者之門 | 地面：古老石板廣場 | 128×128 | ✅ 完成 |

## Boss 提示詞（洋紅背景）

每段開頭不同，後半是共通風格句。

### boss1 掘墓人
```text
A single pixel art boss sprite for a graveyard survivor game: a hulking undead gravedigger, hunched and broad, wearing a ragged dark brown coat and a wide-brimmed hat, a lantern with a sickly green flame hanging from his belt, holding a huge rusty iron shovel over one shoulder, pale grey-green skin, glowing green eyes under the hat.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, light from the top-left.
One character only, centered, filling about 80% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

### boss2 蝙蝠王
```text
A single pixel art boss sprite for a graveyard survivor game: a giant vampire bat king, huge leathery wings spread wide, dark purple and black fur, a small bone crown between its tall pointed ears, glowing red eyes, large white fangs, clawed feet, menacing.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, flying, facing RIGHT, light from the top-left.
One creature only, centered, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no text, no watermark, no checkerboard.
```

### boss3 骷髏將軍
```text
A single pixel art boss sprite for a graveyard survivor game: a large skeleton general in rusted dark iron armor with a tattered red cape, a horned iron helmet with glowing red eye sockets, holding a huge notched greatsword, ivory bones visible at the joints, imposing stance.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, light from the top-left.
One character only, centered, filling about 80% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

### boss4 鐘樓幽靈
```text
A single pixel art boss sprite for a graveyard survivor game: a floating bell-tower wraith, a tall translucent pale-teal ghost in a hooded tattered shroud, no legs, its lower body fading into wisps, holding a cracked bronze church bell in its long bony hands, hollow glowing white eyes, eerie violet glow around it.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, floating, facing RIGHT, light from the top-left.
One character only, centered, filling about 80% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

### boss5 沼澤腐屍巨獸
```text
A single pixel art boss sprite for a graveyard survivor game: a massive bloated swamp abomination made of rotting flesh, mud and tangled roots, sickly toxic green and brown, dripping green slime, several glowing yellow eyes, a wide mouth with jagged teeth, short thick arms, bones and a broken tombstone stuck in its body.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, light from the top-left.
One creature only, centered, filling about 80% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no puddle, no text, no watermark, no checkerboard.
```

### boss6 骸骨聚合體
```text
A single pixel art boss sprite for a graveyard survivor game: a towering bone colossus, a giant made of hundreds of fused ivory skulls, ribs and bones, four long arms ending in bone blades, a cluster of skulls as its head with glowing cyan eye sockets, dark purple soul energy glowing between the bones.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, light from the top-left.
One creature only, centered, filling about 80% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

### boss7 吸血鬼伯爵
```text
A single pixel art boss sprite for a graveyard survivor game: an elegant vampire count, tall and slender, very pale skin, slicked-back black hair, glowing red eyes, a high-collared black cape with a blood-red lining spread out behind him, dark Victorian noble clothes with a red jewel brooch, long clawed fingers, small bats circling him.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, light from the top-left.
One character only, centered, filling about 80% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

## 地面提示詞（不用洋紅背景）

共通要求已寫在每段：俯視、無透視、可無縫拼接、低對比偏暗、沒有大型物件。

### ground2 枯樹林
```text
A seamless tileable top-down pixel art ground texture for a dark withered forest at night, 16-bit SNES era style, viewed straight from above with no perspective.
Dark brown earth covered with scattered dead orange-brown and dull red fallen leaves, small twigs and exposed thin roots, a few patches of dark grass. Low contrast and dark so characters stand out on top. Cold blue moonlight tint.
Must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no trees, no characters, no vignette, no border, no text, no watermark. Square image.
```

### ground3 骸骨小徑
```text
A seamless tileable top-down pixel art ground texture for a path of bones in a graveyard at night, 16-bit SNES era style, viewed straight from above with no perspective.
Grey gravel and dry dirt littered with small scattered ivory bone fragments, tiny skulls half buried, and cracked stones. Low contrast and dark so characters stand out on top. Cold blue moonlight tint.
Must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no characters, no vignette, no border, no text, no watermark. Square image.
```

### ground4 廢棄禮拜堂
```text
A seamless tileable top-down pixel art ground texture for the floor of a ruined abandoned chapel at night, 16-bit SNES era style, viewed straight from above with no perspective.
Cracked dark stone floor tiles with faded mosaic patterns in muted deep red, blue and gold, broken tile pieces, dust and small rubble, moss in the cracks. Low contrast and dark so characters stand out on top. Cold moonlight tint.
Must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no pews, no characters, no vignette, no border, no text, no watermark. Square image.
```

### ground5 毒沼墓地
```text
A seamless tileable top-down pixel art ground texture for a toxic swamp graveyard at night, 16-bit SNES era style, viewed straight from above with no perspective.
Dark murky green-brown mud with small shallow puddles of dull toxic green water, reeds, rotting leaves and a few tiny bubbles. Low contrast and dark so characters stand out on top.
Must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no characters, no vignette, no border, no text, no watermark. Square image.
```

### ground6 地下墓穴
```text
A seamless tileable top-down pixel art ground texture for the floor of an underground catacomb, 16-bit SNES era style, viewed straight from above with no perspective.
Old dark grey-brown stone bricks laid in a floor pattern, small piles of bones and skull fragments in the gaps, cracks, dust and cobwebs. Very dark and low contrast so characters stand out on top. Faint cold torchless lighting.
Must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no characters, no vignette, no border, no text, no watermark. Square image.
```

### ground7 血月祭壇
```text
A seamless tileable top-down pixel art ground texture for a blood moon altar courtyard at night, 16-bit SNES era style, viewed straight from above with no perspective.
Dark crimson-tinted stone slabs with faint carved runes, thin dark red cracks, a few dried blood stains and small red crystals. Low contrast and dark so characters stand out on top. Deep red moonlight tint.
Must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no altar, no characters, no vignette, no border, no text, no watermark. Square image.
```

### ground8 守墓者之門
```text
A seamless tileable top-down pixel art ground texture for an ancient stone plaza in front of a graveyard gate at night, 16-bit SNES era style, viewed straight from above with no perspective.
Large weathered grey flagstones with worn engraved circular patterns, moss between the stones, faint glowing cyan rune lines in a few cracks. Low contrast and dark so characters stand out on top. Cold blue moonlight tint.
Must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no gate, no characters, no vignette, no border, no text, no watermark. Square image.
```
