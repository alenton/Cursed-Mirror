import { castConePolygon, isPointInCone, traceBounceBeams } from '../optics/Raycaster.js';

export class Mirror {
  constructor({
    x,
    y,
    angle = 0,
    fov = Math.PI / 3,
    range = 420,
    rotatable = false,
    width = 34,
  }) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.fov = fov;
    this.range = range;
    this.rotatable = rotatable;
    this.width = width;
    this.conePolygon = [];
    this.bounceCones = [];
    this.shimmerPhase = Math.random() * Math.PI * 2;
  }

  rotate45() {
    if (!this.rotatable) return false;
    this.angle += Math.PI / 4;
    return true;
  }

  getFaceSegment() {
    const nx = Math.cos(this.angle);
    const ny = Math.sin(this.angle);
    const tx = -ny;
    const ty = nx;
    const half = this.width * 0.5;
    return {
      x1: this.x - tx * half,
      y1: this.y - ty * half,
      x2: this.x + tx * half,
      y2: this.y + ty * half,
      nx,
      ny,
      mirror: this,
      type: 'mirror',
    };
  }

  update(dt, wallSegments, allMirrors = []) {
    this.shimmerPhase += dt * 2.4;
    this.conePolygon = castConePolygon(
      this.x,
      this.y,
      this.angle,
      this.fov,
      wallSegments,
      this.range,
      44
    );

    this.bounceCones = [];
    if (allMirrors.length > 1) {
      const bounces = traceBounceBeams(
        this.x,
        this.y,
        this.angle,
        wallSegments,
        allMirrors,
        this,
        this.range,
        3
      );
      for (const b of bounces) {
        const poly = castConePolygon(
          b.ox,
          b.oy,
          b.angle,
          this.fov * 0.75,
          wallSegments,
          b.range,
          32
        );
        this.bounceCones.push({ ...b, polygon: poly });
      }
    }
  }

  containsPoint(px, py, wallSegments) {
    if (
      isPointInCone(
        px,
        py,
        this.x,
        this.y,
        this.angle,
        this.fov,
        this.range,
        wallSegments
      )
    ) {
      return true;
    }

    for (const b of this.bounceCones) {
      if (
        isPointInCone(
          px,
          py,
          b.ox,
          b.oy,
          b.angle,
          this.fov * 0.75,
          b.range,
          wallSegments
        )
      ) {
        return true;
      }
    }
    return false;
  }

  renderCone(ctx) {
    if (this.conePolygon.length < 3) return;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    const shimmer = 0.04 * Math.sin(this.shimmerPhase);
    const grad = ctx.createRadialGradient(this.x, this.y, 8, this.x, this.y, this.range);
    grad.addColorStop(0, `rgba(165, 243, 252, ${0.34 + shimmer})`);
    grad.addColorStop(0.5, `rgba(110, 231, 247, ${0.16 + shimmer * 0.5})`);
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

    for (const b of this.bounceCones) {
      if (b.polygon.length < 3) continue;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const fade = Math.max(0.12, 0.28 - b.bounceIndex * 0.06);
      const bGrad = ctx.createRadialGradient(b.ox, b.oy, 4, b.ox, b.oy, b.range);
      bGrad.addColorStop(0, `rgba(165, 243, 252, ${fade})`);
      bGrad.addColorStop(1, 'rgba(110, 231, 247, 0)');

      ctx.beginPath();
      ctx.moveTo(b.polygon[0].x, b.polygon[0].y);
      for (let i = 1; i < b.polygon.length; i++) {
        ctx.lineTo(b.polygon[i].x, b.polygon[i].y);
      }
      ctx.closePath();
      ctx.fillStyle = bGrad;
      ctx.fill();
      ctx.restore();
    }
  }

  renderBody(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Ornate backing frame
    ctx.fillStyle = this.rotatable ? '#3b2f4a' : '#252b3b';
    ctx.strokeStyle = this.rotatable ? '#d946ef' : '#9fb3c8';
    ctx.lineWidth = 2;
    ctx.fillRect(-5, -this.width / 2, 10, this.width);
    ctx.strokeRect(-5, -this.width / 2, 10, this.width);

    // Reflective silver-cyan glass face
    ctx.fillStyle = '#a5f3fc';
    ctx.fillRect(2, -this.width / 2 + 3, 3, this.width - 6);

    ctx.restore();

    for (const b of this.bounceCones) {
      if (b.polygon.length < 3) continue;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const fade = Math.max(0.12, 0.28 - b.bounceIndex * 0.06);
      const bGrad = ctx.createRadialGradient(b.ox, b.oy, 4, b.ox, b.oy, b.range);
      bGrad.addColorStop(0, `rgba(165, 243, 252, ${fade})`);
      bGrad.addColorStop(1, 'rgba(110, 231, 247, 0)');

      ctx.beginPath();
      ctx.moveTo(b.polygon[0].x, b.polygon[0].y);
      for (let i = 1; i < b.polygon.length; i++) {
        ctx.lineTo(b.polygon[i].x, b.polygon[i].y);
      }
      ctx.closePath();
      ctx.fillStyle = bGrad;
      ctx.fill();
      ctx.restore();
    }
  }
}
