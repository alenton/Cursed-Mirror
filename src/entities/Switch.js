export const SwitchType = Object.freeze({
  PRESSURE: 'pressure',
  LEVER: 'lever',
  TIMED: 'timed',
});

export class Switch {
  constructor({
    x,
    y,
    type = SwitchType.PRESSURE,
    duration = 12,
    radius = 18,
  }) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.duration = duration;
    this.radius = radius;

    this.activated = false;
    this.timer = 0;
    this.locked = false;
  }

  activate() {
    if (this.locked) return false;
    const wasActive = this.activated;
    this.activated = true;
    if (this.type === SwitchType.TIMED) {
      this.timer = this.duration;
    }
    return !wasActive;
  }

  update(dt, player, interactPressed) {
    if (this.locked) return;

    const dist = Math.hypot(player.x - this.x, player.y - this.y);
    const inRange = dist <= this.radius + player.radius;

    if (this.type === SwitchType.PRESSURE) {
      if (inRange) {
        this.activate();
      }
    } else if (this.type === SwitchType.LEVER || this.type === SwitchType.TIMED) {
      if (inRange && interactPressed) {
        this.activate();
      }
    }

    if (this.type === SwitchType.TIMED && this.activated) {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.activated = false;
        this.timer = 0;
      }
    }
  }

  renderRuneConnection(ctx, exitX, exitY) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(exitX, exitY);
    ctx.strokeStyle = this.activated
      ? 'rgba(52, 211, 153, 0.45)'
      : 'rgba(100, 116, 139, 0.2)';
    ctx.lineWidth = this.activated ? 2.5 : 1.5;
    ctx.setLineDash([6, 6]);
    ctx.stroke();
    ctx.restore();
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Base plate
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.activated ? 'rgba(52, 211, 153, 0.2)' : 'rgba(30, 41, 59, 0.85)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = this.activated ? '#34d399' : '#64748b';
    ctx.stroke();

    // Timed countdown ring
    if (this.type === SwitchType.TIMED && this.activated && !this.locked) {
      const ratio = Math.max(0, this.timer / this.duration);
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Center glyph
    ctx.fillStyle = this.activated ? '#34d399' : '#94a3b8';
    if (this.type === SwitchType.LEVER || this.type === SwitchType.TIMED) {
      ctx.fillRect(-3, -8, 6, 16);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
