/** 贯穿整个应用的照片数据结构 */
export interface GalleryPhoto {
  /** 唯一标识（示例数据用数字字符串，本地文件用文件路径） */
  id: string;
  /** 可访问的图片 URL（网络地址 / 静态路径 / createObjectURL） */
  src: string;
  /** 像素宽度 */
  width: number;
  /** 像素高度 */
  height: number;
  /** img alt 文本，默认取 title */
  alt: string;
  /** 分类名称（子目录名 / 手动标注） */
  category: string;
  /** 显示标题（默认文件名去扩展名） */
  title: string;
  /** 可选描述 */
  description?: string;
  /** 文件大小（字节），可选 */
  fileSize?: number;
  /** 修改时间（毫秒时间戳）：磁盘图片取 stat.mtimeMs，本地文件取 File.lastModified */
  date?: number;
  /** 原始文件名（含扩展名），用于按文件名排序；缺省时回退到 title */
  fileName?: string;
}
