export const PhantomType = Object.freeze({
  WRAITH: 'wraith',
  STALKER: 'stalker',
  HUNTER: 'hunter',
  DECOY: 'decoy',
});

export class Phantom {
  constructor({
    x,
    y,
    waypoints = null,
    speed = 75,
    radius = 14,
    type = PhantomType.WRAITH,
    detectRadius = 240,
  }) {
    this.x = x;
    this.y = y;
    this.spawnX = x;
    this.spawnY = y;
    this.waypoints = waypoints ?? [{ x, y }];
    this.waypointIndex = 0;
    this.speed = speed;
    this.radius = radius;
    this.type = type;
    this.detectRadius = detectRadius;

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

  update(dt, mirrors = [], wallSegments = [], player = null) {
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
      return;
    }

    // Check if inside any active mirror reflection cone
    this.isReflected = false;
    for (const mirror of mirrors) {
      if (mirror.containsPoint(this.x, this.y, wallSegments)) {
        this.isReflected = true;
        break;
      }
    }

    if (this.type === PhantomType.STALKER) {
      // Weeping Stalker: freezes completely inside any reflection cone; sprints when unreflected
      if (!this.isReflected && player) {
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 4) {
          const sprintSpeed = this.speed * 1.85;
          this.x += (dx / dist) * sprintSpeed * dt;
          this.y += (dy / dist) * sprintSpeed * dt;
        }
      }
      return;
    }

    if (this.type === PhantomType.HUNTER && player) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const dist = Math.hypot(dx, dy);

      // Teleports away if touched without reflection
      if (!this.isReflected && dist <= this.radius + player.radius + 2) {
        const angle = Math.random() * Math.PI * 2;
        const jumpDist = 140;
        this.x = Math.max(60, Math.min(900, this.x + Math.cos(angle) * jumpDist));
        this.y = Math.max(60, Math.min(580, this.y + Math.sin(angle) * jumpDist));
        return;
      }

      if (dist <= this.detectRadius && dist > 4) {
        const huntSpeed = this.isReflected ? this.speed * 0.7 : this.speed * 1.25;
        this.x += (dx / dist) * huntSpeed * dt;
        this.y += (dy / dist) * huntSpeed * dt;
        return;
      }
    }

    // Wraith (Patroller) & idle Hunter fallback: patrol between waypoints
    if (this.waypoints.length > 1) {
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

    const palette =
      this.type === PhantomType.STALKER
        ? { glow: 'rgba(244, 63, 94, 0.28)', core: '#4c0519', stroke: '#fb7185' }
        : this.type === PhantomType.HUNTER
        ? { glow: 'rgba(245, 158, 11, 0.26)', core: '#451a03', stroke: '#fbbf24' }
        : this.type === PhantomType.DECOY
        ? { glow: 'rgba(148, 163, 184, 0.22)', core: '#1e293b', stroke: '#94a3b8' }
        : { glow: 'rgba(217, 70, 239, 0.24)', core: '#3b0764', stroke: '#e879f9' };

    // Spectral outer glow
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 1.5 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = palette.glow;
    ctx.fill();

    // Phantom core
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * pulse, 0, Math.PI * 2);
    ctx.fillStyle = palette.core;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = palette.stroke;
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
