// Run with node --test tests/detach.test.cjs from tn03/.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const api = {};
const js = file => fs.readFileSync(path.join(__dirname, '../assets', file), 'utf8');
const T = Function('window', js('vendor/three.min.js') + ';return THREE')(api);
for (const file of ['model', 'box', 'assembly', 'harness', 'motion', 'detach']) {
  Function('window', js(file + '.js'))(api);
}

function measure({ m, i, rig }) {
  m.geometry.computeBoundingBox();
  m.geometry.computeBoundingSphere();
  m.updateMatrix();
  const { min, max } = m.geometry.boundingBox;
  const corners = [];
  for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) {
    corners.push(new T.Vector3(x, y, z).applyMatrix4(m.matrix));
  }
  return { m, i, rig, baseX: m.position.x, baseY: m.position.y, baseZ: m.position.z, corners };
}

// Count each continuous tube once, even if several share an IDC or TFT plug.
const branches = [
  { 'Dây nối FSR': 4 },
  { 'Dây tín hiệu bo quán tính': 4 },
  { 'Dây tín hiệu': 6 },
  { 'Cáp dẹt': 30, 'Cáp dẹt trong hộp': 10 },
  { 'Dây TFT': 7, 'Dây phía sau TFT': 7, 'Bó dây bọc đen': 1 },
  { 'Dây nối bo HX711': 3, 'Dây nhảy đến giắc cáp': 5 }
];

function endpoint(m, last) {
  const { attributes, parameters: { tubularSegments, radialSegments } } = m.geometry;
  const start = last ? tubularSegments * (radialSegments + 1) : 0;
  const center = new T.Vector3(), vertex = new T.Vector3();
  for (let k = 0; k < radialSegments; k++) {
    center.add(vertex.fromBufferAttribute(attributes.position, start + k));
  }
  m.updateMatrix();
  return center.multiplyScalar(1 / radialSegments).applyMatrix4(m.matrix);
}

// The connector face should sit on the actual strand ends, not just share
// a layer with them. Allow the small difference between plug and wire pitch.
function checkTips(tips, wires, nov) {
  const counts = [0, 0, 0, 0, 0, 0];
  const ends = wires.map(p => [endpoint(p.m, false), endpoint(p.m, true)]);
  for (const tip of tips.children) {
    const layers = tip.children[0].layers;
    const group = branches.findIndex((_, i) => layers.isEnabled(i + 1));
    assert.ok(group >= 0);
    counts[group]++;
    assert.ok(tip.children.every(m => m.layers.isEnabled(8) && m.layers.isEnabled(group + 1)));
    assert.ok(tip.scale.distanceTo(new T.Vector3(1, 1, 1)) < 1e-6);
    const contacts = wires.flatMap((p, j) => p.branch === group ? ends[j] : [])
      .filter(v => Math.abs(v.x - tip.position.x) < .001 && Math.abs(v.z - tip.position.z) < .001);
    // Two pairs can terminate on the same x coordinate.
    const near = contacts.filter(v => Math.abs(v.y - tip.position.y) < tip.children[0].scale.y / 2);
    const n = group === 0 ? 2 : group === 2 ? 3 : group === 3 ? 10 : group === 4 ? 7 :
      group === 1 || tip.position.y - api.M1Motion.rowOffset(group) < -30 ? 4 : tip.position.x < 200 ? 3 : 5;
    assert.equal(near.length, n, 'Số lõi vào đầu nối ' + tip.position.toArray());
    const offsets = near.map(v => v.y - tip.position.y).sort((a, b) => a - b);
    assert.ok(Math.abs(offsets[0] + offsets.at(-1)) < .001);
    assert.ok(offsets.every((v, j) => !j || v - offsets[j - 1] > 1));
  }
  assert.deepEqual(counts, [4, 2, 4, 4, 2, nov ? 6 : 4]);
}

for (const nov of [false, true]) test('M1 tháng ' + (nov ? 11 : 12) + ' · tách sáu nhóm dây, ráp lại và giải phóng tài nguyên', () => {
  const scene = new T.Scene();
  const model = api.makeM1(T, nov);
  model.add(api.makeController(T, nov));
  api.enrichM1(T, model, nov);
  scene.add(model);
  const pieces = api.rigM1(model, nov).map(measure);
  const route = api.linkM1Wires(T, pieces);
  const rack = api.M1CableRack(T, pieces, scene);
  const tips = scene.children.find(g => g !== model);
  assert.equal(scene.children.length, 2);
  assert.equal(tips.visible, false);
  assert.equal(rack.kinds.length, 6);
  const parts = pieces.filter(p => p.branch !== undefined);
  const wires = parts.filter(p => p.m.geometry.type === 'TubeGeometry');
  assert.equal(wires.length, nov ? 81 : 77);
  assert.equal(parts.filter(p => p.branch === 3 && p.m.name === 'Đầu nối IDC').length, 2);
  assert.equal(parts.filter(p => p.m.name === 'Băng cách điện màu hổ phách').length, 4);
  for (const p of parts) {
    assert.ok(p.m.layers.isEnabled(8) && p.m.layers.isEnabled(p.branch + 1));
  }
  branches.forEach((expected, i) => {
    const byName = {};
    for (const { m, branch } of wires) if (i === branch) byName[m.name] = (byName[m.name] || 0) + 1;
    assert.deepEqual(byName, i === 5 && nov ? { ...expected, 'Dây mô-đun áp suất': 4 } : expected);
  });
  const base = parts.map(({ m }) => ({
    geo: m.geometry, mat: m.material, pos: m.position.clone(), rot: m.quaternion.clone(),
    xyz: m.geometry.attributes.position.array.slice(), normals: m.geometry.attributes.normal.array.slice()
  }));
  const resources = new Map();
  function track(item) {
    if (resources.has(item)) return;
    resources.set(item, 0);
    item.addEventListener('dispose', () => resources.set(item, resources.get(item) + 1));
  }
  tips.traverse(m => { if (m.isMesh) { track(m.geometry); track(m.material); } });
  const reused = new Map();
  // Match scene.js: first undo the previous separation, then route the
  // connected harness in the new pose before moving it to the rack.
  function frame(f, t = 0) {
    rack.restore();
    assert.equal(tips.visible, false);
    const pose = api.m1Pose(t, true);
    const motion = api.M1Motion;
    const pos = motion.joint + f * (1 - motion.joint);
    motion.placeBoards(pose, pos);
    for (const { m, baseX, baseY, baseZ, rig } of pieces) {
      const [x, y, z] = pose[rig];
      m.position.set(baseX + x, baseY + y, baseZ + z);
    }
    route(pose);
    rack.spread(f, motion.cables(pos));
    // The board artwork is baked in world coordinates. It must keep its
    // exact local transform relative to the moving PCB, including mid-turn.
    const board = parts.find(p => p.m.name === 'Mạch nối cáp');
    const inv = board.m.quaternion.clone().invert();
    const pivot = new T.Vector3(board.baseX, board.baseY, board.baseZ);
    for (const p of parts.filter(p => p.branch === 3 && p.m.geometry.type !== 'TubeGeometry')) {
      const local = p.m.position.clone().sub(board.m.position).applyQuaternion(inv);
      const expected = new T.Vector3(p.baseX, p.baseY, p.baseZ).sub(pivot);
      assert.ok(local.distanceTo(expected) < 1e-5, 'Chi tiết tách rời khỏi PCB: ' + p.m.name);
    }
    for (const { m, corners } of parts) {
      assert.ok([...m.position.toArray(), ...m.quaternion.toArray(), ...corners.flatMap(v => v.toArray())].every(Number.isFinite), m.name);
      const { position, normal } = m.geometry.attributes;
      assert.ok(position.array.every(Number.isFinite) && normal.array.every(Number.isFinite), m.name);
      if (f > 0) assert.ok(Number.isFinite(m.geometry.boundingSphere.radius), m.name);
    }
    if (f === 1) {
      assert.ok(tips.visible);
      checkTips(tips, wires, nov);
      for (const { m } of wires) {
        if (!reused.has(m)) reused.set(m, [m.geometry, m.material]);
        assert.equal(m.geometry, reused.get(m)[0]);
        assert.equal(m.material, reused.get(m)[1]);
        track(m.geometry); track(m.material);
      }
    }
    if (f === 0 && t === 1) parts.forEach(({ m }, j) => {
      const { geo, mat, pos, rot, xyz, normals } = base[j];
      assert.equal(m.geometry, geo);
      assert.equal(m.material, mat);
      assert.deepEqual(m.position.toArray(), pos.toArray());
      assert.deepEqual(m.quaternion.toArray(), rot.toArray());
      assert.deepEqual(m.geometry.attributes.position.array, xyz);
      assert.deepEqual(m.geometry.attributes.normal.array, normals);
    });
  }
  for (let i = 0; i < 2; i++) {
    for (const f of [0, .1, .5, .546, .58, .61, .97, 1, 1, .93, .58, .2, 0]) frame(f);
    frame(0, .54); frame(0, 1);
  }
  frame(1);
  for (const { geo, mat } of base) assert.ok(!resources.has(geo) && !resources.has(mat));
  assert.ok(Array.from(resources.values()).every(n => n === 0));
  rack.dispose();
  assert.equal(scene.children.length, 1);
  assert.equal(scene.children[0], model);
  assert.equal(tips.parent, null);
  for (const [asset, n] of resources) assert.equal(n, 1, asset.type + ' chưa được giải phóng đúng một lần');
  parts.forEach(({ m }, j) => {
    assert.equal(m.geometry, base[j].geo);
    assert.equal(m.material, base[j].mat);
  });
});
