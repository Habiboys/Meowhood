import test from "node:test";
import assert from "node:assert/strict";
import { cat } from "../src/world.js";
import { animateCat, motion } from "../src/motion.js";
import {
  fresh,
  alleyPoint,
  startAlley,
  readSave,
  spots,
  nearby,
  checkpoint,
  interact,
  locate,
  destination,
} from "../src/game.ts";

test("lokasi rumah, ketinggian atap, penanda, serta kompatibilitas snapshot", () => {
  const g = fresh("Mimi", "Abu");
  const old = { ...g };
  delete old.waypoint;
  assert.equal(readSave(old).waypoint, "");
  Object.assign(g, { ...alleyPoint(startAlley, -3.42, 0), waypoint: "roof" });
  const fish = destination(g);
  assert.equal(fish.id, "roof");
  assert.equal(interact(g, fish), "Dekati dulu.");
  g.y = fish.y;
  assert.ok(nearby(g).includes(fish));
  interact(g, fish, "take");
  assert.deepEqual(g.inventory, ["roof"]);
  const bed = spots.find((s) => s.id === "room");
  Object.assign(g, { ...alleyPoint(startAlley, 1.42, 1.8), y: 0 });
  assert.ok(!nearby(g).includes(bed));
  assert.equal(interact(g, bed), "Dekati dulu.");
  Object.assign(g, alleyPoint(startAlley, 3.2, 0));
  interact(g, bed);
  checkpoint(g);
  assert.deepEqual([g.x, g.y, g.z], [bed.x, bed.y, bed.z]);
  Object.assign(g, { x: 26, z: 33 });
  assert.deepEqual(readSave(g), g);
});
test("membagi bekal dan bermain dengan tetangga mengikuti waktu pemulihan", () => {
  const g = fresh("Nori", "Krem");
  const p = spots.find((s) => s.id === "abu");
  function visit() {
    const { x, z } = locate(p, g);
    Object.assign(g, { x, z });
  }
  visit();
  interact(g, p, "play");
  assert.equal(g.needs.energy, 80);
  g.inventory.push("rice", "fish");
  interact(g, p, "share");
  interact(g, p, "share");
  assert.deepEqual(g.inventory, ["fish"]);
  assert.equal(g.trust.abu, 15);
  g.time += 31;
  visit();
  interact(g, p, "play");
  assert.equal(g.needs.energy, 75);
  assert.equal(g.trust.abu, 23);
});
test("pose acak, ayunan ekor, sendi kaki, dan transisi kembali berlari", () => {
  const a = cat("#ef8839");
  for (const [i, expected] of [
    "wash",
    "roll",
    "stretch",
    "sniff",
    "watch",
    "sit",
  ].entries()) {
    const m = motion(() => (i + 0.1) / 6);
    m.next = 0;
    const before = a.tail.geometry.attributes.position.array.slice();
    for (let t = 0; t < 90; t++)
      animateCat(a, m, 1 / 60, t / 60, 0, 0, 0, 0, 0, 0);
    assert.equal(m.idle, expected);
    assert.ok(m.weight > 0.8);
    if (expected === "wash") assert.ok(a.legs[3].rotation.x < -1);
    if (expected === "roll") assert.ok(a.pose.rotation.z > 2);
    assert.notDeepEqual(before, a.tail.geometry.attributes.position.array);
    for (let t = 0; t < 24; t++)
      animateCat(a, m, 1 / 60, (t + 90) / 60, t * 0.2, 1, 0, 0.1, 0, 0);
    assert.ok(m.weight < 0.005);
    assert.notEqual(a.legs[0].rotation.x, a.legs[1].rotation.x);
    a.root.updateMatrixWorld();
    a.root.traverse((o) =>
      assert.ok(o.matrixWorld.elements.every(Number.isFinite)),
    );
  }
});
