export const STEP = 1 / 60;
export const TRACK_WIDTH = 96;
export const LAPS = 3;
export const MAX_SPEED = 330;
export const ACCELERATION = 150;
export const BRAKING = 280;
export const CAR_SPECS = [
  { name: 'Comet', color: '#19c2b8', number: 7, shape: 0, power: 1 },
  { name: 'Vermilion Fox', color: '#e8491d', number: 3, shape: 1, power: 1.025 },
  { name: 'Golden Wasp', color: '#f2b705', number: 11, shape: 2, power: .98 },
  { name: 'Violet Storm', color: '#7b5cff', number: 22, shape: 3, power: 1.01 },
  { name: 'Lime Dart', color: '#7ee081', number: 44, shape: 4, power: .99 },
  { name: 'Frost Arrow', color: '#7fd4ff', number: 55, shape: 5, power: 1.015 }
];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const angleDifference = a => Math.atan2(Math.sin(a), Math.cos(a));
