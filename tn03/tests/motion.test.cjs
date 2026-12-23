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
    [1, .8, 2.1], [.8, 0, 5.5], [1, 0, 7.6]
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

test('M1 · chừa chỗ cho hàng FSR và giữ mạch đọc bên trái đến khi cáp dẹt rời giắc', () => {
  const rig = {};
  Function('window', js('assembly.js'))(rig);
  function poseAt(p) {
    const offsets = rig.m1Pose(motion.pose(p), true);
    motion.placeBoards(offsets, p);
    return offsets;
  }
  const base = poseAt(.8), opened = poseAt(1);
  const partial = poseAt(.828);
  near(partial.reader[0], base.reader[0]);
  for (const k of ['pcb','case','lid','loom']) {
    near(partial[k][0], opened[k][0]);
    near(partial[k][0] - base[k][0], 212);
  }
  near(opened.reader[0] - base.reader[0], 314);
  near(opened.reader[1] - base.reader[1], 142);
  assert.ok(133 + motion.rowOffset(2) - (89 + motion.rowOffset(3)) >= 70);
  let prev = base;
  for (let i = 0; i <= 200; i++) {
    const p = .8 + i / 1000;
    const offsets = poseAt(p);
    if (motion.cables(p)[3] < 1) near(offsets.reader[0], base.reader[0]);
    if (offsets.reader[0] < base.reader[0] + 220)
      assert.ok(offsets.reader[1] <= base.reader[1] + 7);
    for (const k of ['reader','ribbon','case']) {
      assert.ok(offsets[k][0] >= prev[k][0]);
      assert.ok(offsets[k][1] >= prev[k][1]);
    }
    prev = offsets;
  }
  assert.deepEqual(poseAt(.828), partial);
});

test('M1 · tiếp tục nối dây sau khi kéo lùi, chỉ ráp máy khi chọn ráp', () => {
  const p = .828, goal = motion.scrubTarget(1, p);
  assert.equal(goal, motion.joint);
  const state = motion.controls(p, goal, false);
  assert.ok(state.paused && state.connect);
  assert.match(state.status, /Dừng.*FSR/);
  assert.match(state.title, /nối dây/);
  const connected = motion.advance(p, state.resume, 1);
  assert.equal(connected, motion.joint);
  const next = motion.controls(connected, goal, false);
  assert.equal(next.title, 'Ráp lại');
  assert.equal(next.resume, 0);
  assert.equal(motion.controls(p, 0, false).resume, 0);
  assert.equal(motion.controls(p, motion.scrubTarget(.8, p), false).resume, 1);
});

test('Đai ốc và vít chỉ xoay khi đã chạm ren, đổi chiều theo cùng đường',()=>{
  function sample(t,rig){
    const p={nut:[0,0],upperScrew:[0,0],lowerScrew:[0,0]};
    motion.align(t,p);
    const y=p[rig][1];return [y,motion.turn(rig,y)]
  }
  for(const [rig,a,b,sign] of [['nut',.712,.78,1],['upperScrew',.65,.712,1],['lowerScrew',.38,.446,-1]]){
    const v=Array.from({length:101},(_,i)=>sample(a+(b-a)*i/100,rig));
    near(v[0][1],sign*2*Math.PI);near(v[30][1],sign*2*Math.PI);
    assert.ok(v[65][1]*sign>0&&v[65][1]*sign<2*Math.PI);
    near(v[100][0],0);near(v[100][1],0);
    v.forEach(([y,angle],i)=>{
      if(i)assert.ok(y*sign<=v[i-1][0]*sign+1e-7&&angle*sign<=v[i-1][1]*sign+1e-7);
      const [z,r]=sample(b-(b-a)*(100-i)/100,rig);near(y,z);near(angle,r);
    });
  }
});
