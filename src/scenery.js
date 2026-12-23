import { startAlley, spots } from "./game.ts";
import { lanes } from "./lanes.js";
import * as T from "three";

// Stamp repeated shapes directly into neighborhood-sized, indexed batches.
const box = new T.BoxGeometry();
const cluster = new T.IcosahedronGeometry(1, 0);
const round = new T.SphereGeometry(1, 8, 5);
const post = new T.CylinderGeometry(1, 1, 1, 8);
const taper = new T.CylinderGeometry(0.74, 1, 1, 8);
const ring = new T.TorusGeometry(1, 0.22, 6, 16);
const plane = new T.PlaneGeometry();
const up = new T.Vector3(0, 1, 0);

function palette(seed) {
  // Stable variations keep the same tile colors and planting after a reload.
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// A single repeating, mipmapped wash on plaster, clay, stone and timber.
function grainMap() {
  const side = 128;
  const noise = palette(319);
  const pixels = new Uint8Array(side * side * 4);
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      const value =
        220 +
        13 * Math.cos((Math.PI * (i + j * 2)) / 32) +
        12 * Math.sin((Math.PI * (i * 5 - j)) / 64) +
        noise() * 11;
      const grain = noise() < 0.079 ? 0.69 : 1;
      const light = Math.min(255, value * grain);
      pixels.set([light, light, light, 255], (j * side + i) * 4);
    }
  const map = new T.DataTexture(pixels, side, side);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

function painter(scene) {
  const cells = new Map();
  const direction = new T.Vector3(),
    point = new T.Vector3(),
    normal = new T.Vector3();
  const color = new T.Color(),
    rotation = new T.Quaternion(),
    angles = new T.Euler();
  const material = new T.MeshLambertMaterial({
    vertexColors: true,
    map: grainMap(),
  });
  const windows = new T.MeshBasicMaterial({ vertexColors: true });
  const soft = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
  });
  const glow = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const random = palette(2026);
  function batch(x, z, paint) {
    // Keep the centre fine-grained and split the outer alleys into larger cells.
    let id = paint.id;
    if (paint === material) {
      const distant = Math.max(Math.abs(x), Math.abs(z)) >= 20;
      id = distant
        ? "outer" +
          Math.floor(Math.max(-39, Math.min(39, x)) / 20) +
          "," +
          Math.floor(Math.max(-39, Math.min(39, z)) / 20)
        : Math.floor(x / 10) + "," + Math.floor(z / 10);
    }
    if (!cells.has(id))
      cells.set(id, { position: [], normal: [], color: [], index: [], paint });
    return cells.get(id);
  }
  function stamp(
    geometry,
    tint,
    x,
    y,
    z,
    w,
    h,
    d,
    rx = 0,
    ry = 0,
    rz = 0,
    paint = material,
  ) {
    const cell = batch(x, z, paint);
    const { position, normal: sourceNormals } = geometry.attributes;
    const start = cell.position.length / 3;
    color.set(tint);
    if (rx?.isQuaternion) rotation.copy(rx);
    else rotation.setFromEuler(angles.set(rx, ry, rz, "YXZ"));
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i);
      point
        .set(point.x * w, point.y * h, point.z * d)
        .applyQuaternion(rotation);
      normal.fromBufferAttribute(sourceNormals, i);
      normal
        .set(normal.x / w, normal.y / h, normal.z / d)
        .normalize()
        .applyQuaternion(rotation);
      // Shade the lower edge of walls and the underside of foliage.
      const shade =
        paint !== material
          ? 1
          : (0.76 + 0.24 * T.MathUtils.smoothstep(point.y + y, 0, 1.25)) *
            (geometry === cluster
              ? 0.84 + (0.16 * point.y) / Math.max(w, h, d)
              : 1);
      cell.position.push(x + point.x, y + point.y, z + point.z);
      cell.normal.push(normal.x, normal.y, normal.z);
      cell.color.push(color.r * shade, color.g * shade, color.b * shade);
    }
    const index = geometry.index?.array;
    for (let i = 0; i < (index?.length ?? position.count); i++)
      cell.index.push(start + (index ? index[i] : i));
  }
  function beam(tint, from, to, radius, geometry = post) {
    direction.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    const length = direction.length();
    rotation.setFromUnitVectors(up, direction.normalize());
    stamp(
      geometry,
      tint,
      (from[0] + to[0]) / 2,
      (from[1] + to[1]) / 2,
      (from[2] + to[2]) / 2,
      radius,
      length,
      radius,
      rotation,
    );
  }
  const flags = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  function face(tint, a, b, c, fabric = false) {
    const cell = batch(a[0], a[2], fabric ? flags : material);
    const start = cell.position.length / 3;
    point.set(...a);
    direction.set(...b).sub(point);
    normal.set(...c).sub(point);
    direction.cross(normal).normalize();
    color.set(tint);
    for (const vertex of [a, b, c]) {
      cell.position.push(...vertex);
      cell.normal.push(direction.x, direction.y, direction.z);
      cell.color.push(color.r, color.g, color.b);
    }
    cell.index.push(start, start + 1, start + 2);
  }
  // Radial vertex alpha gives contact shadows even with shadow maps disabled.
  function pool(x, y, z, w, d, alpha, lit = false) {
    const cell = batch(x, z, lit ? glow : soft);
    const start = cell.position.length / 3;
    color.set(lit ? "#ffac48" : "#271e38");
    for (let i = 0; i <= 12; i++) {
      const a = (i * Math.PI) / 6;
      cell.position.push(
        x + (i ? w * Math.sin(a) : 0),
        y,
        z + (i ? d * Math.cos(a) : 0),
      );
      cell.normal.push(0, 1, 0);
      cell.color.push(color.r, color.g, color.b, i ? 0 : alpha);
      if (i) cell.index.push(start, start + i, start + (i % 12) + 1);
    }
  }
  function finish() {
    let fabric;

    for (const cell of cells.values()) {
      const geo = new T.BufferGeometry();
      for (const name of ["position", "normal", "color"]) {
        const size = name === "color" && cell.paint.transparent ? 4 : 3;
        geo.setAttribute(name, new T.Float32BufferAttribute(cell[name], size));
      }
      if (cell.paint === material) {
        const uv = [];
        for (let i = 0; i < cell.position.length; i += 3) {
          const x = cell.position[i],
            y = cell.position[i + 1],
            z = cell.position[i + 2];
          if (Math.abs(cell.normal[i + 1]) > 0.6) uv.push(x * 0.48, z * 0.48);
          else uv.push((x + z) * 0.48, y * 0.48);
        }
        geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      }
      if (cell.paint === flags) {
        fabric = geo.attributes.position;
        fabric.setUsage(T.DynamicDrawUsage);
      }
      geo.setIndex(cell.index);
      geo.computeBoundingSphere();
      const mesh = new T.Mesh(geo, cell.paint);
      mesh.castShadow = mesh.receiveShadow = cell.paint === material;
      mesh.matrixAutoUpdate = false;
      scene.add(mesh);
    }
    const original = fabric.array.slice();
    function animate(time, low) {
      if (low) return;
      // Only the free corners move. The top edge stays tied to the line.
      for (let i = 1; i < fabric.count; i += 3) {
        const k = i * 3;
        const flutter =
          Math.sin(time * 2.83 + original[k] * 1.29) +
          0.36 * Math.sin(time * 4.6 + original[k + 2]);
        fabric.setXYZ(
          i,
          original[k] + 0.044 * flutter,
          original[k + 1] + 0.039 * flutter * flutter,
          original[k + 2] + 0.132 * flutter,
        );
      }
      fabric.needsUpdate = true;
    }
    return {
      windows,
      glow,
      animate,
      dispose() {
        material.map.dispose();
      },
    };
  }
  return {
    stamp,
    beam,
    face,
    pool,
    windows,
    finish,
    random,
    slat: (...args) => beam(...args, box),
    cube: (...args) => stamp(box, ...args),
    bush: (...args) => stamp(cluster, ...args),
    disk: (...args) => stamp(post, ...args),
  };
}

const timber = "#794837",
  cream = "#ffe3ab",
  teal = "#216965",
  charcoal = "#363444";
const reds = ["#b94732", "#c95b39", "#d97045", "#b6553e"];
const leaves = ["#246650", "#36805a", "#60983e", "#97b842", "#b5ca54"];

function neighborhood(kit, solids) {
  const { cube, beam, face, stamp, pool, windows } = kit;
  // Local +Z is the facade. Its trim, windows and doors rotate with the lot.
  function house(x, z, w, d, h, wall, roof, turn = 0, detail = true) {
    const cos = Math.cos(turn),
      sin = Math.sin(turn);
    const width = Math.abs(w * cos) + Math.abs(d * sin),
      depth = Math.abs(d * cos) + Math.abs(w * sin);
    if (detail)
      solids.push({
        x,
        z,
        w: width,
        d: depth,
        h: h + 0.19,
        ridge: Math.abs(cos) > 0.5 ? "x" : "z",
        slope: 0.49,
        label: "Genteng",
      });
    const at = (a, y, b) => [x + a * cos + b * sin, y, z + b * cos - a * sin];
    const trim = (color, a, y, b, sx, sy, sz, rx = 0) =>
      cube(color, ...at(a, y, b), sx, sy, sz, rx, turn);
    const front = d / 2,
      ridge = h + w * 0.245,
      half = w * 0.5 + 0.4;
    trim(wall, 0, h / 2, 0, w, h, d);
    if (detail) {
      trim("#846757", 0, 0.26, 0, w + 0.08, 0.52, d + 0.08);
      trim(cream, 0, 0.58, 0, w + 0.12, 0.1, d + 0.12);
      trim(timber, 0, h - 0.15, 0, w + 0.18, 0.24, d + 0.18);
    }
    for (const side of [-1, 1]) {
      const b = side * front;
      face(
        wall,
        at((-side * w) / 2, h, b),
        at((side * w) / 2, h, b),
        at(0, ridge, b),
      );
      stamp(
        box,
        roof,
        ...at(side * half * 0.5, ridge - half * 0.245, 0),
        half * 1.12,
        0.18,
        d + 0.88,
        0,
        turn,
        -side * 0.455,
      );
      // Rotate the roof about the local ridge, after the lot rotation.
      if (detail) {
        for (let j = 0; j < 6; j++) {
          const off = (half * (j + 0.5)) / 6;
          stamp(
            box,
            reds[(j + Math.round(x + z + 50)) % 4],
            ...at(side * off, ridge - off * 0.49 + 0.115, 0),
            half * 0.195,
            0.1,
            d + 0.89,
            0,
            turn,
            -side * 0.455,
          );
        }
        for (let i = -front - 0.39; i <= front + 0.42; i += 0.4) {
          beam(
            roof,
            at(0, ridge + 0.2, i),
            at(side * half, ridge - half * 0.49 + 0.2, i),
            0.085,
            box,
          );
        }
        beam(
          cream,
          at(0, ridge + 0.035, b + side * 0.47),
          at(side * half, ridge - half * 0.49 + 0.035, b + side * 0.47),
          0.096,
          box,
        );
      }
    }
    trim("#843c2e", 0, ridge + 0.21, 0, 0.23, 0.16, d + 1.05);
    const pane = (a, y, b, wid, hei) => {
      trim(timber, a, y, b, wid + 0.24, hei + 0.2, 0.16);
      stamp(
        box,
        "#ffffff",
        ...at(a, y, b + 0.09),
        wid,
        hei,
        0.055,
        0,
        turn,
        0,
        windows,
      );
      trim(cream, a, y, b + 0.13, 0.066, hei, 0.06);
      trim(cream, a, y + 0.16, b + 0.13, wid, 0.065, 0.06);
      trim(cream, a, y - hei / 2 - 0.12, b + 0.1, wid + 0.42, 0.13, 0.36);
    };
    if (!detail) {
      for (const a of [-0.24, 0.24])
        trim(teal, a * w, h * 0.56, front, 1.24, 1.4, 0.09);
      return;
    }
    const accent = h > 5 ? "#367976" : "#496158";
    trim(accent, 0, 1.38, front + 0.025, 1.38, 2.65, 0.14);
    trim(timber, 0, 1.28, front + 0.12, 1.07, 2.38, 0.09);
    for (let i = 0; i < 5; i++)
      trim("#a66039", (i - 2) * 0.195, 1.27, front + 0.17, 0.17, 2.27, 0.025);
    stamp(round, "#ffd16a", ...at(0.34, 1.23, front + 0.23), 0.06, 0.06, 0.06);
    trim("#a68f76", 0, 0.095, front + 0.35, 2, 0.19, 0.65);
    for (const side of [-1, 1]) {
      const a = side * w * 0.287;
      pane(a, 1.79, front, 1.1, 1.35);
      for (const edge of [-1, 1]) {
        const shutter = a + edge * 0.81;
        trim(accent, shutter, 1.78, front + 0.05, 0.37, 1.53, 0.16);
        for (let j = 0; j < 3; j++)
          trim(
            "#599787",
            shutter,
            1.32 + j * 0.36,
            front + 0.15,
            0.3,
            0.09,
            0.045,
            -0.18,
          );
      }
      trim(cream, side * (w / 2 - 0.065), h * 0.5, front, 0.13, h, 0.13);
      // Side windows and projecting eaves are visible down the alley.
      for (const dz of [-0.24, 0.24]) {
        trim(timber, side * w * 0.5, 2, d * dz, 0.19, 1.73, 1.38);
        stamp(
          box,
          "#ffffff",
          ...at(side * (w * 0.5 + 0.11), 2, d * dz),
          0.06,
          1.5,
          1.17,
          0,
          turn,
          0,
          windows,
        );
        trim(cream, side * (w * 0.5 + 0.15), 2, d * dz, 0.07, 1.5, 0.07);
        trim(cream, side * (w * 0.5 + 0.15), 2.22, d * dz, 0.07, 0.08, 1.28);
      }
      if (h > 5) pane(side * w * 0.22, 4.38, front, 1.46, 1.58);
    }
    // Wraparound red tile canopy, and a timber balcony on two-storey homes.
    const level = h > 5 ? 3.22 : 2.96;
    trim(timber, 0, level, front + 0.48, w + 0.22, 0.16, 1.14);
    const [bx, , bz] = at(0, level, front + 0.49);
    solids.push({
      x: bx,
      z: bz,
      w: Math.abs(cos) > 0.5 ? w : 1.14,
      d: Math.abs(cos) > 0.5 ? 1.14 : w,
      base: level - 0.08,
      h: level + (h > 5 ? 0.08 : 0.29),
      label: h > 5 ? "Balkon" : "Kanopi",
    });
    if (h > 5) {
      for (let i = 0; i <= 16; i++)
        trim(
          teal,
          (i / 16 - 0.5) * w,
          level + 0.52,
          front + 1,
          0.078,
          0.95,
          0.074,
        );
      trim("#e5b078", 0, level + 0.99, front + 1, w + 0.2, 0.11, 0.13);
      trim(cream, 0, level + 0.18, front + 1, w + 0.2, 0.13, 0.12);
      for (const a of [-0.47, 0.47])
        trim(timber, a * w, level + 1.44, front + 0.91, 0.14, 2.9, 0.14);
    } else {
      trim(roof, 0, 3.14, front + 0.53, w + 0.33, 0.13, 1.43, 0.25);
    }
    for (let i = 0; i < 5; i++)
      trim(timber, (i - 2) * 0.19, h + 0.33, front + 0.03, 0.115, 0.34, 0.1);
    pool(x, 0.041, z, width * 0.93, depth * 0.96, 0.48);
  }
  return house;
}

function planting({ beam, face, bush, stamp, pool, random, disk }) {
  function palm(x, z, h, lean) {
    const topX = x + lean;
    for (let j = 0; j < 7; j++) {
      const node = (t) => [
        x + lean * t * t,
        h * t,
        z + 0.26 * Math.sin(t * Math.PI),
      ];
      beam(
        j % 2 ? "#855c44" : "#97694b",
        node(j / 7),
        node((j + 1) / 7),
        0.215 - j * 0.012,
        taper,
      );
    }
    for (let j = 0; j < 12; j++) {
      const a = j * 2.4,
        length = 2.4 + random() * 1.3;
      const lift = 0.48 + (j % 4) * 0.47;
      const tip = (t, side = 0) => [
        topX + Math.sin(a) * t * length + Math.cos(a) * side,
        h + lift * t * 2.9 - 3.65 * t * t - Math.abs(side) * 0.63,
        z + Math.cos(a) * t * length - Math.sin(a) * side,
      ];
      for (let i = 0; i < 7; i++) {
        const t = i / 7,
          end = (i + 1) / 7,
          width = 0.48 * Math.sin((t + 0.05) * Math.PI) ** 0.6;
        for (const s of [-1, 1]) {
          const mid = tip(t),
            next = tip(end);
          const edge = tip(t + 0.13, width * s),
            edgeEnd = tip(end + 0.075, width * s * 0.8);
          const shade = leaves[1 + ((j + (s + 1) / 2) % 3)];
          if (s > 0) {
            face(shade, mid, next, edge);
            face(shade, next, edgeEnd, edge);
          } else {
            face(shade, mid, edge, next);
            face(shade, next, edge, edgeEnd);
          }
          // A palm leaf has a visible, deeper green underside.
          face(leaves[j % 2], mid, s > 0 ? edge : next, s > 0 ? next : edge);
          face(
            leaves[j % 2],
            next,
            s > 0 ? edge : edgeEnd,
            s > 0 ? edgeEnd : edge,
          );
        }
      }
    }
    for (let i = -1; i < 2; i++)
      bush("#a28b36", topX + i * 0.18, h - 0.28, z + 0.13, 0.18, 0.25, 0.18);
    pool(x, 0.038, z, 1.18, 0.86, 0.36);
  }
  function tree(x, z, h, s) {
    beam("#644433", [x, 0, z], [x + 0.13, h, z], 0.24 * s, taper);
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4,
        r = s * (0.5 + random() * 1.25),
        y = h + random() * 1.12;
      const dx = Math.sin(a) * r,
        dz = Math.cos(a) * r;
      if (i < 4)
        beam(
          "#714733",
          [x, h * 0.48, z],
          [x + dx, y, z + dz],
          0.145 * s,
          taper,
        );
      bush(
        leaves[i % 3],
        x + dx,
        y,
        z + dz,
        1.47 * s,
        1.25 * s,
        1.36 * s,
        a,
        a,
      );
      bush(
        leaves[2 + (i % 3)],
        x + dx - 0.21,
        y + 0.61 * s,
        z + dz,
        1.29 * s,
        1.12 * s,
        1.14 * s,
        0.34,
        a,
      );
    }
    pool(x, 0.039, z, 2.9 * s, 2.26 * s, 0.37);
  }
  function bougainvillea(x, y, z, size, angle = 0) {
    for (let i = 0; i < 6; i++) {
      const t = (i - 2.5) * size * 0.19;
      const dx = x + Math.cos(angle) * t,
        dz = z + Math.sin(angle) * t;
      const height = y + Math.sin(i * 1.3) * 0.1;
      bush(leaves[i % 3], dx, height, dz, 0.39, 0.29, 0.37, i, i * 0.91);
      for (let j = 0; j < 2; j++) {
        const a = random() * 6.28;
        bush(
          ["#ec4264", "#f65f83", "#ff9695", "#c62e66"][
            Math.floor(random() * 4)
          ],
          dx + 0.27 * Math.sin(a),
          height + 0.14 + random() * 0.15,
          dz + 0.27 * Math.cos(a),
          0.16,
          0.16,
          0.16,
          i,
          j,
        );
      }
      if (i % 3 === 0)
        for (let k = 0; k < 4; k++) {
          bush(
            leaves[k % 3],
            dx + 0.075 * Math.sin(k * 2),
            y - 0.165 * k,
            dz + 0.18,
            0.15 - k * 0.019,
            0.2,
            0.12,
            0,
            k,
          );
        }
    }
  }
  function planter(x, z, s = 1) {
    stamp(
      taper,
      "#ae5433",
      x,
      0.27 * s,
      z,
      0.33 * s,
      0.54 * s,
      0.33 * s,
      Math.PI,
    );
    disk("#f0a366", x, 0.515 * s, z, 0.37 * s, 0.1 * s, 0.37 * s);
    disk("#55392c", x, 0.58 * s, z, 0.31 * s, 0.035 * s, 0.31 * s);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4,
        h = 0.52 + random() * 0.68;
      bush(
        leaves[i % 4],
        x + 0.28 * s * Math.sin(a),
        (0.54 + h * 0.4) * s,
        z + 0.28 * s * Math.cos(a),
        0.17 * s,
        0.052 * s,
        h * 0.65 * s,
        -0.42 - (i % 3) * 0.34,
        a,
      );
    }
    pool(x, 0.044, z, 0.8 * s, 0.65 * s, 0.42);
  }
  return { palm, tree, bougainvillea, planter };
}

function streets(kit, solids) {
  const { cube, stamp, bush, random, pool } = kit;
  // Subtle staggered stones, narrow side lanes and a glazed drainage channel.
  cube("#766f5f", 0, -0.105, 0, 152, 0.2, 152);
  cube("#534d47", 0, 0, 0, 6.56, 0.023, 39);
  cube("#6e6557", 0, 0.004, -2, 39, 0.021, 3.68);
  const sandstone = [
    "#918476",
    "#887d71",
    "#867f75",
    "#9a8f80",
    "#817a6e",
    "#938579",
  ];
  for (let j = 0; j < 60; j++) {
    const z = -19.175 + j * 0.65;
    const stagger = j % 2 === 0;
    const n = stagger ? 7 : 6;
    let x = -3.24;
    for (let i = 0; i < n; i++) {
      const w = stagger && (i === 0 || i === 6) ? 0.54 : 1.08;
      stamp(
        plane,
        sandstone[Math.floor(random() * 6)],
        x + w / 2,
        0.03,
        z,
        w - 0.019,
        0.633,
        1,
        -Math.PI / 2,
      );
      x += w;
    }
    for (const sign of [-1, 1]) {
      const entrance = sign === -1 && Math.abs(z - startAlley.z) < 1.32;
      if (!entrance && (z > -0.2 || z < -3.8)) {
        cube(
          j % 3 ? "#ad937f" : "#bfa18a",
          sign * 3.38,
          0.042,
          z,
          0.25,
          0.1,
          0.636,
        );
        if (sign > 0) {
          cube("#548d89", 3.73, 0.007, z, 0.46, 0.034, 0.65);
          cube("#d2ba94", 4.06, 0.047, z, 0.22, 0.11, 0.643);
          if (j % 4 === 0) cube("#9dcec3", 3.68, 0.028, z, 0.24, 0.009, 0.036);
        }
      }
      if (entrance) continue;
      const pad = sign < 0 ? -4.9 : 5.33;
      cube(
        j % 3 ? "#d1ad88" : "#c5a17b",
        pad,
        0.002,
        z,
        sign < 0 ? 2.84 : 2.37,
        0.045,
        0.644,
      );
    }
  }
  // A recessed kerb leads off the paving and into the residential alley.
  const mouth = -3.24;
  const end = startAlley.x - 4.3;
  cube(
    "#514d45",
    (mouth + end) / 2,
    0.004,
    startAlley.z,
    mouth - end,
    0.022,
    2.84,
  );
  for (let i = 0; i < 12; i++) {
    const w = (mouth - end) / 12;
    for (const side of [-1, 1])
      stamp(
        plane,
        sandstone[(i + (side + 1)) % 6],
        mouth - (i + 0.5) * w,
        0.03,
        startAlley.z + side * 0.692,
        w - 0.017,
        1.36,
        1,
        -Math.PI / 2,
      );
  }
  for (const z of [9, 4.4, 12.5, -8, -15]) {
    for (let i = 0; i < 5; i++)
      cube(
        i % 2 ? "#af7552" : "#c28a5a",
        3.72,
        0.077,
        z + i * 0.26 - 0.52,
        1.17,
        0.08,
        0.24,
      );
  }
  for (let i = 0; i < 52; i++) {
    const sign = i % 2 ? 1 : -1,
      x = (2.22 + random() * 1.04) * sign,
      z = random() * 38 - 19;
    bush(
      i % 4 === 0 ? "#919941" : i % 3 ? "#cb8b49" : "#e8ac52",
      x,
      0.044,
      z,
      0.055,
      0.012,
      0.123,
      0.04,
      random() * 6,
    );
  }
  for (let i = 0; i < 37; i++) {
    const x = (i % 2 ? 1 : -1) * (6.45 + random() * 12),
      z = random() * 37 - 18.5;
    if (
      (z > -4 && z < 0.1) ||
      (Math.abs(x + 8) < 1.55 && Math.abs(z + 8) < 1.19) ||
      (Math.abs(x - 7) < 1.55 && Math.abs(z + 9) < 1.19)
    )
      continue;
    for (let j = -1; j <= 1; j++)
      bush(
        leaves[2 + (i % 3)],
        x + 0.095 * j,
        0.123,
        z,
        0.043,
        0.2 + random() * 0.16,
        0.043,
        0,
        i,
        -0.46 * j,
      );
  }
  // Low courtyard walls with contrasting masonry posts and tiled caps.
  function fence(x, z, length, alongZ) {
    const piece = (t, y, w, h, d, color) =>
      cube(
        color,
        x + (alongZ ? 0 : t),
        y,
        z + (alongZ ? t : 0),
        alongZ ? d : w,
        h,
        alongZ ? w : d,
      );
    solids.push({
      x,
      z,
      w: alongZ ? 0.28 : length,
      d: alongZ ? length : 0.28,
      h: 1.07,
      cameraHeight: 1.93,
      label: "Pagar",
    });
    piece(0, 0.35, length, 0.7, 0.24, "#e9c08d");
    piece(0, 0.68, length, 0.09, 0.31, timber);
    for (let t = -length / 2; t < length / 2; t += 0.31)
      piece(t, 0.91, 0.135, 0.44, 0.09, teal);
    piece(0, 1.07, length, 0.095, 0.16, teal);
    for (let i = -1; i <= 1; i++) {
      piece((i * length) / 2, 0.62, 0.34, 1.25, 0.34, cream);
      piece((i * length) / 2, 1.28, 0.46, 0.12, 0.46, "#b65337");
    }
  }
  fence(4.62, 4.6, 6.3, true);
  fence(-4.44, -7.1, 5.3, true);
  fence(6.36, -12.3, 4.38, false);
  fence(11.8, 5, 5.4, false);
  fence(-12.5, 8.64, 6.8, false);
}

function scooter(kit, solids, x, z, color) {
  const { stamp, cube, beam, disk, pool } = kit;
  const tire = "#31313a",
    chrome = "#dfd8ba";
  solids.push({ x, z, w: 0.68, d: 2.08, h: 1.24 });
  for (const side of [-1, 1]) {
    const axle = z + side * 0.81;
    stamp(ring, tire, x, 0.377, axle, 0.295, 0.295, 0.34, 0, Math.PI / 2);
    stamp(post, "#746b62", x, 0.377, axle, 0.22, 0.16, 0.22, 0, 0, Math.PI / 2);
    stamp(post, chrome, x, 0.377, axle, 0.13, 0.185, 0.13, 0, 0, Math.PI / 2);
    beam(
      chrome,
      [x + side * 0.105, 0.36, z + 0.81],
      [x + side * 0.105, 0.96, z + 0.58],
      0.047,
    );
    beam(
      tire,
      [x + side * 0.26, 1.39, z + 0.46],
      [x + side * 0.4, 1.68, z + 0.5],
      0.021,
    );
    stamp(round, tire, x + side * 0.41, 1.68, z + 0.5, 0.105, 0.078, 0.045);
    stamp(round, chrome, x + side * 0.41, 1.68, z + 0.47, 0.096, 0.064, 0.023);
  }
  cube(tire, x, 0.44, z, 0.5, 0.13, 1.18);
  stamp(round, color, x, 0.71, z - 0.58, 0.4, 0.355, 0.66);
  stamp(round, tire, x, 1.02, z - 0.53, 0.354, 0.126, 0.59);
  stamp(round, color, x, 0.89, z + 0.54, 0.35, 0.594, 0.19, -0.25);
  stamp(round, color, x, 0.71, z + 0.822, 0.18, 0.094, 0.37);
  stamp(round, color, x, 1.4, z + 0.5, 0.3, 0.192, 0.205);
  stamp(post, cream, x, 1.42, z + 0.682, 0.138, 0.077, 0.138, Math.PI / 2);
  beam(tire, [x - 0.514, 1.39, z + 0.45], [x + 0.514, 1.39, z + 0.45], 0.056);
  pool(x, 0.034, z, 0.88, 1.53, 0.57);
}

function market(kit, solids) {
  const { cube, stamp, beam, disk, pool, random } = kit;
  const red = "#de4930",
    mint = "#26847a";
  // Open shopfront behind a striped awning and a slatted fruit stand.
  cube("#4b3841", -6.36, 1.7, 2.95, 0.32, 2.86, 5.6);
  for (let i = 0; i < 3; i++) {
    const y = 1.33 + i * 0.51;
    cube("#ad7446", -6.06, y, 2.88, 0.54, 0.095, 5.36);
    for (let j = 0; j < 17; j++) {
      const shade = ["#e3c36a", "#b95833", "#378887", "#e1ae62", "#f9df9d"][
        Math.floor(random() * 5)
      ];
      const z = 0.36 + j * 0.31;
      cube(shade, -6.055, y + 0.216, z, 0.22, 0.323, 0.214);
      cube(cream, -5.935, y + 0.227, z, 0.03, 0.101, 0.22);
    }
  }
  for (let i = 0; i < 14; i++) {
    const shade = i % 2 ? cream : red,
      z = -0.12 + i * 0.456;
    cube(shade, -5.67, 3.13, z, 2.12, 0.111, 0.457, 0, 0, -0.24);
    cube(shade, -4.65, 2.794, z, 0.087, 0.228, 0.456);
    stamp(post, shade, -4.65, 2.7, z, 0.228, 0.086, 0.228, 0, 0, Math.PI / 2);
  }
  for (const z of [-0.28, 5.93]) {
    cube(timber, -4.82, 1.47, z, 0.122, 2.94, 0.122);
    beam(timber, [-4.83, 2.36, z], [-5.56, 3.07, z], 0.084, box);
    cube(mint, -4.82, 0.4, z, 0.186, 0.8, 0.186);
  }
  solids.push({ x: -5.93, z: 2.94, w: 1.12, d: 5.48, h: 1.03 });
  cube(teal, -5.93, 0.51, 2.94, 1.12, 1.02, 5.48);
  for (let i = 0; i < 24; i++)
    cube(
      i % 3 ? mint : "#2c7970",
      -5.35,
      0.52,
      0.322 + i * 0.227,
      0.04,
      0.88,
      0.196,
    );
  cube("#efa658", -5.92, 1.02, 2.94, 1.27, 0.106, 5.55);
  for (let i = 0; i < 6; i++) {
    const z = 0.73 + i * 0.89;
    cube("#885134", -5.85, 1.105, z, 0.86, 0.12, 0.84);
    for (let j = 0; j < 9; j++) {
      const x = -6.09 + (j % 3) * 0.246;
      stamp(
        cluster,
        ["#ec8830", "#a7bf3d", "#dd4931"][i % 3],
        x,
        1.23 + (j === 4 ? 0.17 : 0),
        z + 0.25 * (Math.floor(j / 3) - 1),
        0.163,
        0.174,
        0.155,
        0.23,
        i + j,
      );
    }
    cube("#cf8a52", -5.4, 1.156, z, 0.072, 0.16, 0.88);
  }
  cube("#185552", -5.34, 3.646, 2.8, 0.16, 0.972, 4.32);
  for (const y of [3.15, 4.13])
    cube("#ffd685", -5.27, y, 2.8, 0.22, 0.077, 4.42);
  pool(-5.28, 0.046, 2.86, 2.44, 4, 0.45);
}

function overhead(kit) {
  const { beam, cube, disk, face, stamp } = kit;
  for (const x of [-3.69, 4.35]) {
    const lastPole = x < 0 ? startAlley.z + 3.07 : 12.87;
    for (const z of [-14.8, -0.57, lastPole]) {
      disk("#775449", x, 3.44, z, 0.105, 6.88, 0.105);
      disk("#414651", x, 0.57, z, 0.124, 1.14, 0.124);
      cube("#5b4034", x, 6.49, z, 1.14, 0.091, 0.11);
      for (const side of [-1, 1])
        disk("#cfd5bb", x + 0.46 * side, 6.623, z, 0.063, 0.206, 0.063);
    }
    for (const side of [-1, 1]) {
      const wire = (t) => [
        x + 0.46 * side,
        6.726 - Math.abs(Math.sin(t * Math.PI)) * (0.63 + side * 0.12),
        t < 1 ? -14.8 + 14.23 * t : -0.57 + (lastPole + 0.57) * (t - 1),
      ];
      for (let i = 0; i < 14; i++)
        beam("#34323a", wire(i / 7), wire((i + 1) / 7), 0.03, box);
    }
  }
  for (const z of [-6.8]) {
    const line = (t) => [
      -6.42 + t * 13.08,
      4.97 - 4.4 * t * (1 - t),
      z + 1.92 * t,
    ];
    for (let i = 0; i < 22; i++) {
      const left = line(i / 22),
        right = line((i + 1) / 22);
      beam("#62564b", left, right, 0.017);
      const a = line((i + 0.105) / 22),
        b = line((i + 0.902) / 22),
        tip = line((i + 0.54) / 22);
      tip[1] -= 0.52;
      tip[2] += 0.13;
      const shade = ["#994e3b", "#bc944c", "#476b6b", "#d4c29f", "#ad7465"][
        i % 5
      ];
      face(shade, a, tip, b, true);
    }
  }
  // Clothesline with hanging towels and short-sleeved shirts.
  for (const x of [-19, -12]) disk(timber, x, 1.51, 8.24, 0.056, 3.02, 0.056);
  beam(charcoal, [-19, 2.86, 8.24], [-12, 2.86, 8.24], 0.018);
  for (let i = 0; i < 7; i++) {
    const x = -18.5 + i;
    const color = ["#66a1ab", "#f9d477", "#fff0d0", "#da745a"][i % 4];
    cube(color, x, 2.31, 8.26, 0.63, 1.05, 0.064, 0.055);
    if (i % 2) cube(color, x, 2.64, 8.26, 0.98, 0.32, 0.09);
    else cube(cream, x, 1.925, 8.3, 0.64, 0.084, 0.061);
    for (const s of [-1, 1])
      cube(timber, x + 0.216 * s, 2.835, 8.26, 0.039, 0.128, 0.117);
  }
  // A raised water tank breaks the silhouette beyond the village.
  for (const [x, z, h] of [
    [-10, -16, 7.6],
    [15, 0, 8.1],
    [-20, 14, 7.9],
  ]) {
    for (const side of [-1, 1]) {
      for (const dz of [-1, 1])
        cube(
          "#6c5147",
          x + 0.67 * side,
          h * 0.5,
          z + dz * 0.67,
          0.106,
          h,
          0.106,
        );
      beam(
        timber,
        [x + 0.67 * side, h - 2, z + 0.67],
        [x - 0.67 * side, h, z + 0.67],
        0.062,
      );
    }
    cube(timber, x, h, z, 2.17, 0.16, 2.17);
    disk("#e48638", x, h + 0.96, z, 0.88, 1.79, 0.88);
    for (let i = 0; i < 4; i++)
      disk("#b9592d", x, h + 0.27 + i * 0.46, z, 0.91, 0.09, 0.91);
    stamp(taper, "#f49b48", x, h + 1.95, z, 0.88, 0.22, 0.88);
    disk(charcoal, x, h + 2.1, z, 0.36, 0.138, 0.36);
  }
}

function terrace(kit, solids) {
  const { cube, stamp, beam, pool } = kit;
  for (let i = 0; i < 5; i++) {
    const x = 5 + i * 1.1,
      h = (i + 1) * 0.7;
    solids.push({ x, z: 14, w: 1.12, d: 2, h, label: "Peti" });
    cube("#975633", x, h / 2, 14, 1.12, h, 2);
    for (const side of [-1, 1]) {
      cube("#e7b470", x + side * 0.472, h / 2, 15.02, 0.123, h, 0.074);
      cube("#db9456", x, h - 0.08, 14 + side, 1.1, 0.14, 0.08);
    }
    for (let j = 0; j <= i; j++) {
      const y = 0.35 + j * 0.7;
      for (const side of [-1, 1]) {
        cube("#e8b272", x - 0.57, y, 14 + side * 0.91, 0.054, 0.7, 0.119);
        cube("#e8b272", x - 0.57, y + side * 0.29, 14, 0.054, 0.1, 1.76);
      }
      beam(
        "#c6824b",
        [x - 0.59, y - 0.24, 13.18],
        [x - 0.59, y + 0.24, 14.82],
        0.08,
        box,
      );
    }
    for (let j = 0; j < 5; j++)
      cube(
        j % 2 ? "#c58247" : "#ce9056",
        x,
        h - 0.012,
        13.21 + j * 0.398,
        1.09,
        0.046,
        0.37,
      );
  }
  solids.push({ x: 11.5, z: 15.5, w: 4.5, d: 4.6, h: 3.85, label: "Atap" });
  cube("#df9b65", 11.5, 1.875, 15.5, 4.5, 3.75, 4.6);
  cube(timber, 11.5, 3.725, 15.5, 4.8, 0.15, 4.89);
  for (let i = 0; i < 15; i++) {
    const x = 9.33 + i * 0.311;
    for (let j = 0; j < 8; j++) {
      const z = 13.45 + j * 0.593;
      cube(reds[(i * 5 + j * 3) % 4], x, 3.784, z, 0.314, 0.086, 0.623, 0.069);
      stamp(
        post,
        reds[(i * 5 + j * 3 + 1) % 4],
        x + 0.135,
        3.82,
        z,
        0.079,
        0.62,
        0.079,
        Math.PI / 2 + 0.072,
      );
    }
  }
  for (let i = 0; i < 12; i++)
    cube("#ffc377", 9.257, 2.81, 13.48 + i * 0.36, 0.083, 0.19, 0.166);
  // Open pergola and patterned mat at the courtyard checkpoint.
  for (const x of [5.89, 8.36])
    for (const z of [-10.25, -7.79])
      cube(timber, x, 1.68, z, 0.136, 3.36, 0.136);
  for (const x of [5.89, 8.36]) cube(teal, x, 3.34, -9.02, 0.211, 0.246, 3.22);
  for (let i = 0; i < 12; i++)
    cube("#ba8043", 7.13, 3.48, -10.46 + i * 0.26, 3.25, 0.136, 0.135);
  pool(7, 0.038, -9, 2.55, 2.17, 0.32);
  for (const [x, z] of [
    [7, -9],
    [-8, -8],
  ]) {
    cube("#c49356", x, 0.026, z, 2.52, 0.062, 1.87);
    for (let i = 0; i < 17; i++)
      cube(
        i % 3 ? "#edc078" : teal,
        x,
        0.061,
        z + (i - 8) * 0.106,
        2.4,
        0.015,
        0.082,
      );
    for (const side of [-1, 1])
      cube("#c64c35", x + side * 1.09, 0.067, z, 0.062, 0.016, 1.84);
  }
}

export function buildScenery(scene, solids) {
  const kit = painter(scene);
  const house = neighborhood(kit, solids);
  const { tree, palm, bougainvillea, planter } = planting(kit);
  streets(kit, solids);
  const east = Math.PI / 2;
  house(-9.56, 2.91, 6.59, 6.09, 6.13, "#f5b35e", "#b84b33", east);
  house(9.51, 3.47, 7.2, 5.72, 5.89, "#72b7a6", "#944132", -east);
  house(13, -7, 7, 7, 4.1, "#ffcb79", "#b45034", -east);
  house(-14, -11, 6, 6, 4, "#eebda0", "#a6634b", east);
  house(13, 10, 6, 5, 4, "#f9bf76", "#b47351", -east);
  house(-8.67, -3.82, 4.86, 4.93, 4.48, "#f19273", "#ab4f37", east);
  house(1, -15.46, 6.75, 5.34, 5.73, "#f4cf8b", "#a94730");
  house(-4.8, -17.15, 4.58, 4.1, 4.01, "#82bcb1", "#9d4932");
  house(9.11, -16.48, 6.96, 4.86, 4.37, "#f5805f", "#cc583e");
  house(-16.83, 2.25, 4, 8, 5.86, "#eaa479", "#c85f38");
  house(-15.74, 14.72, 5.36, 6.23, 4.85, "#de9765", "#904633", Math.PI);
  lanes(kit, solids);
  terrace(kit, solids);
  market(kit, solids);
  scooter(kit, solids, 5.62, 2.47, "#da4930");
  scooter(kit, solids, -2.18, -5.7, "#577c76");
  overhead(kit);
  for (const [x, z, h, lean] of [
    [4.88, 7.35, 7.13, -0.66],
    [5, -10, 7.9, -0.94],
    [-11.85, -4.9, 8, 0.5],
    [-9.72, 18.34, 8.2, -0.77],
    [15, -12, 8.4, 0.88],
    [17.4, 12.5, 8.3, -0.71],
    [-16, 7, 8.68, -1.1],
  ])
    palm(x, z, h, lean);
  for (const [x, z, h, s] of [
    [7.53, -4.36, 4.84, 1.34],
    [-5.34, -4.8, 4.96, 1.11],
    [-4.42, -12.85, 5.1, 1.65],
    [5.5, -13.17, 5.3, 1.12],
    [-12.4, 8.8, 5.13, 1.26],
    [-11.86, 16.14, 5.72, 1.3],
    [17.76, 14.21, 3.24, 0.93],
    [-17.5, -5.56, 5.4, 1.62],
    [17.57, 3.49, 5.23, 1.63],
  ])
    tree(x, z, h, s);
  for (const [x, y, z, s, a] of [
    [-5.37, 3.62, 5.1, 0.91, east],
    [-4.44, 1.28, -6, 1.27, east],
    [7.66, 3.59, -7.6, 1.15, 0],
    [-2.17, 3.45, -11.7, 0.85, 0],
    [13.57, 4.15, 15.06, 0.93, east],
    [-14.2, 1.36, 8.68, 1.35, 0],
  ])
    bougainvillea(x, y, z, s, a);
  for (const [x, z, s] of [
    [-4.65, 6.33, 1.22],
    [-4.56, -0.83, 0.84],
    [4.57, 0.41, 1.15],
    [8.54, -4, 1.25],
    [8.56, -8, 0.96],
    [-10, -10, 1.2],
    [-4.87, 9.76, 0.7],
    [-3.88, -5, 1.18],
    [-1.27, -11, 1.2],
    [3.35, -10.89, 1.33],
  ])
    planter(x, z, s);
  for (let i = 0; i < 19; i++) {
    const a = (2 * Math.PI * i) / 19;
    kit.bush(
      i % 2 ? "#669890" : "#699a82",
      Math.cos(a) * 61,
      2,
      Math.sin(a) * 61,
      18,
      9 + (i % 7),
      15,
      0,
      a,
    );
  }
  for (const x of [-2.74, 2.74]) {
    kit.cube("#a34e36", x, 1.81, 18.97, 0.44, 3.62, 0.49);
    kit.cube(cream, x, 3.59, 18.97, 0.63, 0.18, 0.66);
    kit.cube(teal, x, 0.38, 18.97, 0.58, 0.76, 0.61);
    kit.stamp(taper, "#dc743a", x, 3.83, 18.97, 0.51, 0.32, 0.52);
    for (let j = 0; j < 5; j++)
      kit.cube("#f2cb91", x, 0.96 + j * 0.47, 18.97, 0.46, 0.047, 0.51);
  }
  kit.cube(teal, 0, 2.99, 18.97, 5.49, 0.91, 0.32);
  kit.cube(cream, 0, 3.47, 18.97, 5.68, 0.127, 0.42);
  for (let i = 0; i < 36; i++)
    kit.cube(
      reds[i % 4],
      (i - 17.5) * 0.169,
      3.61,
      18.97,
      0.17,
      0.14,
      0.91,
      -0.24,
    );
  for (const x of [-6.2, 6.2]) bougainvillea(x, 2.08, 19.25, 2.6);
  for (const [x, z] of [
    [-3, 4],
    [-4, 0],
    [5, -6],
    [-8, -12],
    [spots[0].x, spots[0].z],
  ])
    kit.pool(x, 0.039, z, 0.92, 0.79, 0.58);
  for (const [x, z] of [
    [-4.66, 0.32],
    [-4.66, 5.37],
    [8.8, -6],
    [4.37, 12.06],
    [-1, -11.6],
    [4.61, 4.72],
  ]) {
    kit.pool(x, 0.048, z, 2.68, 2.37, 0.41, true);
  }
  return kit.finish();
}
