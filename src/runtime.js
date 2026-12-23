import { terrain } from "./traversal.js";
import { motion, animateCat, pawDust } from "./motion.js";
import { atmosphere } from "./atmosphere.js";
import * as T from "three";
import { buildWorld, cat } from "./world.js";
import {
  locate,
  spots,
  clamp,
  tick,
  checkpoint,
  growth,
  edge,
  destination,
  startAlley,
} from "./game.ts";

export function startWorld(
  canvas,
  api,
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
  }),
) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(55, 1, 0.07, 170);
  scene.background = new T.Color("#f9d5a0");
  scene.fog = new T.FogExp2("#f2d4a8", 0.022);
  const ambient = new T.HemisphereLight("#fffbf1", "#c6bbd7", 2.1);
  scene.add(ambient);
  const sun = new T.DirectionalLight("#ffebc6", 2.5);
  sun.position.set(-12, 19, 9);
  scene.add(sun);
  const { solids, actors, neighbors, supplies, lamps, lighting } =
    buildWorld(scene);
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = T.PCFShadowMap;
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -28,
    right: 28,
    top: 28,
    bottom: -28,
    near: 0.1,
    far: 84,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.position.set(23, 32, 17);
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.normalBias = 0.035;
  const mood = atmosphere(scene, lamps, lighting, actors);
  const { shadow } = mood;
  const dust = pawDust(scene);
  let runBlend = 0,
    cameraHeight = 0;
  const damp = T.MathUtils.damp;
  let viewDistance = 0,
    stride = 0,
    lift = 0,
    clock = 0,
    ratio = 1,
    cap = 1;
  let elapsed = 0,
    frames = 0,
    slow = 0,
    fast = 0;
  const samples = [];
  function measure(seconds) {
    if (!seconds) return;
    elapsed += seconds;
    frames++;
    samples.push(seconds * 1000);
    if (elapsed < 1) return;
    const fps = frames / elapsed;
    const info = renderer.info.render;
    if (api.settings().metrics) {
      samples.sort((a, b) => a - b);
      const output = document.getElementById("metrics");
      if (output)
        output.textContent =
          Math.round(fps) +
          " FPS | p95 " +
          Math.round(samples[Math.floor(samples.length * 0.95)]) +
          " ms | " +
          info.calls +
          " draws | " +
          info.triangles +
          " tris";
    }
    slow = fps < 39 ? slow + 1 : 0;
    fast = fps > 56 ? fast + 1 : 0;
    const next = clamp(
      ratio + (slow >= 2 ? -0.125 : fast >= 6 ? 0.125 : 0),
      Math.min(0.75, cap),
      cap,
    );
    if (next !== ratio) {
      ratio = next;
      renderer.setPixelRatio(ratio);
      slow = fast = 0;
    }
    elapsed = frames = samples.length = 0;
  }
  const beaconGeometry = new T.OctahedronGeometry(0.24);
  for (const [id, mesh] of supplies) {
    const water = spots.find((p) => p.id === id).kind === "water";
    const beacon = new T.Mesh(
      beaconGeometry,
      new T.MeshBasicMaterial({
        color: water ? "#3bdbff" : "#ff9838",
        depthTest: false,
        depthWrite: false,
        transparent: true,
      }),
    );
    beacon.position.set(mesh.position.x, 1, mesh.position.z);
    beacon.renderOrder = 10;
    scene.add(beacon);
    mesh.userData.beacon = beacon;
  }
  const colors = { Jingga: "#ef8839", Abu: "#8191a4", Krem: "#f6d59e" };
  // A small suspended marker guides the current journal objective.
  const marker = new T.Mesh(
    new T.OctahedronGeometry(0.19),
    new T.MeshBasicMaterial({ color: "#ffe399" }),
  );
  scene.add(marker);
  function shopSign(title, width, x, y, z, angle) {
    const sign = document.createElement("canvas");
    sign.width = 768;
    sign.height = 144;
    const ctx = sign.getContext("2d");
    ctx.fillStyle = "#174e4b";
    ctx.fillRect(0, 0, 768, 144);
    ctx.strokeStyle = "#eabb79";
    ctx.lineWidth = 4;
    ctx.strokeRect(7, 7, 754, 130);
    ctx.fillStyle = "#fff3cc";
    ctx.font = "bold 73px Georgia";
    ctx.textAlign = "center";
    ctx.fillText(title, 384, 96);
    for (const cx of [48, 720]) {
      ctx.fillStyle = "#ec9764";
      ctx.fillRect(cx - 9, 67, 18, 10);
      ctx.fillRect(cx - 5, 63, 10, 18);
    }
    const map = new T.CanvasTexture(sign);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const board = new T.Mesh(
      new T.PlaneGeometry(width, (width * 144) / 768),
      new T.MeshBasicMaterial({ map }),
    );
    board.rotation.y = angle;
    board.position.set(x, y, z);
    scene.add(board);
    return map;
  }
  const signs = [
    shopSign("Warung Bu Sari", 3.98, -5.21, 3.65, 2.8, Math.PI / 2),
    shopSign("Kampung Rimbun", 4.39, 0, 2.994, 18.78, Math.PI),
    shopSign(
      "Gang Kardus",
      2.85,
      startAlley.x + 2.902,
      2.84,
      startAlley.z,
      Math.PI / 2,
    ),
  ];
  let motionState = motion(),
    turn = 0;
  const cats = Object.fromEntries(
    Object.entries(colors).map(([id, c]) => {
      const animal = cat(c);
      scene.add(animal.root);
      animal.root.visible = false;
      return [id, animal];
    }),
  );
  let yaw = 0,
    pitch = 0.164,
    velocity = 0,
    grounded = false,
    phase = 0,
    prev = 0,
    hud = 0,
    frame = 0,
    last = null,
    drag = false,
    quality = "",
    prevMode = "",
    ground = 0;
  const keys = new Set(),
    target = new T.Vector3(),
    offset = new T.Vector3();
  let radius = 0.22,
    perspective = 0,
    grooming = 0,
    senseUntil = 0,
    senseReady = 0;
  const land = terrain(solids);
  const blocked = (x, z, y) => land.blocked(x, z, y, radius);
  api.map?.(solids.filter((b) => b.h > 2 && !b.base));
  let climb = null,
    lastGround = -1;
  function direction() {
    const f =
      Number(keys.has("KeyW") || keys.has("ArrowUp")) -
      Number(keys.has("KeyS") || keys.has("ArrowDown"));
    const s =
      Number(keys.has("KeyD") || keys.has("ArrowRight")) -
      Number(keys.has("KeyA") || keys.has("ArrowLeft"));
    return [
      s * Math.cos(yaw) - f * Math.sin(yaw),
      -s * Math.sin(yaw) - f * Math.cos(yaw),
    ];
  }
  const clear = () => {
    keys.clear();
    drag = false;
  };
  function down(e) {
    if (api.mode() !== "play" || e.altKey || e.metaKey || e.ctrlKey) return;
    if (
      ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
        e.code,
      )
    )
      e.preventDefault();
    keys.add(e.code);
    if (e.repeat) return;
    command(e.code);
  }
  function command(code) {
    if (api.mode() !== "play") return;
    if (code === "KeyF") motionState.meow = 0.46;
    if (climb && (code === "Space" || code === "KeyG")) return;
    if (code === "KeyC") {
      perspective = (perspective + 1) % 3;
      api.notify(
        ["Kamera mengikuti", "Mata kucing", "Pandangan atas"][perspective],
      );
    }
    if (code === "KeyQ") {
      if (clock < senseReady)
        api.notify(
          "Indra siap dalam " + Math.ceil(senseReady - clock) + " detik.",
        );
      else {
        senseUntil = clock + 4;
        senseReady = clock + 12;
        api.notify("Indra kucing, jingga untuk makanan, biru untuk air.");
      }
    }
    if (code === "KeyG" && grounded && !grooming) {
      grooming = 2;
      api.notify("Membersihkan bulu...");
    }
    if (code === "Space") grooming = 0;
    if (code === "Space" && (grounded || clock - lastGround < 0.09)) {
      const g = api.game();
      if (g.needs.energy > 1) {
        const end = land.ledge(g, ...direction());
        if (end && grounded) {
          climb = { x: g.x, y: g.y, z: g.z, end, t: 0 };
          velocity = 0;
        } else velocity = 6.3;
        lastGround = -1;
        grounded = false;
        g.needs.energy -= 0.35;
      }
    }
  }
  api.bindControls?.(command);
  const up = (e) => keys.delete(e.code);
  const press = (e) => {
    if (api.mode() === "play") {
      drag = true;
      canvas.setPointerCapture(e.pointerId);
    }
  };
  const move = (e) => {
    if (drag && api.mode() === "play") {
      yaw -= e.movementX * 0.005 * api.settings().sensitivity;
      pitch = clamp(
        pitch + e.movementY * 0.005 * (api.settings().invert ? -1 : 1),
        0.06,
        1.2,
      );
    }
  };
  const release = () => {
    drag = false;
  };
  const onBlur = () => {
    clear();
    if (api.mode() === "play") api.pause();
  };
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", onBlur);
  canvas.addEventListener("pointerdown", press);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("lostpointercapture", release);
  const visibility = () => {
    if (document.hidden) onBlur();
    prev = 0;
  };
  document.addEventListener("visibilitychange", visibility);
  let width = 0,
    height = 0;
  function render(t) {
    frame = requestAnimationFrame(render);
    const interval = prev ? (t - prev) / 1000 : 0;
    const dt = Math.min(0.1, interval);
    prev = t;
    if (document.hidden) return;
    const g = api.game(),
      mode = api.mode(),
      menu = !g,
      settings = api.settings();
    const resize =
      width !== canvas.clientWidth ||
      height !== canvas.clientHeight ||
      quality !== settings.quality;
    if (resize) {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      quality = settings.quality;
      cap = Math.min(
        devicePixelRatio,
        quality === "Rendah" ? 1 : quality === "Sedang" ? 1.25 : 1.75,
      );
      ratio = cap;
      renderer.setPixelRatio(ratio);
      renderer.shadowMap.enabled = quality !== "Rendah";
      renderer.shadowMap.needsUpdate = true;
      renderer.setSize(width, height, false);
      cam.aspect = width / Math.max(1, height);
      cam.updateProjectionMatrix();
    }
    if (!resize && mode === prevMode && !menu && mode !== "play") return;
    if (mode === "play" || menu) clock += dt;
    if (mode !== prevMode) {
      elapsed = frames = samples.length = slow = fast = 0;
      clear();
      prevMode = mode;
    }
    if (g !== last) {
      motionState = motion();
      turn = 0;
      climb = null;
      lastGround = -1;
      perspective = 0;
      grooming = senseReady = senseUntil = 0;
      radius = g ? 0.22 * growth(g).scale : 0.22;
      yaw = g ? g.angle - Math.PI : 0;
      viewDistance = settings.distance;
      stride = lift = runBlend = 0;
      cameraHeight = g?.y ?? 0;
      dust(null);
      velocity = 0;
      grounded = false;
      if (g && blocked(g.x, g.z, g.y)) checkpoint(g);
      last = g;
    }
    const actor = cats[g?.coat ?? api.preview?.() ?? "Jingga"];
    for (const animal of Object.values(cats))
      animal.root.visible = animal === actor;
    let daylight = 1;
    if (menu) {
      actor.root.position.set(10.8, 3.91, 15.5);
      actor.root.scale.setScalar(cam.aspect < 1 ? 1.06 : 1.42);
      actor.root.rotation.y = 1.69;
      animateCat(actor, motionState, dt, clock, 0, 0, 0, 0, 0, 0, true);
      cam.position.set(13.58, 5.78, 19.13);
      if (cam.aspect < 1) cam.lookAt(10.68, 3.63, 15.41);
      else cam.lookAt(cam.aspect < 1.55 ? 9.33 : 8.57, 4.93, 15.78);
      ground = 3.91;

      ambient.intensity = 2.23;
      sun.intensity = 2.5;
    } else {
      const active = mode === "play";
      const scale = growth(g).scale;
      if (radius !== scale * 0.22) {
        radius = scale * 0.22;
        if (blocked(g.x, g.z, g.y)) checkpoint(g);
      }
      const moving =
        active &&
        (keys.has("KeyW") ||
          keys.has("KeyS") ||
          keys.has("KeyD") ||
          keys.has("KeyA") ||
          [...keys].some((k) => k.startsWith("Arrow")));
      if (active) {
        const [sx, sz] = direction();
        if (moving) grooming = 0;
        if (grooming > 0) {
          grooming = Math.max(0, grooming - dt);
          if (!grooming) api.groom(g);
        }
        const sprint =
          moving &&
          (keys.has("ShiftLeft") || keys.has("ShiftRight")) &&
          g.needs.energy > 5 &&
          g.needs.hydration > 14;
        runBlend = damp(runBlend, sprint ? 1 : 0, 12, dt);
        const dist =
          ((3.2 + runBlend * 2.3) * dt) / Math.max(1, Math.hypot(sx, sz));
        let dx = sx * dist,
          dz = sz * dist;
        const ox = g.x,
          oz = g.z;
        const climbing = !!climb;
        if (climb) {
          const c = climb;
          c.t = Math.min(1, c.t + dt / 0.54);
          const blend = T.MathUtils.smoothstep(c.t, 0.14, 1);
          dx = c.end.x - c.x;
          dz = c.end.z - c.z;
          g.x = c.x + dx * blend;
          g.z = c.z + dz * blend;
          g.y =
            c.y +
            (c.end.y - c.y) * (1 - (1 - c.t) ** 3) +
            0.22 * Math.sin(c.t * Math.PI);
          motionState.climb = Math.sin(c.t * Math.PI);
          if (c.t === 1) {
            climb = null;
            motionState.land = 0.76;
          }
        } else {
          // Small collision steps keep fast sprints and sloped tiles stable at low FPS.
          const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.12));
          for (let i = 0; i < steps; i++) {
            if (!blocked(g.x + dx / steps, g.z, g.y))
              g.x = clamp(g.x + dx / steps, -edge, edge);
            if (!blocked(g.x, g.z + dz / steps, g.y))
              g.z = clamp(g.z + dz / steps, -edge, edge);
            if (grounded) {
              const floor = land.floor(g.x, g.z, g.y + 0.095, radius);
              if (Math.abs(floor - g.y) < 0.11) g.y = floor;
            }
          }
        }
        g.distance += Math.hypot(g.x - ox, g.z - oz);
        const traveled = Math.hypot(g.x - ox, g.z - oz);
        turn = 0;
        if (dx || dz) {
          const delta = Math.atan2(dx, dz) - g.angle;
          turn = Math.atan2(Math.sin(delta), Math.cos(delta));
          g.angle +=
            Math.atan2(Math.sin(delta), Math.cos(delta)) *
            (1 - Math.exp(-16 * dt));
        }
        stride = damp(
          stride,
          grounded && traveled > 0.0001 ? (sprint ? 1 : 0.72) : 0,
          14,
          dt,
        );
        phase += (traveled * (3.68 - 0.83 * runBlend)) / scale;
        ground = land.floor(g.x, g.z, g.y + 0.095, radius);
        if (!climbing) {
          const overhead =
            land.ceiling(g.x, g.z, g.y + 0.01, radius) - scale * 1.35;
          g.y += velocity * dt - 7 * dt * dt;
          velocity -= 14 * dt;
          if (g.y > overhead && velocity > 0) {
            g.y = Math.max(ground, overhead);
            velocity = 0;
          }
          if (g.y <= ground) {
            if (velocity < -2) motionState.land = 1;
            g.y = ground;
            grounded = true;
            velocity = 0;
          } else grounded = false;
        } else grounded = !climb;
        if (grounded) lastGround = clock;
        dust(
          g,
          dt,
          phase,
          grounded && traveled > 0.001 && sprint,
          motionState.land >= 0.99,
          quality !== "Rendah" && perspective !== 1,
        );
        tick(g, dt, sprint);
        if (g.waypoint) {
          const point = destination(g);
          if (point) {
            const p = locate(point, g);
            if (Math.hypot(g.x - p.x, g.z - p.z, g.y - (p.y ?? 0)) < 1.45) {
              g.waypoint = "";
              api.notify("Tiba di " + p.label + ".");
            }
          }
        }
        lift = damp(lift, grounded ? 0 : 1, 18, dt);
        hud += dt;
        if (hud > 0.12) {
          api.update(hud, {
            yaw,
            perspective,
            grooming,
            sense: Math.max(0, Math.ceil(senseUntil - clock)),
            cooldown: Math.max(0, Math.ceil(senseReady - clock)),
            ledge: grounded ? land.ledge(g, sx, sz)?.label : "",
            climbing: climb?.end.label,
          });
          hud = 0;
        }
      }
      actor.root.position.set(g.x, g.y + 0.029, g.z);
      actor.root.rotation.y = g.angle;
      actor.root.scale.setScalar(scale);
      if (active)
        animateCat(
          actor,
          motionState,
          dt,
          clock,
          phase,
          stride,
          lift,
          turn,
          velocity,
          grooming,
        );
      cameraHeight = clamp(
        damp(cameraHeight, g.y, 14, dt),
        g.y - 0.24,
        g.y + 0.28,
      );
      target.set(g.x, cameraHeight + 0.42 + 0.59 * scale, g.z);
      const length = settings.distance;
      offset.set(
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(yaw) * Math.cos(pitch),
      );
      // Ray against padded wall boxes. Retract immediately, ease back into open space.
      let safe = length;
      for (const wall of land.cameraWalls(g.x, g.z)) {
        const top =
          wall.cameraHeight ??
          (wall.ridge
            ? wall.h + wall.slope * (wall.ridge === "x" ? wall.w : wall.d) * 0.5
            : wall.h);
        if (top <= target.y || (wall.ridge && g.y >= wall.h - 0.09)) continue;
        const extra = wall.cameraHeight ? 0.22 : 0;
        const halfX = wall.w * 0.5 + 0.13 + extra,
          halfZ = wall.d * 0.5 + 0.13 + extra;
        const x1 = (wall.x - halfX - target.x) / (offset.x || 1e-9);
        const x2 = (wall.x + halfX - target.x) / (offset.x || 1e-9);
        const z1 = (wall.z - halfZ - target.z) / (offset.z || 1e-9);
        const z2 = (wall.z + halfZ - target.z) / (offset.z || 1e-9);
        const enter = Math.max(
          0,
          ((wall.base ?? 0) - 0.12 - target.y) / offset.y,
          Math.min(x1, x2),
          Math.min(z1, z2),
        );
        const exit = Math.min(
          Math.max(x1, x2),
          Math.max(z1, z2),
          (top + 0.1 - target.y) / offset.y,
        );
        if (enter <= exit) safe = Math.min(safe, Math.max(0.12, enter - 0.045));
      }
      viewDistance = Math.min(safe, damp(viewDistance, safe, 7, dt));
      actor.root.visible = viewDistance > 0.65;
      cam.position.copy(target).addScaledVector(offset, viewDistance);
      if (perspective === 1) {
        actor.root.visible = false;
        cam.position.set(g.x, g.y + 1.06 * scale, g.z);
        cam.rotation.set(0.28 - pitch, yaw, 0, "YXZ");
      } else if (perspective === 2) {
        actor.root.visible = true;
        cam.position.set(
          g.x + Math.sin(yaw) * 0.2,
          Math.min(g.y + 15, land.ceiling(g.x, g.z, g.y + 0.01, 0.32) - 0.13),
          g.z + Math.cos(yaw) * 0.2,
        );
        cam.lookAt(target);
      } else cam.lookAt(target);
      daylight = clamp(
        (Math.sin((((g.time % 1440) - 360) / 1440) * Math.PI * 2) + 0.2) * 2,
        0,
        1,
      );
      ambient.intensity = 0.84 + daylight * 1.21;
      sun.intensity = 0.35 + daylight * 2.09;
    }
    const dest = g ? destination(g) : null;
    marker.visible = !!dest;
    if (dest) {
      const pos = locate(dest, g);
      marker.position.set(
        pos.x,
        (pos.y ?? 0) + 1.53 + 0.1 * Math.sin(g.time * 2.5),
        pos.z,
      );
      marker.rotation.y = g.time;
    }
    mood.update(
      cam,
      clock,
      g?.time ?? 420,
      daylight,
      menu,
      quality === "Rendah",
    );
    lighting.animate(clock, quality === "Rendah");
    shadow.position.set(
      actor.root.position.x,
      ground + 0.043,
      actor.root.position.z,
    );
    shadow.scale.setScalar(actor.root.scale.x);
    shadow.scale.x *= 0.45;
    shadow.scale.y *= 1.04;
    shadow.rotation.z = actor.root.rotation.y;
    shadow.visible = perspective !== 1;
    for (const [id, mesh] of supplies) {
      mesh.visible = !g || !(g.ready[id] > g.time);
      const sense = mesh.userData.beacon;
      sense.visible = !!g && mesh.visible && clock < senseUntil;
      if (sense.visible)
        sense.position.y = mesh.position.y + 1.02 + 0.12 * Math.sin(clock * 4);
    }
    for (const p of spots) {
      const a = actors.get(p.id);
      if (a) {
        const v = locate(p, g ?? { time: 420 });
        a.position.set(v.x, 0.029, v.z);
        const distance = Math.hypot(
          actor.root.position.x - v.x,
          actor.root.position.z - v.z,
        );
        const neighbor = neighbors.get(p.id);
        let heading = 1.3;
        if (distance < 3.4 && !menu) heading = Math.atan2(g.x - v.x, g.z - v.z);
        else if (neighbor)
          heading =
            p.id === "abu"
              ? Math.cos((g?.time ?? 420) / 18) > 0
                ? Math.PI / 2
                : -Math.PI / 2
              : Math.cos((g?.time ?? 420) / 30) > 0
                ? 0
                : Math.PI;
        const delta = heading - a.rotation.y;
        a.rotation.y +=
          Math.atan2(Math.sin(delta), Math.cos(delta)) *
          (1 - Math.exp(-5 * dt));
        if (neighbor) {
          const cycle = clock + (p.id === "abu" ? 1 : 4);
          neighbor.motion ??= motion();
          const walking = !menu && distance > 3.4;
          animateCat(
            neighbor,
            neighbor.motion,
            dt,
            cycle,
            cycle * 2.1,
            walking ? 0.19 : 0,
            0,
            0,
            0,
            0,
          );
        }
      }
    }
    renderer.render(scene, cam);
    if (mode === "play" && interval < 0.5) measure(interval);
  }
  frame = requestAnimationFrame(render);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
    window.removeEventListener("blur", onBlur);
    document.removeEventListener("visibilitychange", visibility);
    canvas.removeEventListener("pointerdown", press);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", release);
    canvas.removeEventListener("lostpointercapture", release);
    scene.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
      if (o.isMesh) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    mood.dispose();
    lighting.dispose();
    sun.shadow.dispose();
    for (const texture of signs) texture.dispose();
    renderer.dispose();
  };
}
