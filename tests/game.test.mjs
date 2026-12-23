import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  readSave,
  tick,
  spots,
  locate,
  interact,
  meow,
} from "../src/game.ts";
function go(g, id, action) {
  const p = spots.find((p) => p.id === id);
  Object.assign(g, { x: locate(p, g).x, z: locate(p, g).z });
  return interact(g, p, action);
}
test("hari pertama, cooldown, hadiah sekali, simpan dan muat", () => {
  const g = fresh("Oyen", "Jingga");
  g.distance = 3;
  meow(g);
  go(g, "rice");
  go(g, "rice");
  assert.equal(g.needs.satiety, 67);
  go(g, "bowl");
  const t = g.time;
  go(g, "box");
  assert.equal(g.time, t + 120);
  go(g, "sari");
  go(g, "box", "morning");
  assert.equal(g.quest, 6);
  assert.equal(g.xp, 60);
  go(g, "sari");
  assert.equal(g.xp, 60);
  assert.deepEqual(readSave(JSON.parse(JSON.stringify(g))), g);
});
test("kapasitas dan jarak interaksi dijaga", () => {
  const g = fresh("A", "Abu");
  const p = spots.find((p) => p.id === "rice");
  interact(g, p);
  assert.equal(g.needs.satiety, 55);
  g.inventory = Array(4).fill("fish");
  go(g, "rice", "take");
  assert.equal(g.ready.rice, undefined);
});
test("pemulihan posisi, health, dan validasi impor", () => {
  const g = fresh("A", "Krem");
  g.x = 250;
  const { x, z } = readSave(g);
  const box = spots.find((p) => p.id === "box");
  assert.deepEqual([x, z], [box.x, box.z]);
  g.needs.health = 0;
  tick(g, 1);
  assert.equal(g.needs.health, 40);
  assert.throws(() => readSave({ ...g, inventory: ["unknown"] }));
  assert.throws(() => readSave({ ...g, schemaVersion: 9 }));
});
