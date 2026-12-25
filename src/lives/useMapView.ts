import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { usePrefersReducedMotion } from "@/english/hooks/usePrefersReducedMotion";
import { clamp, keepInside, viewOf, type Size, type View } from "./mapLayout";

const FLIGHT = 550;
const DRAG_STARTS_AT = 5;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** Controls inside the map that keep their own clicks. */
const isControl = (target: EventTarget) => (target as Element).closest("[data-map-control]") !== null;

/** Where the map is looking, and moving it: drag, pinch, ctrl or cmd with the wheel, and flights. */
export function useMapView(box: RefObject<HTMLDivElement>) {
  const calm = usePrefersReducedMotion();
  const [size, setSize] = useState<Size | null>(null);
  const [view, setView] = useState<View>({ x: 0, y: 0, zoom: 3 });
  const [dragging, setDragging] = useState(false);
  const latest = useRef({ view, size });
  latest.current = { view, size };
  const flight = useRef(0);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const lastGrip = useRef({ x: 0, y: 0, spread: 0 });
  const dragged = useRef(false);

  const move = useCallback((next: View) => {
    if (!latest.current.size) return;
    const inside = keepInside(next, latest.current.size);
    latest.current.view = inside;
    setView(inside);
  }, []);

  const flyTo = useCallback(
    (target: View, onArrival?: () => void) => {
      const { view: from, size: current } = latest.current;
      cancelAnimationFrame(flight.current);
      if (!current) return;
      const to = keepInside(target, current);
      if (calm) {
        move(to);
        onArrival?.();
        return;
      }
      let start = 0;
      const step = (time: number) => {
        start ||= time;
        const progress = Math.min(1, (time - start) / FLIGHT);
        const eased = easeInOut(progress);
        const zoom = from.zoom * (to.zoom / from.zoom) ** eased;
        // Moves the centre in step with the zoom, so the target drifts in smoothly.
        const travelled =
          Math.abs(to.zoom - from.zoom) < 0.01
            ? eased
            : (1 / from.zoom - 1 / zoom) / (1 / from.zoom - 1 / to.zoom);
        move({
          x: from.x + (to.x - from.x) * travelled,
          y: from.y + (to.y - from.y) * travelled,
          zoom,
        });
        if (progress < 1) flight.current = requestAnimationFrame(step);
        else onArrival?.();
      };
      flight.current = requestAnimationFrame(step);
    },
    [calm, move],
  );

  /** Zooms while the point under the pointer stays where it is. */
  const zoomAt = useCallback(
    (clientX: number, clientY: number, wanted: number) => {
      const { view: from, size: current } = latest.current;
      if (!box.current || !current) return;
      const bounds = box.current.getBoundingClientRect();
      const dx = (clientX - bounds.left - current.width / 2) * 100;
      const dy = (clientY - bounds.top - current.height / 2) * 100;
      const { zoom } = keepInside({ ...from, zoom: wanted }, current);
      move({
        x: from.x + dx / from.zoom - dx / zoom,
        y: from.y + dy / from.zoom - dy / zoom,
        zoom,
      });
    },
    [box, move],
  );

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      const next = { width: element.clientWidth, height: element.clientHeight };
      const { size: before } = latest.current;
      if (!next.width || (before?.width === next.width && before.height === next.height)) return;
      latest.current.size = next;
      setSize(next);
      if (!before) move(viewOf("world", next));
    });
    // React listens to the wheel passively, which can't stop the page from zooming.
    const onWheel = (event: WheelEvent) => {
      if ((!event.ctrlKey && !event.metaKey) || isControl(event.target)) return;
      event.preventDefault();
      cancelAnimationFrame(flight.current);
      const factor = Math.exp(-clamp(event.deltaY, -60, 60) * 0.012);
      zoomAt(event.clientX, event.clientY, latest.current.view.zoom * factor);
    };
    observer.observe(element);
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      observer.disconnect();
      element.removeEventListener("wheel", onWheel);
      cancelAnimationFrame(flight.current);
    };
  }, [box, move, zoomAt]);

  const grip = () => {
    const [a, b] = [...fingers.current.values()];
    return b
      ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, spread: Math.hypot(a.x - b.x, a.y - b.y) }
      : { ...a, spread: 0 };
  };

  // A drag can leave the map, so moving and letting go are followed on the window.
  useEffect(() => {
    const onMove = (event: globalThis.PointerEvent) => {
      if (!fingers.current.has(event.pointerId)) return;
      fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const now = grip();
      const before = lastGrip.current;
      const dx = now.x - before.x;
      const dy = now.y - before.y;
      if (!dragged.current) {
        if (fingers.current.size < 2 && Math.hypot(dx, dy) < DRAG_STARTS_AT) return;
        dragged.current = true;
        setDragging(true);
      }
      const { view: from } = latest.current;
      move({ ...from, x: from.x - (dx * 100) / from.zoom, y: from.y - (dy * 100) / from.zoom });
      if (now.spread && before.spread) {
        zoomAt(now.x, now.y, (latest.current.view.zoom * now.spread) / before.spread);
      }
      lastGrip.current = now;
    };
    const onEnd = (event: globalThis.PointerEvent) => {
      if (!fingers.current.delete(event.pointerId)) return;
      if (fingers.current.size) lastGrip.current = grip();
      else setDragging(false);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
    };
  }, [move, zoomAt]);

  const onPointerDown = (event: PointerEvent) => {
    if (event.button || isControl(event.target)) return;
    cancelAnimationFrame(flight.current);
    if (!fingers.current.size) dragged.current = false;
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    lastGrip.current = grip();
  };

  /** True once after a drag, whose final click should not open anything. */
  const endedDrag = () => {
    const result = dragged.current;
    dragged.current = false;
    return result;
  };

  return { size, view, dragging, flyTo, onPointerDown, endedDrag };
}
