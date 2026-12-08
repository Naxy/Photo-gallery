/** 排序模式 + 随机种子，模式持久化到 localStorage */
import { useCallback, useEffect, useState } from "react";
import type { SortMode } from "../utils/sortPhotos";

const STORAGE_KEY = "photo-gallery-sort";

const VALID_MODES: SortMode[] = [
  "default", "name-asc", "name-desc", "date-desc", "date-asc", "size-desc", "random",
];

function readSaved(): SortMode {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (VALID_MODES.includes(value as SortMode)) return value as SortMode;
  } catch {
    // 忽略读取失败
  }
  return "default";
}

export function useSortMode() {
  const [mode, setModeState] = useState<SortMode>(readSaved);
  const [shuffleSeed, setShuffleSeed] = useState(() => Date.now());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // 忽略写入失败
    }
  }, [mode]);

  const setMode = useCallback((next: SortMode) => {
    setModeState(next);
    // 每次选到「随机打乱」都生成新种子；分类切换不会重新洗牌
    if (next === "random") setShuffleSeed(Date.now());
  }, []);

  const reshuffle = useCallback(() => setShuffleSeed(Date.now()), []);

  return { mode, setMode, shuffleSeed, reshuffle };
}
