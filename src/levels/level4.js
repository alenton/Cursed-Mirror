import { SwitchType } from '../entities/Switch.js';
import { PhantomType } from '../entities/Phantom.js';
import { PickupType } from '../entities/Pickup.js';

function createLevel4Grid() {
  const grid = Array.from({ length: 16 }, (_, r) =>
    Array.from({ length: 24 }, (_, c) => {
      if (r === 0 || r === 15 || c === 0 || c === 23) return 1;
      return 0;
    })
  );

  // Narrow corridor baffles
  for (let r = 1; r <= 10; r++) grid[r][6] = 1;
  for (let r = 5; r <= 14; r++) grid[r][12] = 1;
  for (let r = 1; r <= 10; r++) grid[r][18] = 1;
  grid[5][6] = 2;
  grid[9][12] = 2;
  grid[5][18] = 2;

  grid[7][23] = 3;
  grid[8][23] = 3;

  return grid;
}

export const level4 = {
  number: 4,
  name: 'Shattered Sanity',
  timeLimit: 80,
  handheldEnabled: true,
  chargeConfig: { maxCharge: 100, drainRate: 24, rechargeRate: 0 },
  playerSpawn: { x: 80, y: 120 },
  grid: createLevel4Grid(),
  mirrors: [
    { x: 160, y: 46, angle: Math.PI / 2, fov: Math.PI / 3.5, range: 360, rotatable: false },
    { x: 380, y: 594, angle: -Math.PI / 2, fov: Math.PI / 3.5, range: 380, rotatable: false },
    { x: 600, y: 320, angle: 0, fov: Math.PI / 3, range: 360, rotatable: true },
  ],
  phantoms: [
    {
      x: 160,
      y: 360,
      waypoints: [
        { x: 140, y: 200 },
        { x: 180, y: 520 },
      ],
      speed: 80,
      type: PhantomType.WRAITH,
    },
    {
      x: 380,
      y: 220,
      speed: 70,
      type: PhantomType.STALKER,
    },
    {
      x: 380,
      y: 420,
      waypoints: [
        { x: 340, y: 420 },
        { x: 420, y: 420 },
      ],
      speed: 55,
      type: PhantomType.DECOY,
    },
    {
      x: 620,
      y: 180,
      waypoints: [
        { x: 560, y: 140 },
        { x: 680, y: 480 },
      ],
      speed: 85,
      type: PhantomType.HUNTER,
    },
    {
      x: 820,
      y: 380,
      speed: 72,
      type: PhantomType.STALKER,
    },
  ],
  switches: [
    { x: 140, y: 540, type: SwitchType.PRESSURE },
    { x: 380, y: 100, type: SwitchType.LEVER },
    { x: 620, y: 540, type: SwitchType.LEVER },
  ],
  pickups: [
    { x: 160, y: 280, type: PickupType.QUICKSILVER },
    { x: 380, y: 320, type: PickupType.QUICKSILVER },
    { x: 620, y: 280, type: PickupType.QUICKSILVER },
    { x: 780, y: 140, type: PickupType.HOURGLASS },
  ],
  exit: { x: 880, y: 320 },
  hints: [
    { x: 200, y: 70, text: 'No passive recharge — collect Quicksilver Shards' },
    { x: 380, y: 465, text: 'Avoid pulsing grey Decoy reflections!' },
  ],
};
