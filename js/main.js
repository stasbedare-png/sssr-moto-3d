(function () {
  window.SovietMoto = window.SovietMoto || {};

  const TIME_PRESETS = {
    morning: {
      short: 'Утро',
      label: 'Утро • 07:15',
      sky: 0xd9a77e,
      fog: 0xd8b18c,
      sunColor: 0xffcfa0,
      sunIntensity: 1.45,
      hemiSky: 0xffd9b5,
      hemiGround: 0x3b4432,
      hemiIntensity: 0.72,
      sunPos: [140, 62, -110],
      isNight: false
    },
    day: {
      short: 'День',
      label: 'День • 14:30',
      sky: 0x82b8d9,
      fog: 0x99c4dc,
      sunColor: 0xfff5e0,
      sunIntensity: 1.7,
      hemiSky: 0xaad4f5,
      hemiGround: 0x455436,
      hemiIntensity: 0.78,
      sunPos: [95, 165, 70],
      isNight: false
    },
    sunset: {
      short: 'Закат',
      label: 'Закат • 20:10',
      sky: 0xc26e53,
      fog: 0xb66c58,
      sunColor: 0xff8b4a,
      sunIntensity: 1.3,
      hemiSky: 0xe38d6d,
      hemiGround: 0x2f2826,
      hemiIntensity: 0.62,
      sunPos: [-160, 38, 90],
      isNight: false
    },
    night: {
      short: 'Ночь',
      label: 'Ночь • 23:45',
      sky: 0x0c1322,
      fog: 0x101829,
      sunColor: 0x6b84b8,
      sunIntensity: 0.36,
      hemiSky: 0x243454,
      hemiGround: 0x111518,
      hemiIntensity: 0.38,
      sunPos: [-80, 120, -60],
      isNight: true
    }
  };

  const WEATHER_PRESETS = {
    clear: {
      label: 'Ясно',
      cloudTintDay: null,
      cloudTintNight: null,
      tintLerp: 0,
      fogMul: 1.0,
      sunMul: 1.0,
      hemiMul: 1.0,
      rain: false
    },
    cloudy: {
      label: 'Пасмурно',
      cloudTintDay: 0x7e8a94,
      cloudTintNight: 0x141b26,
      tintLerp: 0.56,
      fogMul: 1.65,
      sunMul: 0.46,
      hemiMul: 0.88,
      rain: false
    },
    rain: {
      label: 'Дождь',
      cloudTintDay: 0x57636e,
      cloudTintNight: 0x0f151f,
      tintLerp: 0.74,
      fogMul: 2.35,
      sunMul: 0.30,
      hemiMul: 0.78,
      rain: true
    },
    fog: {
      label: 'Туман',
      cloudTintDay: 0xbac4ca,
      cloudTintNight: 0x1c2533,
      tintLerp: 0.82,
      fogMul: 5.8,
      sunMul: 0.42,
      hemiMul: 0.90,
      rain: false
    }
  };

  const TIME_ORDER = ['morning', 'day', 'sunset', 'night'];
  const WEATHER_ORDER = ['clear', 'cloudy', 'rain', 'fog'];
  const CAMERA_MODES = [
    'Дальняя камера',
    'Ближняя камера',
    'Вид от 1-го лица (Мышь / Q,E — головой, V — курсор)',
    'Осмотр 3/4'
  ];

  function showWebGLError(msg) {
    const el = document.getElementById('webgl-error');
    const txt = document.getElementById('webgl-error-text');
    if (el && txt) {
      txt.textContent = msg;
      el.style.display = 'flex';
    }
  }

  function boot() {
    if (typeof THREE === 'undefined') {
      showWebGLError('Библиотека Three.js не загружена (vendor/three.min.js).');
      return;
    }

    const canvas = document.getElementById('game-canvas');
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    } catch (err) {
      showWebGLError('Ваш браузер не поддерживает WebGL: ' + err.message);
      return;
    }

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(TIME_PRESETS.day.sky);
    scene.fog = new THREE.FogExp2(TIME_PRESETS.day.fog, 0.0018);

    function buildEnvMap(skyHex, horizonHex, groundHex) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      const skySphere = new THREE.Mesh(
        new THREE.SphereGeometry(20, 16, 12),
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          uniforms: {
            uSky: { value: new THREE.Color(skyHex) },
            uHorizon: { value: new THREE.Color(horizonHex) },
            uGround: { value: new THREE.Color(groundHex) }
          },
          vertexShader: 'varying vec3 vPos; void main() { vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
          fragmentShader: `
            varying vec3 vPos;
            uniform vec3 uSky;
            uniform vec3 uHorizon;
            uniform vec3 uGround;
            void main() {
              float h = normalize(vPos).y;
              vec3 col = h >= 0.0
                ? mix(uHorizon, uSky, pow(h, 0.55))
                : mix(uHorizon * 0.65, uGround, pow(-h, 0.5));
              gl_FragColor = vec4(col, 1.0);
            }
          `
        })
      );
      envScene.add(skySphere);
      const tex = pmrem.fromScene(envScene, 0.03).texture;
      pmrem.dispose();
      return tex;
    }

    const envDay = buildEnvMap(0x9bd0ff, 0xf2f6fa, 0x4f5a44);
    const envNight = buildEnvMap(0x1b2b48, 0x2c3c5a, 0x101418);
    scene.environment = envDay;

    const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.05, 1200);

    const hemiLight = new THREE.HemisphereLight(0xaad4f5, 0x455436, 0.78);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff5e0, 1.7);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 380;
    const d = 95;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    scene.add(sunLight.target);

    const textures = window.SovietMoto.createTextures(renderer);
    const world = window.SovietMoto.createWorld(scene, textures, 'test');
    const audio = new window.SovietMoto.MotoAudio();
    const particles = new window.SovietMoto.ParticleSystem(scene);
    const traffic = new window.SovietMoto.createTraffic(scene, world);
    traffic.setEnabled(world.getMapMode() === 'soviet');
    const physics = new window.SovietMoto.MotoPhysics(world, audio, particles);
    const multiplayer = new window.SovietMoto.MotoMultiplayer(scene, world, textures, audio, particles);

    // Звёздное небо
    const starPositions = [];
    for (let i = 0; i < 650; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.random() * Math.PI * 0.42;
      const rr = 650;
      starPositions.push(
        rr * Math.cos(th) * Math.cos(ph),
        rr * Math.sin(ph) + 20,
        rr * Math.sin(th) * Math.cos(ph)
      );
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xfff6dc, size: 1.6, transparent: true, opacity: 0 });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Маркер чекпоинта для гонки
    const cpGroup = new THREE.Group();
    const cpRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.2, 0.28, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0xffb830 })
    );
    cpRing.position.y = 4.2;
    const cpBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(3.6, 3.6, 26, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffd24a,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    cpBeam.position.y = 13;
    cpGroup.add(cpRing, cpBeam);
    cpGroup.visible = false;
    scene.add(cpGroup);

    // Конфигурация кастомизации мотоциклов и персонажа
    const bikeColors = {};
    const bikeRigs = {};
    window.SovietMoto.BIKE_SPECS.forEach((spec) => {
      const rig = window.SovietMoto.buildBikeMesh(spec, textures);
      rig.root.visible = false;
      scene.add(rig.root);
      bikeRigs[spec.id] = rig;
      bikeColors[spec.id] = {
        bikeHex: spec.color,
        frameHex: '#' + spec.frameColor.toString(16).padStart(6, '0')
      };
    });

    const riderConfig = {
      facialHair: 'clean',
      headgear: 'helmet',
      helmetColor: '#e8e2d3',
      goggles: 'aviator',
      jacketColor: '#362a22',
      scarf: 'none',
      pantsColor: '#262e38',
      bootsColor: '#1e1a18'
    };

    let currentBikeId = 'izh';
    let bikeRig = bikeRigs[currentBikeId];
    bikeRig.root.visible = true;
    physics.setBikeSpec(bikeRig.spec);

    let timeMode = 'day';
    let weatherMode = 'clear';
    let headlightOn = true;
    let cameraMode = 0;
    let highQuality = true;

    // Трёхмерные капли дождя вокруг камеры
    const RAIN_COUNT = 520;
    const rainPositions = new Float32Array(RAIN_COUNT * 6);
    for (let i = 0; i < RAIN_COUNT; i++) {
      const rx = (Math.random() - 0.5) * 34;
      const ry = Math.random() * 18;
      const rz = (Math.random() - 0.5) * 34;
      const idx = i * 6;
      rainPositions[idx] = rx;
      rainPositions[idx + 1] = ry;
      rainPositions[idx + 2] = rz;
      rainPositions[idx + 3] = rx - 0.12;
      rainPositions[idx + 4] = ry - 0.52;
      rainPositions[idx + 5] = rz - 0.08;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rainMat = new THREE.LineBasicMaterial({ color: 0xbcd4ea, transparent: true, opacity: 0.42 });
    const rainLines = new THREE.LineSegments(rainGeo, rainMat);
    rainLines.visible = false;
    rainLines.frustumCulled = false;
    scene.add(rainLines);
    const tmpTintCol = new THREE.Color();
    const tmpSkyCol = new THREE.Color();
    const tmpFogCol = new THREE.Color();

    const raceState = {
      active: false,
      index: 0,
      total: world.raceCheckpoints.length,
      elapsed: 0,
      best: null,
      target: world.raceCheckpoints[0]
    };

    let hud;

    function buildLocalIdentity() {
      const c = bikeColors[currentBikeId];
      const st = physics.getBikeState(currentBikeId);
      return {
        mapMode: world.getMapMode ? world.getMapMode() : 'test',
        bikeId: currentBikeId,
        bikeHex: c.bikeHex,
        frameHex: c.frameHex,
        riderConfig,
        uralHasSidecar: physics.uralHasSidecar,
        oilMl: st ? st.oilMl : 33,
        cpgHealth: st ? st.cpgHealth : 100
      };
    }

    function pushLocalOnlineState() {
      if (multiplayer) {
        multiplayer.sendHello(buildLocalIdentity());
      }
    }

    function applyCurrentAppearance() {
      const c = bikeColors[currentBikeId];
      bikeRig.applyAppearance(c.bikeHex, c.frameHex, riderConfig);
      pushLocalOnlineState();
    }

    function applyEnvironment(nextTime, nextWeather, opts) {
      const t = TIME_PRESETS[nextTime] ? nextTime : timeMode;
      const w = WEATHER_PRESETS[nextWeather] ? nextWeather : weatherMode;
      timeMode = t;
      weatherMode = w;

      const p = TIME_PRESETS[t];
      const wp = WEATHER_PRESETS[w];
      tmpSkyCol.setHex(p.sky);
      tmpFogCol.setHex(p.fog);

      if (wp.tintLerp > 0) {
        const tintHex = p.isNight ? wp.cloudTintNight : wp.cloudTintDay;
        tmpTintCol.setHex(tintHex);
        tmpSkyCol.lerp(tmpTintCol, wp.tintLerp);
        tmpFogCol.lerp(tmpTintCol, wp.tintLerp);
      }

      scene.background.copy(tmpSkyCol);
      scene.fog.color.copy(tmpFogCol);
      const isTest = world.getMapMode && world.getMapMode() === 'test';
      const baseFog = p.isNight ? (isTest ? 0.0014 : 0.0022) : (isTest ? 0.00075 : 0.0014);
      scene.fog.density = baseFog * wp.fogMul;

      sunLight.color.setHex(p.sunColor);
      sunLight.intensity = p.sunIntensity * wp.sunMul;
      hemiLight.color.setHex(p.hemiSky);
      hemiLight.groundColor.setHex(p.hemiGround);
      hemiLight.intensity = p.hemiIntensity * wp.hemiMul;
      starMat.opacity = (p.isNight && w === 'clear') ? 0.85 : 0;
      scene.environment = p.isNight ? envNight : envDay;

      rainLines.visible = !!wp.rain;
      physics.setWeather(w);

      world.nightLights.forEach((l) => {
        l.intensity = p.isNight ? 2.4 : 0;
      });
      world.emissiveMats.forEach((m) => {
        m.emissiveIntensity = p.isNight ? 0.95 : 0.04;
      });

      if (hud) {
        hud.setActiveTimeButton(t);
        hud.setActiveWeatherButton(w);
      }
      multiplayer.setLocalEnv(t, w);
      if (opts && opts.broadcast) {
        multiplayer.sendEnv(t, w);
      }
    }

    function applyTimeOfDay(mode, broadcast) {
      applyEnvironment(mode, weatherMode, { broadcast: !!broadcast });
    }

    function switchMapMode(nextMode) {
      const m = world.setMapMode(nextMode);
      traffic.setEnabled(m === 'soviet');
      raceState.active = false;
      raceState.total = world.raceCheckpoints.length;
      raceState.target = world.raceCheckpoints[0];
      cpGroup.visible = false;
      applyEnvironment(timeMode, weatherMode, { broadcast: false });
      if (m === 'test') {
        physics.teleport(0, 12, 0);
        hud.showToast('Тестовый полигон');
      } else {
        physics.teleport(0, 8, 0);
        hud.showToast('Советская карта');
      }
      hud.setActiveMapUI(m);
      pushLocalOnlineState();
    }

    function switchBike(bikeId) {
      if (!bikeRigs[bikeId]) return;
      bikeRig.root.visible = false;
      currentBikeId = bikeId;
      bikeRig = bikeRigs[bikeId];
      bikeRig.root.visible = true;
      physics.setBikeSpec(bikeRig.spec);
      if (bikeRig.setSidecarEnabled) bikeRig.setSidecarEnabled(physics.isSidecarActive());
      const bst = physics.getBikeState(bikeId);
      if (bikeRig.setDirtLevel) bikeRig.setDirtLevel(bst.dirt || 0);
      applyCurrentAppearance();
      hud.selectBikeCard(bikeId);
      const c = bikeColors[bikeId];
      hud.syncCustomizationUI(bikeId, c.bikeHex, c.frameHex, riderConfig, bst, bikeRig.spec.twoStroke, physics.uralHasSidecar);
      pushLocalOnlineState();
      hud.showToast('Мотоцикл: ' + bikeRig.spec.name);
    }

    function toggleRace() {
      raceState.active = !raceState.active;
      if (raceState.active) {
        raceState.index = 0;
        raceState.elapsed = 0;
        raceState.total = world.raceCheckpoints.length;
        raceState.target = world.raceCheckpoints[0];
        cpGroup.position.set(raceState.target.x, raceState.target.y, raceState.target.z);
        cpGroup.visible = true;
        hud.showToast('Заезд начат! Следуйте к жёлтому маяку');
      } else {
        cpGroup.visible = false;
        hud.showToast('Заезд отменён');
      }
    }

    hud = new window.SovietMoto.MotoHUD(world, {
      onSelectBike: (id) => switchBike(id),
      onBikeColorChange: (hex) => {
        bikeColors[currentBikeId].bikeHex = hex;
        applyCurrentAppearance();
      },
      onFrameColorChange: (hex) => {
        bikeColors[currentBikeId].frameHex = hex;
        applyCurrentAppearance();
      },
      onResetBikeColor: () => {
        const spec = bikeRig.spec;
        bikeColors[currentBikeId].bikeHex = spec.color;
        bikeColors[currentBikeId].frameHex = '#' + spec.frameColor.toString(16).padStart(6, '0');
        applyCurrentAppearance();
        return bikeColors[currentBikeId];
      },
      onRiderChange: (patch) => {
        Object.assign(riderConfig, patch);
        applyCurrentAppearance();
      },
      onOilChange: (ml) => {
        physics.setOilMixture(ml);
        pushLocalOnlineState();
      },
      onRefuel: (ml) => {
        physics.refuelCurrentBike(ml);
        pushLocalOnlineState();
        hud.showToast('Бак заправлен (' + (bikeRig.spec.twoStroke ? `смесь ${ml} мл/л` : 'АИ-76') + ')');
      },
      onDrainFuel: () => {
        physics.drainCurrentFuel();
        pushLocalOnlineState();
        hud.showToast('Бак слит (0%) — зажмите W, чтобы толкать за рога');
      },
      onRepairCpg: () => {
        physics.repairCpg();
        pushLocalOnlineState();
        hud.showToast('ЦПГ перебрана: ресурс 100%!');
      },
      onWashBike: () => {
        physics.washCurrentBike();
        if (bikeRig.setDirtLevel) bikeRig.setDirtLevel(0);
        hud.syncCustomizationUI(
          currentBikeId,
          bikeColors[currentBikeId].bikeHex,
          bikeColors[currentBikeId].frameHex,
          riderConfig,
          physics.getBikeState(currentBikeId),
          bikeRig.spec.twoStroke,
          physics.uralHasSidecar
        );
        hud.showToast('Мотоцикл отмыт до блеска!');
      },
      onToggleUralSidecar: (enabled) => {
        physics.setUralSidecar(enabled);
        if (bikeRig.setSidecarEnabled) bikeRig.setSidecarEnabled(physics.isSidecarActive());
        hud.syncCustomizationUI(
          currentBikeId,
          bikeColors[currentBikeId].bikeHex,
          bikeColors[currentBikeId].frameHex,
          riderConfig,
          physics.getBikeState(currentBikeId),
          bikeRig.spec.twoStroke,
          physics.uralHasSidecar
        );
        hud.showToast(enabled ? 'Коляска Урала установлена' : 'Коляска снята: Урал-одиночка');
        pushLocalOnlineState();
      },
      onOnlineNameChange: (name) => {
        multiplayer.setLocalName(name);
        pushLocalOnlineState();
      },
      onOnlineGetDefaultServerUrl: () => multiplayer.getDefaultServerUrl(),
      onOnlineJoinWs: (serverUrl, roomCode, create) => {
        pushLocalOnlineState();
        multiplayer.connectWsRoom({ serverUrl, roomCode, create });
      },
      onOnlineManualOffer: async () => {
        pushLocalOnlineState();
        return multiplayer.createManualInvite();
      },
      onOnlineManualAccept: async (token) => {
        pushLocalOnlineState();
        return multiplayer.acceptManualInvite(token);
      },
      onOnlineManualFinish: async (token) => {
        pushLocalOnlineState();
        await multiplayer.completeManualHandshake(token);
      },
      onOnlineDisconnect: () => {
        multiplayer.disconnect(false);
        hud.showToast('Отключено от сетевой игры');
      },
      onOnlineTeleportFriend: (pid) => {
        let targetPeer = null;
        if (pid !== undefined && multiplayer.peers.has(pid)) {
          targetPeer = multiplayer.peers.get(pid);
        } else {
          for (const p of multiplayer.peers.values()) {
            if (p.hasState) { targetPeer = p; break; }
          }
        }
        if (!multiplayer.isConnected() || !targetPeer || !targetPeer.hasState) {
          hud.showToast('Сначала дождитесь данных от игрока');
          return;
        }
        if (world.getMapMode() !== targetPeer.mapMode) {
          switchMapMode(targetPeer.mapMode);
        }
        const rt = targetPeer.cur;
        const ry = rt.yaw || 0;
        const sx = rt.x + Math.cos(ry) * 2.2;
        const sz = rt.z - Math.sin(ry) * 2.2;
        physics.teleport(sx, sz, ry);
        hud.showToast(`Перемещение к игроку ${targetPeer.name}`);
      },
      onDriveStart: () => {
        audio.init();
        if (!physics.engineStarted) {
          physics.triggerKickstart();
        }
      },
      onToggleRace: () => toggleRace(),
      onRecoverRoad: () => {
        physics.recoverToRoad();
        hud.showToast('Возврат на дорогу');
      },
      onToggleSound: () => {
        audio.init();
        audio.setEnabled(!audio.enabled);
        return audio.enabled;
      },
      onToggleQuality: () => {
        highQuality = !highQuality;
        renderer.shadowMap.enabled = highQuality;
        renderer.setPixelRatio(highQuality ? Math.min(window.devicePixelRatio || 1, 2) : 1);
        return highQuality;
      },
      onCycleTouchMode: () => cycleTouchMode(),
      onToggleFullscreen: () => toggleFullscreenAction(),
      onMenuVisibilityChange: (visible) => {
        if (visible) clearTouchInputs();
      },
      onSetMapMode: (mode) => switchMapMode(mode),
      onSetTime: (mode) => applyEnvironment(mode, weatherMode, { broadcast: true }),
      onSetWeather: (w) => applyEnvironment(timeMode, w, { broadcast: true }),
      onSendChat: (text) => {
        const safe = String(text || '').trim().slice(0, 140);
        if (!safe) return;
        hud.addChatMessage({ name: multiplayer.localName, text: safe });
        if (!multiplayer.sendChat(safe)) {
          hud.addChatMessage({ system: true, text: 'Вы не в сети — сообщение видно только вам' });
        }
      },
      onTeleport: (spawnId) => {
        const spawns = {
          test_start: [0, 12, 0],
          test_bumps: [-15, -4, 0],
          test_ramps: [0, -18, 0],
          test_table: [-32, -4, 0],
          test_moguls: [15, -4, 0],
          test_mud: [50, -4, 0],
          garage: [0, 8, 0],
          village: [0, -180, 0],
          industrial: [315, -210, 0.3],
          airfield: [-110, 287, Math.PI / 2],
          lake: [95, 185, -0.6]
        };
        if (spawnId.startsWith('test_') && world.getMapMode() !== 'test') {
          switchMapMode('test');
        } else if (!spawnId.startsWith('test_') && world.getMapMode() !== 'soviet') {
          switchMapMode('soviet');
        }
        const s = spawns[spawnId] || (world.getMapMode() === 'test' ? spawns.test_start : spawns.garage);
        physics.teleport(s[0], s[1], s[2]);
        hud.showToast('Перемещение выполнено');
      }
    });

    physics.onStunt = (airTime) => hud.showStunt(airTime);
    physics.onCrash = () => hud.showToast('Падение! Нажмите W или R для подъёма');
    physics.onPushStart = (seized) => hud.showToast(seized ? 'Клин мотора — тащим за рога' : 'Пустой бак — тащим за рога');
    physics.onSeize = () => hud.showToast('Клин ЦПГ! Нехватка масла — Меню [Tab]');
    physics.onEmptyFuel = () => hud.showToast('Кончился бензин — тащите [W] или Меню [Tab]');
    physics.onKickFail = (attempt, needed, cpgHealth) => {
      hud.showToast(`Износ ЦПГ ${Math.round(cpgHealth)}% (${attempt}/${needed})`);
    };
    physics.onKickStart = (ok) => multiplayer.sendKick(ok);
    physics.onGearShift = (dir) => multiplayer.sendShift(dir);

    multiplayer.onStatusChange = (snap) => hud.updateOnlineUI(snap);
    multiplayer.onToast = (txt) => hud.showToast(txt);
    multiplayer.onChat = (entry) => hud.addChatMessage(entry);
    multiplayer.onEnvSync = (env, senderName) => {
      if (!env) return;
      applyEnvironment(env.timeMode || timeMode, env.weatherMode || weatherMode, { broadcast: false });
      if (senderName) {
        const lbl = `${TIME_PRESETS[timeMode].short} • ${WEATHER_PRESETS[weatherMode].label}`;
        hud.addChatMessage({ system: true, text: `${senderName}: погода ${lbl}` });
      }
    };
    multiplayer.onPeerConnected = (roomCode, count) => {
      pushLocalOnlineState();
      if (roomCode && roomCode !== 'P2P') {
        const label = roomCode === 'main' ? 'Общий мир' : `комната ${roomCode}`;
        hud.addChatMessage({ system: true, text: `Подключено: ${label} (${count}/16)` });
      } else {
        hud.addChatMessage({ system: true, text: 'Соединение P2P установлено' });
      }
    };
    multiplayer.onPeerDisconnected = () => {
      hud.addChatMessage({ system: true, text: 'Вы отключились от сервера' });
    };
    hud.updateOnlineUI(multiplayer.getStatusSnapshot());
    pushLocalOnlineState();

    // Свободный осмотр мышью / пальцем вокруг мотоцикла и вращение головой от 1-го лица
    let dragOrbitActive = false;
    let camPointerId = null;
    let dragLastX = 0;
    let dragLastY = 0;
    let orbitYawOffset = 0;
    let orbitPitchOffset = 0;
    let orbitZoomOffset = 0;
    let headYawTarget = 0;
    let headPitchTarget = 0;
    let headYaw = 0;
    let headPitch = 0;

    function resetHeadLook() {
      headYawTarget = 0;
      headPitchTarget = 0;
    }

    function releasePointerLock() {
      try {
        if (document.pointerLockElement === canvas && document.exitPointerLock) {
          document.exitPointerLock();
        }
      } catch (err) {
        // Игнорируем ограничения sandbox/headless
      }
    }

    function toggleFirstPersonPointerLock() {
      if (cameraMode !== 2 || hud.isGarageVisible()) return;
      try {
        if (document.pointerLockElement === canvas) {
          releasePointerLock();
          hud.showToast('Курсор освобождён');
        } else if (canvas.requestPointerLock) {
          const res = canvas.requestPointerLock();
          if (res && typeof res.catch === 'function') res.catch(() => {});
          hud.showToast('Свободный взгляд мышью (Esc / V — выход)');
        }
      } catch (err) {
        // Игнорируем ограничения sandbox/headless
      }
    }

    canvas.addEventListener('contextmenu', (e) => {
      if (cameraMode === 2 && !hud.isGarageVisible()) e.preventDefault();
    });
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0 && !(e.button === 2 && cameraMode === 2 && !hud.isGarageVisible())) {
        return;
      }
      if (camPointerId === null) {
        dragOrbitActive = true;
        camPointerId = e.pointerId;
        dragLastX = e.clientX;
        dragLastY = e.clientY;
      }
    });
    canvas.addEventListener('dblclick', () => {
      if (cameraMode === 2 && !hud.isGarageVisible()) {
        toggleFirstPersonPointerLock();
      }
    });
    canvas.addEventListener('wheel', (e) => {
      if (!hud.isGarageVisible()) return;
      orbitZoomOffset = Math.max(-0.9, Math.min(1.4, orbitZoomOffset + Math.sign(e.deltaY) * 0.16));
    }, { passive: true });
    window.addEventListener('pointermove', (e) => {
      const lockedFp = (document.pointerLockElement === canvas && cameraMode === 2 && !hud.isGarageVisible());
      if (!lockedFp && (!dragOrbitActive || e.pointerId !== camPointerId)) return;

      const dx = lockedFp ? (e.movementX || 0) : (e.clientX - dragLastX);
      const dy = lockedFp ? (e.movementY || 0) : (e.clientY - dragLastY);
      dragLastX = e.clientX;
      dragLastY = e.clientY;

      if (cameraMode === 2 && !hud.isGarageVisible()) {
        headYawTarget = Math.max(-2.35, Math.min(2.35, headYawTarget - dx * 0.0065));
        headPitchTarget = Math.max(-0.72, Math.min(0.68, headPitchTarget - dy * 0.0055));
      } else {
        orbitYawOffset -= dx * 0.008;
        orbitPitchOffset = Math.max(-0.3, Math.min(0.65, orbitPitchOffset + dy * 0.005));
      }
    });
    const endCamDrag = (e) => {
      if (camPointerId === null || e.pointerId === camPointerId) {
        dragOrbitActive = false;
        camPointerId = null;
      }
    };
    window.addEventListener('pointerup', endCamDrag);
    window.addEventListener('pointercancel', endCamDrag);

    // Пинч двумя пальцами по холсту для зума в меню предпросмотра
    let pinchStartDist = 0;
    let pinchStartZoom = 0;
    canvas.addEventListener('touchstart', (e) => {
      if (hud.isGarageVisible() && e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchStartDist = Math.hypot(dx, dy);
        pinchStartZoom = orbitZoomOffset;
      }
    }, { passive: true });
    canvas.addEventListener('touchmove', (e) => {
      if (hud.isGarageVisible() && e.touches.length === 2 && pinchStartDist > 10) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const d = Math.hypot(dx, dy);
        orbitZoomOffset = Math.max(-0.9, Math.min(1.4, pinchStartZoom - (d - pinchStartDist) * 0.006));
      }
    }, { passive: true });

    const keyInput = {
      up: false, down: false, left: false, right: false, space: false, shift: false,
      lookLeft: false, lookRight: false
    };
    const touchInput = {
      up: false, down: false, left: false, right: false, space: false, boost: false
    };
    const input = {
      up: false, down: false, left: false, right: false, space: false, shift: false,
      lookLeft: false, lookRight: false
    };

    function syncCombinedInput() {
      input.up = keyInput.up || touchInput.up || touchInput.boost;
      input.down = keyInput.down || touchInput.down;
      input.left = keyInput.left || touchInput.left;
      input.right = keyInput.right || touchInput.right;
      input.space = keyInput.space || touchInput.space;
      input.shift = keyInput.shift || touchInput.boost;
      input.lookLeft = keyInput.lookLeft;
      input.lookRight = keyInput.lookRight;
    }

    function cycleCameraMode() {
      cameraMode = (cameraMode + 1) % CAMERA_MODES.length;
      orbitYawOffset = 0;
      orbitPitchOffset = 0;
      resetHeadLook();
      if (cameraMode !== 2) releasePointerLock();
    }

    function toggleHeadlightAction() {
      headlightOn = !headlightOn;
    }

    function triggerHornAction() {
      audio.init();
      audio.playHorn();
      multiplayer.sendHorn();
    }

    function triggerKickOrStopAction() {
      audio.init();
      if (physics.engineStarted) {
        if (Math.abs(physics.speed) < 2.2) {
          physics.toggleEngine();
        } else {
          hud.showToast('Остановитесь, чтобы заглушить');
        }
      } else {
        physics.triggerKickstart();
      }
    }

    // Режим сенсорного управления для телефонов и планшетов
    let touchPref = 'auto'; // auto | on | off
    let seenTouch = false;

    function isTouchDeviceDetected() {
      return seenTouch ||
        ('ontouchstart' in window) ||
        ((navigator.maxTouchPoints || 0) > 0) ||
        !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    }

    function updateTouchModeClass() {
      const enabled = touchPref === 'on' ? true : (touchPref === 'off' ? false : isTouchDeviceDetected());
      document.body.classList.toggle('touch-mode', enabled);
      return enabled;
    }

    function cycleTouchMode() {
      const order = ['auto', 'on', 'off'];
      touchPref = order[(order.indexOf(touchPref) + 1) % order.length];
      const on = updateTouchModeClass();
      if (!on) clearTouchInputs();
      return touchPref;
    }

    const activeTouchPointers = new Map(); // pointerId -> { key, zone }
    const steerPadEl = document.getElementById('touch-steer-pad');
    const gasPadEl = document.getElementById('touch-gas-pad');
    const touchKeyButtons = document.querySelectorAll('.touch-btn[data-key]');

    function recomputeTouchInput() {
      touchInput.up = false;
      touchInput.down = false;
      touchInput.left = false;
      touchInput.right = false;
      touchInput.space = false;
      touchInput.boost = false;

      for (const entry of activeTouchPointers.values()) {
        if (entry.key && Object.prototype.hasOwnProperty.call(touchInput, entry.key)) {
          touchInput[entry.key] = true;
        }
      }

      for (let i = 0; i < touchKeyButtons.length; i++) {
        const b = touchKeyButtons[i];
        b.classList.toggle('active', !!touchInput[b.dataset.key]);
      }
      syncCombinedInput();
    }

    function clearTouchInputs() {
      activeTouchPointers.clear();
      recomputeTouchInput();
    }

    for (let i = 0; i < touchKeyButtons.length; i++) {
      const btn = touchKeyButtons[i];
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        audio.init();
        const key = btn.dataset.key;
        const zone = (key === 'left' || key === 'right') ? 'steer' : ((key === 'up' || key === 'boost') ? 'gas' : 'aux');
        activeTouchPointers.set(e.pointerId, { key, zone });
        recomputeTouchInput();
      });
    }

    window.addEventListener('pointermove', (e) => {
      const entry = activeTouchPointers.get(e.pointerId);
      if (!entry) return;
      if (entry.zone === 'steer' && steerPadEl) {
        const rect = steerPadEl.getBoundingClientRect();
        if (e.clientY >= rect.top - 50 && e.clientY <= rect.bottom + 50 &&
            e.clientX >= rect.left - 50 && e.clientX <= rect.right + 50) {
          entry.key = e.clientX < (rect.left + rect.width * 0.5) ? 'left' : 'right';
          recomputeTouchInput();
        }
      } else if (entry.zone === 'gas' && gasPadEl) {
        const boostBtn = document.getElementById('tc-boost');
        if (boostBtn) {
          const bRect = boostBtn.getBoundingClientRect();
          entry.key = e.clientY <= bRect.bottom + 4 ? 'boost' : 'up';
          recomputeTouchInput();
        }
      }
    });

    const releaseTouchPointer = (e) => {
      if (activeTouchPointers.has(e.pointerId)) {
        activeTouchPointers.delete(e.pointerId);
        recomputeTouchInput();
      }
    };
    window.addEventListener('pointerup', releaseTouchPointer);
    window.addEventListener('pointercancel', releaseTouchPointer);

    const bindActionTap = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        el.classList.add('active');
        setTimeout(() => el.classList.remove('active'), 140);
        fn();
      });
    };
    bindActionTap('tc-kick', triggerKickOrStopAction);
    bindActionTap('tc-light', toggleHeadlightAction);
    bindActionTap('tc-cam', cycleCameraMode);
    bindActionTap('tc-horn', triggerHornAction);
    bindActionTap('tc-recover', () => {
      physics.recoverToRoad();
      hud.showToast('Возврат на дорогу');
    });

    window.addEventListener('touchstart', () => {
      if (!seenTouch) {
        seenTouch = true;
        updateTouchModeClass();
      }
    }, { passive: true, once: true });
    updateTouchModeClass();

    window.addEventListener('blur', () => {
      Object.keys(keyInput).forEach((k) => { keyInput[k] = false; });
      clearTouchInputs();
    });

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      const tgt = e.target;
      const typingInField = tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA');
      if (typingInField) {
        if (code === 'Escape') {
          tgt.blur();
          if (tgt.id === 'chat-input') hud.closeChat();
          else hud.toggleGarage();
        }
        return;
      }

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(code)) {
        e.preventDefault();
      }

      if (code === 'Tab' || code === 'Escape') {
        if (hud.isChatOpen()) {
          hud.closeChat();
          return;
        }
        releasePointerLock();
        hud.toggleGarage();
        return;
      }

      if (code === 'KeyY' && !e.repeat && !hud.isGarageVisible()) {
        e.preventDefault();
        hud.openChat();
        return;
      }

      if (hud.isGarageVisible() && code === 'Enter') {
        hud.setGarageVisible(false);
        audio.init();
        if (!physics.engineStarted) {
          physics.triggerKickstart();
        }
        return;
      }

      if (code === 'KeyW' || code === 'ArrowUp') { keyInput.up = true; audio.init(); }
      if (code === 'KeyS' || code === 'ArrowDown') { keyInput.down = true; audio.init(); }
      if (code === 'KeyA' || code === 'ArrowLeft') keyInput.left = true;
      if (code === 'KeyD' || code === 'ArrowRight') keyInput.right = true;
      if (code === 'KeyQ') keyInput.lookLeft = true;
      if (code === 'KeyE') keyInput.lookRight = true;
      if (code === 'Space') keyInput.space = true;
      if (code === 'ShiftLeft' || code === 'ShiftRight') keyInput.shift = true;
      syncCombinedInput();

      if (!e.repeat) {
        if (code === 'Digit1') switchBike('izh');
        if (code === 'Digit2') switchBike('ural');
        if (code === 'Digit3') switchBike('jawa');
        if (code === 'Digit4') switchBike('voskhod');
        if (code === 'KeyC') cycleCameraMode();
        if (code === 'KeyV' && cameraMode === 2 && !hud.isGarageVisible()) {
          if (document.pointerLockElement === canvas) {
            releasePointerLock();
            resetHeadLook();
          } else if (Math.abs(headYawTarget) > 0.04 || Math.abs(headPitchTarget) > 0.04) {
            resetHeadLook();
          } else {
            toggleFirstPersonPointerLock();
          }
        }
        if (code === 'KeyL') toggleHeadlightAction();
        if (code === 'KeyH') triggerHornAction();
        if (code === 'KeyT') {
          const nextIdx = (TIME_ORDER.indexOf(timeMode) + 1) % TIME_ORDER.length;
          const nextMode = TIME_ORDER[nextIdx];
          applyEnvironment(nextMode, weatherMode, { broadcast: true });
        }
        if (code === 'KeyR') {
          if (physics.fallen) {
            physics.recoverFromFall();
          } else {
            physics.recoverToRoad();
            hud.showToast('Возврат на дорогу');
          }
        }
        if (code === 'KeyF') {
          toggleRace();
        }
        if (code === 'KeyM') {
          switchMapMode(world.getMapMode() === 'test' ? 'soviet' : 'test');
        }
        if (code === 'KeyK') triggerKickOrStopAction();
        if (code === 'KeyG' && activeServiceZone && !hud.isGarageVisible()) {
          confirmServiceZoneAction();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') keyInput.up = false;
      if (code === 'KeyS' || code === 'ArrowDown') keyInput.down = false;
      if (code === 'KeyA' || code === 'ArrowLeft') keyInput.left = false;
      if (code === 'KeyD' || code === 'ArrowRight') keyInput.right = false;
      if (code === 'KeyQ') keyInput.lookLeft = false;
      if (code === 'KeyE') keyInput.lookRight = false;
      if (code === 'Space') keyInput.space = false;
      if (code === 'ShiftLeft' || code === 'ShiftRight') keyInput.shift = false;
      syncCombinedInput();
    });

    function handleViewportResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      updateTouchModeClass();
    }

    function isFullscreenActive() {
      return !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
    }

    function toggleFullscreenAction() {
      const el = document.documentElement;
      const on = isFullscreenActive();
      if (!on) {
        const req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
        if (!req) {
          hud.showToast('На iPhone добавьте сайт на экран «Домой» через меню «Поделиться»');
          return;
        }
        try {
          const p = el.requestFullscreen
            ? el.requestFullscreen({ navigationUI: 'hide' })
            : req.call(el);
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              hud.showToast('Браузер не разрешил полноэкранный режим');
            });
          }
        } catch (err) {
          hud.showToast('Не удалось открыть полноэкранный режим');
        }
      } else {
        const exit = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
        if (exit) {
          try {
            const p = exit.call(document);
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } catch (err) {}
        }
      }
    }

    const onFullscreenChanged = () => {
      hud.syncFullscreenUI(isFullscreenActive());
      handleViewportResize();
    };
    document.addEventListener('fullscreenchange', onFullscreenChanged);
    document.addEventListener('webkitfullscreenchange', onFullscreenChanged);
    window.addEventListener('resize', handleViewportResize);

    applyEnvironment('day', 'clear', { broadcast: false });
    physics.teleport(0, 12, 0);
    applyCurrentAppearance();
    hud.setActiveMapUI('test');
    hud.syncCustomizationUI(
      currentBikeId,
      bikeColors[currentBikeId].bikeHex,
      bikeColors[currentBikeId].frameHex,
      riderConfig,
      physics.getBikeState(currentBikeId),
      bikeRig.spec.twoStroke,
      physics.uralHasSidecar
    );

    // Автоматический вход на общий сервер при запуске (если известен URL сервера)
    const defaultServerUrl = multiplayer.getDefaultServerUrl();
    if (defaultServerUrl) {
      multiplayer.connectWsRoom({ serverUrl: defaultServerUrl, roomCode: 'main', create: false });
    }

    const camPos = new THREE.Vector3(-2.6, 1.7, 9.0);
    const camLook = new THREE.Vector3(0, 0.9, 12);
    let lastTime = performance.now();
    let menuSpinTime = 0;
    let activeServiceZone = null;
    const zoneActionBtn = document.getElementById('zone-action-btn');

    function confirmServiceZoneAction() {
      if (!activeServiceZone) return;
      if (activeServiceZone.id === 'azs') {
        physics.refuelCurrentBike();
        pushLocalOnlineState();
        hud.showToast('АЗС-76: Залит полный бак с вашей смесью!');
      } else if (activeServiceZone.id === 'garage') {
        physics.repairCpg();
        physics.refuelCurrentBike();
        pushLocalOnlineState();
        hud.showToast('ГСК «Сигнал»: ЦПГ восстановлена и бак заправлен!');
      }
    }

    if (zoneActionBtn) {
      zoneActionBtn.addEventListener('click', (e) => {
        e.preventDefault();
        confirmServiceZoneAction();
      });
    }

    window.SovietMoto.state = {
      physics,
      world,
      multiplayer,
      hud,
      switchBike,
      switchMapMode,
      applyTimeOfDay,
      applyEnvironment,
      getEnvironment: () => ({ timeMode, weatherMode }),
      getCameraMode: () => cameraMode
    };

    const upVec = new THREE.Vector3(0, 1, 0);
    const tmpCamDir = new THREE.Vector3();
    const tmpCamRight = new THREE.Vector3();
    const tmpFpEye = new THREE.Vector3();

    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const isNight = TIME_PRESETS[timeMode].isNight;
      const inMenu = hud.isGarageVisible();
      const curMapMode = world.getMapMode ? world.getMapMode() : 'test';
      traffic.update(dt, isNight, physics.pos);

      if (!inMenu) {
        const remoteCols = multiplayer.getRemoteColliders(curMapMode);
        physics.update(dt, input, bikeRig, traffic.getObstacles(), remoteCols);
      } else {
        menuSpinTime += dt;
        const hasSc = physics.isSidecarActive();
        const standLean = hasSc ? 0 : 0.068;
        bikeRig.root.position.set(physics.pos.x, physics.pos.y, physics.pos.z);
        bikeRig.root.rotation.y = physics.yaw;
        bikeRig.chassis.position.y = 0;
        bikeRig.chassis.rotation.set(0, 0, standLean, 'YXZ');
        bikeRig.forkGroup.rotation.y = 0;
        if (bikeRig.updateSuspension) {
          bikeRig.updateSuspension(0, 0, 0);
        }
        if (bikeRig.setSidecarEnabled) {
          bikeRig.setSidecarEnabled(hasSc);
        }
        if (bikeRig.setDirtLevel) {
          bikeRig.setDirtLevel(physics.getBikeState().dirt || 0);
        }
        if (bikeRig.updateThrottle) {
          bikeRig.updateThrottle(0);
        }
        if (bikeRig.updateShiftControls) {
          bikeRig.updateShiftControls(0, 0, 0);
        }
        if (bikeRig.updateKickstarter) {
          bikeRig.updateKickstarter(0);
        }
        if (bikeRig.updateRiderPose) {
          bikeRig.updateRiderPose(0, standLean, 0, dt, true, {
            standBlend: 1,
            footGroundDeltaY: 0.30 * Math.sin(standLean),
            walkPhase: 0,
            shiftProgress: 0,
            shiftDir: 0,
            kickProgress: 0,
            pitchAngle: 0
          });
        }
        if (bikeRig.updateMudflaps) {
          bikeRig.updateMudflaps(0, dt, world.getMapMode() === 'test' ? 'test_grid' : 'asphalt', 0);
        }
        audio.update(0.12, 0, 0, 'asphalt', false, false, { stalled: true });
      }

      if (bikeRig.updateInstruments) {
        const curKmh = inMenu ? 0 : Math.abs(physics.speed) * 3.6;
        bikeRig.updateInstruments(curKmh, physics.rpmNorm, physics.gear, headlightOn, isNight, !inMenu && physics.engineRunning);
      }

      particles.update(dt);

      bikeRig.headlightSpot.intensity = headlightOn ? (isNight ? 4.8 : 1.6) : 0;
      if (bikeRig.setHeadlightState) {
        bikeRig.setHeadlightState(headlightOn, isNight);
      } else {
        bikeRig.headlightLensMat.emissiveIntensity = headlightOn ? 1.5 : 0.1;
      }

      const sp = TIME_PRESETS[timeMode].sunPos;
      sunLight.position.set(physics.pos.x + sp[0], physics.pos.y + sp[1], physics.pos.z + sp[2]);
      sunLight.target.position.copy(physics.pos);

      const isSovietMap = (world.getMapMode && world.getMapMode() === 'soviet');

      // Интерактивные маркеры у АЗС №76 и Гаражного кооператива ГСК «Сигнал»
      activeServiceZone = null;
      if (isSovietMap && world.serviceZones) {
        const zones = world.serviceZones;
        for (let i = 0; i < zones.length; i++) {
          const zn = zones[i];
          if (zn.beaconMesh) {
            zn.beaconMesh.rotation.y += dt * 1.6;
            zn.beaconMesh.position.y = zn.baseY + 0.95 + Math.sin(now * 0.003 + i) * 0.14;
          }
          if (!inMenu && Math.hypot(physics.pos.x - zn.x, physics.pos.z - zn.z) <= zn.radius) {
            activeServiceZone = zn;
          }
        }
      }
      if (zoneActionBtn) {
        if (activeServiceZone && !inMenu) {
          zoneActionBtn.style.display = 'block';
          zoneActionBtn.classList.toggle('garage-zone', activeServiceZone.id === 'garage');
          zoneActionBtn.textContent = activeServiceZone.id === 'azs'
            ? '⛽ АЗС-76: Заправить бак [G]'
            : '🔧 ГСК «Сигнал»: Ремонт ЦПГ + Бак [G]';
        } else {
          zoneActionBtn.style.display = 'none';
        }
      }

      if (raceState.active) {
        if (!inMenu) raceState.elapsed += dt;
        cpRing.rotation.y += dt * 1.8;
        const cp = raceState.target;
        if (Math.hypot(physics.pos.x - cp.x, physics.pos.z - cp.z) < 7.5) {
          audio.playCheckpoint();
          raceState.index++;
          if (raceState.index >= raceState.total) {
            const finishTime = raceState.elapsed;
            if (!raceState.best || finishTime < raceState.best) {
              raceState.best = finishTime;
              hud.showToast(`ФИНИШ! Новый рекорд: ${finishTime.toFixed(1)} с!`);
            } else {
              hud.showToast(`ФИНИШ! Время: ${finishTime.toFixed(1)} с`);
            }
            raceState.active = false;
            cpGroup.visible = false;
          } else {
            raceState.target = world.raceCheckpoints[raceState.index];
            cpGroup.position.set(raceState.target.x, raceState.target.y, raceState.target.z);
          }
        }
      }

      const isFirstPerson = (!inMenu && cameraMode === 2);
      bikeRig.riderGroup.visible = true;
      if (bikeRig.setFirstPerson) bikeRig.setFirstPerson(isFirstPerson);

      const speedKmh = Math.abs(physics.speed) * 3.6;
      const portraitFovBoost = camera.aspect < 1 ? Math.min(20, (1 - camera.aspect) * 32) : 0;
      const fwdX = -Math.sin(physics.yaw);
      const fwdZ = -Math.cos(physics.yaw);
      const rightX = Math.cos(physics.yaw);
      const rightZ = -Math.sin(physics.yaw);

      if (inMenu) {
        // Живой 3D-предпросмотр справа от панели меню (при вкладке «Персонаж» камера приближается к водителю!)
        const isRiderTab = hud.getActiveTab() === 'rider';
        const previewYaw = physics.yaw + (isRiderTab ? 2.55 : 2.25) + (dragOrbitActive ? 0 : Math.sin(menuSpinTime * 0.35) * 0.22) + orbitYawOffset;
        const vFwdX = -Math.sin(previewYaw);
        const vFwdZ = -Math.cos(previewYaw);
        const dist = (isRiderTab ? 2.42 : 3.30) + orbitZoomOffset;
        const height = (isRiderTab ? 1.56 : 1.48) + orbitPitchOffset * 2.2;
        const lookY = isRiderTab ? 1.08 : 0.88;

        camera.fov += (54 + portraitFovBoost - camera.fov) * 0.1;
        camera.updateProjectionMatrix();

        const desiredX = physics.pos.x - vFwdX * dist;
        const desiredZ = physics.pos.z - vFwdZ * dist;
        const gCam = world.getGroundInfo(desiredX, desiredZ).y;
        const desiredY = Math.max(gCam + 0.7, physics.pos.y + height);

        const baseLook = new THREE.Vector3(physics.pos.x, physics.pos.y + lookY, physics.pos.z);
        tmpCamDir.copy(baseLook).sub(new THREE.Vector3(desiredX, desiredY, desiredZ)).normalize();
        tmpCamRight.crossVectors(tmpCamDir, upVec).normalize();

        // Смещаем взгляд чуть влево на широком экране, чтобы мотоцикл и пилот были по центру правой половины
        const shiftLeft = window.innerWidth >= 860 ? (isRiderTab ? 0.68 : 0.92) : 0;
        const targetLook = baseLook.clone().addScaledVector(tmpCamRight, -shiftLeft);

        camPos.lerp(new THREE.Vector3(desiredX, desiredY, desiredZ), Math.min(1, dt * 8));
        camLook.lerp(targetLook, Math.min(1, dt * 10));
        camera.position.copy(camPos);
        camera.lookAt(camLook);
      } else if (cameraMode === 2) {
        const targetFov = 88 + Math.min(12, portraitFovBoost * 0.6) + Math.min(8, speedKmh / 14);
        camera.fov += (targetFov - camera.fov) * 0.1;
        camera.updateProjectionMatrix();

        const keyHeadYaw = ((input.lookLeft ? 1 : 0) - (input.lookRight ? 1 : 0)) * 1.55;
        const desiredHeadYaw = Math.max(-2.4, Math.min(2.4, headYawTarget + keyHeadYaw));
        headYaw += (desiredHeadYaw - headYaw) * Math.min(1, dt * 18);
        headPitch += (headPitchTarget - headPitch) * Math.min(1, dt * 18);

        if (bikeRig.eyeAnchor) {
          bikeRig.root.updateMatrixWorld(true);
          bikeRig.eyeAnchor.getWorldPosition(tmpFpEye);
        } else {
          tmpFpEye.set(
            physics.pos.x - fwdX * 0.13 - Math.sin(physics.leanAngle) * 0.28 * rightX,
            physics.pos.y + 1.39,
            physics.pos.z - fwdZ * 0.13 - Math.sin(physics.leanAngle) * 0.28 * rightZ
          );
        }
        const eyeGround = world.getGroundInfo(tmpFpEye.x, tmpFpEye.z).y;
        tmpFpEye.y = Math.max(eyeGround + 0.7, tmpFpEye.y);

        const lookYaw = physics.yaw + physics.steerAngle * 0.22 + headYaw;
        const lookPitch = Math.max(-0.98, Math.min(0.85, -0.27 + physics.pitchAngle * 0.55 + headPitch));
        const cosP = Math.cos(lookPitch);
        const dirX = -Math.sin(lookYaw) * cosP;
        const dirY = Math.sin(lookPitch);
        const dirZ = -Math.cos(lookYaw) * cosP;

        camera.position.copy(tmpFpEye);
        camera.lookAt(tmpFpEye.x + dirX * 10, tmpFpEye.y + dirY * 10, tmpFpEye.z + dirZ * 10);
      } else {
        let dist = 5.6;
        let height = 2.55;
        let baseAngle = 0;
        let lookUp = 1.05;
        if (cameraMode === 1) {
          dist = 4.15;
          height = 2.05;
        } else if (cameraMode === 3) {
          dist = 3.25;
          height = 1.45;
          baseAngle = 2.35;
          lookUp = 0.85;
        }

        const viewYaw = physics.yaw + baseAngle + orbitYawOffset;
        const viewFwdX = -Math.sin(viewYaw);
        const viewFwdZ = -Math.cos(viewYaw);

        const targetFov = 60 + portraitFovBoost + Math.min(16, speedKmh / 8.5);
        camera.fov += (targetFov - camera.fov) * 0.08;
        camera.updateProjectionMatrix();

        const desiredX = physics.pos.x - viewFwdX * dist;
        const desiredZ = physics.pos.z - viewFwdZ * dist;
        const groundAtCam = world.getGroundInfo(desiredX, desiredZ).y;
        const desiredY = Math.max(groundAtCam + 0.75, physics.pos.y + height + orbitPitchOffset * 2.5);

        camPos.lerp(new THREE.Vector3(desiredX, desiredY, desiredZ), Math.min(1, dt * 9.5));
        const camGroundNow = world.getGroundInfo(camPos.x, camPos.z).y;
        if (camPos.y < camGroundNow + 0.65) {
          camPos.y = camGroundNow + 0.65;
        }
        const targetLook = new THREE.Vector3(
          physics.pos.x + fwdX * (cameraMode === 3 ? 0.1 : 2.2),
          physics.pos.y + lookUp,
          physics.pos.z + fwdZ * (cameraMode === 3 ? 0.1 : 2.2)
        );
        camLook.lerp(targetLook, Math.min(1, dt * 11));

        camera.position.copy(camPos);
        camera.lookAt(camLook);
      }

      if (rainLines.visible) {
        rainLines.position.set(camera.position.x, Math.max(0, camera.position.y - 4), camera.position.z);
        const posAttr = rainGeo.getAttribute('position');
        const arr = posAttr.array;
        const dropDy = 24 * dt;
        const windDx = -3.4 * dt;
        for (let i = 0; i < RAIN_COUNT; i++) {
          const idx = i * 6;
          arr[idx] += windDx;
          arr[idx + 1] -= dropDy;
          arr[idx + 3] += windDx;
          arr[idx + 4] -= dropDy;
          if (arr[idx + 1] < -2) {
            const rx = (Math.random() - 0.5) * 34;
            const ry = 14 + Math.random() * 6;
            const rz = (Math.random() - 0.5) * 34;
            arr[idx] = rx;
            arr[idx + 1] = ry;
            arr[idx + 2] = rz;
            arr[idx + 3] = rx - 0.12;
            arr[idx + 4] = ry - 0.52;
            arr[idx + 5] = rz - 0.08;
          }
        }
        posAttr.needsUpdate = true;
      }

      multiplayer.update(
        dt,
        physics,
        headlightOn,
        !inMenu && !!(input.down || input.space),
        isNight,
        curMapMode
      );

      const envHudLabel = `${TIME_PRESETS[timeMode].short} • ${WEATHER_PRESETS[weatherMode].label}`;
      hud.update(
        dt,
        physics,
        headlightOn,
        envHudLabel,
        traffic.getObstacles(),
        raceState,
        multiplayer.getRemoteMinimapInfo(curMapMode)
      );
      renderer.render(scene, camera);
    }

    requestAnimationFrame(animate);
  }

  window.addEventListener('DOMContentLoaded', boot);
})();
