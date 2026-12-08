/** 主题：默认跟随系统 prefers-color-scheme，手动切换后写入 localStorage */
import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "photo-gallery-theme";

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function savedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => savedTheme() ?? systemTheme());
  const [isCustom, setIsCustom] = useState(() => savedTheme() !== null);

  // 同步到 <html data-theme>，CSS 变量据此切换
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // 只有用户手动选择过才持久化，未选择时继续跟随系统
  useEffect(() => {
    if (!isCustom) return;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // 隐私模式下 localStorage 不可用，忽略
    }
  }, [theme, isCustom]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event: MediaQueryListEvent) => {
      if (!isCustom) setTheme(event.matches ? "dark" : "light");
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [isCustom]);

  const toggle = useCallback(() => {
    setIsCustom(true);
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  return { theme, toggle };
}
