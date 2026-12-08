/**
 * 数据源决策 hook。
 * - 若 Vite 插件扫描到磁盘图片（isFromDisk=true），使用磁盘数据。
 * - 否则回退到内置示例数据。
 */
import { useMemo } from "react";
import { isFromDisk, diskPhotos } from "virtual:photos";
import fallbackPhotos from "../data/photos";
import type { GalleryPhoto } from "../types/photo";

export function useGallery(): { photos: GalleryPhoto[]; source: "disk" | "demo" } {
  const photos = useMemo<GalleryPhoto[]>(
    () => (isFromDisk ? diskPhotos : fallbackPhotos),
    []
  );
  return { photos, source: isFromDisk ? "disk" : "demo" };
}
