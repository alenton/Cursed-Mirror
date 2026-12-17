const EPSILON = 1e-6;

/**
 * Intersects a 2D ray (origin + t * dir) with a line segment (a -> b).
 * Returns { x, y, dist, segment, hit } or null if no hit within maxDist.
 */
export function intersectRaySegment(ox, oy, dx, dy, seg, maxDist = 1200) {
  const sx = seg.x2 - seg.x1;
  const sy = seg.y2 - seg.y1;

  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < EPSILON) {
    return null;
  }

  const qpx = seg.x1 - ox;
  const qpy = seg.y1 - oy;

  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dy - qpy * dx) / denom;

  if (t >= 0 && t <= maxDist && u >= -EPSILON && u <= 1 + EPSILON) {
    return {
      x: ox + t * dx,
      y: oy + t * dy,
      dist: t,
      segment: seg,
      hit: true,
    };
  }

  return null;
}

/**
 * Casts a single ray against an array of segments and returns the closest hit.
 */
export function castRay(ox, oy, dx, dy, segments, maxDist = 1200) {
  let closest = {
    x: ox + dx * maxDist,
    y: oy + dy * maxDist,
    dist: maxDist,
    segment: null,
    hit: false,
  };

  for (const seg of segments) {
    const hit = intersectRaySegment(ox, oy, dx, dy, seg, closest.dist);
    if (hit && hit.dist < closest.dist) {
      closest = hit;
    }
  }

  return closest;
}

/**
 * Extracts light-blocking wall segments from a TileMap.
 */
export function extractWallSegments(tileMap) {
  const segments = [];
  const s = tileMap.tileSize;

  for (let row = 0; row < tileMap.rows; row++) {
    for (let col = 0; col < tileMap.cols; col++) {
      if (!tileMap.blocksLightAt(col, row)) continue;

      const x = col * s;
      const y = row * s;

      // Only add exposed edges to keep segment count low
      if (!tileMap.blocksLightAt(col, row - 1)) {
        segments.push({ x1: x, y1: y, x2: x + s, y2: y, type: 'wall' });
      }
      if (!tileMap.blocksLightAt(col, row + 1)) {
        segments.push({ x1: x, y1: y + s, x2: x + s, y2: y + s, type: 'wall' });
      }
      if (!tileMap.blocksLightAt(col - 1, row)) {
        segments.push({ x1: x, y1: y, x2: x, y2: y + s, type: 'wall' });
      }
      if (!tileMap.blocksLightAt(col + 1, row)) {
        segments.push({ x1: x + s, y1: y, x2: x + s, y2: y + s, type: 'wall' });
      }
    }
  }

  return segments;
}

/**
 * Casts a fan of rays to build a wall-clipped reflection cone polygon.
 */
export function castConePolygon(
  ox,
  oy,
  centerAngle,
  fovRadians,
  segments,
  maxDist = 420,
  rayCount = 48
) {
  const points = [{ x: ox, y: oy }];
  const startAngle = centerAngle - fovRadians * 0.5;
  const step = fovRadians / rayCount;

  for (let i = 0; i <= rayCount; i++) {
    const angle = startAngle + i * step;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const hit = castRay(ox, oy, dx, dy, segments, maxDist);
    points.push({ x: hit.x, y: hit.y });
  }

  return points;
}

/**
 * Checks whether a point (px, py) lies inside a wall-clipped reflection cone.
 */
export function isPointInCone(px, py, ox, oy, centerAngle, fovRadians, maxDist, segments) {
  const dx = px - ox;
  const dy = py - oy;
  const dist = Math.hypot(dx, dy);

  if (dist > maxDist || dist < EPSILON) {
    return dist < EPSILON;
  }

  const angleToPoint = Math.atan2(dy, dx);
  let diff = angleToPoint - centerAngle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;

  if (Math.abs(diff) > fovRadians * 0.5) {
    return false;
  }

  const hit = castRay(ox, oy, dx / dist, dy / dist, segments, dist);
  return hit.dist >= dist - 2;
}
