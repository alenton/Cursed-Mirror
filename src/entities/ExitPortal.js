export class ExitPortal {
  constructor(x, y, radius = 22) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.unlocked = false;
    this.pulsePhase = 0;
  }

  update(dt, switches = [], tileMap = null) {
    this.pulsePhase += dt * 3;
    const allActivated = switches.length === 0 || switches.every((s) => s.activated);
    if (allActivated && !this.unlocked) {
      this.unlocked = true;
      for (const s of switches) {
        s.locked = true;
      }
      if (tileMap) {
        tileMap.exitUnlocked = true;
      }
    }
  }

  isPlayerInside(player) {
    if (!this.unlocked) return false;
    const dist = Math.hypot(player.x - this.x, player.y - this.y);
    return dist <= this.radius + player.radius * 0.5;
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    const pulse = 1 + 0.08 * Math.sin(this.pulsePhase);

    ctx.beginPath();
    ctx.arc(0, 0, this.radius * pulse, 0, Math.PI * 2);
    ctx.fillStyle = this.unlocked
      ? 'rgba(52, 211, 153, 0.22)'
      : 'rgba(239, 68, 68, 0.14)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = this.unlocked ? '#34d399' : '#ef4444';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = this.unlocked ? '#6ee7b7' : '#7f1d1d';
    ctx.fill();

    ctx.restore();
  }
}
