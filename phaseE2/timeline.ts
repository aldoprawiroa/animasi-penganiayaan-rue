import { frames } from "../src/config/timeline";
import { Hook } from "../phaseC2/story";
import { Panels } from "../phaseD5/A/scenes";
import { Phone, Crowd } from "../phaseD5/B/scenes";
import { Chase, Threat } from "./bike";
import { Entry, Stop, Ending } from "./scenes";

export const scenes = [
  Hook,
  Entry,
  Chase,
  Threat,
  Panels,
  Phone,
  Crowd,
  Stop,
  Ending,
];

export const offsets = frames.map((_, i) =>
  frames.slice(0, i).reduce((a, b) => a + b, 0),
);

export function locate(n: number) {
  const i = offsets.reduce((index, start, j) => (n >= start ? j : index), 0);
  return { Scene: scenes[i], f: n - offsets[i] };
}

export { frames, fps, duration, cues } from "../src/config/timeline";
export { drag } from "../phaseD5/B/scenes";
export { officerX, jacket, stopPose, passenger, journey } from "./scenes";
export { solve } from "../phaseC2/actor";
export { turn } from "../phaseB/motion";
export { rider } from "./bike";
