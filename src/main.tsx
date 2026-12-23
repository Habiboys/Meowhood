import {
  Hud,
  Profile,
  Friends,
  TownMap,
  defaultInfo,
  extra,
  type Action,
  type HudInfo,
  type Building,
} from "./Hud";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Icon } from "./icons";
import {
  fresh,
  nearby,
  groom,
  readSave,
  coats,
  quests,
  questTargets,
  spots,
  interact,
  meow,
  eat,
  type Game,
  type Coat,
  type Spot,
} from "./game";
import { load, save } from "./save";
import { startWorld } from "./runtime";
import "./style.css";

const controls = [
  ["W A S D / panah", "Bergerak"],
  ["Seret mouse", "Putar kamera"],
  ["Spasi", "Lompat atau panjat tepian terdekat"],
  ["Shift", "Lari"],
  ["E / R", "Interaksi / aksi kedua"],
  ["T / B", "Ganti sasaran / main bersama"],
  ["P / L / M", "Profil / relasi / peta"],
  ["F", "Mengeong"],
  ["C", "Ganti kamera"],
  ["G", "Bersihkan bulu"],
  ["Q", "Indra kucing"],
  ["I / J", "Bekal / jurnal"],
  ["Esc", "Jeda / kembali"],
];
const panels: Record<string, string> = {
  KeyP: "profile",
  KeyI: "bag",
  KeyJ: "journal",
  KeyL: "friends",
  KeyM: "map",
};
const defaults = {
  quality: "Sedang",
  volume: 0.4,
  sensitivity: 1,
  distance: 4.5,
  invert: false,
  metrics: false,
};
function preferences() {
  try {
    return {
      ...defaults,
      ...JSON.parse(localStorage.getItem("meowhood.settings") ?? "{}"),
    };
  } catch {
    return defaults;
  }
}
function App() {
  const [mode, setMode] = useState("menu"),
    [name, setName] = useState("Oyen"),
    [coat, setCoat] = useState<Coat>("Jingga"),
    [available, setAvailable] = useState(false),
    [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [message, msg] = useState(""),
    [settings, setSettings] = useState(preferences),
    [, refresh] = useState(0),
    [chosen, choose] = useState(0),
    [saveStatus, status] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null),
    game = useRef<Game | null>(null),
    modeRef = useRef(mode),
    coatRef = useRef(coat),
    info = useRef(defaultInfo),
    blocks = useRef<Building[]>([]),
    input = useRef<(code: string) => void>(() => {}),
    parent = useRef("play"),
    settingsRef = useRef(settings),
    file = useRef<HTMLInputElement>(null),
    timer = useRef(0),
    lastQuest = useRef(0),
    audio = useRef<AudioContext | null>(null),
    messageTimer = useRef(0),
    saveBlocked = useRef(false);
  const g = game.current;
  function page(next: string) {
    if (modeRef.current === "play" || modeRef.current === "pause")
      parent.current = modeRef.current;
    modeRef.current = next;
    setMode(next);
    choose(0);
  }
  function back() {
    page(!g ? "menu" : mode === "pause" ? "play" : parent.current);
  }
  function track(id: string) {
    if (!g) return;
    g.waypoint = id;
    if (mode !== "play") page("play");
    refresh((v) => v + 1);
  }
  function notify(s: string) {
    msg(s);
    window.clearTimeout(messageTimer.current);
    messageTimer.current = window.setTimeout(() => msg(""), 4000);
  }
  async function persist() {
    if (!game.current) return false;
    try {
      status("Menyimpan…");
      await save(game.current);
      status("Tersimpan");
      setAvailable(true);
      return true;
    } catch {
      status("Gagal menyimpan");
      notify("Penyimpanan gagal. Ekspor progres dari menu jeda.");
      return false;
    }
  }
  function update(dt: number, state: HudInfo) {
    info.current = state;
    const current = game.current;
    if (!current) return;
    timer.current += dt;
    if (timer.current >= 60 || lastQuest.current !== current.quest) {
      timer.current = 0;
      lastQuest.current = current.quest;
      void persist();
    }
    refresh((i) => i + 1);
  }
  function start(s: Game) {
    if (error) {
      notify(error);
      return;
    }
    game.current = s;
    info.current = defaultInfo;
    lastQuest.current = s.quest;
    timer.current = 0;
    status("");
    page("play");
    notify("WASD untuk berjalan · seret mouse untuk melihat sekitar.");
  }
  async function restore(slot = "active") {
    try {
      const s = await load(slot);
      if (!s) throw Error();
      start(s);
    } catch {
      notify("Simpanan tidak dapat dibaca. Pilih cadangan atau impor berkas.");
      page("files");
    }
  }
  function action(p: Spot, how: Action = "use") {
    if (!g) return;
    const before = g.ready[p.id];
    notify(interact(g, p, how));
    if (p.kind === "den" || g.ready[p.id] !== before) {
      lastQuest.current = g.quest;
      timer.current = 0;
      void persist();
    }
    refresh((i) => i + 1);
  }
  function cry() {
    if (!g) return;
    notify(meow(g));
    try {
      const a = (audio.current ??= new AudioContext());
      void a.resume();
      const o = a.createOscillator(),
        gain = a.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(520, a.currentTime);
      o.frequency.exponentialRampToValueAtTime(760, a.currentTime + 0.11);
      o.frequency.exponentialRampToValueAtTime(370, a.currentTime + 0.36);
      gain.gain.setValueAtTime(settings.volume * 0.12 + 0.0001, a.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.4);
      o.connect(gain).connect(a.destination);
      o.start();
      o.stop(a.currentTime + 0.41);
    } catch {}
  }
  useEffect(() => {
    load()
      .then((s) => setAvailable(!!s))
      .catch(() => {
        saveBlocked.current = true;
        notify(
          "Simpanan lokal tidak terbaca. Pemulihan tersedia di menu simpanan.",
        );
      })
      .finally(() => setReady(true));
    try {
      return startWorld(canvas.current!, {
        mode: () => modeRef.current,
        preview: () => coatRef.current,
        map: (b: Building[]) => {
          blocks.current = b;
        },
        bindControls: (fn: (code: string) => void) => {
          input.current = fn;
        },
        game: () => game.current,
        settings: () => settingsRef.current,
        notify,
        groom: (cat: Game) => notify(groom(cat)),
        pause: () => page("pause"),
        update,
      });
    } catch {
      setError(
        "WebGL 2 belum tersedia. Aktifkan akselerasi grafis browser untuk memainkan Meowhood.",
      );
    }
  }, []);
  useEffect(() => {
    settingsRef.current = settings;
    try {
      localStorage.setItem("meowhood.settings", JSON.stringify(settings));
    } catch {}
  }, [settings]);
  function command(code: string) {
    if (panels[code]) {
      page(panels[code]);
      return;
    }
    if (code === "KeyF") cry();
    input.current(code);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === "Escape") {
        if (mode === "play") page("pause");
        else back();
        return;
      }
      if (mode !== "play" || !g) {
        if (panels[e.code] === mode) back();
        return;
      }
      if (panels[e.code]) page(panels[e.code]);
      if (e.code === "KeyF") cry();
      const options = nearby(g),
        target = options[chosen % options.length];
      if (e.code === "KeyT" && options.length > 1) choose((i) => i + 1);
      if (!target) return;
      if (e.code === "KeyE") action(target);
      if (e.code === "KeyR" && extra(target)) action(target, extra(target));
      if (
        e.code === "KeyB" &&
        extra(target) === "share" &&
        g.trust[target.id] >= 10
      )
        action(target, "play");
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [mode, g, chosen, settings]);
  const exportFile = () => {
    if (!g) return;
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(g, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "meowhood-save.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const upload = async (f?: File) => {
    if (!f) return;
    try {
      if (f.size > 200000) throw Error();
      const s = readSave(JSON.parse(await f.text()));
      if (
        (available || g || saveBlocked.current) &&
        !confirm("Ganti progres aktif dengan simpanan ini?")
      )
        return;
      start(s);
      void persist();
    } catch {
      notify("Berkas tidak valid. Simpanan aktif tetap tersedia.");
    }
  };
  const options = g ? nearby(g) : [],
    spot = options[chosen % options.length],
    home = mode === "menu",
    modal = !home && mode !== "play",
    minute = Math.floor((g?.time ?? 420) % 1440),
    clock =
      String(Math.floor(minute / 60)).padStart(2, "0") +
      "." +
      String(minute % 60).padStart(2, "0");
  const btn = (title: string, icon: string, fn: () => void, cls = "") => (
    <button className={cls} onClick={fn}>
      <Icon name={icon} />
      {title}
    </button>
  );
  return (
    <main className={g ? "ingame" : "lobby"}>
      {!g && (
        <header inert={modal}>
          <div className="brand">
            <Icon name="paw" size={28} /> Meowhood
          </div>
          <nav>
            {btn("Panduan", "book", () => page("help"))}
            {btn("Pengaturan", "gear", () => page("settings"))}
          </nav>
        </header>
      )}
      <section className="viewport" inert={modal}>
        <canvas ref={canvas} aria-label="Kampung Rimbun dalam 3D" />
        {!g && <div className="wash" />}
        {home && (
          <>
            <div className="location">
              <Icon name="pin" size={16} /> KAMPUNG RIMBUN
            </div>
            <div className="cover">
              <div className="kicker">
                <i /> SIMULASI KEHIDUPAN KUCING
              </div>
              <h1>
                Meowhood<span>.</span>
              </h1>
              <div className="tag">Small paws, big world.</div>
              <p>
                Susuri gang, singgahi warung, dan temukan tempat pulangmu di
                Kampung Rimbun.
              </p>
              {error ? (
                <p role="alert">{error}</p>
              ) : (
                <div className="actions">
                  <button
                    className="primary"
                    disabled={!ready}
                    onClick={() => (available ? restore() : page("new"))}
                  >
                    <Icon name="play" />
                    {available ? "Lanjutkan bermain" : "Mulai bermain"}
                  </button>
                  {available &&
                    btn("Kucing baru", "paw", () => page("new"), "ghost")}
                </div>
              )}
            </div>
          </>
        )}
        {mode === "play" && g && (
          <>
            {settings.metrics && <output id="metrics" />}
            <Hud
              g={g}
              info={info.current}
              clock={clock}
              page={page}
              command={command}
              spot={spot}
              swap={options.length > 1 ? () => choose((i) => i + 1) : undefined}
              action={action}
              track={track}
            />
          </>
        )}
      </section>
      {!g && (
        <footer inert={modal}>
          <span>
            <Icon name="sun" /> Kampung Rimbun <i /> Pagi hari
          </span>
          {btn("Kelola simpanan", "save", () => page("files"))}
        </footer>
      )}
      {modal && (
        <div className={"veil " + mode}>
          <section
            className="dialog"
            key={mode}
            role="dialog"
            aria-modal="true"
            aria-label="Menu permainan"
          >
            <button
              className="close"
              aria-label="Kembali"
              autoFocus={mode !== "new"}
              onClick={back}
            >
              <Icon name="close" />
            </button>
            {mode === "new" && (
              <>
                <small>KAMPUNG RIMBUN</small>
                <h2>Kucing barumu</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (
                      (available || saveBlocked.current) &&
                      !confirm("Mulai kisah baru dan ganti simpanan aktif?")
                    )
                      return;
                    start(fresh(name, coat));
                    void persist();
                  }}
                >
                  <label>
                    Nama kucing
                    <input
                      autoFocus
                      value={name}
                      maxLength={24}
                      required
                      onChange={(e) => setName(e.target.value)}
                    />
                  </label>
                  <label>Warna bulu</label>
                  <div className="swatches">
                    {coats.map((c, i) => (
                      <button
                        type="button"
                        key={c}
                        aria-pressed={coat === c}
                        onClick={() => {
                          coatRef.current = c;
                          setCoat(c);
                        }}
                      >
                        <i
                          style={{
                            background: ["#d49462", "#899298", "#dfcda8"][i],
                          }}
                        />
                        {c}
                      </button>
                    ))}
                  </div>
                  <p>
                    Keluar dari gang, lalu belok kiri di jalan utama untuk
                    menuju warung Bu Sari. Berjalan dengan WASD dan mengeong
                    dengan F.
                  </p>
                  <button className="primary">
                    Masuk ke kampung <Icon name="arrow" />
                  </button>
                </form>
              </>
            )}
            {mode === "help" && (
              <>
                <small>PANDUAN LAPANGAN</small>
                <h2>Kontrol bermain</h2>
                {controls.map(([k, v]) => (
                  <div className="row" key={k}>
                    <span>{v}</span>
                    <kbd>{k}</kbd>
                  </div>
                ))}
              </>
            )}
            {mode === "settings" && (
              <>
                <h2>Pengaturan</h2>
                <label>
                  Kualitas grafis
                  <select
                    value={settings.quality}
                    onChange={(e) =>
                      setSettings({ ...settings, quality: e.target.value })
                    }
                  >
                    {["Rendah", "Sedang", "Tinggi"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                {(
                  [
                    ["Volume", "volume", 0, 1, 0.1],
                    ["Sensitivitas kamera", "sensitivity", 0.4, 2, 0.1],
                    ["Jarak kamera", "distance", 2, 7, 0.25],
                  ] as const
                ).map(([l, k, min, max, step]) => (
                  <label key={k}>
                    {l} · {settings[k]}
                    <input
                      type="range"
                      {...{ min, max, step }}
                      value={settings[k]}
                      onChange={(e) =>
                        setSettings({ ...settings, [k]: +e.target.value })
                      }
                    />
                  </label>
                ))}
                <label>
                  <input
                    type="checkbox"
                    checked={settings.metrics}
                    onChange={(e) =>
                      setSettings({ ...settings, metrics: e.target.checked })
                    }
                  />{" "}
                  Tampilkan FPS dan statistik render
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={settings.invert}
                    onChange={(e) =>
                      setSettings({ ...settings, invert: e.target.checked })
                    }
                  />{" "}
                  Balik sumbu Y
                </label>
              </>
            )}
            {g && mode === "profile" && <Profile g={g} />}
            {g && mode === "friends" && <Friends g={g} track={track} />}
            {g && mode === "map" && (
              <TownMap g={g} blocks={blocks.current} track={track} />
            )}
            {mode === "pause" && (
              <>
                <small>WAKTU BERHENTI</small>
                <h2>Jeda sejenak</h2>
                <div className="menuBtns">
                  {btn(
                    "Kembali bermain",
                    "play",
                    () => page("play"),
                    "primary",
                  )}
                  {btn("Simpan progres", "save", () => void persist())}
                  {btn("Peta", "map", () => page("map"))}
                  {btn("Profil", "paw", () => page("profile"))}
                  {btn("Relasi", "friends", () => page("friends"))}
                  {btn("Bekal", "bag", () => page("bag"))}
                  {btn("Jurnal", "book", () => page("journal"))}
                  {btn("Panduan", "key", () => page("help"))}
                  {btn("Pengaturan", "gear", () => page("settings"))}
                  {btn("Kelola simpanan", "save", () => page("files"))}
                  {btn("Ke menu utama", "arrow", async () => {
                    if (
                      (await persist()) ||
                      confirm("Keluar tanpa menyimpan perubahan terakhir?")
                    ) {
                      game.current = null;
                      page("menu");
                    }
                  })}
                </div>
                <p role="status">{saveStatus}</p>
              </>
            )}
            {mode === "journal" && g && (
              <>
                <small>{g.xp} XP</small>
                <h2>Jurnal kampung</h2>
                {quests.map(([title, desc], i) => (
                  <div
                    className={i === g.quest ? "entry current" : "entry"}
                    key={title}
                  >
                    <b>
                      {i < g.quest ? "✓ " : i === g.quest ? "→ " : ""}
                      {title}
                    </b>
                    <p>{desc}</p>
                    {i === g.quest && i > 0 && (
                      <button onClick={() => track(questTargets[i])}>
                        <Icon name="pin" />
                        Tandai tujuan
                      </button>
                    )}
                  </div>
                ))}
              </>
            )}
            {mode === "bag" && g && (
              <>
                <small>{g.inventory.length} / 4 SLOT</small>
                <h2>Bekal perjalanan</h2>
                {g.inventory.length === 0 && (
                  <p>
                    Bekalmu kosong. Tekan R di dekat makanan untuk membawanya.
                  </p>
                )}
                {g.inventory.map((id, i) => (
                  <div className="row" key={i}>
                    <span>
                      {spots.find((p) => p.id === id)?.label} (+
                      {id === "fish" || id === "roof" ? 25 : 12})
                    </span>
                    <button
                      onClick={() => {
                        g.inventory.splice(i, 1);
                        notify(eat(g, id));
                        void persist();
                        refresh((v) => v + 1);
                      }}
                    >
                      Makan
                    </button>
                    <button
                      onClick={() => {
                        g.inventory.splice(i, 1);
                        void persist();
                        refresh((v) => v + 1);
                      }}
                    >
                      Buang
                    </button>
                  </div>
                ))}
              </>
            )}
            {mode === "files" && (
              <>
                <h2>Simpanan lokal</h2>
                <p>
                  Progres tersimpan di browser ini. Ekspor salinan sebelum
                  menghapus data browser atau berpindah perangkat.
                </p>
                <div className="menuBtns">
                  {g && btn("Ekspor JSON", "save", exportFile)}
                  {btn("Impor JSON", "bag", () => file.current?.click())}
                  {btn("Pulihkan cadangan", "save", () => {
                    if (!g || confirm("Muat cadangan dan tinggalkan sesi ini?"))
                      void restore("backup");
                  })}
                </div>
                <input
                  hidden
                  type="file"
                  accept=".json,application/json"
                  ref={file}
                  onChange={(e) => {
                    void upload(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </>
            )}
          </section>
        </div>
      )}
      {message && (
        <div
          className={mode === "play" ? "toast playing" : "toast"}
          role="status"
        >
          {message}
        </div>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
