/**
 * 示例图片数据（来自 picsum.photos）。
 * 配置了 gallery.config.json 且目录存在时此文件不会被使用；
 * 目录不存在或未配置时作为回退数据源。
 *
 * 字段说明：
 *   src          — 图片 URL
 *   width/height — 真实像素尺寸（影响瀑布流占位高度）
 *   category     — 分类名（与真实目录的子文件夹名对应）
 *   title        — 显示标题
 *   description  — 可选描述
 *   date         — 修改时间（毫秒时间戳，供「修改时间」排序使用）
 */
import type { GalleryPhoto } from "../types/photo";

const photos: GalleryPhoto[] = [
  // ── 风景 ──────────────────────────────────────────────────────────────────
  {
    id: "1", src: "https://picsum.photos/id/10/800/600",
    width: 800, height: 600, alt: "Forest path",
    category: "风景", title: "林间小径",
    description: "晨光透过枝叶洒落的幽静森林小道。",
    date: Date.parse("2026-11-28T09:20:00+08:00"),
  },
  {
    id: "2", src: "https://picsum.photos/id/11/600/900",
    width: 600, height: 900, alt: "Water stream",
    category: "风景", title: "溪流",
    description: "山间清澈的溪水沿石缝缓缓流淌。",
    date: Date.parse("2026-11-26T14:05:00+08:00"),
  },
  {
    id: "3", src: "https://picsum.photos/id/12/800/500",
    width: 800, height: 500, alt: "Sunrise",
    category: "风景", title: "日出",
    description: "地平线上第一缕金色的阳光。",
    date: Date.parse("2026-11-24T06:40:00+08:00"),
  },
  {
    id: "4", src: "https://picsum.photos/id/13/600/800",
    width: 600, height: 800, alt: "Autumn leaves",
    category: "风景", title: "秋叶",
    date: Date.parse("2026-11-20T16:10:00+08:00"),
  },
  {
    id: "5", src: "https://picsum.photos/id/14/900/600",
    width: 900, height: 600, alt: "Mountain lake",
    category: "风景", title: "高山湖泊",
    description: "蓝天白云映在平静如镜的湖面上。",
    date: Date.parse("2026-11-18T11:35:00+08:00"),
  },
  {
    id: "9", src: "https://picsum.photos/id/18/800/600",
    width: 800, height: 600, alt: "Snow peaks",
    category: "风景", title: "雪峰",
    description: "终年积雪的山脉在阳光下熠熠生辉。",
    date: Date.parse("2026-11-15T08:15:00+08:00"),
  },
  {
    id: "11", src: "https://picsum.photos/id/20/900/700",
    width: 900, height: 700, alt: "Green valley",
    category: "风景", title: "绿色山谷",
    date: Date.parse("2026-11-12T17:50:00+08:00"),
  },
  {
    id: "16", src: "https://picsum.photos/id/25/900/600",
    width: 900, height: 600, alt: "Foggy morning",
    category: "风景", title: "晨雾",
    description: "薄雾笼罩山间，如水墨画般静谧。",
    date: Date.parse("2026-11-10T07:25:00+08:00"),
  },
  {
    id: "22", src: "https://picsum.photos/id/31/800/550",
    width: 800, height: 550, alt: "Meadow",
    category: "风景", title: "草甸",
    date: Date.parse("2026-11-06T13:45:00+08:00"),
  },
  // ── 城市 ──────────────────────────────────────────────────────────────────
  {
    id: "6", src: "https://picsum.photos/id/15/600/750",
    width: 600, height: 750, alt: "City lights",
    category: "城市", title: "城市夜光",
    description: "夜幕下万家灯火点亮的城市天际线。",
    date: Date.parse("2026-10-30T20:30:00+08:00"),
  },
  {
    id: "24", src: "https://picsum.photos/id/33/900/600",
    width: 900, height: 600, alt: "Harbor",
    category: "城市", title: "港湾",
    description: "码头停泊的渔船与远处的城市剪影。",
    date: Date.parse("2026-10-28T18:05:00+08:00"),
  },
  {
    id: "29", src: "https://picsum.photos/id/38/700/900",
    width: 700, height: 900, alt: "Cobblestone alley",
    category: "城市", title: "石板小巷",
    description: "欧式石板路两侧林立的老建筑。",
    date: Date.parse("2026-10-25T15:20:00+08:00"),
  },
  {
    id: "14", src: "https://picsum.photos/id/23/700/700",
    width: 700, height: 700, alt: "Canyon",
    category: "城市", title: "峡谷",
    date: Date.parse("2026-10-21T10:10:00+08:00"),
  },
  // ── 海洋 ──────────────────────────────────────────────────────────────────
  {
    id: "12", src: "https://picsum.photos/id/21/600/900",
    width: 600, height: 900, alt: "Ocean shore",
    category: "海洋", title: "海岸",
    description: "海浪轻拍礁石，泡沫在阳光下闪烁。",
    date: Date.parse("2026-10-18T12:00:00+08:00"),
  },
  {
    id: "15", src: "https://picsum.photos/id/24/600/850",
    width: 600, height: 850, alt: "Tropical beach",
    category: "海洋", title: "热带海滩",
    description: "椰影婆娑，碧海连天的热带度假胜地。",
    date: Date.parse("2026-10-15T09:45:00+08:00"),
  },
  {
    id: "18", src: "https://picsum.photos/id/27/800/600",
    width: 800, height: 600, alt: "Rocky coast",
    category: "海洋", title: "岩石海岸",
    date: Date.parse("2026-10-12T16:30:00+08:00"),
  },
  {
    id: "19", src: "https://picsum.photos/id/28/600/750",
    width: 600, height: 750, alt: "Sunset",
    category: "海洋", title: "日落海边",
    description: "橙红色的夕阳将大海染成一片金色。",
    date: Date.parse("2026-10-09T19:10:00+08:00"),
  },
  {
    id: "20", src: "https://picsum.photos/id/29/900/650",
    width: 900, height: 650, alt: "River bend",
    category: "海洋", title: "河湾",
    date: Date.parse("2026-10-05T11:55:00+08:00"),
  },
  // ── 植物 ──────────────────────────────────────────────────────────────────
  {
    id: "7", src: "https://picsum.photos/id/16/800/550",
    width: 800, height: 550, alt: "Desert dunes",
    category: "植物", title: "沙漠沙丘",
    description: "极致干燥的环境中顽强生长的沙漠植被。",
    date: Date.parse("2026-09-28T14:40:00+08:00"),
  },
  {
    id: "13", src: "https://picsum.photos/id/22/800/500",
    width: 800, height: 500, alt: "Wheat field",
    category: "植物", title: "麦田",
    description: "金黄麦浪随风起伏，丰收在望。",
    date: Date.parse("2026-09-25T17:15:00+08:00"),
  },
  {
    id: "17", src: "https://picsum.photos/id/26/650/900",
    width: 650, height: 900, alt: "Pine forest",
    category: "植物", title: "松林",
    date: Date.parse("2026-09-22T08:50:00+08:00"),
  },
  {
    id: "23", src: "https://picsum.photos/id/32/700/800",
    width: 700, height: 800, alt: "Vineyard",
    category: "植物", title: "葡萄园",
    description: "整齐排列的葡萄藤延伸至远处山丘。",
    date: Date.parse("2026-09-18T15:05:00+08:00"),
  },
  {
    id: "25", src: "https://picsum.photos/id/34/600/800",
    width: 600, height: 800, alt: "Birch trees",
    category: "植物", title: "白桦林",
    description: "银白色树干在秋日阳光下格外清秀。",
    date: Date.parse("2026-09-15T10:35:00+08:00"),
  },
  {
    id: "27", src: "https://picsum.photos/id/36/650/850",
    width: 650, height: 850, alt: "Lavender field",
    category: "植物", title: "薰衣草田",
    description: "大片紫色薰衣草在微风中轻轻摇曳。",
    date: Date.parse("2026-09-12T18:20:00+08:00"),
  },
  {
    id: "30", src: "https://picsum.photos/id/39/800/600",
    width: 800, height: 600, alt: "Rice terraces",
    category: "植物", title: "梯田",
    description: "层层叠叠的水稻梯田如大地的指纹。",
    date: Date.parse("2026-09-08T07:45:00+08:00"),
  },
  // ── 水景 ──────────────────────────────────────────────────────────────────
  {
    id: "8", src: "https://picsum.photos/id/17/700/900",
    width: 700, height: 900, alt: "Waterfall",
    category: "水景", title: "瀑布",
    description: "飞流直下三千尺，气势磅礴的山间瀑布。",
    date: Date.parse("2026-08-30T13:10:00+08:00"),
  },
  {
    id: "10", src: "https://picsum.photos/id/19/600/800",
    width: 600, height: 800, alt: "Cloudy sky",
    category: "水景", title: "云景",
    description: "积云翻涌的蓝天，仿佛触手可及。",
    date: Date.parse("2026-08-26T16:00:00+08:00"),
  },
  {
    id: "21", src: "https://picsum.photos/id/30/600/900",
    width: 600, height: 900, alt: "Cliffside",
    category: "水景", title: "峭壁",
    date: Date.parse("2026-08-22T09:30:00+08:00"),
  },
  {
    id: "26", src: "https://picsum.photos/id/35/800/600",
    width: 800, height: 600, alt: "Moorland",
    category: "水景", title: "荒原",
    description: "苍茫的高地荒原，天地之间只剩风声。",
    date: Date.parse("2026-08-18T19:45:00+08:00"),
  },
  {
    id: "28", src: "https://picsum.photos/id/37/900/700",
    width: 900, height: 700, alt: "Glacial lake",
    category: "水景", title: "冰川湖",
    description: "冰川融水汇聚而成的碧蓝高山湖泊。",
    date: Date.parse("2026-08-14T12:25:00+08:00"),
  },
];

export default photos;
