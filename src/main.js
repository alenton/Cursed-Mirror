import { InputManager } from './input.js';
import { Player } from './entities/Player.js';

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
    this.rafId = null;

    this.input = new InputManager(canvas);
    this.player = new Player(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);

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
      } else if (e.code === 'Enter' && this.state === GameState.MENU) {
        this.setState(GameState.PLAYING);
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

  resetLevel() {
    this.elapsedTime = 0;
    this.player = new Player(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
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
    this.player.update(dt, this.input, [], { width: CANVAS_WIDTH, height: CANVAS_HEIGHT });
    this.input.endFrame();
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
      ctx.font = '700 42px "Segoe UI", sans-serif';
      ctx.fillText('CURSED MIRROR', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 28);

      ctx.fillStyle = '#6ee7f7';
      ctx.font = '500 16px "Segoe UI", sans-serif';
      ctx.fillText('Press ENTER to enter the manor', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 22);
    } else if (this.state === GameState.PAUSED) {
      ctx.fillStyle = 'rgba(5, 6, 9, 0.65)';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 34px "Segoe UI", sans-serif';
      ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    } else if (this.state === GameState.PLAYING) {
      this.player.render(ctx);
    }
  }
}

const canvas = document.getElementById('game-canvas');
if (canvas) {
  const game = new Game(canvas);
  game.start();
}
