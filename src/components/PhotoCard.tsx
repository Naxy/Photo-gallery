import { useRef, useState, useEffect, useCallback } from "react";
import type { GalleryPhoto } from "../types/photo";
import { canTilt, prefersReducedMotion } from "../utils/motion";
import styles from "./PhotoCard.module.css";

interface Props {
  photo: GalleryPhoto;
  /** 在瀑布流中的位置，用于入场动画的错落延迟 */
  index: number;
  onClick: () => void;
}

export default function PhotoCard({ photo, index, onClick }: Props) {
  const imgRef = useRef<HTMLImageElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, []);

  // 进入视口后再播放入场动画；减少动态效果时直接显示
  useEffect(() => {
    const element = cardRef.current;
    if (!element) return;
    if (prefersReducedMotion()) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -30px 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const aspectPercent = (photo.height / photo.width) * 100;

  // 3D 倾斜 + 高光位置：直接写 CSS 变量，避免每次 mousemove 触发 React 重渲染
  const handleMouseMove = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt()) return;
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;

    element.style.setProperty("--rotate-x", `${(-py * 9).toFixed(2)}deg`);
    element.style.setProperty("--rotate-y", `${(px * 11).toFixed(2)}deg`);
    element.style.setProperty("--mx", `${((px + 0.5) * 100).toFixed(1)}%`);
    element.style.setProperty("--my", `${((py + 0.5) * 100).toFixed(1)}%`);
  }, []);

  const handleMouseLeave = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    const element = event.currentTarget;
    element.style.setProperty("--rotate-x", "0deg");
    element.style.setProperty("--rotate-y", "0deg");
  }, []);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onClick();
      }
    },
    [onClick]
  );

  const cardStyle = {
    "--stagger-delay": `${(index % 12) * 45}ms`,
  } as React.CSSProperties;

  return (
    <div
      ref={cardRef}
      className={`${styles.card} ${visible ? styles.visible : ""}`}
      style={cardStyle}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      role="button"
      tabIndex={0}
      aria-label={`查看大图：${photo.alt}`}
    >
      <div className={styles.borderLayer} aria-hidden="true" />

      <div className={styles.placeholder} style={{ paddingBottom: `${aspectPercent}%` }}>
        {!loaded && <div className={styles.shimmer} />}
        <img
          ref={imgRef}
          src={photo.src}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          className={`${styles.img} ${loaded ? styles.visibleImg : ""}`}
          onLoad={() => setLoaded(true)}
        />
      </div>

      <div className={styles.gloss} aria-hidden="true" />

      {/* 悬停时从底部滑上的渐变信息栏 */}
      <div className={styles.overlay}>
        <div className={styles.meta}>
          <span className={styles.catLabel}>{photo.category}</span>
          <span className={styles.title}>{photo.title}</span>
        </div>
      </div>
    </div>
  );
}
