export function resolveCircleAABB(circle, rect) {
  const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.h));
  const dx = circle.x - closestX;
  const dy = circle.y - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= circle.radius * circle.radius) {
    return false;
  }

  const dist = Math.sqrt(distSq);
  if (dist > 0.0001) {
    const overlap = circle.radius - dist;
    circle.x += (dx / dist) * overlap;
    circle.y += (dy / dist) * overlap;
  } else {
    const leftPen = circle.x - rect.x;
    const rightPen = rect.x + rect.w - circle.x;
    const topPen = circle.y - rect.y;
    const bottomPen = rect.y + rect.h - circle.y;
    const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);

    if (minPen === leftPen) circle.x = rect.x - circle.radius;
    else if (minPen === rightPen) circle.x = rect.x + rect.w + circle.radius;
    else if (minPen === topPen) circle.y = rect.y - circle.radius;
    else circle.y = rect.y + rect.h + circle.radius;
  }

  return true;
}

export function resolveCircleTileMap(circle, tileMap) {
  const minCol = Math.max(0, Math.floor((circle.x - circle.radius) / tileMap.tileSize) - 1);
  const maxCol = Math.min(
    tileMap.cols - 1,
    Math.floor((circle.x + circle.radius) / tileMap.tileSize) + 1
  );
  const minRow = Math.max(0, Math.floor((circle.y - circle.radius) / tileMap.tileSize) - 1);
  const maxRow = Math.min(
    tileMap.rows - 1,
    Math.floor((circle.y + circle.radius) / tileMap.tileSize) + 1
  );

  // Two passes prevent corner-snagging when sliding along adjacent tiles
  for (let pass = 0; pass < 2; pass++) {
    for (let row = minRow; row <= maxRow; row++) {
      for (let col = minCol; col <= maxCol; col++) {
        if (!tileMap.isSolidAt(col, row)) continue;
        const rect = {
          x: col * tileMap.tileSize,
          y: row * tileMap.tileSize,
          w: tileMap.tileSize,
          h: tileMap.tileSize,
        };
        resolveCircleAABB(circle, rect);
      }
    }
  }
}
