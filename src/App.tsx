import { useState, useCallback, useMemo } from "react";
import MasonryGrid from "./components/MasonryGrid";
import Lightbox from "./components/Lightbox";
import CategoryBar from "./components/CategoryBar";
import FolderPicker from "./components/FolderPicker";
import SortSelect from "./components/SortSelect";
import ThemeToggle from "./components/ThemeToggle";
import { useGallery } from "./hooks/useGallery";
import { useTheme } from "./hooks/useTheme";
import { useSortMode } from "./hooks/useSortMode";
import { sortPhotos, type SortMode } from "./utils/sortPhotos";
import type { GalleryPhoto } from "./types/photo";
import "./App.css";

export default function App() {
  // ── 数据源 ───────────────────────────────────────────────────────────────
  const { photos: basePhotos, source } = useGallery();
  // 本地文件夹临时覆盖（FolderPicker 加载后替换）
  const [localPhotos, setLocalPhotos] = useState<GalleryPhoto[] | null>(null);
  const allPhotos = localPhotos ?? basePhotos;

  // ── 主题与排序 ───────────────────────────────────────────────────────────
  const { theme, toggle } = useTheme();
  const {
    mode: sortMode,
    setMode: setSortMode,
    shuffleSeed,
    reshuffle,
  } = useSortMode();

  // ── 分类 ─────────────────────────────────────────────────────────────────
  const [activeCategory, setActiveCategory] = useState("");

  const categories = useMemo(() => {
    const set = new Set(allPhotos.map((p) => p.category));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "zh"));
  }, [allPhotos]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of allPhotos) {
      map[p.category] = (map[p.category] ?? 0) + 1;
    }
    return map;
  }, [allPhotos]);

  // 先按分类筛选，再按当前规则排序；灯箱使用同一份结果，顺序自然跟随
  const filtered = useMemo(
    () => (activeCategory ? allPhotos.filter((p) => p.category === activeCategory) : allPhotos),
    [allPhotos, activeCategory]
  );

  const sorted = useMemo(
    () => sortPhotos(filtered, sortMode, shuffleSeed),
    [filtered, sortMode, shuffleSeed]
  );

  // ── 灯箱 ─────────────────────────────────────────────────────────────────
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);

  const handleOpen = useCallback((index: number) => {
    setDirection(1);
    setActiveIndex(index);
  }, []);
  const handleClose = useCallback(() => setActiveIndex(null), []);

  const handlePrev = useCallback(() => {
    if (sorted.length === 0) return;
    setDirection(-1);
    setActiveIndex((i) => (i === null ? null : (i - 1 + sorted.length) % sorted.length));
  }, [sorted.length]);

  const handleNext = useCallback(() => {
    if (sorted.length === 0) return;
    setDirection(1);
    setActiveIndex((i) => (i === null ? null : (i + 1) % sorted.length));
  }, [sorted.length]);

  // 切换分类 / 排序时关闭灯箱，避免索引指向另一张照片
  const handleCategoryChange = useCallback((cat: string) => {
    setActiveIndex(null);
    setActiveCategory(cat);
  }, []);

  const handleSortChange = useCallback(
    (next: SortMode) => {
      setActiveIndex(null);
      setSortMode(next);
    },
    [setSortMode]
  );

  // ── 本地文件夹 ────────────────────────────────────────────────────────────
  const handleLocalLoad = useCallback((photos: GalleryPhoto[]) => {
    setLocalPhotos(photos);
    setActiveIndex(null);
    setActiveCategory("");
  }, []);

  const handleLocalClear = useCallback(() => {
    // 释放旧 ObjectURL
    if (localPhotos) {
      for (const p of localPhotos) {
        if (p.src.startsWith("blob:")) URL.revokeObjectURL(p.src);
      }
    }
    setLocalPhotos(null);
    setActiveIndex(null);
    setActiveCategory("");
  }, [localPhotos]);

  const isLocal = localPhotos !== null;
  const sourceLabel = isLocal ? "本地文件夹" : source === "disk" ? "磁盘目录" : "示例数据";

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-top">
          <div className="header-copy">
            <h1>Photo Gallery</h1>
            <p>
              {sorted.length} 张{activeCategory ? `「${activeCategory}」` : ""}照片
              <span className="source-badge">{sourceLabel}</span>
            </p>
          </div>
          <ThemeToggle theme={theme} onToggle={toggle} />
        </div>
      </header>

      <div className="toolbar">
        <FolderPicker
          onLoad={handleLocalLoad}
          onClear={handleLocalClear}
          hasLocal={isLocal}
        />
        <SortSelect
          value={sortMode}
          onChange={handleSortChange}
          onReshuffle={reshuffle}
        />
      </div>

      {categories.length > 0 && (
        <CategoryBar
          categories={categories}
          counts={categoryCounts}
          active={activeCategory}
          total={allPhotos.length}
          onChange={handleCategoryChange}
        />
      )}

      <main>
        <MasonryGrid photos={sorted} onOpen={handleOpen} />
      </main>

      {activeIndex !== null && (
        <Lightbox
          photos={sorted}
          index={activeIndex}
          direction={direction}
          onClose={handleClose}
          onPrev={handlePrev}
          onNext={handleNext}
        />
      )}
    </div>
  );
}
