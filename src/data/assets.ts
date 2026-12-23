// All imagery is official Apple media – see public/images/iphone-16/manifest.json for source URLs.
// Relative paths so the page works from any base.
const BASE = "./images/iphone-16";

export const img = (path: string) => `${BASE}/${path}`;

export interface SequenceDef {
  /** folder under frames/ for desktop frames */
  dir: string;
  /** folder under frames/ for mobile frames */
  smDir: string;
  count: number;
  /** native aspect ratio (w / h) */
  ratio: number;
}

export const frameUrl = (dir: string, n: number) =>
  `${BASE}/frames/${dir}/frame_${String(n).padStart(4, "0")}.webp`;

export const sequenceUrls = (def: SequenceDef, small: boolean) =>
  Array.from({ length: def.count }, (_, i) => frameUrl(small ? def.smDir : def.dir, i + 1));

/** Apple hero animation (alpha WebP) – two iPhone 16 in ultramarine, 60 frames */
export const HERO_SEQ: SequenceDef = { dir: "hero", smDir: "hero-sm", count: 60, ratio: 1278 / 370 };
/** Apple "Camera Control" animation – 76 frames */
export const CAMERA_SEQ: SequenceDef = { dir: "camera", smDir: "camera-sm", count: 76, ratio: 1.6 };
/** Apple "A18 chip" animation – 91 frames */
export const PERFORMANCE_SEQ: SequenceDef = {
  dir: "performance",
  smDir: "performance-sm",
  count: 91,
  ratio: 1.6,
};

export const IMAGES = {
  sideAngle: img("product/side-angle.webp"),
  finishLineup: img("product/finish-lineup.webp"),
  twoPhones: img("product/two-phones.webp"),
  angledDisplay: img("product/angled-display.webp"),
  storeLineup: img("product/store-lineup.webp"),
  appleIntelligence: img("features/apple-intelligence.webp"),
  genmoji: img("features/genmoji.webp"),
  cameraControl1: img("features/camera-control-01.webp"),
  cameraControl2: img("features/camera-control-02.webp"),
  photographicStyles: img("features/photographic-styles.webp"),
  fusion1: img("lifestyle/fusion-1x-01.webp"),
  fusion2: img("lifestyle/fusion-1x-02.webp"),
  fusion3: img("lifestyle/fusion-1x-03.webp"),
  telephoto: img("lifestyle/telephoto-2x.webp"),
  ultraWide1: img("lifestyle/ultra-wide-01.webp"),
  ultraWide2: img("lifestyle/ultra-wide-02.webp"),
  macro: img("lifestyle/macro.webp"),
} as const;
