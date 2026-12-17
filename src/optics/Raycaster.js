const EPSILON = 1e-6;

/**
 * Intersects a 2D ray (origin + t * dir) with a line segment (a -> b).
 * Returns { x, y, dist, segment, hit } or null if no hit within maxDist.
 */
export function intersectRaySegment(ox, oy, dx, dy, seg, maxDist = 1200) {
  const sx = seg.x2 - seg.x1;
  const sy = seg.y2 - seg.y1;
  if (Math.abs(sx) < EPSILON && Math.abs(sy) < EPSILON) {
    return null;
  }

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

/**
 * Traces a central reflection ray across up to `maxBounces` mirror surfaces.
 * Returns an array of bounce cones: { ox, oy, angle, range, bounceIndex, hitX, hitY }.
 */
export function traceBounceBeams(
  ox,
  oy,
  angle,
  wallSegments,
  mirrors,
  sourceMirror = null,
  maxDist = 460,
  maxBounces = 3
) {
  const bounces = [];
  const safeMaxBounces = Math.min(3, Math.max(0, maxBounces));
  let curX = ox;
  let curY = oy;
  let curAngle = angle;
  let ignoreMirror = sourceMirror;

  for (let b = 0; b < safeMaxBounces; b++) {
    const dx = Math.cos(curAngle);
    const dy = Math.sin(curAngle);

    const mirrorSegs = [];
    for (const m of mirrors) {
      if (m === ignoreMirror || !m.getFaceSegment) continue;
      mirrorSegs.push(m.getFaceSegment());
    }

    const allSegs = wallSegments.concat(mirrorSegs);
    const hit = castRay(curX + dx * 2, curY + dy * 2, dx, dy, allSegs, maxDist);

    if (!hit.hit || !hit.segment || hit.segment.type !== 'mirror') {
      break;
    }

    const seg = hit.segment;
    const dot = dx * seg.nx + dy * seg.ny;
    // Reflect only if hitting the front reflective face
    if (dot >= 0) {
      break;
    }

    const rx = dx - 2 * dot * seg.nx;
    const ry = dy - 2 * dot * seg.ny;
    const reflectAngle = Math.atan2(ry, rx);

    bounces.push({
      ox: hit.x,
      oy: hit.y,
      angle: reflectAngle,
      range: maxDist * Math.pow(0.82, b + 1),
      bounceIndex: b + 1,
    });

    curX = hit.x;
    curY = hit.y;
    curAngle = reflectAngle;
    ignoreMirror = seg.mirror;
  }

  return bounces;
}
