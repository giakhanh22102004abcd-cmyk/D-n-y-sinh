// One reversible path for both viewers. 0 = assembled, 0.8 = the housing
// and sensor stack open, 1 = six cable groups on the display rack.
window.M1Motion = (() => {
  const joint = .8;
  const stops = [1, .96, .928, .89, .78, .712, .65, .50, .38, .24, .115, 0];
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => (n = clamp(n), n * n * (3 - 2 * n));
  // Changing direction changes only speed. Always derive the next frame
  // from the displayed position, including after a pause or manual scrub.
  function advance(value, target, seconds) {
    if (value === target || !(seconds > 0)) return value;
    const [body, leads] = target > value ? [9.9, 5.4] : [5.5, 2.1];
    const stamp = p => body * Math.min(p, joint) / joint + leads * Math.max(0, p - joint) / (1 - joint);
    const remaining = stamp(target) - stamp(value);
    if (Math.abs(remaining) <= seconds + 1e-9) return target;
    const now = stamp(value) + Math.sign(remaining) * seconds;
    return now <= body ? now / body * joint : joint + (now - body) / leads * (1 - joint);
  }
  function pose(value) {
    if (value >= joint) return 0;
    const step = clamp(value / joint) * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(step));
    return stops[i] + (stops[i+1] - stops[i]) * (step-i);
  }
  // Shorten the visible thread count in the diagram. Retain a straight
  // approach before engagement, and release the nut before lifting it clear.
  // The input is the remaining axial distance, so reversing and scrubbing
  // always restore the same turns even with an irregular frame rate.
  function turn(rig, distance) {
    const engagement = {nut:8.2,upperScrew:17,lowerScrew:17}[rig];
    if (!engagement) return 0;
    const side = rig==='lowerScrew' ? -1 : 1;
    return side*2*Math.PI*ease(Math.abs(distance)/engagement);
  }
  // Give the tightening steps longer than the free travel of the housing.
  function align(t, p) {
    const down=(start,end,travel,thread)=>{
      const u=clamp((t-start)/(end-start));
      return thread*(1-ease((u-.30)/.70))+(travel-thread)*(1-ease(u/.30))
    };
    p.nut[1]=down(.712,.78,186,8.2);
    p.upperScrew[1]=down(.65,.712,169,17);
    p.lowerScrew[1]=-down(.38,.446,32,17);
  }
  // Move one row at a time, from
  // the FSR pair down to the short leads, then in reverse on reconnect.
  const wireStep = p => clamp((p - joint) / (1 - joint)) * 6;
  function cables(value) {
    const stage = wireStep(value);
    return Array.from({length:6}, (_,i) => ease((stage-i-.04)/.91));
  }
  const wireIndex = p => Math.min(5, Math.floor(wireStep(p)));
  const clearance = p => wireStep(p)/6;
  // Open the middle column before the first pair of leads passes the TFT.
  // After the ribbon is free, move the reader through the aisle between
  // rows 3 and 4, then up the side of the rack. Rewind on the same path.
  const column = p => ease(wireStep(p) / .72);
  const rowOffset = i => i<3 ? 13 : -18;
  function placeBoards(offsets, position) {
    const step = wireStep(position),box = column(position);
    for (const id of ['case','pcb','lid','loom']) offsets[id][0] += 212*box;
    offsets.ribbon[0] += 87*box;
    offsets.ribbon[1] += 9*box;
    const across = ease((step-3.96)/.78);
    const up = ease((step-4.72)/.62);
    const seat = ease((step-5.28)/.65);
    offsets.reader[0] += 224*across + 90*seat;
    offsets.reader[1] += 7*box + 135*up;
  }
  // Joining leads stops at the mechanical break. Only an explicit assembly
  // action continues from the fully open rack through the break to zero.
  function scrubTarget(before, after) {
    if (after<=0) return 1;
    if (after>=1) return 0;
    if (after>before) return 1;
    return after>joint ? joint : 0;
  }
  function controls(value, target, moving) {
    const wireZone = value>joint && value<1;
    const resume = value<=0 ? 1 : value>=1 || target===value ? 0 : target;
    const connect = value>joint && (!moving || target===1);
    const title = moving ? 'Tạm dừng' : resume===joint ? 'Tiếp tục nối dây' :
      resume===0 ? (value>=joint ? 'Ráp lại' : 'Tiếp tục ráp máy') :
      (value>=joint ? 'Tiếp tục tách dây' : 'Tiếp tục tách lớp');
    const paused = !moving && value>0 && value<1 && value!==joint;
    const status = paused ? (wireZone ? 'Dừng · '+wires[wireIndex(value)] : 'Đã tạm dừng') : '';
    return {resume,connect,title,paused,status};
  }
  const parts = ['Tách hộp', 'Tách màn TFT', 'Nhấc bo mạch', 'Nhấc FSR', 'Tháo đai ốc',
    'Nhấc vòng đệm', 'Nâng tấm ép', 'Rút mạch đọc', 'Nhấc gối đo', 'Nhấc ngàm', 'Rút bu lông'];
  const partsEn = ['Housing', 'TFT display', 'Circuit board', 'FSR sensors', 'Nuts',
    'Washers', 'Top plate', 'Readout board', 'Load cells', 'Supports', 'Bolts'];
  const wires = ['FSR', 'Bo phụ', 'Gối đo', 'Cáp dẹt', 'Màn TFT', 'Dây bo'];
  const wiresEn = ['FSR','IMU','Load cells','Ribbon','Display','Board'];
  function caption(value, target, english=false) {
    if (value > target) {
      const j=wireIndex(value);
      return value>joint ? (english?'Plug ':'Nối ')+(english?wiresEn:wires)[j] : (english?'Assembling':'Ráp máy');
    }
    if (value < joint) return (english?partsEn:parts)[Math.min(10,Math.floor(value / joint * 11))];
    const i = wireIndex(value);
    return (i+1) + '/6 · ' + (english?wiresEn:wires)[i];
  }
  return {joint, turn, align, column, rowOffset, advance, pose, clearance, cables, caption, wireIndex, placeBoards, scrubTarget, controls};
})();
