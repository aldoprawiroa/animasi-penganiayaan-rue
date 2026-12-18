import { ease } from "./motion";
export type Preset =
  "static" | "push" | "tracking" | "pan" | "reveal" | "impact";
export function camera(mode: Preset, f: number, follow = 0, shake = true) {
  const t = ease(f, 0, 142),
    age = Math.max(0, f - 56),
    hit = mode === "impact" ? ease(age, 0, 6) * (1 - ease(age, 7, 43)) : 0;
  const pulse = shake ? hit * Math.exp(-age / 10) : 0;
  const x =
    mode === "tracking"
      ? follow
      : mode === "pan"
        ? 110 * t - 55
        : mode === "reveal"
          ? 80 * (1 - t)
          : hit * 24;
  const zoom =
    1 +
    (mode === "push"
      ? 0.115 * t
      : mode === "reveal"
        ? 0.15 * (1 - t)
        : hit * 0.057);
  return {
    x,
    zoom,
    dx: 15 * pulse * Math.sin(age * 1.3),
    dy: 10 * pulse * Math.sin(age * 1.8),
  };
}
