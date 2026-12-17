import { castConePolygon, isPointInCone } from '../optics/Raycaster.js';

export class HandheldMirror {
  constructor({
    maxCharge = 100,
    drainRate = 28,
    rechargeRate = 12,
    overheatDuration = 3.0,
    fov = Math.PI / 5,
    range = 290,
  } = {}) {
    this.maxCharge = maxCharge;
    this.charge = maxCharge;
    this.drainRate = drainRate;
    this.rechargeRate = rechargeRate;
    this.overheatDuration = overheatDuration;

    this.fov = fov;
    this.range = range;
    this.active = false;
    this.overheated = false;
    this.overheatTimer = 0;

    this.x = 0;
    this.y = 0;
    this.angle = 0;
    this.conePolygon = [];
  }

  update(dt, player, wantActive, wallSegments) {
    this.x = player.x + player.dirX * (player.radius + 4);
    this.y = player.y + player.dirY * (player.radius + 4);
    this.angle = player.aimAngle;

    if (this.overheated) {
      this.active = false;
      this.conePolygon = [];
      this.overheatTimer -= dt;
      if (this.overheatTimer <= 0) {
        this.overheated = false;
        this.overheatTimer = 0;
        this.charge = Math.max(this.charge, this.maxCharge * 0.25);
      }
      return;
    }

    if (wantActive && this.charge > 0) {
      this.active = true;
      this.charge = Math.max(0, this.charge - this.drainRate * dt);
      if (this.charge <= 0) {
        this.active = false;
        this.overheated = true;
        this.overheatTimer = this.overheatDuration;
        this.conePolygon = [];
        return;
      }
      this.conePolygon = castConePolygon(
        this.x,
        this.y,
        this.angle,
        this.fov,
        wallSegments,
        this.range,
        36
      );
    } else {
      this.active = false;
      this.conePolygon = [];
      if (this.rechargeRate > 0) {
        this.charge = Math.min(this.maxCharge, this.charge + this.rechargeRate * dt);
      }
    }
  }

  containsPoint(px, py, wallSegments) {
    if (!this.active) return false;
    return isPointInCone(
      px,
      py,
      this.x,
      this.y,
      this.angle,
      this.fov,
      this.range,
      wallSegments
    );
  }

  renderCone(ctx) {
    if (!this.active || this.conePolygon.length < 3) return;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    const grad = ctx.createRadialGradient(this.x, this.y, 4, this.x, this.y, this.range);
    grad.addColorStop(0, 'rgba(186, 230, 253, 0.42)');
    grad.addColorStop(0.55, 'rgba(110, 231, 247, 0.18)');
    grad.addColorStop(1, 'rgba(110, 231, 247, 0)');

    ctx.beginPath();
    ctx.moveTo(this.conePolygon[0].x, this.conePolygon[0].y);
    for (let i = 1; i < this.conePolygon.length; i++) {
      ctx.lineTo(this.conePolygon[i].x, this.conePolygon[i].y);
    }
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.restore();
  }
}
