import { useEffect, useRef, useState } from 'react';

const TICK_COUNT = 4;
const TICK_STEPS = [1, 2, 2.5, 5, 10];
const CHAR_WIDTH = 6.4;
const LABEL_GAP = 14;
const COLUMN_RADIUS = 4;

export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

export function niceTicks(min: number, max: number) {
  const rough = (max - min || 1) / TICK_COUNT;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = (TICK_STEPS.find((size) => size * magnitude >= rough) ?? 10) * magnitude;
  const first = Math.floor(min / step);
  const last = Math.max(first + 1, Math.ceil(max / step));
  return Array.from({ length: last - first + 1 }, (_, index) => (first + index) * step);
}

export const textWidth = (labels: string[]) =>
  Math.max(0, ...labels.map((label) => label.length)) * CHAR_WIDTH;

export const labelEvery = (labels: string[], slot: number) =>
  Math.max(1, Math.ceil((textWidth(labels) + LABEL_GAP) / slot));

export const linePath = (points: (readonly [number, number])[]) =>
  points
    .map(([x, y], index) => {
      const before = points[index - 1];
      if (!before) return `M${x},${y}`;
      const middle = (before[0] + x) / 2;
      return `C${middle},${before[1]} ${middle},${y} ${x},${y}`;
    })
    .join(' ');

export function columnPath(x: number, width: number, base: number, end: number) {
  const radius = Math.min(COLUMN_RADIUS, width / 2, Math.abs(base - end));
  const turn = end < base ? radius : -radius;
  return [
    `M${x},${base} V${end + turn}`,
    `Q${x},${end} ${x + radius},${end}`,
    `H${x + width - radius}`,
    `Q${x + width},${end} ${x + width},${end + turn}`,
    `V${base} Z`,
  ].join(' ');
}
