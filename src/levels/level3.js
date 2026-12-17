import { SwitchType } from '../entities/Switch.js';
import { PhantomType } from '../entities/Phantom.js';
import { PickupType } from '../entities/Pickup.js';

function createLevel3Grid() {
  const grid = Array.from({ length: 16 }, (_, r) =>
    Array.from({ length: 24 }, (_, c) => {
      if (r === 0 || r === 15 || c === 0 || c === 23) return 1;
      return 0;
    })
  );

  // Corner alcoves
  for (let r = 3; r <= 6; r++) grid[r][7] = 1;
  for (let r = 9; r <= 12; r++) grid[r][7] = 1;
  for (let r = 4; r <= 11; r++) grid[r][16] = 1;
  grid[7][16] = 2;
  grid[8][16] = 2;

  grid[7][23] = 3;
  grid[8][23] = 3;

  return grid;
}

export const level3 = {
  number: 3,
  name: 'Rotating Reflections',
  timeLimit: 85,
  handheldEnabled: true,
  chargeConfig: { maxCharge: 100, drainRate: 28, rechargeRate: 8 },
  playerSpawn: { x: 90, y: 320 },
  grid: createLevel3Grid(),
  mirrors: [
    { x: 46, y: 320, angle: 0, fov: Math.PI / 3.2, range: 440, rotatable: false },
    { x: 420, y: 320, angle: Math.PI * 0.75, fov: Math.PI / 3, range: 400, rotatable: true },
    { x: 560, y: 140, angle: Math.PI * 0.5, fov: Math.PI / 3, range: 380, rotatable: true },
  ],
  phantoms: [
    {
      x: 240,
      y: 160,
      waypoints: [
        { x: 200, y: 120 },
        { x: 240, y: 500 },
      ],
      speed: 75,
      type: PhantomType.WRAITH,
    },
    {
      x: 500,
      y: 480,
      speed: 65,
      type: PhantomType.STALKER,
    },
    {
      x: 740,
      y: 180,
      speed: 68,
      type: PhantomType.STALKER,
    },
    {
      x: 740,
      y: 460,
      waypoints: [
        { x: 680, y: 460 },
        { x: 840, y: 460 },
      ],
      speed: 85,
      type: PhantomType.WRAITH,
    },
  ],
  switches: [
    { x: 200, y: 120, type: SwitchType.PRESSURE },
    { x: 420, y: 120, type: SwitchType.LEVER },
    { x: 780, y: 500, type: SwitchType.LEVER },
  ],
  pickups: [
    { x: 320, y: 320, type: PickupType.QUICKSILVER },
  ],
  exit: { x: 880, y: 320 },
  hints: [
    { x: 420, y: 270, text: 'Press [E] near Pillar Mirrors to rotate 45°' },
    { x: 500, y: 530, text: 'Stalkers freeze in reflections, but sprint when unseen' },
  ],
};
