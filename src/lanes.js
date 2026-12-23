import { edge, alleys, alleyPoint } from "./game.ts";

const soot = "#403e40",
  iron = "#586160",
  rust = "#97513a",
  bone = "#cec0a3",
  wood = "#764e38";
const plaster = ["#b2957e", "#819c96", "#c1976c", "#85887d", "#ab7563"];
const sheet = ["#764136", "#8d5142", "#a55e47", "#844435"];
// Open doorways and hollow rooms. The facade faces the centre of the lane.
function home(kit, solids, centre, z, side, shade) {
  const { cube, beam, pool, face } = kit;
  const x = centre + 3.42 * side;
  const at = (d) => centre + side * d;
  function block(color, d, t, y, w, l, h) {
    cube(color, at(d), y + h / 2, z + t, w, h, l);
    solids.push({ x: at(d), z: z + t, w, d: l, h: y + h, base: y });
  }
  const front = 1.65;
  block(shade, 5.1, 0, 0, 0.18, 5.4, 3.77);
  for (const sign of [-1, 1]) {
    block(shade, 3.42, sign * 2.64, 0, 3.48, 0.15, 3.77);
    block(shade, front, sign * 1.74, 0, 0.17, 1.92, 3.77);
    cube(wood, at(front - 0.07), 1.07, z + sign * 0.78, 0.14, 2.14, 0.12);
    // Tall damp patches and broken plaster revealing old brick.
    cube("#6b6456", at(1.55), 0.18, z + sign * 1.74, 0.055, 0.36, 1.92);
    for (let i = 0; i < 8; i++) {
      const t = 1 + kit.random() * 1.62;
      const rise = kit.random() ** 2 * 0.76;
      cube(
        "#6f6754",
        at(1.54),
        0.31 + rise / 2,
        z + t * sign,
        0.05,
        rise + 0.1,
        0.11 + kit.random() * 0.19,
      );
    }
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 4 - (j % 2); i++) {
        if (kit.random() < 0.23) continue;
        cube(
          sheet[(j + i) % 4],
          at(1.5),
          0.58 + j * 0.13,
          z + sign * (1.36 + i * 0.31 + (j % 2) * 0.142),
          0.052,
          0.118,
          0.293,
        );
      }
    cube(soot, at(1.53), 1.69, z + sign * 1.69, 0.1, 0.92, 1.29);
    for (let j = 0; j < 6; j++)
      cube(
        iron,
        at(1.46),
        1.7,
        z + sign * (1.15 + j * 0.21),
        0.044,
        0.96,
        0.04,
      );
    cube(wood, at(1.41), 1.19, z + sign * 1.68, 0.3, 0.085, 1.41);
    cube(wood, at(3.41), 3.53, z + sign * 2.53, 3.51, 0.16, 0.12);
    for (let j = 0; j < 3; j++)
      cube(
        "#826553",
        at(3.42),
        2.8 + j * 0.17,
        z + sign * 2.55,
        1.54,
        0.062,
        0.04,
      );
  }
  block(shade, front, 0, 2.12, 0.17, 1.56, 1.65);
  cube(wood, at(1.56), 2.11, z, 0.21, 0.18, 1.76);
  // A curling notice board, indigo repair patch and jagged cracks in the plaster.
  const offset = side > 0 ? -1 : 1;
  for (let i = 0; i < 3; i++) {
    const t = z + offset * (2.13 + i * 0.16);
    cube(
      i === 1 ? bone : "#ccb391",
      at(1.436),
      1.06 + i * 0.071,
      t,
      0.012,
      0.37,
      0.31,
      0.06 * i,
    );
    for (let j = 0; j < 4; j++)
      cube(
        j === 0 ? rust : soot,
        at(1.427),
        1.18 + i * 0.071 - j * 0.059,
        t,
        0.012,
        0.022,
        0.238,
      );
  }
  for (const sign of [-1, 1]) {
    const zz = z + 2.37 * sign;
    for (let i = 0; i < 4; i++) {
      const x = at(1.559);
      kit.slat(
        "#564439",
        [x, 2.22 + i * 0.25, zz + (i % 2) * 0.115],
        [x, 2.47 + i * 0.25, zz + ((i + 1) % 2) * 0.115],
        0.016,
      );
    }
    cube("#6f6656", at(2.51), 0.147, z + sign * 2.55, 1.44, 0.294, 0.041);
    for (let i = 0; i < 6; i++)
      cube(
        i % 2 ? "#6b7a78" : "#626965",
        at(3.28 + i * 0.258),
        1.23,
        z + sign * 2.545,
        0.258,
        1.84,
        0.04,
      );
    cube(wood, at(3.91), 2.11, z + sign * 2.527, 1.68, 0.11, 0.13);
    cube(wood, at(3.91), 0.42, z + sign * 2.527, 1.68, 0.11, 0.13);
  }
  // Bamboo sleeping mat, low table, cups, wall shelving, bulb and mattress.
  cube("#bc945e", x, 0.009, z, 2.87, 0.04, 2.28);
  for (let j = 0; j < 12; j++)
    cube(
      j % 4 ? wood : rust,
      x,
      0.031,
      z - 1.045 + j * 0.19,
      2.85,
      0.005,
      0.022,
    );
  block("#806553", 3.86, 1.83, 0, 2.04, 1.2, 0.23);
  solids.at(-1).h = 0.344;
  cube("#9aada1", at(3.86), 0.286, z + 1.81, 2.05, 0.116, 1.22);
  cube(bone, at(4.5), 0.398, z + 1.81, 0.51, 0.144, 0.95);
  block(wood, 3.96, -1.93, 0, 1.83, 0.89, 0.72);
  for (let i = 0; i < 3; i++)
    kit.disk(
      i === 1 ? rust : bone,
      at(3.48 + i * 0.251),
      0.806,
      z - 1.94,
      0.09,
      0.18,
      0.09,
    );
  for (const y of [1.46, 2.13]) {
    cube(wood, at(4.77), y, z, 0.55, 0.08, 2.31);
    for (let i = 0; i < 7; i++)
      cube(
        plaster[i % 5],
        at(4.74),
        y + 0.21,
        z - 0.94 + i * 0.263,
        0.28,
        0.34,
        0.22,
      );
  }
  beam(soot, [x, 3.73, z], [x, 2.66, z], 0.024);
  kit.bush("#ffe29f", x, 2.57, z, 0.155, 0.19, 0.155);
  pool(x, 0.038, z, 2.1, 2, 0.24, true);
  // Wooden crate, landing balcony, then sloped tiled roof.
  block("#92623f", 1.08, -2.02, 0, 1.01, 1.03, 0.96);
  solids.at(-1).label = "Peti";
  for (let j = 0; j < 5; j++)
    cube("#bf8857", at(0.566), 0.105 + 0.19 * j, z - 2.02, 0.038, 0.162, 1.018);
  for (const d of [0.68, 1.45])
    cube(soot, at(d), 0.98, z - 2.02, 0.081, 0.025, 1.026);
  block(wood, 1.12, 0.34, 2.31, 1.14, 3.81, 0.14);
  solids.at(-1).label = "Balkon";
  for (let j = 0; j < 14; j++)
    cube(
      j % 3 ? wood : "#9c7252",
      at(1.12),
      2.45,
      z - 1.411 + j * 0.267,
      1.15,
      0.031,
      0.256,
    );
  for (let j = 0; j < 7; j++)
    cube(iron, at(0.58), 2.77, z + 0.57 + j * 0.255, 0.052, 0.69, 0.053);
  cube(iron, at(0.58), 3.12, z + 1.33, 0.08, 0.074, 1.6);
  cube(soot, at(1.54), 3.028, z + 0.12, 0.092, 1.13, 1.48);
  for (let j = 0; j < 6; j++)
    cube("#49615b", at(1.445), 3.02, z - 0.476 + j * 0.232, 0.09, 1.02, 0.197);
  // Rust-stained downpipe.
  kit.disk(iron, at(1.43), 1.8, z + 2.48, 0.069, 3.6, 0.069);
  for (const y of [0.43, 1.71, 3.33])
    kit.disk(rust, at(1.43), y, z + 2.48, 0.084, 0.09, 0.084);
  const slope = 0.34;
  solids.push({
    x,
    z,
    w: 3.96,
    d: 5.74,
    base: 3.53,
    h: 3.765,
    ridge: "x",
    slope,
    label: "Genteng",
  });
  cube("#694735", x, 3.63, z, 3.72, 0.17, 5.51);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 7; j++)
      cube(
        sheet[(j + 2) % 4],
        x + s * (j + 0.5) * 0.283,
        4.358 - (j + 0.5) * 0.283 * slope,
        z,
        0.319,
        0.15,
        5.74,
        0,
        0,
        -s * Math.atan(slope),
      );
    for (let j = 0; j < 15; j++)
      kit.slat(
        rust,
        [x, 4.44, z - 2.81 + j * 0.4],
        [x + s * 1.99, 3.765, z - 2.81 + j * 0.4],
        0.073,
      );
    face(
      shade,
      [x - 1.77 * s, 3.71, z + s * 2.69],
      [x + 1.77 * s, 3.71, z + s * 2.69],
      [x, 4.32, z + s * 2.69],
    );
  }
  cube(wood, x, 4.443, z, 0.17, 0.123, 5.82);
}
// Keep the doors, roof pitches, gutters and props in one local frame.
function alleyPainter(kit, a) {
  const shape =
    (draw) =>
    (color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) => {
      const p = alleyPoint(a, x, z);
      draw(
        color,
        p.x,
        y,
        p.z,
        w,
        h,
        d,
        rx,
        ry - (a.east ? Math.PI / 2 : 0),
        rz,
      );
    };
  const point = ([x, y, z]) => {
    const p = alleyPoint(a, x, z);
    return [p.x, y, p.z];
  };
  const line = (draw) => (c, p, q, r) => draw(c, point(p), point(q), r);
  return {
    cube: shape(kit.cube),
    bush: shape(kit.bush),
    disk: shape(kit.disk),
    slat: line(kit.slat),
    beam: line(kit.beam),
    face: (c, p, q, r) => kit.face(c, point(p), point(q), point(r)),
    pool: (x, y, z, w, d, alpha, lit) => {
      const p = alleyPoint(a, x, z);
      kit.pool(p.x, y, p.z, a.east ? d : w, a.east ? w : d, alpha, lit);
    },
    random: kit.random,
  };
}

// Street-facing gables frame the alley entrance beside the shop.
function streetFront(kit) {
  const { cube, slat } = kit;
  cube(wood, 0, 3.12, -2.82, 3.96, 0.13, 0.15);
  cube("#225955", 0, 2.84, -2.83, 2.92, 0.57, 0.12);
  for (const side of [-1, 1]) {
    const x = 3.42 * side;
    slat(wood, [side * 1.8, 2.5, -2.8], [side * 1.18, 3.12, -2.8], 0.105);
    cube("#635850", x, 0.28, -2.723, 3.47, 0.56, 0.07);
    cube("#a69b86", x, 0.58, -2.755, 3.51, 0.07, 0.11);
    cube(iron, side * 4.92, 1.79, -2.807, 0.087, 3.58, 0.086);
    for (const height of [0.69, 2.81])
      cube(rust, side * 4.92, height, -2.81, 0.138, 0.085, 0.14);
    for (let j = 0; j < 5; j++)
      cube(wood, x + (j - 2) * 0.17, 3.68, -2.728, 0.105, 0.23, 0.064);
    for (const sign of [-1, 1])
      slat(wood, [x, 4.36, -2.87], [x + sign * 1.98, 3.69, -2.87], 0.128);
    const mid = x + 0.27 * side;
    cube(wood, mid, 1.86, -2.75, 1.76, 1.48, 0.1);
    cube("#2f4343", mid, 1.86, -2.82, 1.55, 1.26, 0.07);
    for (let j = -3; j < 4; j++)
      cube(
        side > 0 ? iron : "#98704b",
        mid + j * 0.21,
        1.86,
        -2.881,
        0.05,
        1.29,
        0.046,
      );
    cube(wood, mid, 1.86, -2.9, 1.61, 0.06, 0.045);
    cube("#a99779", mid, 1.09, -2.877, 2.04, 0.12, 0.39);
    for (let j = -4; j <= 4; j++)
      cube(
        side > 0 ? sheet[(j + 4) % 4] : j % 2 ? "#55756c" : "#709286",
        mid + j * 0.253,
        2.75,
        -3.02,
        0.26,
        0.08,
        0.78,
        -0.28,
      );
    const meter = side * 2.07;
    cube("#564e49", meter, 1.94, -2.777, 0.055, 1.73, 0.06);
    cube("#827764", meter, 1.65, -2.826, 0.39, 0.53, 0.18);
    cube("#d2c8ae", meter, 1.72, -2.929, 0.26, 0.24, 0.03);
    cube(soot, meter, 1.74, -2.954, 0.17, 0.068, 0.012);
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 5 - row; i++)
        cube(
          sheet[(i + row) % 4],
          side * (1.832 + i * 0.252 + row * 0.099),
          0.693 + row * 0.118,
          -2.733,
          0.235,
          0.105,
          0.038,
        );
  }
}

function furnishAlley(kit, solids) {
  const { cube, random, bush, pool } = kit;
  for (const side of [-1, 1])
    home(kit, solids, 0, 0, side, plaster[Math.floor(random() * 5)]);
  for (let j = 0; j < 4; j++)
    cube(
      j % 2 ? wood : "#97664c",
      0,
      3.836,
      1.38 + j * 0.23,
      3.8,
      0.149,
      0.222,
    );
  solids.push({
    x: 0,
    z: 1.72,
    w: 3.8,
    d: 0.92,
    h: 3.91,
    base: 3.76,
    label: "Titian",
  });
  // Sagging wiring and patched laundry between homes.
  for (let j = 0; j < 3; j++)
    for (let k = 0; k < 6; k++) {
      const cord = (t) => [
        -1.7 + t * 3.4,
        3.58 - j * 0.139 - 2.26 * t * (1 - t),
        -2.6 + j * 0.27 + 0.19 * t,
      ];
      kit.slat(soot, cord(k / 6), cord((k + 1) / 6), 0.03);
    }
  for (let i = 0; i < 4; i++) {
    const x = -1.2 + 0.58 * i,
      y = 2.99 - 0.37 * sinArch(i),
      zz = -2.51;
    const c = ["#a89678", "#577e80", "#b56650", "#c0b6a2"][i];
    cube(c, x, y - 0.35, zz, 0.48, 0.89, 0.042, 0.095, 0, 0.09 * i - 0.1);
    if (i % 2) cube(c, x, y - 0.16, zz, 0.74, 0.26, 0.047);
  }
  for (const sign of [-1, 1]) {
    cube("#494845", sign * 1.246, 0.036, 0, 0.365, 0.042, 7.82);
    for (let j = 0; j < 18; j++)
      cube(iron, sign * 1.246, 0.066, -3.8 + j * 0.438, 0.399, 0.04, 0.062);
    for (let j = 0; j < 7; j++) {
      const x = sign * (0.81 + random() * 0.46),
        zz = 2.91 + random() * 0.77;
      bush(
        j % 2 ? "#39373c" : "#514c44",
        x,
        0.18,
        zz,
        0.26,
        0.26,
        0.26,
        0.3,
        j,
      );
      bush(soot, x, 0.42, zz, 0.064, 0.085, 0.076);
      pool(x, 0.046, zz, 0.56, 0.44, 0.49);
    }
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const x = side * (0.75 + random() * 0.32),
        zz = -1.9 + random() * 4;
      bush(
        j % 3 ? "#565a4c" : "#425756",
        x,
        0.036,
        zz,
        0.12 + random() * 0.14,
        0.007,
        0.22 + random() * 0.4,
        0,
        j,
      );
      if (j % 2 === 0)
        cube("#a6a293", x, 0.044, zz, 0.026, 0.003, 0.16, 0, -0.34);
    }
  }
  for (let j = 0; j < 21; j++) {
    const xx = (j % 2 ? 1 : -1) * (0.4 + random()),
      zz = -4.2 + random() * 8;
    cube(j % 3 ? bone : rust, xx, 0.043, zz, 0.09, 0.008, 0.176, 0, j);
  }
}

export function lanes(kit, solids) {
  const { cube, random } = kit;
  for (const a of alleys) {
    const local = [];
    const paint = alleyPainter(kit, a);
    furnishAlley(paint, local);
    if (a.east) streetFront(paint);
    for (const b of local) {
      Object.assign(b, alleyPoint(a, b.x, b.z));
      if (a.east) {
        [b.w, b.d] = [b.d, b.w];
        if (b.ridge) b.ridge = "z";
      }
      solids.push(b);
    }
  }
  // Flat-roofed extensions form the outside lanes, with gaps between blocks.
  for (const sign of [-1, 1])
    for (let i = -4; i <= 4; i++) {
      const p = i * 7.8;
      for (const axis of ["x", "z"]) {
        const along = axis === "z";
        for (const inner of [false, true]) {
          if (
            inner &&
            (Math.abs(i) > 2 ||
              Math.abs(p - (along && sign > 0 ? -5 : 0)) < 7.3)
          )
            continue;
          const r = (inner ? 24 : 33) * sign;
          const x = along ? r : p,
            z = along ? p : r;
          const w = along ? 5.42 : 6.78,
            d = along ? 6.78 : 5.42;
          if (along && Math.abs(i) === 4) continue;
          const h = 2.98 + random() * 1.68;
          cube(plaster[(i + 4) % 5], x, h / 2, z, w, h, d);
          cube(soot, x, h - 0.07, z, w + 0.22, 0.14, d + 0.22);
          solids.push({ x, z, w, d, h, label: "Atap seng" });
          const trim = (c, offset, y, depth, width, height, thick) =>
            cube(
              c,
              along ? x - depth * sign : x + offset,
              y,
              along ? z + offset : z - depth * sign,
              along ? thick : width,
              height,
              along ? width : thick,
            );
          trim("#595954", 0, 0.31, 2.723, 6.79, 0.62, 0.09);
          trim(wood, 0, 1.12, 2.76, 1.38, 2.24, 0.09);
          for (let k of [-2, 2]) {
            trim(soot, k, 1.71, 2.76, 1.33, 1.49, 0.12);
            trim(iron, k, 1.71, 2.83, 0.1, 1.47, 0.09);
            trim(wood, k, 0.93, 2.87, 1.57, 0.11, 0.36);
          }
          trim(sheet[(i + 4) % 4], 0, 2.62, 3.1, 5.62, 0.12, 1.06);
          solids.push({
            x: along ? x - sign * 3.1 : x,
            z: along ? z : z - sign * 3.1,
            w: along ? 1.06 : 5.62,
            d: along ? 5.62 : 1.06,
            h: 2.68,
            base: 2.56,
            label: "Kanopi",
          });
          trim("#896d4f", 2.47, 0.612, 3.45, 1.08, 1.224, 0.91);
          solids.push({
            x: along ? x - sign * 3.45 : x + 2.47,
            z: along ? z + 2.47 : z - sign * 3.45,
            w: 1.04,
            d: 1.04,
            h: 1.224,
            label: "Peti",
          });
        }
      }
    }
  for (const s of [-1, 1])
    for (const along of [false, true]) {
      const b = edge + 0.54;
      cube(
        "#665a50",
        along ? b * s : 0,
        1.64,
        along ? 0 : b * s,
        along ? 0.66 : 2 * b,
        3.28,
        along ? 2 * b : 0.66,
      );
      solids.push({
        x: along ? b * s : 0,
        z: along ? 0 : b * s,
        w: along ? 0.66 : 2 * b,
        d: along ? 2 * b : 0.66,
        h: 3.28,
      });
    }
}
function sinArch(i) {
  return Math.sin(((i + 0.36) * Math.PI) / 4);
}
