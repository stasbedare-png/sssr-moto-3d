(function () {
  window.SovietMoto = window.SovietMoto || {};

  class ParticleSystem {
    constructor(scene) {
      this.particles = [];
      this._initSkidPools(scene);
      const maxP = 520;
      const geo = new THREE.DodecahedronGeometry(0.22, 0);
      for (let i = 0; i < maxP; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: 0xc2b8a8,
          transparent: true,
          opacity: 0
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.visible = false;
        scene.add(mesh);
        this.particles.push({
          mesh,
          mat,
          active: false,
          life: 0,
          maxLife: 1,
          vx: 0,
          vy: 0,
          vz: 0,
          grow: 1.5,
          baseScale: 1,
          slowFade: false
        });
      }
      this.cursor = 0;
    }

    spawn(x, y, z, vx, vy, vz, colorHex, scale, maxLife, grow, opacity, slowFade) {
      const p = this.particles[this.cursor];
      this.cursor = (this.cursor + 1) % this.particles.length;
      p.active = true;
      p.life = 0;
      p.maxLife = maxLife;
      p.vx = vx;
      p.vy = vy;
      p.vz = vz;
      p.baseScale = scale;
      p.grow = grow || 1.8;
      p.baseOpacity = opacity !== undefined ? opacity : 0.34;
      p.slowFade = !!slowFade;
      p.mat.color.setHex(colorHex);
      p.mat.opacity = p.baseOpacity;
      p.mesh.position.set(x, y, z);
      p.mesh.scale.setScalar(scale);
      p.mesh.visible = true;
    }

    update(dt) {
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          p.mesh.visible = false;
          continue;
        }
        const t = p.life / p.maxLife;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        if (p.slowFade) {
          const drag = Math.max(0.4, 1 - dt * 1.45);
          p.vx *= drag;
          p.vz *= drag;
          p.vy = p.vy * (1 - dt * 0.9) + 0.12 * dt;
          p.mesh.scale.setScalar(p.baseScale * (1 + Math.pow(t, 0.7) * p.grow));
          const fade = t < 0.45 ? 1.0 : Math.pow(Math.max(0, 1 - (t - 0.45) / 0.55), 1.25);
          p.mat.opacity = p.baseOpacity * fade;
        } else {
          p.vy *= 0.96;
          p.mesh.scale.setScalar(p.baseScale * (1 + t * p.grow));
          p.mat.opacity = p.baseOpacity * (1 - t);
        }
      }
      this._updateSkids(dt);
    }

    _updateSkids(dt) {
      this.skidTime += dt;
      this._updateSkidPool(this.darkSkids);
      this._updateSkidPool(this.mudSkids);
    }

    _updateSkidPool(pool) {
      if (!pool) return;
      pool.uniforms.uTime.value = this.skidTime;
      if (pool.activeCount <= 0) {
        pool.mesh.visible = false;
        return;
      }
      while (pool.activeCount > 0) {
        const age = this.skidTime - pool.bornTimes[pool.tail];
        if (age < pool.maxLife) break;
        pool.tail = (pool.tail + 1) % this.maxSkidQuads;
        pool.activeCount--;
      }
      if (pool.activeCount <= 0) {
        pool.mesh.visible = false;
        pool.geo.setDrawRange(0, 0);
        return;
      }
      pool.mesh.visible = true;
      if (pool.cursor > pool.tail) {
        pool.geo.setDrawRange(pool.tail * 6, (pool.cursor - pool.tail) * 6);
      } else {
        pool.geo.setDrawRange(0, this.maxSkidQuads * 6);
      }
    }

    _initSkidPools(scene) {
      this.maxSkidQuads = 520;
      this.maxSkids = this.maxSkidQuads;
      this.darkSkidCursor = 0;
      this.mudSkidCursor = 0;
      this.skidTime = 0;

      const makeSkidRibbonTex = (rgb, grooveRgb) => {
        const c = document.createElement('canvas');
        c.width = 32;
        c.height = 4;
        const ctx = c.getContext('2d');
        const grad = ctx.createLinearGradient(0, 0, 32, 0);
        grad.addColorStop(0.0, `rgba(${rgb}, 0)`);
        grad.addColorStop(0.16, `rgba(${rgb}, 0.72)`);
        grad.addColorStop(0.32, `rgba(${rgb}, 0.94)`);
        grad.addColorStop(0.68, `rgba(${rgb}, 0.94)`);
        grad.addColorStop(0.84, `rgba(${rgb}, 0.72)`);
        grad.addColorStop(1.0, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 4);
        ctx.fillStyle = `rgba(${grooveRgb}, 0.42)`;
        ctx.fillRect(10, 0, 2, 4);
        ctx.fillRect(20, 0, 2, 4);
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.needsUpdate = true;
        return tex;
      };

      const skidVertShader = `
        attribute float aBornAt;
        uniform float uTime;
        varying vec2 vUv;
        varying float vAge;
        varying float vViewDist;
        void main() {
          vUv = uv;
          vAge = uTime - aBornAt;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewDist = -mvPos.z;
          gl_Position = projectionMatrix * mvPos;
        }
      `;

      const skidFragShader = `
        uniform sampler2D uMap;
        uniform float uOpacity;
        uniform float uMaxLife;
        varying vec2 vUv;
        varying float vAge;
        varying float vViewDist;
        void main() {
          if (vAge < 0.0 || vAge >= uMaxLife) discard;
          vec4 tex = texture2D(uMap, vUv);
          float lifeFrac = clamp((vAge - uMaxLife * 0.55) / (uMaxLife * 0.45), 0.0, 1.0);
          float timeFade = 1.0 - smoothstep(0.0, 1.0, lifeFrac);
          float distFade = 1.0 - smoothstep(105.0, 195.0, vViewDist);
          float a = tex.a * uOpacity * timeFade * distFade;
          if (a < 0.01) discard;
          gl_FragColor = vec4(tex.rgb, a);
        }
      `;

      const makeSkidRibbon = (rgb, grooveRgb, opacity, maxLife) => {
        const vCount = this.maxSkidQuads * 4;
        const posArr = new Float32Array(vCount * 3);
        const bornArr = new Float32Array(vCount);
        const uvArr = new Float32Array(vCount * 2);
        const idxArr = new Uint16Array(this.maxSkidQuads * 6);
        const bornTimes = new Float32Array(this.maxSkidQuads);

        for (let q = 0; q < this.maxSkidQuads; q++) {
          bornTimes[q] = -9999.0;
          const vb = q * 4;
          for (let k = 0; k < 4; k++) {
            posArr[(vb + k) * 3 + 1] = -999;
            bornArr[vb + k] = -9999.0;
          }
          uvArr[vb * 2 + 0] = 0; uvArr[vb * 2 + 1] = 0;
          uvArr[(vb + 1) * 2 + 0] = 1; uvArr[(vb + 1) * 2 + 1] = 0;
          uvArr[(vb + 2) * 2 + 0] = 0; uvArr[(vb + 2) * 2 + 1] = 1;
          uvArr[(vb + 3) * 2 + 0] = 1; uvArr[(vb + 3) * 2 + 1] = 1;

          const ib = q * 6;
          idxArr[ib + 0] = vb;
          idxArr[ib + 1] = vb + 1;
          idxArr[ib + 2] = vb + 2;
          idxArr[ib + 3] = vb + 1;
          idxArr[ib + 4] = vb + 3;
          idxArr[ib + 5] = vb + 2;
        }

        const geo = new THREE.BufferGeometry();
        const posAttr = new THREE.BufferAttribute(posArr, 3);
        const bornAttr = new THREE.BufferAttribute(bornArr, 1);
        posAttr.setUsage(THREE.DynamicDrawUsage);
        bornAttr.setUsage(THREE.DynamicDrawUsage);
        geo.setAttribute('position', posAttr);
        geo.setAttribute('aBornAt', bornAttr);
        geo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
        geo.setIndex(new THREE.BufferAttribute(idxArr, 1));
        geo.setDrawRange(0, 0);

        const uniforms = {
          uMap: { value: makeSkidRibbonTex(rgb, grooveRgb) },
          uTime: { value: 0 },
          uOpacity: { value: opacity },
          uMaxLife: { value: maxLife }
        };
        const mat = new THREE.ShaderMaterial({
          uniforms,
          vertexShader: skidVertShader,
          fragmentShader: skidFragShader,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.frustumCulled = false;
        mesh.visible = false;
        mesh.renderOrder = 1;
        scene.add(mesh);
        return {
          mesh,
          geo,
          uniforms,
          posArr,
          posAttr,
          bornArr,
          bornAttr,
          bornTimes,
          maxLife,
          cursor: 0,
          tail: 0,
          activeCount: 0
        };
      };

      this.darkSkids = makeSkidRibbon('14, 15, 18', '4, 5, 7', 0.72, 22.0);
      this.mudSkids = makeSkidRibbon('68, 45, 24', '36, 22, 10', 0.74, 16.0);
    }

    addSkidQuad(l0x, l0y, l0z, r0x, r0y, r0z, l1x, l1y, l1z, r1x, r1y, r1z, isDirt = false) {
      const pool = isDirt ? this.mudSkids : this.darkSkids;
      if (!pool) return;
      const q = pool.cursor;
      const b = q * 12;
      const arr = pool.posArr;
      arr[b + 0] = l0x; arr[b + 1] = l0y; arr[b + 2] = l0z;
      arr[b + 3] = r0x; arr[b + 4] = r0y; arr[b + 5] = r0z;
      arr[b + 6] = l1x; arr[b + 7] = l1y; arr[b + 8] = l1z;
      arr[b + 9] = r1x; arr[b + 10] = r1y; arr[b + 11] = r1z;

      const bb = q * 4;
      const now = this.skidTime;
      pool.bornArr[bb + 0] = now;
      pool.bornArr[bb + 1] = now;
      pool.bornArr[bb + 2] = now;
      pool.bornArr[bb + 3] = now;
      pool.bornTimes[q] = now;

      pool.posAttr.needsUpdate = true;
      pool.bornAttr.needsUpdate = true;

      if (pool.activeCount < this.maxSkidQuads) {
        pool.activeCount++;
      } else {
        pool.tail = (pool.tail + 1) % this.maxSkidQuads;
      }
      pool.cursor = (q + 1) % this.maxSkidQuads;
      pool.mesh.visible = true;
      if (pool.cursor > pool.tail) {
        pool.geo.setDrawRange(pool.tail * 6, (pool.cursor - pool.tail) * 6);
      } else {
        pool.geo.setDrawRange(0, this.maxSkidQuads * 6);
      }

      if (isDirt) {
        this.mudSkidCursor = pool.cursor;
      } else {
        this.darkSkidCursor = pool.cursor;
      }
    }

    addSkidMark(x, y, z, yaw, isDirt = false, length = 0.44) {
      const halfL = Math.max(0.15, length * 0.5);
      const halfW = isDirt ? 0.088 : 0.072;
      const fwdX = Math.sin(yaw);
      const fwdZ = Math.cos(yaw);
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);
      const sy = y + 0.018;
      this.addSkidQuad(
        x - fwdX * halfL + rightX * halfW, sy, z - fwdZ * halfL + rightZ * halfW,
        x - fwdX * halfL - rightX * halfW, sy, z - fwdZ * halfL - rightZ * halfW,
        x + fwdX * halfL + rightX * halfW, sy, z + fwdZ * halfL + rightZ * halfW,
        x + fwdX * halfL - rightX * halfW, sy, z + fwdZ * halfL - rightZ * halfW,
        isDirt
      );
    }
  }

  class MotoPhysics {
    constructor(world, audio, particles) {
      this.world = world;
      this.audio = audio;
      this.particles = particles;

      this.pos = new THREE.Vector3(0, 0.02, 12);
      this.velY = 0;
      this.yaw = 0;
      this.speed = 0;        // м/с
      this.prevSpeed = 0;
      this.steerAngle = 0;
      this.leanAngle = 0;
      this.standLean = 0;
      this.totalRoll = 0;
      this.pitchAngle = 0;
      this.pitchVel = 0;
      this.frontComp = 0;
      this.rearComp = 0;
      this.frontGrounded = true;
      this.rearGrounded = true;
      this.wheelieAngle = 0;
      this.wheelieDriveTimer = 0;
      this.wheelieCooldown = 0;
      this.wheelSpin = 0;
      this.rearWheelSpin = 0;
      this.wheelSpinNorm = 0;
      this.isBurnout = false;
      this.burnoutYawPhase = 0;
      this.spinSmokeTimer = 0;
      this.skidTimer = 0;
      this.skidChainActive = false;
      this.skidHasEdge = false;
      this.skidSpotDone = false;
      this.skidLastLoose = false;
      this.skidStillTime = 0;
      this.skidLastX = 0;
      this.skidLastY = 0;
      this.skidLastZ = 0;
      this.skidL0x = 0;
      this.skidL0y = 0;
      this.skidL0z = 0;
      this.skidR0x = 0;
      this.skidR0y = 0;
      this.skidR0z = 0;
      this.rpmNorm = 0.14;
      this.gear = 0;
      this.airborne = false;
      this.airTime = 0;
      this.odometerKm = 0;
      this.surface = 'test_grid';
      this.driftSlip = 0;
      this.exhaustTimer = 0;
      this.dustTimer = 0;
      this.lastClimbSlope = 0;
      this.prevGroundY = 0.02;
      this.prevFrontGroundY = 0.02;
      this.prevRearGroundY = 0.02;

      // Состояние анимаций ног (опора на землю при остановке, КПП, кикстартер)
      this.footDownBlend = 1.0;
      this.walkPhase = 0;
      this.shiftTimer = 0;
      this.shiftDuration = 0.38;
      this.shiftDir = 0;
      this.shiftCooldown = 0;
      this.engineStarted = false;
      this.engineRunning = false;
      this.ignitionOn = false;
      this.ignitionBlend = 0;
      this.kickTimer = 0;
      this.kickDuration = 0.88;
      this.kickFired = false;
      this.kickAttempts = 0;
      this.throttleTwist = 0;
      this.uralHasSidecar = true;
      this.sideComp = 0;
      this.sideRoll = 0;
      this.weatherMode = 'clear';

      this.pushMode = false;
      this.pushBlend = 0;
      this.pushHoldTimer = 0;
      this.pushNotified = false;

      this.fallen = false;
      this.fallBlend = 0;
      this.fallTimer = 0;
      this.fallDir = 1;
      this.fallRoll = 0;

      this.turnSignal = 0; // 0: выкл, 1: левый, 2: правый, 3: аварийка
      this.turnBlinkTimer = 0;
      this.turnFlashOn = false;

      // Пеший режим и откидная боковая подножка
      this.onFoot = false;
      this.kickstandBlend = 0;
      this.walkerPos = new THREE.Vector3(0, 0, 12);
      this.walkerVelX = 0;
      this.walkerVelZ = 0;
      this.walkerVelY = 0;
      this.walkerYaw = 0;
      this.walkerSpeed = 0;
      this.walkerWalkPhase = 0;
      this.walkerGrounded = true;
      this.walkerSurface = 'test_grid';
      this.walkerStepAccum = 0;
      this.walkerJumpHeld = false;

      this.bikeSpec = window.SovietMoto.BIKE_SPECS[0];
      this.bikeStates = {};
      this.heatSmokeTimer = 0;
      this.onStunt = null;
      this.onSeize = null;
      this.onEmptyFuel = null;
      this.onKickFail = null;
      this.onCrash = null;
      this.onRecover = null;
      this.onPushStart = null;
      this.onIgnitionOff = null;
      this.seizeNotified = false;
      this.emptyNotified = false;
    }

    setWeather(mode) {
      this.weatherMode = mode || 'clear';
    }

    toggleTurnSignal(mode) {
      if (!this.ignitionOn) {
        this.turnSignal = 0;
        this.turnFlashOn = false;
        this.turnBlinkTimer = 0;
        return 0;
      }
      const m = mode === 1 ? 1 : (mode === 2 ? 2 : (mode === 3 ? 3 : 0));
      this.turnSignal = (this.turnSignal === m) ? 0 : m;
      this.turnBlinkTimer = 0;
      this.turnFlashOn = this.turnSignal !== 0;
      if (this.audio && this.audio.playTurnTick) {
        this.audio.playTurnTick(this.turnSignal !== 0);
      }
      return this.turnSignal;
    }

    triggerFall(dir, severity, stallEngine) {
      if (this.fallen) return false;
      this.fallen = true;
      this.fallTimer = 2.45;
      this.fallDir = (dir === -1 || dir === 1) ? dir : (Math.random() < 0.5 ? -1 : 1);
      this.pushMode = false;
      this.pushHoldTimer = 0;
      if (stallEngine || Math.abs(this.speed) > 15.5) {
        this.engineStarted = false;
        this.engineRunning = false;
      }
      const sev = Math.max(0.35, Math.min(1, severity || 0.7));
      this.audio.playBump(sev);
      if (this.particles) {
        for (let i = 0; i < 10; i++) {
          this.particles.spawn(
            this.pos.x + (Math.random() - 0.5) * 0.8,
            this.pos.y + 0.35,
            this.pos.z + (Math.random() - 0.5) * 0.8,
            (Math.random() - 0.5) * 4.5,
            1.4 + Math.random() * 1.8,
            (Math.random() - 0.5) * 4.5,
            i % 3 === 0 ? 0xffb84d : 0xb5a68c,
            i % 3 === 0 ? 0.16 : 0.42,
            0.45 + Math.random() * 0.3,
            1.8,
            0.55
          );
        }
      }
      if (this.onCrash) this.onCrash(sev);
      return true;
    }

    recoverFromFall() {
      if (!this.fallen) return false;
      this.fallen = false;
      this.fallTimer = 0;
      this.speed *= 0.2;
      if (this.onRecover) this.onRecover();
      return true;
    }

    getBikeState(bikeId) {
      const id = bikeId || this.bikeSpec.id;
      if (!this.bikeStates[id]) {
        const spec = (window.SovietMoto.BIKE_SPECS || []).find((b) => b.id === id) || this.bikeSpec;
        this.bikeStates[id] = {
          fuel: 100,
          oilMl: 33,       // 33 мл масла на 1 л (~1:30 — советская норма для 2Т)
          cpgHealth: 100,
          dirt: 0,
          tuning: {
            engineStage: 0,
            carbStage: 0,
            exhaustType: 'stock',
            gearing: 'stock',
            suspensionStage: 0,
            tireType: 'road',
            windshield: 'none',
            headlightType: 'stock',
            topCase: false,
            auxLight: false,
            crashBars: !!(spec && spec.hasCrashBars)
          }
        };
      }
      if (this.bikeStates[id].dirt === undefined) {
        this.bikeStates[id].dirt = 0;
      }
      if (!this.bikeStates[id].tuning) {
        const spec = (window.SovietMoto.BIKE_SPECS || []).find((b) => b.id === id) || this.bikeSpec;
        this.bikeStates[id].tuning = {
          engineStage: 0,
          carbStage: 0,
          exhaustType: 'stock',
          gearing: 'stock',
          suspensionStage: 0,
          tireType: 'road',
          windshield: 'none',
          headlightType: 'stock',
          topCase: false,
          auxLight: false,
          crashBars: !!(spec && spec.hasCrashBars)
        };
      }
      return this.bikeStates[id];
    }

    setBikeTuning(patch, bikeId) {
      const st = this.getBikeState(bikeId);
      Object.assign(st.tuning, patch || {});
      return st.tuning;
    }

    setIgnition(on) {
      const next = !!on;
      if (this.ignitionOn === next) return this.ignitionOn;
      this.ignitionOn = next;
      if (!next) {
        this.engineStarted = false;
        this.engineRunning = false;
        this.kickAttempts = 0;
        this.turnSignal = 0;
        this.turnFlashOn = false;
        this.turnBlinkTimer = 0;
      }
      if (this.audio && this.audio.playIgnitionKey) {
        this.audio.playIgnitionKey(next);
      }
      return this.ignitionOn;
    }

    toggleIgnition() {
      return this.setIgnition(!this.ignitionOn);
    }

    isSidecarActive(spec) {
      const s = spec || this.bikeSpec;
      return !!(s && s.hasSidecar && this.uralHasSidecar);
    }

    setUralSidecar(enabled) {
      this.uralHasSidecar = !!enabled;
    }

    washCurrentBike() {
      const st = this.getBikeState();
      st.dirt = 0;
      this.audio.playRefuel();
    }

    setOilMixture(oilMl) {
      const st = this.getBikeState();
      st.oilMl = Math.max(5, Math.min(100, Number(oilMl) || 33));
    }

    refuelCurrentBike(oilMl) {
      const st = this.getBikeState();
      st.fuel = 100;
      if (oilMl !== undefined) {
        st.oilMl = Math.max(5, Math.min(100, Number(oilMl) || 33));
      }
      this.emptyNotified = false;
      this.pushNotified = false;
      this.pushMode = false;
      this.audio.playRefuel();
    }

    drainCurrentFuel() {
      const st = this.getBikeState();
      st.fuel = 0;
      this.engineStarted = false;
      this.engineRunning = false;
      this.emptyNotified = false;
      this.pushNotified = false;
    }

    repairCpg() {
      const st = this.getBikeState();
      st.cpgHealth = 100;
      this.kickAttempts = 0;
      this.seizeNotified = false;
      this.pushNotified = false;
      this.pushMode = false;
      this.audio.playRefuel();
    }

    setBikeSpec(spec) {
      this.bikeSpec = spec;
      this.getBikeState(spec.id);
      this.seizeNotified = false;
      this.emptyNotified = false;
      this.kickAttempts = 0;
      if (Math.abs(this.speed) < 1.5) {
        this.engineStarted = false;
        this.engineRunning = false;
        this.ignitionOn = false;
        this.kickTimer = 0;
      }
      this.audio.setProfile(spec.audioProfile);
    }

    triggerKickstart() {
      if (this.airborne || this.kickTimer > 0 || Math.abs(this.speed) > 2.2) return false;
      this.kickTimer = this.kickDuration;
      this.kickFired = false;
      if (this.onKickStart) {
        const st = this.getBikeState();
        const is2T = !!this.bikeSpec.twoStroke;
        const ok = st.fuel > 0.05 && (!is2T || st.cpgHealth > 0.5);
        this.onKickStart(ok);
      }
      return true;
    }

    toggleEngine() {
      if (this.engineStarted) {
        if (Math.abs(this.speed) < 2.2) {
          this.engineStarted = false;
          this.engineRunning = false;
          return false;
        }
        return true;
      }
      if (!this.ignitionOn && this.onIgnitionOff) {
        this.onIgnitionOff();
      }
      return this.triggerKickstart();
    }

    teleport(x, z, yaw) {
      const g = this.world.getGroundInfo(x, z);
      this.pos.set(x, g.y + 0.01, z);
      this.surface = g.surface;
      this.velY = 0;
      this.speed = 0;
      this.prevSpeed = 0;
      this.yaw = yaw || 0;
      this.leanAngle = 0;
      this.standLean = 0;
      this.totalRoll = 0;
      this.pitchAngle = 0;
      this.pitchVel = 0;
      this.frontComp = 0;
      this.rearComp = 0;
      this.frontGrounded = true;
      this.rearGrounded = true;
      this.wheelieAngle = 0;
      this.wheelieDriveTimer = 0;
      this.wheelieCooldown = 0;
      this.wheelSpin = 0;
      this.rearWheelSpin = 0;
      this.wheelSpinNorm = 0;
      this.isBurnout = false;
      this.skidChainActive = false;
      this.skidHasEdge = false;
      this.skidSpotDone = false;
      this.skidStillTime = 0;
      this.airborne = false;
      this.airTime = 0;
      this.lastClimbSlope = 0;
      this.prevGroundY = g.y + 0.01;
      this.prevFrontGroundY = g.y + 0.01;
      this.prevRearGroundY = g.y + 0.01;
      this.footDownBlend = 1.0;
      this.walkPhase = 0;
      this.shiftTimer = 0;
      this.shiftDir = 0;
      this.shiftCooldown = 0;
      this.gear = 0;
      this.kickTimer = 0;
      this.kickFired = false;
      this.kickAttempts = 0;
      this.throttleTwist = 0;
      this.sideComp = 0;
      this.sideRoll = 0;
      this.pushMode = false;
      this.pushBlend = 0;
      this.pushHoldTimer = 0;
      this.pushNotified = false;
      this.fallen = false;
      this.fallBlend = 0;
      this.fallTimer = 0;
      this.fallRoll = 0;

      this.onFoot = false;
      this.kickstandBlend = 0;
      this.walkerPos.set(x, g.y, z);
      this.walkerVelX = 0;
      this.walkerVelZ = 0;
      this.walkerVelY = 0;
      this.walkerYaw = yaw || 0;
      this.walkerSpeed = 0;
      this.walkerWalkPhase = 0;
      this.walkerGrounded = true;
      this.walkerSurface = g.surface;
      this.walkerStepAccum = 0;
      this.walkerJumpHeld = false;
    }

    /** Stops the motorcycle, deploys kickstand, and spawns the rider alongside on foot. */
    dismount() {
      if (this.onFoot) return { ok: true };
      if (this.airborne) return { ok: false, reason: 'airborne' };
      if (Math.abs(this.speed) > 4.2) return { ok: false, reason: 'fast' };

      if (this.fallen) {
        this.recoverFromFall();
      }
      this.speed = 0;
      this.pushMode = false;
      this.pushBlend = 0;
      this.kickTimer = 0;

      const rightX = Math.cos(this.yaw);
      const rightZ = -Math.sin(this.yaw);
      const fwdX = -Math.sin(this.yaw);
      const fwdZ = -Math.cos(this.yaw);
      const tryOffsets = [
        [-0.78, -0.05],
        [0.78, -0.05],
        [-0.55, 0.85],
        [0, 1.35]
      ];
      let bestX = this.pos.x - rightX * 0.78 - fwdX * 0.05;
      let bestZ = this.pos.z - rightZ * 0.78 - fwdZ * 0.05;
      for (let i = 0; i < tryOffsets.length; i++) {
        const candX = this.pos.x + rightX * tryOffsets[i][0] + fwdX * tryOffsets[i][1];
        const candZ = this.pos.z + rightZ * tryOffsets[i][0] + fwdZ * tryOffsets[i][1];
        if (!this._isPointBlocked(candX, candZ, 0.34)) {
          bestX = candX;
          bestZ = candZ;
          break;
        }
      }

      const wg = this.world.getGroundInfo(bestX, bestZ);
      this.onFoot = true;
      this.walkerPos.set(bestX, wg.y, bestZ);
      this.walkerYaw = this.yaw;
      this.walkerVelX = 0;
      this.walkerVelZ = 0;
      this.walkerVelY = 0;
      this.walkerSpeed = 0;
      this.walkerWalkPhase = 0;
      this.walkerGrounded = true;
      this.walkerSurface = wg.surface;
      this.walkerStepAccum = 0;
      this.walkerJumpHeld = false;
      this.audio.playShift();
      return { ok: true };
    }

    /** Returns the walking rider onto the parked motorcycle when close enough (or forced). */
    mountBike(force) {
      if (!this.onFoot) return { ok: true };
      const dist = Math.hypot(this.walkerPos.x - this.pos.x, this.walkerPos.z - this.pos.z);
      if (!force && dist > 3.8) {
        return { ok: false, reason: 'far', dist };
      }
      this.onFoot = false;
      this.walkerVelX = 0;
      this.walkerVelZ = 0;
      this.walkerVelY = 0;
      this.walkerSpeed = 0;
      this.footDownBlend = 1.0;
      this.audio.playShift();
      return { ok: true };
    }

    toggleOnFoot() {
      return this.onFoot ? this.mountBike(false) : this.dismount();
    }

    recoverToRoad() {
      if (this.world.getMapMode && this.world.getMapMode() === 'test') {
        this.teleport(0, 12, 0);
        return;
      }
      const road = this.world.ringRoad;
      let best = road[0];
      let bestD = Infinity;
      for (let i = 0; i < road.length; i++) {
        const d = Math.hypot(road[i].x - this.pos.x, road[i].z - this.pos.z);
        if (d < bestD) {
          bestD = d;
          best = road[i];
        }
      }
      const next = road[(road.indexOf(best) + 1) % road.length];
      const yaw = Math.atan2(-(next.x - best.x), -(next.z - best.z));
      this.teleport(best.x, best.z, yaw);
    }

    update(dt, input, bikeRig, trafficObstacles, remoteColliders, camViewYaw) {
      const spec = this.bikeSpec;
      const hasSidecar = this.isSidecarActive(spec);

      if (this.onFoot) {
        this._updateOnFoot(dt, input, bikeRig, spec, hasSidecar, trafficObstacles, remoteColliders, camViewYaw);
        return;
      }

      this.kickstandBlend += (0 - this.kickstandBlend) * Math.min(1, dt * 11);
      this.ignitionBlend += ((this.ignitionOn ? 1 : 0) - this.ignitionBlend) * Math.min(1, dt * 14);
      const st = this.getBikeState();
      const tune = st.tuning || {};
      const engSpeedMul = tune.engineStage === 2 ? 1.24 : (tune.engineStage === 1 ? 1.12 : 1.0);
      const engAccelMul = tune.engineStage === 2 ? 1.32 : (tune.engineStage === 1 ? 1.16 : 1.0);
      const carbSpeedMul = tune.carbStage === 1 ? 1.05 : 1.0;
      const carbAccelMul = tune.carbStage === 1 ? 1.14 : 1.0;
      const exhSpeedMul = tune.exhaustType === 'sport' ? 1.07 : 1.0;
      const exhAccelMul = tune.exhaustType === 'sport' ? 1.10 : 1.0;
      const gearSpeedMul = tune.gearing === 'speed' ? 1.14 : (tune.gearing === 'torque' ? 0.92 : 1.0);
      const gearAccelMul = tune.gearing === 'torque' ? 1.22 : (tune.gearing === 'speed' ? 0.92 : 1.0);

      const baseMaxSpeed = (spec.id === 'ural' && !hasSidecar) ? (spec.maxSpeed + 12) : spec.maxSpeed;
      const effectiveMaxSpeed = baseMaxSpeed * engSpeedMul * carbSpeedMul * exhSpeedMul * gearSpeedMul;
      const maxSpeedMs = effectiveMaxSpeed / 3.6;
      const effectiveTurnSpeed = (spec.id === 'ural' && !hasSidecar) ? 2.05 : spec.turnSpeed;
      const baseAccel = (spec.id === 'ural' && !hasSidecar) ? (spec.accel * 1.24) : spec.accel;
      const effectiveAccel = baseAccel * engAccelMul * carbAccelMul * exhAccelMul * gearAccelMul;
      const effectiveMaxLean = (spec.id === 'ural' && !hasSidecar) ? 0.52 : spec.maxLean;
      const effectiveOffroadGrip = tune.tireType === 'offroad'
        ? Math.min(1.0, spec.offroadGrip + 0.16)
        : (tune.tireType === 'slick' ? Math.max(0.55, spec.offroadGrip - 0.12) : spec.offroadGrip);
      const tireRoadGripMul = tune.tireType === 'slick' ? 1.08 : (tune.tireType === 'offroad' ? 0.96 : 1.0);

      // Определение покрытия под мотоциклом
      const groundNow = this.world.getGroundInfo(this.pos.x, this.pos.z);
      this.surface = groundNow.surface;

      // Сцепление и сопротивление поверхности
      let surfGrip = tireRoadGripMul;
      let surfDrag = 0.45;
      let speedCapMul = 1.0;
      if (this.surface === 'dirt') {
        surfGrip = 0.85 * (tune.tireType === 'offroad' ? 1.14 : 1.0);
        surfDrag = 0.72;
        speedCapMul = tune.tireType === 'offroad' ? 0.98 : 0.92;
      } else if (this.surface === 'grass') {
        surfGrip = effectiveOffroadGrip;
        surfDrag = 1.15 - effectiveOffroadGrip * 0.45;
        speedCapMul = 0.65 + effectiveOffroadGrip * 0.25;
      } else if (this.surface === 'sand') {
        surfGrip = 0.76 * effectiveOffroadGrip;
        surfDrag = 1.35;
        speedCapMul = tune.tireType === 'offroad' ? 0.78 : 0.68;
      } else if (this.surface === 'water') {
        surfGrip = 0.55;
        surfDrag = 3.8;
        speedCapMul = 0.24;
      }
      if (this.weatherMode === 'rain') {
        if (this.surface === 'asphalt' || this.surface === 'concrete' || this.surface === 'test_grid' || this.surface === 'wood') {
          surfGrip *= (tune.tireType === 'slick' ? 0.72 : 0.84);
          surfDrag += 0.08;
        } else if (this.surface === 'dirt' || this.surface === 'grass') {
          surfGrip *= (tune.tireType === 'slick' ? 0.68 : 0.82);
          surfDrag += 0.22;
        }
      }

      const isTwoStroke = !!spec.twoStroke;
      const hasFuel = st.fuel > 0.05;
      const cpgAlive = !isTwoStroke || st.cpgHealth > 0.5;
      if (!hasFuel || !cpgAlive) {
        this.engineStarted = false;
      } else {
        this.pushNotified = false;
      }

      const rawThrottle = this.fallen ? 0 : (input.up ? 1 : 0);
      const rawBrake = this.fallen ? 0 : (input.down ? 1 : 0);
      const steerInRaw = (input.left ? 1 : 0) - (input.right ? 1 : 0);

      // Падение и восстановление мотоциклиста
      if (this.fallen) {
        this.fallTimer -= dt;
        if (this.fallTimer <= 0 || (this.fallTimer <= 1.75 && (input.up || input.space))) {
          this.recoverFromFall();
        }
      }
      this.fallBlend += ((this.fallen ? 1 : 0) - this.fallBlend) * Math.min(1, dt * (this.fallen ? 9.5 : 6.0));
      const targetFallRoll = this.fallen ? (hasSidecar ? this.fallDir * 0.42 : this.fallDir * 1.24) : 0;
      this.fallRoll += (targetFallRoll - this.fallRoll) * Math.min(1, dt * (this.fallen ? 8.5 : 7.0));

      // Если мотор заглох (исправный), жмём W -> кикстартер; если кончился бензин/клин ЦПГ -> тащим мотоцикл «за рога»!
      const noDrive = (!hasFuel || !cpgAlive);
      if (!noDrive && rawThrottle > 0 && !this.engineStarted && this.kickTimer <= 0 && !this.airborne && Math.abs(this.speed) < 2.2) {
        this.triggerKickstart();
      }
      const wantsPush = !this.fallen && !this.airborne && noDrive && Math.abs(this.speed) < 3.4 && (rawThrottle > 0 || rawBrake > 0);
      if (wantsPush) {
        this.pushMode = true;
        this.pushHoldTimer = 0.75;
        if (!this.pushNotified) {
          this.pushNotified = true;
          if (this.onPushStart) this.onPushStart(!cpgAlive);
        }
      } else {
        if (this.pushHoldTimer > 0) this.pushHoldTimer = Math.max(0, this.pushHoldTimer - dt);
        if (!noDrive || this.fallen || this.airborne || Math.abs(this.speed) >= 3.6 || this.pushHoldTimer <= 0) {
          this.pushMode = false;
        }
      }
      this.pushBlend += ((this.pushMode ? 1 : 0) - this.pushBlend) * Math.min(1, dt * 8.5);

      // Обработка анимации заводки кикстартером
      let kickProgress = 0;
      if (this.kickTimer > 0) {
        this.kickTimer = Math.max(0, this.kickTimer - dt);
        kickProgress = 1 - this.kickTimer / this.kickDuration;
        if (kickProgress >= 0.42 && !this.kickFired) {
          this.kickFired = true;
          this.velY -= 0.85;
          this.pitchVel -= 0.55;
          if (hasFuel && cpgAlive && this.ignitionOn) {
            // При изношенной ЦПГ (<90%) мотор схватив не с первого раза — тем больше ударов киком нужно, чем ниже ресурс!
            const reqKicks = (!isTwoStroke || st.cpgHealth >= 90)
              ? 1
              : (1 + Math.ceil((90 - st.cpgHealth) / 18));
            this.kickAttempts += 1;
            if (this.kickAttempts >= reqKicks) {
              this.engineStarted = true;
              this.kickAttempts = 0;
              this.rpmNorm = 0.65;
              this.audio.playKickstart(true);
              if (bikeRig && bikeRig.exhaustTips && bikeRig.exhaustTips.length > 0) {
                bikeRig.root.updateMatrixWorld(true);
                if (!this._tmpTipVec) this._tmpTipVec = new THREE.Vector3();
                const bx = Math.sin(this.yaw);
                const bz = Math.cos(this.yaw);
                for (let i = 0; i < bikeRig.exhaustTips.length; i++) {
                  const tip = bikeRig.exhaustTips[i];
                  if (tip.isObject3D) tip.getWorldPosition(this._tmpTipVec);
                  else this._tmpTipVec.copy(tip).applyMatrix4(bikeRig.chassis.matrixWorld);
                  this.particles.spawn(this._tmpTipVec.x, this._tmpTipVec.y, this._tmpTipVec.z, bx * 2.8, 0.55, bz * 2.8, 0xd8e2ec, 0.16, 0.65, 2.2, 0.48);
                }
              }
            } else {
              this.audio.playKickstart(false);
              this.rpmNorm = 0.28;
              if (bikeRig && bikeRig.exhaustTips && bikeRig.exhaustTips.length > 0) {
                bikeRig.root.updateMatrixWorld(true);
                if (!this._tmpTipVec) this._tmpTipVec = new THREE.Vector3();
                const bx = Math.sin(this.yaw);
                const bz = Math.cos(this.yaw);
                for (let i = 0; i < bikeRig.exhaustTips.length; i++) {
                  const tip = bikeRig.exhaustTips[i];
                  if (tip.isObject3D) tip.getWorldPosition(this._tmpTipVec);
                  else this._tmpTipVec.copy(tip).applyMatrix4(bikeRig.chassis.matrixWorld);
                  this.particles.spawn(this._tmpTipVec.x, this._tmpTipVec.y, this._tmpTipVec.z, bx * 1.4, 0.28, bz * 1.4, 0x8f979e, 0.11, 0.44, 1.5, 0.30);
                }
              }
              if (this.onKickFail) {
                this.onKickFail(this.kickAttempts, reqKicks, st.cpgHealth);
              }
            }
          } else {
            this.audio.playKickstart(false);
            if (!cpgAlive && this.onSeize) {
              this.onSeize();
            } else if (!hasFuel && this.onEmptyFuel) {
              this.onEmptyFuel();
            } else if (!this.ignitionOn && this.onIgnitionOff) {
              this.onIgnitionOff();
            }
          }
        }
      }

      const engineRunning = this.ignitionOn && this.engineStarted && hasFuel && cpgAlive && !this.fallen;
      this.engineRunning = engineRunning;

      const throttle = (engineRunning && !this.fallen && (this.kickTimer === 0 || kickProgress >= 0.74))
        ? rawThrottle
        : 0;
      const brake = rawBrake;
      const handbrake = this.fallen ? 0 : (input.space ? 1 : 0);
      const boost = (input.shift && engineRunning && throttle > 0) ? 1 : 0;
      const throttleAmt = throttle > 0 ? (boost ? 1.0 : 0.50) : 0;
      const steerIn = this.fallen ? 0 : steerInRaw;

      // Поворот ручки газа: W -> 50% газа, W + Shift (форсаж) -> 100% газа
      const targetTwist = throttleAmt;
      this.throttleTwist += (targetTwist - this.throttleTwist) * Math.min(1, dt * 13);

      // Толкание мотоцикла вручную и расход топлива / ЦПГ
      if (!hasFuel && rawThrottle > 0 && !this.emptyNotified) {
        this.emptyNotified = true;
        if (this.onEmptyFuel) this.onEmptyFuel();
      }

      // Расход топлива и износ ЦПГ (при нехватке масла у 2Т мотоциклов!)
      let powerMul = 1.0;
      if (engineRunning) {
        const fuelBurn = (0.04 + throttleAmt * 0.40) * dt;
        st.fuel = Math.max(0, st.fuel - fuelBurn);

        if (isTwoStroke) {
          // Снижение мощности при износе ЦПГ или сильном переливе масла
          if (st.cpgHealth < 75) {
            powerMul *= 0.38 + 0.62 * Math.max(0, st.cpgHealth / 75);
          }
          if (st.oilMl > 52) {
            powerMul *= Math.max(0.84, 1.0 - (st.oilMl - 52) * 0.003);
          }

          // Износ ЦПГ при недоливе масла (< 25 мл на 1 л бензина)
          if (st.oilMl < 25) {
            const starvation = (25 - st.oilMl) / 20; // 0..1
            const load = 0.25 + throttleAmt * 1.45 + this.rpmNorm * 0.45;
            st.cpgHealth = Math.max(0, st.cpgHealth - starvation * load * 3.6 * dt);
            if (st.cpgHealth <= 0.5 && !this.seizeNotified) {
              st.cpgHealth = 0;
              this.seizeNotified = true;
              this.audio.playSeize();
              if (this.onSeize) this.onSeize();
            }
          }
        }
      } else {
        powerMul = 0;
      }

      // Накопление грязи при езде по грязи/песку/траве и смыв в воде
      if (!this.airborne && Math.abs(this.speed) > 0.6) {
        const moveRate = Math.min(1.6, Math.abs(this.speed) / 14);
        if (this.surface === 'dirt') {
          st.dirt = Math.min(1, st.dirt + dt * 0.085 * moveRate);
        } else if (this.surface === 'sand') {
          st.dirt = Math.min(1, st.dirt + dt * 0.055 * moveRate);
        } else if (this.surface === 'grass') {
          st.dirt = Math.min(1, st.dirt + dt * 0.028 * moveRate);
        } else if (this.surface === 'water') {
          st.dirt = Math.max(0, st.dirt - dt * 0.38 * (0.4 + moveRate));
        }
      } else if (!this.airborne && this.surface === 'water' && st.dirt > 0) {
        st.dirt = Math.max(0, st.dirt - dt * 0.14);
      }

      // Разгон и торможение (W = 50% газа, W + Shift = 100% полный газ; или пешее толкание при пустом баке/клине)
      const isLooseSurf = (
        this.surface === 'dirt' ||
        this.surface === 'grass' ||
        this.surface === 'sand' ||
        this.surface === 'water'
      );
      const burnoutInput = (
        !this.airborne &&
        !this.fallen &&
        !this.pushMode &&
        engineRunning &&
        this.rearGrounded &&
        throttle > 0 &&
        (brake > 0 || handbrake > 0) &&
        this.speed < 4.5 &&
        this.speed > -1.0
      );
      this.isBurnout = burnoutInput;

      let targetWheelSpin = 0;
      const spdBefore = this.speed;
      if (!this.airborne) {
        if (this.fallen) {
          this.speed -= Math.sign(this.speed) * Math.min(Math.abs(this.speed), (5.5 + surfDrag * 1.4) * dt);
        } else if (this.pushMode) {
          const targetPushSpeed = rawThrottle > 0 ? 1.85 : (brake > 0 ? -1.35 : 0);
          this.speed += (targetPushSpeed - this.speed) * Math.min(1, dt * 6.5);
        } else {
          const effMax = maxSpeedMs * speedCapMul * (boost ? 1.0 : 0.50) * (engineRunning ? powerMul : 1.0);
          if (burnoutInput) {
            // Бернаут на месте/малом ходу: передний тормоз удерживает мотоцикл, заднее колесо дымит
            const holdDecel = brake > 0 ? 22.0 : 12.0;
            this.speed = Math.max(0, this.speed - holdDecel * dt);
            targetWheelSpin = (brake > 0 ? 0.98 : 0.90) * (0.60 + throttleAmt * 0.40);
          } else {
            if (throttle > 0 && this.rearGrounded) {
              const speedRatio = Math.max(0, this.speed / Math.max(2, effMax));
              const torqueCurve = Math.max(0.18, 1.12 - speedRatio * 0.88);
              const boostMul = throttleAmt;
              const launchWindow = Math.max(0, 1.0 - Math.max(0, this.speed) / Math.max(8, effMax * 0.48));
              const powerFactor = (effectiveAccel / 11.5) * powerMul * (throttleAmt * throttleAmt * 1.52);
              const gripThreshold = surfGrip * (tune.tireType === 'slick' && isLooseSurf ? 0.62 : 1.0);
              const demand = powerFactor * (0.42 + launchWindow * 0.88);
              targetWheelSpin = Math.max(0, Math.min(1, (demand - gripThreshold * 1.02) / 0.68));
              const hookup = 1.0 - Math.max(this.wheelSpinNorm, targetWheelSpin * 0.5) * 0.28;
              this.speed += effectiveAccel * 0.68 * torqueCurve * boostMul * surfGrip * powerMul * hookup * dt;
            }
            if (brake > 0) {
              if (this.speed > 0.6) {
                this.speed -= 24.0 * surfGrip * dt;
              } else if (throttle === 0) {
                // Задний ход ногами (до -9 км/ч) только при отпущенном газе
                this.speed = Math.max(-2.6, this.speed - 6.5 * dt);
              }
            }
            if (handbrake > 0 && this.speed > 1.5) {
              this.speed -= 13.0 * dt;
              if (Math.abs(steerIn) > 0 && this.speed > 4.0) {
                targetWheelSpin = Math.max(targetWheelSpin, 0.52);
              } else if (this.speed > 6.0) {
                targetWheelSpin = Math.max(targetWheelSpin, 0.36);
              }
            }
          }

          // Естественное торможение двигателем и воздухом
          if (!throttle && !brake) {
            this.speed -= Math.sign(this.speed) * Math.min(Math.abs(this.speed), (1.8 + surfDrag) * dt);
          }
          // Сопротивление покрытия при езде
          if (this.speed > effMax) {
            this.speed -= (this.speed - effMax) * 2.2 * dt;
          }
          this.speed = Math.max(-3.0, Math.min(maxSpeedMs * 1.16, this.speed));
        }
      }
      const accelX = Math.max(-24, Math.min(20, (this.speed - spdBefore) / Math.max(0.001, dt)));
      this.prevSpeed = spdBefore;

      // Поворот руля (соосно с рулевой колонкой и без заваливания мотоцикла на бок)
      const speedKmh = Math.abs(this.speed) * 3.6;
      const targetSteer = steerIn * (0.54 - Math.min(0.20, speedKmh / 420));
      this.steerAngle += (targetSteer - this.steerAngle) * Math.min(1, dt * 11);

      const spinRate = targetWheelSpin > this.wheelSpinNorm ? 10.0 : 6.0;
      this.wheelSpinNorm += (targetWheelSpin - this.wheelSpinNorm) * Math.min(1, dt * spinRate);
      if (this.wheelSpinNorm > 0.12 && throttle > 0) {
        this.burnoutYawPhase += dt * (7.5 + this.wheelSpinNorm * 6.0);
      }

      if (!this.airborne) {
        const burnoutPivot = this.isBurnout ? 0.52 : 0;
        const turnFactor = this.pushMode
          ? Math.min(1, Math.abs(this.speed) / 0.9)
          : Math.max(burnoutPivot, Math.min(1, Math.abs(this.speed) / 3.5));
        const speedDamp = 1.0 / (1.0 + Math.abs(this.speed) * 0.035);
        const driftTurn = handbrake ? 1.45 : (this.wheelSpinNorm > 0.28 && !this.isBurnout ? 1.18 : 1.0);
        const dirSign = (this.isBurnout || this.speed >= -0.05) ? 1 : -1;
        const slipWiggle = (!this.isBurnout && this.wheelSpinNorm > 0.35 && this.speed > 2.5)
          ? Math.sin(this.burnoutYawPhase) * 0.14 * this.wheelSpinNorm
          : 0;
        this.yaw += (steerIn * effectiveTurnSpeed * turnFactor * speedDamp * driftTurn * dirSign + slipWiggle) * dt;
      } else {
        // Небольшое подруливание в полёте
        this.yaw += steerIn * 0.65 * dt;
      }

      // Опора левой ногой о землю на стоянке и небольшой наклон мотоцикла на ногу
      const wantsFootDown = (!this.airborne && !this.pushMode && !this.fallen && (this.speed < -0.15 || (speedKmh < (throttle ? 2.4 : 5.2))));
      const targetFootBlend = wantsFootDown ? 1.0 : 0.0;
      const footLerpSpeed = targetFootBlend > this.footDownBlend ? 7.0 : 9.5;
      this.footDownBlend += (targetFootBlend - this.footDownBlend) * Math.min(1, dt * footLerpSpeed);

      if (!this.airborne && this.pushMode && Math.abs(this.speed) > 0.12) {
        this.walkPhase += this.speed * 4.4 * dt;
      } else if (!this.airborne && this.speed < -0.25) {
        this.walkPhase += Math.abs(this.speed) * 4.5 * dt;
      } else {
        this.walkPhase = 0;
      }

      const targetStandLean = (!hasSidecar && !this.airborne && !this.fallen && !this.pushMode)
        ? (0.068 * this.footDownBlend)
        : 0;
      this.standLean += (targetStandLean - this.standLean) * Math.min(1, dt * 7.5);

      const targetLean = (!this.airborne && !this.fallen && !this.pushMode && Math.abs(this.speed) > 2.0)
        ? steerIn * effectiveMaxLean * Math.min(1, speedKmh / 72)
        : (this.pushMode && !hasSidecar ? -0.045 * this.pushBlend : 0);
      this.leanAngle += ((targetLean + this.standLean) - this.leanAngle) * Math.min(1, dt * 7.5);

      // Занос (дрифт)
      let targetDrift = 0;
      if (!this.airborne && handbrake && speedKmh > 20 && Math.abs(steerIn) > 0) {
        targetDrift = steerIn * 0.34;
      } else if (this.isBurnout) {
        targetDrift = steerIn * 0.18;
      } else if (!this.airborne && this.wheelSpinNorm > 0.22 && speedKmh > 8) {
        targetDrift = steerIn * 0.22 * this.wheelSpinNorm + Math.sin(this.burnoutYawPhase) * 0.07 * this.wheelSpinNorm;
      }
      this.driftSlip += (targetDrift - this.driftSlip) * Math.min(1, dt * 8);

      // Движение по X/Z с суб-шагами (предотвращает пролёт сквозь стены, заборы и мосты на форсаже)
      const moveYaw = this.yaw - this.driftSlip * 0.65;
      const fwdX = -Math.sin(moveYaw);
      const fwdZ = -Math.cos(moveYaw);
      const prevX = this.pos.x;
      const prevZ = this.pos.z;

      const totalMoveX = fwdX * this.speed * dt;
      const totalMoveZ = fwdZ * this.speed * dt;
      const moveDist = Math.hypot(totalMoveX, totalMoveZ);
      const substeps = Math.max(1, Math.min(8, Math.ceil(moveDist / 0.35)));
      const stepX = totalMoveX / substeps;
      const stepZ = totalMoveZ / substeps;
      const bound = this.world.WORLD_HALF - 22;

      for (let s = 0; s < substeps; s++) {
        const subPrevX = this.pos.x;
        const subPrevZ = this.pos.z;
        this.pos.x += stepX;
        this.pos.z += stepZ;

        // Граница мира
        if (this.pos.x < -bound) { this.pos.x = -bound; this.speed *= 0.4; }
        if (this.pos.x > bound) { this.pos.x = bound; this.speed *= 0.4; }
        if (this.pos.z < -bound) { this.pos.z = -bound; this.speed *= 0.4; }
        if (this.pos.z > bound) { this.pos.z = bound; this.speed *= 0.4; }

        // Проверка столкновений со статическими объектами, коляской, трафиком и другими игроками
        const colRes = this.resolveCollisions(spec, trafficObstacles, remoteColliders);
        if (colRes && colRes.hitHard && Math.abs(colRes.impactSpeed) >= 10.8 && !this.fallen) {
          this.triggerFall(steerInRaw !== 0 ? -Math.sign(steerInRaw) : 1, Math.min(1, Math.abs(colRes.impactSpeed) / 22));
        }

        // Защита от въезда в любую вертикальную стенку/уступ (трамплины, столы, пирсы, борта коляски)
        if (!this.airborne) {
          const rightSubX = Math.cos(this.yaw);
          const rightSubZ = -Math.sin(this.yaw);
          const travelSign = this.speed >= -0.05 ? 1 : -1;
          const dirX = fwdX * travelSign;
          const dirZ = fwdZ * travelSign;

          const probesXZ = [
            [this.pos.x + fwdX * 0.74, this.pos.z + fwdZ * 0.74, false],
            [this.pos.x, this.pos.z, false],
            [this.pos.x - fwdX * 0.68, this.pos.z - fwdZ * 0.68, false]
          ];
          if (hasSidecar) {
            probesXZ.push([this.pos.x + rightSubX * 1.23 - fwdX * 0.48, this.pos.z + rightSubZ * 1.23 - fwdZ * 0.48, true]);
          }

          let wallHitSidecar = false;
          let wallHitAny = false;
          for (let wp = 0; wp < probesXZ.length; wp++) {
            const [px, pz, isSide] = probesXZ[wp];
            const gAhead = this.world.getGroundInfo(px, pz);
            const gBack = this.world.getGroundInfo(px - dirX * 0.48, pz - dirZ * 0.48);
            const dhSelf = gAhead.y - this.pos.y;
            const dhStep = gAhead.y - gBack.y;
            if ((dhSelf > 0.42 && dhStep > 0.34) || (gAhead.surface === 'wood' && dhSelf > 0.52 && dhStep > 0.30)) {
              wallHitAny = true;
              wallHitSidecar = isSide;
              break;
            }
          }

          if (wallHitAny) {
            const preSpd = this.speed;
            this.pos.x = subPrevX - dirX * 0.14;
            this.pos.z = subPrevZ - dirZ * 0.14;
            if (Math.abs(preSpd) >= 9.5 && !this.fallen) {
              this.triggerFall(wallHitSidecar ? -1 : (steerInRaw !== 0 ? -Math.sign(steerInRaw) : 1), Math.min(1, Math.abs(preSpd) / 20));
            } else if (Math.abs(preSpd) > 3.5) {
              this.audio.playBump(Math.min(1, Math.abs(preSpd) / 20));
            }
            this.speed = -Math.sign(preSpd || 1) * Math.min(3.5, Math.abs(preSpd) * 0.25);
            break;
          }
        }
      }

      // Пробег
      const stepDist = Math.hypot(this.pos.x - prevX, this.pos.z - prevZ);
      this.odometerKm += stepDist / 1000;

      // Расчёт передач (4-ступенчатая КПП с гистерезисом и анимацией переключения ногой!)
      if (this.shiftCooldown > 0) this.shiftCooldown -= dt;
      if (this.shiftTimer > 0) this.shiftTimer = Math.max(0, this.shiftTimer - dt);

      const ratio = Math.max(0, Math.min(1, speedKmh / spec.maxSpeed));
      let newGear = this.gear;
      if (this.pushMode) {
        newGear = 0;
      } else if (this.speed < -0.22) {
        newGear = (spec.id === 'ural' && hasSidecar) ? -1 : 0;
      } else if (speedKmh < 1.8 && !throttle) {
        newGear = 0;
      } else if (this.gear <= 0) {
        newGear = 1;
      } else if (this.shiftCooldown <= 0) {
        const upThresholds = [0, 0.27, 0.53, 0.78, 9.9];
        const dnThresholds = [0, 0.00, 0.20, 0.44, 0.69];
        if (ratio >= upThresholds[this.gear] && this.gear < 4) {
          newGear = this.gear + 1;
        } else if (ratio <= dnThresholds[this.gear] && this.gear > 1) {
          newGear = this.gear - 1;
        }
      }

      if (newGear !== this.gear) {
        if (newGear > 0 || (this.gear > 0 && newGear === 0)) {
          let dir = 0;
          if (this.gear <= 0 && newGear === 1) {
            dir = -1; // Первая передача вниз (N -> 1)
          } else if (newGear > this.gear) {
            dir = 1;  // Повышение передачи вверх (1->2->3->4)
          } else if (newGear < this.gear && newGear >= 0) {
            dir = -1; // Понижение передачи вниз
          }
          if (dir !== 0) {
            this.shiftDir = dir;
            this.shiftTimer = this.shiftDuration;
            this.shiftCooldown = 0.28;
            if (this.onGearShift) this.onGearShift(dir);
          }
        }
        if (newGear > 0 && (this.gear > 0 || this.gear === 0)) {
          this.audio.playShift();
        }
        this.gear = newGear;
      }

      const gearBands = [[0, 0.27], [0.21, 0.53], [0.45, 0.78], [0.70, 1.0]];
      let targetRpm = 0.14;
      if (this.gear >= 1) {
        const [lo, hi] = gearBands[this.gear - 1];
        targetRpm = 0.20 + Math.max(0, Math.min(1, (ratio - lo) / (hi - lo))) * 0.76;
        if (throttle) targetRpm = Math.min(1, targetRpm + 0.10 * throttleAmt);
      } else if (throttle) {
        targetRpm = 0.14 + 0.74 * throttleAmt;
      }
      if (this.isBurnout) {
        this.gear = 1;
        targetRpm = Math.max(targetRpm, 0.42 + throttleAmt * 0.44 + this.wheelSpinNorm * 0.12);
      } else if (this.wheelSpinNorm > 0.12 && throttle) {
        targetRpm = Math.min(0.99, Math.max(targetRpm, 0.34 + throttleAmt * 0.28 + this.wheelSpinNorm * 0.34));
      }
      this.rpmNorm += (targetRpm - this.rpmNorm) * Math.min(1, dt * 8);

      // =========================================================================
      // ДВУХТОЧЕЧНАЯ ФИЗИКА ПОДВЕСКИ (ПЕРЕДНЯЯ ВИЛКА + ЗАДНИЙ МАЯТНИК) И РЕАЛИСТИЧНОЕ ВИЛЛИ
      // =========================================================================
      const bikeFwdX = -Math.sin(this.yaw);
      const bikeFwdZ = -Math.cos(this.yaw);
      const bikeRightX = Math.cos(this.yaw);
      const bikeRightZ = -Math.sin(this.yaw);

      const L_F = 0.69;
      const L_R = 0.74;
      const L_WHEELBASE = L_F + L_R;

      const gFront = this.world.getGroundInfo(this.pos.x + bikeFwdX * L_F, this.pos.z + bikeFwdZ * L_F);
      const gRear = this.world.getGroundInfo(this.pos.x - bikeFwdX * L_R, this.pos.z - bikeFwdZ * L_R);
      const gMid = this.world.getGroundInfo(this.pos.x, this.pos.z);
      const gSide = hasSidecar
        ? this.world.getGroundInfo(this.pos.x + bikeRightX * 1.23 - bikeFwdX * 0.48, this.pos.z + bikeRightZ * 1.23 - bikeFwdZ * 0.48)
        : gMid;

      // Параметры жёсткости и хода подвески для каждой модели
      let fMaxComp = 0.130, rMaxComp = 0.095, kF = 148, cF = 11.8, kR = 165, cR = 13.0;
      if (spec.id === 'jawa') {
        fMaxComp = 0.120; rMaxComp = 0.090; kF = 168; cF = 12.8; kR = 185; cR = 14.0;
      } else if (spec.id === 'ural') {
        fMaxComp = 0.110; rMaxComp = 0.085; kF = 188; cF = 14.2; kR = 205; cR = 15.8;
      } else if (spec.id === 'voskhod') {
        fMaxComp = 0.145; rMaxComp = 0.110; kF = 130; cF = 10.6; kR = 145; cR = 11.8;
      } else if (spec.id === 'pilot') {
        fMaxComp = 0.142; rMaxComp = 0.112; kF = 116; cF = 9.8; kR = 130; cR = 10.8;
      } else if (spec.isMoped) {
        fMaxComp = 0.105; rMaxComp = 0.082; kF = 124; cF = 10.2; kR = 140; cR = 11.5;
      }
      const fMaxExt = 0.055;
      const rMaxExt = 0.050;
      // Повышенное притяжение + асимметричное гидравлическое демпфирование:
      // колёса цепко отрабатывают волны и кочки без паразитных прыжков вверх!
      const GRAV = 24.5;
      const aF_eq = GRAV * (L_R / L_WHEELBASE);
      const aR_eq = GRAV * (L_F / L_WHEELBASE);

      // Реалистичный момент на вилли: зависит от передачи (1-2), тяги мотора и запаса крутящего момента!
      if (this.wheelieCooldown > 0) this.wheelieCooldown -= dt;
      const wheelieMaxKmh = spec.id === 'jawa' ? 62 : (spec.id === 'izh' ? 50 : (spec.id === 'ural' ? 44 : (spec.isMoped ? 32 : 38)));
      const inPowerBand = (this.gear === 1 || (this.gear === 2 && speedKmh < wheelieMaxKmh));
      const canWheeliePower = (
        !hasSidecar &&
        engineRunning &&
        boost > 0 &&
        throttle > 0 &&
        !brake &&
        !handbrake &&
        !this.airborne &&
        this.rearGrounded &&
        surfGrip >= 0.78 &&
        inPowerBand &&
        speedKmh >= 9 &&
        speedKmh < wheelieMaxKmh &&
        Math.abs(steerIn) < 0.8 &&
        this.wheelieCooldown <= 0
      );

      let activeWheelieTorque = 0;
      if (canWheeliePower) {
        const maxHold = spec.id === 'jawa' ? 2.1 : (spec.id === 'izh' ? 1.7 : (spec.id === 'ural' ? 1.45 : (spec.isMoped ? 1.05 : 1.25)));
        if (this.pitchAngle > 0.07) {
          this.wheelieDriveTimer += dt;
        }
        const speedWindow = Math.max(0, 1 - Math.max(0, speedKmh - 20) / Math.max(12, wheelieMaxKmh - 20));
        const staminaFade = Math.max(0, 1 - Math.max(0, this.wheelieDriveTimer - maxHold * 0.55) / (maxHold * 0.45));
        const angleSoftCap = this.pitchAngle > 0.25 ? Math.max(0, 1 - (this.pitchAngle - 0.25) / 0.08) : 1.0;
        const stallGuard = (accelX < -0.5 && speedKmh < 18) ? 0.25 : 1.0;
        const baseTorque = spec.id === 'jawa' ? 12.6 : (spec.id === 'izh' ? 11.6 : (spec.id === 'ural' ? 11.0 : (spec.isMoped ? 9.0 : 10.2)));
        activeWheelieTorque = baseTorque * (0.45 + 0.55 * speedWindow) * staminaFade * angleSoftCap * stallGuard;
        if (this.wheelieDriveTimer >= maxHold) {
          this.wheelieCooldown = 0.85;
          this.wheelieDriveTimer = 0;
        }
      } else {
        this.wheelieDriveTimer = Math.max(0, this.wheelieDriveTimer - dt * 1.8);
      }

      // Продольное перераспределение веса (клевок вилки при торможении, приседание при разгоне)
      const longTorque = (!this.airborne)
        ? Math.max(-9.5, Math.min(5.2, accelX * 0.36))
        : (brake ? -1.8 : 0);

      // Отслеживание угла трамплина и скорости подъёма покрытия под каждым колесом (без выброса на кочках!)
      const safeDt = Math.max(0.008, dt);
      const groundVelF = Math.max(-4.5, Math.min(5.2, (gFront.y - this.prevFrontGroundY) / safeDt));
      const groundVelR = Math.max(-4.5, Math.min(5.2, (gRear.y - this.prevRearGroundY) / safeDt));
      this.prevFrontGroundY = gFront.y;
      this.prevRearGroundY = gRear.y;

      const climbSlope = stepDist > 0.02 ? Math.atan2(gRear.y - this.prevGroundY, stepDist) : 0;
      if (!this.airborne) {
        this.lastClimbSlope = gRear.rampSlope > 0
          ? gRear.rampSlope
          : (gFront.rampSlope > 0 ? gFront.rampSlope : Math.max(this.lastClimbSlope * 0.84, Math.max(0, climbSlope)));
      }
      this.prevGroundY = gRear.y;

      const wasAirborne = this.airborne;
      const subN = 4;
      const subDt = dt / subN;
      let subBumpStrength = 0;
      const cF_reb = cF * 1.9;
      const cR_reb = cR * 1.9;

      for (let s = 0; s < subN; s++) {
        const sinP = Math.sin(this.pitchAngle);
        const cosP = Math.cos(this.pitchAngle);

        const mountF = this.pos.y + L_F * sinP;
        const mountR = this.pos.y - L_R * sinP;
        let vMountF = this.velY + L_F * cosP * this.pitchVel;
        let vMountR = this.velY - L_R * cosP * this.pitchVel;

        const defF = gFront.y - mountF;
        const defR = gRear.y - mountR;

        let fF = 0;
        let fR = 0;
        let fHit = false;
        let rHit = false;

        if (defF >= -fMaxExt) {
          fHit = true;
          let effDefF = defF;
          if (defF > fMaxComp) {
            const excess = Math.min(0.14, defF - fMaxComp);
            if (vMountF - groundVelF < -3.0) subBumpStrength = Math.max(subBumpStrength, Math.min(1, (groundVelF - vMountF) / 14));
            this.pos.y += excess * 0.45;
            this.pitchAngle = Math.min(0.45, this.pitchAngle + (excess * 0.55) / L_F);
            const targetVF = Math.min(4.2, groundVelF * 0.65);
            if (vMountF < targetVF) {
              const dv = targetVF - vMountF;
              this.velY += dv * 0.45;
              this.pitchVel += (dv * 0.55) / L_F;
              vMountF = targetVF;
            }
            effDefF = fMaxComp;
          }
          const relF = groundVelF * 0.68 - vMountF;
          const dampF = relF >= 0 ? Math.min(16.0, cF * 0.78 * relF) : (cF_reb * relF);
          fF = Math.max(0, aF_eq + kF * effDefF + dampF);
        }

        if (defR >= -rMaxExt) {
          rHit = true;
          let effDefR = defR;
          if (defR > rMaxComp) {
            const excess = defR - rMaxComp;
            if (vMountR - groundVelR < -3.0) subBumpStrength = Math.max(subBumpStrength, Math.min(1, (groundVelR - vMountR) / 14));
            this.pos.y += excess * 0.48;
            this.pitchAngle = Math.max(-0.42, this.pitchAngle - (excess * 0.52) / L_R);
            const targetVR = Math.min(4.2, groundVelR * 0.65);
            if (vMountR < targetVR) {
              const dv = targetVR - vMountR;
              this.velY += dv * 0.48;
              this.pitchVel -= (dv * 0.52) / L_R;
              vMountR = targetVR;
            }
            effDefR = rMaxComp;
          }
          const relR = groundVelR * 0.68 - vMountR;
          const dampR = relR >= 0 ? Math.min(18.0, cR * 0.78 * relR) : (cR_reb * relR);
          fR = Math.max(0, aR_eq + kR * effDefR + dampR);
        }

        this.frontGrounded = fHit;
        this.rearGrounded = rHit;

        // Вращение по тангажу
        const Ip = 0.34;
        const springPitchTorque = fF * L_F - fR * L_R;
        let pitchTorque = springPitchTorque + longTorque + activeWheelieTorque;
        if (!fHit && !rHit) {
          pitchTorque -= this.pitchVel * 2.2 + this.pitchAngle * 0.55;
        } else if (hasSidecar) {
          pitchTorque -= this.pitchAngle * 5.2;
        }
        const pitchDamp = (fHit || rHit) ? 3.2 : 0.45;
        this.pitchVel += (pitchTorque / Ip - this.pitchVel * pitchDamp) * subDt;
        this.pitchAngle = Math.max(-0.36, Math.min(0.40, this.pitchAngle + this.pitchVel * subDt));

        // Вертикальное ускорение корпуса
        this.velY += (fF + fR - GRAV) * subDt;
        this.pos.y += this.velY * subDt;

        // Страховка центра рамы от провала сквозь крутые пики
        if (this.pos.y < gMid.y - 0.11) {
          this.pos.y = gMid.y - 0.11;
          if (this.velY < 0) this.velY = 0;
        }
      }

      const nowAirborne = !this.frontGrounded && !this.rearGrounded;
      if (nowAirborne) {
        if (!wasAirborne) {
          this.airTime = 0;
          // Чистый вылет с кромки трамплина без «затыкания» носа
          if (this.lastClimbSlope > 0.05 && this.speed > 7) {
            this.velY = Math.max(this.velY, this.speed * Math.sin(this.lastClimbSlope));
            this.lastClimbSlope = 0;
          }
        }
        this.airTime += dt;
      } else {
        if (wasAirborne) {
          if (this.airTime > 0.45 && this.onStunt) {
            this.onStunt(this.airTime);
          }
          if (!hasSidecar && !this.fallen && this.airTime > 0.90 && (Math.abs(this.pitchAngle) > 0.30 || subBumpStrength > 0.85)) {
            this.triggerFall(steerInRaw !== 0 ? Math.sign(steerInRaw) : 1, Math.max(0.7, subBumpStrength));
          } else if (this.airTime > 0.30 || subBumpStrength > 0.15) {
            this.audio.playBump(Math.max(subBumpStrength, Math.min(1, this.airTime * 0.85)));
          }
        } else if (subBumpStrength > 0.25) {
          this.audio.playBump(subBumpStrength);
        }
        this.airTime = 0;
      }
      this.airborne = nowAirborne;

      // Итоговое сжатие/отбой передней вилки, заднего маятника и колеса коляски (Урал)
      const mountF_end = this.pos.y + L_F * Math.sin(this.pitchAngle);
      const mountR_end = this.pos.y - L_R * Math.sin(this.pitchAngle);
      this.frontComp = this.frontGrounded
        ? Math.max(-fMaxExt, Math.min(fMaxComp, gFront.y - mountF_end))
        : -fMaxExt;
      this.rearComp = this.rearGrounded
        ? Math.max(-rMaxExt, Math.min(rMaxComp, gRear.y - mountR_end))
        : -rMaxExt;
      this.wheelieAngle = Math.max(0, this.pitchAngle);

      // Геометрическая поправка высоты оси при тангаже и крен коляски на буграх ("Гребёнка")
      const wheelR = spec.wheelRadius || 0.34;
      const chassisLiftY = wheelR * (1 - Math.cos(this.pitchAngle));
      if (hasSidecar && !this.airborne) {
        const targetSideRoll = Math.max(-0.32, Math.min(0.42, Math.atan2(gSide.y - gMid.y, 1.23)));
        this.sideRoll += (targetSideRoll - this.sideRoll) * Math.min(1, dt * 16);
        const sideMountBaseY = this.pos.y + chassisLiftY + 1.23 * Math.sin(this.leanAngle + this.sideRoll);
        const neededSideComp = gSide.y - sideMountBaseY;
        if (neededSideComp > 0.055) {
          this.pos.y += (neededSideComp - 0.055);
          this.sideComp = 0.055;
        } else {
          this.sideComp = Math.max(-0.045, Math.min(0.055, neededSideComp));
        }
      } else {
        this.sideRoll += (0 - this.sideRoll) * Math.min(1, dt * 10);
        this.sideComp += (0 - this.sideComp) * Math.min(1, dt * 10);
      }
      const totalRoll = this.leanAngle + this.sideRoll + this.fallRoll;
      this.totalRoll = totalRoll;

      // Вращение колёс
      this.wheelSpin -= (this.speed * dt) / wheelR;
      const spinExtraSpeed = this.wheelSpinNorm > 0.03 ? (6.5 + this.wheelSpinNorm * 22.0) : 0;
      this.rearWheelSpin -= ((this.speed + spinExtraSpeed) * dt) / wheelR;

      // Локальная высота грунта под левой ступнёй при постановке ноги на землю
      const footWorldX = this.pos.x - bikeRightX * (this.pushMode ? 0.42 : 0.30) - bikeFwdX * 0.11;
      const footWorldZ = this.pos.z - bikeRightZ * (this.pushMode ? 0.42 : 0.30) - bikeFwdZ * 0.11;
      const gLeftFoot = this.world.getGroundInfo(footWorldX, footWorldZ);
      const footWorldBaseY = this.pos.y + chassisLiftY - 0.30 * Math.sin(totalRoll);
      const footGroundDeltaY = gLeftFoot.y - footWorldBaseY;

      const shiftProgress = this.shiftTimer > 0 ? (1 - this.shiftTimer / this.shiftDuration) : 0;
      const clutchPull = shiftProgress > 0 ? Math.sin(shiftProgress * Math.PI) : 0;

      // Обновление 3D-модели мотоцикла (подвеска, руль, колёса, водитель и лапка КПП)
      if (bikeRig) {
        bikeRig.root.position.set(this.pos.x, this.pos.y, this.pos.z);
        bikeRig.root.rotation.set(0, this.yaw + this.driftSlip, 0);
        bikeRig.chassis.position.y = chassisLiftY;
        bikeRig.chassis.rotation.set(this.pitchAngle, 0, totalRoll, 'YXZ');
        bikeRig.forkGroup.rotation.y = this.steerAngle;
        bikeRig.frontWheel.rotation.x = this.wheelSpin;
        bikeRig.rearWheel.rotation.x = this.rearWheelSpin;
        if (bikeRig.sidecarWheel) {
          bikeRig.sidecarWheel.rotation.x = this.wheelSpin;
        }
        if (bikeRig.updateSuspension) {
          bikeRig.updateSuspension(this.frontComp, this.rearComp, this.sideComp);
        }
        if (bikeRig.setKickstand) {
          bikeRig.setKickstand(this.kickstandBlend);
        }
        if (bikeRig.setSidecarEnabled) {
          bikeRig.setSidecarEnabled(hasSidecar);
        }
        if (bikeRig.setDirtLevel) {
          bikeRig.setDirtLevel(st.dirt);
        }
        if (bikeRig.updateThrottle) {
          bikeRig.updateThrottle(this.throttleTwist);
        }
        if (bikeRig.updateShiftControls) {
          bikeRig.updateShiftControls(shiftProgress, this.shiftDir, clutchPull);
        }
        if (bikeRig.updateKickstarter) {
          bikeRig.updateKickstarter(kickProgress);
        }
        if (bikeRig.updateRiderPose) {
          bikeRig.updateRiderPose(this.steerAngle, totalRoll, this.speed, dt, false, {
            standBlend: this.footDownBlend,
            pushBlend: this.pushBlend,
            fallBlend: this.fallBlend,
            fallDir: this.fallDir,
            footGroundDeltaY,
            walkPhase: this.walkPhase,
            shiftProgress,
            shiftDir: this.shiftDir,
            kickProgress,
            pitchAngle: this.pitchAngle
          });
        }
        if (bikeRig.updateMudflaps) {
          bikeRig.updateMudflaps(this.speed, dt, this.surface, engineRunning ? this.rpmNorm : 0);
        }
        // Стоп-сигнал ярче при торможении и поворотники (~1.6 Гц)
        bikeRig.tailLightMat.emissiveIntensity = (brake || handbrake) ? 2.4 : 0.75;
        this._updateTurnBlink(dt, bikeRig);
      }

      // Частицы выхлопа и пыли
      this.emitParticles(dt, bikeRig, throttle, handbrake, speedKmh, engineRunning, st);

      // Аудио
      this.audio.update(
        engineRunning ? this.rpmNorm : 0,
        throttleAmt,
        speedKmh,
        this.surface,
        brake || handbrake,
        this.airborne,
        {
          cpgHealth: st.cpgHealth,
          oilMl: st.oilMl,
          twoStroke: isTwoStroke,
          stalled: !engineRunning,
          distance: 0,
          onFoot: false,
          wheelSpin: this.wheelSpinNorm
        }
      );
    }

    _updateTurnBlink(dt, bikeRig) {
      if (this.ignitionOn && this.turnSignal > 0) {
        const prevFlash = this.turnFlashOn;
        this.turnBlinkTimer += dt;
        if (this.turnBlinkTimer >= 0.32) {
          this.turnBlinkTimer = 0;
          this.turnFlashOn = !this.turnFlashOn;
          if (prevFlash !== this.turnFlashOn && this.audio && this.audio.playTurnTick) {
            this.audio.playTurnTick(this.turnFlashOn);
          }
        }
      } else {
        this.turnFlashOn = false;
        this.turnBlinkTimer = 0;
      }
      if (bikeRig && bikeRig.setTurnSignals) {
        const leftOn = this.turnFlashOn && (this.turnSignal === 1 || this.turnSignal === 3);
        const rightOn = this.turnFlashOn && (this.turnSignal === 2 || this.turnSignal === 3);
        bikeRig.setTurnSignals(leftOn, rightOn, this.ignitionOn);
      }
    }

    /** Resolves penetration against a single world circle or AABB collider; returns push vector {dx, dz, nx, nz} or null. */
    _pushOutCircleBox(px, pz, rad, c) {
      if (c.type === 'circle') {
        const dx = px - c.x;
        const dz = pz - c.z;
        const minDist = rad + c.r;
        const distSq = dx * dx + dz * dz;
        if (distSq < minDist * minDist && distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const nz = dz / dist;
          const push = minDist - dist;
          return { dx: nx * push, dz: nz * push, nx, nz };
        }
        return null;
      }
      if (c.type === 'box') {
        const cx = Math.max(c.minX, Math.min(px, c.maxX));
        const cz = Math.max(c.minZ, Math.min(pz, c.maxZ));
        const dx = px - cx;
        const dz = pz - cz;
        const distSq = dx * dx + dz * dz;
        if (distSq < rad * rad) {
          if (distSq > 1e-6) {
            const dist = Math.sqrt(distSq);
            const push = rad - dist;
            const nx = dx / dist;
            const nz = dz / dist;
            return { dx: nx * push, dz: nz * push, nx, nz };
          }
          const dL = px - c.minX;
          const dR = c.maxX - px;
          const dT = pz - c.minZ;
          const dB = c.maxZ - pz;
          const m = Math.min(dL, dR, dT, dB);
          if (m === dL) return { dx: -(dL + rad), dz: 0, nx: -1, nz: 0 };
          if (m === dR) return { dx: dR + rad, dz: 0, nx: 1, nz: 0 };
          if (m === dT) return { dx: 0, dz: -(dT + rad), nx: 0, nz: -1 };
          return { dx: 0, dz: dB + rad, nx: 0, nz: 1 };
        }
      }
      return null;
    }

    _isPointBlocked(px, pz, rad) {
      const cols = this.world.colliders;
      if (!cols) return false;
      for (let i = 0; i < cols.length; i++) {
        if (this._pushOutCircleBox(px, pz, rad, cols[i])) return true;
      }
      return false;
    }

    _updateOnFoot(dt, input, bikeRig, spec, hasSidecar, trafficObstacles, remoteColliders, camViewYaw) {
      const groundNow = this.world.getGroundInfo(this.pos.x, this.pos.z);
      this.surface = groundNow.surface;
      const bikeFwdX = -Math.sin(this.yaw);
      const bikeFwdZ = -Math.cos(this.yaw);
      const bikeRightX = Math.cos(this.yaw);
      const bikeRightZ = -Math.sin(this.yaw);

      // Плавная парковка мотоцикла на левую откидную подножку
      this.speed += (0 - this.speed) * Math.min(1, dt * 8);
      this.kickstandBlend += ((hasSidecar ? 0 : 1) - this.kickstandBlend) * Math.min(1, dt * 8.0);
      const targetParkRoll = hasSidecar ? 0 : (0.145 * this.kickstandBlend);
      this.leanAngle += (targetParkRoll - this.leanAngle) * Math.min(1, dt * 7.2);

      const gFront = this.world.getGroundInfo(this.pos.x + bikeFwdX * 0.72, this.pos.z + bikeFwdZ * 0.72);
      const gRear = this.world.getGroundInfo(this.pos.x - bikeFwdX * 0.72, this.pos.z - bikeFwdZ * 0.72);
      const targetPitch = Math.max(-0.35, Math.min(0.35, Math.atan2(gFront.y - gRear.y, 1.44)));
      this.pitchAngle += (targetPitch - this.pitchAngle) * Math.min(1, dt * 10);

      if (hasSidecar) {
        const gSide = this.world.getGroundInfo(this.pos.x + bikeRightX * 1.23, this.pos.z + bikeRightZ * 1.23);
        const targetSideRoll = Math.max(-0.32, Math.min(0.42, Math.atan2(gSide.y - groundNow.y, 1.23)));
        this.sideRoll += (targetSideRoll - this.sideRoll) * Math.min(1, dt * 10);
      } else {
        this.sideRoll += (0 - this.sideRoll) * Math.min(1, dt * 10);
      }
      this.totalRoll = this.leanAngle + this.sideRoll;

      const targetParkSteer = hasSidecar ? 0 : (0.36 * this.kickstandBlend);
      this.steerAngle += (targetParkSteer - this.steerAngle) * Math.min(1, dt * 6.5);
      this.pos.y = groundNow.y + 0.01;
      this.frontComp += (0 - this.frontComp) * Math.min(1, dt * 10);
      this.rearComp += (0 - this.rearComp) * Math.min(1, dt * 10);
      this.sideComp += (0 - this.sideComp) * Math.min(1, dt * 10);
      this.throttleTwist += (0 - this.throttleTwist) * Math.min(1, dt * 10);

      const st = this.getBikeState();
      const isTwoStroke = !!spec.twoStroke;
      if (st.fuel <= 0.05 || (isTwoStroke && st.cpgHealth <= 0.5)) {
        this.engineStarted = false;
      }
      const engineRunning = !!this.engineStarted;
      this.engineRunning = engineRunning;
      this.rpmNorm += ((engineRunning ? 0.14 : 0) - this.rpmNorm) * Math.min(1, dt * 8);
      if (engineRunning) {
        const idBurn = (spec.fuelBurn || 0.25) * 0.032 * dt;
        st.fuel = Math.max(0, st.fuel - idBurn);
      }

      if (bikeRig) {
        bikeRig.root.position.set(this.pos.x, this.pos.y, this.pos.z);
        bikeRig.root.rotation.set(0, this.yaw, 0);
        bikeRig.chassis.position.y = (spec.wheelRadius || 0.34) * (1 - Math.cos(this.pitchAngle));
        bikeRig.chassis.rotation.set(this.pitchAngle, 0, this.totalRoll, 'YXZ');
        bikeRig.forkGroup.rotation.y = this.steerAngle;
        if (bikeRig.updateSuspension) bikeRig.updateSuspension(this.frontComp, this.rearComp, this.sideComp);
        if (bikeRig.setKickstand) bikeRig.setKickstand(this.kickstandBlend);
        if (bikeRig.setSidecarEnabled) bikeRig.setSidecarEnabled(hasSidecar);
        if (bikeRig.setDirtLevel) bikeRig.setDirtLevel(st.dirt);
        if (bikeRig.updateThrottle) bikeRig.updateThrottle(0);
        if (bikeRig.updateShiftControls) bikeRig.updateShiftControls(0, 0, 0);
        if (bikeRig.updateKickstarter) bikeRig.updateKickstarter(0);
        bikeRig.riderGroup.visible = false;
        if (bikeRig.updateMudflaps) {
          bikeRig.updateMudflaps(0, dt, this.surface, engineRunning ? this.rpmNorm : 0);
        }
        bikeRig.tailLightMat.emissiveIntensity = 0.75;
        this._updateTurnBlink(dt, bikeRig);
      }

      // Свободная ходьба / бег / прыжок персонажа в направлении камеры
      const refYaw = camViewYaw !== undefined ? camViewYaw : this.walkerYaw;
      const viewFwdX = -Math.sin(refYaw);
      const viewFwdZ = -Math.cos(refYaw);
      const viewRightX = Math.cos(refYaw);
      const viewRightZ = -Math.sin(refYaw);

      const moveFwdIn = (input.up ? 1 : 0) - (input.down ? 1 : 0);
      const moveSideIn = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      let wishX = viewFwdX * moveFwdIn + viewRightX * moveSideIn;
      let wishZ = viewFwdZ * moveFwdIn + viewRightZ * moveSideIn;
      const wishLen = Math.hypot(wishX, wishZ);
      if (wishLen > 1e-4) {
        wishX /= wishLen;
        wishZ /= wishLen;
      } else {
        wishX = 0;
        wishZ = 0;
      }

      const wantsSprint = !!(input.shift || input.boost);
      const wading = this.walkerSurface === 'water';
      const maxWalkSpeed = (wantsSprint ? 5.25 : 2.50) * (wading ? 0.62 : 1.0);
      const targetVx = wishX * maxWalkSpeed;
      const targetVz = wishZ * maxWalkSpeed;
      const accelRate = wishLen > 0 ? 15.0 : 12.0;
      const blend = Math.min(1, dt * accelRate);
      this.walkerVelX += (targetVx - this.walkerVelX) * blend;
      this.walkerVelZ += (targetVz - this.walkerVelZ) * blend;
      this.walkerSpeed = Math.hypot(this.walkerVelX, this.walkerVelZ);

      if (wishLen > 0.1) {
        const targetYaw = Math.atan2(-wishX, -wishZ);
        let diff = targetYaw - this.walkerYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.walkerYaw += diff * Math.min(1, dt * 11.5);
      }

      const jumpPressed = !!input.space;
      if (jumpPressed && !this.walkerJumpHeld && this.walkerGrounded) {
        this.walkerVelY = wading ? 4.2 : 5.5;
        this.walkerGrounded = false;
      }
      this.walkerJumpHeld = jumpPressed;

      const bound = this.world.WORLD_HALF - 18;
      const totalStepX = this.walkerVelX * dt;
      const totalStepZ = this.walkerVelZ * dt;
      const substeps = Math.max(1, Math.min(5, Math.ceil(Math.hypot(totalStepX, totalStepZ) / 0.25)));
      const stepX = totalStepX / substeps;
      const stepZ = totalStepZ / substeps;

      for (let s = 0; s < substeps; s++) {
        const prevX = this.walkerPos.x;
        const prevZ = this.walkerPos.z;
        this.walkerPos.x = Math.max(-bound, Math.min(bound, prevX + stepX));
        this.walkerPos.z = Math.max(-bound, Math.min(bound, prevZ + stepZ));

        const gTest = this.world.getGroundInfo(this.walkerPos.x, this.walkerPos.z);
        if (this.walkerGrounded && gTest.y - this.walkerPos.y > 0.58) {
          // Упёрлись в высокий борт/ступеньку — пробуем скользить вдоль осей
          const gOnlyX = this.world.getGroundInfo(this.walkerPos.x, prevZ);
          const gOnlyZ = this.world.getGroundInfo(prevX, this.walkerPos.z);
          if (gOnlyX.y - this.walkerPos.y <= 0.58) {
            this.walkerPos.z = prevZ;
            this.walkerVelZ = 0;
          } else if (gOnlyZ.y - this.walkerPos.y <= 0.58) {
            this.walkerPos.x = prevX;
            this.walkerVelX = 0;
          } else {
            this.walkerPos.x = prevX;
            this.walkerPos.z = prevZ;
          }
        }
        this._resolveWalkerCollisions(hasSidecar, trafficObstacles, remoteColliders);
      }

      const gUnder = this.world.getGroundInfo(this.walkerPos.x, this.walkerPos.z);
      this.walkerSurface = gUnder.surface;

      if (!this.walkerGrounded || this.walkerPos.y > gUnder.y + 0.04) {
        this.walkerVelY -= 18.5 * dt;
        this.walkerPos.y += this.walkerVelY * dt;
        if (this.walkerPos.y <= gUnder.y) {
          if (this.walkerVelY < -3.0 && this.audio && this.audio.playFootstep) {
            this.audio.playFootstep(this.walkerSurface, true);
          }
          this.walkerPos.y = gUnder.y;
          this.walkerVelY = 0;
          this.walkerGrounded = true;
        }
      } else {
        this.walkerPos.y = gUnder.y;
        this.walkerVelY = 0;
        this.walkerGrounded = true;
      }

      if (this.walkerSpeed > 0.25 && this.walkerGrounded) {
        const stepAdvance = (this.walkerSpeed * dt) * (wantsSprint ? 3.55 : 4.65);
        this.walkerWalkPhase += stepAdvance;
        this.walkerStepAccum += stepAdvance;
        if (this.walkerStepAccum >= Math.PI) {
          this.walkerStepAccum -= Math.PI;
          if (this.audio && this.audio.playFootstep) {
            this.audio.playFootstep(this.walkerSurface, wantsSprint);
          }
        }
      } else if (this.walkerSpeed <= 0.25) {
        this.walkerStepAccum = Math.PI * 0.65;
      }

      // Выхлоп и звук заведённого стоящего мотоцикла с затуханием по расстоянию
      this.emitParticles(dt, bikeRig, 0, false, 0, engineRunning, st);
      const distToBike = Math.hypot(this.walkerPos.x - this.pos.x, this.walkerPos.z - this.pos.z);
      this.audio.update(
        engineRunning ? this.rpmNorm : 0,
        0,
        0,
        this.walkerSurface,
        false,
        false,
        {
          cpgHealth: st.cpgHealth,
          oilMl: st.oilMl,
          twoStroke: isTwoStroke,
          stalled: !engineRunning,
          distance: distToBike,
          onFoot: true
        }
      );
    }

    _resolveWalkerCollisions(hasSidecar, trafficObstacles, remoteColliders) {
      const rWalk = 0.34;
      const cols = this.world.colliders;
      if (cols) {
        for (let i = 0; i < cols.length; i++) {
          const hit = this._pushOutCircleBox(this.walkerPos.x, this.walkerPos.z, rWalk, cols[i]);
          if (hit) {
            this.walkerPos.x += hit.dx;
            this.walkerPos.z += hit.dz;
          }
        }
      }

      // Коллизия с собственным припаркованным мотоциклом
      const fwdX = -Math.sin(this.yaw);
      const fwdZ = -Math.cos(this.yaw);
      const rightX = Math.cos(this.yaw);
      const rightZ = -Math.sin(this.yaw);
      const bikeProbes = [
        { x: this.pos.x + fwdX * 0.54, z: this.pos.z + fwdZ * 0.54, r: 0.36 },
        { x: this.pos.x, z: this.pos.z, r: 0.42 },
        { x: this.pos.x - fwdX * 0.54, z: this.pos.z - fwdZ * 0.54, r: 0.36 }
      ];
      if (hasSidecar) {
        bikeProbes.push({ x: this.pos.x + rightX * 0.78 - fwdX * 0.16, z: this.pos.z + rightZ * 0.78 - fwdZ * 0.16, r: 0.50 });
      }
      for (let p = 0; p < bikeProbes.length; p++) {
        const bp = bikeProbes[p];
        const dx = this.walkerPos.x - bp.x;
        const dz = this.walkerPos.z - bp.z;
        const minD = rWalk + bp.r;
        const dSq = dx * dx + dz * dz;
        if (dSq < minD * minD && dSq > 1e-6) {
          const d = Math.sqrt(dSq);
          this.walkerPos.x += (dx / d) * (minD - d);
          this.walkerPos.z += (dz / d) * (minD - d);
        }
      }

      if (trafficObstacles) {
        for (let i = 0; i < trafficObstacles.length; i++) {
          const car = trafficObstacles[i];
          const dx = this.walkerPos.x - car.x;
          const dz = this.walkerPos.z - car.z;
          const minD = rWalk + car.radius + 0.35;
          const dSq = dx * dx + dz * dz;
          if (dSq < minD * minD && dSq > 1e-6) {
            const d = Math.sqrt(dSq);
            this.walkerPos.x += (dx / d) * (minD - d);
            this.walkerPos.z += (dz / d) * (minD - d);
            car.pauseTimer = 1.6;
          }
        }
      }

      if (remoteColliders) {
        const list = Array.isArray(remoteColliders) ? remoteColliders : [remoteColliders];
        for (let i = 0; i < list.length; i++) {
          const rc = list[i];
          if (!rc) continue;
          const dx = this.walkerPos.x - rc.x;
          const dz = this.walkerPos.z - rc.z;
          const minD = rWalk + rc.r;
          const dSq = dx * dx + dz * dz;
          if (dSq < minD * minD && dSq > 1e-6) {
            const d = Math.sqrt(dSq);
            this.walkerPos.x += (dx / d) * (minD - d) * 0.6;
            this.walkerPos.z += (dz / d) * (minD - d) * 0.6;
          }
        }
      }
    }

    resolveCollisions(spec, trafficObstacles, remoteColliders) {
      const colliders = this.world.colliders;
      const rightX = Math.cos(this.yaw);
      const rightZ = -Math.sin(this.yaw);
      const fwdX = -Math.sin(this.yaw);
      const fwdZ = -Math.cos(this.yaw);

      // Многосферная коллизия вдоль всей длины мотоцикла (перед, центр, зад + коляска Урала)
      const useSidecarProbe = this.isSidecarActive(spec);
      const probes = [
        { offX: fwdX * 0.54, offZ: fwdZ * 0.54, r: 0.44 },
        { offX: 0, offZ: 0, r: 0.54 },
        { offX: -fwdX * 0.54, offZ: -fwdZ * 0.54, r: 0.44 }
      ];
      if (useSidecarProbe) {
        probes.push({ offX: rightX * 0.78 - fwdX * 0.16, offZ: rightZ * 0.78 - fwdZ * 0.16, r: 0.58 });
      }

      let hitAny = false;
      let hitHard = false;
      let maxHeadDot = 0;
      const preSpeed = this.speed;

      for (let p = 0; p < probes.length; p++) {
        const probe = probes[p];
        const rad = probe.r;

        for (let i = 0; i < colliders.length; i++) {
          const px = this.pos.x + probe.offX;
          const pz = this.pos.z + probe.offZ;
          const hit = this._pushOutCircleBox(px, pz, rad, colliders[i]);
          if (hit) {
            this.pos.x += hit.dx;
            this.pos.z += hit.dz;
            const headDot = Math.abs(hit.nx * fwdX + hit.nz * fwdZ);
            if (headDot > maxHeadDot) maxHeadDot = headDot;
            hitAny = true;
          }
        }

        if (trafficObstacles) {
          for (let i = 0; i < trafficObstacles.length; i++) {
            const car = trafficObstacles[i];
            const px = this.pos.x + probe.offX;
            const pz = this.pos.z + probe.offZ;
            const dx = px - car.x;
            const dz = pz - car.z;
            const minDist = rad + car.radius + 0.45;
            const distSq = dx * dx + dz * dz;
            if (distSq < minDist * minDist && distSq > 1e-6) {
              const dist = Math.sqrt(distSq);
              const push = minDist - dist;
              this.pos.x += (dx / dist) * push;
              this.pos.z += (dz / dist) * push;
              car.pauseTimer = 1.6;
              hitHard = true;
              if (Math.abs(this.speed) > 3) {
                this.audio.playBump(Math.min(1, Math.abs(this.speed) / 20));
              }
              this.speed *= -0.25;
            }
          }
        }

        if (remoteColliders) {
          const list = Array.isArray(remoteColliders) ? remoteColliders : [remoteColliders];
          for (let rIdx = 0; rIdx < list.length; rIdx++) {
            const rc = list[rIdx];
            if (!rc) continue;
            const px = this.pos.x + probe.offX;
            const pz = this.pos.z + probe.offZ;
            const dx = px - rc.x;
            const dz = pz - rc.z;
            const minDist = rad + rc.r;
            const distSq = dx * dx + dz * dz;
            if (distSq < minDist * minDist && distSq > 1e-6) {
              const dist = Math.sqrt(distSq);
              const push = (minDist - dist) * 0.55;
              this.pos.x += (dx / dist) * push;
              this.pos.z += (dz / dist) * push;
              if (Math.abs(this.speed) > 4) {
                this.audio.playBump(Math.min(0.65, Math.abs(this.speed) / 28));
              }
              this.speed *= 0.72;
            }
          }
        }
      }

      if (hitAny) {
        hitHard = maxHeadDot > 0.35;
        if (Math.abs(this.speed) > 3.5) {
          this.audio.playBump(Math.min(1, Math.abs(this.speed) / 22));
        }
        if (hitHard) {
          this.speed = -Math.sign(preSpeed || 1) * Math.min(2.6, Math.abs(preSpeed) * 0.22);
        } else {
          this.speed *= 0.62;
        }
      }
      return { hitHard, impactSpeed: preSpeed };
    }

    emitParticles(dt, bikeRig, throttle, handbrake, speedKmh, engineRunning, bikeState) {
      if (!bikeRig) return;
      const st = bikeState || this.getBikeState();
      const is2T = !!this.bikeSpec.twoStroke;

      // Дымок выхлопа зависит от пропорции масла в смеси (много масла = густой дым, мало = почти нет дыма)
      if (engineRunning) {
        this.exhaustTimer += dt;
        let exRate = is2T ? (throttle ? 0.05 : 0.095) : 0.16;
        let smokeScale = 0.11;
        let smokeLife = 0.40;
        let smokeGrow = 1.6;
        let smokeOpacity = 0.32;
        let smokeColor = is2T ? 0xc8d2dc : 0xdad8d2;
        let slowFade = false;

        if (is2T) {
          if (st.oilMl >= 42) {
            // Перелив масла: плотный, медленно рассеивающийся бело-сизый шлейф!
            const over = Math.min(1, (st.oilMl - 42) / 58); // 0..1 при 42..100 мл
            exRate = (throttle ? 0.028 : 0.052) * (1 - over * 0.38);
            smokeScale = 0.22 + over * 0.30;
            smokeLife = 2.4 + over * 3.8;
            smokeGrow = 3.2 + over * 4.4;
            smokeOpacity = 0.48 + over * 0.32;
            smokeColor = 0xe2eaf2;
            slowFade = true;
          } else if (st.oilMl < 22) {
            // Недолив масла: дыма почти нет
            const under = Math.max(0.15, st.oilMl / 22);
            exRate = (throttle ? 0.09 : 0.16) / under;
            smokeScale = 0.075;
            smokeLife = 0.26;
            smokeOpacity = 0.16;
          }
        }

        if (this.exhaustTimer >= exRate && bikeRig.exhaustTips && bikeRig.exhaustTips.length > 0) {
          this.exhaustTimer = 0;
          bikeRig.root.updateMatrixWorld(true);
          const backX = Math.sin(this.yaw);
          const backZ = Math.cos(this.yaw);
          if (!this._tmpTipVec) this._tmpTipVec = new THREE.Vector3();

          const puffsPerTip = (is2T && st.oilMl >= 62) ? 2 : 1;
          for (let i = 0; i < bikeRig.exhaustTips.length; i++) {
            const tip = bikeRig.exhaustTips[i];
            if (tip.isObject3D) {
              tip.getWorldPosition(this._tmpTipVec);
            } else {
              this._tmpTipVec.copy(tip).applyMatrix4(bikeRig.chassis.matrixWorld);
            }
            for (let k = 0; k < puffsPerTip; k++) {
              this.particles.spawn(
                this._tmpTipVec.x + backX * (0.05 + k * 0.08) + (Math.random() - 0.5) * 0.08,
                this._tmpTipVec.y + (Math.random() - 0.5) * 0.06,
                this._tmpTipVec.z + backZ * (0.05 + k * 0.08) + (Math.random() - 0.5) * 0.08,
                backX * (1.7 + k * 0.6) + (Math.random() - 0.5) * 0.55,
                0.28 + Math.random() * 0.28,
                backZ * (1.7 + k * 0.6) + (Math.random() - 0.5) * 0.55,
                smokeColor,
                smokeScale * (k > 0 ? 1.15 : 1),
                smokeLife,
                smokeGrow,
                smokeOpacity,
                slowFade
              );
            }
          }
        }

        // Дымок перегрева прямо от цилиндра при сильном износе ЦПГ (< 45%)
        if (is2T && st.cpgHealth < 45) {
          this.heatSmokeTimer += dt;
          const hRate = st.cpgHealth < 15 ? 0.11 : 0.24;
          if (this.heatSmokeTimer >= hRate) {
            this.heatSmokeTimer = 0;
            this.particles.spawn(
              this.pos.x + (Math.random() - 0.5) * 0.12,
              this.pos.y + 0.68,
              this.pos.z + (Math.random() - 0.5) * 0.12,
              (Math.random() - 0.5) * 0.4,
              1.1 + Math.random() * 0.5,
              (Math.random() - 0.5) * 0.4,
              0x4b4e54,
              0.14,
              0.65,
              1.8,
              0.42
            );
          }
        }
      }

      // Пыль, дым от резины и следы пробуксовки из-под заднего колеса
      const spin = this.wheelSpinNorm || 0;
      if (!this.airborne && this.rearGrounded && spin > 0.14) {
        const backX = Math.sin(this.yaw + this.driftSlip);
        const backZ = Math.cos(this.yaw + this.driftSlip);
        const rightX = Math.cos(this.yaw + this.driftSlip);
        const rightZ = -Math.sin(this.yaw + this.driftSlip);
        const contactX = this.pos.x + backX * 0.68;
        const contactZ = this.pos.z + backZ * 0.68;

        this.spinSmokeTimer += dt;
        const smokeInterval = Math.max(0.018, 0.062 - spin * 0.042);
        if (this.spinSmokeTimer >= smokeInterval) {
          this.spinSmokeTimer = 0;
          if (this.surface === 'dirt' || this.surface === 'grass' || this.surface === 'sand') {
            const dirtCol = this.surface === 'sand' ? 0xd9c28f : (this.surface === 'grass' ? 0x6b6744 : 0x7a5b3a);
            this.particles.spawn(
              contactX + (Math.random() - 0.5) * 0.14,
              this.pos.y + 0.14,
              contactZ + (Math.random() - 0.5) * 0.14,
              backX * (2.8 + spin * 4.2) + (Math.random() - 0.5) * 1.4,
              1.1 + Math.random() * (1.2 + spin * 1.4),
              backZ * (2.8 + spin * 4.2) + (Math.random() - 0.5) * 1.4,
              dirtCol,
              0.42 + spin * 0.25,
              0.52,
              2.1
            );
          } else if (this.surface === 'water') {
            this.particles.spawn(
              contactX + (Math.random() - 0.5) * 0.14,
              this.pos.y + 0.18,
              contactZ + (Math.random() - 0.5) * 0.14,
              backX * (2.6 + spin * 3.8) + (Math.random() - 0.5) * 1.6,
              1.8 + Math.random() * 1.6,
              backZ * (2.6 + spin * 3.8) + (Math.random() - 0.5) * 1.6,
              0xd4eefc,
              0.48,
              0.52,
              2.0
            );
          } else {
            const puffCount = this.isBurnout ? 3 : 1;
            for (let s = 0; s < puffCount; s++) {
              const smokeCol = (s % 2 === 0)
                ? (this.isBurnout ? 0xb4bcc6 : 0xaeb6c0)
                : (this.isBurnout ? 0x9aa2ad : 0x9ea5af);
              this.particles.spawn(
                contactX + backX * (0.1 + s * 0.12) + rightX * (Math.random() - 0.5) * 0.22,
                this.pos.y + 0.14 + Math.random() * 0.10,
                contactZ + backZ * (0.1 + s * 0.12) + rightZ * (Math.random() - 0.5) * 0.22,
                backX * (1.6 + spin * 2.4) + (Math.random() - 0.5) * 1.1,
                0.65 + Math.random() * 0.85,
                backZ * (1.6 + spin * 2.4) + (Math.random() - 0.5) * 1.1,
                smokeCol,
                0.34 + spin * 0.24,
                1.15 + spin * 0.65,
                3.6,
                0.48 + spin * 0.16,
                true
              );
            }
          }
        }

        if (this.surface !== 'water') {
          const isLoose = (this.surface === 'dirt' || this.surface === 'grass' || this.surface === 'sand');
          const halfW = isLoose ? 0.088 : 0.072;
          const contactY = this.pos.y + 0.018;
          if (!this.skidChainActive || isLoose !== this.skidLastLoose) {
            this.skidChainActive = true;
            this.skidHasEdge = false;
            this.skidSpotDone = false;
            this.skidStillTime = 0;
            this.skidLastLoose = isLoose;
            this.skidLastX = contactX;
            this.skidLastY = contactY;
            this.skidLastZ = contactZ;
          } else {
            const dx = contactX - this.skidLastX;
            const dz = contactZ - this.skidLastZ;
            const dist = Math.hypot(dx, dz);
            if (dist > 4.0) {
              this.skidHasEdge = false;
              this.skidLastX = contactX;
              this.skidLastY = contactY;
              this.skidLastZ = contactZ;
            } else if (dist >= 0.14) {
              const nx = dz / dist;
              const nz = -dx / dist;
              const l1x = contactX + nx * halfW;
              const l1z = contactZ + nz * halfW;
              const r1x = contactX - nx * halfW;
              const r1z = contactZ - nz * halfW;

              if (!this.skidHasEdge) {
                this.skidL0x = this.skidLastX + nx * halfW;
                this.skidL0y = this.skidLastY;
                this.skidL0z = this.skidLastZ + nz * halfW;
                this.skidR0x = this.skidLastX - nx * halfW;
                this.skidR0y = this.skidLastY;
                this.skidR0z = this.skidLastZ - nz * halfW;
              } else {
                const prevEx = this.skidL0x - this.skidR0x;
                const prevEz = this.skidL0z - this.skidR0z;
                if (prevEx * (l1x - r1x) + prevEz * (l1z - r1z) < 0) {
                  this.skidL0x = this.skidLastX + nx * halfW;
                  this.skidL0y = this.skidLastY;
                  this.skidL0z = this.skidLastZ + nz * halfW;
                  this.skidR0x = this.skidLastX - nx * halfW;
                  this.skidR0y = this.skidLastY;
                  this.skidR0z = this.skidLastZ - nz * halfW;
                }
              }

              this.particles.addSkidQuad(
                this.skidL0x, this.skidL0y, this.skidL0z,
                this.skidR0x, this.skidR0y, this.skidR0z,
                l1x, contactY, l1z,
                r1x, contactY, r1z,
                isLoose
              );

              this.skidL0x = l1x; this.skidL0y = contactY; this.skidL0z = l1z;
              this.skidR0x = r1x; this.skidR0y = contactY; this.skidR0z = r1z;
              this.skidLastX = contactX; this.skidLastY = contactY; this.skidLastZ = contactZ;
              this.skidHasEdge = true;
              this.skidSpotDone = true;
              this.skidStillTime = 0;
            } else if (this.isBurnout && !this.skidSpotDone) {
              this.skidStillTime += dt;
              if (this.skidStillTime >= 0.14) {
                this.particles.addSkidMark(
                  contactX + backX * 0.06,
                  this.pos.y,
                  contactZ + backZ * 0.06,
                  this.yaw + this.driftSlip,
                  isLoose,
                  0.38
                );
                this.skidSpotDone = true;
              }
            }
          }
        } else {
          this.skidChainActive = false;
          this.skidHasEdge = false;
        }
      } else {
        this.skidChainActive = false;
        this.skidHasEdge = false;
        this.skidSpotDone = false;
        this.skidStillTime = 0;
      }

      this.dustTimer += dt;
      if (!this.airborne && speedKmh > 12 && this.dustTimer >= 0.05) {
        this.dustTimer = 0;
        const backX = Math.sin(this.yaw);
        const backZ = Math.cos(this.yaw);
        if (this.surface === 'dirt' || this.surface === 'sand' || this.surface === 'grass') {
          const dustCol = this.surface === 'sand' ? 0xd9c28f : 0x9c8260;
          this.particles.spawn(
            this.pos.x + backX * 0.85,
            this.pos.y + 0.18,
            this.pos.z + backZ * 0.85,
            (Math.random() - 0.5) * 1.4,
            0.9 + Math.random() * 0.8,
            (Math.random() - 0.5) * 1.4,
            dustCol,
            0.55,
            0.65,
            2.4
          );
        } else if (this.surface === 'water') {
          this.particles.spawn(
            this.pos.x + backX * 0.6,
            this.pos.y + 0.25,
            this.pos.z + backZ * 0.6,
            (Math.random() - 0.5) * 2.4,
            2.2 + Math.random() * 1.2,
            (Math.random() - 0.5) * 2.4,
            0xcde8f5,
            0.48,
            0.48,
            1.8
          );
        } else if (handbrake && speedKmh > 25) {
          this.particles.spawn(
            this.pos.x + backX * 0.8,
            this.pos.y + 0.15,
            this.pos.z + backZ * 0.8,
            (Math.random() - 0.5) * 1.0,
            0.6,
            (Math.random() - 0.5) * 1.0,
            0x9e9e9e,
            0.5,
            0.5,
            2.0
          );
        }
      }
    }
  }

  window.SovietMoto.ParticleSystem = ParticleSystem;
  window.SovietMoto.MotoPhysics = MotoPhysics;
})();
