import { useEffect, useRef, useState } from 'react';
import type { Expedition, Point } from '../../../shared/types';
import { paintCoast, sizeOf } from '../lib/paint';

interface Props {
  doc: Expedition;
  height: number;
  onPick: (point: Point) => void;
}

export function CoastMap({ doc, height, onPick }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hover, setHover] = useState<Point | null>(null);
  const [spark, setSpark] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setSpark(value => (value + 1) % 8), 180);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    const ctx = node.getContext('2d');
    if (!ctx) return;
    const { width, height: pixelHeight } = sizeOf(doc);
    const ratio = window.devicePixelRatio || 1;
    node.width = width * ratio;
    node.height = pixelHeight * ratio;
    node.style.width = `${width}px`;
    node.style.height = `${pixelHeight}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    paintCoast(ctx, doc, height, hover, spark / 8);
  }, [doc, height, hover, spark]);

  function pointFrom(event: { clientX: number; clientY: number }): Point | null {
    const node = canvas.current;
    if (!node) return null;
    const box = node.getBoundingClientRect();
    const x = Math.floor(((event.clientX - box.left) / box.width) * doc.width);
    const y = Math.floor(((event.clientY - box.top) / box.height) * doc.height);
    if (x < 0 || y < 0 || x >= doc.width || y >= doc.height) return null;
    return { x, y };
  }

  return (
    <canvas
      ref={canvas}
      className="coast-map"
      onMouseMove={event => setHover(pointFrom(event))}
      onMouseLeave={() => setHover(null)}
      onClick={event => {
        const point = pointFrom(event);
        if (point) onPick(point);
      }}
    />
  );
}
