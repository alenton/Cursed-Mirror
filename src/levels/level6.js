import { SwitchType } from '../entities/Switch.js';
import { PhantomType } from '../entities/Phantom.js';
import { PickupType } from '../entities/Pickup.js';

function createLevel6Grid() {
  const grid = Array.from({ length: 16 }, (_, r) =>
    Array.from({ length: 24 }, (_, c) => {
      if (r === 0 || r === 15 || c === 0 || c === 23) return 1;
      return 0;
    })
  );

  // Hall of Distortion chambers
  for (let r = 1; r <= 9; r++) grid[r][8] = 1;
  for (let r = 6; r <= 14; r++) grid[r][15] = 1;
  grid[4][8] = 2;
  grid[11][15] = 2;

  grid[7][23] = 3;
  grid[8][23] = 3;

  return grid;
}

export const level6 = {
  number: 6,
  name: 'Hall of Distortion',
  timeLimit: 80,
  darkFog: true,
  handheldEnabled: true,
  chargeConfig: { maxCharge: 80, drainRate: 28, rechargeRate: 4 },
  playerSpawn: { x: 85, y: 520 },
  grid: createLevel6Grid(),
  mirrors: [
    { x: 46, y: 120, angle: 0, fov: Math.PI / 3.5, range: 460, rotatable: false },
    { x: 240, y: 120, angle: Math.PI * 0.5, fov: Math.PI / 3.5, range: 440, rotatable: true },
    { x: 240, y: 480, angle: 0, fov: Math.PI / 3.5, range: 440, rotatable: true },
    { x: 640, y: 480, angle: -Math.PI * 0.5, fov: Math.PI / 3.5, range: 440, rotatable: true },
  ],
  phantoms: [
    {
      x: 200,
      y: 260,
      waypoints: [
        { x: 140, y: 200 },
        { x: 280, y: 340 },
      ],
      speed: 90,
      type: PhantomType.WRAITH,
    },
    { x: 440, y: 200, speed: 78, type: PhantomType.STALKER },
    { x: 480, y: 460, speed: 80, type: PhantomType.STALKER },
    {
      x: 520,
      y: 140,
      waypoints: [
        { x: 420, y: 120 },
        { x: 580, y: 120 },
      ],
      speed: 65,
      type: PhantomType.DECOY,
    },
    {
      x: 720,
      y: 200,
      waypoints: [
        { x: 680, y: 140 },
        { x: 820, y: 300 },
      ],
      speed: 95,
      type: PhantomType.HUNTER,
    },
    {
      x: 760,
      y: 440,
      waypoints: [
        { x: 680, y: 500 },
        { x: 840, y: 380 },
      ],
      speed: 95,
      type: PhantomType.HUNTER,
    },
    { x: 820, y: 160, speed: 82, type: PhantomType.STALKER },
  ],
  switches: [
    { x: 160, y: 120, type: SwitchType.LEVER },
    { x: 480, y: 120, type: SwitchType.TIMED, duration: 14 },
    { x: 760, y: 520, type: SwitchType.TIMED, duration: 14 },
  ],
  pickups: [
    { x: 240, y: 320, type: PickupType.QUICKSILVER },
    { x: 520, y: 320, type: PickupType.QUICKSILVER },
    { x: 740, y: 320, type: PickupType.HOURGLASS },
  ],
  exit: { x: 880, y: 320 },
  hints: [
    { x: 240, y: 75, text: 'Chain Pillar Mirrors to illuminate the dark hall' },
  ],
};
