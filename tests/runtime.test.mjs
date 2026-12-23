import test from "node:test";
import assert from "node:assert/strict";
import { startWorld } from "../src/runtime.js";
import {
  alleys,
  startAlley,
  alleyPoint,
  fresh,
  groom,
  growth,
  roomAt,
} from "../src/game.ts";

test("simulasi 30 menit, kamera, input, jeda dan anggaran geometri", (t) => {
  const g = fresh("Oyen", "Jingga");
  let frame,
    camera,
    scene,
    mode = "play",
    time = 0;
  const canvas = Object.assign(new EventTarget(), {
    clientWidth: 1280,
    clientHeight: 720,
  });
  const ctx = { fillRect() {}, strokeRect() {}, fillText() {} };
  const globals = {
    document: Object.assign(new EventTarget(), {
      createElement: () => ({ getContext: () => ctx }),
    }),
    window: new EventTarget(),
    devicePixelRatio: 1,
    requestAnimationFrame: (fn) => {
      frame = fn;
      return 1;
    },
    cancelAnimationFrame() {},
  };
  let stop;
  t.after(() => stop?.());
  for (const [key, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    globalThis[key] = value;
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    });
  }
  // Exercise the real scene and simulation without a GPU. This does not measure FPS.
  const renderer = {
    shadowMap: {},
    info: { render: {} },
    setSize() {},
    setPixelRatio() {},
    dispose() {},
    render(world, cam) {
      scene = world;
      camera = cam;
    },
  };
  const settings = { quality: "Rendah", distance: 4.5 };
  stop = startWorld(
    canvas,
    {
      settings: () => settings,
      game: () => g,
      mode: () => mode,
      update() {},
      notify() {},
      groom,
    },
    renderer,
  );
  const run = (n) => {
    for (let i = 0; i < n; i++) frame((time += 1000 / 60));
  };
  const press = (code, type = "keydown") =>
    window.dispatchEvent(Object.assign(new Event(type), { code }));
  run(2);
  let meshes = 0,
    triangles = 0;
  scene.traverseVisible((o) => {
    if (!o.isMesh) return;
    meshes++;
    triangles +=
      (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3;
    o.geometry.computeBoundingSphere();
    assert.ok(Number.isFinite(o.geometry.boundingSphere.radius));
  });
  t.diagnostic(JSON.stringify({ meshes, triangles }));
  assert.ok(meshes < 100 && triangles <= 150000);
  press("KeyW");
  run(60);
  press("KeyW", "keyup");
  assert.ok(Math.abs(g.x - (startAlley.x + 3.2)) < 0.001);
  press("Space");
  run(20);
  assert.ok(g.y > 1);
  run(60);
  assert.equal(g.y, 0);
  const z = g.z;
  press("KeyC");
  run(1);
  assert.equal(camera.position.z, z);
  press("KeyC");
  run(1);
  assert.equal(camera.position.y, 15);
  press("KeyC");
  run(1);
  assert.equal(g.z, z);
  mode = "pause";
  const saved = structuredClone(g);
  run(60);
  assert.deepEqual(g, saved);
  mode = "play";
  run(1);
  press("KeyG");
  run(125);
  assert.ok(g.needs.hygiene > 89);
  // Starting alley. A doorway is open even though a solid roof is overhead.
  Object.assign(g, { ...alleyPoint(startAlley, 0, 0), y: 0 });
  press("KeyD");
  run(60);
  press("KeyD", "keyup");
  assert.ok(Math.abs(g.z - (startAlley.z + 3.2)) < 0.001);
  assert.equal(g.y, 0);
  press("KeyA");
  run(12);
  press("KeyA", "keyup");
  press("KeyW");
  run(60);
  press("KeyW", "keyup");
  assert.ok(g.x > startAlley.x + 2.3 && g.x < startAlley.x + 2.6);
  Object.assign(g, { ...alleyPoint(startAlley, 0, -2), y: 0 });
  run(2);
  for (const height of [0.96, 2.45, 3.8432]) {
    press("Space");
    run(36);
    press("Space", "keyup");
    assert.ok(
      Math.abs(g.y - height) < 0.01,
      "expected " + height + ", got " + [g.x, g.y, g.z],
    );
  }
  const side = g.z > startAlley.z ? "KeyD" : "KeyA";
  press(side);
  run(31);
  press(side, "keyup");
  assert.ok(g.y > 4.39);
  for (const a of alleys) {
    for (const sign of [-1, 1]) {
      Object.assign(g, { x: a.x, y: 0, z: a.z });
      run(2);
      const input = a.east
        ? sign < 0
          ? "KeyA"
          : "KeyD"
        : sign < 0
          ? "KeyS"
          : "KeyW";
      press(input);
      run(59);
      press(input, "keyup");
      assert.ok(roomAt(g.x, g.y, g.z), "door at " + [a.x, a.z, sign]);
      assert.equal(g.y, 0);
    }
  }
  // A continuous path from the cardboard box to the main street, with both
  // sides of that street clear of houses and the wooden climbing crates.
  Object.assign(g, { x: startAlley.x, z: startAlley.z, y: 0 });
  run(2);
  press("KeyW");
  run(151);
  press("KeyW", "keyup");
  assert.ok(Math.abs(g.x) < 0.06);
  for (const x of [-2.8, 0, 2.8]) {
    Object.assign(g, { x, y: 0, z: 17 });
    run(2);
    press("KeyA");
    run(195);
    press("KeyA", "keyup");
    assert.ok(Math.abs(g.z - 6.6) < 0.01, "clear street at x=" + x);
    assert.equal(g.y, 0);
  }
  Object.assign(g, { x: 0, z: 20, y: 0 });
  run(2);
  press("KeyD");
  run(120);
  press("KeyD", "keyup");
  assert.ok(g.z > 26);
  const before = g.time;
  run(108000);
  assert.ok(Math.abs(g.time - before - 1800) < 0.001);
  assert.ok(camera.position.toArray().every(Number.isFinite));
  g.time = 5 * 1440;
  run(1);
  assert.equal(growth(g).stage, "Remaja");
  g.time = 12 * 1440;
  run(1);
  assert.equal(growth(g).stage, "Dewasa");
});
