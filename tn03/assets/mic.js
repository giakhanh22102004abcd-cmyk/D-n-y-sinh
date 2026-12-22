// Local, user-initiated level check. Analyser only, no destination or recorder.
(() => {
  'use strict';
  let active = null;

  function ui(label, message = '') {
    const byId = id => document.getElementById(id);
    const button = byId('talkMic'), text = byId('micLabel');
    const level = byId('micLevel'), info = byId('micInfo');
    button?.setAttribute('aria-pressed', String(!!active));
    if (text) text.textContent = label;
    if (level) level.value = 0;
    if (info) {
      info.hidden = !message;
      info.textContent = message;
    }
  }

  function release(stream) {
    stream?.getTracks().forEach(track => track.stop());
  }

  function finish(message = '') {
    const s = active;
    active = null;
    if (s) {
      cancelAnimationFrame(s.frame);
      s.track?.removeEventListener('ended', s.ended);
      s.source?.disconnect();
      s.analyser?.disconnect();
      release(s.stream);
      if (s.ctx && s.ctx.state !== 'closed') s.ctx.close().catch(() => {});
    }
    ui('Thử mic', message);
  }

  const stop = () => finish();
  const errors = {
    NotAllowedError: 'Chưa có quyền dùng mic. Hãy cho phép trang này trong cài đặt trình duyệt rồi thử lại.',
    SecurityError: 'Trình duyệt đang chặn mic. Hãy mở trang trực tiếp qua HTTPS.',
    NotFoundError: 'Không tìm thấy mic. Hãy kiểm tra kết nối rồi thử lại.',
    NotReadableError: 'Không mở được mic. Hãy đóng ứng dụng khác đang dùng mic rồi thử lại.',
    AbortError: 'Thử mic bị gián đoạn. Hãy thử lại.'
  };

  async function toggle() {
    if (active) {
      const waiting = !active.stream;
      finish(waiting ? 'Đã hủy thử mic. Nếu còn hộp thoại xin quyền, bạn có thể đóng lại.' : '');
      return;
    }
    if (document.hidden) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || !navigator.mediaDevices?.getUserMedia || window.isSecureContext === false) {
      finish('Không thể thử mic ở đây. Hãy mở trang trực tiếp qua HTTPS trong trình duyệt hỗ trợ mic.');
      return;
    }
    const s = active = { frame: 0 };
    ui('Hủy', 'Hãy cho phép dùng mic để xem mức âm thanh trên thiết bị.');
    try {
      s.ctx = new Audio();
      if (s.ctx.state === 'suspended') s.ctx.resume().catch(() => {});
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      // Browsers can resolve the permission request after a cancellation or a new test.
      if (active !== s || document.hidden) {
        release(stream);
        if (active === s) stop();
        return;
      }
      s.stream = stream;
      s.track = stream.getAudioTracks()[0];
      s.ended = () => { if (active === s) finish('Mic đã ngắt. Hãy kiểm tra kết nối rồi thử lại.'); };
      if (!s.track || s.track.readyState === 'ended') return s.ended();
      s.track.addEventListener('ended', s.ended);
      s.source = s.ctx.createMediaStreamSource(stream);
      s.analyser = s.ctx.createAnalyser();
      s.analyser.fftSize = 1024;
      s.source.connect(s.analyser);
      const samples = new Uint8Array(s.analyser.fftSize);
      const meter = document.getElementById('micLevel');
      ui('Tắt mic', 'Hãy nói thử và xem thanh âm lượng. Âm thanh không được ghi hay gửi đi.');
      let value = 0;
      function poll() {
        if (active !== s) return;
        if (document.hidden) return stop();
        s.analyser.getByteTimeDomainData(samples);
        let sum = 0, squares = 0;
        for (const sample of samples) {
          const x = (sample - 128) / 128;
          sum += x;
          squares += x * x;
        }
        const power = Math.max(1e-6, squares / samples.length - (sum / samples.length) ** 2);
        const level = Math.min(100, Math.max(0, 2 * (10 * Math.log10(power) + 55)));
        value += (level - value) * (level > value ? .42 : .10);
        if (meter) meter.value = Math.round(value);
        s.frame = requestAnimationFrame(poll);
      }
      poll();
    } catch (error) {
      if (active === s) finish(errors[error?.name] || 'Không thể thử mic. Hãy kiểm tra thiết bị và quyền truy cập.');
    }
  }
  window.TalkMic = { toggle, stop };
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
})();
