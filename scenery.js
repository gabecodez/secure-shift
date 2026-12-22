import * as THREE from './vendor/three.module.min.js';

export function dressCampus(scene, districts, { box, texture, lambert, glow, collision }) {
  const concrete = lambert(0x536270);
  const graphite = lambert(0x283541);
  const steel = lambert(0x66737e);
  const rubber = lambert(0x10191d);
  const paint = lambert(0xd1d9c8);
  const rust = lambert(0x966344);
  const warm = glow(0xffca88);
  const blue = glow(0x8dd1e3);
  const warning = glow(0xfa765e);
  const wheel = new THREE.CylinderGeometry(.55, .55, .32, 10);
  const facade = texture(128, 96, (ctx, w, h) => {
    ctx.fillStyle = '#313f53';
    ctx.fillRect(0, 0, w, h);
    for (let y = 6; y < h; y += 29) {
      ctx.fillStyle = '#627489';
      ctx.fillRect(0, y - 2, w, 2);
      for (let x = 7; x < w; x += 24) {
        ctx.fillStyle = (x * y) % 7 > 3 ? '#ad9169' : '#152334';
        ctx.fillRect(x, y, 18, 18);
        ctx.fillStyle = '#09192691';
        ctx.fillRect(x + 8, y, 2, 18);
      }
    }
  });
  const glass = new THREE.MeshLambertMaterial({ map: facade, emissive: 0x3a4855, emissiveIntensity: .34 });
  const poolTexture = texture(128, 128, (ctx, w, h) => {
    const gradient = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    gradient.addColorStop(0, '#ffffffba');
    gradient.addColorStop(.3, '#ffffff75');
    gradient.addColorStop(1, '#ffffff00');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  });
  const amberPool = new THREE.MeshBasicMaterial({
    map: poolTexture, color: 0xffb36b, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .38
  });
  const cyanPool = amberPool.clone();
  cyanPool.color.setHex(0x69cbd6);
  cyanPool.opacity = .31;
  const reflectionTexture = texture(64, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      const fade = (1 - Math.abs(y / h - .48) * 1.95) ** 2;
      const spread = 3 + (y * 17 % 13);
      ctx.fillStyle = `rgba(240,244,255,${fade * (.22 + (y * 7 % 11) * .059)})`;
      ctx.fillRect(w / 2 - spread, y, spread * 2, y % 4 ? 1 : 2);
    }
  });
  const reflection = new THREE.MeshBasicMaterial({
    map: reflectionTexture, color: 0xf3b477, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, opacity: .6
  });
  const blueReflection = reflection.clone();
  blueReflection.color.setHex(0x79ccd8);
  function pool(x, z, size, material) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size * .82), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, .07, z);
    scene.add(mesh);
  }
  function streak(x, z, width, length, material) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, length), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, .081, z);
    scene.add(mesh);
  }

  const pavers = lambert(0x485c67);
  for (const x of [-9.4, 9.4]) {
    for (let z = 9; z < 32; z += 2.25) {
      box(scene, 1.40, .024, 2.19, x, .035, z, pavers);
    }
  }
  for (const [i, x] of [-7.8, -5.55, 5.55, 7.8].entries()) {
    streak(x, 8.1, 2.4, 9.4, i === 0 || i === 3 ? reflection : blueReflection);
  }

  function vehicle(x, z, tint, angle = 0) {
    const van = new THREE.Group();
    van.position.set(x, .04, z);
    van.rotation.y = angle;
    scene.add(van);
    box(van, 2.23, 1.29, 4.65, 0, 1.13, 0, tint);
    box(van, 2.18, 1.31, 2.43, 0, 2.02, -.91, tint);
    box(van, 2.02, .59, .035, 0, 2.18, .326, graphite);
    box(van, 1.8, .31, .041, 0, 2.27, .351, steel);
    box(van, 2.27, .28, .25, 0, .55, 2.32, steel);
    box(van, 2.27, .25, .22, 0, .55, -2.32, graphite);
    for (const side of [-1, 1]) {
      box(van, .56, .32, .07, side * .78, 1.15, 2.355, warm);
      box(van, .27, .37, .07, side * .83, 1.12, -2.349, warning);
      box(van, .037, .62, .67, side * 1.11, 2.23, -.2, graphite);
      box(van, .039, .15, 2.87, side * 1.13, 1.4, -.47, blue);
      for (const offset of [-1.44, 1.4]) {
        const tire = new THREE.Mesh(wheel, rubber);
        tire.position.set(side * 1.1, .53, offset);
        tire.rotation.z = Math.PI / 2;
        van.add(tire);
        box(van, .035, .43, .42, side * 1.28, .52, offset, steel);
      }
    }
    const sideOn = Math.abs(angle) > .5;
    collision.push({ x, z, width: sideOn ? 4.8 : 2.4, depth: sideOn ? 2.4 : 4.8, tall: true });
  }

  for (const [i, district] of districts.entries()) {
    const { x, z, width, depth } = district;
    const edge = z - depth * .49;
    const size = width * (.6 + (i % 3) * .1);
    const height = [9.3, 11.5, 15.5, 9.5, 7.9, 7.3, 8.6][i];
    const setback = [2.5, 2.7, 3.8, 2.7, 2.3, 2.2, 2.0][i];
    box(scene, size, height, setback, x, height / 2, edge - setback / 2 - .29, concrete);
    box(scene, size - .64, height - 4.7, .065, x, (height + 4.7) / 2, edge - .245, glass);
    box(scene, size + .48, .28, setback + .44, x, height, edge - setback / 2 - .29, steel);
    collision.push({ x, z: edge - setback / 2 - .29, width: size, depth: setback, tall: true });
    for (let col = -size / 2 + 2; col < size / 2 - 1; col += 4.1) {
      box(scene, .12, height - 4.5, .22, x + col, (height + 4.5) / 2, edge - .187, graphite);
    }
    for (const side of [-1, 1]) {
      const px = x + side * (width / 2 - 2);
      box(scene, .5, .92, .65, px, .46, z + depth * .43, steel);
      box(scene, .5, .13, .65, px, .78, z + depth * .43, warm);
      pool(px, z + depth * .42, 7.5, amberPool);
      pool(x + side * 4.1, z, 12, cyanPool);
    }
  }

  for (const y of [9.8, 8.95]) box(scene, 2.4, .75, .13, 35.9, y, -22.02, blue);
  box(scene, .75, 2.45, .13, 35.9, 9.38, -21.99, blue);
  vehicle(45.4, 35.4, paint, Math.PI / 2);
  vehicle(-30.1, 44.8, lambert(0x4f746e), Math.PI / 2);
  vehicle(16.8, 2.2, lambert(0x676177), Math.PI / 2);

  for (const [x, z] of [[-8, 16], [8, 16], [-8, 27], [8, 27], [8, -5.7], [-8, -5.7], [7.5, -28], [-7.5, -28]]) {
    box(scene, .33, 1.18, .33, x, .59, z, graphite);
    box(scene, .36, .12, .36, x, 1.14, z, blue);
    pool(x, z, 8.4, cyanPool);
    streak(x, z + 1.9, 1.7, 5.3, blueReflection);
  }

  for (const [x, z] of [[-17, 33], [-32, 34], [26, 25], [43, 23], [-23, -26], [27, -16], [-12, 31]]) {
    box(scene, 2.8, .15, .75, x, .72, z, rust);
    box(scene, 2.8, .38, .12, x, 1.06, z - .31, rust);
    for (const side of [-1, 1]) box(scene, .15, .68, .65, x + side * 1.15, .344, z, graphite);
    collision.push({ x, z, width: 2.75, depth: .74 });
  }

  for (const [x, z] of [[-7, 7], [7, 7], [-20, -5], [20, -5], [-20, 44], [20, 44], [-48, -5], [48, -5]]) {
    pool(x + .48, z, 14, amberPool);
  }

  const count = 290;
  const rainPositions = new Float32Array(count * 6);
  const rain = new THREE.BufferGeometry();
  const coordinates = new THREE.BufferAttribute(rainPositions, 3);
  coordinates.setUsage(THREE.DynamicDrawUsage);
  rain.setAttribute('position', coordinates);
  const drops = new THREE.LineSegments(rain, new THREE.LineBasicMaterial({
    color: 0xa6c9ed, transparent: true, opacity: .27, depthWrite: false
  }));
  drops.frustumCulled = false;
  scene.add(drops);
  const particles = Array.from({ length: count }, (_, index) => ({
    x: ((index * 13.29) % 41) - 20.5,
    y: (index * 1.71) % 14,
    z: ((index * 7.317) % 42) - 21
  }));

  return (position, dt, animate) => {
    drops.visible = animate;
    if (!animate) return;
    for (const [index, drop] of particles.entries()) {
      drop.y = (drop.y - dt * 10 + 14) % 14;
      const x = position.x + drop.x + drop.y * .12;
      const z = position.z + drop.z;
      const i = index * 2;
      coordinates.setXYZ(i, x, drop.y, z);
      coordinates.setXYZ(i + 1, x + .07, drop.y + .58, z + .07);
    }
    coordinates.needsUpdate = true;
  };
}
