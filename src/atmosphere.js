import * as T from "three";

// One low-resolution radial texture shared by all contact shadows and lamp halos.
function falloff() {
  const size = 64;
  const bytes = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const offset = (y * size + x) * 4;
      const radius =
        Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) / (size / 2);
      bytes.set(
        [255, 255, 255, 255 * Math.pow(Math.max(0, 1 - radius * radius), 2.5)],
        offset,
      );
    }
  const texture = new T.DataTexture(bytes, size, size);
  texture.magFilter = texture.minFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function skyDome() {
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      horizon: { value: new T.Color() },
      zenith: { value: new T.Color() },
      daylight: { value: 1 },
      solar: { value: new T.Vector3() },
    },
    vertexShader: `
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 ray;
      uniform vec3 horizon, zenith, solar;
      uniform float daylight;
      void main(){
        vec3 dir=normalize(ray);
        float height=clamp(dir.y*1.85,0.,1.);
        vec3 col=mix(horizon,zenith,1.-pow(1.-height,2.2));
        float distanceToSun=length(dir-solar);
        vec3 light=mix(vec3(.48,.61,.91),vec3(1.,.84,.48),daylight);
        col+=light*(.29*exp(-distanceToSun*5.)+.33*exp(-distanceToSun*19.));
        col=mix(col,light*1.36,1.-smoothstep(.042,.045,distanceToSun));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  });
  const dome = new T.Mesh(new T.SphereGeometry(115, 32, 16), material);
  dome.renderOrder = 5;
  dome.frustumCulled = false;
  return dome;
}

function flock() {
  // Each pair of bent wings shares a single dynamic geometry.
  const vertices = new T.BufferAttribute(new Float32Array(5 * 12 * 3), 3);
  vertices.setUsage(T.DynamicDrawUsage);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", vertices);
  const birds = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({ color: "#5a4652", side: T.DoubleSide }),
  );
  birds.frustumCulled = false;
  function fly(time) {
    for (let i = 0; i < 5; i++) {
      const x = -9 + Math.sin(time * 0.061 + i * 0.061) * 14;
      const y = 10 + i * 0.58 + Math.sin(time * 0.48 + i * 0.55);
      const z = -10 + i * 2.24 + Math.cos(time * 0.061) * 11;
      const rise = Math.sin(time * 5.8 + i * 1.4) * 0.25;
      for (const side of [-1, 1]) {
        const k = i * 12 + (side < 0 ? 0 : 6);
        vertices.setXYZ(k, x, y, z - 0.06);
        vertices.setXYZ(k + 1, x + 0.19 * side, y + 0.14, z);
        vertices.setXYZ(k + 2, x, y, z + 0.1);
        vertices.setXYZ(k + 3, x + 0.19 * side, y + 0.14, z);
        vertices.setXYZ(k + 4, x + 0.49 * side, y + rise, z + 0.08);
        vertices.setXYZ(k + 5, x, y, z + 0.1);
      }
    }
    vertices.needsUpdate = true;
  }
  return { birds, fly };
}

export function atmosphere(scene, lamps, lighting, actors) {
  const dome = skyDome(),
    { birds, fly } = flock();
  const sky = dome.material.uniforms;
  const gradient = falloff();
  const shade = new T.MeshBasicMaterial({
    map: gradient,
    color: "#2f1c30",
    transparent: true,
    opacity: 0.61,
    depthWrite: false,
  });
  const shadow = new T.Mesh(new T.PlaneGeometry(2, 2), shade);
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow, dome, birds);
  for (const [id, actor] of actors) {
    const contact = shadow.clone();
    contact.scale.set(id === "sari" ? 0.8 : 0.71, 0.91, 1);
    contact.position.y = 0.04;
    actor.add(contact);
  }
  const halo = new T.SpriteMaterial({
    map: gradient,
    color: "#ffa443",
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const lampColor = lamps.children[0].material.color;
  for (const lamp of lamps.children.slice()) {
    const sprite = new T.Sprite(halo);
    sprite.position.copy(lamp.position);
    sprite.scale.setScalar(2.1);
    lamps.add(sprite);
  }
  const daylightTop = new T.Color("#429fd4"),
    daylightBottom = new T.Color("#fdf0cf");
  const dawnTop = new T.Color("#779eda"),
    dawnBottom = new T.Color("#ffd5a1");
  const nightTop = new T.Color("#0c1736"),
    nightBottom = new T.Color("#65537b");
  const paneDay = new T.Color("#31565e"),
    paneNight = new T.Color("#ffd087");
  const lampDay = new T.Color("#c47746"),
    lampNight = new T.Color("#ffea9b");
  function update(camera, time, minutes, day, menu, low) {
    const blue = menu ? 0.37 : T.MathUtils.smoothstep(day, 0.58, 1);
    const lights = 1 - T.MathUtils.smoothstep(day, 0.23, 0.74);
    sky.horizon.value
      .copy(nightBottom)
      .lerp(dawnBottom, day)
      .lerp(daylightBottom, blue);
    sky.zenith.value.copy(nightTop).lerp(dawnTop, day).lerp(daylightTop, blue);
    sky.solar.value
      .set(
        -0.91,
        menu ? 0.241 : 0.19 + blue * 0.46,
        -0.37 + Math.sin((minutes * Math.PI) / 720) * 0.35,
      )
      .normalize();
    sky.daylight.value = day;
    dome.position.copy(camera.position);
    scene.fog.color.copy(sky.horizon.value);
    scene.fog.density = menu ? 0.028 : 0.0175;
    lighting.windows.color.copy(paneDay).lerp(paneNight, lights);
    lighting.glow.opacity = lights;
    lampColor.copy(lampDay).lerp(lampNight, lights);
    halo.opacity = lights * 0.68;
    halo.visible = lights > 0.01;
    birds.visible = !low && day > 0.29;
    if (birds.visible) fly(time);
  }
  return {
    shadow,
    update,
    dispose() {
      gradient.dispose();
      halo.dispose();
    },
  };
}
