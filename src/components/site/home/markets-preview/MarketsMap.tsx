'use client';
import { useEffect, useRef, useState } from 'react';
import s from './MarketsMap.module.css';
import { W, H, HUB, BASE, SHAPES, CENTERS, ROUTES, Pt } from './mapData';

const REGIONS = [
  { name: 'Gulf (GCC)', color: '#1d6a86', list: ['Oman', 'UAE', 'Saudi Arabia', 'Qatar', 'Bahrain', 'Kuwait'] },
  { name: 'Levant', color: '#d96f4e', list: ['Jordan', 'Lebanon', 'Syria'] },
  { name: 'Wider Middle East', color: '#735a9c', list: ['Iraq', 'Yemen', 'Türkiye'] },
  { name: 'North Africa', color: '#c08a35', list: ['Egypt', 'Libya'] },
  { name: 'Sub-Saharan Africa', color: '#2f8f62', list: ['Chad', 'Ghana', 'Senegal', 'Tanzania'] },
  { name: 'Europe', color: '#46699a', list: ['Germany'] },
];
const OVERVIEW_SHIPS = ['UAE', 'Saudi Arabia', 'Kuwait', 'Tanzania', 'Türkiye', 'Ghana', 'Germany'];
const CROWDED = ['UAE', 'Qatar', 'Bahrain', 'Kuwait', 'Lebanon', 'Jordan', 'Syria'];
const FULL = [0, 0, W, H];

// Catmull-Rom smoothing through the waypoints
const curve = (p: Pt[]) =>
  p.slice(1).reduce((d, b, i) => {
    const a = p[i], z = p[i - 1] ?? a, n = p[i + 2] ?? b;
    return `${d}C${a[0] + (b[0] - z[0]) / 8},${a[1] + (b[1] - z[1]) / 8} ${b[0] - (n[0] - a[0]) / 8},${b[1] - (n[1] - a[1]) / 8} ${b[0]},${b[1]}`;
  }, `M${p[0]}`);

function viewFor(i: number) {
  if (i < 0) return FULL;
  const pts = [...REGIONS[i].list.map((c) => CENTERS[c]), HUB];
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const w = Math.min(W, Math.max(260, x1 - x0 + 110, ((y1 - y0 + 110) * W) / H)), h = (w * H) / W;
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max, v));
  return [clamp((x0 + x1 - w) / 2, W - w), clamp((y0 + y1 - h) / 2, H - h), w, h];
}

export default function MarketsMap() {
  const [active, setActive] = useState(-1);
  const [view, setView] = useState(FULL);
  const [px, setPx] = useState(700);
  const [still, setStill] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const cur = useRef(FULL);

  useEffect(() => {
    const el = svg.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setStill(reduced);
    const ro = new ResizeObserver(([e]) => setPx(e.contentRect.width || 700));
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? el.unpauseAnimations() : el.pauseAnimations()));
    ro.observe(el);
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);

  useEffect(() => {
    const from = cur.current, to = viewFor(active), start = performance.now();
    let id = 0;
    const tick = (now: number) => {
      const t = still ? 1 : Math.max(0, Math.min(1, (now - start) / 800));
      const e = 1 - (1 - t) ** 3;
      cur.current = from.map((v, i) => v + (to[i] - v) * e);
      setView(cur.current);
      if (t < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [active, still]);

  const u = view[2] / px; // map units per screen pixel
  const shown = active < 0 ? REGIONS : [REGIONS[active]];
  const color = (c: string) => shown.find((r) => r.list.includes(c))?.color;
  const showLabel = (c: string) =>
    active < 0 ? px >= 560 && !CROWDED.includes(c) : REGIONS[active].list.includes(c);

  return (
    <section className={s.section} aria-labelledby="markets-title">
      <div className={s.copy}>
        <h2 id="markets-title">From Duqm to 19 markets.</h2>
        <p>Our location by the Arabian Sea gives direct access to global shipping routes.</p>
        <div className={s.regions}>
          <button aria-pressed={active < 0} onClick={() => setActive(-1)}><b>All markets</b></button>
          {REGIONS.map((r, i) => (
            <button key={r.name} aria-pressed={active === i} onClick={() => setActive(i)}
              style={{ '--c': r.color } as React.CSSProperties}>
              <b>{r.name}</b>
              <span>{r.list.join(', ')}</span>
            </button>
          ))}
        </div>
        <p className={s.picked} aria-live="polite">{shown.flatMap((r) => r.list).join(', ')}</p>
      </div>

      <div className={s.map}>
        <svg ref={svg} viewBox={view.join(' ')} role="img" aria-label="Animated map of shipping routes from Duqm, Oman, to 19 markets">
          <path className={s.land} d={BASE} />
          {Object.entries(SHAPES).map(([c, d]) => (
            <path key={c} className={s.land} d={d} style={{ fill: color(c) }} />
          ))}
          {Object.entries(ROUTES).filter(([c]) => color(c)).map(([c, r]) => (
            <g key={c}>
              <path id={`lane-${c.replace(/\s/g, '')}`} className={s.lane} d={curve(r.sea)} />
              {r.land && <path className={s.overland} d={curve(r.land)} />}
            </g>
          ))}
          {!still && Object.keys(ROUTES)
            .filter((c) => color(c) && (active >= 0 || OVERVIEW_SHIPS.includes(c)))
            .map((c, i) => {
              const dur = `${9 + (i % 4) * 3 + (ROUTES[c].sea.length > 9 ? 10 : 0)}s`;
              return (
                <g key={`${active}-${c}`} opacity="0">
                  <g transform={`scale(${u * (px < 560 ? 0.8 : 1)})`}>
                    <path d="M-17 0H-9" stroke="#fff" strokeWidth="2" opacity=".8" />
                    <path className={s.hull} d="M-9-4.5H4L11 0L4 4.5H-9Z" />
                    <path fill="#6fd0ee" d="M-6-2.5H2V2.5H-6Z" />
                  </g>
                  <animateMotion dur={dur} begin={`-${i * 3.3}s`} repeatCount="indefinite" rotate="auto">
                    <mpath href={`#lane-${c.replace(/\s/g, '')}`} />
                  </animateMotion>
                  <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.08;.9;1" dur={dur} begin={`-${i * 3.3}s`} repeatCount="indefinite" />
                </g>
              );
            })}
          {Object.entries(CENTERS).filter(([c]) => color(c) && showLabel(c)).map(([c, [x, y]]) => (
            <text key={c} className={s.label} x={x} y={y} fontSize={11.5 * u} strokeWidth={3 * u}>{c}</text>
          ))}
          <g transform={`translate(${HUB}) scale(${u})`}>
            {!still && (
              <circle r="6" fill="none" stroke="#1f3a68" strokeWidth="1.5">
                <animate attributeName="r" values="6;22" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0" dur="2s" repeatCount="indefinite" />
              </circle>
            )}
            <circle r="6" fill="#1f3a68" stroke="#fff" strokeWidth="2" />
            <text className={s.label} x="10" y="17" fontSize="13" strokeWidth="3">Duqm</text>
          </g>
        </svg>
      </div>
    </section>
  );
}
