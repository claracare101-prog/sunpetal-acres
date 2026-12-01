// Sunpetal Acres — WebAudio synth SFX. No audio files, everything synthesised.
// Safe to call before any user gesture: context is created lazily and guarded.
var AudioSys = {
  ctx: null, muted: false,
  ensure: function () {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        var AC = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    } catch (e) { return null; }
  },
  tone: function (freq, dur, type, vol, when, slideTo) {
    var ctx = this.ensure(); if (!ctx) return;
    try {
      var t0 = ctx.currentTime + (when || 0);
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(t0); o.stop(t0 + dur + 0.05);
    } catch (e) {}
  },
  noise: function (dur, vol, when) {
    var ctx = this.ensure(); if (!ctx) return;
    try {
      var t0 = ctx.currentTime + (when || 0);
      var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = ctx.createBufferSource(); src.buffer = buf;
      var g = ctx.createGain(); g.gain.value = vol || 0.08;
      var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400;
      src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(t0);
    } catch (e) {}
  },
  plant:   function () { this.tone(180, 0.12, 'triangle', 0.16, 0, 90); this.noise(0.08, 0.06); },
  water:   function () { this.noise(0.35, 0.10); this.tone(620, 0.3, 'sine', 0.05, 0, 320); },
  harvest: function () { this.tone(523, 0.12, 'sine', 0.14); this.tone(659, 0.12, 'sine', 0.14, 0.09); this.tone(784, 0.2, 'sine', 0.14, 0.18); },
  coin:    function () { this.tone(988, 0.09, 'square', 0.06); this.tone(1319, 0.16, 'square', 0.06, 0.07); },
  day:     function () { var n = [392, 494, 587, 784]; for (var i = 0; i < 4; i++) this.tone(n[i], 0.18, 'triangle', 0.1, i * 0.11); },
  fanfare: function () { var n = [523, 659, 784, 1047, 784, 1047]; for (var i = 0; i < n.length; i++) this.tone(n[i], 0.22, 'triangle', 0.12, i * 0.13); },
  weed:    function () { this.tone(300, 0.1, 'sawtooth', 0.06, 0, 140); },
  error:   function () { this.tone(160, 0.15, 'square', 0.07, 0, 110); },
};
