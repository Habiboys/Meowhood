import { clamp, growth } from "./game.ts";

// Heights come from the same dimensions used to draw the roof and its ridge.
export function topAt(b, x, z) {
  if (!b.ridge) return b.h;
  return (
    b.h +
    b.slope *
      Math.max(
        0,
        b.ridge === "x"
          ? b.w / 2 - Math.abs(x - b.x)
          : b.d / 2 - Math.abs(z - b.z),
      )
  );
}
const touches = (b, x, z, r) =>
  Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r;

// Index each lot with a margin for the cat and nearby ledges.
export function terrain(solids) {
  const cells = new Map();
  const tile = (n) => Math.floor(n / 5);
  const key = (i, j) => i * 100 + j;
  for (const b of solids) {
    const dx = b.w / 2 + 2,
      dz = b.d / 2 + 2;
    for (let i = tile(b.x - dx); i <= tile(b.x + dx); i++)
      for (let j = tile(b.z - dz); j <= tile(b.z + dz); j++) {
        const k = key(i, j);
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(b);
      }
  }
  const around = (x, z) => cells.get(key(tile(x), tile(z))) ?? [];
  function floor(x, z, limit, radius) {
    let highest = 0;
    for (const b of around(x, z)) {
      if (!touches(b, x, z, radius)) continue;
      const top = topAt(b, x, z);
      if (top <= limit) highest = Math.max(highest, top);
    }
    return highest;
  }
  function ceiling(x, z, y, radius) {
    let lowest = Infinity;
    for (const b of around(x, z))
      if (b.base > y && touches(b, x, z, radius))
        lowest = Math.min(lowest, b.base);
    return lowest;
  }
  function blocked(x, z, y, radius) {
    for (const b of around(x, z)) {
      if (!touches(b, x, z, radius) || b.base > y + radius * 6.1) continue;
      if (topAt(b, x, z) > y + 0.095) return true;
    }
    return false;
  }
  function ledge(g, dx = 0, dz = 0) {
    const r = growth(g).scale * 0.22;
    let best = null,
      score = Infinity;
    for (const b of around(g.x, g.z)) {
      if (!b.label) continue;
      const x = clamp(g.x, b.x - b.w / 2 + 0.23, b.x + b.w / 2 - 0.23);
      const z = clamp(g.z, b.z - b.d / 2 + 0.23, b.z + b.d / 2 - 0.23);
      const y = topAt(b, x, z);
      const dist = Math.hypot(x - g.x, z - g.z);
      if (dist > 1.12 || y - g.y < 0.32 || y - g.y > 1.91 || dist < 0.05)
        continue;
      const alignment =
        dx || dz
          ? ((x - g.x) * dx + (z - g.z) * dz) / (Math.hypot(dx, dz) * dist)
          : 0;
      const cost = dist - 0.65 * alignment;
      if (alignment < -0.18 || cost >= score || blocked(x, z, y, r)) continue;
      // A roof over a room is a ceiling, not a way to climb through the wall.
      if (ceiling(g.x, g.z, g.y + 0.03, 0) < y + 0.42) continue;
      if (blocked((x + g.x) / 2, (z + g.z) / 2, y, r)) continue;
      best = { x, y, z, label: b.label };
      score = cost;
    }
    return best;
  }
  // Reuse the candidate walls until the player moves to another grid cell.
  let lastKey, walls;
  function cameraWalls(x, z) {
    const i = tile(x),
      j = tile(z),
      k = key(i, j);
    if (k !== lastKey) {
      lastKey = k;
      walls = solids.filter((b) => touches(b, i * 5 + 2.5, j * 5 + 2.5, 10.5));
    }
    return walls;
  }
  return { floor, blocked, ceiling, ledge, cameraWalls };
}
