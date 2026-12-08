/** 是否开启了「减少动态效果」系统偏好 */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** 3D 倾斜只在有精确指针的较宽屏幕上启用，移动端与减少动态效果时禁用 */
export function canTilt(): boolean {
  return (
    typeof window !== "undefined" &&
    !prefersReducedMotion() &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    window.matchMedia("(min-width: 769px)").matches
  );
}
