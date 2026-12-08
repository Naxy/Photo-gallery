import styles from "./CategoryBar.module.css";

interface Props {
  categories: string[];
  /** 每个分类的照片数量 */
  counts: Record<string, number>;
  active: string;
  total: number;
  onChange: (cat: string) => void;
}

export default function CategoryBar({ categories, counts, active, total, onChange }: Props) {
  return (
    <nav className={styles.bar} aria-label="分类筛选">
      <button
        className={`${styles.tag} ${active === "" ? styles.active : ""}`}
        onClick={() => onChange("")}
      >
        全部
        <span className={styles.count}>{total}</span>
      </button>
      {categories.map((cat) => (
        <button
          key={cat}
          className={`${styles.tag} ${active === cat ? styles.active : ""}`}
          onClick={() => onChange(cat)}
        >
          {cat}
          <span className={styles.count}>{counts[cat] ?? 0}</span>
        </button>
      ))}
    </nav>
  );
}
