import * as THREE from './vendor/three.module.min.js';

const surface = new THREE.BoxGeometry(1, 1, 1);
const lambert = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
const glow = color => new THREE.MeshBasicMaterial({ color });
const metal = lambert(0x354759);
const dark = lambert(0x161f2d);
const trim = lambert(0x71818a);
const ivory = lambert(0xb7afa0);
const amber = glow(0xffba6d);
const cyan = glow(0x7bb6d2);
const white = glow(0xc5def0);
const clearedLight = glow(0xafffc4);

export const stations = [
  { id: 'phish', x: -5.3, z: 3.2, color: '#bd9aff', label: 'INBOX INTRUDER', symbol: 'MAIL' },
  { id: 'phi', x: 5.3, z: 3.2, color: '#86e9cb', label: 'PATIENT DATA VAULT', symbol: 'PHI' },
  { id: 'accounts', x: -5.3, z: -7.5, color: '#ffcb7c', label: 'LOCK & KEY', symbol: 'AUTH' },
  { id: 'incidents', x: 5.3, z: -7.5, color: '#ff9ba9', label: 'RED ALERT', symbol: 'SOS' }
];

function box(parent, width, height, depth, x, y, z, material) {
  const mesh = new THREE.Mesh(surface, material);
  mesh.position.set(x, y, z);
  mesh.scale.set(width, height, depth);
  parent.add(mesh);
  return mesh;
}

function texture(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'), width, height);
  const result = new THREE.CanvasTexture(canvas);
  result.colorSpace = THREE.SRGBColorSpace;
  result.magFilter = THREE.NearestFilter;
  return result;
}

function dust(ctx, width, height, count) {
  let seed = 726243;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = random() > .5 ? '#ffffff12' : '#00000021';
    ctx.fillRect(random() * width, random() * height, 1 + random() * 3, 1);
  }
}

function groundMaterial() {
  const map = texture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#373f4a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#46535e';
    ctx.fillRect(2, 2, w - 5, h - 5);
    ctx.fillStyle = '#576571';
    ctx.fillRect(2, 2, w - 5, 2);
    ctx.fillStyle = '#303a45';
    ctx.fillRect(2, h - 5, w - 5, 3);
    dust(ctx, w, h, 1250);
    ctx.fillStyle = '#252f3a';
    for (const x of [9, w - 12]) {
      for (const y of [9, h - 12]) ctx.fillRect(x, y, 3, 3);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(11, 10);
  return new THREE.MeshLambertMaterial({ map });
}

function plate(parent, width, height, x, y, z, paint) {
  const material = new THREE.MeshBasicMaterial({ map: texture(256, 128, paint) });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  sign.position.set(x, y, z);
  parent.add(sign);
  return sign;
}

function banner(parent, x, y, z, title, subtitle, color, width = 4.8) {
  box(parent, width + .1, 1.05, .13, x, y, z, dark);
  plate(parent, width, .96, x, y, z + .072, (ctx, w, h) => {
    ctx.fillStyle = '#15202e';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(0, h - 8, w, 8);
    ctx.textAlign = 'center';
    ctx.font = 'bold 32px monospace';
    ctx.fillText(title, w / 2, 60, w - 18);
    ctx.fillStyle = '#a9b9c4';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(subtitle, w / 2, 92, w - 14);
  });
}

function serverRack(parent, x, z, offset) {
  box(parent, 1.1, 3, 1.08, x, 1.5, z, metal);
  box(parent, .9, 2.8, .05, x, 1.5, z + .55, dark);
  for (let i = 0; i < 9; i++) {
    const y = .27 + i * .3;
    box(parent, .8, .2, .08, x, y, z + .58, trim);
    box(parent, .43, .04, .01, x - .08, y, z + .628, dark);
    box(parent, .045, .045, .012, x + .29, y, z + .63, (i + offset) % 4 ? cyan : amber);
  }
}

function planter(parent, x, z) {
  box(parent, .82, .65, .82, x, .325, z, ivory);
  box(parent, .73, .04, .73, x, .65, z, dark);
  const leaf = lambert(0x3c8b70);
  const lightLeaf = lambert(0x79a180);
  for (let i = 0; i < 5; i++) {
    const angle = i * 2.4;
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(.27, .95, 3), i % 2 ? leaf : lightLeaf);
    mesh.position.set(x + .25 * Math.sin(angle), 1.08 + i * .06, z + .25 * Math.cos(angle));
    mesh.rotation.set(.65 * Math.cos(angle), angle, -.7 * Math.sin(angle));
    parent.add(mesh);
  }
}

function office(scene) {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 29), groundMaterial());
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -2);
  scene.add(floor);
  box(scene, 2.9, .015, 27.5, 0, .017, -1.7, lambert(0x4d6273));
  for (const side of [-1, 1]) {
    box(scene, .07, .02, 27.5, side * 1.48, .023, -1.7, cyan);
    box(scene, .09, .016, 25, side * 12.2, .024, -2.4, amber);
  }
  for (let z = 10.7; z > -13; z -= 2.25) {
    box(scene, .1, .014, .64, 0, .028, z, lambert(0x9aaeb8));
  }
  box(scene, 29.6, 6.8, .5, 0, 3.4, -15, metal);
  box(scene, 29.6, .34, .65, 0, .18, -14.65, dark);
  box(scene, 29.6, .14, .7, 0, 4.75, -14.65, cyan);
  box(scene, 29.6, .32, .95, 0, 5.02, -14.62, dark);
  for (let x = -12; x <= 12; x += 4) {
    box(scene, .38, 6.8, .45, x, 3.4, -14.55, trim);
  }

  for (const side of [-1, 1]) {
    const x = side * 13.8;
    box(scene, .45, 6, 26, x, 3, -2, metal);
    box(scene, .67, .29, 26, x, .15, -2, dark);
    box(scene, .52, .14, 26, x - side * .08, 4.1, -2, cyan);
    for (const z of [-12, -7, -2, 3, 8]) {
      box(scene, .68, 5.5, .32, x - side * .14, 2.75, z, trim);
      box(scene, .64, .34, 3.2, x - side * .18, 2.05, z + 2.15, dark);
      for (let i = 0; i < 4; i++) {
        box(scene, .7, .035, 2.7, x - side * .17, 1.94 + .065 * i, z + 2.15, trim);
      }
    }
    for (const z of [-10, 0, 7]) {
      box(scene, .8, 4.7, .8, side * 11.1, 2.35, z, metal);
      box(scene, 1.02, .32, 1.02, side * 11.1, .16, z, dark);
      box(scene, .28, .78, .02, side * 11.1, 2.5, z + .41, amber);
    }
    planter(scene, side * 9.6, 7.7);
    planter(scene, side * 3.25, -13.5);
    for (let i = 0; i < 4; i++) serverRack(scene, side * (6 + i * 1.3), -13.8, i);
  }

  box(scene, 4, 4.1, .46, 0, 2.03, -14.54, dark);
  box(scene, 1.83, 3.6, .14, -.95, 1.86, -14.25, metal);
  box(scene, 1.83, 3.6, .14, .95, 1.86, -14.25, metal);
  box(scene, .065, 3.58, .017, 0, 1.86, -14.173, cyan);
  box(scene, 3.58, .09, .018, 0, 3.35, -14.173, cyan);
  banner(scene, 0, 5.55, -14.19, 'SECURE SHIFT', 'OPERATIONS  /  TRAINING FLOOR', '#8debd1', 6.2);

  for (const z of [-12.5, -3.5, 5.5]) {
    box(scene, 24.1, .24, .28, 0, 5.4, z, metal);
    for (const x of [-8, 0, 8]) {
      box(scene, 2.25, .13, .28, x, 5.24, z, white);
    }
  }
}

function station(scene, info, index) {
  const group = new THREE.Group();
  group.position.set(info.x, 0, info.z);
  scene.add(group);
  const light = glow(info.color);
  const accent = lambert(new THREE.Color(info.color).multiplyScalar(.51));
  const platform = lambert(0x314154);
  box(group, 4.35, .06, 4.12, 0, .035, .85, platform);
  for (const side of [-1, 1]) {
    box(group, .065, .017, 4.08, side * 2.15, .076, .85, light);
    box(group, .13, 2.35, .28, side * 1.84, 1.175, -.83, trim);
    box(group, .08, 2.1, .05, side * 1.84, 1.24, -.66, light);
    box(group, .26, 1.11, 1.2, side * 1.5, .55, -.12, metal);
  }
  box(group, 4.3, .017, .075, 0, .075, 2.89, light);
  box(group, 3.5, .21, 1.46, 0, 1.05, -.08, accent);
  box(group, 3.56, .055, .12, 0, 1.16, .65, light);
  box(group, 3.1, .44, .2, 0, .64, .5, dark);
  box(group, 1.30, .13, .83, 0, 1.24, -.01, ivory);
  box(group, 1.27, .89, .78, 0, 1.77, -.25, ivory);
  box(group, 1.01, .67, .055, 0, 1.79, .16, dark);
  plate(group, .91, .58, 0, 1.79, .189, (ctx, w, h) => {
    ctx.fillStyle = '#101b24';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = info.color;
    ctx.font = 'bold 39px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(info.symbol, w / 2, 73);
    ctx.fillRect(27, 24, w - 54, 4);
    ctx.fillRect(27, 98, w - 54, 4);
    for (let y = 0; y < h; y += 4) {
      ctx.fillStyle = '#02081238';
      ctx.fillRect(0, y, w, 1);
    }
  });
  box(group, .9, .056, .31, 0, 1.18, .46, ivory);
  for (let i = 0; i < 8; i++) box(group, .058, .008, .15, -.33 + i * .094, 1.213, .46, dark);
  box(group, .47, .52, .55, 1.1, 1.42, -.2, metal);
  box(group, .24, .033, .018, 1.1, 1.57, .087, light);
  box(group, .44, .04, .31, -1.16, 1.21, .33, ivory);
  banner(group, 0, 2.74, -.59, info.label, `TERMINAL 0${index + 1}`, info.color, 4.25);

  const marker = new THREE.Mesh(new THREE.OctahedronGeometry(.26), light);
  marker.position.set(0, 1.85, 1.35);
  group.add(marker);
  return marker;
}

function makeAvatar(scene) {
  const character = new THREE.Group();
  const rig = new THREE.Group();
  scene.add(character);
  character.add(rig);
  const coat = lambert(0x91d9c7);
  const cuff = lambert(0x567f86);
  const pants = lambert(0x31466e);
  const hair = lambert(0x2c2533);
  const skin = lambert(0xba7c62);
  const shoe = lambert(0x283746);
  const patch = glow(0xb0eed9);
  box(rig, .59, .58, .30, 0, 1.10, 0, coat);
  box(rig, .63, .16, .32, 0, 1.34, 0, coat);
  box(rig, .5, .12, .28, 0, .81, 0, cuff);
  box(rig, .31, .29, .28, 0, 1.64, .018, skin);
  box(rig, .35, .135, .32, 0, 1.765, .016, hair);
  box(rig, .34, .17, .078, 0, 1.655, -.107, hair);
  box(rig, .245, .09, .055, 0, 1.625, .17, dark);
  box(rig, .24, .105, .016, 0, 1.2, -.157, cuff);
  box(rig, .12, .03, .016, 0, 1.2, -.168, patch);
  box(rig, .104, .13, .018, .16, 1.2, .158, ivory);

  const arms = [];
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * .16, .8, 0);
    rig.add(leg);
    legs.push(leg);
    box(leg, .21, .65, .235, 0, -.339, 0, pants);
    box(leg, .24, .155, .36, 0, -.719, .07, shoe);
    box(leg, .245, .032, .365, 0, -.781, .07, ivory);

    const arm = new THREE.Group();
    arm.position.set(side * .375, 1.31, 0);
    rig.add(arm);
    arms.push(arm);
    box(arm, .175, .39, .22, 0, -.195, 0, coat);
    box(arm, .165, .085, .202, 0, -.394, 0, cuff);
    box(arm, .155, .15, .177, 0, -.467, .016, skin);
  }

  const shadowMap = texture(64, 64, (ctx, w) => {
    const gradient = ctx.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2);
    gradient.addColorStop(0, '#050811b9');
    gradient.addColorStop(.6, '#05081162');
    gradient.addColorStop(1, '#05081100');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, w);
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.4), new THREE.MeshBasicMaterial({
    map: shadowMap, transparent: true, depthWrite: false
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = .095;
  character.add(shadow);
  return { character, rig, arms, legs };
}

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111923);
  scene.fog = new THREE.Fog(0x182637, 13, 45);
  scene.add(new THREE.HemisphereLight(0xd6e8ff, 0x545068, 2.05));
  const key = new THREE.DirectionalLight(0xffdfbd, 1.65);
  key.position.set(-4, 8, 6);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x87baff, .77);
  fill.position.set(3, 4, -10);
  scene.add(fill);

  office(scene);
  const markers = stations.map((info, index) => station(scene, info, index));
  const avatar = makeAvatar(scene);
  const camera = new THREE.PerspectiveCamera(59, 1, .12, 58);
  const target = new THREE.Vector3();
  let facing = Math.PI;
  let movement = 0;
  let gait = 0;
  avatar.character.position.set(0, 0, 8.85);
  avatar.character.rotation.y = facing;

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.fov = camera.aspect < 1.12 ? 67 : 57;
    camera.updateProjectionMatrix();
    renderer.setSize(Math.round(Math.min(width * .84, 1250)), Math.round(Math.min(width * .84, 1250) / camera.aspect), false);
  }

  function clearAt(x, z) {
    if (Math.abs(x) > 12.85 || z < -13.45 || z > 10.85) return false;
    if (stations.some(info => Math.abs(x - info.x) < 2.1 && Math.abs(z - info.z + .35) < 1.02)) return false;
    if (Math.abs(x) > 10.4 && Math.abs(x) < 11.8 && [-10, 0, 7].some(pillar => Math.abs(z - pillar) < .72)) return false;
    if (z < -12.7 && (Math.abs(x) > 5.2 && Math.abs(x) < 10.5 || Math.abs(Math.abs(x) - 3.25) < .73)) return false;
    return Math.abs(Math.abs(x) - 9.6) > .73 || Math.abs(z - 7.7) > .73;
  }

  function move(x, z, dt) {
    movement = Math.min(1, Math.hypot(x, z));
    if (!movement) return;
    const direction = Math.atan2(x, z);
    const turn = Math.atan2(Math.sin(direction - facing), Math.cos(direction - facing));
    facing += turn * Math.min(1, dt * 13);
    const pos = avatar.character.position;
    const nextX = pos.x + Math.sin(direction) * dt * 5.05;
    const nextZ = pos.z + Math.cos(direction) * dt * 5.05;
    if (clearAt(nextX, pos.z)) pos.x = nextX;
    if (clearAt(pos.x, nextZ)) pos.z = nextZ;
  }

  function nearby() {
    const { x, z } = avatar.character.position;
    return stations.find(info => Math.hypot(info.x - x, info.z + 1.28 - z) < 1.67);
  }

  function draw(dt, animate, active, cleared) {
    const pos = avatar.character.position;
    avatar.character.rotation.y = facing;
    gait += dt * 12 * movement;
    const swing = animate ? Math.sin(gait) * .55 * movement : 0;
    avatar.rig.position.y = animate ? Math.abs(Math.sin(gait)) * .074 * movement : 0;
    avatar.legs[0].rotation.x = swing;
    avatar.legs[1].rotation.x = -swing;
    avatar.arms[0].rotation.x = -swing * .84;
    avatar.arms[1].rotation.x = swing * .84;
    for (const [index, marker] of markers.entries()) {
      const id = stations[index].id;
      const isNear = active?.id === id;
      marker.material = cleared(id) ? clearedLight : marker.userData.idleMaterial;
      marker.rotation.y += animate ? dt * 1.38 : 0;
      marker.scale.setScalar(isNear ? 1.4 : 1);
      marker.position.y = 1.84 + (animate ? .15 * Math.sin(performance.now() / 330 + index) : 0);
    }
    const wide = camera.aspect >= 1.12;
    camera.position.set(pos.x * .92 + (wide ? .85 : .27), wide ? 4.75 : 4.55, pos.z + (wide ? 5.9 : 5.2));
    target.set(pos.x * .93, 1.32, pos.z - (wide ? 4.4 : 3.6));
    camera.lookAt(target);
    renderer.render(scene, camera);
  }

  for (const marker of markers) marker.userData.idleMaterial = marker.material;

  return { resize, move, nearby, draw, position: avatar.character.position };
}
