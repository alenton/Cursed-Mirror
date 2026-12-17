import { InputManager } from './input.js';
import { Player } from './entities/Player.js';
import { TileMap } from './world/TileMap.js';
import { Mirror } from './entities/Mirror.js';
import { HandheldMirror } from './entities/HandheldMirror.js';
import { Phantom, PhantomType } from './entities/Phantom.js';
import { Pickup, PickupType } from './entities/Pickup.js';
import { Switch, SwitchType } from './entities/Switch.js';
import { ExitPortal } from './entities/ExitPortal.js';
import { HUD } from './ui/HUD.js';
import { EffectsManager } from './fx/EffectsManager.js';
import { SoundEngine } from './audio/SoundEngine.js';
import { level1 } from './levels/level1.js';
import { level2 } from './levels/level2.js';
import { level3 } from './levels/level3.js';
import { level4 } from './levels/level4.js';
import { level5 } from './levels/level5.js';
import { level6 } from './levels/level6.js';
import { level7 } from './levels/level7.js';
import { extractWallSegments } from './optics/Raycaster.js';

const LEVELS = [level1, level2, level3, level4, level5, level6, level7];
const SAVE_KEY = 'g0227_cursed_mirror_save';

export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 640;

export const FIXED_DT = 1 / 60;
const MAX_FRAME_DT = 0.1;

export const GameState = Object.freeze({
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
  VICTORY: 'VICTORY',
});

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = GameState.MENU;
    this.lastTimestamp = 0;
    this.accumulator = 0;
    this.elapsedTime = 0;
    this.timeRemaining = 90;
    this.score = 0;
    this.pulseCooldown = 0;
    this.pulses = [];
    this.rafId = null;

    this.input = new InputManager(canvas);
    this.hud = new HUD();
    this.fx = new EffectsManager(CANVAS_WIDTH, CANVAS_HEIGHT);
    this.sound = new SoundEngine();
    this.saveData = this._loadSaveData();
    this.levelIndex = 0;
    this.gameOverReason = '';
    this.lastTimeBonus = 0;
    this.currentLevel = LEVELS[0];
    this.loadLevel(this.currentLevel);

    this._bindEvents();
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyP') {
        if (this.state === GameState.PLAYING) {
          this.setState(GameState.PAUSED);
        } else if (this.state === GameState.PAUSED) {
          this.setState(GameState.PLAYING);
        }
      } else if (e.code === 'KeyM') {
        this.sound.toggleMute();
      } else if (e.code === 'Enter') {
        if (this.state === GameState.MENU) {
          this.sound.init();
          this.score = 0;
          this.loadLevel(LEVELS[this.levelIndex]);
          this.setState(GameState.PLAYING);
        } else if (this.state === GameState.LEVEL_COMPLETE) {
          this.levelIndex += 1;
          if (this.levelIndex < LEVELS.length) {
            this.loadLevel(LEVELS[this.levelIndex]);
            this.setState(GameState.PLAYING);
          } else {
            this.setState(GameState.VICTORY);
          }
        } else if (this.state === GameState.GAME_OVER) {
          this.resetLevel();
          this.setState(GameState.PLAYING);
        } else if (this.state === GameState.VICTORY) {
          this.levelIndex = 0;
          this.score = 0;
          this.loadLevel(LEVELS[0]);
          this.setState(GameState.MENU);
        }
      } else if (this.state === GameState.MENU && e.code.startsWith('Digit')) {
        const num = parseInt(e.code.replace('Digit', ''), 10);
        if (num >= 1 && num <= LEVELS.length) {
          this.levelIndex = num - 1;
          this.sound.init();
          this.score = 0;
          this.loadLevel(LEVELS[this.levelIndex]);
          this.setState(GameState.PLAYING);
        }
      } else if (e.code === 'KeyR' && this.state !== GameState.MENU) {
        this.resetLevel();
        this.setState(GameState.PLAYING);
      }
    });

    const pauseBtn = document.getElementById('btn-pause');
    const restartBtn = document.getElementById('btn-restart');

    pauseBtn?.addEventListener('click', () => {
      if (this.state === GameState.PLAYING) {
        this.setState(GameState.PAUSED);
      } else if (this.state === GameState.PAUSED) {
        this.setState(GameState.PLAYING);
      }
    });

    restartBtn?.addEventListener('click', () => {
      this.resetLevel();
      this.setState(GameState.PLAYING);
    });
  }

  _createDefaultMap() {
    // 24x16 grid (40px tiles = 960x640)
    const grid = Array.from({ length: 16 }, (_, r) =>
      Array.from({ length: 24 }, (_, c) => {
        if (r === 0 || r === 15 || c === 0 || c === 23) return 1;
        return 0;
      })
    );
    // Sample gothic pillars, glass barrier, and exit door
    grid[5][8] = 1;
    grid[6][8] = 1;
    grid[7][8] = 2;
    grid[8][8] = 2;
    grid[9][8] = 1;
    grid[10][8] = 1;
    grid[7][23] = 3;
    grid[8][23] = 3;
    return new TileMap(grid, 40);
  }

  _createDefaultMirrors() {
    return [
      new Mirror({ x: 46, y: 180, angle: 0.25, fov: Math.PI / 3, range: 440 }),
      new Mirror({ x: 480, y: 240, angle: Math.PI * 0.75, fov: Math.PI / 3, range: 400, rotatable: true }),
      new Mirror({ x: 914, y: 460, angle: Math.PI + 0.2, fov: Math.PI / 3, range: 440 }),
    ];
  }

  _createDefaultPhantoms() {
    return [
      new Phantom({
        x: 240,
        y: 220,
        waypoints: [
          { x: 200, y: 160 },
          { x: 260, y: 420 },
        ],
        speed: 65,
      }),
      new Phantom({
        x: 680,
        y: 360,
        waypoints: [
          { x: 560, y: 200 },
          { x: 760, y: 460 },
        ],
        speed: 75,
      }),
    ];
  }

  _createDefaultPickups() {
    return [
      new Pickup({ x: 320, y: 140, type: PickupType.QUICKSILVER }),
      new Pickup({ x: 640, y: 480, type: PickupType.HOURGLASS }),
    ];
  }

  _createDefaultSwitches() {
    return [
      new Switch({ x: 220, y: 120, type: SwitchType.PRESSURE }),
      new Switch({ x: 520, y: 500, type: SwitchType.TIMED, duration: 12 }),
    ];
  }

  _loadSaveData() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore storage errors
    }
    return { highScore: 0, unlockedLevel: 1 };
  }

  _persistSaveData() {
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    this.saveData.unlockedLevel = Math.max(
      this.saveData.unlockedLevel,
      Math.min(LEVELS.length, this.levelIndex + 2)
    );
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.saveData));
    } catch {
      // Ignore storage errors
    }
  }

  loadLevel(levelData) {
    this.currentLevel = levelData;
    this.elapsedTime = 0;
    this.timeRemaining = levelData.timeLimit;
    this.pulseCooldown = 0;
    this.pulses = [];
    this.tileMap = new TileMap(levelData.grid, 40);
    this.wallSegments = extractWallSegments(this.tileMap);
    this.mirrors = levelData.mirrors.map((m) => new Mirror(m));
    this.handheldMirror = new HandheldMirror(levelData.chargeConfig);
    this.phantoms = levelData.phantoms.map((p) => new Phantom(p));
    this.pickups = (levelData.pickups || []).map((p) => new Pickup(p));
    this.switches = levelData.switches.map((s) => new Switch(s));
    this.exitPortal = new ExitPortal(levelData.exit.x, levelData.exit.y);
    this.player = new Player(levelData.playerSpawn.x, levelData.playerSpawn.y);
  }

  resetLevel() {
    this.fx.particles = [];
    this.fx.shakeTime = 0;
    this.fx.shakeIntensity = 0;
    this.fx.flashAlpha = 0;
    this.sound.heartbeatTimer = 0;
    this.loadLevel(this.currentLevel);
  }

  setState(nextState) {
    this.state = nextState;
  }

  start() {
    this.lastTimestamp = performance.now();
    const loop = (timestamp) => {
      const rawDt = (timestamp - this.lastTimestamp) / 1000;
      this.lastTimestamp = timestamp;
      const clampedDt = Math.min(Math.max(rawDt, 0), MAX_FRAME_DT);

      this.accumulator += clampedDt;
      while (this.accumulator >= FIXED_DT) {
        this.update(FIXED_DT);
        this.accumulator -= FIXED_DT;
      }

      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  update(dt) {
    if (this.state !== GameState.PLAYING) {
      this.input.endFrame();
      return;
    }
    this.elapsedTime += dt;
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    this.player.update(dt, this.input, this.tileMap, { width: CANVAS_WIDTH, height: CANVAS_HEIGHT });

    if (this.pulseCooldown > 0) {
      this.pulseCooldown = Math.max(0, this.pulseCooldown - dt);
    }

    if (this.input.isPulsePressed() && this.pulseCooldown <= 0) {
      this._triggerMirrorPulse();
    }

    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.radius += p.speed * dt;
      p.alpha -= dt * 2.2;
      if (p.alpha <= 0 || p.radius >= p.maxRadius) {
        this.pulses.splice(i, 1);
      }
    }

    const interactPressed = this.input.isInteractPressed();
    if (interactPressed) {
      for (const mirror of this.mirrors) {
        if (!mirror.rotatable) continue;
        const dist = Math.hypot(this.player.x - mirror.x, this.player.y - mirror.y);
        if (dist <= 56) {
          mirror.rotate45();
          break;
        }
      }
    }

    for (const mirror of this.mirrors) {
      mirror.update(dt, this.wallSegments, this.mirrors);
    }
    this.handheldMirror.update(
      dt,
      this.player,
      this.currentLevel.handheldEnabled && this.input.isHandheldMirrorHeld(),
      this.wallSegments
    );
    const activeMirrors = this.handheldMirror.active
      ? [...this.mirrors, this.handheldMirror]
      : this.mirrors;
    for (const phantom of this.phantoms) {
      phantom.update(dt, activeMirrors, this.wallSegments, this.player);
    }
    for (const sw of this.switches) {
      const wasActive = sw.activated;
      sw.update(dt, this.player, interactPressed);
      if (!wasActive && sw.activated) {
        this.sound.playSwitchClunk();
      }
    }
    for (const pickup of this.pickups) {
      pickup.update(dt, this.player, this.handheldMirror, (bonus) => {
        this.timeRemaining += bonus;
      });
    }
    this.exitPortal.update(dt, this.switches, this.tileMap);
    this.fx.update(dt);

    let nearestDist = Infinity;
    for (const p of this.phantoms) {
      if (!p.alive || p.type === PhantomType.DECOY) continue;
      const d = Math.hypot(p.x - this.player.x, p.y - this.player.y);
      if (d < nearestDist) nearestDist = d;

      // Caught by phantom
      if (!p.banishing && p.stunTimer <= 0 && d <= p.radius + this.player.radius - 2) {
        this.gameOverReason = 'Caught by an unseen Phantom';
        this.sound.playShatter();
        this.fx.triggerShake(10, 0.35);
        this.setState(GameState.GAME_OVER);
        this.input.endFrame();
        return;
      }
    }

    if (this.timeRemaining <= 0) {
      this.gameOverReason = 'Time expired — the Manor claimed you';
      this.sound.playShatter();
      this.setState(GameState.GAME_OVER);
      this.input.endFrame();
      return;
    }

    if (this.exitPortal.isPlayerInside(this.player)) {
      this.lastTimeBonus = Math.round(this.timeRemaining * 15);
      this.score += this.lastTimeBonus;
      this._persistSaveData();
      this.sound.playChime();
      if (this.levelIndex >= LEVELS.length - 1) {
        this.setState(GameState.VICTORY);
      } else {
        this.setState(GameState.LEVEL_COMPLETE);
      }
      this.input.endFrame();
      return;
    }
    this.sound.update(dt, {
      mirrorActive: this.handheldMirror.active,
      chargeRatio: this.handheldMirror.charge / this.handheldMirror.maxCharge,
      nearestPhantomDist: nearestDist,
    });

    this.input.endFrame();
  }

  _triggerMirrorPulse() {
    this.pulseCooldown = 0.35;
    const maxRadius = 260;
    this.pulses.push({
      x: this.player.x,
      y: this.player.y,
      radius: 14,
      maxRadius,
      speed: 540,
      alpha: 0.9,
    });

    for (const phantom of this.phantoms) {
      if (!phantom.alive || !phantom.isReflected) continue;
      const dist = Math.hypot(phantom.x - this.player.x, phantom.y - this.player.y);
      if (dist <= maxRadius) {
        if (phantom.banish()) {
          this.fx.spawnShatter(phantom.x, phantom.y, phantom.type === PhantomType.DECOY ? '#94a3b8' : '#e879f9');
          this.fx.triggerShake(4, 0.18);
          if (phantom.type === PhantomType.DECOY) {
            this.handheldMirror.charge = Math.max(0, this.handheldMirror.charge - 15);
            this.fx.triggerFlash('rgba(239, 68, 68, 0.35)', 0.45);
            this.sound.playShatter();
          } else {
            this.score += 100;
            this.fx.triggerFlash('rgba(110, 231, 247, 0.25)', 0.3);
            this.sound.playChime();
          }
        }
      }
    }
  }

  _renderPhantomsInPolygon(ctx, polygon) {
    if (!polygon || polygon.length < 3) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(polygon[0].x, polygon[0].y);
    for (let i = 1; i < polygon.length; i++) {
      ctx.lineTo(polygon[i].x, polygon[i].y);
    }
    ctx.closePath();
    ctx.clip();

    for (const phantom of this.phantoms) {
      phantom.renderReflected(ctx);
    }
    this.fx.renderDustInCone(ctx);
    ctx.restore();
  }

  render() {
    const { ctx } = this;
    ctx.fillStyle = '#090b10';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle gothic grid background
    ctx.strokeStyle = 'rgba(110, 231, 247, 0.04)';
    ctx.lineWidth = 1;
    const gridSize = 40;
    for (let x = 0; x <= CANVAS_WIDTH; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y <= CANVAS_HEIGHT; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }

    // State overlay
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (this.state === GameState.MENU) {
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 44px "Segoe UI", sans-serif';
      ctx.fillText('CURSED MIRROR', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 70);

      ctx.fillStyle = '#6ee7f7';
      ctx.font = '500 16px "Segoe UI", sans-serif';
      ctx.fillText('Press ENTER to start Level 1', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 18);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 13px "Segoe UI", sans-serif';
      ctx.fillText(
        `Level Select: Press [1 - 7]  •  High Score: ${this.saveData.highScore}`,
        CANVAS_WIDTH / 2,
        CANVAS_HEIGHT / 2 + 22
      );
    } else if (this.state === GameState.PAUSED) {
      ctx.fillStyle = 'rgba(5, 6, 9, 0.65)';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 34px "Segoe UI", sans-serif';
      ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    } else if (this.state === GameState.LEVEL_COMPLETE) {
      ctx.fillStyle = 'rgba(5, 6, 9, 0.78)';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.fillStyle = '#34d399';
      ctx.font = '700 36px "Segoe UI", sans-serif';
      ctx.fillText(`LEVEL ${this.currentLevel.number} COMPLETE`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 48);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 16px "Segoe UI", sans-serif';
      ctx.fillText(
        `Time Bonus: +${this.lastTimeBonus}  •  Total Score: ${this.score}`,
        CANVAS_WIDTH / 2,
        CANVAS_HEIGHT / 2
      );

      ctx.fillStyle = '#6ee7f7';
      ctx.fillText('Press ENTER for Next Level', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 44);
    } else if (this.state === GameState.GAME_OVER) {
      ctx.fillStyle = 'rgba(15, 4, 8, 0.82)';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.fillStyle = '#ef4444';
      ctx.font = '700 38px "Segoe UI", sans-serif';
      ctx.fillText('SHATTERED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 48);

      ctx.fillStyle = '#fca5a5';
      ctx.font = '500 16px "Segoe UI", sans-serif';
      ctx.fillText(this.gameOverReason, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);

      ctx.fillStyle = '#e2e8f0';
      ctx.fillText('Press ENTER or R to Retry', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 44);
    } else if (this.state === GameState.VICTORY) {
      ctx.fillStyle = 'rgba(5, 10, 14, 0.85)';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.fillStyle = '#fbbf24';
      ctx.font = '700 40px "Segoe UI", sans-serif';
      ctx.fillText('SOVEREIGN MIRROR BROKEN', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 52);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 17px "Segoe UI", sans-serif';
      ctx.fillText(
        `Final Score: ${this.score}  •  High Score: ${this.saveData.highScore}`,
        CANVAS_WIDTH / 2,
        CANVAS_HEIGHT / 2
      );

      ctx.fillStyle = '#6ee7f7';
      ctx.fillText('Press ENTER to return to Menu', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 48);
    } else if (this.state === GameState.PLAYING) {
      ctx.save();
      this.fx.applyShake(ctx);
      this.tileMap.render(ctx);
      for (const sw of this.switches) {
        sw.renderRuneConnection(ctx, this.exitPortal.x, this.exitPortal.y);
      }
      for (const sw of this.switches) {
        sw.render(ctx);
      }
      for (const pickup of this.pickups) {
        pickup.render(ctx);
      }
      this.exitPortal.render(ctx);
      for (const mirror of this.mirrors) {
        mirror.renderCone(ctx);
      }
      this.handheldMirror.renderCone(ctx);

      // Dual-pass: Phantoms are 100% invisible outside mirror reflection cones
      const renderMirrors = this.handheldMirror.active
        ? [...this.mirrors, this.handheldMirror]
        : this.mirrors;
      for (const mirror of renderMirrors) {
        this._renderPhantomsInPolygon(ctx, mirror.conePolygon);
        if (mirror.bounceCones) {
          for (const b of mirror.bounceCones) {
            this._renderPhantomsInPolygon(ctx, b.polygon);
          }
        }
      }

      for (const mirror of this.mirrors) {
        mirror.renderBody(ctx);
      }
      for (const p of this.pulses) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(110, 231, 247, ${Math.max(0, p.alpha)})`;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }
      this.player.render(ctx);
      this.fx.renderParticles(ctx);
      this.fx.renderOverlay(
        ctx,
        Boolean(this.currentLevel.darkFog),
        Boolean(this.currentLevel.alarmOnUnlock && this.exitPortal.unlocked),
        this.elapsedTime
      );
      ctx.restore();

      if (this.currentLevel.hints) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '500 12px "Segoe UI", sans-serif';
        for (const hint of this.currentLevel.hints) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
          const textW = ctx.measureText(hint.text).width + 18;
          ctx.fillRect(hint.x - textW / 2, hint.y - 12, textW, 24);
          ctx.strokeStyle = 'rgba(110, 231, 247, 0.35)';
          ctx.lineWidth = 1;
          ctx.strokeRect(hint.x - textW / 2, hint.y - 12, textW, 24);
          ctx.fillStyle = '#bae6fd';
          ctx.fillText(hint.text, hint.x, hint.y);
        }
        ctx.restore();
      }

      const nonDecoys = this.phantoms.filter((p) => p.type !== PhantomType.DECOY);
      const detectedCount = nonDecoys.filter((p) => p.tagged || !p.alive).length;
      const activeSwitches = this.switches.filter((s) => s.activated).length;

      this.hud.render(ctx, {
        width: CANVAS_WIDTH,
        height: CANVAS_HEIGHT,
        levelNumber: 1,
        totalLevels: 7,
        levelName: 'The Awakening',
        score: this.score,
        timeRemaining: this.timeRemaining,
        charge: this.handheldMirror.charge,
        maxCharge: this.handheldMirror.maxCharge,
        overheated: this.handheldMirror.overheated,
        entitiesDetected: detectedCount,
        entitiesTotal: nonDecoys.length,
        switchesActive: activeSwitches,
        switchesTotal: this.switches.length,
        elapsedTime: this.elapsedTime,
      });
    }
  }
}

const canvas = document.getElementById('game-canvas');
if (canvas) {
  const game = new Game(canvas);
  game.start();
}
