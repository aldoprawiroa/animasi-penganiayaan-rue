import { interpolate, spring, useCurrentFrame } from "remotion";
import { fps } from "../config/timeline";
export const ramp = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
export const pop = (frame: number) =>
  spring({ frame, fps, config: { damping: 14, stiffness: 210 } });
export function CameraRig({
  children,
  zoom = 1,
  panX = 0,
  panY = 0,
  rotation = 0,
  shakeIntensity: s = 0,
  from = 0,
}: React.PropsWithChildren<{
  zoom?: number;
  panX?: number;
  panY?: number;
  rotation?: number;
  shakeIntensity?: number;
  from?: number;
}>) {
  const f = useCurrentFrame(),
    t = spring({
      frame: f - from,
      fps,
      config: { damping: 21, stiffness: 126 },
    });
  return (
    <g
      transform={`translate(${540 + t * panX + s * Math.sin(f * 1.73)} ${960 + t * panY + s * Math.cos(f * 2.28)}) rotate(${rotation * t}) scale(${1 + (zoom - 1) * t}) translate(-540 -960)`}
    >
      {children}
    </g>
  );
}
