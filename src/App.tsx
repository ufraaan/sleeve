import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Link2,
  Moon,
  Shuffle,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import {
  type AspectRatioPreset,
  type ArtworkSpec,
  type CornerPreset,
  type ExportFormat,
  RANDOM_SEEDS,
  type ResolutionPreset,
  applyFlowOverrides,
  copyArtworkToClipboard,
  exportArtwork,
  generateArtwork,
  generateArtworkFromSemanticMatch,
  getExportDimensions,
} from './lib/artwork';
import {
  type LocalModelStatus,
  loadLocalSceneModel,
  matchSceneLocally,
} from './lib/localSceneModel';
import { AlbumArt } from './components/AlbumArt';
import { SegmentedControl, type SegmentedOption } from './components/SegmentedControl';

const PREFS_KEY = 'sleeve-minimal-prefs-v4';

interface Prefs {
  theme: 'light' | 'dark';
  format: ExportFormat;
  ratio: AspectRatioPreset;
  resolution: ResolutionPreset;
  cornerPreset: CornerPreset;
  grainIntensity: number;
  softness: number;
  swirlAmount: number;
}

const DEFAULT_PREFS: Prefs = {
  theme: 'light',
  format: 'png',
  ratio: '3:2',
  resolution: '1800',
  cornerPreset: 'rounded',
  grainIntensity: 32,
  softness: 50,
  swirlAmount: 50,
};

function clampPercent(val: unknown, fallback: number): number {
  return typeof val === 'number' && Number.isFinite(val)
    ? Math.max(0, Math.min(100, Math.round(val)))
    : fallback;
}

function loadPrefs(): Prefs {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<Prefs>;
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      grainIntensity: clampPercent(parsed.grainIntensity, DEFAULT_PREFS.grainIntensity),
      softness: clampPercent(parsed.softness, DEFAULT_PREFS.softness),
      swirlAmount: clampPercent(parsed.swirlAmount, DEFAULT_PREFS.swirlAmount),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

const VALID_FORMATS = new Set<ExportFormat>(['png', 'jpg', 'webp', 'svg', 'css']);
const VALID_RATIOS = new Set<AspectRatioPreset>(['3:2', '16:9', '16:10', '1:1', '4:5', '9:16']);
const VALID_CORNERS = new Set<CornerPreset>(['sharp', 'rounded', 'soft']);
const VALID_RES = new Set<ResolutionPreset>(['1200', '1800', '2400', '3840']);

function parseUrlPercent(raw: string | null): number | undefined {
  if (raw === null) return undefined;
  const n = Number(raw);
  if (!Number.isFinite(n)) return undefined;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function loadInitialUrlState() {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const r = params.get('r') as AspectRatioPreset | null;
    const c = params.get('c') as CornerPreset | null;
    const f = params.get('f') as ExportFormat | null;
    const res = params.get('res') as ResolutionPreset | null;
    const s = params.get('s');

    return {
      query: q !== null && q.trim().length > 0 ? q.trim() : undefined,
      ratio: r && VALID_RATIOS.has(r) ? r : undefined,
      cornerPreset: c && VALID_CORNERS.has(c) ? c : undefined,
      format: f && VALID_FORMATS.has(f) ? f : undefined,
      resolution: res && VALID_RES.has(res) ? res : undefined,
      grainIntensity: parseUrlPercent(params.get('g')),
      softness: parseUrlPercent(params.get('soft')),
      swirlAmount: parseUrlPercent(params.get('sw')),
      smart: s === '1',
    };
  } catch {
    return { smart: false };
  }
}

const FORMAT_OPTIONS: SegmentedOption<ExportFormat>[] = [
  { id: 'png', label: 'png' },
  { id: 'jpg', label: 'jpg' },
  { id: 'webp', label: 'webp' },
  { id: 'svg', label: 'svg' },
  { id: 'css', label: 'css' },
];

const RATIO_PRESETS: { id: AspectRatioPreset; label: string; hint?: string }[] = [
  { id: '3:2', label: '3:2' },
  { id: '16:9', label: '16:9', hint: 'desktop' },
  { id: '16:10', label: '16:10', hint: 'laptop' },
  { id: '1:1', label: '1:1' },
  { id: '4:5', label: '4:5' },
  { id: '9:16', label: '9:16', hint: 'phone' },
];

const RESOLUTION_OPTIONS: SegmentedOption<ResolutionPreset>[] = [
  { id: '1200', label: '1.2k' },
  { id: '1800', label: '1.8k' },
  { id: '2400', label: '2.4k' },
  { id: '3840', label: '4k' },
];

const CORNER_OPTIONS: SegmentedOption<CornerPreset>[] = [
  { id: 'sharp', label: 'sharp' },
  { id: 'rounded', label: 'rounded' },
  { id: 'soft', label: 'soft' },
];

const SCENE_SEEDS = [
  'rainy neon alley in tokyo at midnight',
  'warm desert sunset over red sandstone dunes',
  'foggy coastal lighthouse morning',
  'cozy cabin fireplace glow in autumn',
  'soft pastel cherry blossom breeze',
  'deep emerald rainforest waterfall',
  'northern lights over arctic snow',
  'quiet golden wheat field in summer',
];

export default function App() {
  const initialPrefs = useMemo(() => loadPrefs(), []);
  const urlState = useMemo(() => loadInitialUrlState(), []);

  const [theme, setTheme] = useState<'light' | 'dark'>(initialPrefs.theme);
  const [input, setInput] = useState(urlState.query ?? 'cobalt harbor');
  const [settledInput, setSettledInput] = useState(urlState.query ?? 'cobalt harbor');

  const [format, setFormat] = useState<ExportFormat>(urlState.format ?? initialPrefs.format);
  const [ratio, setRatio] = useState<AspectRatioPreset>(urlState.ratio ?? initialPrefs.ratio);
  const [resolution, setResolution] = useState<ResolutionPreset>(
    urlState.resolution ?? initialPrefs.resolution
  );
  const [cornerPreset, setCornerPreset] = useState<CornerPreset>(
    urlState.cornerPreset ?? initialPrefs.cornerPreset
  );

  const [grainIntensity, setGrainIntensity] = useState<number>(
    urlState.grainIntensity ?? initialPrefs.grainIntensity
  );
  const [settledGrain, setSettledGrain] = useState<number>(
    urlState.grainIntensity ?? initialPrefs.grainIntensity
  );

  const [softness, setSoftness] = useState<number>(
    urlState.softness ?? initialPrefs.softness
  );
  const [settledSoftness, setSettledSoftness] = useState<number>(
    urlState.softness ?? initialPrefs.softness
  );

  const [swirlAmount, setSwirlAmount] = useState<number>(
    urlState.swirlAmount ?? initialPrefs.swirlAmount
  );
  const [settledSwirl, setSettledSwirl] = useState<number>(
    urlState.swirlAmount ?? initialPrefs.swirlAmount
  );

  // On-demand offline semantic model state
  const [sceneMode, setSceneMode] = useState(urlState.smart);
  const [modelStatus, setModelStatus] = useState<LocalModelStatus>('idle');
  const [loadPercent, setLoadPercent] = useState(0);
  const [semanticSpec, setSemanticSpec] = useState<ArtworkSpec | null>(null);

  const [optionsOpen, setOptionsOpen] = useState(false);
  const [shuffleSpin, setShuffleSpin] = useState(0);

  // Unified inline feedback readout ("copied image", "copied link", "#hex copied", "downloaded")
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const [linkCopied, setLinkCopied] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'done'>('idle');
  const [actionState, setActionState] = useState<'idle' | 'working' | 'done'>('idle');

  const inputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const showFeedback = useCallback((message: string, durationMs = 1500) => {
    setFeedback(message);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
      feedbackTimerRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  // Instant theme switch
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // If opened from a shared smart-mode link (?s=1), lazily load the local model
  useEffect(() => {
    if (!urlState.smart) return;
    let cancelled = false;
    setModelStatus('loading');
    void loadLocalSceneModel((pct) => {
      if (!cancelled) setLoadPercent(pct);
    }).then((ok) => {
      if (cancelled) return;
      if (ok) {
        setModelStatus('ready');
      } else {
        setModelStatus('error');
        setSceneMode(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [urlState.smart]);

  // Keep URL query params cleanly synced for shareable links
  useEffect(() => {
    try {
      const params = new URLSearchParams();
      const q = settledInput.trim();
      if (q) params.set('q', q);
      if (ratio !== '3:2') params.set('r', ratio);
      if (cornerPreset !== 'rounded') params.set('c', cornerPreset);
      if (resolution !== '1800') params.set('res', resolution);
      if (settledGrain !== 32) params.set('g', String(settledGrain));
      if (settledSoftness !== 50) params.set('soft', String(settledSoftness));
      if (settledSwirl !== 50) params.set('sw', String(settledSwirl));
      if (format !== 'png') params.set('f', format);
      if (sceneMode) params.set('s', '1');

      const qs = params.toString();
      const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
      window.history.replaceState(null, '', nextUrl);
    } catch {
      // ignore history errors inside restricted frames
    }
  }, [
    settledInput,
    ratio,
    cornerPreset,
    resolution,
    settledGrain,
    settledSoftness,
    settledSwirl,
    format,
    sceneMode,
  ]);

  useEffect(() => {
    try {
      const payload: Prefs = {
        theme,
        format,
        ratio,
        resolution,
        cornerPreset,
        grainIntensity,
        softness,
        swirlAmount,
      };
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [theme, format, ratio, resolution, cornerPreset, grainIntensity, softness, swirlAmount]);

  // Debounce text input
  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        setSettledInput(input);
      },
      sceneMode && modelStatus === 'ready' ? 180 : 65
    );
    return () => window.clearTimeout(timer);
  }, [input, sceneMode, modelStatus]);

  // Debounce sliders cleanly so dragging stays buttery smooth
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSettledGrain(grainIntensity);
      setSettledSoftness(softness);
      setSettledSwirl(swirlAmount);
    }, 55);
    return () => window.clearTimeout(timer);
  }, [grainIntensity, softness, swirlAmount]);

  // Run local offline semantic match when smart mode is enabled
  useEffect(() => {
    if (!sceneMode || modelStatus !== 'ready') {
      setSemanticSpec(null);
      return;
    }

    const query = settledInput.trim();
    if (!query) {
      setSemanticSpec(null);
      return;
    }

    let cancelled = false;
    void (async () => {
      const match = await matchSceneLocally(query);
      if (cancelled || !match) return;
      setSemanticSpec(generateArtworkFromSemanticMatch(query, match));
    })();

    return () => {
      cancelled = true;
    };
  }, [sceneMode, modelStatus, settledInput]);

  useEffect(() => {
    if (!optionsOpen) return;
    const onPointer = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOptionsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOptionsOpen(false);
    };
    window.addEventListener('mousedown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [optionsOpen]);

  const fallbackSpec = useMemo(
    () => generateArtwork(settledInput.trim() || 'cobalt harbor'),
    [settledInput]
  );

  const baseSpec = sceneMode && semanticSpec ? semanticSpec : fallbackSpec;

  const spec = useMemo(
    () => applyFlowOverrides(baseSpec, settledSoftness, settledSwirl),
    [baseSpec, settledSoftness, settledSwirl]
  );

  const exportSpec = useMemo(
    () => applyFlowOverrides(baseSpec, softness, swirlAmount),
    [baseSpec, softness, swirlAmount]
  );

  const dims = useMemo(
    () => getExportDimensions(ratio, resolution),
    [ratio, resolution]
  );

  const hasFlowEdits = softness !== 50 || swirlAmount !== 50 || grainIntensity !== 32;

  const handleResetSliders = () => {
    setSoftness(50);
    setSwirlAmount(50);
    setGrainIntensity(32);
    setSettledSoftness(50);
    setSettledSwirl(50);
    setSettledGrain(32);
    showFeedback('reset sliders', 1200);
  };

  const handleToggleSceneMode = useCallback(async () => {
    if (sceneMode) {
      setSceneMode(false);
      setSemanticSpec(null);
      return;
    }

    setSceneMode(true);

    if (modelStatus === 'ready') return;

    setModelStatus('loading');
    setLoadPercent(0);
    const ok = await loadLocalSceneModel((pct) => setLoadPercent(pct));
    if (ok) {
      setModelStatus('ready');
    } else {
      setModelStatus('error');
      setSceneMode(false);
    }
  }, [sceneMode, modelStatus]);

  const handleShuffle = useCallback(() => {
    setShuffleSpin((s) => s + 180);
    const pool = sceneMode && modelStatus === 'ready' ? SCENE_SEEDS : RANDOM_SEEDS;
    let next = input;
    while (next === input) {
      next = pool[Math.floor(Math.random() * pool.length)];
    }
    setInput(next);
    setSettledInput(next);
  }, [sceneMode, modelStatus, input]);

  const handleCopyHex = async (hex: string) => {
    const lower = hex.toLowerCase();
    try {
      await navigator.clipboard.writeText(lower);
      showFeedback(`${lower} copied`, 1300);
    } catch {
      showFeedback('copy unavailable', 1400);
    }
  };

  const handleCopyShareLink = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      const q = input.trim() || 'cobalt harbor';
      params.set('q', q);
      if (ratio !== '3:2') params.set('r', ratio);
      if (cornerPreset !== 'rounded') params.set('c', cornerPreset);
      if (resolution !== '1800') params.set('res', resolution);
      if (grainIntensity !== 32) params.set('g', String(grainIntensity));
      if (softness !== 50) params.set('soft', String(softness));
      if (swirlAmount !== 50) params.set('sw', String(swirlAmount));
      if (format !== 'png') params.set('f', format);
      if (sceneMode) params.set('s', '1');
      const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      showFeedback('copied link', 1500);
      window.setTimeout(() => setLinkCopied(false), 1400);
    } catch {
      showFeedback('copy unavailable', 1400);
    }
  }, [
    input,
    ratio,
    cornerPreset,
    resolution,
    grainIntensity,
    softness,
    swirlAmount,
    format,
    sceneMode,
    showFeedback,
  ]);

  const handleCopyAsset = useCallback(async () => {
    try {
      const ok = await copyArtworkToClipboard(
        exportSpec,
        format,
        ratio,
        resolution,
        cornerPreset,
        grainIntensity
      );
      if (ok) {
        setCopyState('done');
        showFeedback(
          format === 'css'
            ? 'copied css'
            : format === 'svg'
            ? 'copied svg'
            : 'copied image',
          1500
        );
        window.setTimeout(() => setCopyState('idle'), 1300);
      } else {
        showFeedback('copy unavailable', 1400);
      }
    } catch {
      showFeedback('copy unavailable', 1400);
    }
  }, [exportSpec, format, ratio, resolution, cornerPreset, grainIntensity, showFeedback]);

  const handlePrimaryAction = useCallback(async () => {
    if (actionState === 'working') return;
    setActionState('working');

    try {
      await exportArtwork(
        exportSpec,
        input.trim() || 'sleeve-gradient',
        format,
        ratio,
        resolution,
        cornerPreset,
        grainIntensity
      );
      setActionState('done');
      showFeedback(`downloaded ${format}`, 1500);
      window.setTimeout(() => setActionState('idle'), 1400);
    } catch {
      setActionState('idle');
    }
  }, [
    actionState,
    exportSpec,
    input,
    format,
    ratio,
    resolution,
    cornerPreset,
    grainIntensity,
    showFeedback,
  ]);

  // Global keyboard shortcuts (disabled while typing inside form fields)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (isEditing) return;

      // cmd/ctrl + c copies current gradient asset when nothing is selected
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'c') {
        const selection = window.getSelection()?.toString();
        if (!selection) {
          e.preventDefault();
          void handleCopyAsset();
        }
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (k === 'r') {
        e.preventDefault();
        handleShuffle();
      } else if (k === 's') {
        e.preventDefault();
        void handleToggleSceneMode();
      } else if (k === 'd') {
        e.preventDefault();
        void handlePrimaryAction();
      } else if (k === 'l') {
        e.preventDefault();
        void handleCopyShareLink();
      } else if (k === 't') {
        e.preventDefault();
        setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleCopyAsset,
    handleCopyShareLink,
    handlePrimaryAction,
    handleShuffle,
    handleToggleSceneMode,
  ]);

  const primaryLabel = actionState === 'done' ? 'downloaded' : `download ${format}`;

  const captionLabel =
    modelStatus === 'loading'
      ? `loading local model ${loadPercent}%`
      : modelStatus === 'error'
      ? 'model unavailable offline'
      : spec.palette.name.toLowerCase();

  return (
    <div className="min-h-screen flex flex-col bg-[#fafafa] dark:bg-[#0b0b0d] text-[#141416] dark:text-[#f2f2f4]">
      {/* whisper-quiet top bar */}
      <header className="w-full max-w-[780px] mx-auto px-6 h-16 flex items-center justify-between">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
          className="text-[15px] font-semibold tracking-tight text-[#141416] dark:text-[#f2f2f4] whitespace-nowrap shrink-0"
        >
          sleeve
        </a>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => void handleCopyShareLink()}
            title="copy share link (l)"
            aria-label="copy share link"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#71717a] dark:text-[#8e8e98] hover:text-[#141416] dark:hover:text-[#f2f2f4] hover:bg-black/[0.045] dark:hover:bg-white/[0.07] active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black/20 dark:focus-visible:ring-white/30"
          >
            {linkCopied ? (
              <Check className="w-[15px] h-[15px]" />
            ) : (
              <Link2 className="w-[15px] h-[15px]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            title="toggle theme (t)"
            aria-label={theme === 'light' ? 'switch to dark mode' : 'switch to light mode'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#71717a] dark:text-[#8e8e98] hover:text-[#141416] dark:hover:text-[#f2f2f4] hover:bg-black/[0.045] dark:hover:bg-white/[0.07] active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black/20 dark:focus-visible:ring-white/30"
          >
            {theme === 'light' ? (
              <Moon className="w-[15px] h-[15px]" />
            ) : (
              <Sun className="w-[15px] h-[15px]" />
            )}
          </button>
        </div>
      </header>

      {/* single centered studio stage */}
      <main
        id="top"
        className="flex-1 w-full max-w-[640px] mx-auto px-6 flex flex-col justify-center pb-14 pt-2 gap-6"
      >
        {/* static gradient canvas in fixed-height stage */}
        <div className="flex flex-col gap-3.5 animate-enter">
          <AlbumArt
            spec={spec}
            ratio={ratio}
            cornerPreset={cornerPreset}
            grainIntensity={settledGrain}
            alt={`static gradient generated from "${settledInput || 'cobalt harbor'}"`}
          />

          {/* minimal caption + instant inline feedback + color dots */}
          <div className="flex items-center justify-between gap-4 px-0.5 min-h-[20px]">
            <span
              className={`text-[13px] truncate ${
                modelStatus === 'loading'
                  ? 'font-mono text-[11px] text-[#71717a] dark:text-[#8a8a95] tabular-nums'
                  : 'font-medium text-[#3f3f46] dark:text-[#d4d4dc]'
              }`}
            >
              {captionLabel}
            </span>

            <div className="flex items-center gap-2 shrink-0">
              <span
                aria-live="polite"
                className={`font-mono text-[11px] text-[#52525b] dark:text-[#a1a1aa] tabular-nums transition-opacity duration-150 ${
                  feedback ? 'opacity-100' : 'opacity-0 pointer-events-none select-none'
                }`}
              >
                {feedback ?? ' '}
              </span>
              <div className="flex items-center gap-1.5">
                {spec.palette.colors.map((hex) => {
                  const lower = hex.toLowerCase();
                  return (
                    <button
                      key={lower}
                      type="button"
                      onClick={() => void handleCopyHex(lower)}
                      title={`copy ${lower}`}
                      aria-label={`copy color ${lower}`}
                      className="w-3.5 h-3.5 rounded-full ring-1 ring-inset ring-black/15 dark:ring-white/20 transition-transform duration-150 hover:scale-125 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30 dark:focus-visible:ring-white/40"
                      style={{ backgroundColor: lower }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* minimal bottom-hairline input with on-demand local "smart" mode toggle */}
        <div className="relative animate-enter-delay-1">
          <input
            ref={inputRef}
            type="text"
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void handlePrimaryAction();
              } else if (e.key === 'Escape') {
                inputRef.current?.blur();
              }
            }}
            placeholder={sceneMode ? 'describe anything' : 'type a word or phrase'}
            aria-label="gradient seed input"
            className="w-full h-11 pl-0.5 pr-[124px] bg-transparent border-0 border-b border-black/[0.11] dark:border-white/[0.12] text-[15px] text-[#141416] dark:text-[#f2f2f4] placeholder:text-[#a1a1aa] dark:placeholder:text-[#5c5c66] focus:outline-none focus:border-[#141416] dark:focus:border-[#f2f2f4]"
          />
          <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
            {input && (
              <button
                type="button"
                onClick={() => {
                  setInput('');
                  inputRef.current?.focus();
                }}
                aria-label="clear input"
                className="inline-flex items-center justify-center w-7 h-7 rounded-full text-[#a1a1aa] hover:text-[#141416] dark:hover:text-[#f2f2f4] active:scale-90 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleToggleSceneMode()}
              aria-pressed={sceneMode}
              title={
                modelStatus === 'ready'
                  ? 'toggle offline smart matching (s)'
                  : 'download tiny local model (~23mb) for smart color matching (s)'
              }
              className={`h-7 px-2 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black/20 dark:focus-visible:ring-white/30 ${
                sceneMode && modelStatus !== 'error'
                  ? 'text-[#141416] dark:text-[#f2f2f4] underline underline-offset-4 decoration-black/40 dark:decoration-white/40'
                  : 'text-[#9a9aa4] dark:text-[#6f6f7b] hover:text-[#141416] dark:hover:text-[#e4e4e8]'
              }`}
            >
              smart
            </button>
            <button
              type="button"
              onClick={handleShuffle}
              title="random input (r)"
              aria-label="generate random input"
              className="inline-flex items-center justify-center w-7 h-7 rounded-full text-[#71717a] dark:text-[#8e8e98] hover:text-[#141416] dark:hover:text-[#f2f2f4] active:scale-90 cursor-pointer"
            >
              <Shuffle
                className="w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `rotate(${shuffleSpin}deg)` }}
              />
            </button>
          </div>
        </div>

        {/* calm single-row export bar with sliding format pill, copy button & fixed-width download */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 animate-enter-delay-2">
          <SegmentedControl
            options={FORMAT_OPTIONS}
            value={format}
            onChange={setFormat}
            ariaLabel="export format"
          />

          <div className="flex items-center gap-2 self-stretch sm:self-auto">
            <div className="relative" ref={popoverRef}>
              <button
                type="button"
                onClick={() => setOptionsOpen((o) => !o)}
                aria-expanded={optionsOpen}
                aria-label="export settings"
                className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black/20 dark:focus-visible:ring-white/30 ${
                  optionsOpen
                    ? 'bg-black/[0.06] dark:bg-white/[0.1] border-black/15 dark:border-white/20 text-[#141416] dark:text-[#f2f2f4]'
                    : 'bg-white dark:bg-[#131316] border-black/[0.08] dark:border-white/[0.09] text-[#52525b] dark:text-[#9a9aa4] hover:text-[#141416] dark:hover:text-[#f2f2f4]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </button>

              {optionsOpen && (
                <div className="animate-popover absolute left-0 sm:left-auto sm:right-0 bottom-11 z-20 w-[282px] p-4 rounded-2xl bg-white dark:bg-[#151519] border border-black/[0.08] dark:border-white/[0.1] shadow-[0_18px_48px_-16px_rgba(0,0,0,0.18)] dark:shadow-[0_22px_54px_-16px_rgba(0,0,0,0.75)] flex flex-col gap-3.5">
                  <div className="flex items-baseline justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[11px] font-medium text-[#52525b] dark:text-[#b4b4be]">
                        export
                      </span>
                      <span className="font-mono text-[11px] text-[#8a8a95] dark:text-[#7a7a86] tabular-nums">
                        {dims.width} × {dims.height}
                      </span>
                    </div>
                    {hasFlowEdits && (
                      <button
                        type="button"
                        onClick={handleResetSliders}
                        className="text-[11px] text-[#8a8a95] hover:text-[#141416] dark:hover:text-[#f2f2f4] underline decoration-black/20 dark:decoration-white/20 underline-offset-2 cursor-pointer"
                      >
                        reset
                      </button>
                    )}
                  </div>

                  {/* ratio + wallpaper presets */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] text-[#71717a] dark:text-[#868692]">
                      ratio
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {RATIO_PRESETS.map((preset) => {
                        const active = ratio === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setRatio(preset.id)}
                            className={`h-7 px-1.5 rounded-lg text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer tabular-nums whitespace-nowrap ${
                              active
                                ? 'bg-black/[0.08] dark:bg-white/[0.12] text-[#141416] dark:text-[#f2f2f4]'
                                : 'bg-black/[0.025] dark:bg-white/[0.03] text-[#71717a] dark:text-[#868692] hover:text-[#141416] dark:hover:text-[#e4e4e8] hover:bg-black/[0.05] dark:hover:bg-white/[0.06]'
                            }`}
                          >
                            <span>{preset.label}</span>
                            {preset.hint && (
                              <span className="text-[9px] opacity-60 font-normal">
                                {preset.hint}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* size presets including 4k */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] text-[#71717a] dark:text-[#868692]">
                      size
                    </span>
                    <SegmentedControl
                      options={RESOLUTION_OPTIONS}
                      value={resolution}
                      onChange={setResolution}
                      ariaLabel="export resolution"
                      size="sm"
                      fullWidth
                    />
                  </div>

                  {/* corner radius */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] text-[#71717a] dark:text-[#868692]">
                      corners
                    </span>
                    <SegmentedControl
                      options={CORNER_OPTIONS}
                      value={cornerPreset}
                      onChange={setCornerPreset}
                      ariaLabel="corner radius"
                      size="sm"
                      fullWidth
                    />
                  </div>

                  {/* softness, swirl, and grain flow sliders */}
                  <div className="flex flex-col gap-2.5 pt-2.5 border-t border-black/[0.06] dark:border-white/[0.07]">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="softness-slider"
                          className="text-[11px] text-[#71717a] dark:text-[#868692]"
                        >
                          softness
                        </label>
                        <span className="font-mono text-[11px] text-[#52525b] dark:text-[#b4b4be] tabular-nums">
                          {softness}%
                        </span>
                      </div>
                      <input
                        id="softness-slider"
                        type="range"
                        min={0}
                        max={100}
                        step={2}
                        value={softness}
                        onChange={(e) => setSoftness(Number(e.target.value))}
                        className="grain-slider"
                      />
                    </div>

                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="swirl-slider"
                          className="text-[11px] text-[#71717a] dark:text-[#868692]"
                        >
                          swirl
                        </label>
                        <span className="font-mono text-[11px] text-[#52525b] dark:text-[#b4b4be] tabular-nums">
                          {swirlAmount}%
                        </span>
                      </div>
                      <input
                        id="swirl-slider"
                        type="range"
                        min={0}
                        max={100}
                        step={2}
                        value={swirlAmount}
                        onChange={(e) => setSwirlAmount(Number(e.target.value))}
                        className="grain-slider"
                      />
                    </div>

                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="grain-intensity"
                          className="text-[11px] text-[#71717a] dark:text-[#868692]"
                        >
                          film grain
                        </label>
                        <span className="font-mono text-[11px] text-[#52525b] dark:text-[#b4b4be] tabular-nums">
                          {grainIntensity}%
                        </span>
                      </div>
                      <input
                        id="grain-intensity"
                        type="range"
                        min={0}
                        max={100}
                        step={2}
                        value={grainIntensity}
                        onChange={(e) => setGrainIntensity(Number(e.target.value))}
                        className="grain-slider"
                      />
                    </div>
                  </div>

                  {/* quiet keyboard shortcut reference */}
                  <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between text-[10px] text-[#8a8a95] dark:text-[#6f6f7b]">
                    <span><kbd className="font-mono text-[#52525b] dark:text-[#a1a1aa]">r</kbd> shuffle</span>
                    <span><kbd className="font-mono text-[#52525b] dark:text-[#a1a1aa]">s</kbd> smart</span>
                    <span><kbd className="font-mono text-[#52525b] dark:text-[#a1a1aa]">l</kbd> link</span>
                    <span><kbd className="font-mono text-[#52525b] dark:text-[#a1a1aa]">d</kbd> save</span>
                    <span><kbd className="font-mono text-[#52525b] dark:text-[#a1a1aa]">t</kbd> theme</span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => void handleCopyAsset()}
              title={
                format === 'css'
                  ? 'copy css'
                  : format === 'svg'
                  ? 'copy svg markup'
                  : 'copy image to clipboard'
              }
              aria-label={
                format === 'css'
                  ? 'copy css'
                  : format === 'svg'
                  ? 'copy svg markup'
                  : 'copy image to clipboard'
              }
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white dark:bg-[#131316] border border-black/[0.08] dark:border-white/[0.09] text-[#52525b] dark:text-[#9a9aa4] hover:text-[#141416] dark:hover:text-[#f2f2f4] active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black/20 dark:focus-visible:ring-white/30"
            >
              {copyState === 'done' ? (
                <Check className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Copy className="w-3.5 h-3.5 shrink-0" />
              )}
            </button>

            <button
              type="button"
              onClick={() => void handlePrimaryAction()}
              className="flex-1 sm:flex-none sm:w-[144px] inline-flex items-center justify-center gap-2 h-9 px-4 rounded-xl bg-[#141416] dark:bg-[#f2f2f4] text-white dark:text-[#0b0b0d] text-xs font-medium hover:opacity-90 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30 dark:focus-visible:ring-white/40"
            >
              {actionState === 'done' ? (
                <Check className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Download className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{primaryLabel}</span>
            </button>
          </div>
        </div>
      </main>

      {/* calm expanding smart-mode guide */}
      <footer
        aria-live="polite"
        className={`w-full max-w-[640px] mx-auto px-6 grid transition-[grid-template-rows,opacity] duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          sceneMode ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div
            className={`pt-2 pb-8 flex flex-col gap-1.5 text-[12px] leading-relaxed text-[#71717a] dark:text-[#7f7f8c] transition-transform duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              sceneMode ? 'translate-y-0' : 'translate-y-2'
            }`}
          >
            <p>
              smart mode runs a tiny local model in your browser to map objects, moods, and scenes to matching colors. cached for offline use after the first load.
            </p>
            <p className="text-[#8a8a95] dark:text-[#6c6c78]">
              try{' '}
              {[
                'grass',
                'watermelon',
                'moon',
                'rainy neon tokyo',
                'foggy coast',
                'warm desert sunset',
              ].map((example, idx, arr) => (
                <span key={example}>
                  <button
                    type="button"
                    onClick={() => {
                      setInput(example);
                      setSettledInput(example);
                      inputRef.current?.focus();
                    }}
                    className="text-[#3f3f46] dark:text-[#c4c4ce] hover:text-[#141416] dark:hover:text-[#f2f2f4] underline decoration-black/20 dark:decoration-white/20 underline-offset-2 hover:decoration-current cursor-pointer"
                  >
                    {example}
                  </button>
                  {idx < arr.length - 1 ? ', ' : ''}
                </span>
              ))}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
