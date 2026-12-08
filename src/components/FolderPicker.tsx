import { useRef, useCallback } from "react";
import type { GalleryPhoto } from "../types/photo";
import styles from "./FolderPicker.module.css";

interface Props {
  onLoad: (photos: GalleryPhoto[]) => void;
  onClear: () => void;
  hasLocal: boolean;
}

const SUPPORTED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

/** 从 File 中读取图片真实尺寸（返回 Promise<{w,h}>） */
function getImgSize(file: File): Promise<{ w: number; h: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ w: img.naturalWidth, h: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve({ w: 400, h: 300 });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

/** 从相对路径中提取分类（第一级子目录名，根目录文件为"未分类"） */
function extractCategory(relativePath: string): string {
  const parts = relativePath.replace(/\\/g, "/").split("/");
  // parts[0] 是选择的文件夹本身（webkitRelativePath 格式：folderName/...）
  if (parts.length <= 2) return "未分类";
  return parts[1]; // 第二层即子目录
}

export default function FolderPicker({ onLoad, onClear, hasLocal }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []).filter((f) =>
        SUPPORTED.has(f.type)
      );
      if (files.length === 0) return;

      const photos: GalleryPhoto[] = await Promise.all(
        files.map(async (file, i) => {
          const { w, h } = await getImgSize(file);
          const src = URL.createObjectURL(file);
          const title = file.name.replace(/\.[^.]+$/, "");
          const category = extractCategory(
            (file as File & { webkitRelativePath?: string }).webkitRelativePath ?? file.name
          );
          return {
            id: `local-${i}-${file.name}`,
            src,
            width: w,
            height: h,
            alt: title,
            category,
            title,
            fileSize: file.size,
            date: file.lastModified,
            fileName: file.name,
          } satisfies GalleryPhoto;
        })
      );

      onLoad(photos);
      // 清空 input，允许再次选择同一目录
      e.target.value = "";
    },
    [onLoad]
  );

  return (
    <div className={styles.wrap}>
      <input
        ref={inputRef}
        type="file"
        // @ts-ignore — webkitdirectory 是非标准属性，TS 类型库未包含
        webkitdirectory=""
        multiple
        accept="image/jpeg,image/png,image/webp,image/gif"
        className={styles.hiddenInput}
        onChange={handleChange}
        aria-label="选择本地图片文件夹"
      />
      <button
        className={styles.btn}
        onClick={() => inputRef.current?.click()}
        title="选择本地文件夹临时预览，不会上传任何文件"
      >
        📂 选择本地文件夹
      </button>
      {hasLocal && (
        <button className={`${styles.btn} ${styles.clearBtn}`} onClick={onClear}>
          ✕ 恢复示例
        </button>
      )}
    </div>
  );
}
