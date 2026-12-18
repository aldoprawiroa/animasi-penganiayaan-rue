export const ASPECT_MODE: "portrait" | "landscape" = "portrait";
export const fps = 60;
export const frames = [180, 540, 660, 740, 510, 974, 535, 465, 780];
export const duration = frames.reduce((a, b) => a + b, 0);
export const hook = { rewind: 135 };
export const entry = {
  freeze: 100,
  resume: 220,
  ambush: 310,
  shout: 372,
  launch: 510,
};
export const chase = {
  map: 180,
  street: 390,
  wall: 510,
  brake: 556,
  stop: 605,
};
// Local action frames. The first visible spring frame is one after its origin.
export const cues = {
  rewind: hook.rewind,
  brake: chase.brake,
  insert: 447,
  punch: [681, 721],
  panel: [44, 116, 161],
  threat: [36, 90],
  ground: [100, 138, 181, 224, 262],
  censor5: 831,
  censor6: 364,
};
