# 《墓光》要生成的 20 張圖

**每一張都要附上 `references/player_master.jpg`（法師圖）當參考圖**，再貼上英文提示詞。
- 角色、Boss、場景物件：背景要純洋紅色，角色面向右。
- 地面（ground）：不用洋紅背景，要能無縫拼接。
- 生成好後直接拖進對話，可以分批傳。檔名不重要，跟我說是第幾張就好。

## 1. 一般敵人：屍鬼（敵人，id: ghoul）

```text
A single pixel art enemy sprite for a graveyard survivor game: a hunched rotting ghoul (zombie), chibi proportions about 2.5 heads tall, grey-green decaying skin (#4f6b3a, #6d8b4f), glowing yellow-green eyes (#d4ff5c), torn dark brown rags, both arms reaching forward, shambling pose.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, light from the top-left.
One character only, centered, filling about 70% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

## 2. 一般敵人：吸血蝙蝠（敵人，id: bat）

```text
A single pixel art enemy sprite for a graveyard survivor game: a vampire bat with wings spread wide, small round dark purple body (#3a1648, #5a2a6e), glowing red eyes (#ff4a6a), two tiny white fangs, pointed ears, membrane wings with lighter purple veins. Wide and short silhouette, about twice as wide as tall.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, flying, facing RIGHT, light from the top-left.
One creature only, centered, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no text, no watermark, no checkerboard.
```

## 3. 一般敵人：骷髏弓手（敵人，id: archer）

```text
A single pixel art enemy sprite for a graveyard survivor game: a skeleton archer, chibi proportions about 2.5 heads tall, ivory bones (#e8e2cf, #c9c1a6), a tattered dark brown hooded cloak over the shoulders, tiny red glowing eye sockets (#ff4a4a), holding a wooden bow drawn and aimed to the right.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, light from the top-left.
One character only, centered, filling about 70% of the image height, nothing touching the edges, no arrow flying separately.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

## 4. 第 1 關地面：月光草地與石板（地面，id: ground）

```text
A seamless tileable top-down pixel art ground texture for a haunted graveyard at night, 16-bit SNES era style, viewed straight from above with no perspective.
Mostly dark mossy green grass (#151b14, #1a2119, #222b20) with a few small patches of worn grey stone paving tiles (#262a2e, #3d4148), tiny pebbles and short grass tufts. Low contrast and dark so characters stand out on top of it. Cold blue moonlight tint.
The texture must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no tombstones, no trees, no characters, no shadows from objects, no vignette, no border, no text, no watermark.
Square image.
```

## 5. 第 8 關 Boss：巨型守墓石像（Boss，id: boss）

```text
A single pixel art boss sprite for a graveyard survivor game: a giant stone graveyard guardian golem, like an ancient knight statue come to life. Weathered grey stone blocks (#3a3e48, #4a4f5c, #5c6270) with patches of dark green moss, glowing cyan cracks and carved runes across its chest and arms (#7cf7ff), two glowing cyan eyes in a helm-like stone head, very broad shoulders, massive heavy fists, short thick legs. Menacing and heavy.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, standing pose, light from the top-left.
One character only, centered, filling about 80% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

## 6. 墓碑×2、石十字架、枯樹（切成 4 張：tomb, tomb2, cross, deadtree）（場景物件，id: props）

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

## 7. 掘墓人（Boss，id: boss1）

```text
A single pixel art boss sprite for a graveyard survivor game: a hulking undead gravedigger, hunched and broad, wearing a ragged dark brown coat and a wide-brimmed hat, a lantern with a sickly green flame hanging from his belt, holding a huge rusty iron shovel over one shoulder, pale grey-green skin, glowing green eyes under the hat.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, light from the top-left.
One character only, centered, filling about 80% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

## 8. 枯樹林地面（地面，id: ground2）

```text
A seamless tileable top-down pixel art ground texture for a dark withered forest at night, 16-bit SNES era style, viewed straight from above with no perspective.
Dark brown earth covered with scattered dead orange-brown and dull red fallen leaves, small twigs and exposed thin roots, a few patches of dark grass. Low contrast and dark so characters stand out on top. Cold blue moonlight tint.
Must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no trees, no characters, no vignette, no border, no text, no watermark. Square image.
```

## 9. 蝙蝠王（Boss，id: boss2）

```text
A single pixel art boss sprite for a graveyard survivor game: a giant vampire bat king, huge leathery wings spread wide, dark purple and black fur, a small bone crown between its tall pointed ears, glowing red eyes, large white fangs, clawed feet, menacing.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, flying, facing RIGHT, light from the top-left.
One creature only, centered, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no text, no watermark, no checkerboard.
```

## 10. 骸骨小徑地面（地面，id: ground3）

```text
A seamless tileable top-down pixel art ground texture for a path of bones in a graveyard at night, 16-bit SNES era style, viewed straight from above with no perspective.
Grey gravel and dry dirt littered with small scattered ivory bone fragments, tiny skulls half buried, and cracked stones. Low contrast and dark so characters stand out on top. Cold blue moonlight tint.
Must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no characters, no vignette, no border, no text, no watermark. Square image.
```

## 11. 骷髏將軍（Boss，id: boss3）

```text
A single pixel art boss sprite for a graveyard survivor game: a large skeleton general in rusted dark iron armor with a tattered red cape, a horned iron helmet with glowing red eye sockets, holding a huge notched greatsword, ivory bones visible at the joints, imposing stance.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, light from the top-left.
One character only, centered, filling about 80% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

## 12. 廢棄禮拜堂地面（地面，id: ground4）

```text
A seamless tileable top-down pixel art ground texture for the floor of a ruined abandoned chapel at night, 16-bit SNES era style, viewed straight from above with no perspective.
Cracked dark stone floor tiles with faded mosaic patterns in muted deep red, blue and gold, broken tile pieces, dust and small rubble, moss in the cracks. Low contrast and dark so characters stand out on top. Cold moonlight tint.
Must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no pews, no characters, no vignette, no border, no text, no watermark. Square image.
```

## 13. 鐘樓幽靈（Boss，id: boss4）

```text
A single pixel art boss sprite for a graveyard survivor game: a floating bell-tower wraith, a tall translucent pale-teal ghost in a hooded tattered shroud, no legs, its lower body fading into wisps, holding a cracked bronze church bell in its long bony hands, hollow glowing white eyes, eerie violet glow around it.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, floating, facing RIGHT, light from the top-left.
One character only, centered, filling about 80% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

## 14. 毒沼墓地地面（地面，id: ground5）

```text
A seamless tileable top-down pixel art ground texture for a toxic swamp graveyard at night, 16-bit SNES era style, viewed straight from above with no perspective.
Dark murky green-brown mud with small shallow puddles of dull toxic green water, reeds, rotting leaves and a few tiny bubbles. Low contrast and dark so characters stand out on top.
Must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no characters, no vignette, no border, no text, no watermark. Square image.
```

## 15. 沼澤腐屍巨獸（Boss，id: boss5）

```text
A single pixel art boss sprite for a graveyard survivor game: a massive bloated swamp abomination made of rotting flesh, mud and tangled roots, sickly toxic green and brown, dripping green slime, several glowing yellow eyes, a wide mouth with jagged teeth, short thick arms, bones and a broken tombstone stuck in its body.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, light from the top-left.
One creature only, centered, filling about 80% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no puddle, no text, no watermark, no checkerboard.
```

## 16. 地下墓穴地面（地面，id: ground6）

```text
A seamless tileable top-down pixel art ground texture for the floor of an underground catacomb, 16-bit SNES era style, viewed straight from above with no perspective.
Old dark grey-brown stone bricks laid in a floor pattern, small piles of bones and skull fragments in the gaps, cracks, dust and cobwebs. Very dark and low contrast so characters stand out on top. Faint cold torchless lighting.
Must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no characters, no vignette, no border, no text, no watermark. Square image.
```

## 17. 骸骨聚合體（Boss，id: boss6）

```text
A single pixel art boss sprite for a graveyard survivor game: a towering bone colossus, a giant made of hundreds of fused ivory skulls, ribs and bones, four long arms ending in bone blades, a cluster of skulls as its head with glowing cyan eye sockets, dark purple soul energy glowing between the bones.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, light from the top-left.
One creature only, centered, filling about 80% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

## 18. 血月祭壇地面（地面，id: ground7）

```text
A seamless tileable top-down pixel art ground texture for a blood moon altar courtyard at night, 16-bit SNES era style, viewed straight from above with no perspective.
Dark crimson-tinted stone slabs with faint carved runes, thin dark red cracks, a few dried blood stains and small red crystals. Low contrast and dark so characters stand out on top. Deep red moonlight tint.
Must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no altar, no characters, no vignette, no border, no text, no watermark. Square image.
```

## 19. 吸血鬼伯爵（Boss，id: boss7）

```text
A single pixel art boss sprite for a graveyard survivor game: an elegant vampire count, tall and slender, very pale skin, slicked-back black hair, glowing red eyes, a high-collared black cape with a blood-red lining spread out behind him, dark Victorian noble clothes with a red jewel brooch, long clawed fingers, small bats circling him.
16-bit SNES era pixel art game sprite, same pixel size, dark outline and palette style as the attached wizard reference image, crisp hard-edged pixels, no anti-aliasing, top-down 3/4 front view, facing RIGHT, light from the top-left.
One character only, centered, filling about 80% of the image height, nothing touching the edges.
Perfectly flat solid magenta #FF00FF background, no gradient, no shadow, no ground, no text, no watermark, no checkerboard.
```

## 20. 守墓者之門地面（地面，id: ground8）

```text
A seamless tileable top-down pixel art ground texture for an ancient stone plaza in front of a graveyard gate at night, 16-bit SNES era style, viewed straight from above with no perspective.
Large weathered grey flagstones with worn engraved circular patterns, moss between the stones, faint glowing cyan rune lines in a few cracks. Low contrast and dark so characters stand out on top. Cold blue moonlight tint.
Must tile seamlessly on all four edges. Even, uniform distribution, no big focal objects, no gate, no characters, no vignette, no border, no text, no watermark. Square image.
```
