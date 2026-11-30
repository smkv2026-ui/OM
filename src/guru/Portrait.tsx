/**
 * A Guru portrait with a living scene: the painting, with flickering fire, rising sparks, twinkling
 * stars, a breathing glow with the Om, and the Padukas on a lotus drawn on top. Zoom with wheel / pinch, drag to pan.
 */
import { useEffect, useState } from 'react';
import { asset, LotusPadukas } from './art';

const OM_ASPECT = 366 / 316;
import { useZoom } from './zoom';

export interface PortraitSub {
  image: string;
  size: [number, number];
  fire?: [number, number];
  stars?: [number, number, number, number][];
  /** soft breathing glow: centre x, y and radius */
  aura?: [number, number, number];
  /** area where dust motes drift in the light */
  motes?: [number, number, number, number];
  /** Om above the head: centre x, y and width */
  om?: [number, number, number];
  /** Padukas on the lotus below the figure: centre and width */
  padukas?: { cx: number; cy: number; w: number; art: { lotus: string; padukas: string } };
  /** the picture shown by "Zoom & see" */
  see?: { src: string; size: [number, number]; title: string };
  title: string;
}
export interface PortraitLayers {
  fire: boolean;
  stars: boolean;
  padukas: boolean;
  glow: boolean;
}

const hash = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export function usePortraitZoom(sub: PortraitSub) {
  const [w, h] = sub.size;
  return useZoom({ x: 0, y: 0, w, h }, 6);
}

export function Portrait({ sub, layers, zoom, reduce }: { sub: PortraitSub; layers: PortraitLayers; zoom: ReturnType<typeof useZoom>; reduce: boolean }) {
  const [w, h] = sub.size;
  const [t, setT] = useState(0);
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      setT((now - t0) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);
  const fire = sub.fire;
  const flick = (k: number) => 0.85 + 0.15 * Math.sin(t * (7 + k) + k * 2) * Math.sin(t * (3.1 + k * 0.7) + k);
  return (
    <svg viewBox={zoom.viewBox} preserveAspectRatio="xMidYMid meet" className="h-full w-full select-none" {...zoom.bind}>
      <defs>
        <radialGradient id="pf-glow">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.85" />
          <stop offset="0.35" stopColor="#ff8a2a" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ff6a00" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pf-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#fff4c2" />
          <stop offset="0.35" stopColor="#ffc04a" />
          <stop offset="0.75" stopColor="#ff6a1a" />
          <stop offset="1" stopColor="#c8240a" stopOpacity="0" />
        </linearGradient>
        <filter id="pf-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      <defs>
        <radialGradient id="pf-om-glow">
          <stop offset="0" stopColor="#fff6d6" stopOpacity="1" />
          <stop offset="0.45" stopColor="#ffd56a" stopOpacity="0.9" />
          <stop offset="0.75" stopColor="#f0a828" stopOpacity="0.4" />
          <stop offset="1" stopColor="#e08a10" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pf-aura">
          <stop offset="0" stopColor="#fff1c8" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#ffd88a" stopOpacity="0.18" />
          <stop offset="1" stopColor="#ffd88a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <image href={asset(sub.image)} x={0} y={0} width={w} height={h} />
      {layers.glow && sub.aura && (
        <g style={{ mixBlendMode: 'screen' }} pointerEvents="none">
          <ellipse cx={sub.aura[0]} cy={sub.aura[1]} rx={sub.aura[2] * (1 + 0.05 * Math.sin(t * 0.8))} ry={sub.aura[2] * 1.45 * (1 + 0.05 * Math.sin(t * 0.8))} fill="url(#pf-aura)" opacity={0.55 + 0.25 * Math.sin(t * 0.8)} />
        </g>
      )}
      {layers.glow &&
        sub.motes &&
        Array.from({ length: 46 }, (_, i) => {
          const [x0, y0, x1, y1] = sub.motes!;
          const f = (t * (0.012 + hash(i, 21) * 0.02) + hash(i, 22)) % 1;
          const x = x0 + hash(i, 23) * (x1 - x0) + Math.sin(t * 0.3 + i) * 25;
          const y = y1 - f * (y1 - y0);
          const tw = 0.4 + 0.6 * Math.max(0, Math.sin(t * (0.7 + hash(i, 24)) + i));
          return <circle key={`m${i}`} cx={x} cy={y} r={1.4 + hash(i, 25) * 2.2} fill="#fff4d6" opacity={Math.sin(f * Math.PI) * tw * 0.75} pointerEvents="none" />;
        })}

      {layers.stars &&
        (sub.stars ?? []).map(([x0, y0, x1, y1], r) =>
          Array.from({ length: 34 }, (_, i) => {
            const x = x0 + hash(i, r + 1) * (x1 - x0);
            const y = y0 + hash(i, r + 2) ** 1.4 * (y1 - y0);
            const tw = Math.max(0, Math.sin(t * (0.6 + hash(i, 3) * 1.4) + i * 2.3)) ** 6;
            return tw > 0.02 ? <circle key={`${r}-${i}`} cx={x} cy={y} r={1.6 + tw * 2.2} fill="#ffffff" opacity={tw * 0.95} /> : null;
          }),
        )}

      {layers.fire && fire && (
        <g style={{ mixBlendMode: 'screen' }}>
          <circle cx={fire[0]} cy={fire[1] - 20} r={260 * flick(0)} fill="url(#pf-glow)" opacity={0.55} />
          {[-28, -12, 4, 18, 30].map((dx, k) => {
            const hgt = (70 + 50 * hash(k, 9)) * (0.75 + 0.35 * Math.abs(Math.sin(t * (5 + k) + k * 1.7)));
            const sway = Math.sin(t * (3 + k * 0.6) + k) * 9;
            const bw = 14 + 6 * hash(k, 4);
            const x = fire[0] + dx;
            const y = fire[1] + 4;
            return (
              <path
                key={k}
                d={`M${x - bw} ${y} C${x - bw} ${y - hgt * 0.45} ${x + sway - bw * 0.3} ${y - hgt * 0.7} ${x + sway} ${y - hgt} C${x + sway + bw * 0.3} ${y - hgt * 0.7} ${x + bw} ${y - hgt * 0.45} ${x + bw} ${y}Z`}
                fill="url(#pf-flame)"
                opacity={0.85}
                filter="url(#pf-soft)"
              />
            );
          })}
          {Array.from({ length: 22 }, (_, i) => {
            const f = (t * (0.35 + hash(i, 5) * 0.3) + hash(i, 6)) % 1;
            const x = fire[0] + (hash(i, 7) - 0.5) * 60 + Math.sin(t * 2 + i) * 14 * f;
            const y = fire[1] - 30 - f * 320;
            return <circle key={i} cx={x} cy={y} r={2.4 * (1 - f) + 0.6} fill="#ffcc66" opacity={(1 - f) * 0.9} />;
          })}
        </g>
      )}

      {/* Padukas on the lotus, below the figure */}
      {layers.padukas && sub.padukas && (
        <g transform={`translate(${sub.padukas.cx} ${sub.padukas.cy})`} style={{ filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.55))' }}>
          <LotusPadukas w={sub.padukas.w} art={sub.padukas.art} />
        </g>
      )}

      {/* Om above the head with a golden circular glow behind it */}
      {layers.glow && sub.om && (() => {
        const [ox, oy, ow] = sub.om;
        const oh = ow * OM_ASPECT;
        const pulse = 1 + 0.05 * Math.sin(t * 1.2);
        return (
          <g pointerEvents="none">
            <circle cx={ox} cy={oy} r={ow * 0.95 * pulse} fill="url(#pf-om-glow)" />
            <circle cx={ox} cy={oy} r={ow * 0.62} fill="none" stroke="#ffd878" strokeOpacity={0.55 + 0.2 * Math.sin(t * 1.2)} strokeWidth={ow * 0.025} />
            <image href={asset('guru/om.png')} x={ox - ow / 2} y={oy - oh / 2} width={ow} height={oh} />
          </g>
        );
      })()}
    </svg>
  );
}

/** Full-screen picture: wheel / pinch to zoom, drag to pan, double-tap to zoom in. */
export function ImageViewer({ src, size, title, onClose }: { src: string; size: [number, number]; title: string; onClose: () => void }) {
  const [w, h] = size;
  const zoom = useZoom({ x: -w * 0.03, y: -h * 0.03, w: w * 1.06, h: h * 1.06 }, 10);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[100] flex flex-col" style={{ background: 'color-mix(in oklab, var(--bg) 92%, black)' }} role="dialog" aria-modal="true" aria-label={title}>
      <div className="pt-safe flex shrink-0 items-center gap-2 px-4 py-2">
        <p className="font-display min-w-0 flex-1 truncate text-lg">{title}</p>
        <button className="btn btn-icon !rounded-full" onClick={onClose} aria-label="Close" autoFocus>
          ✕
        </button>
      </div>
      <svg viewBox={zoom.viewBox} className="min-h-0 w-full flex-1 select-none" {...zoom.bind}>
        <image href={asset(src)} x={0} y={0} width={w} height={h} />
      </svg>
      <div className="pb-safe flex shrink-0 flex-wrap items-center justify-center gap-2 px-4 py-3">
        <div className="glass flex items-center gap-1 rounded-2xl p-1">
          <button className="btn btn-icon !h-9 !min-h-9 !w-9 !min-w-9 !rounded-xl !p-0" onClick={zoom.zoomOut} disabled={zoom.k <= 1} aria-label="Zoom out">
            −
          </button>
          <span className="w-12 text-center text-xs tabular-nums text-muted">{Math.round(zoom.k * 100)}%</span>
          <button className="btn btn-icon !h-9 !min-h-9 !w-9 !min-w-9 !rounded-xl !p-0" onClick={zoom.zoomIn} disabled={zoom.k >= 10} aria-label="Zoom in">
            +
          </button>
        </div>
        <button className="btn glass !min-h-10 !rounded-2xl text-xs" onClick={zoom.reset}>
          Fit
        </button>
        <p className="w-full text-center text-[0.7rem] text-faint">Pinch or scroll to zoom · drag to move · double-tap to zoom in</p>
      </div>
    </div>
  );
}
