/* TN03, D5. Feed complete lines, one parser per file or serial connection.
   The parser never estimates a missing timestamp, force channel or total.
   Headerless rows require exactly the documented 3- or 18-column order. */
(function () {
  'use strict';
  const columns = Object.freeze([
    't_ms', 'luc1_N', 'luc2_N', 'luc_N', 'alpha_cop', 'co_mau_moi',
    'fsr_trong', 'fsr_len', 'ax', 'ay', 'az', 'gx', 'gy', 'gz',
    'ap_suat', 'goc', 'do_lun', 'trang_thai'
  ]);
  const keys = ['t','f1','f2', ...columns.slice(3)];
  const names = new Map(columns.map((c,i)=>[c.toLowerCase(),keys[i]]));
  for(const [k,v] of Object.entries({time_ms:'t',f1_n:'f1',f2_n:'f2',fsr_duoi:'fsr_trong',fsr_tren:'fsr_len'})) names.set(k,v);
  const required = ['t','f1','f2'];
  const short = new Map(required.map(k=>[k,k]));
  const MAX = 8192, MAX_FIELDS = 64;
  const metadata = /^(?:firmware(?:_version)?|fw(?:_version)?|device_id|ma_may|calib(?:ration)?|he_so|metadata|phiên bản|mã máy)(?:\s*[:=,;\t]|\s+)/iu;
  const decimal = /^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/i;
  function ensure(ok,txt){ if(!ok)throw new Error(txt); }
  function number(v,label){
    if(typeof v==='string'){
      v=v.trim();
      ensure(decimal.test(v),'Cột '+label+' cần một giá trị số.');
      v=Number(v.replace(',','.'));
    }
    ensure(Number.isFinite(v),'Giá trị '+label+' phải là số hữu hạn.');
    return v;
  }
  function state(v){
    if(typeof v==='number'||typeof v==='string'&&decimal.test(v.trim()))return number(v,'trang_thai');
    ensure(typeof v==='string'&&v.trim()&&v.length<=256&&!/^[=+@-]|[\x00-\x1f\x7f]|^(?:nan|infinity)$/i.test(v.trim()),'Giá trị trang_thai không hợp lệ.');
    return v.trim();
  }
  // A named record can include additional numeric channels, never interpreted as forces.
  function schema(labels,format,json){
    ensure(labels.length<=MAX_FIELDS,'Quá 64 cột trên một dòng.');
    const used=new Set();
    const fields=labels.map(label=>{
      const name=label.trim(), lc=name.toLowerCase();
      const key=names.get(lc)||(json?short.get(lc):undefined);
      ensure(key||(/^[a-z][a-z0-9_]{0,63}$/i.test(name)&&!short.has(lc)),
        'Tên cột không hợp lệ. Cần t_ms, luc1_N và luc2_N với đúng đơn vị.');
      const id=key||'extra.'+lc;
      ensure(!used.has(id),'Tên cột lặp lại tại '+name+'.');
      used.add(id);
      return {name,key};
    });
    for(let i=0;i<3;i++)ensure(used.has(required[i]),'Thiếu cột '+columns[i]+'. Cần t_ms, luc1_N và luc2_N.');
    if(format==='d5')ensure(fields.length===18&&keys.every(k=>used.has(k)),'Chế độ D5 cần đủ 18 cột theo từ điển dữ liệu.');
    if(format==='csv3')ensure(fields.length===3,'Chế độ ba cột chỉ nhận t_ms, luc1_N, luc2_N.');
    return fields;
  }
  const fixed3 = schema(columns.slice(0,3),'csv3',false);
  const fixed18 = schema(columns,'d5',false);
  function sample(fields,values){
    ensure(fields.length===values.length,'Cần '+fields.length+' cột theo tiêu đề, nhận được '+values.length+'.');
    const out={};
    for(let i=0;i<fields.length;i++){
      const {name,key}=fields[i], v=values[i];
      if(v===''&&!required.includes(key))continue;
      if(key==='trang_thai'){out[key]=state(v);continue}
      const n=number(v,name);
      if(key)out[key]=n;
      else (out.extra||(out.extra=Object.create(null)))[name]=n;
    }
    ensure(out.t>=0,'Thời gian t_ms phải từ 0 trở lên.');
    if('co_mau_moi' in out)ensure(out.co_mau_moi===0||out.co_mau_moi===1,'Cờ co_mau_moi chỉ nhận 0 hoặc 1.');
    return out;
  }
  // RFC-style quoting, one physical line per record. A comma can be a
  // decimal separator inside quoted fields, or with semicolon/tab delimiters.
  function separator(line){
    let quoted=false,found=',';
    for(let i=0;i<line.length;i++){
      const c=line[i];
      if(c==='"')quoted=!quoted;
      if(!quoted&&c==='\t')return c;
      if(!quoted&&c===';')found=c;
    }
    return found;
  }
  function split(line,sep){
    if(!line.includes('"'))return line.split(sep).map(s=>s.trim());
    const list=[];let text='',quoted=false,closed=false;
    for(let i=0;i<line.length;i++){
      const c=line[i];
      if(quoted){
        if(c!=='"')text+=c;
        else if(line[i+1]==='"'){text+='"';i++}
        else{quoted=false;closed=true}
      }else if(c===sep){list.push(text.trim());text='';closed=false}
      else if(c==='"'){ensure(!text.trim()&&!closed,'Dấu ngoặc kép sai vị trí.');quoted=true}
      else{ensure(!closed||/\s/.test(c),'Thừa ký tự sau dấu ngoặc kép.');text+=c}
    }
    ensure(!quoted,'Thiếu dấu ngoặc kép kết thúc cột.');
    list.push(text.trim());return list;
  }
  function jsonRecord(line){
    let o;
    try{o=JSON.parse(line)}catch{throw new Error('Sai cú pháp JSON. Mỗi dòng cần một đối tượng đầy đủ.')}
    ensure(o&&typeof o==='object'&&!Array.isArray(o),'Mỗi dòng JSON cần một đối tượng.');
    const labels=Object.keys(o);
    const fields=labels.filter(k=>!metadata.test(k+'='));
    if(!fields.length&&labels.length)return null;
    return sample(schema(fields,'json',true),fields.map(k=>o[k]));
  }
  function cell(v){
    if(v===undefined)return '';
    if(typeof v==='number'){ensure(Number.isFinite(v),'Không thể xuất số không hữu hạn.');return Object.is(v,-0)?'-0':String(v)}
    const s=String(v);
    ensure(!/^[=+@-]|[\r\n\x00]/.test(s.trim()),'Nội dung không an toàn để xuất sang Excel.');
    return /[,;"\t]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
  }
  window.M1Parser=class M1Parser {
    static get columns(){return columns}
    static get maxLength(){return MAX}
    constructor(format='auto'){
      let mode=String(format).trim().toLowerCase();
      if(mode==='jsonl')mode='json';
      ensure(['auto','json','csv','csv3','d5'].includes(mode),'Định dạng dữ liệu M1 không được hỗ trợ.');
      this.format=mode;
      this.reset();
    }
    reset(){this.fields=null;this.sep=null;this.blocked=false}
    parse(line){
      ensure(typeof line==='string','Bản ghi M1 phải là một dòng văn bản.');
      ensure(line.length<=MAX,'Dòng vượt quá 8.192 ký tự.');
      line=line.replace(/^\uFEFF/,'').replace(/\r?\n?$/,'').replace(/^ +| +$/g,'');
      if(!line.trim()||/^(?:#|\/\/)/.test(line.trimStart())||metadata.test(line))return null;
      ensure(!/[\r\n\x00]/.test(line),'Hãy gửi từng dòng, không kèm ký tự NUL.');
      const json=/^[{[]/.test(line.trimStart());
      if(json||this.format==='json'){
        ensure(this.format==='auto'||this.format==='json','Đang nhận CSV nhưng dòng có dạng JSON.');
        return jsonRecord(line);
      }
      const sep=separator(line), values=split(line,sep);
      const isHeader=values.some(v=>names.has(v.toLowerCase()))||
        (values.length>1&&values.every(v=>/^[a-z_][\w .()-]*$/i.test(v)));
      if(isHeader){
        // A rejected raw/ADC header must not silently fall back to positional N values.
        this.blocked=true;
        this.fields=schema(values,this.format,false);
        this.sep=sep;this.blocked=false;
        return null;
      }
      ensure(!this.blocked,'Tiêu đề trước đó không hợp lệ. Gửi lại tiêu đề có t_ms, luc1_N và luc2_N.');
      if(this.fields){
        ensure(this.sep===sep,'Dấu phân cách không khớp với dòng tiêu đề.');
        return sample(this.fields,values);
      }
      const length=values.length;
      if(this.format==='d5')ensure(length===18,'Bản ghi D5 cần đúng 18 cột.');
      if(this.format==='csv3')ensure(length===3,'Bản ghi rút gọn cần đúng 3 cột.');
      ensure(length===3||length===18,'Dòng không có tiêu đề cần 3 hoặc 18 cột, nhận được '+length+'.');
      return sample(length===3?fixed3:fixed18,values);
    }
    static toCSV(rows){
      ensure(Array.isArray(rows),'Cần một danh sách bản ghi M1.');
      const keep=new Set(required),extras=new Set();
      for(const row of rows){
        ensure(required.every(k=>Number.isFinite(row[k])),'Bản ghi thiếu thời gian hoặc lực hai kênh.');
        for(const name of Object.keys(row))keep.add(name);
        if(row.extra)for(const name of Object.keys(row.extra))extras.add(name);
      }
      const used=keys.filter(k=>keep.has(k));
      const head=columns.filter((_,i)=>keep.has(keys[i])).concat([...extras]);
      const result=[head.map(cell).join(',')];
      for(const row of rows){
        const values=used.map(k=>row[k]);
        for(const name of extras)values.push(row.extra?.[name]);
        result.push(values.map(cell).join(','));
      }
      return result.join('\r\n')+'\r\n';
    }
    toCSV(rows){return M1Parser.toCSV(rows)}
  };
})();
