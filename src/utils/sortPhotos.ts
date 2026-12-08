/** 照片排序模式 */
export type SortMode =
  | "default"
  | "name-asc"
  | "name-desc"
  | "date-desc"
  | "date-asc"
  | "size-desc"
  | "random";

/** 排序下拉选项（顺序即展示顺序） */
export const SORT_OPTIONS: ReadonlyArray<{ value: SortMode; label: string }> = [
  { value: "default", label: "默认顺序" },
  { value: "name-asc", label: "文件名 A → Z" },
  { value: "name-desc", label: "文件名 Z → A" },
  { value: "date-desc", label: "修改时间（新 → 旧）" },
  { value: "date-asc", label: "修改时间（旧 → 新）" },
  { value: "size-desc", label: "文件大小（大 → 小）" },
  { value: "random", label: "随机打乱" },
];

const collator = new Intl.Collator("zh-Hans-CN", { numeric: true, sensitivity: "base" });

function nameKey(photo: { fileName?: string; title: string; id: string }): string {
  return photo.fileName ?? photo.title ?? photo.id;
}

/** 小型确定性随机数发生器：同一个 seed 得到同一个乱序，避免每次渲染都重排 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 按指定模式排序，返回新数组；不修改入参。
 * 缺失的 date/fileSize 排在后面；相同值按文件名兜底，保证顺序稳定。
 */
export function sortPhotos<T extends { fileName?: string; title: string; id: string; date?: number; fileSize?: number }>(
  photos: T[],
  mode: SortMode,
  shuffleSeed = 0
): T[] {
  if (mode === "default" || photos.length < 2) return photos;

  const list = [...photos];
  const byName = (a: T, b: T) => collator.compare(nameKey(a), nameKey(b));

  switch (mode) {
    case "name-asc":
      return list.sort(byName);
    case "name-desc":
      return list.sort((a, b) => -byName(a, b));
    case "date-desc":
      return list.sort(
        (a, b) =>
          (b.date ?? Number.NEGATIVE_INFINITY) - (a.date ?? Number.NEGATIVE_INFINITY) || byName(a, b)
      );
    case "date-asc":
      return list.sort(
        (a, b) =>
          (a.date ?? Number.POSITIVE_INFINITY) - (b.date ?? Number.POSITIVE_INFINITY) || byName(a, b)
      );
    case "size-desc":
      return list.sort((a, b) => (b.fileSize ?? 0) - (a.fileSize ?? 0) || byName(a, b));
    case "random": {
      const random = mulberry32(shuffleSeed);
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    }
    default:
      return list;
  }
}
