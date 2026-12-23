import { createTail } from "./motion.js";
import { buildScenery } from "./scenery.js";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { spots, startAlley } from "./game.ts";

const materials = new Map();
const box = new T.BoxGeometry(),
  ball = new T.SphereGeometry(1, 10, 7),
  cylinder = new T.CylinderGeometry(1, 0.84, 1, 10);
function shape(parent, geo, color, x, y, z, w, h, d) {
  const key = color.isColor ? color.getHex() : color;
  if (!materials.has(key))
    materials.set(
      key,
      new T.MeshStandardMaterial({ color, flatShading: true, roughness: 0.93 }),
    );
  const m = new T.Mesh(geo, materials.get(key));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  parent.add(m);
  return m;
}
const cube = (...args) => shape(args[0], box, ...args.slice(1));
const detailBall = new T.SphereGeometry(1, 20, 14);
const oval = (...args) =>
  shape(args[0], args[5] > 0.32 ? detailBall : ball, ...args.slice(1));
// Bake local transforms and linear vertex colors once per rigid part or district.
const painted = new T.MeshLambertMaterial({ vertexColors: true });
function compact(group, tiled = false) {
  const cells = new Map();
  for (const part of group.children) {
    const key = tiled
      ? Math.floor(part.position.x / 30) +
        "," +
        Math.floor(part.position.z / 30)
      : "part";
    const geometry = part.geometry.index
      ? part.geometry.toNonIndexed()
      : part.geometry.clone();
    part.updateMatrix();
    geometry.applyMatrix4(part.matrix);
    const colors = new Float32Array(geometry.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3)
      part.material.color.toArray(colors, i);
    geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
    geometry.deleteAttribute("uv");
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(geometry);
  }
  group.clear();
  for (const parts of cells.values()) {
    const mesh = new T.Mesh(mergeGeometries(parts), painted);
    mesh.castShadow = tiled;
    mesh.receiveShadow = true;
    group.add(mesh);
    parts.forEach((part) => part.dispose());
  }
}
// Markings follow the ellipsoid surface, so the coat reads as a single volume.
function marking(parent, color, center, radii, long, lat, halfWidth, length) {
  const points = [];
  const [x, y, z] = center,
    [w, h, d] = radii.map((r) => r + 0.007);
  const ring = (angle, elevation) => [
    x + w * Math.cos(elevation) * Math.sin(angle),
    y + h * Math.sin(elevation),
    z + d * Math.cos(elevation) * Math.cos(angle),
  ];
  for (let i = 0; i < 10; i++) {
    const t = i / 9,
      angle = lat + length * t;
    const span = halfWidth * Math.sin(Math.PI * (0.008 + 0.984 * t)) ** 0.62;
    points.push(...ring(long - span, angle), ...ring(long + span, angle));
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  const indices = [];
  for (let i = 0; i < 18; i += 2)
    indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
  geometry.setIndex(indices);
  const normals = [];
  for (let i = 0; i < points.length; i += 3) {
    const n = new T.Vector3(
      (points[i] - x) / (w * w),
      (points[i + 1] - y) / (h * h),
      (points[i + 2] - z) / (d * d),
    ).normalize();
    normals.push(n.x, n.y, n.z);
  }
  geometry.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  shape(parent, geometry, color, 0, 0, 0, 1, 1, 1);
}
function ear(head, side, fur, lining) {
  const vertices = [
    [0.095, 1.258, 0.39],
    [0.477, 1.097, 0.34],
    [0.417, 1.527, 0.19],
    [0.23, 1.165, 0.032],
    [0.206, 1.259, 0.394],
    [0.422, 1.175, 0.365],
    [0.397, 1.438, 0.259],
  ].flatMap(([x, y, z]) => [x * side, y, z]);
  for (const [color, faces] of [
    [fur, [0, 1, 2, 0, 3, 1, 1, 3, 2, 2, 3, 0]],
    [lining, [4, 5, 6]],
  ]) {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.setIndex(side === 1 ? faces : faces.reverse());
    geo.computeVertexNormals();
    shape(head, geo, color, 0, 0, 0, 1, 1, 1);
  }
}
function stroke(parent, color, points, width) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  shape(
    parent,
    new T.TubeGeometry(curve, 6, width, 4, false),
    color,
    0,
    0,
    0,
    1,
    1,
    1,
  );
}

// Cross-sections from the rump to the shoulders. The abdomen tucks up
// toward the hips while the chest drops between the forelegs.
function torso(body, fur, stripe, cream) {
  const sections = [
    [-0.746, 0.69, 0.034, 0.061],
    [-0.693, 0.684, 0.151, 0.159],
    [-0.559, 0.682, 0.209, 0.216],
    [-0.425, 0.678, 0.213, 0.224],
    [-0.289, 0.674, 0.181, 0.206],
    [-0.138, 0.664, 0.164, 0.193],
    [0.028, 0.653, 0.193, 0.229],
    [0.195, 0.65, 0.219, 0.263],
    [0.333, 0.656, 0.205, 0.267],
    [0.452, 0.674, 0.162, 0.219],
    [0.514, 0.694, 0.089, 0.147],
    [0.53, 0.703, 0.02, 0.045],
  ];
  const sides = 24;
  const skin = new T.BufferGeometry(),
    vertices = [],
    triangles = [];
  for (const [z, y, w, h] of sections) {
    for (let j = 0; j < sides; j++) {
      const a = (j * Math.PI * 2) / sides;
      vertices.push(w * Math.sin(a), y + h * Math.cos(a), z);
    }
  }
  for (let i = 0; i < sections.length - 1; i++)
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j,
        b = i * sides + ((j + 1) % sides);
      triangles.push(a, a + sides, b, b, a + sides, b + sides);
    }
  for (let i = 1; i < sides - 1; i++) triangles.push(0, i, i + 1);
  skin.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  skin.setIndex(triangles);
  skin.computeVertexNormals();
  shape(body, skin, fur, 0, 0, 0, 1, 1, 1);
  for (const i of [2, 4, 6, 7]) {
    const [z, y, w, h] = sections[i];
    const band = shape(
      body,
      new T.TorusGeometry(1, 0.052, 5, 18, Math.PI * 0.83),
      stripe,
      0,
      y,
      z,
      w,
      h,
      0.42,
    );
    band.rotation.z = Math.PI * 0.085;
  }
  oval(body, fur, 0, 0.819, 0.418, 0.155, 0.299, 0.19).rotation.x = 0.49;
  oval(body, cream, 0, 0.722, 0.495, 0.139, 0.267, 0.121).rotation.x = 0.39;
}
export function cat(color) {
  const root = new T.Group(),
    body = new T.Group(),
    head = new T.Group(),
    pose = new T.Group(),
    eyes = new T.Group(),
    ears = new T.Group();
  const cream = "#fff2d6",
    ink = "#271c27",
    stripe = new T.Color(color).multiplyScalar(0.425);
  root.add(pose);
  pose.add(body, head);
  torso(body, color, stripe, cream);
  compact(body);
  const center = [0, 0.965, 0.31],
    radii = [0.487, 0.406, 0.381];
  oval(head, color, ...center, ...radii);
  for (const side of [-1, 1]) {
    ear(ears, side, color, "#fa9283");
    marking(head, stripe, center, radii, side * 2.36, -0.18, 0.097, 0.83);
    marking(head, stripe, center, radii, side * 2.07, -0.27, 0.066, 0.59);
    marking(head, stripe, center, radii, side * 1.22, -0.24, 0.13, 0.121);
    marking(head, stripe, center, radii, side * 1.31, -0.04, 0.15, 0.111);
    marking(head, stripe, center, radii, 0.38 * side, 0.649, 0.117, 0.64);
    oval(eyes, "#ffe4b4", side * 0.205, 0.959, 0.637, 0.112, 0.137, 0.046);
    oval(eyes, ink, side * 0.205, 0.977, 0.651, 0.098, 0.123, 0.052);
    oval(eyes, "#80503b", side * 0.205, 0.948, 0.68, 0.08, 0.082, 0.029);
    oval(eyes, ink, side * 0.205, 0.986, 0.688, 0.064, 0.091, 0.033);
    oval(
      eyes,
      "#fffdef",
      side * 0.205 - 0.027,
      1.032,
      0.714,
      0.027,
      0.03,
      0.014,
    );
    oval(
      eyes,
      "#ffedcb",
      side * 0.205 + 0.032,
      0.952,
      0.717,
      0.012,
      0.013,
      0.007,
    );
    oval(head, cream, side * 0.078, 0.839, 0.645, 0.13, 0.088, 0.066);
    stroke(
      head,
      "#6f3a31",
      [
        [0, 0.841, 0.709],
        [0.041 * side, 0.807, 0.708],
        [0.089 * side, 0.821, 0.707],
      ],
      0.0075,
    );
    for (let i = 0; i < 3; i++) {
      stroke(
        head,
        "#644133",
        [
          [side * 0.174, 0.84 - i * 0.029, 0.665],
          [side * 0.373, 0.85 - i * 0.052, 0.622],
          [side * (0.606 - i * 0.023), 0.879 - i * 0.084, 0.549],
        ],
        0.0055,
      );
    }
  }
  marking(head, stripe, center, radii, 0, 0.551, 0.128, 0.964);
  for (const i of [-1, 0, 1])
    marking(
      head,
      stripe,
      center,
      radii,
      Math.PI + i * 0.399,
      0.294 + Math.abs(i) * 0.17,
      0.145,
      1.22 - Math.abs(i) * 0.37,
    );
  oval(head, "#a7514d", 0, 0.884, 0.71, 0.053, 0.034, 0.028);
  oval(head, "#ffac94", -0.012, 0.896, 0.733, 0.021, 0.009, 0.006);
  compact(head);
  head.children[0].geometry.translate(0, -0.94, -0.31);
  head.position.set(0, 1.023, 0.546);
  head.scale.set(0.643, 0.689, 0.742);
  compact(ears);
  ears.children[0].geometry.translate(0, -1.14, -0.26);
  ears.position.set(0, 0.2, -0.05);
  head.add(ears);
  compact(eyes);
  eyes.children[0].geometry.translate(0, -0.97, -0.31);
  eyes.position.y = 0.03;
  const tongue = oval(head, "#ef7882", 0, -0.151, 0.394, 0.046, 0.07, 0.016);
  head.add(eyes);
  const legs = [],
    knees = [];
  for (const x of [-0.126, 0.126])
    for (const z of [-0.506, 0.336]) {
      const leg = new T.Group(),
        back = z < 0;
      leg.position.set(x, 0.627, z);
      const knee = new T.Group();
      pose.add(leg);
      oval(
        leg,
        color,
        0,
        -0.099,
        0,
        back ? 0.112 : 0.087,
        0.243,
        back ? 0.135 : 0.107,
      );
      oval(leg, color, 0, -0.243, 0, 0.076, 0.142, 0.076);
      compact(leg);
      knee.position.y = -0.325;
      oval(knee, color, 0, -0.117, 0, 0.061, 0.188, 0.064);
      oval(knee, cream, 0, -0.207, 0, 0.068, 0.081, 0.066);
      oval(knee, cream, 0, -0.248, 0.04, 0.077, 0.062, 0.108);
      compact(knee);
      leg.add(knee);
      legs.push(leg);
      knees.push(knee);
    }
  const tail = createTail(color, stripe, cream, painted);
  pose.add(tail);
  return { root, pose, body, head, legs, knees, tail, eyes, ears, tongue };
}
function shopkeeper() {
  const root = new T.Group();
  const skin = "#c68760",
    hair = "#402e34",
    shirt = "#23857e",
    linen = "#ffcf89";
  shape(root, cylinder, "#245567", 0, 0.55, 0, 0.339, 0.87, 0.304).rotation.x =
    Math.PI;
  oval(root, shirt, 0, 1.18, 0, 0.352, 0.445, 0.285);
  oval(root, skin, 0, 1.628, 0, 0.118, 0.184, 0.139);
  oval(root, skin, 0, 1.854, 0.018, 0.286, 0.317, 0.267);
  oval(root, hair, 0, 1.974, -0.048, 0.314, 0.277, 0.296);
  oval(root, hair, 0, 2.212, -0.192, 0.176, 0.172, 0.173);
  oval(root, "#e77b59", 0, 2.139, -0.166, 0.167, 0.062, 0.162);
  oval(root, hair, -0.106, 2.028, 0.164, 0.201, 0.079, 0.111).rotation.z = 0.37;
  oval(root, hair, 0.142, 2.017, 0.154, 0.149, 0.076, 0.106).rotation.z = -0.53;
  for (const side of [-1, 1]) {
    oval(root, hair, side * 0.105, 1.869, 0.266, 0.025, 0.037, 0.016);
    oval(
      root,
      "#ffe3b4",
      side * 0.105 - 0.005,
      1.879,
      0.281,
      0.008,
      0.009,
      0.006,
    );
    oval(root, "#e88065", side * 0.151, 1.796, 0.233, 0.044, 0.021, 0.018);
    oval(root, skin, side * 0.272, 1.825, -0.012, 0.052, 0.074, 0.067);
    oval(root, "#ffcb5a", side * 0.286, 1.752, 0.023, 0.021, 0.035, 0.027);
    oval(root, shirt, side * 0.32, 1.302, 0, 0.126, 0.233, 0.141).rotation.z =
      side * 0.24;
    oval(
      root,
      skin,
      side * 0.376,
      1.03,
      0.078,
      0.083,
      0.212,
      0.092,
    ).rotation.x = -0.39;
    oval(root, skin, side * 0.348, 0.866, 0.153, 0.081, 0.104, 0.078);
    oval(root, hair, side * 0.157, 0.106, 0.045, 0.121, 0.096, 0.199);
    stroke(
      root,
      linen,
      [
        [side * 0.145, 1.298, 0.26],
        [side * 0.176, 1.495, 0.187],
        [side * 0.184, 1.559, 0.044],
      ],
      0.031,
    );
  }
  stroke(
    root,
    "#793f37",
    [
      [-0.062, 1.759, 0.266],
      [0, 1.741, 0.274],
      [0.062, 1.759, 0.266],
    ],
    0.009,
  );
  cube(root, linen, 0, 0.941, 0.285, 0.455, 0.84, 0.048);
  cube(root, "#df8551", 0, 0.81, 0.32, 0.271, 0.185, 0.019);
  cube(root, "#fff0c2", 0, 0.88, 0.335, 0.281, 0.025, 0.012);
  cube(root, "#e07745", 0, 0.61, 0.318, 0.457, 0.037, 0.018);
  compact(root);
  return root;
}

export function buildWorld(scene) {
  const land = new T.Group(),
    solids = [],
    actors = new Map(),
    neighbors = new Map(),
    supplies = new Map(),
    lamps = new T.Group();
  scene.add(lamps);
  scene.add(land);
  const lighting = buildScenery(scene, solids);
  const glow = new T.MeshBasicMaterial({ color: 0xffda84 });
  for (const [x, z] of [
    [-4.66, 0.32],
    [-4.66, 5.37],
    [8.8, -6],
    [4.37, 12.06],
  ]) {
    if (x > 0) cube(land, "#624734", x, 1.4, z, 0.08, 2.8, 0.08);
    const lantern = shape(
      lamps,
      cylinder,
      "#ffdc90",
      x,
      2.63,
      z,
      0.165,
      0.38,
      0.165,
    );
    lantern.material = glow;
    for (const height of [2.42, 2.85])
      cube(land, "#613d2c", x, height, z, 0.42, 0.072, 0.42);
    for (const side of [-1, 1])
      cube(
        land,
        "#72372c",
        x + side * 0.144,
        2.63,
        z + 0.09,
        0.024,
        0.42,
        0.024,
      );
  }
  for (const p of spots) {
    if (p.kind === "friend" || p.kind === "rival") {
      const animal =
        p.id === "sari" ? null : cat(p.id === "abu" ? "#808a91" : "#bd865a");
      const root = animal?.root ?? shopkeeper();
      if (animal) {
        neighbors.set(p.id, animal);
        root.scale.setScalar(p.id === "abu" ? 0.81 : 0.72);
      }
      scene.add(root);
      actors.set(p.id, root);
      continue;
    }
    if (p.kind === "den") {
      if (p.id !== "box") continue;
      const carton = new T.Group();
      cube(carton, "#bb9065", 0, 0.07, 0, 1.7, 0.14, 1.38);
      for (const s of [-1, 1])
        cube(carton, "#bd9164", s * 0.83, 0.24, 0, 0.08, 0.46, 1.38);
      cube(carton, "#c69b6f", 0, 0.26, 0.66, 1.7, 0.52, 0.09);
      cube(carton, "#f7c386", 0, 0.272, 0.711, 0.26, 0.513, 0.014);
      cube(carton, "#558a84", 0, 0.13, 0, 1.54, 0.088, 1.21);
      for (let i = 0; i < 6; i++)
        cube(carton, "#fff1c5", 0, 0.18, -0.5 + i * 0.19, 1.5, 0.014, 0.039);
      for (const side of [-1, 1]) {
        cube(
          carton,
          "#edb778",
          0.983 * side,
          0.415,
          0,
          0.33,
          0.045,
          1.3,
        ).rotation.z = -side * 0.34;
        cube(
          carton,
          "#714730",
          0.49 + side * 0.074,
          0.262,
          0.715,
          0.028,
          0.136,
          0.023,
        );
        shape(
          carton,
          new T.ConeGeometry(0.067, 0.085, 4),
          "#714730",
          0.49 + side * 0.074,
          0.368,
          0.715,
          0.99,
          1,
          0.3,
        );
      }
      cube(carton, "#714730", 0.49, 0.183, 0.715, 0.24, 0.034, 0.023);
      cube(carton, "#f9dfb4", -0.51, 0.29, 0.715, 0.44, 0.238, 0.024);
      for (let i = 0; i < 5; i++)
        cube(
          carton,
          "#694934",
          -0.644 + i * 0.055,
          0.288,
          0.732,
          i % 2 ? 0.036 : 0.02,
          0.153,
          0.014,
        );
      carton.position.set(p.x, 0, p.z);
      carton.rotation.y = startAlley.east ? -Math.PI / 2 : 0;
      carton.updateMatrix();
      for (const part of [...carton.children]) {
        part.applyMatrix4(carton.matrix);
        land.add(part);
      }
    } else {
      shape(
        land,
        cylinder,
        p.kind === "food" ? "#b56d4a" : "#4c8089",
        p.x,
        (p.y ?? 0) + 0.12,
        p.z,
        0.57,
        0.23,
        0.57,
      );
      const rim = shape(
        land,
        new T.TorusGeometry(0.533, 0.046, 6, 18),
        p.kind === "water" ? "#9adada" : "#f4c783",
        p.x,
        (p.y ?? 0) + 0.233,
        p.z,
        1,
        1,
        1,
      );
      rim.rotation.x = Math.PI / 2;
      const filling = new T.Group();
      if (p.id === "fish" || p.id === "roof") {
        oval(filling, "#62939d", -0.07, 0.052, 0, 0.31, 0.118, 0.164);
        oval(filling, "#e6dca3", -0.07, 0.107, 0, 0.24, 0.081, 0.09);
        shape(
          filling,
          new T.ConeGeometry(0.138, 0.2, 4),
          "#4b7d88",
          0.32,
          0.053,
          0,
          1,
          1,
          1,
        ).rotation.z = Math.PI / 2;
        oval(filling, "#252830", -0.239, 0.139, 0.054, 0.032, 0.032, 0.032);
      } else if (p.kind === "food") {
        oval(filling, "#fff3d2", 0, 0, 0, 0.462, 0.163, 0.44);
        for (let i = 0; i < 6; i++)
          shape(
            filling,
            new T.IcosahedronGeometry(1, 0),
            i % 2 ? "#c7783b" : "#92a73c",
            Math.sin(i * 2.4) * 0.19,
            0.153,
            Math.cos(i * 2.4) * 0.18,
            0.092,
            0.056,
            0.078,
          );
      } else {
        oval(filling, "#57c8dc", 0, 0, 0, 0.482, 0.031, 0.48);
        oval(filling, "#dcfffa", -0.19, 0.024, 0.125, 0.119, 0.012, 0.036);
      }
      compact(filling);
      filling.position.set(p.x, (p.y ?? 0) + 0.23, p.z);
      scene.add(filling);
      supplies.set(p.id, filling);
    }
  }
  compact(land, true);
  return { solids, actors, neighbors, supplies, lamps, lighting };
}
