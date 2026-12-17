import { SwitchType } from '../entities/Switch.js';
import { PhantomType } from '../entities/Phantom.js';
import { PickupType } from '../entities/Pickup.js';

function createLevel5Grid() {
  const grid = Array.from({ length: 16 }, (_, r) =>
    Array.from({ length: 24 }, (_, c) => {
      if (r === 0 || r === 15 || c === 0 || c === 23) return 1;
      return 0;
    })
  );

  // Central sanctum walls
  for (let c = 8; c <= 15; c++) {
    if (c !== 11 && c !== 12) {
      grid[5][c] = 1;
      grid[10][c] = 1;
    }
  }
  grid[5][11] = 2;
  grid[10][12] = 2;

  grid[7][23] = 3;
  grid[8][23] = 3;

  return grid;
}

export const level5 = {
  number: 5,
  name: 'Synchronized Seals',
  timeLimit: 80,
  handheldEnabled: true,
  chargeConfig: { maxCharge: 90, drainRate: 26, rechargeRate: 6 },
  playerSpawn: { x: 90, y: 320 },
  grid: createLevel5Grid(),
  mirrors: [
    { x: 46, y: 160, angle: 0.25, fov: Math.PI / 3.5, range: 420, rotatable: false },
    { x: 46, y: 480, angle: -0.25, fov: Math.PI / 3.5, range: 420, rotatable: false },
    { x: 480, y: 320, angle: 0, fov: Math.PI / 3, range: 380, rotatable: true },
  ],
  phantoms: [
    {
      x: 260,
      y: 160,
      waypoints: [
        { x: 200, y: 120 },
        { x: 340, y: 200 },
      ],
      speed: 85,
      type: PhantomType.HUNTER,
    },
    {
      x: 260,
      y: 480,
      waypoints: [
        { x: 200, y: 520 },
        { x: 340, y: 440 },
      ],
      speed: 85,
      type: PhantomType.HUNTER,
    },
    {
      x: 480,
      y: 140,
      speed: 75,
      type: PhantomType.STALKER,
    },
    {
      x: 480,
      y: 500,
      speed: 75,
      type: PhantomType.STALKER,
    },
    {
      x: 700,
      y: 220,
      waypoints: [
        { x: 640, y: 160 },
        { x: 780, y: 460 },
      ],
      speed: 90,
      type: PhantomType.WRAITH,
    },
    {
      x: 720,
      y: 440,
      waypoints: [
        { x: 680, y: 480 },
        { x: 800, y: 180 },
      ],
      speed: 90,
      type: PhantomType.HUNTER,
    },
  ],
  switches: [
    { x: 280, y: 110, type: SwitchType.TIMED, duration: 12 },
    { x: 280, y: 530, type: SwitchType.TIMED, duration: 12 },
    { x: 700, y: 320, type: SwitchType.TIMED, duration: 12 },
  ],
  pickups: [
    { x: 480, y: 240, type: PickupType.QUICKSILVER },
    { x: 620, y: 320, type: PickupType.HOURGLASS },
  ],
  exit: { x: 880, y: 320 },
  hints: [
    { x: 280, y: 70, text: 'Activate all 3 Timed Seals within 12s!' },
  ],
};
