import { useLayoutEffect, useRef } from "react";
import type { GalleryPhoto } from "../types/photo";
import { prefersReducedMotion } from "../utils/motion";
import PhotoCard from "./PhotoCard";
import styles from "./MasonryGrid.module.css";

interface Props {
  photos: GalleryPhoto[];
  onOpen: (index: number) => void;
}

export default function MasonryGrid({ photos, onOpen }: Props) {
  const gridRef = useRef<HTMLDivElement>(null);
  const previousRects = useRef(new Map<string, DOMRect>());
  const firstLayout = useRef(true);

  /**
   * FLIP：在排序/筛选导致的 DOM 重排后，测量新位置，
   * 用 Web Animations API 把卡片从旧位置平滑滑到新位置。
   */
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const elements = new Map<string, HTMLElement>();
    const rects = new Map<string, DOMRect>();

    grid.querySelectorAll<HTMLElement>("[data-photo-id]").forEach((element) => {
      const id = element.dataset.photoId;
      if (!id) return;
      elements.set(id, element);
      rects.set(id, element.getBoundingClientRect());
    });

    if (!firstLayout.current && !prefersReducedMotion()) {
      rects.forEach((rect, id) => {
        const previous = previousRects.current.get(id);
        const element = elements.get(id);
        if (!previous || !element) return;

        const dx = previous.left - rect.left;
        const dy = previous.top - rect.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

        element.animate(
          [
            { transform: `translate(${dx}px, ${dy}px)` },
            { transform: "translate(0, 0)" },
          ],
          { duration: 420, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
        );
      });
    }

    previousRects.current = rects;
    firstLayout.current = false;
  }, [photos]);

  return (
    <div className={styles.grid} ref={gridRef}>
      {photos.map((photo, index) => (
        <div className={styles.slot} data-photo-id={photo.id} key={photo.id}>
          <PhotoCard photo={photo} index={index} onClick={() => onOpen(index)} />
        </div>
      ))}
    </div>
  );
}
