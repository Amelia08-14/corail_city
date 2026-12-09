"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type View = { scale: number; x: number; y: number };

const MIN_SCALE = 1;
const MAX_SCALE = 6;
const RESET: View = { scale: 1, x: 0, y: 0 };

const toolButton =
  "grid h-9 w-9 place-items-center rounded-full bg-white/95 text-base text-navy shadow-[0_2px_10px_rgba(28,38,49,0.18)] transition hover:bg-navy hover:text-white disabled:opacity-40";

/**
 * Image de plan que l'on peut zoomer (molette, pincement, boutons, double-clic),
 * déplacer au doigt ou à la souris, et afficher en plein écran.
 */
export function ZoomImage({
  src,
  alt,
  className = "",
  style,
  contain = true,
  children,
}: {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  contain?: boolean;
  /** Calque rendu par-dessus l'image (zones cliquables…), zoomé avec elle. */
  children?: React.ReactNode;
}) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [view, setView] = useState<View>(RESET);
  const [dragging, setDragging] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ distance: number; scale: number } | null>(null);
  const moved = useRef(false);

  const clamp = useCallback((next: View): View => {
    const frame = frameRef.current;
    if (!frame || next.scale <= 1) return RESET;
    const maxX = (frame.clientWidth * (next.scale - 1)) / 2;
    const maxY = (frame.clientHeight * (next.scale - 1)) / 2;
    return {
      scale: next.scale,
      x: Math.max(-maxX, Math.min(maxX, next.x)),
      y: Math.max(-maxY, Math.min(maxY, next.y)),
    };
  }, []);

  const zoomAt = useCallback(
    (factor: number, clientX?: number, clientY?: number) => {
      const frame = frameRef.current;
      setView((current) => {
        const scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, current.scale * factor));
        if (!frame || scale === current.scale) return current;
        const rect = frame.getBoundingClientRect();
        const cx = (clientX ?? rect.left + rect.width / 2) - (rect.left + rect.width / 2);
        const cy = (clientY ?? rect.top + rect.height / 2) - (rect.top + rect.height / 2);
        const ratio = scale / current.scale;
        return clamp({ scale, x: cx - (cx - current.x) * ratio, y: cy - (cy - current.y) * ratio });
      });
    },
    [clamp],
  );

  // Molette : écouteur natif non passif pour pouvoir bloquer le défilement de la page.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    function onWheel(event: WheelEvent) {
      if (!event.ctrlKey && !event.metaKey && !fullscreen) return;
      event.preventDefault();
      zoomAt(event.deltaY < 0 ? 1.2 : 1 / 1.2, event.clientX, event.clientY);
    }
    frame.addEventListener("wheel", onWheel, { passive: false });
    return () => frame.removeEventListener("wheel", onWheel);
  }, [zoomAt, fullscreen]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === frameRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    moved.current = false;
    setPressed(true);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { distance: Math.hypot(a.x - b.x, a.y - b.y), scale: view.scale };
    }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    const current = { x: event.clientX, y: event.clientY };
    pointers.current.set(event.pointerId, current);

    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      const target = pinch.current.scale * (distance / pinch.current.distance);
      zoomAt(target / view.scale, (a.x + b.x) / 2, (a.y + b.y) / 2);
      moved.current = true;
      return;
    }

    if (view.scale > 1) {
      const dx = current.x - previous.x;
      const dy = current.y - previous.y;
      if (Math.abs(dx) + Math.abs(dy) > 0) {
        moved.current = true;
        setDragging(true);
        setView((v) => clamp({ ...v, x: v.x + dx, y: v.y + dy }));
      }
    }
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) {
      setDragging(false);
      setPressed(false);
    }
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frameRef.current?.requestFullscreen?.();
  }

  return (
    <div
      ref={frameRef}
      className={`group/zoom relative select-none overflow-hidden ${fullscreen ? "bg-white" : ""} ${className}`}
      style={{ ...(fullscreen ? undefined : style), touchAction: view.scale > 1 ? "none" : "pan-y" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={(event) => (view.scale > 1 ? setView(RESET) : zoomAt(2.2, event.clientX, event.clientY))}
      onClickCapture={(event) => {
        // Un glissement ne doit pas déclencher les zones cliquables placées dans le calque.
        if (moved.current) {
          event.stopPropagation();
          event.preventDefault();
          moved.current = false;
        }
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          transition: dragging || pressed ? "none" : "transform 0.25s cubic-bezier(0.2,0.65,0.3,1)",
          cursor: view.scale > 1 ? (dragging ? "grabbing" : "grab") : "default",
        }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          draggable={false}
          sizes="(min-width: 1024px) 60vw, 100vw"
          className={contain ? "object-contain" : "object-cover"}
        />
        {children}
      </div>

      <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2">
        <button type="button" className={toolButton} onClick={() => zoomAt(1 / 1.5)} disabled={view.scale <= MIN_SCALE} aria-label="Dézoomer">
          −
        </button>
        <button type="button" className={toolButton} onClick={() => zoomAt(1.5)} disabled={view.scale >= MAX_SCALE} aria-label="Zoomer">
          +
        </button>
        <button type="button" className={toolButton} onClick={toggleFullscreen} aria-label={fullscreen ? "Quitter le plein écran" : "Afficher en plein écran"}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {fullscreen ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
          </svg>
        </button>
      </div>
      {view.scale === 1 ? (
        <span className="pointer-events-none absolute bottom-4 left-4 z-10 hidden rounded-full bg-white/90 px-3 py-1 text-[0.65rem] tracking-[0.08em] text-navy/70 opacity-0 transition group-hover/zoom:opacity-100 sm:block">
          Double-clic ou + pour zoomer
        </span>
      ) : null}
    </div>
  );
}
