export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 14;
    this.accel = 1650;
    this.maxSpeed = 230;
    this.friction = 10;
    this.aimAngle = 0;
    this.dirX = 1;
    this.dirY = 0;
  }

  update(dt, input, walls = [], bounds = { width: 960, height: 640 }) {
    const move = input.getMoveVector();

    this.vx += move.x * this.accel * dt;
    this.vy += move.y * this.accel * dt;

    // Exponential damping for smooth deceleration
    const damping = Math.exp(-this.friction * dt);
    this.vx *= damping;
    this.vy *= damping;

    const speed = Math.hypot(this.vx, this.vy);
    if (speed > this.maxSpeed) {
      const scale = this.maxSpeed / speed;
      this.vx *= scale;
      this.vy *= scale;
    }

    if (Math.abs(this.vx) < 0.5) this.vx = 0;
    if (Math.abs(this.vy) < 0.5) this.vy = 0;

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    this._resolveCollisions(walls, bounds);

    // Update mouse-facing direction vector
    const dx = input.mouse.x - this.x;
    const dy = input.mouse.y - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.001) {
      this.dirX = dx / dist;
      this.dirY = dy / dist;
      this.aimAngle = Math.atan2(dy, dx);
    }
  }

  _resolveCollisions(walls, bounds) {
    // Clamp to playfield bounds
    this.x = Math.max(this.radius, Math.min(bounds.width - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(bounds.height - this.radius, this.y));

    // Circle vs AABB wall resolution
    for (const wall of walls) {
      const closestX = Math.max(wall.x, Math.min(this.x, wall.x + wall.w));
      const closestY = Math.max(wall.y, Math.min(this.y, wall.y + wall.h));
      const dx = this.x - closestX;
      const dy = this.y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq < this.radius * this.radius) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const overlap = this.radius - dist;
          this.x += (dx / dist) * overlap;
          this.y += (dy / dist) * overlap;
        } else {
          // Center inside wall fallback: push out along shallowest axis
          const leftPen = this.x - wall.x;
          const rightPen = wall.x + wall.w - this.x;
          const topPen = this.y - wall.y;
          const bottomPen = wall.y + wall.h - this.y;
          const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
          if (minPen === leftPen) this.x = wall.x - this.radius;
          else if (minPen === rightPen) this.x = wall.x + wall.w + this.radius;
          else if (minPen === topPen) this.y = wall.y - this.radius;
          else this.y = wall.y + wall.h + this.radius;
        }
      }
    }
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.aimAngle);

    // Subtle player aura
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(110, 231, 247, 0.12)';
    ctx.fill();

    // Player body
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#6ee7f7';
    ctx.stroke();

    // Facing indicator
    ctx.beginPath();
    ctx.moveTo(this.radius - 2, -5);
    ctx.lineTo(this.radius + 7, 0);
    ctx.lineTo(this.radius - 2, 5);
    ctx.closePath();
    ctx.fillStyle = '#6ee7f7';
    ctx.fill();

    ctx.restore();
  }
}
