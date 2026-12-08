import { useEffect, useRef, useCallback } from "react";
import type { GalleryPhoto } from "../types/photo";
import styles from "./Lightbox.module.css";

interface Props {
  photos: GalleryPhoto[];
  index: number;
  /** 1 = 下一张（从左滑入），-1 = 上一张（从右滑入） */
  direction: 1 | -1;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

/** 把文件大小（字节）格式化为人类可读字符串 */
function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function Lightbox({
  photos,
  index,
  direction,
  onClose,
  onPrev,
  onNext,
}: Props) {
  const total = photos.length;
  const photo = photos[index];

  // 锁定页面滚动
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // 键盘事件
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, onPrev, onNext]);

  // 触摸滑动
  const touchStartX = useRef<number | null>(null);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStartX.current === null) return;
      const delta = e.changedTouches[0].clientX - touchStartX.current;
      if (Math.abs(delta) > 50) {
        delta < 0 ? onNext() : onPrev();
      }
      touchStartX.current = null;
    },
    [onNext, onPrev]
  );

  // 点击遮罩关闭（不关闭内容区域）
  const handleOverlayClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) onClose();
    },
    [onClose]
  );

  if (!photo) return null;

  const slideClass = direction === 1 ? styles.imgNext : styles.imgPrev;

  return (
    <div
      className={styles.overlay}
      onClick={handleOverlayClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role="dialog"
      aria-modal="true"
      aria-label="图片预览"
    >
      {/* 当前图片模糊放大作为氛围背景 */}
      <img
        key={`ambient-${photo.id}`}
        className={styles.ambient}
        src={photo.src}
        alt=""
        aria-hidden="true"
        draggable={false}
      />

      {/* 关闭按钮 */}
      <button className={styles.closeBtn} onClick={onClose} aria-label="关闭">
        ✕
      </button>

      {/* 计数器 */}
      <div className={styles.counter}>
        {index + 1} / {total}
      </div>

      {/* 上一张 */}
      <button
        className={`${styles.navBtn} ${styles.prevBtn}`}
        onClick={onPrev}
        aria-label="上一张"
        disabled={total <= 1}
      >
        ‹
      </button>

      {/* 图片内容区 + 信息面板 */}
      <div className={styles.viewport} onClick={(e) => e.stopPropagation()}>
        <div className={styles.content}>
          <img
            key={`${photo.id}-${index}`}
            src={photo.src}
            alt={photo.alt}
            className={`${styles.img} ${slideClass}`}
            draggable={false}
          />
        </div>

        {/* 底部信息面板 */}
        <div className={styles.info}>
          <div className={styles.infoMain}>
            <span className={styles.infoTitle}>{photo.title}</span>
            <span className={styles.infoCategory}>{photo.category}</span>
          </div>
          <div className={styles.infoMeta}>
            <span>{photo.width} × {photo.height}</span>
            {photo.fileSize != null && (
              <span>{formatSize(photo.fileSize)}</span>
            )}
            {photo.date != null && (
              <span>{new Date(photo.date).toLocaleDateString("zh-CN")}</span>
            )}
          </div>
          {photo.description && (
            <p className={styles.infoDesc}>{photo.description}</p>
          )}
        </div>
      </div>

      {/* 下一张 */}
      <button
        className={`${styles.navBtn} ${styles.nextBtn}`}
        onClick={onNext}
        aria-label="下一张"
        disabled={total <= 1}
      >
        ›
      </button>
    </div>
  );
}
