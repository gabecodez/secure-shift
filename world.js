import * as THREE from './vendor/three.module.min.js';
import { dressCampus } from './scenery.js';

const surface = new THREE.BoxGeometry(1, 1, 1);
const tailoring = new THREE.BoxGeometry(1, 1, 1, 4, 4, 4);
{
  const points = tailoring.getAttribute('position');
  const point = new THREE.Vector3();
  const inner = new THREE.Vector3();
  for (let index = 0; index < points.count; index++) {
    point.fromBufferAttribute(points, index);
    inner.copy(point).clampScalar(-.35, .35);
    point.sub(inner).normalize().multiplyScalar(.15).add(inner);
    points.setXYZ(index, point.x, point.y, point.z);
  }
  tailoring.computeVertexNormals();
}
const lambert = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
const glow = color => new THREE.MeshBasicMaterial({ color });
const metal = lambert(0x354759);
const dark = lambert(0x161f2d);
const trim = lambert(0x71818a);
const ivory = lambert(0xb7afa0);
const amber = glow(0xffba6d);
const cyan = glow(0x7bb6d2);
const white = glow(0xc5def0);

import { locations } from './incidents.js';

export const bounds = { x: 56, z: 52 };
const signColors = {
  admin: '#c2a8ff', security: '#b5d8fa', clinic: '#95e4ca',
  records: '#95e4ca', transit: '#efd09b', loading: '#ed9e7d', tech: '#ffcb81'
};

export const districts = [
  { name: 'ADMIN', x: -33, z: 12, width: 23, depth: 17, color: signColors.admin },
  { name: 'SECURITY', x: -30, z: -30, width: 25, depth: 16, color: signColors.security },
  { name: 'CLINIC', x: 36, z: -14, width: 28, depth: 17, color: signColors.clinic },
  { name: 'RECORDS', x: 29, z: -38, width: 23, depth: 16, color: signColors.records },
  { name: 'LOADING', x: 36, z: 29, width: 25, depth: 16, color: signColors.loading },
  { name: 'TRANSIT', x: -23, z: 39, width: 24, depth: 12, color: signColors.transit },
  { name: 'IT WORKSHOP', x: -42, z: -11, width: 20, depth: 14, color: signColors.tech }
];

function box(parent, width, height, depth, x, y, z, material) {
  const mesh = new THREE.Mesh(surface, material);
  mesh.position.set(x, y, z);
  mesh.scale.set(width, height, depth);
  parent.add(mesh);
  return mesh;
}

function fitted(parent, width, height, depth, x, y, z, material) {
  const mesh = new THREE.Mesh(tailoring, material);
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

function pavement(scene) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(150, 150), groundMaterial());
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  const roadMap = texture(128, 512, (ctx, w, h) => {
    ctx.fillStyle = '#273541';
    ctx.fillRect(0, 0, w, h);
    for (const [x, color] of [[5, '#7ca7ad38'], [w - 14, '#70bad143'], [w * .48, '#08152467']]) {
      const track = ctx.createLinearGradient(x - 9, 0, x + 9, 0);
      track.addColorStop(0, '#00000000');
      track.addColorStop(.49, color);
      track.addColorStop(1, '#00000000');
      ctx.fillStyle = track;
      ctx.fillRect(x - 9, 0, 18, h);
    }
    dust(ctx, w, h, 5100);
  });
  const asphalt = new THREE.MeshLambertMaterial({ map: roadMap });
  const curb = lambert(0x687b84);
  const line = glow(0xa9a477);
  box(scene, 11, .018, 103, 0, .008, 0, asphalt);
  box(scene, 111, .018, 8.4, 0, .009, -1, asphalt);
  box(scene, 20, .023, 23, 0, .016, 17, metal);
  for (const side of [-1, 1]) {
    box(scene, .11, .04, 105, 5.65 * side, .025, 0, curb);
    box(scene, 108, .04, .11, 0, .025, 4.4 * side - 1, curb);
  }
  for (let x = -50; x <= 50; x += 4) {
    if (Math.abs(x) > 8) box(scene, 1.8, .012, .11, x, .023, -1, line);
  }
  for (let z = -48; z <= 48; z += 4) {
    if (z < 4 || z > 29) box(scene, .11, .012, 1.7, 0, .023, z, line);
  }
  for (const z of [7.5, -8]) {
    for (let x = -4; x <= 4; x++) box(scene, .54, .014, 1.85, x, .021, z, trim);
  }
  banner(scene, 0, 4.5, 5.6, 'SECURE SHIFT', 'NIGHT PATROL  /  CAMPUS CONCOURSE', '#91e9d2', 11);
  for (const x of [-5.65, 5.65]) {
    box(scene, .5, 5.3, .5, x, 2.65, 5.65, metal);
    box(scene, .15, 3.8, .04, x, 2.65, 5.92, cyan);
  }
}

function canopy(scene, district, collision) {
  const { name, x, z, width, depth, color } = district;
  const wallZ = z - depth * .49;
  const roof = lambert(0x334354);
  const accent = glow(color);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), groundMaterial());
  floor.material.map.repeat.set(Math.ceil(width / 2.3), Math.ceil(depth / 2.3));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(x, .035, z);
  scene.add(floor);
  box(scene, width, 6.3, .65, x, 3.16, wallZ, roof);
  collision.push({ x, z: wallZ, width, depth: .65, tall: true });
  box(scene, width, .31, .6, x, 5.43, z + depth * .49, metal);
  box(scene, width, .13, .64, x, 5.15, z + depth * .49, accent);
  box(scene, width, .12, .77, x, 3.78, wallZ, accent);
  box(scene, width, 1.06, .76, x, .65, wallZ, dark);
  for (const side of [-1, 1]) {
    const pillarX = x + side * (width / 2 - .25);
    box(scene, .6, 5.65, .6, pillarX, 2.83, z + depth * .49, metal);
    box(scene, .84, .45, .84, pillarX, .23, z + depth * .49, trim);
    collision.push({ x: pillarX, z: z + depth * .49, width: .75, depth: .75, tall: true });
    box(scene, 2, 5.65, .63, x + side * (width / 2 - 1), 2.84, wallZ + .17, metal);
    planter(scene, x + side * (width / 2 - 1.7), z + depth * .33);
    for (let offset = 2.5; offset < width / 2 - 1; offset += 2) {
      box(scene, 1.49, 1.42, .08, x + side * offset, 2.7, wallZ + .39, dark);
      box(scene, 1.28, .047, .085, x + side * offset, 2.56, wallZ + .45, cyan);
    }
  }
  banner(scene, x, 4.87, wallZ + .46, name, 'NIGHT OPERATIONS', color, Math.min(width - 2, 12));
  banner(scene, x, 5.71, z + depth * .49, name, 'CAMPUS DISTRICT', color, Math.min(width - 2, 8));
}

function lightPost(scene, x, z) {
  box(scene, .35, 5.55, .35, x, 2.78, z, metal);
  box(scene, .72, .26, .72, x, .13, z, trim);
  box(scene, 1.55, .24, .68, x + .52, 5.44, z, dark);
  box(scene, 1.2, .075, .51, x + .53, 5.29, z, white);
}

function tree(scene, x, z) {
  box(scene, .38, 2.7, .43, x, 1.35, z, lambert(0x5c4d47));
  const greens = [lambert(0x397165), lambert(0x408373), lambert(0x3a6158)];
  for (let i = 0; i < 3; i++) {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.65 + i * .18, 0), greens[i]);
    crown.position.set(x + Math.sin(i * 2.4), 2.9 + i * .58, z + Math.cos(i * 2.4) * .51);
    scene.add(crown);
  }
}

function landmark(scene, collision) {
  const water = lambert(0x388ca2);
  for (const [x, z] of [[-11, 22], [11, 22], [-13, -12], [13, -13]]) {
    const garden = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.95, .48, 8), metal);
    garden.position.set(x, .25, z);
    scene.add(garden);
    const pond = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.45, .025, 8), water);
    pond.position.set(x, .506, z);
    scene.add(pond);
    box(scene, .5, 1.68, .5, x, 1.24, z, cyan);
    collision.push({ x, z, width: 6.6, depth: 6.6 });
  }
}

function perimeter(scene) {
  const tower = lambert(0x263341);
  for (const x of [-58, 58]) {
    box(scene, .48, 1.3, 109, x, .65, 0, metal);
    for (let z = -48; z < 51; z += 8) {
      const h = 6 + (Math.abs(z * 31) % 11);
      box(scene, 6.6, h, 6.6, x * 1.07, h / 2, z, tower);
      box(scene, .04, .32, 3.3, x * 1.07 - Math.sign(x) * 3.32, h - 1.2, z, cyan);
    }
  }
  for (const z of [-54, 54]) {
    box(scene, 117, 1.3, .5, 0, .65, z, metal);
    for (let x = -52; x < 55; x += 9) {
      const h = 5 + (Math.abs(x * 15) % 14);
      box(scene, 7, h, 5.5, x, h / 2, z * 1.07, tower);
      box(scene, 4.2, .34, .05, x, h - 1.2, z * 1.07 - Math.sign(z) * 2.78, cyan);
    }
  }
}

function station(scene, id, location, collision) {
  const group = new THREE.Group();
  group.position.set(location.x, 0, location.z - .75);
  scene.add(group);
  const accent = glow(location.color);
  const device = location.kind === 'tablet';
  const cart = location.kind === 'cart';
  const locker = location.kind === 'vault';
  if (device || cart) {
    box(group, 2.4, .16, 1.1, 0, .78, 0, metal);
    box(group, .17, .74, .83, -.87, .375, 0, trim);
    box(group, .17, .74, .83, .87, .375, 0, trim);
  } else {
    box(group, 2.4, .13, 1.08, 0, 1.015, 0, ivory);
    box(group, 2.23, .94, .94, 0, .47, 0, metal);
    box(group, 2.28, .07, .08, 0, .9, .49, accent);
  }
  if (cart) {
    for (const x of [-.91, .91]) {
      for (const z of [-.45, .45]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .13, 8), dark);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, .18, z);
        group.add(wheel);
      }
    }
    box(group, 2.45, .085, .65, 0, .44, 0, metal);
  }
  if (locker) {
    box(group, 1.43, 1.88, 1.12, 0, 1.6, -.11, metal);
    box(group, 1.22, 1.59, .04, 0, 1.6, .46, dark);
    box(group, .59, .055, .075, 0, 1.68, .5, accent);
    box(group, .12, .25, .06, .33, 1.44, .5, trim);
  } else if (!device && !cart) {
    box(group, 1.05, .78, .75, 0, 1.49, -.11, ivory);
    box(group, .88, .57, .045, 0, 1.52, .285, dark);
    plate(group, .79, .46, 0, 1.52, .311, (ctx, w, h) => {
      ctx.fillStyle = '#161e2b';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = location.color;
      ctx.fillRect(16, 19, w - 32, 5);
      for (const [i, width] of [104, 164, 138].entries()) ctx.fillRect(18, 42 + i * 15, width, 4);
    });
    box(group, .75, .04, .28, 0, 1.1, .33, trim);
  }
  const prop = device || cart ? box(group, device ? .56 : .82, device ? .06 : .21, .43, 0, device ? .9 : .99, .08, device ? accent : ivory) : null;
  if (device) {
    const shelter = lambert(0x3f616e);
    for (const x of [-1.7, 1.7]) box(group, .25, 3.1, .25, x, 1.55, -.9, shelter);
    box(group, 3.75, .24, 1.7, 0, 3.08, -.65, shelter);
  }
  banner(group, 0, 3.39, -.36, location.name.toUpperCase(), '', location.color, 4.9);
  const marker = new THREE.Mesh(new THREE.OctahedronGeometry(.38), accent);
  marker.position.set(0, 4.45, .65);
  group.add(marker);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.37, 1.45, 20), accent);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, .062, 1.55);
  group.add(ring);
  const collider = { x: location.x, z: location.z - .79, width: 2.4, depth: 1.27 };
  collision.push(collider);
  return { id, marker, ring, prop, group, collider };
}

function buildCampus(scene) {
  const collision = [];
  pavement(scene);
  for (const district of districts) canopy(scene, district, collision);
  landmark(scene, collision);
  perimeter(scene);

  for (const x of [-48, -20, -7, 7, 20, 48]) {
    for (const z of [-44, -5.4, 6, 44]) {
      lightPost(scene, x, z);
      collision.push({ x, z, width: .65, depth: .65 });
    }
  }
  for (const x of [-49, -16, 16, 49]) {
    for (const z of [-42, -19, 23, 42]) {
      tree(scene, x, z);
      collision.push({ x, z, width: .58, depth: .58 });
    }
  }
  for (const [x, z] of [[41, 27], [43, 27], [41, 24], [-40, -34], [-42, -34], [35, -39]]) {
    box(scene, 1.55, 1.35, 1.4, x, .72, z, lambert(0x6a615e));
    box(scene, 1.44, .1, .07, x, .86, z + .72, trim);
    collision.push({ x, z, width: 1.55, depth: 1.4 });
  }
  const stations = Object.entries(locations).map(([id, location]) => station(scene, id, location, collision));
  return { collision, stations };
}

function batchScenery(scene, stations) {
  const movable = new Set(stations.map(station => station.prop));
  stations.find(station => station.id === 'cart').group.traverse(mesh => movable.add(mesh));
  const batches = new Map();
  scene.updateMatrixWorld(true);
  scene.traverse(mesh => {
    if (mesh.geometry !== surface || movable.has(mesh)) return;
    if (!batches.has(mesh.material)) batches.set(mesh.material, []);
    batches.get(mesh.material).push(mesh);
  });
  for (const [material, meshes] of batches) {
    if (meshes.length < 2) continue;
    const batch = new THREE.InstancedMesh(surface, material, meshes.length);
    for (const [index, mesh] of meshes.entries()) {
      batch.setMatrixAt(index, mesh.matrixWorld);
      mesh.removeFromParent();
    }
    scene.add(batch);
  }
}
function makeAvatar(scene, jacket = 0x3e716e, stripe = 0xd8ae63) {
  const character = new THREE.Group();
  const rig = new THREE.Group();
  scene.add(character);
  character.add(rig);
  const coat = lambert(jacket);
  const cuff = lambert(0x294849);
  const pants = lambert(0x27303a);
  const hair = lambert(0x2c2533);
  const skin = lambert(0xba7c62);
  const shoe = lambert(0x283746);
  const patch = glow(stripe);
  fitted(rig, .57, .58, .325, 0, 1.10, 0, coat);
  fitted(rig, .66, .27, .33, 0, 1.27, 0, coat);
  fitted(rig, .49, .17, .31, 0, .82, 0, cuff);
  fitted(rig, .19, .21, .22, 0, 1.45, .02, skin);
  fitted(rig, .319, .32, .295, 0, 1.625, .018, skin);
  fitted(rig, .35, .16, .326, 0, 1.758, .012, hair);
  fitted(rig, .33, .22, .15, 0, 1.67, -.078, hair);
  fitted(rig, .32, .18, .22, 0, 1.40, -.081, cuff);
  fitted(rig, .075, .055, .064, 0, 1.61, .17, skin);
  for (const side of [-1, 1]) box(rig, .051, .024, .012, side * .071, 1.653, .161, hair);
  box(rig, .59, .07, .018, 0, 1.22, -.157, patch);
  fitted(rig, .39, .44, .18, -.04, 1.045, -.225, cuff);
  fitted(rig, .39, .12, .178, -.04, 1.206, -.228, coat);
  box(rig, .25, .025, .017, -.04, 1.155, -.31, patch);
  const strap = box(rig, .065, .59, .024, -.18, 1.11, .166, dark);
  strap.rotation.z = -.48;
  box(rig, .104, .13, .018, .16, 1.2, .158, ivory);

  const arms = [];
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * .16, .8, 0);
    rig.add(leg);
    legs.push(leg);
    fitted(leg, .22, .42, .242, 0, -.20, 0, pants);
    fitted(leg, .17, .39, .205, 0, -.5, -.012, pants);
    fitted(leg, .22, .195, .34, 0, -.70, .067, shoe);
    fitted(leg, .225, .039, .34, 0, -.777, .067, ivory);

    const arm = new THREE.Group();
    arm.position.set(side * .375, 1.31, 0);
    rig.add(arm);
    arms.push(arm);
    fitted(arm, .205, .36, .252, 0, -.14, 0, coat);
    fitted(arm, .165, .21, .198, 0, -.307, .019, coat);
    box(arm, .177, .052, .225, 0, -.16, 0, patch);
    box(arm, .165, .085, .202, 0, -.394, 0, cuff);
    fitted(arm, .143, .151, .164, 0, -.467, .016, skin);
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
  scene.background = new THREE.Color(0x213044);
  scene.fog = new THREE.Fog(0x26364a, 22, 99);
  scene.add(new THREE.HemisphereLight(0xc1d7f5, 0x586067, 1.75));
  const key = new THREE.DirectionalLight(0xffdeb3, 1.65);
  key.position.set(-12, 14, 7);
  scene.add(key);
  const entrance = new THREE.PointLight(0xffb16c, 55, 18, 2);
  entrance.position.set(4.8, 3.5, 8.5);
  scene.add(entrance);
  const lobby = new THREE.PointLight(0x7cdacb, 70, 22, 2);
  lobby.position.set(32, 4.2, -11.3);
  scene.add(lobby);
  const { collision, stations } = buildCampus(scene);
  const weather = dressCampus(scene, districts, { box, texture, lambert, glow, collision });
  batchScenery(scene, stations);
  const avatar = makeAvatar(scene);
  const courier = makeAvatar(scene, 0x8a6744, 0xe0c387);
  const staff = [
    { actor: makeAvatar(scene, 0x495d82, 0x83bddd), x: -17, z: 17, length: 5, offset: 1 },
    { actor: makeAvatar(scene, 0x68837f, 0xa9d3ac), x: 22, z: -28, length: 6, offset: 4 },
    { actor: makeAvatar(scene, 0x746152, 0xd6a97f), x: -16, z: -23, length: 5, offset: 6 }
  ];
  const cart = stations.find(station => station.id === 'cart');
  const parcel = box(avatar.rig, .38, .33, .2, -.48, .88, -.03, ivory);
  const tablet = box(avatar.rig, .24, .37, .09, .47, .88, -.03, cyan);
  const camera = new THREE.PerspectiveCamera(59, 1, .14, 115);
  const target = new THREE.Vector3();
  const projection = new THREE.Vector3();
  const pos = avatar.character.position;
  let facing = Math.PI;
  let movement = 0;
  let gait = 0;
  let orbit = 0;
  let followDistance = 1;
  let running = false;
  let shiftSeconds = 0;
  pos.set(0, 0, 23);

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.fov = camera.aspect < 1.1 ? 64 : 57;
    camera.updateProjectionMatrix();
    const renderWidth = Math.round(Math.min(width * .83, 1230));
    renderer.setSize(renderWidth, Math.round(renderWidth / camera.aspect), false);
  }

  function clearAt(x, z) {
    return Math.abs(x) < bounds.x && Math.abs(z) < bounds.z &&
      !collision.some(object => Math.abs(x - object.x) < object.width / 2 + .26 && Math.abs(z - object.z) < object.depth / 2 + .26);
  }

  function move(x, z, dt, sprint) {
    movement = Math.min(1, Math.hypot(x, z));
    if (!movement) return;
    const direction = Math.atan2(x, z) + orbit;
    const turn = Math.atan2(Math.sin(direction - facing), Math.cos(direction - facing));
    facing += turn * Math.min(1, dt * 14);
    const speed = sprint ? 14 : 8.3;
    running = sprint;
    const nextX = pos.x + Math.sin(direction) * dt * speed;
    const nextZ = pos.z + Math.cos(direction) * dt * speed;
    if (clearAt(nextX, pos.z)) pos.x = nextX;
    if (clearAt(pos.x, nextZ)) pos.z = nextZ;
  }

  function draw(dt, animate, active, state) {
    avatar.character.rotation.y = facing;
    gait += dt * (running ? 17 : 12) * movement;
    const swing = animate ? Math.sin(gait) * (running ? .78 : .48) * movement : 0;
    avatar.rig.rotation.x = movement * (running ? .13 : .045);
    avatar.rig.position.y = animate ? Math.abs(Math.sin(gait)) * .074 * movement : 0;
    avatar.legs[0].rotation.x = swing;
    avatar.legs[1].rotation.x = -swing;
    avatar.arms[0].rotation.x = -swing * .84;
    avatar.arms[1].rotation.x = swing * .84;

    parcel.visible = state.records > 0 && state.records < 3;
    tablet.visible = state.device === 1;
    courier.character.position.set(cart.group.position.x - 1.51, 0, cart.group.position.z - .38);
    const courierMoving = animate && !state.records;
    const courierBeat = Math.sin(shiftSeconds * 7) * .29 * Number(courierMoving);
    courier.character.rotation.y = Math.cos(shiftSeconds * .64) >= 0 ? Math.PI / 2 : -Math.PI / 2;
    courier.legs[0].rotation.x = courierBeat;
    courier.legs[1].rotation.x = -courierBeat;
    for (const { actor, x, z, length, offset } of staff) {
      const time = shiftSeconds + offset;
      actor.character.position.set(x + Math.sin(time * .32) * length, 0, z);
      actor.character.rotation.y = Math.cos(time * .32) >= 0 ? Math.PI / 2 : -Math.PI / 2;
      actor.legs[0].rotation.x = animate ? Math.sin(time * 8) * .48 : 0;
      actor.legs[1].rotation.x = -actor.legs[0].rotation.x;
      actor.arms[0].rotation.x = -actor.legs[0].rotation.x / 2;
      actor.arms[1].rotation.x = -actor.legs[1].rotation.x / 2;
    }
    for (const [index, stationView] of stations.entries()) {
      const search = stationView.id === 'tablet' && pos.distanceTo(stationView.group.position) > 5.8;
      stationView.marker.visible = stationView.ring.visible = active.has(stationView.id) && !search;
      stationView.marker.rotation.y += animate ? dt * 1.38 : 0;
      stationView.marker.position.y = 4.45 + (animate ? .26 * Math.sin(performance.now() / 330 + index) : 0);
      if (stationView.prop) stationView.prop.visible = stationView.id === 'tablet' ? !state.device : !state.records;
    }
    const wide = camera.aspect >= 1.1;
    const side = wide ? 1.25 : .38;
    const distance = wide ? 6.8 : 5.9;
    const sin = Math.sin(orbit);
    const cos = Math.cos(orbit);
    const offsetX = side * cos + distance * sin;
    const offsetZ = distance * cos - side * sin;
    let follow = 1;
    for (let amount = .14; amount < 1; amount += .1) {
      const x = pos.x + offsetX * amount;
      const z = pos.z + offsetZ * amount;
      if (collision.some(object => object.tall && Math.abs(x - object.x) < object.width / 2 + .22 && Math.abs(z - object.z) < object.depth / 2 + .22)) {
        follow = Math.max(.12, amount - .12);
        break;
      }
    }
    followDistance = follow < followDistance ? follow : THREE.MathUtils.lerp(followDistance, follow, Math.min(1, dt * 8));
    camera.position.set(pos.x + offsetX * followDistance, (wide ? 4.9 : 4.8) * (.66 + followDistance * .34), pos.z + offsetZ * followDistance);
    const ahead = (wide ? 4.7 : 3.8) * followDistance;
    target.set(pos.x - sin * ahead, 1.55, pos.z - cos * ahead);
    camera.lookAt(target);
    weather(pos, dt, animate);
    renderer.render(scene, camera);
  }

  return {
    resize, move, draw, position: pos,
    project(location, height) {
      const point = projection.set(location.x, height, location.z).project(camera);
      return { x: (point.x + 1) / 2, y: (1 - point.y) / 2,
        visible: point.z > -1 && point.z < 1 && Math.abs(point.x) < .7 && point.y < .62 && point.y > -.65 };
    },
    update(dt, animate, state) {
      if (!animate) return;
      shiftSeconds += dt;
      if (!state.records) {
        cart.group.position.x = locations.cart.x + Math.sin(shiftSeconds * .64) * 3.25;
        cart.collider.x = cart.group.position.x;
      }
    },
    location(id, original) {
      return id === 'cart' ? { ...original, x: cart.group.position.x } : original;
    },
    rotate(amount) { orbit += amount; },
    bearing() { return orbit; },
    reset() {
      pos.set(0, 0, 23);
      orbit = 0;
      facing = Math.PI;
      shiftSeconds = 0;
      cart.group.position.x = cart.collider.x = locations.cart.x;
    }
  };
}
