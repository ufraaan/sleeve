export type ArtStyle = 'Silk' | 'Aurora' | 'Vortex' | 'Dune' | 'Cloud' | 'Chrome';

export type CornerPreset = 'sharp' | 'rounded' | 'soft';

export type MoodLabel =
  | 'Nocturne'
  | 'Coastal'
  | 'Amber'
  | 'Botanical'
  | 'Glacial'
  | 'Velvet'
  | 'Solar'
  | 'Dusk';

export interface ArtworkPalette {
  name: string;
  base: string;
  colors: [string, string, string, string];
  accent: string;
}

export interface ShaderParams {
  warp: number;       // 0.6 .. 2.8
  turbulence: number; // 0.8 .. 2.6
  swirl: number;      // -1.8 .. 1.8
  sharpness: number;  // 0.6 .. 2.4
  scale: number;      // 1.1 .. 2.6
  angle: number;      // radians
  originX: number;    // 0.15 .. 0.85
  originY: number;    // 0.15 .. 0.85
  offsetX: number;
  offsetY: number;
}

export interface ArtworkSpec {
  seedText: string;
  hash: number;
  hashCode: string;
  style: ArtStyle;
  mood: MoodLabel;
  palette: ArtworkPalette;
  shader: ShaderParams;
  keyNote: number;
}

export const ART_STYLES: ArtStyle[] = [
  'Silk',
  'Aurora',
  'Vortex',
  'Dune',
  'Cloud',
  'Chrome',
];

export interface CuratedPalette {
  name: string;
  mood: MoodLabel;
  colors: [string, string, string, string];
  description: string;
  preferredStyles?: ArtStyle[];
}

// Art-directed palettes (deep anchor -> rich primary -> fluid mid -> luminous highlight)
// Crafted for smooth domain-warped shader blends with zero muddy midtones.
export const CURATED_PALETTES: CuratedPalette[] = [
  // Nocturne
  {
    name: 'Cobalt Harbor',
    mood: 'Nocturne',
    colors: ['#080B18', '#142B6F', '#3B6FD4', '#E8B87D'],
    description: 'midnight harbor dock blue water distant warm sodium streetlight reflection dark calm night',
    preferredStyles: ['Silk', 'Aurora'],
  },
  {
    name: 'Deep Meridian',
    mood: 'Nocturne',
    colors: ['#090A14', '#1D2258', '#4F46A5', '#A9BCEB'],
    description: 'deep space starfield cosmos indigo night sky moonlight quiet galaxy orbit',
    preferredStyles: ['Vortex', 'Chrome'],
  },
  {
    name: 'Slate Observatory',
    mood: 'Nocturne',
    colors: ['#0A0D16', '#162840', '#2E5B7B', '#C2D8E6'],
    description: 'mountain observatory dark slate night rain storm overcast twilight cool steel',
    preferredStyles: ['Aurora', 'Cloud'],
  },
  {
    name: 'Ink & Sodium',
    mood: 'Nocturne',
    colors: ['#0D0B14', '#261C4A', '#6B3FA0', '#F0A868'],
    description: 'rainy city street late night purple neon glowing warm window alley urban dusk',
    preferredStyles: ['Silk', 'Vortex'],
  },
  {
    name: 'Silver Moon',
    mood: 'Nocturne',
    colors: ['#0C101A', '#26334A', '#7C8FA8', '#E9EEF5'],
    description: 'quiet silver moon moonlight slate night sky pale lunar glow craters dark calm',
    preferredStyles: ['Cloud', 'Aurora'],
  },
  {
    name: 'Neon Rain',
    mood: 'Dusk',
    colors: ['#080814', '#1A245E', '#A12A7C', '#5CE1E6'],
    description: 'rainy cyberpunk tokyo alley neon signs magenta cyan puddle reflection midnight city',
    preferredStyles: ['Chrome', 'Silk'],
  },

  // Coastal
  {
    name: 'Pelagic Drift',
    mood: 'Coastal',
    colors: ['#06161C', '#0C4A5E', '#1F9AA8', '#B8ECE3'],
    description: 'deep ocean sea water turquoise teal submerged abyss calm underwater current',
    preferredStyles: ['Silk', 'Dune'],
  },
  {
    name: 'Atlantic Fog',
    mood: 'Coastal',
    colors: ['#0A151E', '#1D4258', '#4A8296', '#DCE6E2'],
    description: 'foggy coastal morning cold grey blue mist lighthouse shoreline overcast beach',
    preferredStyles: ['Cloud', 'Aurora'],
  },
  {
    name: 'Tidal Glass',
    mood: 'Coastal',
    colors: ['#071824', '#0F4D73', '#2B8FB8', '#9AE1D9'],
    description: 'tropical lagoon clear blue water summer wave reef sunlit shallow sea breeze',
    preferredStyles: ['Chrome', 'Silk'],
  },

  // Amber
  {
    name: 'Burnt Apricot',
    mood: 'Amber',
    colors: ['#1A0B0A', '#6E2417', '#D96B38', '#F6CFA4'],
    description: 'warm desert sunset orange sand canyon terracotta peach dunes dry summer evening',
    preferredStyles: ['Silk', 'Dune'],
  },
  {
    name: 'Tungsten Clay',
    mood: 'Amber',
    colors: ['#191009', '#5E3214', '#C4702B', '#F4D8AE'],
    description: 'cozy cabin fireplace warm wood lamp glow coffee shop interior autumn afternoon',
    preferredStyles: ['Vortex', 'Silk'],
  },
  {
    name: 'Copper Dusk',
    mood: 'Amber',
    colors: ['#1A0E12', '#642828', '#BA5C37', '#F2C08A'],
    description: 'golden hour late sunset copper rust horizon desert road heat mirage warm glow',
    preferredStyles: ['Chrome', 'Dune'],
  },
  {
    name: 'Terracotta Film',
    mood: 'Amber',
    colors: ['#160B0C', '#5C2224', '#B84A39', '#EDC49B'],
    description: 'mediterranean clay rooftops warm vintage analog film afternoon sun italy spain',
    preferredStyles: ['Aurora', 'Cloud'],
  },
  {
    name: 'Campfire Ember',
    mood: 'Amber',
    colors: ['#120806', '#5A1B0E', '#E0531F', '#FFD28A'],
    description: 'burning campfire flames orange embers volcano lava sparks dark intense heat fire',
    preferredStyles: ['Vortex', 'Dune'],
  },

  // Botanical
  {
    name: 'Moss Glass',
    mood: 'Botanical',
    colors: ['#08140F', '#143E2D', '#2D7D58', '#BFE3B4'],
    description: 'mossy green forest greenhouse conservatory botanical leaves humid rain fern garden',
    preferredStyles: ['Aurora', 'Silk'],
  },
  {
    name: 'Cedar Shadow',
    mood: 'Botanical',
    colors: ['#0B140E', '#1E4632', '#528A5B', '#D9C58F'],
    description: 'pine forest sunlit woods sage meadow quiet trail mountain trees peaceful nature',
    preferredStyles: ['Dune', 'Cloud'],
  },
  {
    name: 'Deep Canopy',
    mood: 'Botanical',
    colors: ['#071312', '#103D3A', '#1F7A6E', '#A8D8B9'],
    description: 'dense emerald jungle misty rainforest bamboo waterfall deep green sanctuary',
    preferredStyles: ['Vortex', 'Silk'],
  },

  // Glacial
  {
    name: 'Winter Shortwave',
    mood: 'Glacial',
    colors: ['#0D1117', '#26394D', '#628AA8', '#E1EDF4'],
    description: 'snowy winter mountain morning cold frost crisp air grey blue glacier ice',
    preferredStyles: ['Chrome', 'Aurora'],
  },
  {
    name: 'Silver Mist',
    mood: 'Glacial',
    colors: ['#14181F', '#39485C', '#869CB2', '#EDF1F5'],
    description: 'minimal monochrome silver fog concrete architecture quiet overcast rain glass',
    preferredStyles: ['Cloud', 'Silk'],
  },
  {
    name: 'Frost Dial',
    mood: 'Glacial',
    colors: ['#0A141D', '#1C3F59', '#5A9BB8', '#D7EFF7'],
    description: 'arctic ice cave frozen lake pale cyan snow crystalline winter morning light',
    preferredStyles: ['Dune', 'Chrome'],
  },
  {
    name: 'Nordic Aurora',
    mood: 'Glacial',
    colors: ['#060F16', '#0E3B4A', '#2FB89E', '#B4F2DC'],
    description: 'northern lights green teal glowing night sky arctic iceland snow stars winter magic',
    preferredStyles: ['Aurora', 'Silk'],
  },

  // Velvet
  {
    name: 'Oxblood Velvet',
    mood: 'Velvet',
    colors: ['#14060A', '#561022', '#B52E4A', '#F2B8A6'],
    description: 'deep red velvet theater curtain dark wine candlelit romantic jazz lounge shadow',
    preferredStyles: ['Silk', 'Chrome'],
  },
  {
    name: 'Garnet Signal',
    mood: 'Velvet',
    colors: ['#12080E', '#4A1230', '#A32D58', '#F0A890'],
    description: 'crimson brake lights ruby red glowing night highway moody intense pulse dark rose',
    preferredStyles: ['Vortex', 'Dune'],
  },
  {
    name: 'Rose Noir',
    mood: 'Velvet',
    colors: ['#140910', '#4A1D35', '#9E4B6C', '#EFC9C2'],
    description: 'dusty pink cherry blossom dusk soft floral petals spring twilight gentle romance',
    preferredStyles: ['Cloud', 'Silk'],
  },
  {
    name: 'Sakura Dawn',
    mood: 'Velvet',
    colors: ['#261420', '#8C4363', '#E39BB0', '#FCE3E8'],
    description: 'soft pastel pink cherry blossom morning spring sky airy light petal breeze calm',
    preferredStyles: ['Cloud', 'Silk'],
  },

  // Solar
  {
    name: 'Warm Paper',
    mood: 'Solar',
    colors: ['#1C170E', '#6D5422', '#C9A14A', '#F5E7B8'],
    description: 'linen cream paper warm morning sunlight quiet bedroom studio dusty gold vintage',
    preferredStyles: ['Cloud', 'Silk'],
  },
  {
    name: 'Sunlit Ochre',
    mood: 'Solar',
    colors: ['#1A1208', '#784814', '#D9942A', '#F7DFA0'],
    description: 'golden wheat field summer sun bright yellow honey afternoon countryside harvest',
    preferredStyles: ['Aurora', 'Dune'],
  },
  {
    name: 'Citrus Noon',
    mood: 'Solar',
    colors: ['#1A1708', '#7A6C14', '#D9C038', '#FAF0A8'],
    description: 'bright lemon yellow sunshine playful energetic summer picnic citrus fresh noon',
    preferredStyles: ['Silk', 'Chrome'],
  },

  // Dusk
  {
    name: 'Twilight Fig',
    mood: 'Dusk',
    colors: ['#110A1A', '#3B1E54', '#8A4B7C', '#EDB5A6'],
    description: 'purple violet lavender twilight evening clouds soft sunset sky peaceful dream',
    preferredStyles: ['Silk', 'Vortex'],
  },
  {
    name: 'Plum Horizon',
    mood: 'Dusk',
    colors: ['#130B17', '#42224A', '#9A5463', '#F2CFA6'],
    description: 'pastel dusk pink peach plum sky evening horizon calm lake reflection silence',
    preferredStyles: ['Aurora', 'Chrome'],
  },
  {
    name: 'Ultraviolet Haze',
    mood: 'Dusk',
    colors: ['#0D061A', '#38167A', '#8E44EC', '#F2A6E8'],
    description: 'electric violet synthwave vaporwave dreamy neon glow retro futuristic night haze',
    preferredStyles: ['Chrome', 'Vortex'],
  },
];

const MOOD_KEYWORDS: Array<{ mood: MoodLabel; words: string[] }> = [
  { mood: 'Nocturne', words: ['midnight', 'night', 'moon', 'shadow', 'dark', 'late', 'nocturne', 'sleep', 'dream', 'black', 'space', 'star', 'galaxy'] },
  { mood: 'Coastal', words: ['ocean', 'sea', 'salt', 'tide', 'wave', 'rain', 'river', 'water', 'blue', 'harbor', 'ferry', 'coast', 'bay', 'pool', 'sky', 'lagoon'] },
  { mood: 'Amber', words: ['amber', 'apricot', 'copper', 'rust', 'orange', 'peach', 'gold', 'warm', 'honey', 'lantern', 'autumn', 'sun', 'sunday', 'desert', 'sand', 'mango', 'pumpkin', 'coffee', 'chocolate'] },
  { mood: 'Botanical', words: ['grass', 'lawn', 'turf', 'clover', 'pine', 'moss', 'forest', 'green', 'fern', 'leaf', 'garden', 'meadow', 'cedar', 'sage', 'park', 'conservatory', 'mint', 'matcha', 'avocado', 'jungle', 'cactus', 'lime'] },
  { mood: 'Glacial', words: ['frost', 'ice', 'snow', 'glass', 'winter', 'silver', 'mist', 'cloud', 'cold', 'chrome', 'crystal', 'dial', 'arctic', 'glacier'] },
  { mood: 'Velvet', words: ['watermelon', 'melon', 'strawberry', 'raspberry', 'cherry', 'berry', 'pink', 'red', 'redline', 'rose', 'velvet', 'blood', 'crimson', 'heart', 'bouquet', 'wine', 'ruby', 'fire', 'love', 'sakura', 'blossom'] },
  { mood: 'Solar', words: ['yellow', 'bright', 'morning', 'lemon', 'banana', 'citrus', 'static', 'signal', 'spark', 'day', 'light', 'paper', 'radio', 'laundromat', 'sunflower', 'wheat'] },
  { mood: 'Dusk', words: ['dusk', 'sunset', 'twilight', 'plum', 'fig', 'evening', 'overpass', 'violet', 'purple', 'lavender', 'lilac', 'grape', 'blueberry'] },
];

function fnv1aHash(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toByte = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, '0');
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`.toLowerCase();
}

function rotateHue(hex: string, deg: number): string {
  if (Math.abs(deg) < 0.5) return hex.toLowerCase();
  const [r0, g0, b0] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r0, g0, b0);
  const min = Math.min(r0, g0, b0);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;
  if (d !== 0) {
    if (max === r0) h = ((g0 - b0) / d + (g0 < b0 ? 6 : 0)) / 6;
    else if (max === g0) h = ((b0 - r0) / d + 2) / 6;
    else h = ((r0 - g0) / d + 4) / 6;
  }
  h = (h + deg / 360) % 1;
  if (h < 0) h += 1;

  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  let r = 0;
  let g = 0;
  let b = 0;
  switch (i % 6) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    case 5: r = v; g = p; b = q; break;
  }
  return rgbToHex(r * 255, g * 255, b * 255);
}

export function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
}

function detectMood(text: string): MoodLabel | null {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  for (const entry of MOOD_KEYWORDS) {
    for (const token of tokens) {
      if (entry.words.some((kw) => token === kw || (kw.length >= 4 && token.includes(kw)))) {
        return entry.mood;
      }
    }
  }
  return null;
}

export function generateArtwork(
  title: string,
  artist = '',
  includeArtist = false
): ArtworkSpec {
  const cleanTitle = title.trim() || 'Untitled Track';
  const cleanArtist = artist.trim();
  const seedText =
    includeArtist && cleanArtist ? `${cleanTitle}::${cleanArtist}` : cleanTitle;

  const hash = fnv1aHash(seedText.toLowerCase());
  const rng = createRng(hash);

  const detectedMood = detectMood(
    includeArtist && cleanArtist ? `${cleanTitle} ${cleanArtist}` : cleanTitle
  );

  const matchingPalettes = detectedMood
    ? CURATED_PALETTES.filter((p) => p.mood === detectedMood)
    : CURATED_PALETTES;

  const chosen = matchingPalettes[Math.floor(rng() * matchingPalettes.length)];

  // Subtle deterministic hue shift so two songs sharing a mood palette still feel bespoke
  const hueShift = (rng() - 0.5) * 14;
  const shiftedColors = chosen.colors.map((c) =>
    rotateHue(c, hueShift)
  ) as [string, string, string, string];

  // Style choice — weighted gently toward palette's preferred style while maintaining variety
  const usePreferred = chosen.preferredStyles && rng() < 0.55;
  const style: ArtStyle = usePreferred
    ? chosen.preferredStyles![Math.floor(rng() * chosen.preferredStyles!.length)]
    : ART_STYLES[Math.floor(rng() * ART_STYLES.length)];

  // Tune Gradii-style shader parameters per style preset
  let warp = 1.45;
  let turbulence = 1.3;
  let swirl = 0.0;
  let sharpness = 1.1;
  let scale = 1.65;

  if (style === 'Silk') {
    warp = 1.4 + rng() * 0.9;
    turbulence = 0.95 + rng() * 0.55;
    swirl = (rng() - 0.5) * 0.9;
    sharpness = 0.95 + rng() * 0.45;
    scale = 1.3 + rng() * 0.55;
  } else if (style === 'Aurora') {
    warp = 1.2 + rng() * 0.7;
    turbulence = 1.45 + rng() * 0.7;
    swirl = (rng() - 0.5) * 0.4;
    sharpness = 1.1 + rng() * 0.5;
    scale = 1.55 + rng() * 0.6;
  } else if (style === 'Vortex') {
    warp = 1.0 + rng() * 0.65;
    turbulence = 0.85 + rng() * 0.45;
    swirl = (rng() < 0.5 ? -1 : 1) * (1.05 + rng() * 0.75);
    sharpness = 1.05 + rng() * 0.5;
    scale = 1.35 + rng() * 0.45;
  } else if (style === 'Dune') {
    warp = 1.7 + rng() * 0.8;
    turbulence = 1.3 + rng() * 0.6;
    swirl = (rng() - 0.5) * 0.55;
    sharpness = 1.55 + rng() * 0.65;
    scale = 1.5 + rng() * 0.6;
  } else if (style === 'Cloud') {
    warp = 0.85 + rng() * 0.5;
    turbulence = 0.75 + rng() * 0.4;
    swirl = (rng() - 0.5) * 0.35;
    sharpness = 0.62 + rng() * 0.25;
    scale = 1.05 + rng() * 0.35;
  } else {
    // Chrome — high contrast sculptural silk folds
    warp = 1.95 + rng() * 0.8;
    turbulence = 1.5 + rng() * 0.55;
    swirl = (rng() - 0.5) * 1.1;
    sharpness = 1.85 + rng() * 0.55;
    scale = 1.45 + rng() * 0.55;
  }

  const shader: ShaderParams = {
    warp: Number(warp.toFixed(2)),
    turbulence: Number(turbulence.toFixed(2)),
    swirl: Number(swirl.toFixed(2)),
    sharpness: Number(sharpness.toFixed(2)),
    scale: Number(scale.toFixed(2)),
    angle: rng() * Math.PI * 2,
    originX: 0.22 + rng() * 0.56,
    originY: 0.22 + rng() * 0.56,
    offsetX: rng() * 14.0,
    offsetY: rng() * 14.0,
  };

  return {
    seedText,
    hash,
    hashCode: hash.toString(16).toUpperCase().padStart(8, '0').slice(0, 6),
    style,
    mood: chosen.mood,
    palette: {
      name: chosen.name,
      base: shiftedColors[0],
      colors: shiftedColors,
      accent: shiftedColors[2],
    },
    shader,
    keyNote: 48 + (hash % 12),
  };
}

export function getCornerRadiusPx(preset: CornerPreset, size: 'xs' | 'sm' | 'md' | 'lg'): number {
  const table: Record<CornerPreset, Record<'xs' | 'sm' | 'md' | 'lg', number>> = {
    sharp: { xs: 4, sm: 5, md: 7, lg: 9 },
    rounded: { xs: 7, sm: 9, md: 12, lg: 16 },
    soft: { xs: 10, sm: 13, md: 18, lg: 24 },
  };
  return table[preset][size];
}

// Fast deterministic 2D gradient noise for domain-warped static shader
function hash2D(ix: number, iy: number, seed: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function valueNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = fade(x - ix);
  const fy = fade(y - iy);

  const a = hash2D(ix, iy, seed);
  const b = hash2D(ix + 1, iy, seed);
  const c = hash2D(ix, iy + 1, seed);
  const d = hash2D(ix + 1, iy + 1, seed);

  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

function fbm(x: number, y: number, seed: number, octaves: number): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    value += amp * (valueNoise(x * freq, y * freq, seed + i * 31) * 2 - 1);
    freq *= 2.02;
    amp *= 0.5;
  }
  return value;
}

// Gamma-aware RGB interpolation avoids muddy gray bands between vibrant colors
function toLinear(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function toSrgb(c: number): number {
  const clamped = Math.max(0, Math.min(1, c));
  return clamped <= 0.0031308
    ? clamped * 12.92 * 255
    : (1.055 * Math.pow(clamped, 1 / 2.4) - 0.055) * 255;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Renders a static Gradii-style domain-warped fluid shader gradient to a Canvas.
 * Deterministic per spec, zero animation.
 */
export function renderShaderToCanvas(
  canvas: HTMLCanvasElement,
  spec: ArtworkSpec,
  grainIntensity: number
): void {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const img = ctx.createImageData(width, height);
  const data = img.data;

  // Precompute linearized palette stops
  const stopsLinear = spec.palette.colors.map((hex) => {
    const [r, g, b] = hexToRgb(hex);
    return [toLinear(r), toLinear(g), toLinear(b)] as [number, number, number];
  });

  const { warp, turbulence, swirl, sharpness, scale, angle, originX, originY, offsetX, offsetY } =
    spec.shader;
  const seed = (spec.hash & 0xffff) + 17;
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const aspect = width / height;
  const grainRng = createRng(spec.hash ^ 0x9e3779b9);

  for (let py = 0; py < height; py++) {
    const v = py / (height - 1);
    const sy = v - originY;

    for (let px = 0; px < width; px++) {
      const u = px / (width - 1);
      const sx = (u - originX) * aspect;

      // Rotate coordinates around origin
      let x = sx * cosA - sy * sinA;
      let y = sx * sinA + sy * cosA;

      // Swirl twist around origin (like Gradii's Swirl slider)
      if (Math.abs(swirl) > 0.02) {
        const dist = Math.sqrt(x * x + y * y);
        const theta = swirl * Math.exp(-dist * 1.45);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const rx = x * ct - y * st;
        const ry = x * st + y * ct;
        x = rx;
        y = ry;
      }

      // Apply style-specific domain shaping
      if (spec.style === 'Aurora') {
        x *= 1.55;
        y *= 0.62;
      } else if (spec.style === 'Dune') {
        y += Math.sin(x * 2.2) * 0.14;
      }

      const nx = x * scale + offsetX;
      const ny = y * scale + offsetY;

      // Two-stage domain warp (classic Iq / Gradii silky fluid fold shader)
      const qx = fbm(nx, ny, seed, 2);
      const qy = fbm(nx + 4.2, ny + 1.9, seed + 13, 2);

      const wx = nx + warp * qx;
      const wy = ny + warp * qy;

      const rx = fbm(wx + turbulence * qx * 0.65 + 1.7, wy + turbulence * qy * 0.65 + 9.2, seed + 29, 2);
      const ry = fbm(wx + 8.3, wy + 2.8, seed + 47, 2);

      let field = fbm(wx + warp * rx * 0.55, wy + warp * ry * 0.55, seed + 61, 3);

      // Base linear drift so the palette breathes across the rectangle cleanly
      const directional = (u - 0.5) * cosA * 0.55 + (v - 0.5) * sinA * 0.55;
      let t = 0.5 + (field * 0.65 + directional * 0.6) * (0.65 + sharpness * 0.25);

      if (spec.style === 'Dune' || spec.style === 'Chrome') {
        // Sculpted fold ridges for satin chrome / dune crests
        const wave = Math.sin((t * 1.65 + rx * 0.55) * Math.PI);
        t = 0.5 + 0.5 * Math.sign(wave) * Math.pow(Math.abs(wave), 1 / Math.max(0.75, sharpness * 0.72));
      } else if (spec.style === 'Cloud') {
        t = smoothstep(0.08, 0.92, t);
      } else if (spec.style === 'Aurora') {
        const ribbon = 0.5 + 0.5 * Math.cos((x * 1.85 + qx * 1.6) * Math.PI);
        t = t * 0.62 + ribbon * 0.38;
      }

      // Clamp into [0, 1] and sample 4-stop smoothstepped palette
      t = Math.max(0, Math.min(1, t));

      let rL = 0;
      let gL = 0;
      let bL = 0;

      if (t < 0.32) {
        const k = smoothstep(0, 0.32, t);
        rL = stopsLinear[0][0] + (stopsLinear[1][0] - stopsLinear[0][0]) * k;
        gL = stopsLinear[0][1] + (stopsLinear[1][1] - stopsLinear[0][1]) * k;
        bL = stopsLinear[0][2] + (stopsLinear[1][2] - stopsLinear[0][2]) * k;
      } else if (t < 0.68) {
        const k = smoothstep(0.32, 0.68, t);
        rL = stopsLinear[1][0] + (stopsLinear[2][0] - stopsLinear[1][0]) * k;
        gL = stopsLinear[1][1] + (stopsLinear[2][1] - stopsLinear[1][1]) * k;
        bL = stopsLinear[1][2] + (stopsLinear[2][2] - stopsLinear[1][2]) * k;
      } else {
        const k = smoothstep(0.68, 1.0, t);
        rL = stopsLinear[2][0] + (stopsLinear[3][0] - stopsLinear[2][0]) * k;
        gL = stopsLinear[2][1] + (stopsLinear[3][1] - stopsLinear[2][1]) * k;
        bL = stopsLinear[2][2] + (stopsLinear[3][2] - stopsLinear[2][2]) * k;
      }

      // Gentle optical specular sheen on Chrome high folds
      if (spec.style === 'Chrome') {
        const specGlow = Math.pow(Math.max(0, t - 0.72) / 0.28, 2.2) * 0.14;
        rL += specGlow;
        gL += specGlow;
        bL += specGlow;
      }

      // Very soft edge vignette preserves vivid midtones without browning shadows
      const dx = u - 0.5;
      const dy = v - 0.5;
      const vignette = 1 - Math.min(0.11, (dx * dx + dy * dy) * 0.22);

      let rr = toSrgb(rL * vignette);
      let gg = toSrgb(gL * vignette);
      let bb = toSrgb(bL * vignette);

      // Gradii-style monochromatic film grain scaled by intensity (0..100)
      if (grainIntensity > 0) {
        const strength = (Math.min(100, Math.max(0, grainIntensity)) / 100) * 34;
        const n = (grainRng() - 0.5) * strength;
        rr = Math.max(0, Math.min(255, rr + n));
        gg = Math.max(0, Math.min(255, gg + n));
        bb = Math.max(0, Math.min(255, bb + n));
      }

      const idx = (py * width + px) * 4;
      data[idx] = rr;
      data[idx + 1] = gg;
      data[idx + 2] = bb;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
}

// Cache static rendered artwork data URLs so list scrolling & switching is instantaneous
const dataUrlCache = new Map<string, string>();

export function getCachedArtworkDataUrl(
  spec: ArtworkSpec,
  width: number,
  height: number,
  grainIntensity: number
): string {
  const g = Math.round(Math.min(100, Math.max(0, grainIntensity)));
  const colorSig = spec.palette.colors.join(',');
  const flowSig = `${spec.shader.warp}:${spec.shader.turbulence}:${spec.shader.swirl}:${spec.shader.sharpness}`;
  const key = `${spec.hash}:${spec.style}:${spec.palette.name}:${colorSig}:${flowSig}:${width}x${height}:g${g}`;
  const cached = dataUrlCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  renderShaderToCanvas(canvas, spec, g);
  const url = canvas.toDataURL('image/png');

  if (dataUrlCache.size > 160) {
    const firstKey = dataUrlCache.keys().next().value;
    if (firstKey) dataUrlCache.delete(firstKey);
  }
  dataUrlCache.set(key, url);
  return url;
}

export function buildCssGradient(spec: ArtworkSpec): string {
  const [c0, c1, c2, c3] = spec.palette.colors.map((c) => c.toLowerCase());
  const deg = Math.round(((spec.shader.angle * 180) / Math.PI + 360) % 360);
  const ox = Math.round(spec.shader.originX * 100);
  const oy = Math.round(spec.shader.originY * 100);
  return `/* ${spec.palette.name.toLowerCase()} */
background-color: ${c0};
background-image:
  radial-gradient(68% 72% at ${ox}% ${oy}%, ${hexToRgba(c3, 0.72)} 0%, transparent 66%),
  radial-gradient(84% 76% at ${100 - ox}% ${Math.min(92, oy + 28)}%, ${hexToRgba(c2, 0.85)} 0%, transparent 72%),
  linear-gradient(${deg}deg, ${c0} 0%, ${c1} 46%, ${c2} 84%, ${c3} 100%);`;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export type ExportFormat = 'png' | 'jpg' | 'webp' | 'svg' | 'css';
export type AspectRatioPreset = '3:2' | '16:9' | '16:10' | '1:1' | '4:5' | '9:16';
export type ResolutionPreset = '1200' | '1800' | '2400' | '3840';

export const RANDOM_SEEDS: string[] = [
  'midnight ferry',
  'apricot static',
  'glass conservatory',
  'saltwater radio',
  'velvet overpass',
  'pine and tungsten',
  'frost on the dial',
  'copper rain',
  'redline bouquet',
  'paper lanterns',
  'low tide signals',
  'sunday laundromat',
  'cobalt harbor',
  'warm horizon',
  'cedar shadow',
  'silver mist',
  'twilight fig',
  'atlantic fog',
  'sunlit ochre',
  'quiet district',
  'mineral dusk',
  'amber frequency',
  'deep canopy',
  'winter shortwave',
];

export function getExportDimensions(
  ratio: AspectRatioPreset,
  res: ResolutionPreset
): { width: number; height: number } {
  const base = Number(res);
  if (ratio === '16:9') return { width: base, height: Math.round((base * 9) / 16) };
  if (ratio === '16:10') return { width: base, height: Math.round((base * 10) / 16) };
  if (ratio === '1:1') return { width: base, height: base };
  if (ratio === '4:5') return { width: Math.round((base * 4) / 5), height: base };
  if (ratio === '9:16') return { width: Math.round((base * 9) / 16), height: base };
  // Default 3:2
  return { width: base, height: Math.round((base * 2) / 3) };
}

/**
 * Applies user-tuned softness (0..100, default 50) and swirl (0..100, default 50)
 * cleanly onto a generated ArtworkSpec without mutating the source object.
 */
export function applyFlowOverrides(
  spec: ArtworkSpec,
  softness: number,
  swirlAmount: number
): ArtworkSpec {
  const s = Math.max(0, Math.min(100, softness));
  const w = Math.max(0, Math.min(100, swirlAmount));

  // Leave generated values completely untouched at default 50 / 50
  if (s === 50 && w === 50) return spec;

  const softDelta = (s - 50) / 50; // -1 (crisp) .. +1 (dreamy soft)
  const clampNum = (n: number, min: number, max: number) =>
    Number(Math.max(min, Math.min(max, n)).toFixed(2));

  // Higher softness lowers sharpness/turbulence/warp gently into airy smooth transitions
  const sharpness = clampNum(spec.shader.sharpness - softDelta * 0.72, 0.45, 2.45);
  const turbulence = clampNum(spec.shader.turbulence - softDelta * 0.55, 0.45, 2.65);
  const warp = clampNum(spec.shader.warp - softDelta * 0.42, 0.55, 2.85);

  // Swirl slider: 0 = flat linear drift, 50 = natural generated swirl, 100 = dramatic vortex
  let swirl = spec.shader.swirl;
  if (w < 50) {
    swirl = clampNum(spec.shader.swirl * (w / 50), -2.2, 2.2);
  } else if (w > 50) {
    const sign = spec.shader.swirl < 0 ? -1 : 1;
    const extra = ((w - 50) / 50) * 1.9;
    swirl = clampNum(spec.shader.swirl + sign * extra, -2.4, 2.4);
  }

  return {
    ...spec,
    shader: {
      ...spec.shader,
      sharpness,
      turbulence,
      warp,
      swirl,
    },
  };
}

export function getCornerRadiusFraction(preset: CornerPreset): number {
  if (preset === 'sharp') return 0;
  if (preset === 'soft') return 0.08;
  return 0.032;
}

function blendHexLinear(hexA: string, hexB: string, weightB: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  const r = toSrgb(toLinear(r1) + (toLinear(r2) - toLinear(r1)) * w);
  const g = toSrgb(toLinear(g1) + (toLinear(g2) - toLinear(g1)) * w);
  const b = toSrgb(toLinear(b1) + (toLinear(b2) - toLinear(b1)) * w);
  return rgbToHex(r, g, b);
}

export interface SemanticSceneMatch {
  paletteA: CuratedPalette;
  paletteB: CuratedPalette;
  blendWeight: number; // 0..0.48 weight toward paletteB
  warpDelta?: number;
  turbulenceDelta?: number;
  swirlOverride?: number;
  sharpnessDelta?: number;
}

export function generateArtworkFromSemanticMatch(
  seedText: string,
  match: SemanticSceneMatch
): ArtworkSpec {
  const baseSpec = generateArtwork(seedText);
  const { paletteA, paletteB, blendWeight } = match;
  const w = Math.max(0, Math.min(0.48, blendWeight));

  const blendedColors = paletteA.colors.map((hexA, i) =>
    blendHexLinear(hexA, paletteB.colors[i], w)
  ) as [string, string, string, string];

  const stylePool = paletteA.preferredStyles ?? ART_STYLES;
  const rng = createRng(baseSpec.hash ^ 0x2c1b3c6d);
  const style = stylePool[Math.floor(rng() * stylePool.length)];

  const clampNum = (n: number, min: number, max: number) =>
    Number(Math.max(min, Math.min(max, n)).toFixed(2));

  const shader: ShaderParams = {
    ...baseSpec.shader,
    warp: clampNum(baseSpec.shader.warp + (match.warpDelta ?? 0), 0.65, 2.75),
    turbulence: clampNum(baseSpec.shader.turbulence + (match.turbulenceDelta ?? 0), 0.65, 2.6),
    swirl:
      typeof match.swirlOverride === 'number'
        ? clampNum(match.swirlOverride, -1.9, 1.9)
        : baseSpec.shader.swirl,
    sharpness: clampNum(baseSpec.shader.sharpness + (match.sharpnessDelta ?? 0), 0.55, 2.35),
  };

  return {
    ...baseSpec,
    style,
    mood: paletteA.mood,
    palette: {
      name: paletteA.name,
      base: blendedColors[0],
      colors: blendedColors,
      accent: blendedColors[2],
    },
    shader,
  };
}

function makeSlug(seedText: string): string {
  return (
    seedText
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 48) || 'sleeve-gradient'
  );
}

function renderRasterCanvas(
  spec: ArtworkSpec,
  width: number,
  height: number,
  cornerPreset: CornerPreset,
  grainIntensity: number,
  transparentOutside: boolean
): HTMLCanvasElement {
  // Compute silky shader at half resolution (clamped for speed) and upscale with high smoothing
  const maxShaderDim = 680;
  const scaleFactor = Math.min(1, maxShaderDim / Math.max(width, height));
  const sw = Math.max(240, Math.round(width * scaleFactor));
  const sh = Math.max(180, Math.round(height * scaleFactor));

  const shaderCanvas = document.createElement('canvas');
  shaderCanvas.width = sw;
  shaderCanvas.height = sh;
  renderShaderToCanvas(shaderCanvas, spec, 0);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const radius = Math.round(Math.min(width, height) * getCornerRadiusFraction(cornerPreset));

  if (transparentOutside && radius > 0) {
    drawRoundedRectPath(ctx, 0, 0, width, height, radius);
    ctx.clip();
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(shaderCanvas, 0, 0, width, height);

  if (grainIntensity > 0) {
    const strength = (Math.min(100, Math.max(0, grainIntensity)) / 100) * 30;
    const rng = createRng(spec.hash ^ 0x517cc1b7);

    if (width * height > 3_500_000) {
      // Fast tiled grain for 4k exports
      const tile = document.createElement('canvas');
      tile.width = 512;
      tile.height = 512;
      const tctx = tile.getContext('2d');
      if (tctx) {
        const tImg = tctx.createImageData(512, 512);
        const td = tImg.data;
        for (let i = 0; i < td.length; i += 4) {
          const val = Math.max(0, Math.min(255, Math.round(128 + (rng() - 0.5) * strength * 2.2)));
          td[i] = val;
          td[i + 1] = val;
          td[i + 2] = val;
          td[i + 3] = 255;
        }
        tctx.putImageData(tImg, 0, 0);
        const pat = ctx.createPattern(tile, 'repeat');
        if (pat) {
          ctx.save();
          if (transparentOutside && radius > 0) {
            drawRoundedRectPath(ctx, 0, 0, width, height, radius);
            ctx.clip();
          }
          ctx.globalCompositeOperation = 'overlay';
          ctx.globalAlpha = 0.55;
          ctx.fillStyle = pat;
          ctx.fillRect(0, 0, width, height);
          ctx.restore();
        }
      }
    } else {
      const img = ctx.getImageData(0, 0, width, height);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue;
        const n = (rng() - 0.5) * strength;
        d[i] = Math.max(0, Math.min(255, d[i] + n));
        d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
        d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
      }
      ctx.putImageData(img, 0, 0);
    }
  }

  return canvas;
}

function triggerDownload(url: string, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  link.click();
}

export async function exportArtwork(
  spec: ArtworkSpec,
  seedInput: string,
  format: ExportFormat,
  ratio: AspectRatioPreset,
  res: ResolutionPreset,
  cornerPreset: CornerPreset,
  grainIntensity: number
): Promise<void> {
  const slug = makeSlug(seedInput || spec.seedText);
  const { width, height } = getExportDimensions(ratio, res);

  if (format === 'css') {
    const css = buildCssGradient(spec);
    const blob = new Blob([`${css}\n`], { type: 'text/css;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, `${slug}.css`);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }

  if (format === 'svg') {
    const raster = renderRasterCanvas(spec, width, height, cornerPreset, grainIntensity, false);
    const dataUrl = raster.toDataURL('image/png');
    const radius = Math.round(Math.min(width, height) * getCornerRadiusFraction(cornerPreset));
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <clipPath id="sleeve-clip">
      <rect width="${width}" height="${height}" rx="${radius}" ry="${radius}" />
    </clipPath>
  </defs>
  <image width="${width}" height="${height}" clip-path="url(#sleeve-clip)" preserveAspectRatio="xMidYMid slice" href="${dataUrl}" />
</svg>
`;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, `${slug}.svg`);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }

  // png and webp keep transparent rounded corners; jpg exports crisp full-bleed
  const useAlpha = format === 'png' || format === 'webp';
  const canvas = renderRasterCanvas(spec, width, height, cornerPreset, grainIntensity, useAlpha);

  if (format === 'jpg') {
    triggerDownload(canvas.toDataURL('image/jpeg', 0.94), `${slug}.jpg`);
  } else if (format === 'webp') {
    triggerDownload(canvas.toDataURL('image/webp', 0.92), `${slug}.webp`);
  } else {
    triggerDownload(canvas.toDataURL('image/png'), `${slug}.png`);
  }
}

export function buildSvgString(
  spec: ArtworkSpec,
  ratio: AspectRatioPreset,
  res: ResolutionPreset,
  cornerPreset: CornerPreset,
  grainIntensity: number
): string {
  const { width, height } = getExportDimensions(ratio, res);
  const raster = renderRasterCanvas(spec, width, height, cornerPreset, grainIntensity, false);
  const dataUrl = raster.toDataURL('image/png');
  const radius = Math.round(Math.min(width, height) * getCornerRadiusFraction(cornerPreset));
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <clipPath id="sleeve-clip">
      <rect width="${width}" height="${height}" rx="${radius}" ry="${radius}" />
    </clipPath>
  </defs>
  <image width="${width}" height="${height}" clip-path="url(#sleeve-clip)" preserveAspectRatio="xMidYMid slice" href="${dataUrl}" />
</svg>
`;
}

export async function copyArtworkToClipboard(
  spec: ArtworkSpec,
  format: ExportFormat,
  ratio: AspectRatioPreset,
  res: ResolutionPreset,
  cornerPreset: CornerPreset,
  grainIntensity: number
): Promise<boolean> {
  if (format === 'css') {
    await navigator.clipboard.writeText(buildCssGradient(spec));
    return true;
  }

  if (format === 'svg') {
    const svg = buildSvgString(spec, ratio, res, cornerPreset, grainIntensity);
    await navigator.clipboard.writeText(svg);
    return true;
  }

  // png / jpg / webp copy crisp raster PNG directly to clipboard so you can paste into Figma/Slack/etc.
  const { width, height } = getExportDimensions(ratio, res);
  const useAlpha = format !== 'jpg';
  const canvas = renderRasterCanvas(spec, width, height, cornerPreset, grainIntensity, useAlpha);

  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png')
    );
    if (blob) {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      return true;
    }
  }

  return false;
}

export function exportArtworkPng(
  spec: ArtworkSpec,
  songTitle: string,
  cornerPreset: CornerPreset,
  grainIntensity: number
) {
  void exportArtwork(spec, songTitle, 'png', '3:2', '1800', cornerPreset, grainIntensity);
}
