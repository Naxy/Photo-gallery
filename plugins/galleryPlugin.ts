/**
 * Vite 插件：galleryPlugin
 *
 * 功能：
 * 1. 读取 gallery.config.json（或环境变量 PHOTO_DIR）确定照片目录。
 * 2. 扫描目录，用 image-size 获取每张图片的真实宽高。
 * 3. 注入虚拟模块 `virtual:photos`，导出 GalleryPhoto[] 和 boolean isFromDisk。
 * 4. dev 模式：将照片目录挂载为 /photos/ 静态资源。
 * 5. build 模式：构建后把照片目录复制到 dist/photos/。
 * 6. 目录不存在 / 未配置时，虚拟模块导出 null（前端回退到示例数据）。
 */

import type { Plugin, ResolvedConfig, ViteDevServer } from "vite";
import fs from "node:fs";
import path from "node:path";
import { createReadStream } from "node:fs";
import { imageSize } from "image-size";

// ── 类型（与前端共用，这里重复定义以避免跨包引用） ──────────────────────────
interface GalleryPhoto {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  category: string;
  title: string;
  description?: string;
  fileSize?: number;
  date?: number;
  fileName?: string;
}

// ── 常量 ──────────────────────────────────────────────────────────────────────
const VIRTUAL_ID = "virtual:photos";
const RESOLVED_ID = "\0virtual:photos";
const SUPPORTED = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

// ── 读取配置 ──────────────────────────────────────────────────────────────────
function resolvePhotoDir(root: string): string {
  // 环境变量优先
  if (process.env.PHOTO_DIR) return process.env.PHOTO_DIR;
  const cfgPath = path.join(root, "gallery.config.json");
  if (fs.existsSync(cfgPath)) {
    try {
      const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf-8")) as { photoDir?: string };
      if (cfg.photoDir) return cfg.photoDir;
    } catch {
      // 解析失败忽略
    }
  }
  return "";
}

// ── 扫描目录，生成 GalleryPhoto[] ─────────────────────────────────────────────
function scanDir(photoDir: string): GalleryPhoto[] {
  if (!photoDir || !fs.existsSync(photoDir)) return [];

  const photos: GalleryPhoto[] = [];
  let seq = 0;

  const processFile = (filePath: string, category: string) => {
    const ext = path.extname(filePath).toLowerCase();
    if (!SUPPORTED.has(ext)) return;

    try {
      const stat = fs.statSync(filePath);
      const dim = imageSize(fs.readFileSync(filePath));
      if (!dim.width || !dim.height) return;

      const filename = path.basename(filePath);
      const title = filename.replace(/\.[^.]+$/, ""); // 去扩展名
      const relativePath = path
        .relative(photoDir, filePath)
        .replace(/\\/g, "/");

      photos.push({
        id: `disk-${seq++}`,
        src: `/photos/${relativePath}`,
        width: dim.width,
        height: dim.height,
        alt: title,
        category,
        title,
        fileSize: stat.size,
        date: stat.mtimeMs,
        fileName: filename,
      });
    } catch {
      // 读取失败跳过
    }
  };

  // 根目录图片 → "未分类"
  for (const entry of fs.readdirSync(photoDir)) {
    const full = path.join(photoDir, entry);
    if (fs.statSync(full).isFile()) {
      processFile(full, "未分类");
    }
  }

  // 子目录 → 分类名
  for (const entry of fs.readdirSync(photoDir)) {
    const full = path.join(photoDir, entry);
    if (fs.statSync(full).isDirectory()) {
      const category = entry;
      for (const file of fs.readdirSync(full)) {
        processFile(path.join(full, file), category);
      }
    }
  }

  return photos;
}

// ── 递归复制目录 ──────────────────────────────────────────────────────────────
function copyDir(src: string, dest: string) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src)) {
    const srcPath = path.join(src, entry);
    const destPath = path.join(dest, entry);
    if (fs.statSync(srcPath).isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      const ext = path.extname(entry).toLowerCase();
      if (SUPPORTED.has(ext)) {
        fs.copyFileSync(srcPath, destPath);
      }
    }
  }
}

// ── 插件主体 ──────────────────────────────────────────────────────────────────
export default function galleryPlugin(): Plugin {
  let config: ResolvedConfig;
  let photoDir = "";
  let photos: GalleryPhoto[] = [];

  return {
    name: "gallery-plugin",

    configResolved(resolved) {
      config = resolved;
      photoDir = resolvePhotoDir(resolved.root);
      photos = scanDir(photoDir);
      if (photoDir) {
        const exists = fs.existsSync(photoDir);
        console.log(
          `[gallery] photoDir: ${photoDir} (${exists ? `${photos.length} 张图片` : "目录不存在，回退示例数据"})`
        );
      }
    },

    // 注册虚拟模块
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
    },

    load(id) {
      if (id !== RESOLVED_ID) return;
      const isFromDisk = photos.length > 0;
      return `export const isFromDisk = ${isFromDisk};\nexport const diskPhotos = ${JSON.stringify(photos, null, 2)};\n`;
    },

    // dev：把 photoDir 挂载为 /photos/ 静态资源
    configureServer(server: ViteDevServer) {
      if (!photoDir || !fs.existsSync(photoDir)) return;
      server.middlewares.use("/photos", (req, res, next) => {
        const urlPath = (req.url ?? "/").replace(/\?.*$/, "");
        const filePath = path.join(photoDir, decodeURIComponent(urlPath));
        if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
          return next();
        }
        const ext = path.extname(filePath).toLowerCase();
        const mimeMap: Record<string, string> = {
          ".jpg": "image/jpeg",
          ".jpeg": "image/jpeg",
          ".png": "image/png",
          ".webp": "image/webp",
          ".gif": "image/gif",
        };
        res.setHeader("Content-Type", mimeMap[ext] ?? "application/octet-stream");
        res.setHeader("Cache-Control", "public, max-age=86400");
        createReadStream(filePath).pipe(res);
      });
    },

    // build：构建完成后把照片复制到 dist/photos/
    closeBundle() {
      if (config.command !== "build") return;
      if (!photoDir || !fs.existsSync(photoDir)) return;
      const destDir = path.join(config.build.outDir, "photos");
      copyDir(photoDir, destDir);
      console.log(`[gallery] 已复制 ${photos.length} 张图片到 ${destDir}`);
    },
  };
}
