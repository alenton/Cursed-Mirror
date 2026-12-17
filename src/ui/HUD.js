export class HUD {
  render(ctx, {
    width,
    height,
    levelNumber = 1,
    totalLevels = 7,
    levelName = 'The Awakening',
    score = 0,
    timeRemaining = 90,
    charge = 100,
    maxCharge = 100,
    overheated = false,
    entitiesDetected = 0,
    entitiesTotal = 0,
    switchesActive = 0,
    switchesTotal = 0,
    elapsedTime = 0,
  }) {
    ctx.save();

    // Top HUD bar
    ctx.fillStyle = 'rgba(7, 8, 12, 0.78)';
    ctx.fillRect(0, 0, width, 38);
    ctx.strokeStyle = 'rgba(110, 231, 247, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 38.5);
    ctx.lineTo(width, 38.5);
    ctx.stroke();

    ctx.textBaseline = 'middle';
    ctx.font = '600 13px "Segoe UI", sans-serif';

    // Level indicator
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6ee7f7';
    ctx.fillText(`LVL ${levelNumber}/${totalLevels}`, 16, 19);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`— ${levelName}`, 84, 19);

    // Countdown Timer (pulsing crimson under 15s)
    ctx.textAlign = 'center';
    const isLowTime = timeRemaining <= 15;
    if (isLowTime) {
      const pulse = 0.65 + 0.35 * Math.sin(elapsedTime * 10);
      ctx.fillStyle = `rgba(239, 68, 68, ${pulse})`;
      ctx.font = '700 16px "Segoe UI", sans-serif';
    } else {
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 15px "Segoe UI", sans-serif';
    }
    ctx.fillText(`${Math.max(0, Math.ceil(timeRemaining))}s`, width / 2, 19);

    // Score
    ctx.textAlign = 'right';
    ctx.font = '600 13px "Segoe UI", sans-serif';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`SCORE ${score}`, width - 16, 19);

    // Bottom HUD bar
    ctx.fillStyle = 'rgba(7, 8, 12, 0.78)';
    ctx.fillRect(0, height - 36, width, 36);
    ctx.strokeStyle = 'rgba(110, 231, 247, 0.2)';
    ctx.beginPath();
    ctx.moveTo(0, height - 36.5);
    ctx.lineTo(width, height - 36.5);
    ctx.stroke();

    // Mirror Charge Meter
    const barX = 16;
    const barY = height - 24;
    const barW = 160;
    const barH = 12;
    const ratio = maxCharge > 0 ? Math.max(0, Math.min(1, charge / maxCharge)) : 0;

    ctx.textAlign = 'left';
    ctx.fillStyle = overheated ? '#ef4444' : '#9fb3c8';
    ctx.font = '600 11px "Segoe UI", sans-serif';
    ctx.fillText(overheated ? 'MIRROR CRACKED' : 'MIRROR CHARGE', barX, height - 29);

    ctx.fillStyle = '#141923';
    ctx.fillRect(barX, barY + 4, barW, barH - 2);
    ctx.fillStyle = overheated ? '#ef4444' : ratio < 0.25 ? '#f59e0b' : '#6ee7f7';
    ctx.fillRect(barX, barY + 4, barW * ratio, barH - 2);
    ctx.strokeStyle = '#2d3548';
    ctx.strokeRect(barX, barY + 4, barW, barH - 2);

    // Entities & Switches counters
    ctx.textAlign = 'right';
    ctx.font = '600 12px "Segoe UI", sans-serif';
    ctx.fillStyle = '#e879f9';
    ctx.fillText(`PHANTOMS ${entitiesDetected}/${entitiesTotal}`, width - 150, height - 18);

    ctx.fillStyle = switchesActive === switchesTotal ? '#34d399' : '#94a3b8';
    ctx.fillText(`SWITCHES ${switchesActive}/${switchesTotal}`, width - 16, height - 18);

    ctx.restore();
  }
}
