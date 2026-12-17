export const PickupType = Object.freeze({
  QUICKSILVER: 'quicksilver',
  HOURGLASS: 'hourglass',
});

export class Pickup {
  constructor({ x, y, type = PickupType.QUICKSILVER, radius = 12 }) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.radius = radius;
    this.collected = false;
    this.bobPhase = Math.random() * Math.PI * 2;
  }

  update(dt, player, handheldMirror, onTimerBonus) {
    if (this.collected) return;

    this.bobPhase += dt * 3.5;

    const dist = Math.hypot(player.x - this.x, player.y - this.y);
    if (dist <= this.radius + player.radius) {
      this.collected = true;
      if (this.type === PickupType.QUICKSILVER && handheldMirror) {
        handheldMirror.charge = Math.min(
          handheldMirror.maxCharge,
          handheldMirror.charge + 25
        );
      } else if (this.type === PickupType.HOURGLASS && onTimerBonus) {
        onTimerBonus(10);
      }
    }
  }

  render(ctx) {
    if (this.collected) return;

    const bobY = Math.sin(this.bobPhase) * 3;
    ctx.save();
    ctx.translate(this.x, this.y + bobY);

    if (this.type === PickupType.QUICKSILVER) {
      // Silver-cyan diamond shard
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(8, 0);
      ctx.lineTo(0, 11);
      ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fillStyle = '#a5f3fc';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#0891b2';
      ctx.stroke();
    } else {
      // Amber Chrono Hourglass
      ctx.beginPath();
      ctx.moveTo(-7, -9);
      ctx.lineTo(7, -9);
      ctx.lineTo(0, 0);
      ctx.lineTo(7, 9);
      ctx.lineTo(-7, 9);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#b45309';
      ctx.stroke();
    }

    ctx.restore();
  }
}
