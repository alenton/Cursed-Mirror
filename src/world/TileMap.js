export const TileType = Object.freeze({
  FLOOR: 0,
  WALL: 1,
  GLASS: 2,
  EXIT: 3,
});

export class TileMap {
  constructor(grid, tileSize = 40) {
    this.grid = grid;
    this.tileSize = tileSize;
    this.rows = grid.length;
    this.cols = grid[0]?.length ?? 0;
    this.exitUnlocked = false;
  }

  getTile(col, row) {
    if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
      return TileType.WALL;
    }
    return this.grid[row][col];
  }

  isSolidAt(col, row) {
    const tile = this.getTile(col, row);
    if (tile === TileType.WALL || tile === TileType.GLASS) {
      return true;
    }
    if (tile === TileType.EXIT && !this.exitUnlocked) {
      return true;
    }
    return false;
  }

  blocksLightAt(col, row) {
    return this.getTile(col, row) === TileType.WALL;
  }

  render(ctx) {
    const s = this.tileSize;

    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const tile = this.grid[row][col];
        const x = col * s;
        const y = row * s;

        // Base gothic floor
        ctx.fillStyle = (row + col) % 2 === 0 ? '#0c0f16' : '#0a0d13';
        ctx.fillRect(x, y, s, s);

        if (tile === TileType.WALL) {
          ctx.fillStyle = '#1b202c';
          ctx.fillRect(x, y, s, s);
          ctx.strokeStyle = '#2d3548';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);

          // Inner stone bevel
          ctx.fillStyle = '#232a3a';
          ctx.fillRect(x + 4, y + 4, s - 8, s - 8);
        } else if (tile === TileType.GLASS) {
          ctx.fillStyle = 'rgba(110, 231, 247, 0.12)';
          ctx.fillRect(x + 2, y + 2, s - 4, s - 4);
          ctx.strokeStyle = 'rgba(110, 231, 247, 0.55)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 2, y + 2, s - 4, s - 4);

          // Diagonal glass sheen
          ctx.beginPath();
          ctx.moveTo(x + 8, y + s - 8);
          ctx.lineTo(x + s - 8, y + 8);
          ctx.strokeStyle = 'rgba(224, 247, 250, 0.35)';
          ctx.stroke();
        } else if (tile === TileType.EXIT) {
          ctx.fillStyle = this.exitUnlocked
            ? 'rgba(52, 211, 153, 0.22)'
            : 'rgba(239, 68, 68, 0.18)';
          ctx.fillRect(x + 2, y + 2, s - 4, s - 4);
          ctx.strokeStyle = this.exitUnlocked ? '#34d399' : '#ef4444';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 3, y + 3, s - 6, s - 6);
        }
      }
    }
  }
}
