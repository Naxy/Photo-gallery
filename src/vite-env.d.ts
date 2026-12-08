/// <reference types="vite/client" />

declare module "virtual:photos" {
  import type { GalleryPhoto } from "./types/photo";
  /** 是否从磁盘目录加载（false 时前端回退到示例数据） */
  export const isFromDisk: boolean;
  /** 磁盘目录扫描结果，isFromDisk 为 false 时为空数组 */
  export const diskPhotos: GalleryPhoto[];
}
