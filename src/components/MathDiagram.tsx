import { useId } from 'react';
import type { ReactNode } from 'react';
import type { DiagramSpec } from '../types/exam';
import { cn } from '../lib/format';

const INK = '#0F172A';
const COBALT = '#1D4ED8';
const AMBER = '#B45309';
const LINE = '#CBD5E1';
const MUTED = '#475569';
const SHADE = 'rgba(29, 78, 216, 0.14)';

const mono = '"JetBrains Mono", ui-monospace, monospace';
const serif = '"Crimson Pro", Georgia, serif';

function num(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}
function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}
function arr(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

interface RenderProps {
  params: Record<string, unknown>;
  patternId: string;
}

function SvgText({
  x,
  y,
  children,
  size = 12,
  fill = INK,
  anchor = 'middle',
  family = mono,
  weight = 500,
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  family?: string;
  weight?: number;
}) {
  return (
    <text
      x={x}
      y={y}
      fill={fill}
      fontFamily={family}
      fontSize={size}
      fontWeight={weight}
      textAnchor={anchor}
      dominantBaseline="middle"
    >
      {children}
    </text>
  );
}

function GridShaded({ params, patternId }: RenderProps) {
  const rows = Math.max(1, Math.min(12, Math.round(num(params.rows, 4))));
  const cols = Math.max(1, Math.min(12, Math.round(num(params.cols, 4))));
  const cell = num(params.cellSize, 34);
  const rawShaded = arr(params.shaded);
  const shaded = new Set<string>();
  for (const item of rawShaded) {
    if (Array.isArray(item) && item.length >= 2) {
      const r = Number(item[0]);
      const c = Number(item[1]);
      if (Number.isInteger(r) && Number.isInteger(c)) shaded.add(`${r},${c}`);
    } else if (typeof item === 'string' && /^\d+,\d+$/.test(item)) {
      shaded.add(item);
    }
  }
  const showLabels = params.showLabels === true;
  const margin = showLabels ? 22 : 10;
  const width = cols * cell + margin * 2;
  const height = rows * cell + margin * 2;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="diagram-svg" role="presentation">
      <defs>
        <pattern id={patternId} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke={COBALT} strokeWidth="1.2" opacity="0.45" />
        </pattern>
      </defs>
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => {
          const key = `${r},${c}`;
          const filled = shaded.has(key);
          return (
            <g key={key}>
              <rect
                x={margin + c * cell}
                y={margin + r * cell}
                width={cell}
                height={cell}
                fill={filled ? SHADE : '#FFFFFF'}
                stroke={INK}
                strokeWidth="1"
              />
              {filled && (
                <rect
                  x={margin + c * cell}
                  y={margin + r * cell}
                  width={cell}
                  height={cell}
                  fill={`url(#${patternId})`}
                  stroke="none"
                />
              )}
            </g>
          );
        }),
      )}
      {showLabels &&
        Array.from({ length: cols }, (_, c) => (
          <SvgText
            key={`c${c}`}
            x={margin + c * cell + cell / 2}
            y={margin / 2 + 2}
            size={9}
            fill={MUTED}
          >
            {c + 1}
          </SvgText>
        ))}
      {showLabels &&
        Array.from({ length: rows }, (_, r) => (
          <SvgText
            key={`r${r}`}
            x={margin / 2}
            y={margin + r * cell + cell / 2}
            size={9}
            fill={MUTED}
          >
            {r + 1}
          </SvgText>
        ))}
    </svg>
  );
}

function PolygonAngles({ params }: RenderProps) {
  const sides = Math.max(3, Math.min(10, Math.round(num(params.sides, 3))));
  const explicit = arr(params.vertices)
    .map((v) => {
      if (Array.isArray(v) && v.length >= 2) return [Number(v[0]), Number(v[1])] as const;
      return null;
    })
    .filter((v): v is readonly [number, number] => v !== null);
  const labels = arr(params.angleLabels).map((v) => str(v));
  const sideLabels = arr(params.sideLabels).map((v) => str(v));
  const radius = num(params.radius, 80);
  const cx = 140;
  const cy = 105;
  const vertices: readonly (readonly [number, number])[] =
    explicit.length >= 3
      ? explicit
      : Array.from({ length: sides }, (_, i) => {
          const angle = -Math.PI / 2 + (i * 2 * Math.PI) / sides;
          return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)] as const;
        });
  const points = vertices.map(([x, y]) => `${x},${y}`).join(' ');
  const centroid = vertices.reduce(
    (acc, [x, y]) => [acc[0] + x / vertices.length, acc[1] + y / vertices.length],
    [0, 0],
  );
  const rightAngleAt = num(params.rightAngleAt, -1);
  const viewW = Math.max(280, ...vertices.map(([x]) => x + 30));
  const viewH = Math.max(210, ...vertices.map(([, y]) => y + 30));

  return (
    <svg viewBox={`0 0 ${viewW} ${viewH}`} className="diagram-svg" role="presentation">
      <polygon points={points} fill="rgba(15,23,42,0.035)" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      {vertices.map(([x, y], i) => {
        const dx = centroid[0] - x;
        const dy = centroid[1] - y;
        const len = Math.hypot(dx, dy) || 1;
        const lx = x + (dx / len) * 18;
        const ly = y + (dy / len) * 18;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="2.6" fill={INK} />
            {labels[i] ? (
              <SvgText x={lx} y={ly} size={11} fill={COBALT} family={serif} weight={600}>
                {labels[i]}
              </SvgText>
            ) : null}
          </g>
        );
      })}
      {sideLabels.map((label, i) => {
        if (!label) return null;
        const [x1, y1] = vertices[i];
        const [x2, y2] = vertices[(i + 1) % vertices.length];
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const dx = mx - centroid[0];
        const dy = my - centroid[1];
        const len = Math.hypot(dx, dy) || 1;
        return (
          <SvgText
            key={`s${i}`}
            x={mx + (dx / len) * 14}
            y={my + (dy / len) * 14}
            size={11}
            fill={MUTED}
            family={serif}
          >
            {label}
          </SvgText>
        );
      })}
      {rightAngleAt >= 0 && rightAngleAt < vertices.length && (() => {
        const [x, y] = vertices[rightAngleAt];
        const [ax, ay] = vertices[(rightAngleAt + 1) % vertices.length];
        const [bx, by] = vertices[(rightAngleAt - 1 + vertices.length) % vertices.length];
        const u = [(ax - x) / (Math.hypot(ax - x, ay - y) || 1), (ay - y) / (Math.hypot(ax - x, ay - y) || 1)];
        const v = [(bx - x) / (Math.hypot(bx - x, by - y) || 1), (by - y) / (Math.hypot(bx - x, by - y) || 1)];
        const s = 11;
        const p1 = [x + u[0] * s, y + u[1] * s];
        const p2 = [x + u[0] * s + v[0] * s, y + u[1] * s + v[1] * s];
        const p3 = [x + v[0] * s, y + v[1] * s];
        return (
          <polyline
            points={`${p1[0]},${p1[1]} ${p2[0]},${p2[1]} ${p3[0]},${p3[1]}`}
            fill="none"
            stroke={COBALT}
            strokeWidth="1.2"
          />
        );
      })()}
    </svg>
  );
}

function CirclesTangent({ params }: RenderProps) {
  const r1 = Math.max(4, num(params.r1, 20));
  const r2 = Math.max(4, num(params.r2, 30));
  const maxWidth = 250;
  const scale = Math.min(2.6, maxWidth / (r1 + r2));
  const sr1 = r1 * scale;
  const sr2 = r2 * scale;
  const cy = 92;
  const x1 = 30 + sr1;
  const x2 = x1 + sr1 + sr2;
  const width = x2 + sr2 + 30;
  const showCenters = params.showCenters !== false;
  const tangentPoint = x1 + sr1;

  return (
    <svg viewBox={`0 0 ${Math.max(width, 300)} 180`} className="diagram-svg" role="presentation">
      <circle cx={x1} cy={cy} r={sr1} fill="none" stroke={INK} strokeWidth="1.6" />
      <circle cx={x2} cy={cy} r={sr2} fill="none" stroke={INK} strokeWidth="1.6" />
      {showCenters && (
        <>
          <circle cx={x1} cy={cy} r="2.4" fill={INK} />
          <circle cx={x2} cy={cy} r="2.4" fill={INK} />
          <line x1={x1} y1={cy} x2={x1} y2={cy - sr1} stroke={COBALT} strokeWidth="1" strokeDasharray="3 3" />
          <line x1={x2} y1={cy} x2={x2} y2={cy - sr2} stroke={COBALT} strokeWidth="1" strokeDasharray="3 3" />
          <SvgText x={x1 - 6} y={cy - sr1 / 2} size={11} fill={COBALT} anchor="end" family={serif} weight={600}>
            r₁
          </SvgText>
          <SvgText x={x2 + 6} y={cy - sr2 / 2} size={11} fill={COBALT} anchor="start" family={serif} weight={600}>
            r₂
          </SvgText>
        </>
      )}
      <circle cx={tangentPoint} cy={cy} r="3.2" fill={AMBER} />
      <line x1={x1} y1={cy} x2={x2} y2={cy} stroke={LINE} strokeWidth="1" strokeDasharray="2 4" />
    </svg>
  );
}

function NumberLine({ params }: RenderProps) {
  const min = num(params.min, 0);
  const max = num(params.max, 10);
  const span = Math.max(1, max - min);
  const left = 28;
  const width = 330;
  const axisY = 86;
  const px = (value: number) => left + ((value - min) / span) * width;
  const points = arr(params.points).map((p) => record(p));
  const jumps = arr(params.jumps).map((j) => record(j));
  const step = Math.max(1, Math.round(num(params.step, span <= 12 ? 1 : span / 10)));
  const ticks: number[] = [];
  const start = Math.ceil(min / step) * step;
  for (let t = start; t <= max + 1e-9; t += step) ticks.push(Number(t.toFixed(6)));

  return (
    <svg viewBox="0 0 386 150" className="diagram-svg" role="presentation">
      <line x1={left} y1={axisY} x2={left + width} y2={axisY} stroke={INK} strokeWidth="1.4" />
      <polygon
        points={`${left + width},${axisY} ${left + width - 7},${axisY - 4} ${left + width - 7},${axisY + 4}`}
        fill={INK}
      />
      {ticks.map((tick) => (
        <g key={tick}>
          <line x1={px(tick)} y1={axisY - 4} x2={px(tick)} y2={axisY + 4} stroke={INK} strokeWidth="1" />
          <SvgText x={px(tick)} y={axisY + 15} size={10} fill={MUTED}>
            {tick}
          </SvgText>
        </g>
      ))}
      {points.map((point, index) => {
        const value = num(point.value, min);
        const x = px(value);
        const filled = point.filled !== false;
        const label = str(point.label, String(value));
        return (
          <g key={index}>
            <circle
              cx={x}
              cy={axisY}
              r="4.4"
              fill={filled ? COBALT : '#FFFFFF'}
              stroke={COBALT}
              strokeWidth="1.6"
            />
            <SvgText x={x} y={axisY - 14} size={11} fill={COBALT} family={mono} weight={600}>
              {label}
            </SvgText>
          </g>
        );
      })}
      {jumps.map((jump, index) => {
        const from = px(num(jump.from, min));
        const to = px(num(jump.to, max));
        const mid = (from + to) / 2;
        const height = Math.min(40, Math.max(16, Math.abs(to - from) * 0.22));
        const label = str(jump.label);
        return (
          <g key={index}>
            <path
              d={`M ${from} ${axisY - 8} Q ${mid} ${axisY - 8 - height * 1.7} ${to} ${axisY - 8}`}
              fill="none"
              stroke={AMBER}
              strokeWidth="1.3"
            />
            {label ? (
              <SvgText x={mid} y={axisY - 12 - height} size={10} fill={AMBER}>
                {label}
              </SvgText>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

function Venn2({ params }: RenderProps) {
  const leftLabel = str(params.leftLabel, 'A');
  const rightLabel = str(params.rightLabel, 'B');
  const leftOnly = str(params.leftOnly, '');
  const rightOnly = str(params.rightOnly, '');
  const both = str(params.both, '');
  const outside = str(params.outside, '');
  return (
    <svg viewBox="0 0 360 230" className="diagram-svg" role="presentation">
      <rect x="6" y="8" width="348" height="192" rx="4" fill="none" stroke={LINE} strokeDasharray="4 4" />
      <circle cx="140" cy="112" r="68" fill="rgba(29,78,216,0.06)" stroke={COBALT} strokeWidth="1.6" />
      <circle cx="220" cy="112" r="68" fill="rgba(217,119,6,0.06)" stroke={AMBER} strokeWidth="1.6" />
      <SvgText x={100} y={48} size={12} fill={COBALT} family={serif} weight={600}>
        {leftLabel}
      </SvgText>
      <SvgText x={260} y={48} size={12} fill={AMBER} family={serif} weight={600}>
        {rightLabel}
      </SvgText>
      <SvgText x={102} y={112} size={15} fill={INK} weight={600}>
        {leftOnly}
      </SvgText>
      <SvgText x={258} y={112} size={15} fill={INK} weight={600}>
        {rightOnly}
      </SvgText>
      <SvgText x={180} y={112} size={15} fill={INK} weight={600}>
        {both}
      </SvgText>
      {outside ? (
        <SvgText x={335} y={190} size={11} fill={MUTED} anchor="end">
          {outside}
        </SvgText>
      ) : null}
    </svg>
  );
}

function Venn3({ params }: RenderProps) {
  const labels = arr(params.labels).map((l) => str(l));
  const regions = record(params.regions);
  const value = (key: string) => str(regions[key], '');
  const showOutside = str(params.outside, '');
  return (
    <svg viewBox="0 0 380 300" className="diagram-svg" role="presentation">
      <rect x="4" y="4" width="372" height="292" rx="4" fill="none" stroke={LINE} strokeDasharray="4 4" />
      <circle cx="160" cy="112" r="66" fill="rgba(29,78,216,0.06)" stroke={COBALT} strokeWidth="1.5" />
      <circle cx="220" cy="112" r="66" fill="rgba(217,119,6,0.06)" stroke={AMBER} strokeWidth="1.5" />
      <circle cx="190" cy="164" r="66" fill="rgba(21,128,61,0.06)" stroke="#15803D" strokeWidth="1.5" />
      <SvgText x={110} y={38} size={12} fill={COBALT} family={serif} weight={600}>
        {labels[0] ?? 'A'}
      </SvgText>
      <SvgText x={270} y={38} size={12} fill={AMBER} family={serif} weight={600}>
        {labels[1] ?? 'B'}
      </SvgText>
      <SvgText x={190} y={252} size={12} fill="#15803D" family={serif} weight={600}>
        {labels[2] ?? 'C'}
      </SvgText>
      <SvgText x={108} y={108} size={13} fill={INK} weight={600}>{value('aOnly')}</SvgText>
      <SvgText x={272} y={108} size={13} fill={INK} weight={600}>{value('bOnly')}</SvgText>
      <SvgText x={190} y={232} size={13} fill={INK} weight={600}>{value('cOnly')}</SvgText>
      <SvgText x={190} y={86} size={13} fill={INK} weight={600}>{value('abOnly')}</SvgText>
      <SvgText x={152} y={160} size={13} fill={INK} weight={600}>{value('acOnly')}</SvgText>
      <SvgText x={228} y={160} size={13} fill={INK} weight={600}>{value('bcOnly')}</SvgText>
      <SvgText x={190} y={132} size={13} fill={INK} weight={600}>{value('abc')}</SvgText>
      {showOutside ? (
        <SvgText x={356} y={282} size={11} fill={MUTED} anchor="end">
          {showOutside}
        </SvgText>
      ) : null}
    </svg>
  );
}

function ClockFace({ params }: RenderProps) {
  const hour = ((num(params.hour, 3) % 12) + 12) % 12;
  const minute = ((num(params.minute, 0) % 60) + 60) % 60;
  const cx = 100;
  const cy = 100;
  const r = 82;
  const minuteAngle = (minute * 6 - 90) * (Math.PI / 180);
  const hourAngle = ((hour + minute / 60) * 30 - 90) * (Math.PI / 180);
  const hand = (angle: number, length: number) => ({
    x: cx + Math.cos(angle) * length,
    y: cy + Math.sin(angle) * length,
  });
  const minuteEnd = hand(minuteAngle, r - 14);
  const hourEnd = hand(hourAngle, r - 34);
  return (
    <svg viewBox="0 0 200 200" className="diagram-svg" role="presentation">
      <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke={INK} strokeWidth="1.8" />
      {Array.from({ length: 60 }, (_, i) => {
        const angle = (i * 6 - 90) * (Math.PI / 180);
        const major = i % 5 === 0;
        const outer = r - 3;
        const inner = r - (major ? 10 : 6);
        return (
          <line
            key={i}
            x1={cx + Math.cos(angle) * inner}
            y1={cy + Math.sin(angle) * inner}
            x2={cx + Math.cos(angle) * outer}
            y2={cy + Math.sin(angle) * outer}
            stroke={major ? INK : LINE}
            strokeWidth={major ? 1.4 : 0.8}
          />
        );
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const value = i === 0 ? 12 : i;
        const angle = (value * 30 - 90) * (Math.PI / 180);
        return (
          <SvgText
            key={value}
            x={cx + Math.cos(angle) * (r - 25)}
            y={cy + Math.sin(angle) * (r - 25)}
            size={12}
            fill={INK}
            family={serif}
            weight={600}
          >
            {value}
          </SvgText>
        );
      })}
      <line x1={cx} y1={cy} x2={hourEnd.x} y2={hourEnd.y} stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={minuteEnd.x} y2={minuteEnd.y} stroke={COBALT} strokeWidth="3" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="4" fill={COBALT} />
    </svg>
  );
}

function BarChart({ params }: RenderProps) {
  const categories = arr(params.categories).map((c) => str(c));
  const values = arr(params.values).map((v) => num(v, 0));
  const maxValue = Math.max(1, num(params.max, Math.max(...values, 1)));
  const unit = str(params.unit);
  const left = 42;
  const bottom = 178;
  const plotWidth = 300;
  const plotHeight = 128;
  const count = Math.max(1, categories.length);
  const band = plotWidth / count;
  const barWidth = Math.min(44, band * 0.58);
  const labelEvery = categories.length > 6 ? 2 : 1;
  return (
    <svg viewBox="0 0 380 220" className="diagram-svg" role="presentation">
      {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
        const y = bottom - frac * plotHeight;
        return (
          <g key={frac}>
            <line x1={left} y1={y} x2={left + plotWidth} y2={y} stroke={frac === 0 ? INK : LINE} strokeWidth={frac === 0 ? 1.3 : 0.8} />
            <SvgText x={left - 7} y={y} size={9} fill={MUTED} anchor="end">
              {Math.round(maxValue * frac)}
            </SvgText>
          </g>
        );
      })}
      {values.map((value, index) => {
        const height = Math.max(0, (value / maxValue) * plotHeight);
        const x = left + band * index + (band - barWidth) / 2;
        const y = bottom - height;
        return (
          <g key={index}>
            <rect x={x} y={y} width={barWidth} height={height} fill="rgba(29,78,216,0.14)" stroke={COBALT} strokeWidth="1.2" />
            <SvgText x={x + barWidth / 2} y={y - 9} size={10} fill={COBALT} weight={600}>
              {value}
            </SvgText>
            {index % labelEvery === 0 && (
              <SvgText x={x + barWidth / 2} y={bottom + 14} size={9} fill={MUTED} family={serif}>
                {categories[index] ?? ''}
              </SvgText>
            )}
          </g>
        );
      })}
      {unit ? (
        <SvgText x={left} y={bottom + 32} size={9} fill={MUTED} anchor="start">
          {unit}
        </SvgText>
      ) : null}
    </svg>
  );
}

function CubeNet({ params }: RenderProps) {
  const labels = arr(params.labels).map((l) => str(l));
  const shaded = new Set(arr(params.shaded).map((v) => Number(v)));
  const cell = 54;
  const margin = 14;
  const placements: [number, number][] = [
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
    [3, 1],
    [1, 2],
  ];
  return (
    <svg viewBox={`0 0 ${4 * cell + margin * 2} ${3 * cell + margin * 2}`} className="diagram-svg" role="presentation">
      {placements.map(([col, row], index) => {
        const x = margin + col * cell;
        const y = margin + row * cell;
        const filled = shaded.has(index + 1);
        return (
          <g key={index}>
            <rect x={x} y={y} width={cell} height={cell} fill={filled ? SHADE : '#FFFFFF'} stroke={INK} strokeWidth="1.3" />
            {labels[index] ? (
              <SvgText x={x + cell / 2} y={y + cell / 2} size={13} fill={INK} family={serif} weight={600}>
                {labels[index]}
              </SvgText>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

function CoordinatePlane({ params }: RenderProps) {
  const rangeRaw = params.range;
  const range = Array.isArray(rangeRaw)
    ? [num(rangeRaw[0], -5), num(rangeRaw[1], 5)] as const
    : [-5, 5] as const;
  const [min, max] = range;
  const span = Math.max(1, max - min);
  const size = 300;
  const pad = 28;
  const plot = size - pad * 2;
  const px = (x: number) => pad + ((x - min) / span) * plot;
  const py = (y: number) => size - pad - ((y - min) / span) * plot;
  const points = arr(params.points).map((p) => record(p));
  const lines = arr(params.lines).map((l) => record(l));
  const step = Math.max(1, Math.round(num(params.gridStep, span <= 12 ? 1 : span / 8)));
  const ticks: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max + 1e-9; t += step) ticks.push(Number(t.toFixed(6)));

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="diagram-svg" role="presentation">
      <rect x={pad} y={pad} width={plot} height={plot} fill="#FFFFFF" stroke={LINE} />
      {ticks.map((t) => (
        <g key={t}>
          <line x1={px(t)} y1={pad} x2={px(t)} y2={size - pad} stroke={LINE} strokeWidth="0.7" />
          <line x1={pad} y1={py(t)} x2={size - pad} y2={py(t)} stroke={LINE} strokeWidth="0.7" />
        </g>
      ))}
      <line x1={pad} y1={py(0)} x2={size - pad} y2={py(0)} stroke={INK} strokeWidth="1.3" />
      <line x1={px(0)} y1={pad} x2={px(0)} y2={size - pad} stroke={INK} strokeWidth="1.3" />
      {ticks.map((t) => (
        <g key={`lab${t}`}>
          {t !== 0 && (
            <>
              <SvgText x={px(t)} y={size - pad + 10} size={8} fill={MUTED}>
                {t}
              </SvgText>
              <SvgText x={pad - 8} y={py(t)} size={8} fill={MUTED} anchor="end">
                {t}
              </SvgText>
            </>
          )}
        </g>
      ))}
      <SvgText x={size - pad + 2} y={py(0) - 8} size={10} fill={MUTED} anchor="end">x</SvgText>
      <SvgText x={px(0) + 8} y={pad + 4} size={10} fill={MUTED}>y</SvgText>
      {lines.map((line, index) => {
        const from = arr(line.from).map((v) => Number(v));
        const to = arr(line.to).map((v) => Number(v));
        if (from.length < 2 || to.length < 2) return null;
        return (
          <line
            key={index}
            x1={px(from[0] as number)}
            y1={py(from[1] as number)}
            x2={px(to[0] as number)}
            y2={py(to[1] as number)}
            stroke={COBALT}
            strokeWidth="1.4"
            strokeDasharray={line.dashed === true ? '4 4' : undefined}
          />
        );
      })}
      {points.map((point, index) => {
        const x = num(point.x, 0);
        const y = num(point.y, 0);
        const label = str(point.label);
        return (
          <g key={index}>
            <circle cx={px(x)} cy={py(y)} r="3.4" fill={COBALT} />
            {label ? (
              <SvgText x={px(x) + 8} y={py(y) - 8} size={10} fill={COBALT} anchor="start" weight={600}>
                {label}
              </SvgText>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

function BalanceScale({ params }: RenderProps) {
  const left = arr(params.left).map((v) => str(v));
  const right = arr(params.right).map((v) => str(v));
  const tilt = params.tilt === true;
  const leftY = tilt ? 104 : 96;
  const rightY = tilt ? 88 : 96;
  const cx = 180;
  const beamY = 56;
  return (
    <svg viewBox="0 0 360 190" className="diagram-svg" role="presentation">
      <line x1={cx} y1={beamY} x2={cx} y2={150} stroke={INK} strokeWidth="3" />
      <line x1={cx - 46} y1={150} x2={cx + 46} y2={150} stroke={INK} strokeWidth="3" />
      <line
        x1={70}
        y1={leftY - 4}
        x2={290}
        y2={rightY - 4}
        stroke={INK}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx={cx} cy={beamY} r="4" fill={AMBER} />
      {[{ x: 70, y: leftY, items: left }, { x: 290, y: rightY, items: right }].map((pan, index) => (
        <g key={index}>
          <line x1={pan.x} y1={pan.y - 4} x2={pan.x} y2={pan.y + 10} stroke={INK} strokeWidth="1" />
          <path
            d={`M ${pan.x - 42} ${pan.y + 10} Q ${pan.x} ${pan.y + 42} ${pan.x + 42} ${pan.y + 10}`}
            fill="none"
            stroke={INK}
            strokeWidth="1.6"
          />
          {pan.items.map((item, i) => (
            <g key={i}>
              <rect
                x={pan.x - 20 + i * 13}
                y={pan.y - 24}
                width={16}
                height={16}
                rx="2"
                fill="rgba(29,78,216,0.12)"
                stroke={COBALT}
              />
              <SvgText x={pan.x - 12 + i * 13} y={pan.y - 15.5} size={9} fill={INK} weight={600}>
                {item}
              </SvgText>
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

function renderDiagram(spec: DiagramSpec, patternId: string) {
  const params = spec.params ?? {};
  switch (spec.type) {
    case 'grid_shaded':
      return <GridShaded params={params} patternId={patternId} />;
    case 'polygon_angles':
      return <PolygonAngles params={params} patternId={patternId} />;
    case 'circles_tangent':
      return <CirclesTangent params={params} patternId={patternId} />;
    case 'number_line':
      return <NumberLine params={params} patternId={patternId} />;
    case 'venn_2':
      return <Venn2 params={params} patternId={patternId} />;
    case 'venn_3':
      return <Venn3 params={params} patternId={patternId} />;
    case 'clock_face':
      return <ClockFace params={params} patternId={patternId} />;
    case 'bar_chart':
      return <BarChart params={params} patternId={patternId} />;
    case 'cube_net':
      return <CubeNet params={params} patternId={patternId} />;
    case 'coordinate_plane':
      return <CoordinatePlane params={params} patternId={patternId} />;
    case 'balance_scale':
      return <BalanceScale params={params} patternId={patternId} />;
    default:
      return null;
  }
}

export function MathDiagram({
  spec,
  className,
}: {
  spec: DiagramSpec;
  className?: string;
}) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const patternId = `diag-${reactId}`;
  const label = spec.caption ?? `${spec.type.replace(/_/g, ' ')} diagram`;
  return (
    <figure className={cn('diagram-container my-4 flex flex-col items-center', className)}>
      <div className="diagram-frame w-full max-w-[24rem]" role="img" aria-label={label}>
        {renderDiagram(spec, patternId)}
      </div>
      {spec.caption ? (
        <figcaption className="mt-2 max-w-sm text-center text-[11px] leading-snug text-faint">
          {spec.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
