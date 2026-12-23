export const edge = 38;
// The first alley opens east onto the paved street. The others open north.
export const startAlley = { x: -8.05, z: 11.78, east: true };
export const alleys = [
  startAlley,
  { x: 0, z: 26, east: false },
  { x: -26, z: 0, east: false },
  { x: 26, z: -5, east: false },
  { x: 0, z: -27, east: false },
] as const;
export function alleyPoint(
  a: typeof startAlley,
  across: number,
  along: number,
) {
  return a.east
    ? { x: a.x - along, z: a.z + across }
    : { x: a.x + across, z: a.z + along };
}
export function roomAt(x: number, y: number, z: number) {
  if (y >= 3.53) return "";
  for (const a of alleys) {
    const across = a.east ? z - a.z : x - a.x;
    const along = a.east ? a.x - x : z - a.z;
    if (
      Math.abs(along) < 2.64 &&
      Math.abs(across) > 1.65 &&
      Math.abs(across) < 5.1
    )
      return a.x + "," + a.z + ":" + Math.sign(across);
  }
  return "";
}
export type Kind = "food" | "water" | "den" | "friend" | "rival";
export type Spot = {
  id: string;
  label: string;
  kind: Kind;
  x: number;
  z: number;
  y?: number;
};
export const spots: Spot[] = [
  {
    id: "box",
    label: "Kardus di gang",
    kind: "den",
    ...alleyPoint(startAlley, 0, 1),
  },
  { id: "rice", label: "Nasi warung", kind: "food", x: -3, z: 4 },
  { id: "bowl", label: "Mangkuk air", kind: "water", x: -4, z: 0 },
  { id: "sari", label: "Bu Sari", kind: "friend", x: -5, z: 3 },
  { id: "fish", label: "Ikan segar", kind: "food", x: 5, z: -6 },
  { id: "porch", label: "Teras teduh", kind: "den", x: 7, z: -9 },
  { id: "puddle", label: "Genangan", kind: "water", x: 9, z: 5 },
  { id: "snack", label: "Bekal warga", kind: "food", x: -8, z: -12 },
  { id: "mat", label: "Tikar halaman", kind: "den", x: -8, z: -8 },
  { id: "abu", label: "Si Abu", kind: "rival", x: 4, z: 0 },
  { id: "belang", label: "Si Belang", kind: "friend", x: 3, z: 5 },
  {
    id: "room",
    kind: "den",
    label: "Kasur rumah gang",
    ...alleyPoint(startAlley, 3.86, 1.83),
    y: 0.344,
  },
  {
    id: "roof",
    kind: "food",
    label: "Ikan di genteng",
    ...alleyPoint(startAlley, -3.42, 0),
    y: 4.44,
  },
  { id: "north", kind: "water", label: "Air Gang Seng", x: 0, z: -22 },
  { id: "south", kind: "food", label: "Nasi Gang Jemuran", x: 0, z: 21.8 },
  {
    id: "west",
    kind: "den",
    label: "Kasur Gang Barat",
    x: -22.14,
    z: 1.83,
    y: 0.344,
  },
  { id: "east", kind: "water", label: "Air Gang Timur", x: 26, z: 0 },
];
export const quests = [
  [
    "Bangun di Gang Kardus",
    "Berjalan beberapa langkah lalu mengeong dengan F.",
  ],
  ["Perut Keroncongan", "Temukan piring nasi di depan warung dan makan."],
  ["Seteguk Air", "Minum dari mangkuk biru di samping warung."],
  ["Tempat Pulang", "Kembali ke kardus atau tikar dan tidur."],
  [
    "Kenalan dengan Tetangga",
    "Sapa Bu Sari atau Si Belang saat berada di dekatnya.",
  ],
  ["Hari Pertama", "Sambut pagi berikutnya dengan kenyang dan cukup air."],
];
export const initialNeeds = {
  health: 100,
  satiety: 55,
  hydration: 65,
  energy: 80,
  hygiene: 65,
  happiness: 60,
};
export const coats = ["Jingga", "Abu", "Krem"] as const;
export type Coat = (typeof coats)[number];
export function fresh(name: string, coat: Coat) {
  return {
    schemaVersion: 1,
    name: name.trim().slice(0, 24) || "Oyen",
    coat,
    x: startAlley.x,
    y: 0,
    z: startAlley.z,
    angle: startAlley.east ? Math.PI / 2 : Math.PI,
    time: 420,
    checkpoint: "box",
    waypoint: "",
    needs: { ...initialNeeds },
    quest: 0,
    xp: 0,
    distance: 0,
    inventory: [] as string[],
    ready: {} as Record<string, number>,
    trust: {} as Record<string, number>,
  };
}
export type Game = ReturnType<typeof fresh>;
export const clamp = (v: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, v));
export function checkpoint(g: Game) {
  const p =
    spots.find((p) => p.id === g.checkpoint && p.kind === "den") || spots[0];
  Object.assign(g, { x: p.x, y: p.y ?? 0, z: p.z });
}
function advance(g: Game, event: number) {
  if (g.quest === event) {
    g.quest++;
    g.xp += 10;
  }
}
function morning(g: Game) {
  if (g.time >= 1440 && g.needs.hydration >= 30 && g.needs.satiety >= 30)
    advance(g, 5);
}
export function tick(
  g: Game,
  seconds: number,
  sprint = false,
  sleeping = false,
) {
  g.time += seconds;
  const n = g.needs,
    m = seconds / 60;
  n.satiety = clamp(n.satiety - 0.8 * m);
  n.hydration = clamp(n.hydration - m);
  n.hygiene = clamp(n.hygiene - 0.35 * m);
  if (!sleeping) n.energy = clamp(n.energy - (sprint ? 15 : 0.25) * m);
  if (n.hydration < 1 || n.satiety < 1) n.health = clamp(n.health - 4 * m);
  if (n.health === 0) {
    checkpoint(g);
    Object.assign(n, { health: 40, energy: 45, hydration: 30, satiety: 30 });
    g.time += 120;
  }
  morning(g);
}
export function growth(g: Game) {
  const day = Math.floor(g.time / 1440) + 1;
  if (day >= 13) return { stage: "Dewasa", scale: 0.83 };
  if (day >= 6) return { stage: "Remaja", scale: 0.74 };
  return { stage: "Anak", scale: 0.66 };
}
export function groom(g: Game) {
  if (g.needs.hygiene >= 100) return "Bulu sudah bersih.";
  g.needs.hygiene = clamp(g.needs.hygiene + 25);
  g.needs.happiness = clamp(g.needs.happiness + 5);
  return "Bulu kembali bersih.";
}
export function meow(g: Game) {
  if (g.distance >= 2) advance(g, 0);
  return "Meong!";
}
export function eat(g: Game, id: string) {
  g.needs.satiety = clamp(
    g.needs.satiety + (id === "fish" || id === "roof" ? 25 : 12),
  );
  advance(g, 1);
  return "Perut terasa lebih kenyang.";
}
export function locate(p: Spot, g: Game) {
  const t = g.time % 1440;
  return {
    ...p,
    x: p.x + (p.kind === "rival" ? Math.sin(g.time / 18) * 2 : 0),
    z:
      p.z +
      (p.id === "sari"
        ? -5 * clamp(Math.max((360 - t) / 20, (t - 1080) / 20), 0, 1)
        : p.id === "belang"
          ? Math.sin(g.time / 30) * 1.6
          : 0),
  };
}
export const questTargets = ["", "rice", "bowl", "box", "sari", "box"];
export function destination(g: Game) {
  return spots.find((p) => p.id === (g.waypoint || questTargets[g.quest]));
}
function reach(g: Game, p: Spot) {
  if (
    Math.abs(g.y - (p.y ?? 0)) > 1.2 ||
    roomAt(g.x, g.y, g.z) !== roomAt(p.x, p.y ?? 0, p.z)
  )
    return Infinity;
  return Math.hypot(g.x - p.x, g.z - p.z);
}
export function nearby(g: Game) {
  return spots
    .map((p) => ({ p, d: reach(g, locate(p, g)) }))
    .filter((b) => b.d <= 2.5)
    .sort(
      (a, b) =>
        Number(g.ready[a.p.id] > g.time) - Number(g.ready[b.p.id] > g.time) ||
        a.d - b.d,
    )
    .map((b) => b.p);
}
export function interact(
  g: Game,
  spot: Spot,
  mode: "use" | "take" | "morning" | "share" | "play" = "use",
) {
  const p = locate(spot, g);
  if (reach(g, p) > 2.5) return "Dekati dulu.";
  if ((g.ready[p.id] ?? 0) > g.time) return "Belum tersedia. Coba lagi nanti.";
  if (p.kind === "food") {
    if (mode === "take" && g.inventory.length >= 4) return "Bekal penuh.";
    g.ready[p.id] = g.time + 120;
    if (mode === "take") {
      g.inventory.push(p.id);
      return "Makanan masuk ke bekal.";
    }
    return eat(g, p.id);
  }
  if (p.kind === "water") {
    g.ready[p.id] = g.time + 30;
    g.needs.hydration = clamp(
      g.needs.hydration + (p.id === "puddle" ? 15 : 30),
    );
    advance(g, 2);
    return "Segar kembali.";
  }
  if (p.kind === "den") {
    const duration = mode === "morning" ? 1440 - (g.time % 1440) + 360 : 120;
    const hours =
      mode === "morning" && g.time % 1440 < 360
        ? 360 - (g.time % 1440)
        : duration;
    tick(g, hours, false, true);
    g.needs.energy = clamp(g.needs.energy + hours / 4);
    if (g.needs.satiety >= 30 && g.needs.hydration >= 30)
      g.needs.health = clamp(g.needs.health + hours / 60);
    g.checkpoint = p.id;
    advance(g, 3);
    morning(g);
    return "Bangun di " + p.label.toLowerCase() + ".";
  }
  if (mode === "share" && p.id !== "sari") {
    if (!g.inventory.length) return "Ambil makanan untuk dibagikan dulu.";
    g.inventory.shift();
    g.trust[p.id] = clamp((g.trust[p.id] ?? 0) + 15);
    g.needs.happiness = clamp(g.needs.happiness + 8);
    g.ready[p.id] = g.time + 30;
    return p.label + " menerima bekalmu.";
  }
  if (mode === "play" && (g.trust[p.id] ?? 0) < 10)
    return "Bangun kepercayaan dulu.";
  if (mode === "play" && p.id !== "sari") {
    if (g.needs.energy < 6) return "Istirahat dulu sebelum bermain.";
    g.needs.energy -= 5;
    g.needs.happiness = clamp(g.needs.happiness + 18);
    g.trust[p.id] = clamp(g.trust[p.id] + 8);
    g.ready[p.id] = g.time + 25;
    return "Bermain dengan " + p.label + ".";
  }
  g.ready[p.id] = g.time + 45;
  if (p.kind === "rival" && !(g.trust[p.id] >= 10)) {
    g.needs.happiness = clamp(g.needs.happiness - 2);
    return "Si Abu mendesis. Beri dia ruang.";
  }
  g.trust[p.id] = clamp((g.trust[p.id] ?? 0) + 5);
  g.needs.happiness = clamp(g.needs.happiness + 5);
  advance(g, 4);
  morning(g);
  return p.label + " membalas sapaanmu.";
}
export function readSave(raw: unknown): Game {
  const fail = () => {
    throw Error("Format atau versi simpanan tidak didukung.");
  };
  if (!raw || typeof raw !== "object") return fail();
  const g = raw as Game;
  const range = (v: number, a: number, b: number) =>
    Number.isFinite(v) && v >= a && v <= b;
  if (
    g.schemaVersion !== 1 ||
    typeof g.name !== "string" ||
    !g.name.trim() ||
    g.name.length > 24 ||
    !coats.includes(g.coat) ||
    !range(g.time, 0, 1e9) ||
    !Number.isInteger(g.quest) ||
    !range(g.quest, 0, 6) ||
    g.xp !== g.quest * 10 ||
    !range(g.distance, 0, 1e10) ||
    !range(g.angle, -1e10, 1e10)
  )
    return fail();
  if (
    !g.needs ||
    !Object.keys(initialNeeds).every((k) =>
      range(g.needs[k as keyof typeof initialNeeds], 0, 100),
    ) ||
    !Array.isArray(g.inventory) ||
    g.inventory.length > 4 ||
    !g.inventory.every((id) =>
      spots.some((p) => p.id === id && p.kind === "food"),
    )
  )
    return fail();
  if (!spots.some((p) => p.kind === "den" && p.id === g.checkpoint))
    return fail();
  for (const [map, max] of [
    [g.ready, 1e9],
    [g.trust, 100],
  ] as const) {
    if (
      !map ||
      typeof map !== "object" ||
      Array.isArray(map) ||
      !Object.entries(map).every(
        ([k, v]) => spots.some((s) => s.id === k) && range(v, 0, max),
      )
    )
      return fail();
  }
  const copy = structuredClone(g);
  if (!spots.some((p) => p.id === copy.waypoint)) copy.waypoint = "";
  if (
    !range(copy.x, -edge, edge) ||
    !range(copy.z, -edge, edge) ||
    !range(copy.y, 0, 12)
  )
    checkpoint(copy);
  return copy;
}
