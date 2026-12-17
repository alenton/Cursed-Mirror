export class EffectsManager {
  constructor(width = 960, height = 640) {
    this.width = width;
    this.height = height;
    this.particles = [];
    this.dustMotes = Array.from({ length: 45 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.5) * 14,
      size: 1 + Math.random() * 1.8,
      alpha: 0.25 + Math.random() * 0.45,
    }));

    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.flashAlpha = 0;
    this.flashColor = 'rgba(239, 68, 68, 0.35)';
  }

  triggerShake(intensity = 6, duration = 0.25) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  triggerFlash(color = 'rgba(110, 231, 247, 0.35)', alpha = 0.45) {
    this.flashColor = color;
    this.flashAlpha = Math.max(this.flashAlpha, alpha);
  }

  spawnShatter(x, y, color = '#a5f3fc', count = 16) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 50 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        size: 2 + Math.random() * 3,
        color,
      });
    }
  }

  update(dt) {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeIntensity = 0;
    }

    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.8);
    }

    for (const d of this.dustMotes) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.x < 0) d.x += this.width;
      if (d.x > this.width) d.x -= this.width;
      if (d.y < 0) d.y += this.height;
      if (d.y > this.height) d.y -= this.height;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  applyShake(ctx) {
    if (this.shakeTime <= 0 || this.shakeIntensity <= 0) return;
    const ox = (Math.random() - 0.5) * 2 * this.shakeIntensity;
    const oy = (Math.random() - 0.5) * 2 * this.shakeIntensity;
    ctx.translate(ox, oy);
  }

  renderDustInCone(ctx) {
    ctx.save();
    for (const d of this.dustMotes) {
      ctx.fillStyle = `rgba(186, 230, 253, ${d.alpha})`;
      ctx.fillRect(d.x, d.y, d.size, d.size);
    }
    ctx.restore();
  }

  renderParticles(ctx) {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
    }
    ctx.restore();
  }

  renderOverlay(ctx, darkFog = false, alarmActive = false, elapsedTime = 0) {
    ctx.save();

    // Dynamic darkness vignette
    const grad = ctx.createRadialGradient(
      this.width / 2,
      this.height / 2,
      darkFog ? 120 : 200,
      this.width / 2,
      this.height / 2,
      this.width * 0.65
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, darkFog ? 'rgba(3, 4, 8, 0.72)' : 'rgba(3, 4, 8, 0.42)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Chromatic / alarm flash
    if (this.flashAlpha > 0) {
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillRect(0, 0, this.width, this.height);
    } else if (alarmActive) {
      const pulse = 0.08 + 0.08 * Math.sin(elapsedTime * 8);
      ctx.fillStyle = `rgba(239, 68, 68, ${pulse})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();
  }
}
