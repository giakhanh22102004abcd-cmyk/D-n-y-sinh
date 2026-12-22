// Run with node --test tests/harness.test.cjs from tn03/.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');

const api = {};
const js = file => fs.readFileSync(path.join(__dirname, '../assets', file), 'utf8');
const T = Function('window', js('vendor/three.min.js') + ';return THREE')(api);
for (const file of ['model', 'box', 'assembly', 'harness']) {
  Function('window', js(file + '.js'))(api);
}

// The first and last vertices of each tube ring coincide. Average the unique
// vertices to find the endpoint even when the ring rotates during bending.
function endpoint(mesh, last) {
  const { parameters, attributes } = mesh.geometry;
  const { tubularSegments, radialSegments } = parameters;
  const offset = last ? tubularSegments * (radialSegments + 1) : 0;
  const center = new T.Vector3(), vertex = new T.Vector3();
  for (let i = 0; i < radialSegments; i++) {
    center.add(vertex.fromBufferAttribute(attributes.position, offset + i));
  }
  mesh.updateMatrix();
  return center.multiplyScalar(1 / radialSegments).applyMatrix4(mesh.matrix);
}

// Identify both external ribbon sections by their physical endpoints,
// independently of the renderer’s choice of subdivision count.
const links = {
  'Dây tín hiệu': ['beams', 'reader', 6],
  'Dây nối FSR': ['fsr', 'reader', 4],
  'Dây tín hiệu bo quán tính': ['imu', 'reader', 4],
  'Cáp dẹt trong hộp': ['case', 'pcb', 10],
  'Bó dây bọc đen': ['pcb', 'lid', 1],
  'Dây mô-đun áp suất': ['pcb', 'case', 4],
  fan: ['reader', 'reader', 10],
  tail: ['reader', 'ribbon', 10],
  plug: ['ribbon', 'case', 10]
};

for (const nov of [false, true]) test('M1 tháng ' + (nov ? 11 : 12) + ' · đầu dây bám giắc và trở về hình dạng ban đầu', () => {
  const model = api.makeM1(T, nov);
  model.add(api.makeController(T, nov));
  api.enrichM1(T, model, nov);
  const parts = api.rigM1(model, nov).map(({ m, i, rig }) => ({
    m, i, rig, baseX: m.position.x, baseY: m.position.y, baseZ: m.position.z,
    corners: Array.from({ length: 8 }, () => new T.Vector3())
  }));
  const wires = [];
  for (const p of parts) {
    const { m } = p;
    if (!links[m.name] && m.name !== 'Cáp dẹt') continue;
    const ends = [endpoint(m, false), endpoint(m, true)];
    let name = m.name;
    if (name === 'Cáp dẹt') name = p.i === 5 ? 'fan' : ends[0].z < -60 ? 'tail' : 'plug';
    const { position, normal } = m.geometry.attributes;
    wires.push({ p, name, ends, xyz: position.array.slice(), normals: normal.array.slice() });
  }
  for (const [name, [, , count]] of Object.entries(links)) {
    const expected = name === 'Dây mô-đun áp suất' && !nov ? 0 : count;
    assert.equal(wires.filter(w => w.name === name).length, expected, name);
  }
  const route = api.linkM1Wires(T, parts);
  const wraps = parts.filter(p => p.m.name === 'Băng cách điện màu hổ phách');
  assert.equal(wraps.length, 4);
  assert.ok(wraps.every(p => p.flex));
  const times = [0, .1, .24, .33, .402, .45, .45, .5, .6, .78, .82, .89, .91, .945, .98, 1];
  for (const whole of [true, false, true]) {
    let previous;
    for (const t of [...times].reverse().concat(times)) {
      const pose = api.m1Pose(t, whole);
      for (const p of parts) {
        const [x, y, z] = pose[p.rig];
        p.m.position.set(p.baseX + x, p.baseY + y, p.baseZ + z);
      }
      route(pose);
      const where = ' t=' + t + ' whole=' + whole;
      for (const { p, name, ends, xyz, normals } of wires) {
        const { m } = p;
        const { position, normal } = m.geometry.attributes;
        const label = name + where;
        assert.ok(position.array.every(Number.isFinite) && normal.array.every(Number.isFinite), label);
        if (name !== 'fan') {
          assert.ok(p.flex && Number.isFinite(m.geometry.boundingSphere.radius), label);
          assert.ok(p.corners.every(v => v.toArray().every(Number.isFinite)), label);
        }
        for (const k of [0, 1]) {
          const rig = links[name][k];
          const expected = ends[k].clone().add(new T.Vector3(...pose[rig]));
          const error = endpoint(m, k).distanceTo(expected);
          assert.ok(error < 0.0001, label + ' / ' + rig + ' lệch ' + error + ' mm');
        }
        if (t === 1) {
          assert.deepEqual(position.array, xyz, label + ' / position');
          assert.deepEqual(normal.array, normals, label + ' / normal');
        }
      }
      // The layout resets rigid positions even when the pose cache is hit.
      const tape = wraps.map(p => p.m.position.toArray());
      assert.ok(tape.flat().every(Number.isFinite), where);
      if (previous?.t === t) assert.deepEqual(tape, previous.tape, where);
      if (t === 1) assert.deepEqual(tape, wraps.map(p => [p.baseX, p.baseY, p.baseZ]), where);
      previous = { t, tape };
    }
  }
});
