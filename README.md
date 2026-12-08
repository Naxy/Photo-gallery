# Photo Gallery 照片墙

基于 **Vite + React (TypeScript)** 构建的响应式瀑布流照片墙，零动画库依赖。

## 功能一览

| 功能 | 说明 |
|------|------|
| 瀑布流布局 | CSS `columns` 实现，无第三方 masonry 库 |
| 响应式列数 | 手机 1–2 列 → 平板 3 列 → 桌面 4–5 列 |
| 图片懒加载 | 原生 `loading="lazy"` + 骨架闪烁占位 + 淡入动画 |
| 排序 | 默认顺序、文件名 A→Z / Z→A、修改时间新旧、文件大小、随机打乱；与分类叠加，选择存 localStorage |
| 分类筛选 | 顶部标签栏按分类过滤，灯箱切换限定在「筛选 + 排序」后的结果内 |
| 灯箱预览 | 点击图片打开全屏预览，支持键盘 ←/→/Esc 和触摸滑动 |
| 灯箱信息 | 底部显示标题、分类、尺寸、文件大小、修改日期、描述 |
| 主题切换 | 右上角 ☀️/🌙，默认跟随系统 `prefers-color-scheme`，手动选择后存 localStorage |
| 卡片动效 | 进入视口错落淡入上浮、3D 倾斜跟随鼠标、光泽扫过、渐变描边与发光阴影、底部信息栏上滑 |
| 重排动画 | 分类/排序切换时用 FLIP 平滑移动卡片（Web Animations API） |
| 灯箱动效 | 当前图片模糊放大作氛围背景，切换时按方向滑动 + 缩放淡入 |
| 无障碍 | 尊重 `prefers-reduced-motion`，移动端/无精确指针设备禁用 3D 倾斜 |
| 磁盘目录 | 配置 `gallery.config.json` 或 `PHOTO_DIR` 加载本地图片 |
| 文件夹选择 | 页面内「选择本地文件夹」按钮，无需重启即可临时预览 |

## 安装与运行

```bash
# 安装依赖
npm install

# 启动开发服务器（默认 http://localhost:5173）
npm run dev

# 生产构建（输出到 dist/）
npm run build

# 预览构建产物
npm run preview
```

## 排序说明

顶部工具栏的排序下拉支持以下模式：

- **默认顺序**：数据源原始顺序
- **文件名 A → Z / Z → A**：按 `fileName`（缺省时按 `title`）排序，使用 `Intl.Collator` 支持中文与数字自然序
- **修改时间（新 → 旧 / 旧 → 新）**：磁盘图片取 `stat.mtimeMs`，文件夹选择取 `File.lastModified`，示例数据内置 `date`
- **文件大小（大 → 小）**：按 `fileSize` 排序，缺失值排最后
- **随机打乱**：使用带种子的确定性洗牌；选中后右侧出现 ↻ 按钮可重新打乱，切换分类不会重新洗牌

排序结果同时作用于瀑布流和灯箱；切换排序或分类时会关闭灯箱，避免索引错位。排序偏好保存在 `localStorage` 的 `photo-gallery-sort`。

## 主题与动效

- 主题变量定义在 `src/index.css`，通过 `<html data-theme="light|dark">` 切换，所有组件共用同一套 CSS 变量，并带 0.35s 平滑过渡。
- 未手动切换时跟随系统深色偏好，并会响应系统主题的实时变化；手动点击后写入 `localStorage` 的 `photo-gallery-theme`。
- 动画全部用 CSS + IntersectionObserver + Web Animations API 实现，未引入动画库。
- 系统开启「减少动态效果」时，入场、FLIP、光晕、标题渐变等动画自动关闭。

## 配置本地照片目录

### 方法一：修改 gallery.config.json

打开项目根目录的 `gallery.config.json`，填入 `photoDir`：

```json
{
  "photoDir": "D:/Photos"
}
```

- 支持绝对路径（Windows 用 `/` 或 `\\` 均可）。
- **子文件夹名即分类名**，根目录下的图片归为「未分类」。
- 目录不存在时自动回退到内置示例数据。
- 插件扫描时会把文件名 `fileName` 和修改时间 `date` 一起注入虚拟模块，供排序使用。

示例目录结构：

```
D:/Photos/
├── 风景/
│   ├── mountain.jpg
│   └── lake.png
├── 城市/
│   └── street.webp
└── hero.jpg          ← 归入「未分类」
```

### 方法二：环境变量

```bash
# Windows CMD
set PHOTO_DIR=D:\Photos
npm run dev

# Windows PowerShell
$env:PHOTO_DIR="D:\Photos"
npm run dev
```

环境变量优先级高于 `gallery.config.json`。

### 方法三：页面内选择文件夹（无需重启）

点击页面顶部的 **📂 选择本地文件夹** 按钮，在系统对话框中选择文件夹，图片立即加载到页面（使用 `URL.createObjectURL`，不会上传任何文件）。点击 **✕ 恢复示例** 切换回默认数据源。此方式会使用 `File.lastModified` 和 `File.name` 作为排序依据。

## 目录结构

```
Photo-gallary/
├── gallery.config.json        # 本地照片目录配置
├── plugins/
│   └── galleryPlugin.ts       # Vite 插件（扫描目录、虚拟模块、静态服务）
├── src/
│   ├── types/
│   │   └── photo.ts           # GalleryPhoto 类型定义（含 date / fileName）
│   ├── data/
│   │   └── photos.ts          # 内置示例数据（30 张，含分类/标题/描述/date）
│   ├── hooks/
│   │   ├── useGallery.ts      # 数据源决策 hook
│   │   ├── useTheme.ts        # 主题切换与系统偏好跟随
│   │   └── useSortMode.ts     # 排序模式持久化与随机种子
│   ├── utils/
│   │   ├── sortPhotos.ts      # 排序模式与排序函数
│   │   └── motion.ts          # 动态效果能力检测
│   ├── components/
│   │   ├── MasonryGrid.tsx    # 瀑布流容器 + FLIP 重排
│   │   ├── PhotoCard.tsx      # 卡片入场 / 3D 倾斜 / 高光 / 信息栏
│   │   ├── Lightbox.tsx       # 灯箱预览（氛围背景 + 切换动画）
│   │   ├── CategoryBar.tsx    # 分类筛选标签栏
│   │   ├── FolderPicker.tsx   # 本地文件夹选择按钮
│   │   ├── SortSelect.tsx     # 排序下拉
│   │   └── ThemeToggle.tsx    # 主题切换按钮
│   ├── App.tsx
│   ├── App.css                # 页头光晕与渐变标题、工具栏布局
│   ├── main.tsx
│   ├── index.css              # 浅/深色 CSS 变量与全局过渡
│   └── vite-env.d.ts          # 虚拟模块类型声明
├── vite.config.ts
└── package.json
```

## 替换示例数据字段

如需手动编辑示例数据，打开 `src/data/photos.ts`，每条记录支持以下字段：

```ts
{
  id: "1",
  src: "/photos/my-photo.jpg",  // 或网络 URL
  width: 1200,
  height: 800,
  alt: "图片描述",
  category: "风景",
  title: "山间小径",
  description: "可选的详细描述文字。",   // 灯箱底部显示
  fileSize: 1048576,                    // 字节数，可选；文件大小排序用
  date: Date.parse("2026-11-28T09:20:00+08:00"), // 毫秒时间戳，时间排序用
  fileName: "my-photo.jpg",             // 文件名，缺省时使用 title
}
```

## localStorage 键

| 键 | 值 | 说明 |
|----|----|------|
| `photo-gallery-sort` | 排序模式字符串 | 刷新后保留排序选择 |
| `photo-gallery-theme` | `light` / `dark` | 仅在用户手动切换主题后写入 |

## 依赖说明

运行时依赖仅 `react` + `react-dom`。开发依赖新增 `image-size`（仅在 Vite 插件中读取图片尺寸，不打包到前端）。动画、排序、主题均为原生实现，无额外运行时依赖。
