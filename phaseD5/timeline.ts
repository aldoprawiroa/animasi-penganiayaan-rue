import { frames } from "../src/config/timeline";
import { Chase, Threat } from "../phaseD4/scooter";
import { Hook } from "../phaseC2/story";
import { Entry, Panels } from "./A/scenes";
import { Phone, Crowd } from "./B/scenes";
import { Stop, Ending } from "./C/scenes";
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
export { frames, fps, duration } from "../src/config/timeline";
export { cues } from "../src/config/timeline";
export { drag } from "./B/scenes";
export { officerX, jacket, stopPose, passenger, journey } from "./C/scenes";
export { solve } from "../phaseC2/actor";
export { turn } from "../phaseB/motion";
export { rider } from "../phaseD4/scooter";
