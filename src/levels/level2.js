import { SwitchType } from '../entities/Switch.js';
import { PhantomType } from '../entities/Phantom.js';
import { PickupType } from '../entities/Pickup.js';

function createLevel2Grid() {
  const grid = Array.from({ length: 16 }, (_, r) =>
    Array.from({ length: 24 }, (_, c) => {
      if (r === 0 || r === 15 || c === 0 || c === 23) return 1;
      return 0;
    })
  );

  // Upper and lower wing dividers
  for (let c = 6; c <= 11; c++) {
    grid[5][c] = 1;
    grid[10][c] = 1;
  }
  grid[5][8] = 2;
  grid[10][8] = 2;

  // Central pillar
  grid[7][15] = 1;
  grid[8][15] = 1;

  // Exit
  grid[7][23] = 3;
  grid[8][23] = 3;

  return grid;
}

export const level2 = {
  number: 2,
  name: 'Fractured Angles',
  timeLimit: 85,
  handheldEnabled: true,
  chargeConfig: { maxCharge: 100, drainRate: 26, rechargeRate: 10 },
  playerSpawn: { x: 90, y: 320 },
  grid: createLevel2Grid(),
  mirrors: [
    { x: 46, y: 320, angle: 0, fov: Math.PI / 4, range: 360, rotatable: false },
    { x: 914, y: 140, angle: Math.PI * 0.85, fov: Math.PI / 3.5, range: 420, rotatable: false },
  ],
  phantoms: [
    {
      x: 340,
      y: 140,
      waypoints: [
        { x: 240, y: 120 },
        { x: 480, y: 120 },
      ],
      speed: 70,
      type: PhantomType.WRAITH,
    },
    {
      x: 340,
      y: 500,
      waypoints: [
        { x: 240, y: 520 },
        { x: 480, y: 520 },
      ],
      speed: 75,
      type: PhantomType.WRAITH,
    },
    {
      x: 720,
      y: 320,
      waypoints: [
        { x: 680, y: 180 },
        { x: 760, y: 460 },
      ],
      speed: 80,
      type: PhantomType.WRAITH,
    },
  ],
  switches: [
    { x: 360, y: 110, type: SwitchType.PRESSURE },
    { x: 360, y: 530, type: SwitchType.LEVER },
  ],
  pickups: [
    { x: 540, y: 320, type: PickupType.QUICKSILVER },
  ],
  exit: { x: 880, y: 320 },
  hints: [
    { x: 220, y: 320, text: 'Hold [SHIFT] or [RIGHT CLICK] to aim your Handheld Mirror' },
    { x: 360, y: 485, text: 'Press [E] to pull the Lever Switch' },
  ],
};
