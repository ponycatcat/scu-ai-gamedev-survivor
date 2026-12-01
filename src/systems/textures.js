// 暫用素材：在正式圖片到位前，用程式繪製的幾何圖形產生貼圖。
// 若 BootScene 已載入同名的正式圖片，這裡會跳過該貼圖。

function make(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  draw(g, w, h);
  g.generateTexture(key, w, h);
  g.destroy();
}

export function createPlaceholderTextures(scene) {
  // 玩家：深藍斗篷法師
  make(scene, 'player', 32, 40, (g) => {
    g.fillStyle(0x1d2b5e).fillTriangle(16, 2, 4, 18, 28, 18); // 帽子
    g.fillStyle(0x2c3f86).fillRect(7, 16, 18, 20); // 斗篷
    g.fillStyle(0xf1d2b4).fillRect(11, 18, 10, 7); // 臉
    g.fillStyle(0x0b0d14).fillRect(13, 20, 2, 2).fillRect(18, 20, 2, 2);
    g.fillStyle(0x8a5a2b).fillRect(26, 10, 3, 28); // 法杖
    g.fillStyle(0x9ff3ff).fillCircle(27, 9, 4);
  });
  // 屍鬼
  make(scene, 'ghoul', 28, 32, (g) => {
    g.fillStyle(0x4f6b3a).fillRoundedRect(4, 4, 20, 26, 4);
    g.fillStyle(0x2c3d20).fillRect(4, 22, 20, 8);
    g.fillStyle(0xd4ff5c).fillRect(9, 10, 3, 3).fillRect(16, 10, 3, 3);
    g.fillStyle(0x6d8b4f).fillRect(0, 12, 5, 4).fillRect(23, 12, 5, 4);
  });
  // 吸血蝙蝠
  make(scene, 'bat', 28, 18, (g) => {
    g.fillStyle(0x5a2a6e).fillTriangle(0, 4, 12, 8, 6, 16).fillTriangle(28, 4, 16, 8, 22, 16);
    g.fillStyle(0x3a1648).fillCircle(14, 9, 6);
    g.fillStyle(0xff4a6a).fillRect(11, 7, 2, 2).fillRect(15, 7, 2, 2);
  });
  // 骷髏弓手
  make(scene, 'archer', 28, 34, (g) => {
    g.fillStyle(0xe8e2cf).fillCircle(14, 8, 7);
    g.fillStyle(0x0b0d14).fillRect(10, 6, 3, 3).fillRect(15, 6, 3, 3);
    g.fillStyle(0xd6cfb8).fillRect(11, 15, 6, 12).fillRect(8, 17, 12, 2).fillRect(8, 21, 12, 2);
    g.fillStyle(0xd6cfb8).fillRect(10, 27, 2, 7).fillRect(16, 27, 2, 7);
    g.lineStyle(2, 0x8a5a2b).beginPath().arc(23, 18, 9, -1.3, 1.3).strokePath();
  });
  // 巨型守墓石像（Boss）
  make(scene, 'boss', 120, 140, (g) => {
    g.fillStyle(0x4a4f5c).fillRoundedRect(20, 30, 80, 80, 10); // 身體
    g.fillStyle(0x5c6270).fillRoundedRect(35, 4, 50, 38, 8); // 頭
    g.fillStyle(0x3a3e48).fillRoundedRect(0, 40, 26, 62, 8).fillRoundedRect(94, 40, 26, 62, 8); // 手臂
    g.fillStyle(0x3a3e48).fillRect(30, 108, 24, 30).fillRect(66, 108, 24, 30); // 腿
    g.fillStyle(0x7cf7ff).fillRect(46, 18, 8, 6).fillRect(66, 18, 8, 6); // 眼
    g.lineStyle(3, 0x7cf7ff, 0.9).beginPath().moveTo(55, 40).lineTo(62, 62).lineTo(52, 78).lineTo(64, 100).strokePath();
  });
  make(scene, 'fireball', 16, 16, (g) => {
    g.fillStyle(0xff5a1f).fillCircle(8, 8, 7);
    g.fillStyle(0xffc23a).fillCircle(8, 8, 4);
    g.fillStyle(0xfff3c0).fillCircle(8, 8, 2);
  });
  make(scene, 'ice', 18, 8, (g) => {
    g.fillStyle(0x7fdcff).fillTriangle(0, 1, 18, 4, 0, 7);
    g.fillStyle(0xe6fbff).fillTriangle(2, 3, 14, 4, 2, 5);
  });
  make(scene, 'orb', 16, 16, (g) => {
    g.fillStyle(0xffe58a, 0.35).fillCircle(8, 8, 8);
    g.fillStyle(0xfff6c8).fillCircle(8, 8, 5);
    g.fillStyle(0xffffff).fillCircle(8, 8, 2);
  });
  make(scene, 'arrow', 18, 6, (g) => {
    g.fillStyle(0xe8e2cf).fillRect(0, 2, 14, 2);
    g.fillStyle(0xc9c1a6).fillTriangle(12, 0, 18, 3, 12, 6);
  });
  make(scene, 'rock', 28, 24, (g) => {
    g.fillStyle(0x5c6270).fillRoundedRect(1, 2, 26, 20, 6);
    g.fillStyle(0x7a8190).fillRoundedRect(4, 4, 12, 7, 3);
  });
  const gem = (key, c1, c2, s) =>
    make(scene, key, s, s, (g) => {
      g.fillStyle(c1).fillTriangle(s / 2, 0, s, s / 2, s / 2, s).fillTriangle(s / 2, 0, 0, s / 2, s / 2, s);
      g.fillStyle(c2).fillTriangle(s / 2, 2, s - 3, s / 2, s / 2, s / 2).fillTriangle(s / 2, 2, 3, s / 2, s / 2, s / 2);
    });
  gem('gem_s', 0x3aa6ff, 0xbfe6ff, 10);
  gem('gem_m', 0x45e08a, 0xc9ffd9, 12);
  gem('gem_l', 0xff4f7a, 0xffc9d6, 16);
  make(scene, 'heart', 14, 12, (g) => {
    g.fillStyle(0xff4f6a).fillCircle(4, 4, 4).fillCircle(10, 4, 4).fillTriangle(0, 5, 14, 5, 7, 12);
    g.fillStyle(0xffc2cc).fillRect(3, 2, 2, 2);
  });
  make(scene, 'bolt', 16, 22, (g) => {
    g.fillStyle(0xfff27a).fillTriangle(10, 0, 2, 12, 8, 12).fillTriangle(8, 10, 14, 10, 5, 22);
    g.fillStyle(0xffffff).fillTriangle(9, 2, 5, 10, 8, 10);
  });
  // Boss 彈幕與投擲物
  const orbShot = (key, outer, inner, core) =>
    make(scene, key, 14, 14, (g) => {
      g.fillStyle(outer, 0.5).fillCircle(7, 7, 7);
      g.fillStyle(inner).fillCircle(7, 7, 5);
      g.fillStyle(core).fillCircle(7, 7, 2);
    });
  orbShot('bshot_dark', 0x5e3290, 0xa970e0, 0xf0d8ff);
  orbShot('bshot_blood', 0x6a101c, 0xd42a30, 0xffc0b0);
  make(scene, 'bshot_sonic', 16, 16, (g) => {
    g.lineStyle(3, 0xb455d6, 0.9).strokeCircle(8, 8, 6);
    g.lineStyle(1, 0xffd2f6, 1).strokeCircle(8, 8, 6);
  });
  make(scene, 'bshot_bone', 18, 8, (g) => {
    g.fillStyle(0xe8e2cf).fillRect(3, 3, 12, 2).fillCircle(3, 2, 2).fillCircle(3, 6, 2).fillCircle(15, 2, 2).fillCircle(15, 6, 2);
  });
  make(scene, 'mud', 22, 18, (g) => {
    g.fillStyle(0x4a3424).fillEllipse(11, 10, 20, 15);
    g.fillStyle(0x6e5038).fillEllipse(8, 7, 9, 6);
  });
  make(scene, 'poisonball', 18, 18, (g) => {
    g.fillStyle(0x3f8a1e, 0.6).fillCircle(9, 9, 9);
    g.fillStyle(0x6cb82a).fillCircle(9, 9, 6);
    g.fillStyle(0xe0ff8a).fillCircle(7, 7, 2);
  });
  make(scene, 'spark', 4, 4, (g) => g.fillStyle(0xffffff).fillRect(0, 0, 4, 4));
  make(scene, 'shadow', 32, 10, (g) => g.fillStyle(0x000000, 0.35).fillEllipse(16, 5, 30, 9));

  // 地面：墓園草地與石板
  make(scene, 'ground', 128, 128, (g) => {
    g.fillStyle(0x1a2119).fillRect(0, 0, 128, 128);
    const rnd = mulberryLocal(7);
    for (let i = 0; i < 140; i++) {
      g.fillStyle(rnd() < 0.5 ? 0x222b20 : 0x151b14).fillRect(Math.floor(rnd() * 128), Math.floor(rnd() * 128), 2, 2);
    }
    g.fillStyle(0x262a2e).fillRect(70, 80, 26, 16).fillRect(98, 80, 22, 16).fillRect(80, 98, 30, 14);
    g.fillStyle(0x2f3439).fillRect(72, 82, 22, 2).fillRect(100, 82, 18, 2).fillRect(82, 100, 26, 2);
  });
  // 裝飾
  make(scene, 'tomb', 26, 34, (g) => {
    g.fillStyle(0x52575f).fillRoundedRect(2, 2, 22, 30, { tl: 10, tr: 10, bl: 0, br: 0 });
    g.fillStyle(0x3d4148).fillRect(2, 26, 22, 6);
    g.fillStyle(0x3d4148).fillRect(11, 8, 4, 12).fillRect(7, 12, 12, 3);
  });
  make(scene, 'cross', 22, 34, (g) => {
    g.fillStyle(0x5c5248).fillRect(8, 2, 6, 30).fillRect(1, 9, 20, 6);
    g.fillStyle(0x3d362f).fillRect(8, 26, 6, 6);
  });
  make(scene, 'deadtree', 48, 64, (g) => {
    g.lineStyle(5, 0x2b2320).beginPath().moveTo(24, 64).lineTo(24, 30).lineTo(12, 14).strokePath();
    g.lineStyle(4, 0x2b2320).beginPath().moveTo(24, 36).lineTo(38, 18).lineTo(44, 20).strokePath();
    g.lineStyle(3, 0x2b2320).beginPath().moveTo(24, 30).lineTo(26, 6).strokePath();
  });
  make(scene, 'wisp', 12, 16, (g) => {
    g.fillStyle(0x6dffd6, 0.35).fillCircle(6, 9, 6);
    g.fillStyle(0xb9fff0).fillCircle(6, 10, 3);
  });
}

function mulberryLocal(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
