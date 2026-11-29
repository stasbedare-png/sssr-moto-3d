(function () {
  window.SovietMoto = window.SovietMoto || {};

  function buildCombustionWave(ctx, twoStroke) {
    const N = 16;
    const real = new Float32Array(N);
    const imag = new Float32Array(N);
    for (let k = 1; k < N; k++) {
      if (twoStroke) {
        // Острый, но мягко затухающий импульс выпускного окна 2Т + резонанс камеры
        const amp = Math.exp(-k * 0.21) / Math.pow(k, 0.72);
        imag[k] = amp * (k % 2 === 0 ? 0.85 : 1.0);
        real[k] = amp * 0.24;
      } else {
        // Глубокий мягкий выхлоп оппозитного 4Т ("бух-бух-бух") без резкого писка
        const amp = Math.exp(-k * 0.36) / Math.pow(k, 0.85);
        imag[k] = amp;
        real[k] = amp * 0.16;
      }
    }
    return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
  }

  function makeSaturationCurve(drive) {
    const len = 512;
    const curve = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const x = (i * 2) / len - 1;
      curve[i] = Math.tanh(x * drive);
    }
    return curve;
  }

  class MotoAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.started = false;
      this.master = null;
      this.compressor = null;
      this.wave2T = null;
      this.wave4T = null;
      this.satCurve = null;
      this.noiseBuffer = null;
      this.brownBuffer = null;

      this.oscPrimary = null;
      this.oscSub = null;
      this.oscPulse = null;
      this.puffGain = null;
      this.puffFilter = null;
      this.engineBodyFilter = null;
      this.enginePeak = null;
      this.engineFilter = null;
      this.engineGain = null;
      this.cpgRingGain = null;

      this.windGain = null;
      this.windFilter = null;
      this.gravelGain = null;
      this.gravelFilter = null;
      this.remoteVoices = [];
      this.bikeProfile = { baseHz: 25, maxHz: 112, twoStroke: true };
      this._prevThrottle = 0;
      this._decelPopCooldown = 0;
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

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.14;
      compressor.connect(ctx.destination);
      this.compressor = compressor;

      const master = ctx.createGain();
      master.gain.value = this.enabled ? 0.36 : 0;
      master.connect(compressor);
      this.master = master;

      this.wave2T = buildCombustionWave(ctx, true);
      this.wave4T = buildCombustionWave(ctx, false);
      this.satCurve = makeSaturationCurve(2.2);

      // Буферы белого и тёплого коричневого (глубокого) шума
      const bufferSize = ctx.sampleRate * 2;
      const whiteBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const brownBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const wOut = whiteBuf.getChannelData(0);
      const bOut = brownBuf.getChannelData(0);
      let lastB = 0;
      for (let i = 0; i < bufferSize; i++) {
        const w = Math.random() * 2 - 1;
        wOut[i] = w;
        lastB = (lastB + 0.045 * w) / 1.045;
        bOut[i] = Math.max(-1, Math.min(1, lastB * 3.2));
      }
      this.noiseBuffer = whiteBuf;
      this.brownBuffer = brownBuf;

      // Канал двигателя: импульс цилиндра + саб-картер + пульсирующий воздушный выхлоп + мягкая сатурация + резонатор глушителя
      const engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 280;
      engineFilter.Q.value = 1.4;

      const enginePeak = ctx.createBiquadFilter();
      enginePeak.type = 'peaking';
      enginePeak.frequency.value = 155;
      enginePeak.Q.value = 2.0;
      enginePeak.gain.value = 4.5;

      const shaper = ctx.createWaveShaper();
      shaper.curve = this.satCurve;
      shaper.oversample = '2x';

      const engineGain = ctx.createGain();
      engineGain.gain.value = 0;

      const oscPrimary = ctx.createOscillator();
      oscPrimary.setPeriodicWave(this.bikeProfile.twoStroke ? this.wave2T : this.wave4T);
      oscPrimary.frequency.value = 25;

      const oscSub = ctx.createOscillator();
      oscSub.type = 'sine';
      oscSub.frequency.value = 12.5;
      const subGain = ctx.createGain();
      subGain.gain.value = 0.72;

      // Пульсация воздушных хлопков выхлопа синхронно с частотой сгорания
      const puffSrc = ctx.createBufferSource();
      puffSrc.buffer = brownBuf;
      puffSrc.loop = true;

      const puffFilter = ctx.createBiquadFilter();
      puffFilter.type = 'bandpass';
      puffFilter.frequency.value = 220;
      puffFilter.Q.value = 1.2;

      const puffModGain = ctx.createGain();
      puffModGain.gain.value = 0.55;

      const oscPulse = ctx.createOscillator();
      oscPulse.type = 'sine';
      oscPulse.frequency.value = 25;
      const pulseAmp = ctx.createGain();
      pulseAmp.gain.value = 0.45;
      oscPulse.connect(pulseAmp);
      pulseAmp.connect(puffModGain.gain);

      const puffLevel = ctx.createGain();
      puffLevel.gain.value = 0.65;

      // Лёгкий высокочастотный звон колец при изношенной ЦПГ (< 60%)
      const cpgRingSrc = ctx.createBufferSource();
      cpgRingSrc.buffer = whiteBuf;
      cpgRingSrc.loop = true;
      const cpgBand = ctx.createBiquadFilter();
      cpgBand.type = 'bandpass';
      cpgBand.frequency.value = 1850;
      cpgBand.Q.value = 6.0;
      const cpgRingGain = ctx.createGain();
      cpgRingGain.gain.value = 0;
      cpgRingSrc.connect(cpgBand);
      cpgBand.connect(cpgRingGain);
      cpgRingGain.connect(enginePeak);

      oscPrimary.connect(shaper);
      oscSub.connect(subGain);
      subGain.connect(shaper);

      puffSrc.connect(puffFilter);
      puffFilter.connect(puffModGain);
      puffModGain.connect(puffLevel);
      puffLevel.connect(shaper);

      shaper.connect(enginePeak);
      enginePeak.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(master);

      oscPrimary.start();
      oscSub.start();
      oscPulse.start();
      puffSrc.start();
      cpgRingSrc.start();

      // Шум встречного ветра и шуршания шин/гравия/воды
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = brownBuf;
      windSrc.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 340;
      windFilter.Q.value = 0.7;
      const windGain = ctx.createGain();
      windGain.gain.value = 0;
      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);
      windSrc.start();

      const gravelSrc = ctx.createBufferSource();
      gravelSrc.buffer = whiteBuf;
      gravelSrc.loop = true;
      const gravelFilter = ctx.createBiquadFilter();
      gravelFilter.type = 'bandpass';
      gravelFilter.frequency.value = 700;
      gravelFilter.Q.value = 0.9;
      const gravelGain = ctx.createGain();
      gravelGain.gain.value = 0;
      gravelSrc.connect(gravelFilter);
      gravelFilter.connect(gravelGain);
      gravelGain.connect(master);
      gravelSrc.start();

      this.oscPrimary = oscPrimary;
      this.oscSub = oscSub;
      this.oscPulse = oscPulse;
      this.puffFilter = puffFilter;
      this.enginePeak = enginePeak;
      this.engineFilter = engineFilter;
      this.engineGain = engineGain;
      this.cpgRingGain = cpgRingGain;
      this.windGain = windGain;
      this.windFilter = windFilter;
      this.gravelGain = gravelGain;
      this.gravelFilter = gravelFilter;

      // Пул до 4 голосов для звуков двигателей соседних игроков (на тех же аналоговых гармониках!)
      this.remoteVoices = [];
      for (let v = 0; v < 4; v++) {
        const rShaper = ctx.createWaveShaper();
        rShaper.curve = this.satCurve;
        const rFilter = ctx.createBiquadFilter();
        rFilter.type = 'lowpass';
        rFilter.frequency.value = 300;
        rFilter.Q.value = 1.3;

        const rGain = ctx.createGain();
        rGain.gain.value = 0;

        const rPrim = ctx.createOscillator();
        rPrim.setPeriodicWave(this.wave2T);
        rPrim.frequency.value = 26;

        const rSub = ctx.createOscillator();
        rSub.type = 'sine';
        rSub.frequency.value = 13;

        const rSubGain = ctx.createGain();
        rSubGain.gain.value = 0.65;

        rPrim.connect(rShaper);
        rSub.connect(rSubGain);
        rSubGain.connect(rShaper);
        rShaper.connect(rFilter);
        rFilter.connect(rGain);
        rGain.connect(master);

        rPrim.start();
        rSub.start();

        this.remoteVoices.push({
          oscPrimary: rPrim,
          oscSub: rSub,
          filter: rFilter,
          gain: rGain,
          is2T: true
        });
      }

      this.started = true;
    }

    setProfile(profile) {
      this.bikeProfile = profile || this.bikeProfile;
      if (!this.started || !this.oscPrimary) return;
      this.oscPrimary.setPeriodicWave(this.bikeProfile.twoStroke ? this.wave2T : this.wave4T);
      if (this.enginePeak) {
        this.enginePeak.frequency.value = this.bikeProfile.twoStroke ? 165 : 98;
      }
    }

    setEnabled(val) {
      this.enabled = !!val;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.enabled ? 0.36 : 0, this.ctx.currentTime, 0.05);
      }
      if (this.enabled && this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    _triggerNoiseBurst(dur, filterType, freqStart, freqEnd, Q, vol, delay) {
      if (!this.ctx || !this.noiseBuffer || !this.master) return;
      const t0 = this.ctx.currentTime + (delay || 0);
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const flt = this.ctx.createBiquadFilter();
      flt.type = filterType;
      flt.frequency.setValueAtTime(freqStart, t0);
      if (freqEnd && freqEnd !== freqStart) {
        flt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + dur);
      }
      flt.Q.value = Q || 1.0;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.015, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(flt);
      flt.connect(g);
      g.connect(this.master);
      src.start(t0);
      src.stop(t0 + dur + 0.02);
    }

    _triggerDecelPop(vol) {
      if (!this.ctx || !this.brownBuffer || !this.master) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.brownBuffer;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(340, now);
      flt.frequency.exponentialRampToValueAtTime(85, now + 0.09);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol || 0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      src.connect(flt);
      flt.connect(g);
      g.connect(this.master);
      src.start(now);
      src.stop(now + 0.12);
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
        const prof = p.profile || { baseHz: 25, maxHz: 112, twoStroke: true };
        const att = Math.max(0, 1 - p.dist / 65);
        const attSq = att * att;
        const want2T = !!prof.twoStroke;
        if (v.is2T !== want2T) {
          v.is2T = want2T;
          v.oscPrimary.setPeriodicWave(want2T ? this.wave2T : this.wave4T);
        }

        const rpm = Math.max(0, Math.min(1, p.rpmNorm || 0));
        const thr = Math.max(0, Math.min(1, p.throttle || 0));
        let jitter = Math.sin(now * 21 + i * 1.9) * 0.7 + Math.sin(now * 37 + i) * 0.45;
        if (want2T && (p.oilMl || 33) > 62) {
          jitter += Math.sin(now * 14 + i) * 2.8;
        }
        const freq = prof.baseHz + rpm * (prof.maxHz - prof.baseHz) + jitter;
        v.oscPrimary.frequency.setTargetAtTime(freq, now, 0.04);
        v.oscSub.frequency.setTargetAtTime(freq * 0.5, now, 0.04);
        const fCut = (want2T ? 220 : 155) + rpm * 680 + thr * 420;
        v.filter.frequency.setTargetAtTime(fCut, now, 0.05);
        const vol = (0.18 + thr * 0.14 + rpm * 0.08) * attSq * 0.85;
        v.gain.gain.setTargetAtTime(vol, now, 0.05);
      }
    }

    playRemoteShift(dist) {
      if (!this.started || !this.ctx || !this.enabled || dist > 50) return;
      const att = Math.max(0, 1 - dist / 50);
      this._triggerNoiseBurst(0.045, 'bandpass', 720, 320, 2.2, 0.14 * att * att, 0);
    }

    playRemoteKickstart(success, dist, profile) {
      if (!this.started || !this.ctx || !this.enabled || dist > 55) return;
      const att = Math.max(0, 1 - dist / 55);
      const attSq = att * att;
      this._triggerNoiseBurst(0.11, 'bandpass', 620, 240, 1.6, 0.16 * attSq, 0);
      if (success) {
        const now = this.ctx.currentTime;
        const prof = profile || { baseHz: 25, twoStroke: true };
        const rev = this.ctx.createOscillator();
        rev.setPeriodicWave(prof.twoStroke ? this.wave2T : this.wave4T);
        const flt = this.ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(480, now + 0.07);
        const rGain = this.ctx.createGain();
        const f0 = (prof.baseHz || 25) * 1.1;
        rev.frequency.setValueAtTime(f0, now + 0.08);
        rev.frequency.exponentialRampToValueAtTime(f0 * 2.1, now + 0.22);
        rev.frequency.exponentialRampToValueAtTime(f0, now + 0.44);
        rGain.gain.setValueAtTime(0.001, now + 0.07);
        rGain.gain.linearRampToValueAtTime(0.22 * attSq, now + 0.16);
        rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        rev.connect(flt);
        flt.connect(rGain);
        rGain.connect(this.master);
        rev.start(now + 0.07);
        rev.stop(now + 0.50);
      }
    }

    playRemoteHorn(dist) {
      if (!this.started || !this.ctx || !this.enabled || dist > 75) return;
      const att = Math.max(0, 1 - dist / 75);
      const vol = 0.16 * att * att;
      if (vol < 0.003) return;
      this._playHornTone(vol);
    }

    _playHornTone(vol) {
      const now = this.ctx.currentTime;
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      o1.setPeriodicWave(this.wave2T);
      o2.setPeriodicWave(this.wave2T);
      o1.frequency.setValueAtTime(340, now);
      o2.frequency.setValueAtTime(426, now);
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.value = 880;
      flt.Q.value = 1.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.02);
      g.gain.setValueAtTime(vol, now + 0.22);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
      o1.connect(flt);
      o2.connect(flt);
      flt.connect(g);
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

      if (this._decelPopCooldown > 0) this._decelPopCooldown -= 0.016;

      if (cond.stalled) {
        this.engineGain.gain.setTargetAtTime(0, now, 0.04);
        if (this.cpgRingGain) this.cpgRingGain.gain.setTargetAtTime(0, now, 0.04);
      } else {
        const p = this.bikeProfile;
        // Живой неровный холостой ход старого карбюратора ("дыр-дыр-дыр")
        let idleJitter = Math.sin(now * 17.3) * Math.cos(now * 11.1) * (1.2 - rpmNorm * 0.7);
        if (cond.twoStroke && cond.oilMl > 62) {
          idleJitter += Math.sin(now * 14.5) * 2.9;
        }

        const freq = p.baseHz + rpmNorm * (p.maxHz - p.baseHz) + idleJitter;
        this.oscPrimary.frequency.setTargetAtTime(freq, now, 0.028);
        this.oscSub.frequency.setTargetAtTime(freq * 0.5, now, 0.028);
        this.oscPulse.frequency.setTargetAtTime(freq, now, 0.028);
        this.puffFilter.frequency.setTargetAtTime(140 + rpmNorm * 380 + throttle * 210, now, 0.04);

        // Сброс газа на средних/высоких оборотах иногда даёт мягкий хлопок в глушитель
        if (this._prevThrottle > 0.25 && throttle < 0.05 && rpmNorm > 0.36 && this._decelPopCooldown <= 0) {
          this._triggerDecelPop(p.twoStroke ? 0.14 : 0.22);
          this._decelPopCooldown = 0.55;
        }
        this._prevThrottle = throttle;

        // Металлический звон поршневых колец при сильном износе ЦПГ (< 60%)
        const cpgNoise = (cond.twoStroke && cond.cpgHealth < 60 && throttle > 0)
          ? (1 - cond.cpgHealth / 60) * 0.10 * (0.5 + 0.5 * rpmNorm)
          : 0;
        if (this.cpgRingGain) {
          this.cpgRingGain.gain.setTargetAtTime(cpgNoise, now, 0.04);
        }

        const baseCut = p.twoStroke ? 210 : 145;
        const cutoff = baseCut + rpmNorm * (p.twoStroke ? 760 : 520) + throttle * (p.twoStroke ? 460 : 320);
        this.engineFilter.frequency.setTargetAtTime(cutoff, now, 0.04);
        this.enginePeak.frequency.setTargetAtTime((p.twoStroke ? 150 : 92) + rpmNorm * 95, now, 0.05);

        const sputter = (cond.twoStroke && cond.oilMl > 68 && rpmNorm < 0.42) ? (0.76 + 0.24 * Math.sin(now * 16)) : 1.0;
        const engVol = (0.20 + throttle * 0.16 + rpmNorm * 0.09) * sputter;
        this.engineGain.gain.setTargetAtTime(engVol, now, 0.04);
      }

      const windNorm = Math.min(1, Math.max(0, (speedKmh - 28) / 96));
      this.windGain.gain.setTargetAtTime(windNorm * windNorm * 0.22, now, 0.08);
      this.windFilter.frequency.setTargetAtTime(240 + windNorm * 680, now, 0.08);

      let tireNoise = 0;
      if (!airborne && speedKmh > 6) {
        if (surface === 'dirt' || surface === 'sand' || surface === 'grass') {
          tireNoise = Math.min(0.20, (speedKmh / 95) * 0.16);
          this.gravelFilter.frequency.setTargetAtTime(420 + speedKmh * 5, now, 0.05);
        } else if (surface === 'water') {
          tireNoise = Math.min(0.28, (speedKmh / 60) * 0.22);
          this.gravelFilter.frequency.setTargetAtTime(950, now, 0.05);
        } else if (isBrakingOrDrifting && speedKmh > 20) {
          tireNoise = 0.14;
          this.gravelFilter.frequency.setTargetAtTime(1450, now, 0.04);
        }
      }
      this.gravelGain.gain.setTargetAtTime(tireNoise, now, 0.05);
    }

    playSeize() {
      if (!this.started || !this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;
      this._triggerNoiseBurst(0.32, 'bandpass', 1400, 180, 2.2, 0.24, 0);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.42);
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.45);
    }

    playRefuel() {
      if (!this.started) this.init();
      if (!this.ctx || !this.enabled) return;
      this._triggerNoiseBurst(0.14, 'bandpass', 900, 1400, 1.8, 0.12, 0);
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.14);
      g.gain.setValueAtTime(0.10, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.17);
    }

    playShift() {
      if (!this.started || !this.ctx || !this.enabled) return;
      // Механический щелчок КПП
      this._triggerNoiseBurst(0.045, 'bandpass', 820, 290, 2.5, 0.15, 0);
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(44, now + 0.065);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    playKickstart(success) {
      if (!this.started) this.init();
      if (!this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;

      // Механический щелчок храповика + компрессионный удар поршня
      this._triggerNoiseBurst(0.11, 'bandpass', 640, 210, 1.6, 0.18, 0);
      const thump = this.ctx.createOscillator();
      const tGain = this.ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(92, now);
      thump.frequency.exponentialRampToValueAtTime(36, now + 0.11);
      tGain.gain.setValueAtTime(0.22, now);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      thump.connect(tGain);
      tGain.connect(this.master);
      thump.start(now);
      thump.stop(now + 0.13);

      if (success) {
        const rev = this.ctx.createOscillator();
        rev.setPeriodicWave(this.bikeProfile.twoStroke ? this.wave2T : this.wave4T);
        const flt = this.ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(520, now + 0.08);
        const rGain = this.ctx.createGain();
        const f0 = (this.bikeProfile.baseHz || 25) * 1.15;
        rev.frequency.setValueAtTime(f0, now + 0.08);
        rev.frequency.exponentialRampToValueAtTime(f0 * 2.1, now + 0.22);
        rev.frequency.exponentialRampToValueAtTime(f0, now + 0.46);
        rGain.gain.setValueAtTime(0.001, now + 0.07);
        rGain.gain.linearRampToValueAtTime(0.24, now + 0.16);
        rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        rev.connect(flt);
        flt.connect(rGain);
        rGain.connect(this.master);
        rev.start(now + 0.07);
        rev.stop(now + 0.50);
      }
    }

    playHorn() {
      if (!this.started) this.init();
      if (!this.ctx || !this.enabled) return;
      this._playHornTone(0.18);
    }

    playCheckpoint() {
      if (!this.started || !this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.3, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.32);
    }

    playBump(strength) {
      if (!this.started || !this.ctx || !this.enabled) return;
      const now = this.ctx.currentTime;
      const str = Math.min(1, Math.max(0.1, strength || 0.5));
      this._triggerNoiseBurst(0.13, 'lowpass', 380, 120, 1.0, 0.18 * str, 0);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(92, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.14);
      g.gain.setValueAtTime(0.08 + str * 0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.17);
    }
  }

  window.SovietMoto.MotoAudio = MotoAudio;
})();
