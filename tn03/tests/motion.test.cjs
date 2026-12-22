// Run with node --test tests/motion.test.cjs from tn03/.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const api = {};
const js = file => fs.readFileSync(path.join(__dirname, '../assets', file), 'utf8');
Function('window', js('motion.js'))(api);
const motion = api.M1Motion;
const near = (a, b, tol = 1e-8) => assert.ok(Math.abs(a - b) <= tol, a + ' ≠ ' + b);
const values = x => Array.from(motion.cables(x));
const same = (a, b) => {
  assert.equal(a.length, 6);
  a.forEach((v, i) => near(v, b[i]));
};

// Stop by comparing the actual scalar position, not by rounding its UI label.
// An endpoint that approaches the target forever would keep rendering frames.
function travel(from, to, hz, observe) {
  let p = from, frames = 0;
  while (p !== to && frames < hz * 20) {
    const next = motion.advance(p, to, 1 / hz);
    assert.ok(Number.isFinite(next) && next >= Math.min(p, to) && next <= Math.max(p, to),
      'Sai hướng hoặc vượt đích ' + [p, next, to]);
    frames++;
    if (observe) observe(next, p, frames / hz);
    p = next;
  }
  assert.equal(p, to);
  assert.equal(motion.advance(p, to, 1 / hz), to);
  return frames / hz;
}

for (const hz of [24, 60, 120]) test('M1 · thời gian tách và ráp ở ' + hz + ' Hz', () => {
  for (const [from, to, seconds] of [
    [0, .8, 9.9], [.8, 1, 5.4], [0, 1, 15.3],
    [1, .8, .85], [.8, 0, 1.95], [1, 0, 2.8]
  ]) {
    near(travel(from, to, hz), seconds, 1 / hz + 1e-8);
  }
});

test('M1 · tách dây từ trên xuống, nối dây từ dưới lên', () => {
  for (const x of [0, .2, .5, .799, .8]) same(values(x), Array(6).fill(0));
  same(values(1), Array(6).fill(1));
  for (const [from, to] of [[.8, 1], [1, .8]]) {
    const order = [], activeFrames = Array(6).fill(0);
    travel(from, to, 60, (p, previous) => {
      const current = values(p), prior = values(previous);
      assert.equal(current.length, 6);
      current.forEach((v, i) => {
        assert.ok(v >= 0 && v <= 1);
        if (i) assert.ok(current[i - 1] >= v, 'Nhóm dây ra trước nhóm phía trên');
        assert.ok((v - prior[i]) * (to - from) >= -1e-10);
        if (v > 0 && v < 1) activeFrames[i]++;
        if ((v >= .5) !== (prior[i] >= .5)) order.push(i);
      });
    });
    assert.deepEqual(order, to === 1 ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0]);
    assert.ok(activeFrames.every(n => n >= 2), 'Mỗi nhóm có chuyển động trung gian');
  }
});

test('M1 · dừng, đổi chiều và tiếp tục từ đúng vị trí hiện tại', () => {
  for (const p of [0, .39, .7999, .8, .8001, .91, .9999, 1]) {
    const initial = values(p);
    for (const aim of [1, 0, .8, p]) {
      near(motion.advance(p, aim, 0), p);
      const step = motion.advance(p, aim, 1e-6);
      near(step, p, .00001);
      same(values(motion.advance(p, aim, 0)), initial);
    }
  }
  // Simulate releasing the scrubber at .91, reconnecting, then disconnecting.
  const partial = values(.91);
  assert.ok(partial.some(x => x < 1) && partial.some(x => x > 0));
  travel(.91, .8, 60);
  travel(.8, 1, 60);
  same(values(.91), partial);
  let position = .91;
  for (let i = 0; i < 48; i++) {
    const target = i % 2 ? 1 : .8;
    const next = motion.advance(position, target, 1 / 60);
    near(next, position, .015);
    assert.ok((next - position) * (target - position) >= 0);
    position = next;
  }
  travel(position, 1, 60);
});

// Hold the boards in a fixed pose. With the same overall travel, the upper
// rows must already be parked while the bottom rows stay on their sockets.
test('M1 · các nhóm dây và đầu nối thật đi theo từng bước tách', () => {
  const T = Function('window', js('vendor/three.min.js') + ';return THREE')(api);
  for (const file of ['model', 'box', 'assembly', 'harness', 'detach']) {
    Function('window', js(file + '.js'))(api);
  }
  const scene = new T.Scene(), model = api.makeM1(T);
  model.add(api.makeController(T));
  api.enrichM1(T, model, false);
  const parts = api.rigM1(model).map(({ m, i, rig }) => ({
    m, i, rig, baseX: m.position.x, baseY: m.position.y, baseZ: m.position.z,
    corners: Array.from({ length: 8 }, () => new T.Vector3())
  }));
  const route = api.linkM1Wires(T, parts);
  const rack = api.M1CableRack(T, parts, scene);
  const tubes = parts.filter(p => p.branch != null && p.m.geometry.type === 'TubeGeometry');
  assert.equal(tubes.length, 77);
  function render(pos) {
    rack.restore();
    for (const p of parts) p.m.position.set(p.baseX, p.baseY, p.baseZ);
    route(api.m1Pose(1));
    rack.spread(motion.clearance(pos), motion.cables(pos));
    return tubes.map(({m}) => m.geometry.attributes.position.array.slice());
  }
  const closed = render(.8), detached = render(1);
  for (const p of [.89, .95, .91, .83, .98, .89, .8]) {
    const frame = render(p), stages = values(p);
    tubes.forEach(({ branch }, k) => {
      assert.ok(frame[k].every(Number.isFinite));
      if (stages[branch] === 1) assert.deepEqual(frame[k], detached[k]);
      if (stages[branch] === 0) assert.deepEqual(frame[k], closed[k]);
    });
    const tips = scene.children[0];
    for (const tip of tips.children) {
      const idx = stages.findIndex((_, i) => tip.children[0].layers.isEnabled(i + 1));
      assert.notEqual(idx, -1);
      const visible = tips.visible && tip.visible && tip.scale.x > 0;
      if (stages[idx] === 1) assert.ok(visible, 'Thiếu giắc nhóm ' + idx);
      if (stages[idx] === 0) assert.ok(!visible, 'Giắc hiện sớm ở nhóm ' + idx);
    }
  }
  rack.dispose();
  assert.equal(scene.children.length, 0);
});

test('M1 · đủ 11 bước cơ khí, sau đó mới tới sáu nhóm dây', () => {
  const steps = [1, .96, .928, .89, .78, .712, .65, .5, .38, .24, .115, 0];
  for (let i = 0; i < steps.length; i++) {
    const p = motion.advance(0, 1, .9 * i);
    near(motion.pose(p), steps[i]);
    near(motion.clearance(p), 0);
    same(values(p), Array(6).fill(0));
  }
  for (let i = 0; i < 6; i++) {
    const p = motion.advance(0, 1, 9.9 + .9 * (i + .5));
    near(motion.pose(p), 0);
    assert.equal(motion.wireIndex(p), i);
    values(p).forEach((v, j) => j === i ? assert.ok(v > 0 && v < 1) : near(v, j < i ? 1 : 0));
  }
  // Crossing the body / wiring boundary must consume the remainder of dt.
  for (const [origin, goal, first] of [[0, 1, 9.87], [1, 0, .81]]) {
    const next = motion.advance(origin, goal, first);
    near(motion.advance(next, goal, .075), motion.advance(origin, goal, first + .075));
  }
});
