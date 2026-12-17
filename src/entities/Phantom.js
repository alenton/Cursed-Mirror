export class Phantom {
  constructor({
    x,
    y,
    waypoints = null,
    speed = 75,
    radius = 14,
    type = 'patroller',
  }) {
    this.x = x;
    this.y = y;
    this.waypoints = waypoints ?? [{ x, y }];
    this.waypointIndex = 0;
    this.speed = speed;
    this.radius = radius;
    this.type = type;

    this.alive = true;
    this.tagged = false;
    this.banishing = false;
    this.dissolveTimer = 0;
    this.dissolveDuration = 0.45;
    this.stunTimer = 0;
    this.isReflected = false;
    this.pulsePhase = Math.random() * Math.PI * 2;
  }

  banish() {
    if (!this.alive || this.banishing) return false;
    this.tagged = true;
    this.banishing = true;
    this.dissolveTimer = this.dissolveDuration;
    return true;
  }

  stun(duration = 2.5) {
    if (!this.alive || this.banishing) return;
    this.stunTimer = Math.max(this.stunTimer, duration);
  }

  update(dt, mirrors = [], wallSegments = []) {
    if (!this.alive) return;

    this.pulsePhase += dt * 4;

    if (this.banishing) {
      this.dissolveTimer -= dt;
      if (this.dissolveTimer <= 0) {
        this.alive = false;
        this.banishing = false;
      }
      return;
    }

    if (this.stunTimer > 0) {
      this.stunTimer = Math.max(0, this.stunTimer - dt);
    }

    // Check if inside any active mirror reflection cone
    this.isReflected = false;
    for (const mirror of mirrors) {
      if (mirror.containsPoint(this.x, this.y, wallSegments)) {
        this.isReflected = true;
        break;
      }
    }

    // Patrol between waypoints
    if (this.waypoints.length > 1 && this.stunTimer <= 0) {
      const target = this.waypoints[this.waypointIndex];
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 4) {
        this.waypointIndex = (this.waypointIndex + 1) % this.waypoints.length;
      } else {
        const moveSpeed = this.isReflected ? this.speed * 0.65 : this.speed;
        this.x += (dx / dist) * moveSpeed * dt;
        this.y += (dy / dist) * moveSpeed * dt;
      }
    }
  }

  /**
   * Renders the phantom ONLY when called inside an active mirror clip() path.
   */
  renderReflected(ctx) {
    if (!this.alive) return;

    const pulse = 1 + 0.12 * Math.sin(this.pulsePhase);
    const dissolveProgress = this.banishing
      ? 1 - Math.max(0, this.dissolveTimer / this.dissolveDuration)
      : 0;

    ctx.save();
    const jitterX = this.banishing ? (Math.random() - 0.5) * 8 * (1 - dissolveProgress) : 0;
    const jitterY = this.banishing ? (Math.random() - 0.5) * 8 * (1 - dissolveProgress) : 0;
    ctx.translate(this.x + jitterX, this.y + jitterY);
    ctx.globalAlpha = this.banishing ? 1 - dissolveProgress : 1;

    if (this.banishing) {
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * (1 + dissolveProgress * 2.2), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(110, 231, 247, 0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Spectral outer glow
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 1.5 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(217, 70, 239, 0.24)';
    ctx.fill();

    // Phantom core
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * pulse, 0, Math.PI * 2);
    ctx.fillStyle = '#3b0764';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#e879f9';
    ctx.stroke();

    // Eerie eyes
    ctx.fillStyle = '#fdf4ff';
    ctx.beginPath();
    ctx.arc(-4, -2, 2.2, 0, Math.PI * 2);
    ctx.arc(4, -2, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
