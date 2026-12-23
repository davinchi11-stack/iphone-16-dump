import { forwardRef, useImperativeHandle, useRef } from "react";
import type { SequenceDef } from "../../data/assets";
import { useImageSequence } from "../../hooks/useImageSequence";
import { gsap } from "../../hooks/gsap";
import styles from "./ImageSequence.module.scss";

export interface SequenceHandle {
  playhead: { frame: number };
  render: (force?: boolean) => void;
  count: number;
  canvas: HTMLCanvasElement | null;
}

interface Props {
  def: SequenceDef;
  fit?: "contain" | "cover";
  rotateOnPortrait?: boolean;
  eager?: number;
  className?: string;
  label?: string;
}

/**
 * Reusable canvas image-sequence. Parent sections drive it with a GSAP playhead:
 *   tl.to(handle.playhead, { frame: count - 1, ease: "none", snap: { frame: 1 }, onUpdate: handle.render })
 */
const ImageSequence = forwardRef<SequenceHandle, Props>(function ImageSequence(
  { def, fit = "contain", rotateOnPortrait = false, eager = 10, className = "", label },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { playhead, render, count } = useImageSequence({
    def,
    canvasRef,
    fit,
    rotateOnPortrait,
    eager,
  });

  useImperativeHandle(
    ref,
    () => ({
      playhead,
      render,
      count,
      get canvas() {
        return canvasRef.current;
      },
    }),
    [playhead, render, count]
  );

  return (
    <canvas
      ref={canvasRef}
      className={`${styles.canvas} ${className}`}
      role="img"
      aria-label={label ?? "iPhone 16 product animation"}
    />
  );
});

export default ImageSequence;

/** Adds a scrubbed playhead tween (ease none, snapped to whole frames) to a timeline. */
export function scrubSequence(
  tl: gsap.core.Timeline,
  handle: SequenceHandle,
  at: number | string,
  duration: number,
  from = 0,
  to = handle.count - 1
) {
  handle.playhead.frame = from;
  return tl.fromTo(
    handle.playhead,
    { frame: from },
    {
      frame: to,
      ease: "none",
      duration,
      snap: { frame: 1 },
      onUpdate: () => handle.render(),
    },
    at
  );
}

export { gsap };
