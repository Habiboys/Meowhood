import { chromium } from "playwright";
import { createServer } from "vite";
import assert from "node:assert/strict";
const server = await createServer({
  server: { host: "127.0.0.1", port: 0 },
  logLevel: "error",
});
await server.listen();
let browser;
try {
  browser = await chromium.launch({
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  const page = await browser.newPage({
    viewport: { width: 1080, height: 720 },
  });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto(server.resolvedUrls.local[0]);
  await page.getByRole("button", { name: "Mulai bermain" }).click();
  await page.getByLabel("Nama kucing").fill("Mimi");
  await page.getByRole("button", { name: "Masuk ke kampung" }).click();
  await page.getByText("Mimi · Hari 1").waitFor();
  const sleep = page.getByRole("button", { name: /Tidur 2 jam/ });
  await sleep.waitFor();
  assert.equal(
    await sleep.evaluate((el) => getComputedStyle(el).color),
    "rgb(48, 38, 22)",
  );
  await page.getByRole("button", { name: "Profil kucing" }).click();
  await page.getByText("Jarak jelajah").waitFor();
  await page.keyboard.press("Escape");
  await page.keyboard.press("m");
  await page.getByRole("button", { name: "Ikan di genteng" }).click();
  await page.getByRole("button", { name: "Tandai" }).click();
  await page.getByRole("button", { name: "Hapus tanda" }).click();
  await page.keyboard.press("l");
  await page.getByText("Si Belang", { exact: true }).waitFor();
  await page.keyboard.press("l");
  await page.keyboard.down("w");
  await page.waitForTimeout(1800);
  await page.keyboard.up("w");
  await page.keyboard.press("f");
  await page.getByText("Perut Keroncongan", { exact: true }).waitFor();
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Simpan progres", exact: true })
    .click();
  await page.getByText("Tersimpan", { exact: true }).waitFor();
  await page.reload();
  await page.getByRole("button", { name: "Lanjutkan bermain" }).click();
  await page.getByText("Mimi · Hari 1").waitFor();
  await page.getByText("Perut Keroncongan", { exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Lulus: buat kucing, gerak, quest, jeda, simpan, reload, lanjutkan.",
  );
} finally {
  await browser?.close();
  await server.close();
}
