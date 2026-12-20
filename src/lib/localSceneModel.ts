import {
  type CuratedPalette,
  type SemanticSceneMatch,
} from './artwork';

export type LocalModelStatus = 'idle' | 'loading' | 'ready' | 'error';

type ExtractorFn = (
  text: string | string[],
  options: { pooling: 'mean'; normalize: boolean }
) => Promise<{ tolist: () => number[][] | number[]; data?: Float32Array }>;

interface ConceptEntry extends CuratedPalette {
  anchor: string; // concise 1-3 word concept phrase for high embedding accuracy
  aliases?: string[];
}

// Crisp, vivid, true-to-life semantic color anchors (no muddy dark-brown defaults).
// Concise anchor phrasing lets all-MiniLM-L6-v2 match concrete objects & scenes accurately.
const SCENE_CONCEPTS: ConceptEntry[] = [
  // Vivid greens / plants
  { name: 'Fresh Grass', mood: 'Botanical', anchor: 'grass lawn green field', aliases: ['grass', 'lawn', 'turf', 'meadow', 'clover'], colors: ['#14532d', '#1f8a3b', '#56c14f', '#c9f089'], description: 'fresh green grass lawn meadow', preferredStyles: ['Silk', 'Dune'] },
  { name: 'Matcha Leaf', mood: 'Botanical', anchor: 'matcha green tea leaf', aliases: ['matcha', 'tea', 'pistachio'], colors: ['#244225', '#4c7c3e', '#8db85e', '#dfebb0'], description: 'matcha green tea soft botanical', preferredStyles: ['Cloud', 'Silk'] },
  { name: 'Pine Forest', mood: 'Botanical', anchor: 'pine forest woods trees', aliases: ['forest', 'woods', 'pine', 'tree', 'cedar', 'moss'], colors: ['#0a291a', '#165236', '#2e8b57', '#a8deb8'], description: 'deep pine forest woods', preferredStyles: ['Aurora', 'Silk'] },
  { name: 'Emerald Jungle', mood: 'Botanical', anchor: 'tropical jungle rainforest emerald', aliases: ['jungle', 'rainforest', 'emerald', 'jade', 'fern'], colors: ['#062e26', '#0d6e55', '#1eb382', '#9af0cc'], description: 'emerald jungle rainforest', preferredStyles: ['Vortex', 'Silk'] },
  { name: 'Fresh Mint', mood: 'Botanical', anchor: 'mint fresh cool light green', aliases: ['mint', 'eucalyptus', 'spearmint'], colors: ['#0f3d35', '#1f8a75', '#63d9bc', '#d4faef'], description: 'fresh cool mint green', preferredStyles: ['Cloud', 'Aurora'] },
  { name: 'Neon Lime', mood: 'Botanical', anchor: 'lime bright green cactus', aliases: ['lime', 'avocado', 'cactus', 'kiwi'], colors: ['#1d4d11', '#4aa31d', '#9ee02b', '#e7fc9c'], description: 'bright lime green', preferredStyles: ['Chrome', 'Silk'] },

  // Fruits & juicy pinks / reds
  { name: 'Watermelon', mood: 'Velvet', anchor: 'watermelon fruit pink red green', aliases: ['watermelon', 'watermelons', 'melon'], colors: ['#166534', '#2eb864', '#f43f5e', '#fecdd3'], description: 'juicy watermelon pink red green rind', preferredStyles: ['Silk', 'Aurora'] },
  { name: 'Strawberry', mood: 'Velvet', anchor: 'strawberry ripe red berry fruit', aliases: ['strawberry', 'strawberries', 'raspberry', 'cherry', 'cherries'], colors: ['#590d22', '#b91c3a', '#f24c68', '#ffc2cc'], description: 'ripe red strawberry berry', preferredStyles: ['Silk', 'Dune'] },
  { name: 'Sakura Petal', mood: 'Velvet', anchor: 'cherry blossom pink flower petal', aliases: ['sakura', 'blossom', 'pink', 'pastel pink', 'bubblegum', 'cotton candy'], colors: ['#521d38', '#b84f78', '#f29cb8', '#ffe4ee'], description: 'soft pink cherry blossom petals', preferredStyles: ['Cloud', 'Silk'] },
  { name: 'Rose Velvet', mood: 'Velvet', anchor: 'rose flower magenta pink red', aliases: ['rose', 'roses', 'floral', 'petal', 'flamingo'], colors: ['#3d0c24', '#9e2050', '#e05380', '#fcc5d4'], description: 'rose flower velvet pink', preferredStyles: ['Silk', 'Chrome'] },
  { name: 'Crimson Flame', mood: 'Velvet', anchor: 'crimson blood ruby dark red', aliases: ['red', 'crimson', 'ruby', 'blood', 'wine', 'burgundy', 'velvet'], colors: ['#2b0710', '#7a1026', '#d62845', '#f79da8'], description: 'deep crimson ruby red', preferredStyles: ['Chrome', 'Vortex'] },
  { name: 'Peach Coral', mood: 'Amber', anchor: 'peach coral apricot fruit warm', aliases: ['peach', 'apricot', 'coral', 'salmon', 'guava', 'nectarine'], colors: ['#591d1c', '#c94e43', '#f58b67', '#ffdcc4'], description: 'warm peach coral apricot', preferredStyles: ['Silk', 'Cloud'] },

  // Yellows & oranges
  { name: 'Ripe Banana', mood: 'Solar', anchor: 'banana yellow bright lemon fruit', aliases: ['banana', 'bananas', 'lemon', 'yellow', 'citrus', 'pineapple'], colors: ['#5c4707', '#c49d0e', '#f5d42c', '#fff6b3'], description: 'bright yellow banana lemon', preferredStyles: ['Silk', 'Cloud'] },
  { name: 'Honey Gold', mood: 'Solar', anchor: 'honey gold sunflower warm yellow', aliases: ['honey', 'gold', 'golden', 'sunflower', 'butter', 'wheat', 'sun'], colors: ['#4a2e06', '#a86c0d', '#ebaa28', '#ffebb0'], description: 'warm golden honey sunflower', preferredStyles: ['Aurora', 'Silk'] },
  { name: 'Tangerine', mood: 'Amber', anchor: 'orange tangerine mango citrus fruit', aliases: ['orange', 'tangerine', 'mango', 'mandarin', 'marigold', 'pumpkin'], colors: ['#521d08', '#c44b0c', '#fa8420', '#ffd89e'], description: 'bright orange tangerine citrus', preferredStyles: ['Silk', 'Dune'] },
  { name: 'Campfire Ember', mood: 'Amber', anchor: 'fire flame lava ember volcano', aliases: ['fire', 'flame', 'lava', 'ember', 'volcano', 'campfire', 'bonfire', 'spark'], colors: ['#240905', '#8a1c0b', '#f2571b', '#ffd782'], description: 'bright burning fire flame lava', preferredStyles: ['Vortex', 'Chrome'] },
  { name: 'Desert Canyon', mood: 'Amber', anchor: 'desert sand dune canyon terracotta', aliases: ['desert', 'sand', 'dune', 'dunes', 'canyon', 'terracotta', 'sahara', 'clay'], colors: ['#3b1b12', '#944327', '#db804b', '#f7d8b5'], description: 'warm desert sand dune canyon', preferredStyles: ['Dune', 'Silk'] },
  { name: 'Autumn Rust', mood: 'Amber', anchor: 'autumn fall leaves maple copper', aliases: ['autumn', 'fall', 'maple', 'copper', 'rust', 'cinnamon'], colors: ['#2e110c', '#822e19', '#cf642b', '#f5c798'], description: 'warm autumn leaves copper rust', preferredStyles: ['Aurora', 'Dune'] },

  // Blues / skies / oceans
  { name: 'Clear Sky', mood: 'Coastal', anchor: 'blue sky daylight white cloud', aliases: ['sky', 'clouds', 'cloud', 'daylight', 'air', 'breeze', 'heaven'], colors: ['#123c69', '#2b7cc9', '#75b8f2', '#e8f4ff'], description: 'clear blue sky soft clouds', preferredStyles: ['Cloud', 'Aurora'] },
  { name: 'Tropical Lagoon', mood: 'Coastal', anchor: 'turquoise lagoon tropical pool water', aliases: ['lagoon', 'pool', 'aqua', 'turquoise', 'cyan', 'summer water', 'reef'], colors: ['#083847', '#0e7c94', '#2bc7d9', '#baf7fc'], description: 'bright turquoise tropical water', preferredStyles: ['Silk', 'Chrome'] },
  { name: 'Deep Ocean', mood: 'Coastal', anchor: 'deep ocean sea water waves', aliases: ['ocean', 'sea', 'wave', 'waves', 'water', 'marine', 'underwater', 'blue'], colors: ['#061b2e', '#0c4d7a', '#1f8fc2', '#9be2f0'], description: 'deep blue ocean sea water', preferredStyles: ['Silk', 'Dune'] },
  { name: 'Atlantic Fog', mood: 'Coastal', anchor: 'foggy coast overcast beach grey blue', aliases: ['fog', 'mist', 'coastal', 'harbor', 'lighthouse', 'rainy sea'], colors: ['#172836', '#335369', '#6e94a6', '#d8e6ea'], description: 'foggy cool coastal mist', preferredStyles: ['Cloud', 'Aurora'] },
  { name: 'Cobalt Night', mood: 'Nocturne', anchor: 'midnight blue night harbor navy', aliases: ['navy', 'cobalt', 'midnight', 'night', 'indigo'], colors: ['#070f2b', '#142d78', '#396ce0', '#a6c4ff'], description: 'deep midnight cobalt blue', preferredStyles: ['Silk', 'Aurora'] },
  { name: 'Silver Moon', mood: 'Nocturne', anchor: 'moon moonlight silver lunar sky', aliases: ['moon', 'moonlight', 'lunar', 'crescent', 'full moon'], colors: ['#0d121c', '#28364f', '#899bb5', '#edf1f7'], description: 'quiet silver moon glow', preferredStyles: ['Cloud', 'Aurora'] },

  // Ice / snow / neutrals
  { name: 'Glacier Ice', mood: 'Glacial', anchor: 'snow ice winter glacier frost arctic', aliases: ['snow', 'ice', 'frost', 'winter', 'arctic', 'glacier', 'cold'], colors: ['#182d42', '#427396', '#91c4e3', '#eef8ff'], description: 'crisp white snow arctic ice', preferredStyles: ['Chrome', 'Cloud'] },
  { name: 'Nordic Aurora', mood: 'Glacial', anchor: 'aurora borealis northern lights night', aliases: ['aurora', 'northern lights', 'iceland'], colors: ['#061821', '#0e525c', '#29cc9e', '#b8ffe6'], description: 'northern lights green teal sky', preferredStyles: ['Aurora', 'Silk'] },
  { name: 'Silver Mist', mood: 'Glacial', anchor: 'silver grey chrome steel concrete', aliases: ['silver', 'grey', 'gray', 'chrome', 'steel', 'metal', 'concrete', 'monochrome', 'white'], colors: ['#1f242b', '#4d5866', '#99a8b8', '#eff2f5'], description: 'minimal silver monochrome grey', preferredStyles: ['Chrome', 'Cloud'] },
  { name: 'Storm Slate', mood: 'Glacial', anchor: 'storm thunder dark clouds rain', aliases: ['storm', 'thunder', 'lightning', 'rain', 'overcast', 'gloom'], colors: ['#11161f', '#273647', '#536e8a', '#b9cad9'], description: 'stormy dark slate rain clouds', preferredStyles: ['Aurora', 'Dune'] },
  { name: 'Warm Linen', mood: 'Solar', anchor: 'cream beige linen paper ivory', aliases: ['cream', 'beige', 'linen', 'ivory', 'paper', 'minimal', 'warm white', 'vanilla'], colors: ['#4a3f30', '#9c8669', '#d6c3a5', '#f7f0e3'], description: 'warm cream linen paper', preferredStyles: ['Cloud', 'Silk'] },
  { name: 'Espresso Bean', mood: 'Amber', anchor: 'coffee espresso chocolate brown cocoa', aliases: ['coffee', 'espresso', 'chocolate', 'cocoa', 'brown', 'latte', 'mocha', 'wood', 'walnut'], colors: ['#1f120b', '#522f1c', '#99603e', '#e0bfa6'], description: 'rich warm brown coffee chocolate', preferredStyles: ['Silk', 'Dune'] },
  { name: 'Obsidian Ink', mood: 'Nocturne', anchor: 'black dark charcoal shadow void ink', aliases: ['black', 'obsidian', 'void', 'charcoal', 'shadow', 'ink', 'noir'], colors: ['#09090b', '#1c1d24', '#3f424e', '#8e929e'], description: 'deep black obsidian charcoal', preferredStyles: ['Chrome', 'Silk'] },

  // Purples / neon / dusk / space
  { name: 'Soft Lavender', mood: 'Dusk', anchor: 'lavender lilac purple pastel flower', aliases: ['lavender', 'lilac', 'wisteria', 'pastel purple'], colors: ['#2c1d4a', '#66489e', '#aa8fe0', '#ece3ff'], description: 'soft pastel lavender lilac purple', preferredStyles: ['Cloud', 'Silk'] },
  { name: 'Royal Grape', mood: 'Dusk', anchor: 'purple grape plum amethyst violet', aliases: ['purple', 'grape', 'plum', 'amethyst', 'violet', 'eggplant', 'blueberry'], colors: ['#1f0b36', '#561f8a', '#984cd9', '#dfb8ff'], description: 'rich violet purple grape', preferredStyles: ['Silk', 'Vortex'] },
  { name: 'Golden Sunset', mood: 'Dusk', anchor: 'sunset dusk orange pink sky horizon', aliases: ['sunset', 'sunrise', 'dawn', 'dusk', 'twilight', 'golden hour', 'horizon'], colors: ['#291336', '#912e58', '#eb7544', '#ffe0a3'], description: 'warm orange pink purple sunset', preferredStyles: ['Aurora', 'Silk'] },
  { name: 'Neon Rain', mood: 'Nocturne', anchor: 'neon cyberpunk tokyo city magenta cyan', aliases: ['neon', 'cyberpunk', 'tokyo', 'synthwave', 'vaporwave', 'electric', 'arcade'], colors: ['#0d0624', '#261d7a', '#d92694', '#38e8f5'], description: 'vibrant magenta cyan neon city', preferredStyles: ['Chrome', 'Silk'] },
  { name: 'Deep Cosmos', mood: 'Nocturne', anchor: 'space galaxy cosmos nebula stars', aliases: ['space', 'galaxy', 'cosmos', 'nebula', 'universe', 'orbit', 'astro'], colors: ['#08061a', '#1d1c5e', '#6c3fd4', '#c2b5ff'], description: 'deep indigo purple galaxy space', preferredStyles: ['Vortex', 'Chrome'] },
];

let extractorPromise: Promise<ExtractorFn> | null = null;
let cachedExtractor: ExtractorFn | null = null;
let conceptEmbeddings: number[][] | null = null;
let currentStatus: LocalModelStatus = 'idle';

function toVector(output: { tolist: () => number[][] | number[] }): number[] {
  const list = output.tolist();
  if (Array.isArray(list[0])) {
    return list[0] as number[];
  }
  return list as number[];
}

function dot(a: number[], b: number[]): number {
  let sum = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) sum += a[i] * b[i];
  return sum;
}

function dominantHueOfHex(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return 0;
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return h * 360;
}

function hueDistance(a: number, b: number): number {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}

function deriveShaderHints(text: string): {
  warpDelta: number;
  turbulenceDelta: number;
  swirlOverride?: number;
  sharpnessDelta: number;
} {
  const q = text.toLowerCase();
  let warpDelta = 0;
  let turbulenceDelta = 0;
  let sharpnessDelta = 0;
  let swirlOverride: number | undefined;

  if (/\b(calm|soft|quiet|fog|mist|haze|sleep|peaceful|gentle|pastel|blur|cloud)\b/.test(q)) {
    warpDelta -= 0.35;
    turbulenceDelta -= 0.35;
    sharpnessDelta -= 0.45;
  }

  if (/\b(storm|chaos|wild|wind|fire|volcano|lava|rain|electric|intense|wave|rush)\b/.test(q)) {
    warpDelta += 0.45;
    turbulenceDelta += 0.45;
    sharpnessDelta += 0.2;
  }

  if (/\b(sharp|crisp|glass|crystal|chrome|metal|ice|frozen|neon|laser|liquid)\b/.test(q)) {
    sharpnessDelta += 0.5;
  }

  if (/\b(swirl|spiral|vortex|orbit|galaxy|tunnel|smoke|ripple|twist|whirl)\b/.test(q)) {
    swirlOverride = q.includes('reverse') ? -1.45 : 1.45;
  }

  return { warpDelta, turbulenceDelta, swirlOverride, sharpnessDelta };
}

export function getLocalModelStatus(): LocalModelStatus {
  return currentStatus;
}

export async function loadLocalSceneModel(
  onProgress?: (percent: number) => void
): Promise<boolean> {
  if (cachedExtractor && conceptEmbeddings) {
    currentStatus = 'ready';
    onProgress?.(100);
    return true;
  }

  if (extractorPromise) {
    try {
      await extractorPromise;
      return currentStatus === 'ready';
    } catch {
      return false;
    }
  }

  currentStatus = 'loading';
  const fileProgress = new Map<string, number>();

  extractorPromise = (async () => {
    const transformers = await import('@huggingface/transformers');
    transformers.env.allowLocalModels = false;
    transformers.env.useBrowserCache = true;

    const extractor = (await transformers.pipeline(
      'feature-extraction',
      'Xenova/all-MiniLM-L6-v2',
      {
        dtype: 'q8',
        progress_callback: (info: {
          status?: string;
          file?: string;
          progress?: number;
        }) => {
          if (info.file && typeof info.progress === 'number') {
            fileProgress.set(info.file, info.progress);
            const vals = Array.from(fileProgress.values());
            const avg = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);
            onProgress?.(Math.min(96, Math.round(avg)));
          }
        },
      }
    )) as unknown as ExtractorFn;

    // Precompute vectors using short crisp anchors for high semantic accuracy
    const vectors: number[][] = [];
    for (const c of SCENE_CONCEPTS) {
      const out = await extractor(c.anchor, {
        pooling: 'mean',
        normalize: true,
      });
      vectors.push(toVector(out));
    }

    cachedExtractor = extractor;
    conceptEmbeddings = vectors;
    currentStatus = 'ready';
    onProgress?.(100);
    return extractor;
  })();

  try {
    await extractorPromise;
    return true;
  } catch {
    currentStatus = 'error';
    extractorPromise = null;
    return false;
  }
}

export async function matchSceneLocally(
  sceneText: string
): Promise<SemanticSceneMatch | null> {
  const clean = sceneText.trim();
  if (!clean) return null;
  const qLower = clean.toLowerCase();
  const hints = deriveShaderHints(clean);

  // 1. Direct alias match gives instant pinpoint accuracy for exact everyday nouns (e.g. "grass", "watermelon")
  for (const concept of SCENE_CONCEPTS) {
    if (
      concept.aliases?.some(
        (alias) =>
          qLower === alias ||
          (alias.length >= 3 && new RegExp(`\\b${alias}\\b`).test(qLower))
      )
    ) {
      return {
        paletteA: concept,
        paletteB: concept,
        blendWeight: 0,
        ...hints,
      };
    }
  }

  if (!cachedExtractor || !conceptEmbeddings) return null;

  // 2. Semantic embedding cosine similarity via local all-MiniLM-L6-v2
  const out = await cachedExtractor(clean, {
    pooling: 'mean',
    normalize: true,
  });
  const queryVec = toVector(out);

  const scored: Array<{ concept: ConceptEntry; score: number }> =
    SCENE_CONCEPTS.map((concept, i) => ({
      concept,
      score: dot(queryVec, conceptEmbeddings![i]),
    }));

  scored.sort((a, b) => b.score - a.score);
  const top = scored[0];
  const runner = scored[1] ?? top;

  // Only blend with runner-up if their dominant hues are analogous (<= 65° apart)
  // so opposite colors like pink + green or blue + orange NEVER average into muddy brown.
  const h1 = dominantHueOfHex(top.concept.colors[2]);
  const h2 = dominantHueOfHex(runner.concept.colors[2]);
  const huesClose = hueDistance(h1, h2) <= 65;
  const gap = Math.max(0, top.score - runner.score);
  const blendWeight =
    huesClose && runner.score > 0.32
      ? Math.max(0, Math.min(0.32, (0.09 - gap) * 3.0))
      : 0;

  return {
    paletteA: top.concept,
    paletteB: runner.concept,
    blendWeight,
    ...hints,
  };
}
