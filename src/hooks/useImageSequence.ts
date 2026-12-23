import { useCallback, useEffect, useMemo, useRef, type RefObject } from "react";
import { sequenceUrls, type SequenceDef } from "../data/assets";

export interface UseImageSequenceOptions {
  def: SequenceDef;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  fit?: "contain" | "cover";
  /** rotate the sequence -90° when the canvas is portrait (used for the landscape hero strip) */
  rotateOnPortrait?: boolean;
  /** frames loaded immediately on mount */
  eager?: number;
  /** device-pixel-ratio cap – keeps mid-range phones smooth */
  maxDpr?: number;
}

const isSmallScreen = () =>
  typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;

/**
 * Loads an image sequence progressively and draws it to a <canvas>.
 * No React state is touched while scrolling: GSAP mutates `playhead.frame`
 * and calls `render()` directly.
 */
export function useImageSequence({
  def,
  canvasRef,
  fit = "contain",
  rotateOnPortrait = false,
  eager = 10,
  maxDpr = 2,
}: UseImageSequenceOptions) {
  const playhead = useMemo(() => ({ frame: 0 }), []);
  const images = useRef<(HTMLImageElement | undefined)[]>([]);
  const lastDrawn = useRef({ idx: -1, w: 0, h: 0 });
  const optsRef = useRef({ fit, rotateOnPortrait });
  optsRef.current = { fit, rotateOnPortrait };

  const render = useCallback(
    (force = false) => {
      const canvas = canvasRef.current;
      const list = images.current;
      if (!canvas || !list.length) return;
      const idx = Math.max(0, Math.min(def.count - 1, Math.round(playhead.frame)));
      const last = lastDrawn.current;
      if (!force && last.idx === idx && last.w === canvas.width && last.h === canvas.height) return;

      // nearest decoded frame (prefer earlier ones so reverse/forward scrubbing never flashes blank)
      let img: HTMLImageElement | undefined;
      for (let d = 0; d < def.count && !img; d++) {
        const a = list[idx - d];
        const b = list[idx + d];
        if (a?.complete && a.naturalWidth) img = a;
        else if (b?.complete && b.naturalWidth) img = b;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx || !img) return;

      const cw = canvas.width;
      const ch = canvas.height;
      const rot = optsRef.current.rotateOnPortrait && ch > cw;
      const W = rot ? ch : cw;
      const H = rot ? cw : ch;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const s = optsRef.current.fit === "cover" ? Math.max(W / iw, H / ih) : Math.min(W / iw, H / ih);
      const dw = iw * s;
      const dh = ih * s;

      ctx.clearRect(0, 0, cw, ch);
      ctx.save();
      ctx.translate(cw / 2, ch / 2);
      if (rot) ctx.rotate(-Math.PI / 2);
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
      lastDrawn.current = { idx, w: cw, h: ch };
    },
    [canvasRef, def.count, playhead]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    const urls = sequenceUrls(def, isSmallScreen());
    const list: (HTMLImageElement | undefined)[] = new Array(def.count);
    images.current = list;
    lastDrawn.current = { idx: -1, w: 0, h: 0 };

    const load = (i: number) =>
      new Promise<void>((resolve) => {
        if (list[i] || cancelled) return resolve();
        const im = new Image();
        im.decoding = "async";
        im.onload = () => {
          list[i] = im;
          resolve();
        };
        im.onerror = () => resolve();
        im.src = urls[i];
      });

    // 1 — preload the initial frames so the first paint is instant
    const eagerCount = Math.min(eager, def.count);
    Promise.all(Array.from({ length: eagerCount }, (_, i) => load(i))).then(() => {
      if (!cancelled) render(true);
    });

    // 2 — progressively stream the rest once the canvas is near the viewport
    let started = false;
    const streamRest = async () => {
      if (started) return;
      started = true;
      const queue = Array.from({ length: def.count - eagerCount }, (_, i) => i + eagerCount);
      const workers = Array.from({ length: isSmallScreen() ? 3 : 5 }, async () => {
        while (queue.length && !cancelled) {
          await load(queue.shift()!);
          if (queue.length % 6 === 0) render();
        }
      });
      await Promise.all(workers);
      if (!cancelled) render(true);
    };
    const io = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && streamRest(),
      { rootMargin: "200% 0px 200% 0px" }
    );
    io.observe(canvas);

    // 3 — responsive canvas sizing
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        render(true);
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    return () => {
      cancelled = true;
      io.disconnect();
      ro.disconnect();
      // release decoded bitmaps
      list.forEach((im) => {
        if (im) im.src = "";
      });
      images.current = [];
    };
  }, [def, canvasRef, eager, maxDpr, render]);

  return { playhead, render, count: def.count };
}
