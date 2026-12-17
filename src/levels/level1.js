import { SwitchType } from '../entities/Switch.js';
import { PhantomType } from '../entities/Phantom.js';

function createBaseGrid() {
  const grid = Array.from({ length: 16 }, (_, r) =>
    Array.from({ length: 24 }, (_, c) => {
      if (r === 0 || r === 15 || c === 0 || c === 23) return 1;
      return 0;
    })
  );

  // Introductory gothic pillars & glass partition
  for (let r = 4; r <= 6; r++) grid[r][9] = 1;
  grid[7][9] = 2;
  grid[8][9] = 2;
  for (let r = 9; r <= 11; r++) grid[r][9] = 1;

  // Exit alcove
  grid[7][23] = 3;
  grid[8][23] = 3;

  return grid;
}

export const level1 = {
  number: 1,
  name: 'The Awakening',
  timeLimit: 90,
  handheldEnabled: false,
  chargeConfig: { maxCharge: 100, drainRate: 0, rechargeRate: 20 },
  playerSpawn: { x: 100, y: 320 },
  grid: createBaseGrid(),
  mirrors: [
    { x: 46, y: 180, angle: 0.22, fov: Math.PI / 3, range: 460, rotatable: false },
    { x: 46, y: 460, angle: -0.22, fov: Math.PI / 3, range: 460, rotatable: false },
    { x: 914, y: 200, angle: Math.PI - 0.25, fov: Math.PI / 3, range: 460, rotatable: false },
  ],
  phantoms: [
    {
      x: 240,
      y: 220,
      waypoints: [
        { x: 220, y: 160 },
        { x: 260, y: 460 },
      ],
      speed: 55,
      type: PhantomType.WRAITH,
    },
    {
      x: 680,
      y: 360,
      waypoints: [
        { x: 560, y: 200 },
        { x: 740, y: 460 },
      ],
      speed: 60,
      type: PhantomType.WRAITH,
    },
  ],
  switches: [{ x: 520, y: 320, type: SwitchType.PRESSURE }],
  pickups: [],
  exit: { x: 880, y: 320 },
  hints: [
    { x: 220, y: 95, text: 'Wraiths are invisible outside mirror beams' },
    { x: 240, y: 545, text: 'Press [SPACE] or [CLICK] when a Wraith is reflected to banish it' },
    { x: 520, y: 270, text: 'Step on the Rune Plate to unseal the Exit' },
  ],
};
