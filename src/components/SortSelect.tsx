import { SORT_OPTIONS, type SortMode } from "../utils/sortPhotos";
import styles from "./SortSelect.module.css";

interface Props {
  value: SortMode;
  onChange: (value: SortMode) => void;
  onReshuffle: () => void;
}

export default function SortSelect({ value, onChange, onReshuffle }: Props) {
  return (
    <div className={styles.wrap}>
      <label className={styles.label} htmlFor="gallery-sort">排序</label>
      <div className={styles.selectWrap}>
        <select
          id="gallery-sort"
          className={styles.select}
          value={value}
          onChange={(event) => onChange(event.target.value as SortMode)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span className={styles.arrow} aria-hidden="true">⌄</span>
      </div>
      {value === "random" && (
        <button
          type="button"
          className={styles.shuffleBtn}
          onClick={onReshuffle}
          title="重新打乱"
          aria-label="重新打乱"
        >
          ↻
        </button>
      )}
    </div>
  );
}
