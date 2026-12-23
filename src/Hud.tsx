import { useState } from "react";
import { Icon } from "./icons";
import {
  startAlley,
  growth,
  roomAt,
  destination,
  locate,
  quests,
  spots,
  edge,
  type Spot,
  type Game,
} from "./game";

export type HudInfo = {
  yaw: number;
  perspective: number;
  grooming: number;
  sense: number;
  cooldown: number;
  ledge?: string;
  climbing?: string;
};
export const defaultInfo: HudInfo = {
  yaw: 0,
  perspective: 0,
  grooming: 0,
  sense: 0,
  cooldown: 0,
};
export type Building = { x: number; z: number; w: number; d: number };
const stats = [
  ["health", "Sehat", "heart", "#ff9984"],
  ["satiety", "Kenyang", "fish", "#ffc56e"],
  ["hydration", "Hidrasi", "drop", "#83d9ff"],
  ["energy", "Energi", "bolt", "#b2e898"],
  ["hygiene", "Bersih", "spark", "#c8b6ff"],
  ["happiness", "Senang", "smile", "#ffabc0"],
] as const;
const symbols = {
  food: "fish",
  water: "drop",
  den: "home",
  friend: "friends",
  rival: "paw",
};
function area(g: Game) {
  if (roomAt(g.x, g.y, g.z)) return "Rumah gang";
  if (g.y > 3.55) return "Atap kampung";
  if (g.z > 19) return "Gang Jemuran";
  if (g.z < -19) return "Gang Seng";
  if (Math.abs(g.x) > 19) return g.x > 0 ? "Gang Timur" : "Gang Barat";

  return g.z > 6
    ? g.x < -3.24
      ? "Gang Kardus"
      : "Jalan utama"
    : g.z < -4
      ? "Pelataran utara"
      : "Lorong warung";
}
function Portrait({ g }: { g: Game }) {
  const fur = { Abu: "#97aab9", Jingga: "#f79645", Krem: "#f5d194" }[g.coat];
  return (
    <svg className="portrait" aria-hidden="true" viewBox="0 0 56 56">
      <circle cx="28" cy="28" r="27" fill="#fce2aa" />
      <path
        fill={fur}
        stroke="#613d32"
        strokeWidth="1.6"
        strokeLinejoin="round"
        d="M10 24 11 9 22 17Q28 15 34 17L45 9 46 24Q54 45 28 46 2 45 10 24Z"
      />
      <path
        d="M22 17l3 6 2-7h3l1 7 3-6M10 26l8 2-9 2m37-4-8 2 9 2"
        fill="#7f4c36"
        opacity=".72"
      />
      <ellipse cx="28" cy="37" rx="10" ry="7" fill="#fff4db" />
      <g fill="#392c2b">
        <ellipse cx="20" cy="29" rx="2" ry="3" />
        <ellipse cx="36" cy="29" rx="2" ry="3" />
        <path d="M25 33h6l-3 3z" />
        <path
          d="M23 37q3 3 5-1 2 4 5 1M16 34l-11-2m11 5-10 1m34-4 11-2m-11 5 10 1"
          stroke="#392c2b"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
function Needs({ g, all = false }: { g: Game; all?: boolean }) {
  return (
    <div className="vitals">
      {stats
        .filter(([k], i) => all || i < 4 || g.needs[k] < 30)
        .map(([k, label, icon, color]) => {
          const v = Math.round(g.needs[k]);
          return (
            <div key={k} className={v < 30 ? "vital urgent" : "vital"}>
              <span style={{ color }}>
                <Icon name={icon} size={17} />
              </span>
              <span>{label}</span>
              <div className="track">
                <i style={{ background: color, width: v + "%" }} />
              </div>
              <b>
                {v < 30 ? "!" : ""}
                {v}
              </b>
            </div>
          );
        })}
    </div>
  );
}
export function Profile({ g }: { g: Game }) {
  return (
    <>
      <small>PROFIL KUCING</small>
      <h2 className="cat-title">
        <Portrait g={g} />
        {g.name}
      </h2>
      <p>
        {growth(g).stage} · Bulu {g.coat.toLowerCase()} · {g.xp} XP
      </p>
      <div className="slate">
        <Needs g={g} all />
      </div>
      <div className="row">
        Jarak jelajah<b>{Math.round(g.distance)} m</b>
      </div>
      <div className="row">
        Tempat pulang<b>{spots.find((p) => p.id === g.checkpoint)?.label}</b>
      </div>
      <div className="row">
        Misi selesai
        <b>
          {g.quest} / {quests.length}
        </b>
      </div>
    </>
  );
}
export function Friends({
  g,
  track,
}: {
  g: Game;
  track: (id: string) => void;
}) {
  return (
    <>
      <small>TETANGGA KAMPUNG</small>
      <h2>Relasi</h2>
      {spots
        .filter((p) => p.kind === "rival" || p.kind === "friend")
        .map((p) => {
          const trust = g.trust[p.id] ?? 0;
          return (
            <div className="entry" key={p.id}>
              <div className="flexline">
                <b>{p.label}</b>
                <button onClick={() => track(p.id)}>
                  <Icon name="pin" size={17} />
                  Cari
                </button>
              </div>
              <p>
                {trust >= 35
                  ? "Akrab"
                  : trust >= 10
                    ? "Teman"
                    : p.kind === "rival"
                      ? "Waspada"
                      : "Kenalan"}{" "}
                · Kepercayaan {trust}/100
              </p>
              <div className="track">
                <i style={{ width: trust + "%" }} />
              </div>
              <p>
                {p.id === "sari"
                  ? "Sapa Bu Sari di sekitar warung."
                  : trust >= 10
                    ? "Tekan B di dekatnya untuk bermain."
                    : "Bagikan bekal dengan R agar ia percaya padamu."}
              </p>
            </div>
          );
        })}
    </>
  );
}
export function TownMap({
  g,
  blocks,
  track,
}: {
  g: Game;
  blocks: Building[];
  track: (id: string) => void;
}) {
  const [id, pick] = useState(destination(g)?.id ?? "roof");
  const points = spots.map((p) => locate(p, g)),
    selected = points.find((p) => p.id === id)!;
  const xy = (v: number) => 50 + (v * 50) / edge + "%";
  return (
    <>
      <small>{area(g).toUpperCase()} · UTARA DI ATAS</small>
      <h2>Peta kampung</h2>
      <div className="town">
        <svg
          className="streets"
          viewBox={[-edge, -edge, 2 * edge, 2 * edge].join(" ")}
          aria-hidden="true"
        >
          <path
            d="M0 -38V38M-38 -2H38M-19 -19H19V19H-19Z"
            stroke="#f9e7bc"
            strokeWidth="3.2"
            fill="none"
          />
          <path
            d={`M0 ${startAlley.z}H${startAlley.x - 4.3}`}
            stroke="#f9e7bc"
            strokeWidth="2.7"
          />
          {blocks.map(({ x, z, w, d }, i) => (
            <rect
              key={i}
              x={x - w / 2}
              y={z - d / 2}
              width={w}
              height={d}
              rx=".3"
              fill="#aa8665"
              stroke="#76553f"
              strokeWidth=".14"
            />
          ))}
          <path
            d={`M${g.x} ${g.z}L${selected.x} ${selected.z}`}
            stroke="#994724"
            strokeWidth=".45"
            strokeDasharray=".72 .4"
          />
        </svg>
        {points.map((p) => (
          <button
            key={p.id}
            className="pin"
            aria-label={p.label}
            title={p.label}
            aria-pressed={id === p.id}
            onClick={() => pick(p.id)}
            style={{ left: xy(p.x), top: xy(p.z) }}
          >
            <Icon name={symbols[p.kind]} size={15} />
          </button>
        ))}
        <i
          className="here"
          style={{ left: xy(g.x), top: xy(g.z) }}
          title={g.name}
        />
      </div>
      <label>
        Tujuan
        <select value={id} onChange={(e) => pick(e.target.value)}>
          {points.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </label>
      <div className="flexline">
        <span>
          {Math.ceil(Math.hypot(selected.x - g.x, selected.z - g.z))} m ·{" "}
          {selected.id === "roof"
            ? "Atap"
            : selected.y
              ? "Dalam rumah"
              : "Jalan"}
        </span>
        <button
          className="primary"
          onClick={() => track(id === g.waypoint ? "" : id)}
        >
          <Icon name="pin" />
          {id === g.waypoint ? "Hapus tanda" : "Tandai"}
        </button>
      </div>
      {selected.id === "roof" && (
        <p>
          Masuk ke Gang Kardus di sisi barat jalan. Dekati peti di sebelah utara
          kardus. Tekan Spasi bergantian untuk naik ke peti, balkon, lalu
          genteng.
        </p>
      )}
    </>
  );
}
export type Action = "use" | "take" | "morning" | "share" | "play";
export function extra(spot: Spot): Action | undefined {
  return spot.kind === "food"
    ? "take"
    : spot.kind === "den"
      ? "morning"
      : spot.id === "belang" || spot.id === "abu"
        ? "share"
        : undefined;
}
export function Hud({
  g,
  info,
  clock,
  page,
  command,
  spot,
  swap,
  action,
  track,
}: {
  g: Game;
  info: HudInfo;
  clock: string;
  page: (mode: string) => void;
  command: (code: string) => void;
  spot?: Spot;
  swap?: () => void;
  action: (spot: Spot, how?: Action) => void;
  track: (id: string) => void;
}) {
  const dest = destination(g),
    pos = dest && locate(dest, g);
  const secondary = spot && extra(spot);
  const wait = spot ? Math.ceil((g.ready[spot.id] ?? 0) - g.time) : 0;
  const quick = [
    ["F", "sound", "Meong"],
    [
      "Q",
      "eye",
      info.sense
        ? "Indra " + info.sense + "s"
        : info.cooldown
          ? "Tunggu " + info.cooldown + "s"
          : "Indra",
    ],
    ["G", "spark", info.grooming > 0 ? "Merawat" : "Rawat"],
    ["C", "camera", ["Kamera", "Mata", "Atas"][info.perspective]],
    ["I", "bag", "Bekal " + g.inventory.length],
    ["L", "friends", "Relasi"],
  ];
  return (
    <>
      <button
        className="slate identity"
        aria-label="Profil kucing"
        onClick={() => page("profile")}
      >
        <div className="identity-row">
          <Portrait g={g} />
          <div>
            <b>
              {g.name} · Hari {1 + Math.floor(g.time / 1440)}
            </b>
            <span>
              {growth(g).stage} · {g.xp} XP
            </span>
          </div>
          <kbd>P</kbd>
        </div>
        <Needs g={g} />
      </button>
      <div className="slate daytime">
        <Icon
          name={g.time % 1440 >= 1080 || g.time % 1440 < 360 ? "moon" : "sun"}
        />
        <b>{clock}</b>
        <span>{area(g)}</span>
      </div>
      <div className="tools">
        <div className="slate toolbar">
          <button onClick={() => page("map")}>
            <Icon name="map" />
            Peta<kbd>M</kbd>
          </button>
          <button onClick={() => page("journal")}>
            <Icon name="book" />
            Jurnal<kbd>J</kbd>
          </button>
          <button onClick={() => page("pause")}>
            <Icon name="pause" />
            Jeda<kbd>Esc</kbd>
          </button>
        </div>
        <button className="slate quest" onClick={() => page("journal")}>
          <small>
            MISI · {Math.min(g.quest + 1, quests.length)} / {quests.length}
          </small>
          <b>{quests[g.quest]?.[0] ?? "Eksplorasi bebas"}</b>
          <span>
            {quests[g.quest]?.[1] ?? "Jelajahi rumah dan atap di Gang Jemuran."}
          </span>
        </button>
        {pos && (
          <div className="slate guide">
            <span
              style={{
                transform:
                  "rotate(" +
                  (Math.atan2(pos.x - g.x, g.z - pos.z) + info.yaw) +
                  "rad)",
              }}
            >
              <Icon name="up" />
            </span>
            <button onClick={() => page("map")}>
              {pos.label} · {Math.ceil(Math.hypot(g.x - pos.x, g.z - pos.z))} m
            </button>
            {g.waypoint && (
              <button aria-label="Hapus tanda" onClick={() => track("")}>
                <Icon name="close" size={16} />
              </button>
            )}
          </div>
        )}
      </div>
      <div className="dock">
        {spot && !info.climbing && (
          <div className="slate prompt">
            <strong>{spot.label}</strong>
            {wait > 0 ? (
              <span>Siap dalam {wait} dtk</span>
            ) : (
              <>
                <button className="gold" onClick={() => action(spot)}>
                  <kbd>E</kbd>
                  {
                    {
                      food: "Makan",
                      water: "Minum",
                      den: "Tidur 2 jam",
                      friend: "Sapa",
                      rival: "Dekati",
                    }[spot.kind]
                  }
                </button>
                {secondary && (
                  <button onClick={() => action(spot, secondary)}>
                    <kbd>R</kbd>
                    {secondary === "take"
                      ? "Ambil"
                      : secondary === "share"
                        ? "Bagi bekal"
                        : "Tidur sampai pagi"}
                  </button>
                )}
                {secondary === "share" && g.trust[spot.id] >= 10 && (
                  <button onClick={() => action(spot, "play")}>
                    <kbd>B</kbd>Main
                  </button>
                )}
              </>
            )}
            {swap && (
              <button onClick={swap}>
                <kbd>T</kbd>Ganti
              </button>
            )}
          </div>
        )}
        <div className="slate hotbar">
          <button
            className={info.ledge ? "ready" : ""}
            onClick={() => command("Space")}
          >
            <Icon name="up" />
            <span>{info.climbing ?? info.ledge ?? "Lompat"}</span>
            <kbd>Spasi</kbd>
          </button>
          {quick.map(([key, icon, label]) => (
            <button
              className={
                (key === "Q" && info.sense) || (key === "G" && info.grooming)
                  ? "ready"
                  : ""
              }
              key={key}
              onClick={() => command("Key" + key)}
            >
              <Icon name={icon} />
              <span>{label}</span>
              <kbd>{key}</kbd>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
