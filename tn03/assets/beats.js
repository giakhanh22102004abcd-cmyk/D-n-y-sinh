// Stream segmentation for the M1 manikin. All times are device milliseconds and all
// forces are observed N. These gates suppress noise, not criteria for correct technique.
// The 17 archived peaks have no raw waveform, so they must never enter this detector.
window.M1Beats=(()=>{
  'use strict';
  const KEEP=100, STALE=2000, ARM_MS=150, LOAD_MS=30, OFF_MS=60, MAX_MS=10000;
  const ON=4, OFF=1.5, NEUTRAL=2, DIP=-.9;
  let state={source:'idle',session:0,active:false,mono:false,status:'idle',beats:[],count:0,
    dropped:0,rejected:0,invalid:0,gaps:0,duplicates:0,samples:0,baseline:null,note:''};
  let rest,stroke,last,seen,interval,lastWall,watchdog,pending;
  // Copy the list on read. Published peaks and warning arrays are immutable.
  const snapshot=()=>({...state,beats:state.beats.slice()});
  function publish(){
    clearTimeout(pending);pending=null;
    window.dispatchEvent(new CustomEvent('m1beats',{detail:snapshot()}));
  }
  // If an unstable idle input straddles the baseline tolerance, don't update the
  // DOM on every sample. State transitions and completed peaks are immediate.
  function changed(){if(!pending)pending=setTimeout(publish,150)}
  function status(value,note=''){
    if(state.status===value&&state.note===note)return;
    const same=state.status===value;
    state.status=value;state.note=note;
    if(same)changed();else publish();
  }
  function interrupt(){
    if(stroke)state.rejected++;
    rest=stroke=last=null;interval=0;state.baseline=null;
  }
  function begin(source,mono){
    clearTimeout(watchdog);watchdog=null;
    rest=stroke=last=seen=null;interval=0;lastWall=null;
    const usb=source==='usb';
    state={source,active:true,session:state.session+1,mono:!!mono,beats:[],count:0,
      dropped:0,rejected:0,invalid:0,gaps:0,duplicates:0,samples:0,baseline:null,
      status:usb?'waiting':'excluded',note:usb?'Chờ số đo mới từ USB.':'Chỉ tách nhịp từ USB trực tiếp trên máy này.'};
    publish();
  }
  function single(){
    if(!state.mono&&state.active&&state.source==='usb'&&!state.samples){state.mono=true;publish()}
  }
  function stop(){
    if(!state.active)return;
    clearTimeout(watchdog);watchdog=null;
    state.active=false;
    const partial=!!stroke;
    if(partial)state.rejected++;
    rest=stroke=last=null;
    status('stopped',partial?'Đã dừng. Bỏ qua lần ép chưa nhả hết.':'Đã dừng phiên.');
  }
  const listening=()=>state.active&&state.source==='usb';
  function invalid(){
    if(!listening())return;
    state.invalid++;interrupt();
    status('baseline','Bản tin không hợp lệ. Kiểm tra định dạng và để tấm ép không tải.');
  }
  function gap(stale){
    interrupt();state.gaps++;
    if(stale)status('stale','Quá 2 giây chưa có mẫu lực mới. Kiểm tra USB rồi nhấc tay khỏi tấm ép.');
    else status('baseline','Thời gian đo bị gián đoạn. Chờ xác định lại mức nền khi không tải.');
  }
  // One timer per stream. A repeated sample cannot keep an interrupted press alive.
  function check(){
    watchdog=null;
    if(!listening()||lastWall===null)return;
    const remaining=STALE-(performance.now()-lastWall);
    if(remaining>0)watchdog=setTimeout(check,remaining);
    else {lastWall=null;gap(true)}
  }
  function baseline(t,total,left,right){
    if(Math.abs(total)>NEUTRAL||(!state.mono&&Math.max(Math.abs(left),Math.abs(right))>NEUTRAL)){
      rest=null;status('baseline','Nhấc tay khỏi tấm ép và kiểm tra trừ bì trên máy.');return;
    }
    if(!rest)rest={t,n:0,mean:0,ss:0};
    const d=total-rest.mean;
    rest.mean+=d/++rest.n;rest.ss+=d*(total-rest.mean);
    if(t-rest.t<ARM_MS||rest.n<4){
      status('baseline','Giữ tấm ép không tải để xác định mức nền.');return;
    }
    if(rest.ss/rest.n>.8**2){
      rest=null;status('baseline','Mức nền còn dao động. Kiểm tra đai và trừ bì khi không tải.');return;
    }
    state.baseline=rest.mean;rest=null;status('ready','Đã có mức nền. Chờ ép rồi nhả trên nộm.');
  }
  function finish(){
    const s=stroke,p=s.top;
    stroke=null;
    const warnings=[];
    if(s.dip)warnings.push(state.mono?'Tổng lực sụt dưới −0,9 N.':'Có kênh lực sụt dưới −0,9 N.');
    if(s.disagreement)warnings.push('Có số đo tổng lệch quá 0,02 N so với phép cộng hai kênh.');
    if(s.sparse)warnings.push('Khoảng cách giữa các mẫu tăng. Có thể bỏ sót đỉnh.');
    let e=null;
    if(!state.mono){
      if(p.f1<0||p.f2<0)warnings.push('Có lực âm tại đỉnh. Không xác định độ lệch.');
      else if(!p.disagrees&&p.sum>=1)e=13*((p.f2-p.f1)/p.sum);
    }
    const beat=Object.freeze({id:++state.count,start:s.start,end:s.release,t:p.t,peak:p.total,
      f1:p.f1,f2:p.f2,e,warnings:Object.freeze(warnings),baseline:state.baseline});
    state.beats.push(beat);
    if(state.beats.length>KEEP){state.beats.shift();state.dropped++}
    status('ready','Đã ghi nhịp '+beat.id+'. Chờ nhịp tiếp theo.');
  }
  function frame(r){
    if(!listening())return;
    if(!r||!Number.isFinite(r.t)||r.t<0||r.t>Number.MAX_SAFE_INTEGER)return invalid();
    if(r.co_mau_moi===0){
      // If a stream starts with held readings only there is still no fresh force.
      if(watchdog===null&&lastWall===null&&state.status!=='stale'){
        lastWall=performance.now();watchdog=setTimeout(check,STALE);
      }
      state.duplicates++;return
    }
    if(r.co_mau_moi!==undefined&&r.co_mau_moi!==1)return invalid();
    const t=r.t,mono=state.mono,f1=mono?null:r.f1,f2=mono?null:r.f2;
    if(!mono&&(!Number.isFinite(f1)||!Number.isFinite(f2)))return invalid();
    const sum=mono?r.luc_N:f1+f2,total=r.luc_N??sum;
    if(!Number.isFinite(sum)||!Number.isFinite(total))return invalid();
    // Retain the last timestamp even after a timeout. A stalled clock must
    // not revive the signal or turn two different values into a timed pulse.
    if(seen&&t===seen.t){
      if(seen.f1===f1&&seen.f2===f2&&seen.total===total)state.duplicates++;
      else if(last)gap(false);
      return
    }
    const now=performance.now();
    if(lastWall!==null&&now-lastWall>=STALE)gap(true);
    let sparse=false;
    if(last){
      const dt=t-last.t;
      // Learn the spacing of fresh samples, not the serial line frequency.
      if(dt<=0||dt>Math.min(300,Math.max(120,interval*8)))gap(false);
      else{
        sparse=interval>0&&dt>Math.max(35,3*interval);
        if(!sparse)interval=interval?interval*.9+dt*.1:dt;
      }
    }
    lastWall=now;
    if(watchdog===null)watchdog=setTimeout(check,STALE);
    const disagrees=!mono&&Math.abs(total-sum)>.020000001;
    const point={t,total,f1,f2,sum,disagrees};
    last=seen=point;state.samples++;
    // A device-supplied total controls the observed peak, as in the live plot.
    // Require both representations to support an onset/release, even in D5.
    if(state.baseline===null){
      if(disagrees){
        rest=null;
        return status('baseline','Tổng lực lệch quá 0,02 N so với hai kênh. Kiểm tra đơn vị và định dạng trước khi đo nền.');
      }
      return baseline(t,total,f1,f2)
    }
    const load=total-state.baseline;
    if(!stroke){
      if(load<ON||sum-state.baseline<ON)return;
      stroke={start:t,top:point,n:0,release:null,dip:false,disagreement:false,sparse:false};
    }
    const s=stroke;
    if(t-s.start>MAX_MS){
      interrupt();status('baseline','Thời gian ép quá dài. Nhấc tay và kiểm tra lại mức nền.');return;
    }
    s.sparse ||= sparse;s.disagreement ||= disagrees;
    s.dip ||= mono?total<DIP:f1<DIP||f2<DIP;
    if(total>s.top.total)s.top=point;
    const quiet=Math.abs(load)<=OFF&&Math.abs(sum-state.baseline)<=OFF&&
      (mono||Math.max(Math.abs(f1),Math.abs(f2))<=NEUTRAL);
    if(quiet){
      if(state.status!=='pressing'){state.rejected++;stroke=null;changed();return}
      if(s.release===null)s.release=t;
      if(t-s.release>=OFF_MS)finish();
      return;
    }
    s.release=null;
    if(load>OFF&&sum-state.baseline>OFF){
      if(++s.n>=3&&t-s.start>=LOAD_MS)status('pressing','Đang ghi lực. Nhả tay để kết thúc nhịp.');
    }
  }
  // Live owns the single write side. Consumers can only read snapshots and events.
  let input={begin,single,frame,invalid,stop};
  return Object.freeze({snapshot,attach(){const port=input;input=null;return port}});
})();
