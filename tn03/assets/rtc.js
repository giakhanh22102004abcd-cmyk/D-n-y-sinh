/* TN03 M1. Signalling is exchanged by the two users. No STUN, TURN or signalling service. */
(() => {
  "use strict";
  const FIELDS = ["t","f1","f2","luc_N","co_mau_moi","fsr_trong","fsr_len","ax","ay","az","gx","gy","gz","goc","ap_suat","do_lun"];
  const LABEL = "tn03-m1-v1", MAX_CODE = 32768, MAX_BATCH = 24;
  const idle = "Chưa ghép nối";
  let opts = {}, session = null, dialog, status = idle, working = false;
  const $ = selector => dialog.querySelector(selector);
  const active = s => !!s && session === s;
  function notify(message) {
    status = message;
    const state = {role: session?.role || null, status, connected: !!session?.connected};
    if (dialog) {
      $("#m1rtc-status").textContent = message;
      dialog.dataset.connected = String(state.connected);
      $("#m1rtc-end").hidden = !session;
    }
    try { opts.onState?.(state); } catch { console.warn("M1Peer không cập nhật được trạng thái."); }
  }
  function allowed() {
    try { return !opts.canReceive || !!opts.canReceive(); } catch { return false; }
  }
  function sanitize(raw) {
    if (!raw || typeof raw !== "object" || !Number.isFinite(raw.t) ||
        !Number.isFinite(raw.f1) || !Number.isFinite(raw.f2)) return null;
    const clean = {};
    for (const k of FIELDS) if (Number.isFinite(raw[k])) clean[k] = raw[k];
    if (typeof raw.co_mau_moi === "boolean") clean.co_mau_moi = Number(raw.co_mau_moi);
    return clean;
  }
  function flush(s) {
    clearTimeout(s.timer);
    s.timer = null;
    const group = s.queue.splice(0);
    if (!group.length || !active(s) || !s.connected || s.channel?.readyState !== "open") return;
    // Keep the live view current if the other screen falls behind.
    if (s.channel.bufferedAmount > 65536) return;
    try { s.channel.send(JSON.stringify(group)); }
    catch { if (active(s)) finish("Gửi dữ liệu bị gián đoạn. Hãy ghép nối lại."); }
  }
  function send(frame) {
    const s = session;
    if (!s?.connected || s.role !== "host") return false;
    const record = sanitize(frame);
    if (!record) return false;
    s.queue.push(record);
    if (s.queue.length >= MAX_BATCH) flush(s);
    else if (s.timer == null) s.timer = setTimeout(() => flush(s), 40);
    return true;
  }
  function receive(s, data) {
    if (!active(s) || !s.connected || s.role !== "viewer" || typeof data !== "string" || data.length > 20000) return;
    if (!allowed()) { finish("Đã dừng nhận để tránh trộn dữ liệu từ nhiều nguồn."); return; }
    let group;
    try { group = JSON.parse(data); } catch { return; }
    if (!Array.isArray(group) || group.length > MAX_BATCH) return;
    for (const record of group) {
      if (!active(s)) return;
      const clean = sanitize(record);
      if (!clean) continue;
      try { opts.onFrame?.(clean); } catch { finish("Không thể hiển thị dữ liệu nhận được."); return; }
    }
  }

  // Accept only a single data transport and host ICE candidates. Strip public IPv4
  // candidates. Browser-generated .local names are resolved on the local network.
  function localAddress(a) {
    if (/^[a-z0-9-]{1,63}\.local\.?$/i.test(a)) return true;
    if (/^[\da-f:]+$/i.test(a) && a.includes(":")) return /^(?:f[cd]|fe[89ab]|::1$)/i.test(a);
    const ip = a.split(".");
    if (ip.length !== 4 || !ip.every(v => /^(?:0|[1-9]\d{0,2})$/.test(v) && +v <= 255)) return false;
    const [x,y] = ip.map(Number);
    return x === 10 || x === 127 || (x === 172 && y >= 16 && y <= 31) ||
      (x === 192 && y === 168) || (x === 169 && y === 254);
  }
  function lanSdp(sdp) {
    const lines = sdp.trim().split(/\r?\n/);
    const media = lines.filter(line => /^m=/i.test(line));
    if (media.length !== 1 || !/^m=application .*SCTP/i.test(media[0]) || !/^v=0$/.test(lines[0]))
      throw Error("Mã này không phải mã truyền số liệu của TN03.");
    let n = 0;
    const safe = lines.filter(line => {
      if (/^a=remote-candidates:/i.test(line)) return false;
      if (!/^a=candidate:/i.test(line)) return true;
      const p = line.trim().split(/\s+/);
      if (p[6] !== "typ" || p[7] !== "host" || !localAddress(p[4])) return false;
      n++;
      return true;
    });
    if (!n) throw Error("Không tìm thấy địa chỉ mạng nội bộ. Kiểm tra Wi-Fi và quyền truy cập mạng cục bộ.");
    return safe.join("\r\n") + "\r\n";
  }
  function encode(s) {
    const data = lanSdp(s.pc.localDescription.sdp);
    const bytes = new TextEncoder().encode(data);
    if (bytes.length > 24000) throw Error("Mã kết nối quá dài. Hãy thử lại với một kết nối Wi-Fi.");
    return (s.role === "host" ? "M1O." : "M1A.") + s.id + "." +
      btoa(String.fromCharCode(...bytes)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/, "");
  }
  function decode(raw, type, id) {
    const code = raw.replace(/\s+/g,"");
    const fail = type === "offer" ? "Dán trọn mã mời bắt đầu bằng M1O." : "Dán trọn mã trả lời bắt đầu bằng M1A.";
    const m = code.length < MAX_CODE && /^(M1O|M1A)\.([a-f0-9]{16})\.([A-Za-z0-9_-]+)$/.exec(code);
    if (!m || m[1] !== (type === "offer" ? "M1O" : "M1A")) throw Error(fail);
    if (id && m[2] !== id) throw Error("Mã trả lời thuộc phiên khác. Hãy dùng mã mời hiện tại.");
    let data;
    try {
      const bytes = atob(m[3].replace(/-/g,"+").replace(/_/g,"/"));
      data = new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(bytes, c => c.charCodeAt(0)));
    } catch { throw Error(fail); }
    return {id:m[2], description:{type, sdp:lanSdp(data)}};
  }
  function connected(s) {
    if (!active(s) || s.connected || s.channel?.readyState !== "open") return;
    clearTimeout(s.timeout);
    s.connected = true;
    s.code = "";
    notify(s.role === "host" ? "Đã kết nối với máy xem" : "Đã kết nối với máy gửi");
    render();
  }
  function attach(s, channel) {
    if (!active(s) || s.channel || channel.label !== LABEL) { channel.close(); return; }
    s.channel = channel;
    channel.onopen = () => connected(s);
    channel.onclose = () => { if (active(s)) finish("Phiên đã kết thúc."); };
    channel.onerror = () => { if (active(s)) finish("Kênh dữ liệu gặp lỗi. Hãy ghép nối lại."); };
    if (s.role === "viewer") channel.onmessage = e => receive(s,e.data);
    if (channel.readyState === "open") connected(s);
  }
  function timeLimit(s, ms) {
    clearTimeout(s.timeout);
    s.timeout = setTimeout(() => {
      if (active(s) && !s.connected) finish("Hết thời gian chờ. Kiểm tra mạng Wi-Fi và ghép nối lại.");
    }, ms);
  }
  function start(role, id) {
    const pc = new RTCPeerConnection({iceServers:[], iceCandidatePoolSize:0});
    const s = session = {pc,role,id,queue:[],connected:false,code:"",stage:"gather"};
    pc.ondatachannel = e => { if (s.role === "viewer") attach(s,e.channel); else e.channel.close(); };
    pc.onconnectionstatechange = () => {
      if (!active(s)) return;
      if (pc.connectionState === "failed" || pc.connectionState === "closed") {
        finish("Mất kết nối. Kiểm tra quyền mạng nội bộ và thử cùng một mạng Wi-Fi.");
      } else if (pc.connectionState === "disconnected") {
        s.connected = false;
        s.queue.length = 0;
        s.stage = "wait";
        timeLimit(s,12000);
        notify("Đang thử kết nối lại…");
        render();
      } else if (pc.connectionState === "connected") connected(s);
    };
    timeLimit(s, 300000);
    notify("Đang tạo mã ghép nối…");
    render();
    return s;
  }
  async function gather(s, desc) {
    if (!active(s)) return;
    await s.pc.setLocalDescription(desc);
    if (!active(s)) return;
    await new Promise(resolve => {
      let timer;
      const done = () => {
        clearTimeout(timer);
        s.pc.removeEventListener("icegatheringstatechange",change);
        s.cancelGather = null;
        resolve();
      };
      const change = () => { if (s.pc.iceGatheringState === "complete") done(); };
      s.cancelGather = done;
      s.pc.addEventListener("icegatheringstatechange",change);
      timer = setTimeout(done, 6000);
      change();
    });
    if (!active(s) || s.connected) return;
    s.code = encode(s);
    s.stage = "code";
    notify(s.role === "host" ? "Đang chờ mã trả lời" : "Gửi mã trả lời về máy gửi");
    render();
  }
  function finish(message) {
    const old = session;
    session = null;
    working = false;
    if (old) {
      clearTimeout(old.timer);
      clearTimeout(old.timeout);
      old.cancelGather?.();
      old.queue.length = 0;
      old.code = "";
      old.channel?.close();
      old.pc.close();
    }
    notify(message);
    if (dialog) render();
  }
  function stop() { finish("Đã kết thúc phiên chia sẻ."); }

  // All UI text is static. Exchanged codes are written only to form values.
  function createDialog() {
    dialog = document.createElement("dialog");
    dialog.id = "m1rtc";
    dialog.setAttribute("aria-labelledby","m1rtc-title");
    dialog.innerHTML = '<div class="m1rtc-box">' +
      '<div class="m1rtc-top"><h2 id="m1rtc-title">Xem trên thiết bị khác</h2><button type="button" data-do="hide" aria-label="Đóng cửa sổ">×</button></div>' +
      '<p id="m1rtc-status" role="status"></p><div id="m1rtc-body"></div>' +
      '<p id="m1rtc-error" role="alert"></p>' +
      '<details><summary>Nếu không kết nối được</summary><p>Hãy dùng cùng một mạng Wi-Fi có cho phép các máy liên lạc với nhau. Cho phép trình duyệt truy cập mạng cục bộ nếu được hỏi. Mạng khách, VPN hoặc một số trình duyệt có thể chặn kết nối trực tiếp. Thử lại bằng Chrome hoặc Edge mới.</p></details>' +
      '<div class="m1rtc-foot"><button type="button" id="m1rtc-end" data-do="stop" hidden>Kết thúc phiên</button><button type="button" id="m1rtc-hide" data-do="hide">Đóng</button></div></div>';
    document.body.append(dialog);
    dialog.addEventListener("click", e => {
      const button = e.target.closest("button[data-do]");
      if (button) act(button.dataset.do,button);
    });
    dialog.addEventListener("close", () => { if (!session) render(); });
    notify(status);
    render();
  }
  function render() {
    if (!dialog) return;
    const s = session;
    const host = s?.role === "host";
    const box = $("#m1rtc-body");
    $("#m1rtc-error").textContent = "";
    $("#m1rtc-hide").textContent = s ? "Ẩn cửa sổ" : "Đóng";
    if (!window.RTCPeerConnection || !window.isSecureContext) {
      box.innerHTML = "<p>Cần mở trang qua HTTPS hoặc localhost trong trình duyệt hỗ trợ WebRTC.</p>";
    } else if (!s) {
      box.innerHTML =
        '<p>Mở trang TN03 trên cả hai thiết bị, dùng chung Wi-Fi. Gửi hai mã qua tin nhắn riêng cho người tin cậy. Mã có thể chứa địa chỉ mạng nội bộ.</p>' +
        '<h3>Trên máy tính nối với M1</h3><p>Đọc thiết bị qua USB rồi tạo mã mời. Chỉ số đo trực tiếp được gửi sang máy xem.</p>' +
        '<button type="button" class="m1rtc-main" data-do="host">Tạo mã mời</button>' +
        '<h3>Trên điện thoại hoặc máy xem</h3><label for="m1rtc-in">Dán mã mời từ máy tính</label>' +
        '<textarea id="m1rtc-in" rows="2" maxlength="32768" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="M1O.…"></textarea>' +
        '<button type="button" class="m1rtc-main" data-do="viewer">Tạo mã trả lời</button>' +
        '<p class="m1rtc-small">Hai máy truyền số đo trực tiếp qua WebRTC. Trang không dùng máy chủ trung chuyển. Giữ hai thẻ mở và màn hình bật.</p>';
    } else if (s.connected) {
      box.innerHTML = '<h3>'+(host ? 'Máy tính đang chia sẻ' : 'Máy xem đã sẵn sàng')+'</h3><p>' +
        (host ? 'Chỉ số đo từ M1 được gửi trực tiếp đến một máy xem. Máy xem không điều khiển được thiết bị.' :
        'Ẩn cửa sổ để xem số đo từ máy tính. Hãy giữ trang này ở phía trước khi theo dõi.') +
        '</p><p class="m1rtc-small">Ẩn cửa sổ vẫn giữ kết nối. Chọn “Kết thúc phiên” để dừng chia sẻ trên cả hai máy.</p>';
    } else if (s.stage === "code") {
      box.innerHTML = '<h3>' + (host ? '1. Gửi mã mời sang máy xem' : 'Gửi mã trả lời về máy tính') + '</h3>' +
        '<p>' + (host ? 'Trên máy xem, mở cửa sổ này, dán mã mời và chọn “Tạo mã trả lời”.' :
        'Trên máy tính, dán trọn mã dưới đây rồi chọn “Kết nối”.') + '</p>' +
        '<label for="m1rtc-out">' + (host ? 'Mã mời' : 'Mã trả lời') + '</label>' +
        '<textarea id="m1rtc-out" rows="2" readonly spellcheck="false"></textarea>' +
        '<button type="button" data-do="copy">Sao chép mã</button>' +
        (host ? '<h3>2. Xác nhận máy xem</h3><label for="m1rtc-in">Dán mã trả lời từ máy xem</label><textarea id="m1rtc-in" rows="2" maxlength="32768" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="M1A.…"></textarea><button type="button" class="m1rtc-main" data-do="connect">Kết nối</button>' : '') +
        '<p class="m1rtc-small">Thời gian chờ ghép nối là 5 phút. Chỉ chia sẻ mã qua tin nhắn riêng.</p>';
      $("#m1rtc-out").value = s.code;
    } else {
      box.innerHTML = '<p>Giữ trang này mở trong lúc ghép nối.</p>';
    }
  }
  async function act(action, button) {
    $("#m1rtc-error").textContent = "";
    if (action === "hide") { dialog.close(); return; }
    if (action === "stop") { stop(); return; }
    if (action === "copy") {
      const field = $("#m1rtc-out");
      try { await navigator.clipboard.writeText(field.value); button.textContent="Đã sao chép"; }
      catch { if (field.isConnected) { field.focus(); field.select(); $("#m1rtc-error").textContent = "Đã chọn toàn bộ mã. Dùng lệnh Sao chép của máy."; } }
      return;
    }
    if (working) return;
    working = true;
    let s = session;
    try {
      if (action === "host" && !session) {
        const id = Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,"0")).join("");
        s = start("host",id);
        attach(s,s.pc.createDataChannel(LABEL,{ordered:true,maxRetransmits:1}));
        await gather(s,await s.pc.createOffer());
      } else if (action === "viewer" && !session) {
        if (!allowed()) throw Error("Hãy dừng nguồn dữ liệu hiện tại trước khi nhận từ máy gửi.");
        const offer = decode($("#m1rtc-in").value,"offer");
        s = start("viewer",offer.id);
        await s.pc.setRemoteDescription(offer.description);
        if (active(s)) await gather(s,await s.pc.createAnswer());
      } else if (action === "connect" && s?.role === "host" && s.stage === "code") {
        const answer = decode($("#m1rtc-in").value,"answer",s.id);
        await s.pc.setRemoteDescription(answer.description);
        if (active(s) && !s.connected) {
          s.code = ""; s.stage = "wait";
          timeLimit(s,30000);
          notify("Đang kết nối với máy xem…");
          render();
        }
      }
    } catch (error) {
      if (s && !active(s)) return;
      const msg = error?.constructor === Error ? error.message : "Không thể ghép nối. Kiểm tra mã, Wi-Fi và quyền mạng cục bộ.";
      if (s && s.stage !== "code") finish(msg);
      else $("#m1rtc-error").textContent = msg;
    } finally { if (s === session) working = false; }
  }
  function open() {
    if (!dialog) createDialog();
    if (!dialog.open) dialog.showModal();
  }
  function init(config = {}) {
    opts = config;
    notify(status);
  }
  window.addEventListener("pagehide", () => { if (session) stop(); });
  window.M1Peer = Object.freeze({init,open,send,stop,role:()=>session?.role || null});
})();
