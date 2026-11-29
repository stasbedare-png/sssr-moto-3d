(function () {
  window.SovietMoto = window.SovietMoto || {};

  class MotoAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.started = false;
      this.master = null;
      this.oscPrimary = null;
      this.oscSub = null;
      this.oscExhaust = null;
      this.engineFilter = null;
      this.engineGain = null;
      this.windGain = null;
      this.windFilter = null;
      this.gravelGain = null;
      this.gravelFilter = null;
      this.remoteVoices = [];
      this.bikeProfile = { baseHz: 26, maxHz: 118, twoStroke: true };
    }

    init() {
      if (this.started) {
        if (this.ctx && this.ctx.state === 'suspended' && this.enabled) {
          this.ctx.resume();
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = this.enabled ? 0.32 : 0;
      master.connect(ctx.destination);
      this.master = master;

      // Двигатель (2 осциллятора + фильтр)
      const engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 320;
      engineFilter.Q.value = 2.8;

      const engineGain = ctx.createGain();
      engineGain.gain.value = 0.0;

      const oscPrimary = ctx.createOscillator();
      oscPrimary.type = 'sawtooth';
      oscPrimary.frequency.value = 28;

      const oscSub = ctx.createOscillator();
      oscSub.type = 'triangle';
      oscSub.frequency.value = 14;

      const oscExhaust = ctx.createOscillator();
      oscExhaust.type = 'square';
      oscExhaust.frequency.value = 56;

      const subGain = ctx.createGain();
      subGain.gain.value = 0.6;
      const exGain = ctx.createGain();
      exGain.gain.value = 0.22;

      oscPrimary.connect(engineFilter);
      oscSub.connect(subGain);
      subGain.connect(engineFilter);
      oscExhaust.connect(exGain);
      exGain.connect(engineFilter);

      engineFilter.connect(engineGain);
      engineGain.connect(master);

      oscPrimary.start();
      oscSub.start();
      oscExhaust.start();

      // Буфер белого шума для ветра и гравия
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const windSrc = ctx.createBufferSource();
      windSrc.buffer = noiseBuffer;
      windSrc.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 420;
      windFilter.Q.value = 0.8;
      const windGain = ctx.createGain();
      windGain.gain.value = 0;
      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);
      windSrc.start();

      const gravelSrc = ctx.createBufferSource();
      gravelSrc.buffer = noiseBuffer;
      gravelSrc.loop = true;
      const gravelFilter = ctx.createBiquadFilter();
      gravelFilter.type = 'lowpass';
      gravelFilter.frequency.value = 650;
      const gravelGain = ctx.createGain();
      gravelGain.gain.value = 0;
      gravelSrc.connect(gravelFilter);
      gravelFilter.connect(gravelGain);
      gravelGain.connect(master);
      gravelSrc.start();

      this.oscPrimary = oscPrimary;
      this.oscSub = oscSub;
      this.oscExhaust = oscExhaust;
      this.engineFilter = engineFilter;
      this.engineGain = engineGain;
      this.windGain = windGain;
      this.windFilter = windFilter;
      this.gravelGain = gravelGain;
      this.gravelFilter = gravelFilter;

      // Пул до 4 голосов для звуков двигателей соседних игроков по сети
      this.remoteVoices = [];
      for (let v = 0; v < 4; v++) {
        const rFilter = ctx.createBiquadFilter();
        rFilter.type = 'lowpass';
        rFilter.frequency.value = 300;
        rFilter.Q.value = 2.2;

        const rGain = ctx.createGain();
        rGain.gain.value = 0;

        const rPrim = ctx.createOscillator();
        rPrim.type = 'sawtooth';
        rPrim.frequency.value = 26;

        const rSub = ctx.createOscillator();
        rSub.type = 'triangle';
        rSub.frequency.value = 13;

        const rSubGain = ctx.createGain();
        rSubGain.gain.value = 0.55;

        rPrim.connect(rFilter);
        rSub.connect(rSubGain);
        rSubGain.connect(rFilter);
        rFilter.connect(rGain);
        rGain.connect(master);

        rPrim.start();
        rSub.start();

        this.remoteVoices.push({
          oscPrimary: rPrim,
          oscSub: rSub,
          filter: rFilter,
          gain: rGain
        });
      }

      this.started = true;
    }

    setProfile(profile) {
      this.bikeProfile = profile || this.bikeProfile;
      if (!this.started) return;
      this.oscPrimary.type = this.bikeProfile.twoStroke ? 'sawtooth' : 'triangle';
    }

    setEnabled(val) {
      this.enabled = !!val;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.enabled ? 0.32 : 0, this.ctx.currentTime, 0.05);
      }
      if (this.enabled && this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    updateRemotePeers(peerAudioList) {
      if (!this.started || !this.ctx || !this.remoteVoices || this.remoteVoices.length === 0) return;
      const now = this.ctx.currentTime;
      const active = (!this.enabled || !peerAudioList) ? [] : peerAudioList
        .filter((p) => p && p.engineRunning && p.dist < 65)
        .sort((a, b) => a.dist - b.dist);

      for (let i = 0; i < this.remoteVoices.length; i++) {
        const v = this.remoteVoices[i];
        const p = active[i];
        if (!p) {
          v.gain.gain.setTargetAtTime(0, now, 0.06);
          continue;
        }
        const prof = p.profile || { baseHz: 26, maxHz: 118, twoStroke: true };
        const att = Math.max(0, 1 - p.dist / 65);
        const attSq = att * att;
        const nextType = prof.twoStroke ? 'sawtooth' : 'triangle';
        if (v.oscPrimary.type !== nextType) v.oscPrimary.type = nextType;

        const rpm = Math.max(0, Math.min(1, p.rpmNorm || 0));
        const thr = Math.max(0, Math.min(1, p.throttle || 0));
        let jitter = Math.sin(now * 26 + i * 1.9) * 0.8 + Math.sin(now * 41 + i) * 0.5;
        if (prof.twoStroke && (p.oilMl || 33) > 62) {
          jitter += Math.sin(now * 16 + i) * 3.2;
        }
        const freq = prof.baseHz + rpm * (prof.maxHz - prof.baseHz) + jitter;
        v.oscPrimary.frequency.setTargetAtTime(freq, now, 0.04);
        v.oscSub.frequency.setTargetAtTime(freq * 0.5, now, 0.04);
        v.filter.frequency.setTargetAtTime(200 + rpm * 850 + thr * 480, now, 0.05);
        const vol = (0.16 + thr * 0.14 + rpm * 0.09) * attSq * 0.82;
        v.gain.gain.setTargetAtTime(vol, now, 0.05);
      }
    }

    playRemoteShift(dist) {
      if (!this.started || !this.ctx || !this.enabled || dist > 50) return;
      const att = Math.max(0, 1 - dist / 50);
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);
      gain.gain.setValueAtTime(0.14 * att * att, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.11);
    }

    playRemoteKickstart(success, dist, profile) {
      if (!this.started || !this.ctx || !this.enabled || dist > 55) return;
      const att = Math.max(0, 1 - dist / 55);
      const attSq = att * att;
      const now = this.ctx.currentTime;
      const prof = profile || { baseHz: 26, twoStroke: true };

      const crank = this.ctx.createOscillator();
      const cGain = this.ctx.createGain();
      crank.type = 'sawtooth';
      crank.frequency.setValueAtTime(125, now);
      crank.frequency.exponentialRampToValueAtTime(64, now + 0.12);
      cGain.gain.setValueAtTime(0.20 * attSq, now);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      crank.connect(cGain);
      cGain.connect(this.master);
      crank.start(now);
      crank.stop(now + 0.15);

      if (success) {
        const rev = this.ctx.createOscillator();
        const rGain = this.ctx.createGain();
        rev.type = prof.twoStroke ? 'sawtooth' : 'triangle';
        const f0 = (prof.baseHz || 25) * 1.4;
        rev.frequency.setValueAtTime(f0, now + 0.08);
        rev.frequency.exponentialRampToValueAtTime(f0 * 2.5, now + 0.22);
        rev.frequency.exponentialRampToValueAtTime(f0 * 1.05, now + 0.45);
        rGain.gain.setValueAtTime(0.001, now + 0.07);
        rGain.gain.linearRampToValueAtTime(0.24 * attSq, now + 0.16);
        rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        rev.connect(rGain);
        rGain.connect(this.master);
        rev.start(now + 0.07);
        rev.stop(now + 0.50);
      }
    }

    playRemoteHorn(dist) {
      if (!this.started || !this.ctx || !this.enabled || dist > 75) return;
      const att = Math.max(0, 1 - dist / 75);
      const vol = 0.18 * att * att;
      if (vol < 0.003) return;
      const now = this.ctx.currentTime;
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o1.type = 'sawtooth';
      o2.type = 'sawtooth';
      o1.frequency.setValueAtTime(395, now);
      o2.frequency.setValueAtTime(495, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.02);
      g.gain.setValueAtTime(vol, now + 0.22);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      o1.connect(g);
      o2.connect(g);
      g.connect(this.master);
      o1.start(now);
      o2.start(now);
      o1.stop(now + 0.32);
      o2.stop(now + 0.32);
    }

    update(rpmNorm, throttle, speedKmh, surface, isBrakingOrDrifting, airborne, engineCond) {
      if (!this.started || !this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;
      const cond = engineCond || { cpgHealth: 100, oilMl: 33, twoStroke: this.bikeProfile.twoStroke, stalled: false };

      if (cond.stalled) {
        this.engineGain.gain.setTargetAtTime(0, now, 0.04);
      } else {
        const p = this.bikeProfile;
        let idleJitter = Math.sin(now * 28) * 0.8 + Math.sin(now * 43) * 0.5;
        // Перебой при сильном переливе масла
        if (cond.twoStroke && cond.oilMl > 62) {
          idleJitter += Math.sin(now * 16) * 3.5;
        }
        // Металлический звон ЦПГ при сухом износе
        let knockBoost = 0;
        if (cond.twoStroke && cond.cpgHealth < 60 && throttle > 0) {
          knockBoost = (1 - cond.cpgHealth / 60) * 650 * Math.abs(Math.sin(now * 38));
        }

        const freq = p.baseHz + rpmNorm * (p.maxHz - p.baseHz) + idleJitter;
        this.oscPrimary.frequency.setTargetAtTime(freq, now, 0.03);
        this.oscSub.frequency.setTargetAtTime(freq * 0.5, now, 0.03);
        this.oscExhaust.frequency.setTargetAtTime(freq * (p.twoStroke ? 2.0 : 1.5), now, 0.03);

        const cutoff = 180 + rpmNorm * 950 + throttle * 550 + knockBoost;
        this.engineFilter.frequency.setTargetAtTime(cutoff, now, 0.04);
        const sputter = (cond.twoStroke && cond.oilMl > 68 && rpmNorm < 0.4) ? (0.7 + 0.3 * Math.sin(now * 19)) : 1.0;
        const engVol = (0.14 + throttle * 0.14 + rpmNorm * 0.08) * sputter;
        this.engineGain.gain.setTargetAtTime(engVol, now, 0.04);
      }

      const windNorm = Math.min(1, Math.max(0, (speedKmh - 25) / 100));
      this.windGain.gain.setTargetAtTime(windNorm * windNorm * 0.18, now, 0.08);
      this.windFilter.frequency.setTargetAtTime(300 + windNorm * 900, now, 0.08);

      let tireNoise = 0;
      if (!airborne && speedKmh > 6) {
        if (surface === 'dirt' || surface === 'grass' || surface === 'sand') {
          tireNoise = Math.min(0.24, (speedKmh / 90) * 0.18);
          this.gravelFilter.frequency.setTargetAtTime(500 + speedKmh * 6, now, 0.05);
        } else if (surface === 'water') {
          tireNoise = Math.min(0.3, (speedKmh / 60) * 0.25);
          this.gravelFilter.frequency.setTargetAtTime(1100, now, 0.05);
        } else if (isBrakingOrDrifting && speedKmh > 20) {
          tireNoise = 0.16;
          this.gravelFilter.frequency.setTargetAtTime(1600, now, 0.04);
        }
      }
      this.gravelGain.gain.setTargetAtTime(tireNoise, now, 0.05);
    }

    playSeize() {
      if (!this.started || !this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.45);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.5);
    }

    playRefuel() {
      if (!this.started) this.init();
      if (!this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.16);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.2);
    }

    playShift() {
      if (!this.started || !this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.11);
    }

    playKickstart(success) {
      if (!this.started) this.init();
      if (!this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;

      // Механический храповик + компрессионный удар кикстартера
      const crank = this.ctx.createOscillator();
      const cGain = this.ctx.createGain();
      crank.type = 'sawtooth';
      crank.frequency.setValueAtTime(125, now);
      crank.frequency.exponentialRampToValueAtTime(64, now + 0.12);
      cGain.gain.setValueAtTime(0.22, now);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      crank.connect(cGain);
      cGain.connect(this.master);
      crank.start(now);
      crank.stop(now + 0.15);

      if (success) {
        // Короткая вспышка «подхвата» двигателя
        const rev = this.ctx.createOscillator();
        const rGain = this.ctx.createGain();
        rev.type = this.bikeProfile.twoStroke ? 'sawtooth' : 'triangle';
        const f0 = (this.bikeProfile.baseHz || 25) * 1.4;
        rev.frequency.setValueAtTime(f0, now + 0.08);
        rev.frequency.exponentialRampToValueAtTime(f0 * 2.5, now + 0.22);
        rev.frequency.exponentialRampToValueAtTime(f0 * 1.05, now + 0.45);
        rGain.gain.setValueAtTime(0.001, now + 0.07);
        rGain.gain.linearRampToValueAtTime(0.26, now + 0.16);
        rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        rev.connect(rGain);
        rGain.connect(this.master);
        rev.start(now + 0.07);
        rev.stop(now + 0.50);
      }
    }

    playHorn() {
      if (!this.started) this.init();
      if (!this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o1.type = 'sawtooth';
      o2.type = 'sawtooth';
      o1.frequency.setValueAtTime(395, now);
      o2.frequency.setValueAtTime(495, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.02);
      g.gain.setValueAtTime(0.18, now + 0.22);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      o1.connect(g);
      o2.connect(g);
      g.connect(this.master);
      o1.start(now);
      o2.start(now);
      o1.stop(now + 0.32);
      o2.stop(now + 0.32);
    }

    playCheckpoint() {
      if (!this.started || !this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.3, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.34);
    }

    playBump(strength) {
      if (!this.started || !this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.14);
      g.gain.setValueAtTime(Math.min(0.32, 0.08 + strength * 0.22), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.17);
    }
  }

  window.SovietMoto.MotoAudio = MotoAudio;
})();
