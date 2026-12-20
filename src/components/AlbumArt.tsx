import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  type AspectRatioPreset,
  type ArtworkSpec,
  type CornerPreset,
  getCachedArtworkDataUrl,
  getCornerRadiusFraction,
  hexToRgba,
} from '../lib/artwork';

interface AlbumArtProps {
  spec: ArtworkSpec;
  ratio?: AspectRatioPreset;
  cornerPreset?: CornerPreset;
  grainIntensity?: number;
  className?: string;
  alt?: string;
}

function getPreviewDimensions(ratio: AspectRatioPreset): { w: number; h: number } {
  if (ratio === '16:9') return { w: 480, h: 270 };
  if (ratio === '16:10') return { w: 480, h: 300 };
  if (ratio === '1:1') return { w: 380, h: 380 };
  if (ratio === '4:5') return { w: 336, h: 420 };
  if (ratio === '9:16') return { w: 252, h: 448 };
  return { w: 465, h: 310 };
}

function computeDisplayBox(
  containerWidth: number,
  ratio: AspectRatioPreset
): { width: number; height: number } {
  const safeWidth = Math.max(220, containerWidth);
  const maxHeight = Math.min(440, safeWidth * 0.85);

  let targetRatio = 3 / 2;
  let widthCap = safeWidth;

  if (ratio === '16:9') {
    targetRatio = 16 / 9;
    widthCap = safeWidth;
  } else if (ratio === '16:10') {
    targetRatio = 16 / 10;
    widthCap = safeWidth;
  } else if (ratio === '1:1') {
    targetRatio = 1;
    widthCap = Math.min(safeWidth, maxHeight);
  } else if (ratio === '4:5') {
    targetRatio = 4 / 5;
    widthCap = Math.min(safeWidth, maxHeight * (4 / 5));
  } else if (ratio === '9:16') {
    targetRatio = 9 / 16;
    widthCap = Math.min(safeWidth, maxHeight * (9 / 16));
  } else {
    targetRatio = 3 / 2;
    widthCap = safeWidth;
  }

  let width = Math.min(safeWidth, widthCap);
  let height = width / targetRatio;

  if (height > maxHeight) {
    height = maxHeight;
    width = height * targetRatio;
  }

  return {
    width: Math.round(width),
    height: Math.round(height),
  };
}

export function AlbumArt({
  spec,
  ratio = '3:2',
  cornerPreset = 'rounded',
  grainIntensity = 30,
  className = '',
  alt = 'generated gradient',
}: AlbumArtProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(592);
  const [motionReady, setMotionReady] = useState(false);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const next = el.clientWidth;
      if (next > 0) setContainerWidth(next);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    const raf = window.requestAnimationFrame(() => setMotionReady(true));
    return () => {
      ro.disconnect();
      window.cancelAnimationFrame(raf);
    };
  }, []);

  const { w, h } = getPreviewDimensions(ratio);
  const nextSrc = getCachedArtworkDataUrl(spec, w, h, grainIntensity);

  const [displaySrc, setDisplaySrc] = useState(nextSrc);
  const [prevSrc, setPrevSrc] = useState<string | null>(null);
  const [fadeIn, setFadeIn] = useState(true);

  useEffect(() => {
    if (nextSrc === displaySrc) return;
    setPrevSrc(displaySrc);
    setDisplaySrc(nextSrc);
    setFadeIn(false);
    const raf = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setFadeIn(true));
    });
    const timer = window.setTimeout(() => setPrevSrc(null), 340);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextSrc]);

  const stageHeight = Math.round(Math.min(440, Math.max(220, containerWidth) * 0.85));
  const box = computeDisplayBox(containerWidth, ratio);
  const radiusFraction = getCornerRadiusFraction(cornerPreset);
  const borderRadiusPx =
    radiusFraction === 0 ? 0 : Math.round(Math.min(box.width, box.height) * radiusFraction);

  const ambientShadow = `0 28px 64px -26px ${hexToRgba(
    spec.palette.colors[1],
    0.42
  )}, 0 10px 24px -14px ${hexToRgba(spec.palette.colors[0], 0.34)}`;

  return (
    <div
      ref={wrapRef}
      className="w-full flex items-center justify-center"
      style={{ height: `${stageHeight}px` }}
    >
      <div
        className={`relative overflow-hidden select-none ${
          motionReady
            ? 'transition-[width,height,border-radius,box-shadow] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
            : ''
        } ${className}`}
        style={{
          width: `${box.width}px`,
          height: `${box.height}px`,
          borderRadius: `${borderRadiusPx}px`,
          backgroundColor: spec.palette.base,
          boxShadow: ambientShadow,
        }}
      >
        {prevSrc && (
          <img
            src={prevSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover block"
          />
        )}
        <img
          src={displaySrc}
          alt={alt}
          draggable={false}
          className={`relative w-full h-full object-cover block transition-opacity duration-[280ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
            fadeIn ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {borderRadiusPx > 0 && (
          <div
            className={`absolute inset-0 pointer-events-none ring-1 ring-inset ring-black/[0.06] dark:ring-white/[0.08] ${
              motionReady
                ? 'transition-[border-radius] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                : ''
            }`}
            style={{ borderRadius: `${borderRadiusPx}px` }}
          />
        )}
      </div>
    </div>
  );
}
