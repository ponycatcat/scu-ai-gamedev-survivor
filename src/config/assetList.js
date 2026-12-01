// 正式素材清單：由 config/asset-manifest.json 提供（只登記實際存在的檔案）。
// 清單內沒有的貼圖，會使用 src/systems/textures.js 產生的暫用圖形。
import manifest from '../../config/asset-manifest.json';

export const ASSETS = {
  images: manifest.images || [],
  sheets: manifest.sheets || [],
};

// 特效動畫的預設顯示方式（縮放、錨點、混合模式），key 為動畫名稱
export const FX_DEFAULTS = Object.fromEntries(
  ASSETS.sheets.filter((s) => s.anim).map((s) => [s.anim, { scale: s.scale ?? 1, origin: s.origin ?? [0.5, 0.5], blend: s.blend ?? 'NORMAL' }]),
);
