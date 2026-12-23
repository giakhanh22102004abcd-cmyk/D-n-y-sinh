'use strict';
// Requires Node.js 18+ and Python 3 (standard library only).
// node tests/evidence-bench.cjs           regenerate the public summary
// node tests/evidence-bench.cjs --check   compare without touching the files
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const filename = path.join(root, 'data/kiem-chung.json');
const window = {};
for (const file of ['protocol', 'faults']) {
  const code = fs.readFileSync(path.join(root, 'assets', file + '.js'), 'utf8');
  vm.runInNewContext(code, {window}, {filename: file + '.js'});
}

// Only read the known project files. Never evaluate formulas, run macros or
// reconstruct a time series from peak rows. Compare saved workbook values to
// independently calculated results below. No user-supplied files or network.
function readEvidence() {
  const read = String.raw`
import csv, json, zipfile, xml.etree.ElementTree as ET
from posixpath import normpath
with zipfile.ZipFile('data/TN03.xlsx') as book:
    def xml(file):
        return ET.fromstring(book.read(file))
    targets = {r.get('Id'): normpath('xl/' + r.get('Target')) if not r.get('Target').startswith('/') else r.get('Target')[1:]
               for r in xml('xl/_rels/workbook.xml.rels')}
    rid = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id'
    sheets = {r.get('name'): targets[r.get(rid)] for r in xml('xl/workbook.xml').findall('.//{*}sheet')}
    strings = [''.join(n.itertext()) for n in xml('xl/sharedStrings.xml')]
    def cells(sheet):
        out = {}
        for c in xml(sheets[sheet]).findall('.//{*}c'):
            v = c.findtext('{*}v')
            if v:
                out[c.get('r')] = strings[int(v)] if c.get('t')=='s' else v
        return out
    orig, poster = cells('Goc'), cells('Poster')
with open('data/bang-6.csv', encoding='utf-8-sig', newline='') as f:
    header, *rows = csv.reader(f)
print(json.dumps(dict(orig=orig, poster=poster, header=header, rows=rows)))
`;
  return JSON.parse(execFileSync(process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'),
    ['-c', read], {cwd: root, encoding: 'utf8'}));
}

function checkArchive() {
  const {orig, poster, header, rows} = readEvidence();
  const columns = ['id','f1_N','f2_N','total_N','ex_mm'];
  assert.deepEqual(header.slice(0,5), columns);
  assert.equal(rows.length, 17);
  assert.equal(poster.H30, '13');
  const cents = (v) => {
    assert.match(v, /^-?\d+(?:\.\d{1,2})?$/);
    return Math.round(Number(v) * 100);
  };
  const replay = window.M1Faults.create(() => 0);
  replay.begin('sample');
  const peaks = new Map(), roundedIds = [];
  let maxDelta = 0, replayAlerts = 0;
  for (const [i, row] of rows.entries()) {
    const [id, ...values] = row;
    assert.equal(id, 'R' + String(i+1).padStart(2, '0'));
    assert.equal(id, orig['B'+(i+6)]);
    assert.equal(id, poster['B'+(i+10)]);
    const fields = values.slice(0,4).map(cents);
    assert.deepEqual(fields, [...'CDEF'].map(c=>cents(orig[c+(i+6)])), id+' · Goc');
    assert.deepEqual(fields, [...'CDFG'].map(c=>cents(poster[c+(i+10)])), id+' · Poster');
    const [a,b,t,x] = fields;
    assert.ok(t > 0);
    const diff = Math.abs(a + b - t);
    // Each of three values is rounded independently to 0.01 N. A 0.01 N
    // discrepancy is compatible with this precision. Preserve the source total.
    assert.ok(diff <= 1, id + ' · Tổng lực chênh quá 0,01 N');
    if (diff) roundedIds.push(id);
    maxDelta = Math.max(maxDelta, diff);
    assert.equal(Math.round(100 * Number(poster.H30) * (b-a) / t), x, id+' · Độ lệch');
    peaks.set(id, {a,b,t,x});
    replay.frame({id,f1:a/100,f2:b/100,luc_N:t/100,e:x/100});
    const s = replay.snapshot();
    assert.equal(s.count, 0);
    assert.ok(!s.active && !s.danger && !s.voltage);
    replayAlerts += s.alerts.length;
  }
  assert.equal(replayAlerts, 0);
  const data = [...peaks.values()];
  const mean = Math.round(data.reduce((total,r)=>total+r.t,0) / data.length);
  const left = data.filter(r=>r.x<0).length, right = data.filter(r=>r.x>0).length;
  assert.deepEqual([data.length,left,right,data.length-left-right], [...'BCDE'].map(c=>Number(poster[c+6])));
  assert.equal(mean, cents(poster.F6));
  const u = peaks.get('R03'), v = peaks.get('R10');
  assert.equal(Math.abs(u.t-v.t), cents(poster.F30));
  assert.equal(Math.abs(u.x-v.x), cents(poster.G30));
  return {
    source: 'Bảng 6 ngày 21/12/2026. Đối chiếu bang-6.csv với TN03.xlsx, trang Goc B6:F22 và Poster B10:G26.',
    rows: rows.length, matched: data.length, meanTotalN: mean/100, left, right,
    roundedTotals: roundedIds.length, roundedIds, maxTotalDeltaN: maxDelta/100,
    rounding: 'Giữ tổng lực đã công bố. Chênh 0,01 N phù hợp với việc làm tròn từng giá trị đến hai chữ số thập phân.',
    replayAlerts,
    limitation: 'Mỗi dòng là đỉnh một nhịp ép trên nộm. Bản phát lại tách khỏi USB. Các dòng này không xác định lỗi dây, điện áp hay nhiệt độ.'
  };
}

function checkSynthetic() {
  const groups = new Map();
  let controls = 0, controlPasses = 0;
  function test(group, name, expected, run, control=false) {
    const result = groups.get(group) || {name:group,cases:0,passed:0};
    groups.set(group,result);
    result.cases++;
    if (control) controls++;
    let clock = 0;
    const d = window.M1Faults.create(()=>clock);
    d.begin('usb');
    try {
      run(d, ms=>{ clock = ms });
      const {alerts,danger} = d.snapshot();
      // Compare exact alarm sets so extra unsubstantiated faults fail too.
      const routed = Array.from(alerts, a=>[a.code,a.zone,a.level,a.part||''].join('/'));
      assert.deepEqual(routed, expected);
      assert.equal(Boolean(danger), expected.some(e=>e.includes('/danger/')));
      assert.equal(d.locked(), Boolean(danger));
      result.passed++;
      if (control) controlPasses++;
    } catch (error) {
      console.error(group, name, error.message);
      process.exitCode = 1;
    }
  }
  const noFault = (name,run)=>test('Đối chứng không có báo lỗi',name,[],run,true);
  const usb = (line) => d=>assert.equal(d.line(line), true);
  const diag = (line) => usb('#M1DIAG,1,'+line);
  for (const [part, zone] of Object.entries({
    IDC_IN:'idc',IDC_OUT:'idc',IDC:'idc',F1:'left',F2:'right',TFT:'tft',
    FSR_IN:'fsr',FSR_UP:'fsr',BUZZER:'alert'
  })) {
    test('Hở mạch',part,['OPEN/'+zone+'/check/'+part],diag('OPEN,'+part));
  }
  test('Hở mạch','Đã xử lý một đầu', ['OPEN/idc/check/IDC_OUT'],d=>{
    for(const line of ['OPEN,IDC_IN','OPEN,IDC_OUT','CLEAR,IDC_IN']) diag(line)(d);
  });
  test('Mất phản hồi','MPU6050',['NO_ACK/imu/check/MPU6050'],diag('NO_ACK,MPU6050'));
  test('Điện áp và nhiệt','ESP32-S3',['BROWN/power/check/'],usb('Brownout detector was triggered'));
  test('Điện áp và nhiệt','2999 mV',['LOW/power/check/'],diag('VDD_MV,2999'));
  test('Điện áp và nhiệt','3601 mV',['HIGH/power/danger/'],diag('VDD_MV,3601'));
  test('Điện áp và nhiệt','Quá dòng',['OVER_CURRENT/usb/danger/USB'],diag('OVER_CURRENT,USB'));
  for(const [part,zone] of [['ESP','esp'],['HX711','hx']]){
    test('Điện áp và nhiệt',part,['HOT/'+zone+'/danger/'+part],d=>{
      diag('HOT,'+part)(d);
      diag('CLEAR,'+part)(d);
    });
  }
  test('Truyền dữ liệu','Mất liên lạc',['LINK/usb/check/'],d=>d.stop('lost'));
  test('Truyền dữ liệu','Cổng im lặng',['EMPTY/usb/check/'],(d,t)=>t(2000));
  test('Truyền dữ liệu','Ngừng gửi mẫu',['GAP/usb/check/'],(d,t)=>{
    d.frame({t:0,f1:0,f2:0});t(2000);
  });
  test('Truyền dữ liệu','Thiếu cờ mẫu mới',['FRESH/hx/check/'],(d,t)=>{
    for(let i=0;i<=2000;i+=100){ t(i); d.frame({t:i,f1:0,f2:0,co_mau_moi:0}) }
  });
  test('Truyền dữ liệu','Sai định dạng',['FORMAT/esp/check/'],d=>d.invalid());
  for(const mv of [3000,3300,3600]) noFault(mv+' mV',diag('VDD_MV,'+mv));
  for (const s of ['HOT,UNKNOWN','VDD_MV,3.3','OPEN,']) noFault(s,d=>{
    diag(s)(d);assert.equal(d.snapshot().unknown,1);
  });
  noFault('Thông báo sụt áp bị cắt',d=>assert.equal(d.line('Brownout detector was trig'),false));
  noFault('Dừng chủ động',d=>d.stop());
  noFault('Bản ghi cũ',d=>{d.begin('file');assert.equal(d.line('#M1DIAG,1,HOT,ESP'),false)});
  noFault('Không có tín hiệu áp suất và chạm khi đứng yên',(d,t)=>{
    const parser = new window.M1Parser('d5');
    for(let i=0;i<=5000;i+=10){
      t(i);
      d.frame(parser.parse([i,0,0,0,0,1,0,0,0,0,9.81,0,0,0,0,0,0,0].join(',')));
      assert.equal(d.snapshot().alerts.length,0);
    }
    assert.equal(d.snapshot().count,501);
  });
  noFault('Thiếu trường FSR trong phép thử',(d,t)=>{
    assert.ok(d.start('inside'));
    for(let i=0;i<=5000;i+=100){ t(i);d.frame({t:i,f1:0,f2:0}) }
    assert.equal(d.snapshot().result.code,'SHORT');
  });
  const summary = [...groups.values()];
  return {
    cases:summary.reduce((n,g)=>n+g.cases,0),passed:summary.reduce((n,g)=>n+g.passed,0),
    controls,controlPasses,groups:summary,
    limitation:'Các ca giả lập kiểm tra mã báo, vùng cần xem và mức cảnh báo. Chưa có bộ ca hỏng thật để tính độ chính xác trên phần cứng.'
  };
}

const report = {real:checkArchive(), synthetic:checkSynthetic(), hardwareCases:null};
const json = JSON.stringify(report,null,2)+'\n';
if (process.exitCode) throw Error('Có ca thất bại. Giữ nguyên bản kết quả đã lưu.');
if (process.argv.includes('--check')) {
  assert.deepEqual(report, JSON.parse(fs.readFileSync(filename,'utf8')), 'Kết quả kiểm tra thay đổi');
} else {
  fs.writeFileSync(filename,json);
}
console.log('Đã đối chiếu %d nhịp. Đạt %d/%d ca giả lập, gồm %d đối chứng.',
  report.real.matched,report.synthetic.passed,report.synthetic.cases,report.synthetic.controls);
