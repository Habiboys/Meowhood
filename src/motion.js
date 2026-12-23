import * as T from "three";

const { sin, cos, PI } = Math;
const { damp, smoothstep, clamp } = T.MathUtils;

// Build once, then bend the centreline with a wave travelling towards the tip.
// Each ring uses the local tangent, so the tail keeps its length and thickness.
const rings = 24,
  sides = 8;
const ring = Array.from({ length: sides }, (_, i) => [
  cos((i * 2 * PI) / sides),
  sin((i * 2 * PI) / sides),
]);
export function createTail(color, stripe, cream, material) {
  const geo = new T.BufferGeometry(),
    shades = [],
    index = [];
  const fur = new T.Color(color),
    tip = new T.Color(cream);
  for (let i = 0; i <= rings; i++) {
    for (let j = 0; j < sides; j++) {
      shades.push(...(i > 19 ? tip : i % 6 < 3 ? stripe : fur).toArray());
      const a = i * sides + j,
        b = i * sides + ((j + 1) % sides);
      if (i < rings) index.push(a, b, a + sides, b, b + sides, a + sides);
    }
  }
  for (const name of ["position", "normal"])
    geo.setAttribute(
      name,
      new T.BufferAttribute(new Float32Array(shades.length), 3).setUsage(
        T.DynamicDrawUsage,
      ),
    );
  geo.setAttribute("color", new T.Float32BufferAttribute(shades, 3));
  geo.setIndex(index);
  geo.boundingSphere = new T.Sphere(new T.Vector3(), 1.4);
  const tail = new T.Mesh(geo, material);
  tail.position.set(0, 0.735, -0.641);
  return tail;
}
const tangent = new T.Vector3(),
  right = new T.Vector3(),
  normal = new T.Vector3(),
  origin = new T.Vector3();
function sway(tail, t, speed, lean, low, menu) {
  const { position, normal: n } = tail.geometry.attributes;
  origin.set(0, 0, 0);
  for (let i = 0; i <= rings; i++) {
    const u = i / rings;
    const bend =
      0.37 +
      0.56 * sin(2.22 * t - u * 2.9) +
      0.19 * sin(t * 3.9 - 4 * u) -
      lean * 0.79 +
      (menu ? 0.4 : 0);
    const lift =
      0.08 +
      (1.16 - 0.85 * speed - 1.05 * low) * sin(PI * u) +
      0.14 * sin(t * 2.8 - u * 4) -
      0.3 * u ** 6;
    tangent.set(sin(bend) * cos(lift), sin(lift), -cos(bend) * cos(lift));
    right.set(cos(bend), 0, sin(bend));
    normal.crossVectors(tangent, right);
    if (i) origin.addScaledVector(tangent, 1.23 / rings);
    const r = (0.073 - 0.042 * u) * (i === rings ? 0.08 : 1);
    for (let j = 0; j < sides; j++) {
      const c = ring[j][0],
        s = ring[j][1];
      const x = right.x * c + normal.x * s,
        y = normal.y * s,
        z = right.z * c + normal.z * s;
      const k = i * sides + j;
      position.setXYZ(k, origin.x + x * r, origin.y + y * r, origin.z + z * r);
      n.setXYZ(k, x, y, z);
    }
  }
  position.needsUpdate = n.needsUpdate = true;
}
const duration = {
  wash: 3.4,
  roll: 3.6,
  stretch: 2.9,
  sniff: 2.6,
  watch: 2.8,
  sit: 4.4,
};
const options = Object.keys(duration);
// A small pool of short-lived dust puffs shares one draw call.
export function pawDust(scene) {
  const slots = Array.from({ length: 18 }, () => ({ age: 1 }));
  const dust = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshBasicMaterial({
      color: "#d2bda1",
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
    slots.length,
  );
  dust.instanceMatrix.setUsage(T.DynamicDrawUsage);
  dust.frustumCulled = false;
  dust.visible = false;
  const matrix = new T.Matrix4();
  scene.add(dust);
  let cursor = 0,
    lastStep = -1;
  return function update(g, dt, phase, running, landing, enabled) {
    if (!enabled || !g) {
      if (dust.visible) for (const p of slots) p.age = 1;
      dust.visible = false;
      return;
    }
    const step = Math.floor(phase / PI);
    const count = landing ? 7 : running && step !== lastStep ? 2 : 0;
    lastStep = step;
    if (!dust.visible && !count) return;
    for (let i = 0; i < count; i++) {
      const p = slots[cursor++ % slots.length];
      const a = landing
        ? (2 * PI * i) / count
        : g.angle + PI + (step % 2 ? 1 : -1) * (0.33 + 0.22 * i);
      p.age = 0;
      p.dx = sin(a);
      p.dz = cos(a);
      p.x = g.x + p.dx * 0.24;
      p.z = g.z + p.dz * 0.24;
      p.y = g.y + 0.075;
    }
    dust.count = 0;
    for (const p of slots) {
      if (p.age >= 1) continue;
      const v = p.age;
      const size = (0.062 + 0.085 * v) * (1 - v * v);
      matrix
        .makeScale(size, size * 0.7, size)
        .setPosition(
          p.x + p.dx * v * 0.31,
          p.y + v * 0.145,
          p.z + p.dz * v * 0.31,
        );
      dust.setMatrixAt(dust.count++, matrix);
      p.age += dt * 3.15;
    }
    dust.visible = dust.count > 0;
    dust.instanceMatrix.needsUpdate = true;
  };
}
export function motion(random = Math.random) {
  return {
    random,
    next: 2.5 + random() * 2,
    elapsed: 0,
    idle: "",
    weight: 0,
    lean: 0,
    land: 0,
    meow: 0,
    climb: 0,
  };
}
export function animateCat(
  a,
  m,
  dt,
  t,
  phase,
  stride,
  air,
  turn,
  vy,
  grooming,
  menu = false,
) {
  const still =
    stride < 0.035 && air < 0.02 && !grooming && !menu && m.climb < 0.01;
  if (still) {
    m.next -= dt;
    if (m.next <= 0 && m.weight < 0.001) {
      const choices = options.filter((name) => name !== m.idle);
      m.idle = choices[Math.floor(m.random() * choices.length)];
      m.next = duration[m.idle] + 2 + m.random() * 4;
      m.elapsed = 0;
    }
    m.elapsed += dt;
  } else m.next = 2.3;
  const span = duration[m.idle] || 0;
  const progress = span ? clamp(m.elapsed / span, 0, 1) : 0;
  const envelope =
    smoothstep(progress, 0, 0.23) * (1 - smoothstep(progress, 0.76, 1));
  m.weight = still ? envelope : damp(m.weight, 0, 16, dt);
  if (!still) m.elapsed = 10;
  const idle = (name) => (m.idle === name ? m.weight : 0);
  const wash = Math.max(
    idle("wash"),
    smoothstep(grooming, 0, 0.27) * (1 - smoothstep(grooming, 1.65, 2)),
  );
  // Lick the lifted paw first, then sweep it up the cheek.
  const washTime = grooming ? 2 - grooming : m.elapsed;
  const wipe =
    wash *
    smoothstep(washTime, 0.62, 0.96) *
    (1 - smoothstep(washTime, 1.32, 1.62));
  const stretch = idle("stretch"),
    sniff = idle("sniff"),
    watch = idle("watch");
  const sit = idle("sit"),
    roll = idle("roll"),
    tilt = roll * (2.83 + 0.35 * sin(5.9 * t));
  m.lean = damp(m.lean, clamp(turn, -1, 1), 9, dt);
  m.land = damp(m.land, 0, 11, dt);
  m.meow = Math.max(0, m.meow - dt);
  const call = sin((PI * m.meow) / 0.46);
  const run = smoothstep(stride, 0.75, 1);
  const climb = m.climb;
  const bob = 0.035 * stride * (1 - cos(phase * 2)) + 0.033 * run * sin(phase);
  const breath = sin(t * 2.6) * 0.012 * (1 - stride);
  const slump =
    0.11 * m.land + 0.116 * wash + 0.147 * sniff + 0.19 * stretch + 0.147 * sit;
  const slope =
    stretch * 0.36 +
    0.18 * sniff -
    0.1 * wash -
    0.32 * sit -
    0.19 * air * clamp(vy / 5, -1, 1) -
    0.56 * climb;
  const bank = tilt + 0.035 * stride * sin(phase) + m.lean * 0.115;
  // Rotate around the spine rather than around the paws.
  a.pose.rotation.set(slope, 0, bank, "ZXY");
  a.pose.position.set(
    0.655 * sin(bank) * cos(slope),
    0.65 + bob - slump - 0.31 * roll - 0.65 * cos(bank) * cos(slope),
    -0.65 * sin(slope),
  );
  a.body.scale.set(1 + breath * 0.62, 1 + breath, 1 + 0.047 * run * sin(phase));
  a.head.position.set(
    0.036 * sin(phase) * stride,
    1.023 +
      breath -
      0.39 * roll -
      0.43 * bob -
      0.154 * wash -
      0.185 * sniff -
      0.216 * stretch,
    0.546 + 0.067 * stretch - 0.075 * wash,
  );
  a.head.rotation.set(
    0.035 * sin(phase * 2) * stride -
      0.095 * air +
      (0.46 + 0.137 * sin(t * 10)) * wash +
      0.61 * sniff +
      0.15 * stretch -
      0.28 * call -
      0.13 * watch +
      0.19 * sit,
    (menu ? -0.775 : 0) +
      0.088 * sin(t * 1.44) * (1 - stride) +
      0.48 * watch * sin(t * 2) -
      0.17 * wash +
      0.31 * m.lean,
    -0.11 * m.lean + 0.21 * wash + 0.17 * watch - 0.08 * roll,
  );
  const flick = smoothstep(sin(3.14 * t + 0.81 * sin(t)), 0.93, 1);
  a.ears.rotation.x = 0.17 * flick - 0.32 * run - 0.13 * air - 0.13 * roll;
  a.eyes.scale.y =
    1 -
    0.96 *
      Math.max(
        smoothstep(sin(t * 1.78 + 0.5 * sin(t)), 0.989, 1),
        wash * 0.8,
        roll * 0.93,
      );
  a.tongue.visible = wash - wipe > 0.22 || call > 0.08;
  a.tongue.scale.y =
    0.02 + 0.046 * Math.max(call, wash * (0.5 + 0.5 * sin(t * 10)));
  a.tail.position.y = 0.735 + breath + 0.13 * sit;
  sway(a.tail, t, stride + air * 0.7, m.lean, roll + wash, menu);
  for (let i = 0; i < 4; i++) {
    const rear = i % 2 === 0,
      side = i < 2 ? -1 : 1;
    const step =
      phase +
      (rear ? PI + 0.32 : 0) +
      (side < 0 ? 0 : PI) -
      run * (side < 0 ? 2.44 : 0);
    const lift = Math.max(0, cos(step));
    const paw = i === 3 ? wash : 0;
    const reach = sin(step) * (0.281 + 0.099 * run) * stride;
    const forward =
      reach +
      (rear ? -0.03 : 0.023) +
      (rear ? -0.21 : 0.29) * air +
      stretch * (rear ? -0.1 : 0.27) +
      0.49 * paw +
      0.07 * wipe +
      0.097 * sit +
      0.12 * roll * sin(i + t * 7) +
      climb * (rear ? -0.12 : 0.3);
    const down =
      0.54 -
      slump +
      (rear ? 0.43 : -0.31) * slope +
      0.65 * (1 - cos(m.lean * 0.115)) +
      0.11 * side * sin(bank) -
      0.151 * lift * stride -
      0.158 * air -
      0.35 * roll -
      0.49 * paw -
      0.205 * wipe -
      0.136 * climb;
    // Two-link inverse kinematics, with opposite elbow and hock bends.
    const length = clamp(Math.hypot(forward, down), 0.084, 0.572);
    const bend =
      (rear ? -1 : 1) *
      Math.acos(
        clamp(
          (length * length - 0.325 ** 2 - 0.248 ** 2) / (2 * 0.325 * 0.248),
          -1,
          1,
        ),
      );
    const knee = Math.atan2(0.248 * sin(bend), 0.325 + 0.248 * cos(bend));
    const leg = a.legs[i];
    leg.rotation.x = Math.atan2(-forward, down) + knee;
    leg.rotation.z =
      side *
      (0.07 * lift * stride +
        0.15 * roll +
        0.18 * wipe +
        (rear ? 0.14 * sit : 0));
    a.knees[i].rotation.x = -bend;
  }
}
