import { SwitchType } from '../entities/Switch.js';
import { PhantomType } from '../entities/Phantom.js';
import { PickupType } from '../entities/Pickup.js';

function createLevel7Grid() {
  const grid = Array.from({ length: 16 }, (_, r) =>
    Array.from({ length: 24 }, (_, c) => {
      if (r === 0 || r === 15 || c === 0 || c === 23) return 1;
      return 0;
    })
  );

  // Sovereign Mirror gauntlet chambers
  for (let r = 1; r <= 6; r++) grid[r][6] = 1;
  for (let r = 9; r <= 14; r++) grid[r][6] = 1;
  for (let r = 4; r <= 11; r++) grid[r][12] = 1;
  for (let r = 1; r <= 6; r++) grid[r][18] = 1;
  for (let r = 9; r <= 14; r++) grid[r][18] = 1;

  grid[7][12] = 2;
  grid[8][12] = 2;

  grid[7][23] = 3;
  grid[8][23] = 3;

  return grid;
}

export const level7 = {
  number: 7,
  name: 'The Sovereign Mirror',
  timeLimit: 90,
  darkFog: true,
  alarmOnUnlock: true,
  handheldEnabled: true,
  chargeConfig: { maxCharge: 60, drainRate: 22, rechargeRate: 0 },
  playerSpawn: { x: 80, y: 320 },
  grid: createLevel7Grid(),
  mirrors: [
    { x: 46, y: 120, angle: 0, fov: Math.PI / 3.5, range: 460, rotatable: false },
    { x: 320, y: 120, angle: Math.PI * 0.5, fov: Math.PI / 3.5, range: 440, rotatable: true },
    { x: 320, y: 500, angle: 0, fov: Math.PI / 3.5, range: 440, rotatable: true },
    { x: 640, y: 500, angle: -Math.PI * 0.5, fov: Math.PI / 3.5, range: 440, rotatable: true },
  ],
  phantoms: [
    {
      x: 160,
      y: 180,
      waypoints: [
        { x: 120, y: 140 },
        { x: 200, y: 480 },
      ],
      speed: 95,
      type: PhantomType.WRAITH,
    },
    { x: 320, y: 320, speed: 82, type: PhantomType.STALKER },
    {
      x: 420,
      y: 180,
      waypoints: [
        { x: 360, y: 140 },
        { x: 440, y: 480 },
      ],
      speed: 98,
      type: PhantomType.HUNTER,
    },
    { x: 560, y: 160, speed: 85, type: PhantomType.STALKER },
    {
      x: 580,
      y: 440,
      waypoints: [
        { x: 540, y: 480 },
        { x: 640, y: 360 },
      ],
      speed: 70,
      type: PhantomType.DECOY,
    },
    {
      x: 740,
      y: 200,
      waypoints: [
        { x: 680, y: 140 },
        { x: 820, y: 260 },
      ],
      speed: 100,
      type: PhantomType.HUNTER,
    },
    { x: 780, y: 480, speed: 86, type: PhantomType.STALKER },
    {
      x: 820,
      y: 320,
      waypoints: [
        { x: 760, y: 180 },
        { x: 840, y: 460 },
      ],
      speed: 102,
      type: PhantomType.WRAITH,
    },
    {
      x: 680,
      y: 320,
      waypoints: [
        { x: 620, y: 220 },
        { x: 720, y: 420 },
      ],
      speed: 96,
      type: PhantomType.HUNTER,
    },
  ],
  switches: [
    { x: 160, y: 520, type: SwitchType.TIMED, duration: 15 },
    { x: 400, y: 110, type: SwitchType.TIMED, duration: 15 },
    { x: 620, y: 110, type: SwitchType.TIMED, duration: 15 },
    { x: 800, y: 520, type: SwitchType.TIMED, duration: 15 },
  ],
  pickups: [
    { x: 200, y: 320, type: PickupType.QUICKSILVER },
    { x: 480, y: 320, type: PickupType.QUICKSILVER },
    { x: 640, y: 320, type: PickupType.QUICKSILVER },
    { x: 760, y: 140, type: PickupType.HOURGLASS },
  ],
  exit: { x: 880, y: 320 },
  hints: [
    { x: 480, y: 70, text: 'FINAL GAUNTLET: 60-Unit Cap • 4 Timed Seals • Escape on Unlock!' },
  ],
};
