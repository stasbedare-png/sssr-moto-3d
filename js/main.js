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
    'Осмотр 3/4',
    'Свободная камера (WASD — полёт, E/Пробел — вверх, Q/Ctrl — вниз, Мышь/V — обзор, Колесо — скорость)'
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
        frameHex: '#' + spec.frameColor.toString(16).padStart(6, '0'),
        rimHex: '#' + (spec.rimBlack ? spec.frameColor : 0xeaf0f6).toString(16).padStart(6, '0')
      };
    });

    // Выставочные экземпляры новых мопедов на подиумах внутри Мотосалона (на обеих картах)
    const showcaseRigs = [];
    if (world.showroomDisplay) {
      const displayOrder = ['alpha', 'farmer', 'pilot'];
      const mountDisplayRow = (spots, targetGroup) => {
        if (!spots || !targetGroup) return;
        spots.forEach((spot, idx) => {
          const dispId = displayOrder[idx % displayOrder.length];
          const dispSpec = window.SovietMoto.BIKE_SPECS.find((s) => s.id === dispId);
          if (!dispSpec) return;
          const dispRig = window.SovietMoto.buildBikeMesh(dispSpec, textures);
          if (dispRig.riderGroup) dispRig.riderGroup.visible = false;
          if (dispRig.headlightSpot && dispRig.headlightSpot.parent) {
            dispRig.headlightSpot.parent.remove(dispRig.headlightSpot);
          }
          dispRig.setHeadlightState(false, false);
          dispRig.root.position.set(spot.x, spot.y, spot.z);
          dispRig.root.rotation.y = spot.rotY;
          targetGroup.add(dispRig.root);
          showcaseRigs.push(dispRig);
        });
      };
      mountDisplayRow(world.showroomDisplay.soviet, world.worldGroup);
      mountDisplayRow(world.showroomDisplay.test, world.testGroup);
    }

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

    const walkerRig = window.SovietMoto.createWalkerRig(textures, riderConfig);
    walkerRig.root.visible = false;
    scene.add(walkerRig.root);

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
      const bst = physics.getBikeState(currentBikeId);
      bikeRig.applyAppearance(c.bikeHex, c.frameHex, riderConfig, c.rimHex);
      if (bikeRig.applyTuning && bst) {
        bikeRig.applyTuning(bst.tuning);
      }
      walkerRig.applyAppearance(riderConfig);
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
      syncWalkControlsUI();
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
      if (bikeRig.setKickstand) bikeRig.setKickstand(physics.onFoot ? physics.kickstandBlend : 0);
      if (bikeRig.riderGroup) bikeRig.riderGroup.visible = !physics.onFoot;
      const bst = physics.getBikeState(bikeId);
      if (bikeRig.setDirtLevel) bikeRig.setDirtLevel(bst.dirt || 0);
      applyCurrentAppearance();
      hud.selectBikeCard(bikeId);
      const c = bikeColors[bikeId];
      hud.syncCustomizationUI(bikeId, c.bikeHex, c.frameHex, riderConfig, bst, bikeRig.spec.twoStroke, physics.uralHasSidecar, c.rimHex);
      pushLocalOnlineState();
      hud.showToast('Мотоцикл: ' + bikeRig.spec.name);
    }

    function toggleIgnitionAction() {
      audio.init();
      const on = physics.toggleIgnition();
      hud.showToast(on ? '🔑 Зажигание включено' : '🔑 Зажигание выключено');
      return on;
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

    let snapWorkshopCam = false;

    hud = new window.SovietMoto.MotoHUD(world, {
      onSelectBike: (id) => switchBike(id),
      onToggleIgnition: () => toggleIgnitionAction(),
      onBikeColorChange: (hex) => {
        if (!hud.isWorkshopVisible()) return;
        bikeColors[currentBikeId].bikeHex = hex;
        applyCurrentAppearance();
        hud.syncWorkshopUI(currentBikeId, bikeColors[currentBikeId].bikeHex, bikeColors[currentBikeId].frameHex, bikeColors[currentBikeId].rimHex, physics.getBikeState(currentBikeId), physics.uralHasSidecar);
      },
      onFrameColorChange: (hex) => {
        if (!hud.isWorkshopVisible()) return;
        bikeColors[currentBikeId].frameHex = hex;
        applyCurrentAppearance();
        hud.syncWorkshopUI(currentBikeId, bikeColors[currentBikeId].bikeHex, bikeColors[currentBikeId].frameHex, bikeColors[currentBikeId].rimHex, physics.getBikeState(currentBikeId), physics.uralHasSidecar);
      },
      onRimColorChange: (hex) => {
        if (!hud.isWorkshopVisible()) return;
        bikeColors[currentBikeId].rimHex = hex;
        applyCurrentAppearance();
        hud.syncWorkshopUI(currentBikeId, bikeColors[currentBikeId].bikeHex, bikeColors[currentBikeId].frameHex, bikeColors[currentBikeId].rimHex, physics.getBikeState(currentBikeId), physics.uralHasSidecar);
      },
      onResetBikeColor: () => {
        if (!hud.isWorkshopVisible()) return bikeColors[currentBikeId];
        const spec = bikeRig.spec;
        bikeColors[currentBikeId].bikeHex = spec.color;
        bikeColors[currentBikeId].frameHex = '#' + spec.frameColor.toString(16).padStart(6, '0');
        bikeColors[currentBikeId].rimHex = '#' + (spec.rimBlack ? spec.frameColor : 0xeaf0f6).toString(16).padStart(6, '0');
        applyCurrentAppearance();
        if (audio.playGarageWrench) audio.playGarageWrench();
        return bikeColors[currentBikeId];
      },
      onTuningChange: (patch) => {
        if (!hud.isWorkshopVisible()) return;
        physics.setBikeTuning(patch, currentBikeId);
        if (audio.playGarageWrench) audio.playGarageWrench();
        applyCurrentAppearance();
        const c = bikeColors[currentBikeId];
        hud.syncWorkshopUI(currentBikeId, c.bikeHex, c.frameHex, c.rimHex, physics.getBikeState(currentBikeId), physics.uralHasSidecar);
      },
      onResetTuning: () => {
        if (!hud.isWorkshopVisible()) return;
        physics.setBikeTuning({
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
          crashBars: !!bikeRig.spec.hasCrashBars
        }, currentBikeId);
        if (audio.playGarageWrench) audio.playGarageWrench();
        applyCurrentAppearance();
        const c = bikeColors[currentBikeId];
        hud.syncWorkshopUI(currentBikeId, c.bikeHex, c.frameHex, c.rimHex, physics.getBikeState(currentBikeId), physics.uralHasSidecar);
        hud.showToast('Детали и тюнинг сброшены к заводским');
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
        if (!hud.isWorkshopVisible()) return;
        physics.repairCpg();
        pushLocalOnlineState();
        hud.showToast('ЦПГ перебрана: ресурс 100%!');
      },
      onWashBike: () => {
        if (!hud.isWorkshopVisible()) return;
        physics.washCurrentBike();
        if (bikeRig.setDirtLevel) bikeRig.setDirtLevel(0);
        hud.syncCustomizationUI(
          currentBikeId,
          bikeColors[currentBikeId].bikeHex,
          bikeColors[currentBikeId].frameHex,
          riderConfig,
          physics.getBikeState(currentBikeId),
          bikeRig.spec.twoStroke,
          physics.uralHasSidecar,
          bikeColors[currentBikeId].rimHex
        );
        hud.showToast('Мотоцикл отмыт до блеска!');
      },
      onToggleUralSidecar: (enabled) => {
        if (!hud.isWorkshopVisible()) return;
        physics.setUralSidecar(enabled);
        if (bikeRig.setSidecarEnabled) bikeRig.setSidecarEnabled(physics.isSidecarActive());
        hud.syncCustomizationUI(
          currentBikeId,
          bikeColors[currentBikeId].bikeHex,
          bikeColors[currentBikeId].frameHex,
          riderConfig,
          physics.getBikeState(currentBikeId),
          bikeRig.spec.twoStroke,
          physics.uralHasSidecar,
          bikeColors[currentBikeId].rimHex
        );
        if (audio.playGarageWrench) audio.playGarageWrench();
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
        const ry = (rt.onFoot ? rt.wyaw : rt.yaw) || 0;
        const tx = rt.onFoot ? rt.wx : rt.x;
        const tz = rt.onFoot ? rt.wz : rt.z;
        const sx = tx + Math.cos(ry) * 2.2;
        const sz = tz - Math.sin(ry) * 2.2;
        physics.teleport(sx, sz, ry);
        syncWalkControlsUI();
        hud.showToast(`Перемещение к игроку ${targetPeer.name}`);
      },
      onDriveStart: () => {
        audio.init();
        if (physics.onFoot) {
          physics.mountBike(true);
          syncWalkControlsUI();
        }
        if (!physics.ignitionOn) {
          hud.showToast('🔑 Поверните ключ зажигания [I] или кликните по замку, затем [K]');
        } else if (!physics.engineStarted) {
          physics.triggerKickstart();
        }
      },
      onToggleRace: () => toggleRace(),
      onRecoverRoad: () => {
        if (physics.onFoot) {
          toggleWalkModeAction(true);
          return;
        }
        physics.recoverToRoad();
        syncWalkControlsUI();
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
      onWorkshopVisibilityChange: (visible) => {
        if (visible) {
          clearTouchInputs();
          orbitYawOffset = 0;
          orbitPitchOffset = 0;
          orbitZoomOffset = 0;
          snapWorkshopCam = true;
        } else {
          orbitYawOffset = 0;
          orbitPitchOffset = 0;
          orbitZoomOffset = 0;
        }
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
          test_garage: [-15.5, 14, Math.PI * 0.5],
          test_showroom: [11, 12, -Math.PI * 0.5],
          test_bumps: [-15, -4, 0],
          test_ramps: [0, -18, 0],
          test_table: [-32, -4, 0],
          test_moguls: [15, -4, 0],
          test_mud: [50, -4, 0],
          garage: [-15.5, 6.4, Math.PI * 0.5],
          showroom: [8.5, 0, -Math.PI * 0.5],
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
        syncWalkControlsUI();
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
    physics.onIgnitionOff = () => hud.showToast('🔑 Включите зажигание [I] или кликните по замку!');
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

    // Свободный осмотр мышью / пальцем вокруг мотоцикла, вращение головой и клик по замку зажигания
    let dragOrbitActive = false;
    let camPointerId = null;
    let dragLastX = 0;
    let dragLastY = 0;
    let dragTravelDist = 0;
    const clickRaycaster = new THREE.Raycaster();
    const clickNdc = new THREE.Vector2();
    let orbitYawOffset = 0;
    let orbitPitchOffset = 0;
    let orbitZoomOffset = 0;
    let headYawTarget = 0;
    let headPitchTarget = 0;
    let headYaw = 0;
    let headPitch = 0;
    let preFreeCameraMode = 0;
    let freeCamYaw = 0;
    let freeCamPitch = -0.22;
    let freeCamSpeed = 5.5;
    const freeCamPos = new THREE.Vector3();
    let walkCamYaw = 0;
    let lastWalkOrbitAt = -10000;

    function resetHeadLook() {
      headYawTarget = 0;
      headPitchTarget = 0;
    }

    function initFreeCamera() {
      const anchor = physics.onFoot ? physics.walkerPos : physics.pos;
      const baseYaw = physics.onFoot ? walkCamYaw : physics.yaw;
      const lookTarget = new THREE.Vector3(anchor.x, anchor.y + (physics.onFoot ? 1.15 : 0.58), anchor.z);
      if (cameraMode === 2) {
        const fX = -Math.sin(baseYaw);
        const fZ = -Math.cos(baseYaw);
        const rX = Math.cos(baseYaw);
        const rZ = -Math.sin(baseYaw);
        freeCamPos.set(
          anchor.x + rX * 1.65 - fX * 1.15,
          anchor.y + 1.05,
          anchor.z + rZ * 1.65 - fZ * 1.15
        );
      } else {
        freeCamPos.copy(camera.position);
      }
      const dx = lookTarget.x - freeCamPos.x;
      const dy = lookTarget.y - freeCamPos.y;
      const dz = lookTarget.z - freeCamPos.z;
      const horiz = Math.max(0.01, Math.hypot(dx, dz));
      freeCamYaw = Math.atan2(-dx, -dz);
      freeCamPitch = Math.max(-1.45, Math.min(1.45, Math.atan2(dy, horiz)));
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
      if ((cameraMode !== 2 && cameraMode !== 4) || hud.isAnyModalVisible()) return;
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

    function tryInteractDashboardLock(e) {
      if (hud.isAnyModalVisible() || !bikeRig || !bikeRig.ignitionHitTargets || !bikeRig.ignitionHitTargets.length) {
        return false;
      }
      if (document.pointerLockElement === canvas) {
        clickNdc.set(0, 0);
      } else {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return false;
        clickNdc.set(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
      }
      clickRaycaster.setFromCamera(clickNdc, camera);
      const hits = clickRaycaster.intersectObjects(bikeRig.ignitionHitTargets, false);
      if (hits && hits.length > 0 && hits[0].distance <= 2.4) {
        toggleIgnitionAction();
        return true;
      }
      return false;
    }

    canvas.addEventListener('contextmenu', (e) => {
      if ((cameraMode === 2 || cameraMode === 4) && !hud.isAnyModalVisible()) e.preventDefault();
    });
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0 && !(e.button === 2 && (cameraMode === 2 || cameraMode === 4) && !hud.isAnyModalVisible())) {
        return;
      }
      if (camPointerId === null) {
        dragOrbitActive = true;
        camPointerId = e.pointerId;
        dragLastX = e.clientX;
        dragLastY = e.clientY;
        dragTravelDist = 0;
      }
    });
    canvas.addEventListener('dblclick', () => {
      if ((cameraMode === 2 || cameraMode === 4) && !hud.isAnyModalVisible()) {
        toggleFirstPersonPointerLock();
      }
    });
    canvas.addEventListener('wheel', (e) => {
      if (hud.isAnyModalVisible()) {
        orbitZoomOffset = Math.max(-0.95, Math.min(1.4, orbitZoomOffset + Math.sign(e.deltaY) * 0.16));
      } else if (cameraMode === 4) {
        freeCamSpeed = Math.max(0.6, Math.min(45, freeCamSpeed * (e.deltaY < 0 ? 1.18 : 1 / 1.18)));
        hud.showToast(`Скорость камеры: ${freeCamSpeed.toFixed(1)} м/с`);
      }
    }, { passive: true });
    window.addEventListener('pointermove', (e) => {
      const lockedLook = (document.pointerLockElement === canvas && (cameraMode === 2 || cameraMode === 4) && !hud.isAnyModalVisible());
      if (!lockedLook && (!dragOrbitActive || e.pointerId !== camPointerId)) return;

      const dx = lockedLook ? (e.movementX || 0) : (e.clientX - dragLastX);
      const dy = lockedLook ? (e.movementY || 0) : (e.clientY - dragLastY);
      dragTravelDist += Math.hypot(dx, dy);
      dragLastX = e.clientX;
      dragLastY = e.clientY;

      if (cameraMode === 2 && !hud.isAnyModalVisible()) {
        if (physics.onFoot) {
          walkCamYaw -= dx * 0.0065;
          headPitchTarget = Math.max(-1.18, Math.min(1.05, headPitchTarget - dy * 0.0055));
          lastWalkOrbitAt = performance.now();
        } else {
          headYawTarget = Math.max(-2.35, Math.min(2.35, headYawTarget - dx * 0.0065));
          headPitchTarget = Math.max(-0.72, Math.min(0.68, headPitchTarget - dy * 0.0055));
        }
      } else if (cameraMode === 4 && !hud.isAnyModalVisible()) {
        freeCamYaw -= dx * 0.0055;
        freeCamPitch = Math.max(-1.48, Math.min(1.48, freeCamPitch - dy * 0.0050));
      } else if (physics.onFoot && !hud.isAnyModalVisible()) {
        walkCamYaw -= dx * 0.008;
        orbitPitchOffset = Math.max(-0.3, Math.min(0.65, orbitPitchOffset + dy * 0.005));
        lastWalkOrbitAt = performance.now();
      } else {
        orbitYawOffset -= dx * 0.008;
        orbitPitchOffset = Math.max(-0.3, Math.min(0.65, orbitPitchOffset + dy * 0.005));
      }
    });
    const endCamDrag = (e) => {
      if (camPointerId === null || e.pointerId === camPointerId) {
        const wasTap = (dragTravelDist < 7) && (e.type === 'pointerup') && (e.pointerType !== 'mouse' || e.button === 0);
        dragOrbitActive = false;
        camPointerId = null;
        if (wasTap) {
          tryInteractDashboardLock(e);
        }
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
      lookLeft: false, lookRight: false, ctrl: false, alt: false
    };
    const FREE_CAM_IDLE_INPUT = {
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

    function applyCameraMode(nextMode) {
      const prev = cameraMode;
      if (nextMode === 4 && prev !== 4) {
        preFreeCameraMode = prev;
        initFreeCamera();
      }
      cameraMode = nextMode;
      orbitYawOffset = 0;
      orbitPitchOffset = 0;
      resetHeadLook();
      if (cameraMode !== 2 && cameraMode !== 4) releasePointerLock();
      hud.showToast(CAMERA_MODES[cameraMode]);
    }

    function cycleCameraMode() {
      applyCameraMode((cameraMode + 1) % CAMERA_MODES.length);
    }

    function toggleFreeCameraMode() {
      if (cameraMode === 4) {
        applyCameraMode(preFreeCameraMode === 4 ? 0 : preFreeCameraMode);
      } else {
        applyCameraMode(4);
      }
    }

    function toggleHeadlightAction() {
      headlightOn = !headlightOn;
    }

    function triggerHornAction() {
      audio.init();
      audio.playHorn();
      multiplayer.sendHorn();
    }

    function syncWalkControlsUI() {
      const onFoot = !!physics.onFoot;
      const topBtn = document.getElementById('btn-walk');
      if (topBtn) {
        topBtn.classList.toggle('active-mode', onFoot);
        const lbl = topBtn.querySelector('.walk-label');
        if (lbl) lbl.textContent = onFoot ? 'На байк' : 'Пешком';
      }
      const tcWalk = document.getElementById('tc-walk');
      if (tcWalk) {
        tcWalk.classList.toggle('on', onFoot);
        tcWalk.textContent = onFoot ? 'На байк' : 'Пешком';
      }
      const tcGas = document.getElementById('tc-gas');
      const tcBrake = document.getElementById('tc-brake');
      const tcDrift = document.getElementById('tc-drift');
      const tcBoost = document.getElementById('tc-boost');
      const tcRecover = document.getElementById('tc-recover');
      if (tcGas) tcGas.textContent = onFoot ? 'ИДТИ' : 'ГАЗ';
      if (tcBrake) tcBrake.textContent = onFoot ? 'НАЗАД' : 'ТОРМОЗ';
      if (tcDrift) tcDrift.textContent = onFoot ? 'ПРЫЖОК' : 'ДРИФТ';
      if (tcBoost) tcBoost.textContent = onFoot ? 'БЕГ' : 'ФОРСАЖ';
      if (tcRecover) tcRecover.textContent = onFoot ? 'К байку' : 'Дорога';
    }

    function toggleWalkModeAction(forceReturn) {
      audio.init();
      const res = (physics.onFoot && forceReturn) ? physics.mountBike(true) : physics.toggleOnFoot();
      if (!res.ok) {
        if (res.reason === 'fast') hud.showToast('Притормозите (<15 км/ч), чтобы слезть');
        else if (res.reason === 'airborne') hud.showToast('Нельзя слезть в прыжке');
        else if (res.reason === 'far') hud.showToast('Подойдите к мотоциклу ближе ([R] — вернуться на байк)');
        return false;
      }
      if (physics.onFoot) {
        walkCamYaw = physics.walkerYaw;
        orbitYawOffset = 0;
        orbitPitchOffset = 0.06;
        lastWalkOrbitAt = performance.now();
        resetHeadLook();
        hud.showToast('Пешком: WASD • Shift — бег • Пробел — прыжок • U — сесть');
      } else {
        orbitYawOffset = 0;
        orbitPitchOffset = 0;
        resetHeadLook();
        hud.showToast('Вы сели на мотоцикл');
      }
      syncWalkControlsUI();
      return true;
    }

    function triggerKickOrStopAction() {
      audio.init();
      if (physics.onFoot) {
        if (physics.engineStarted) {
          physics.toggleEngine();
          hud.showToast('Двигатель заглушен');
        } else {
          hud.showToast('Сначала сядьте на мотоцикл [U]');
        }
        return;
      }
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
    bindActionTap('tc-ign', toggleIgnitionAction);
    bindActionTap('tc-kick', triggerKickOrStopAction);
    bindActionTap('tc-light', toggleHeadlightAction);
    bindActionTap('tc-cam', cycleCameraMode);
    bindActionTap('tc-horn', triggerHornAction);
    bindActionTap('tc-walk', () => toggleWalkModeAction(false));
    bindActionTap('tc-turn-left', () => physics.toggleTurnSignal(1));
    bindActionTap('tc-turn-hazard', () => physics.toggleTurnSignal(3));
    bindActionTap('tc-turn-right', () => physics.toggleTurnSignal(2));
    bindActionTap('tc-recover', () => {
      if (physics.onFoot) {
        toggleWalkModeAction(true);
      } else {
        physics.recoverToRoad();
        hud.showToast('Возврат на дорогу');
      }
    });
    const topWalkBtn = document.getElementById('btn-walk');
    if (topWalkBtn) {
      topWalkBtn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleWalkModeAction(false);
        if (topWalkBtn.blur) topWalkBtn.blur();
      });
    }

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
        if (!hud.isAnyModalVisible() && document.activeElement && document.activeElement.blur) {
          document.activeElement.blur();
        }
        return;
      }

      if (code === 'KeyY' && !e.repeat && !hud.isAnyModalVisible()) {
        e.preventDefault();
        hud.openChat();
        return;
      }

      if (hud.isWorkshopVisible() && code === 'Enter') {
        hud.setWorkshopVisible(false);
        return;
      }

      if (hud.isGarageVisible() && code === 'Enter') {
        hud.setGarageVisible(false);
        audio.init();
        if (!physics.ignitionOn) {
          hud.showToast('Включите зажигание [I] или кликните по ключу в замке!');
        } else if (!physics.engineStarted) {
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
      if (code === 'ControlLeft' || code === 'ControlRight') keyInput.ctrl = true;
      if (code === 'AltLeft' || code === 'AltRight') keyInput.alt = true;
      syncCombinedInput();

      if (!e.repeat) {
        if (code === 'Digit1') switchBike('izh');
        if (code === 'Digit2') switchBike('ural');
        if (code === 'Digit3') switchBike('jawa');
        if (code === 'Digit4') switchBike('voskhod');
        if (code === 'Digit5') switchBike('alpha');
        if (code === 'Digit6') switchBike('farmer');
        if (code === 'Digit7') switchBike('pilot');
        if (code === 'KeyC') cycleCameraMode();
        if (code === 'KeyP') toggleFreeCameraMode();
        if (code === 'KeyV' && (cameraMode === 2 || cameraMode === 4) && !hud.isAnyModalVisible()) {
          if (document.pointerLockElement === canvas) {
            releasePointerLock();
            if (cameraMode === 2) resetHeadLook();
          } else if (cameraMode === 2 && (Math.abs(headYawTarget) > 0.04 || Math.abs(headPitchTarget) > 0.04)) {
            resetHeadLook();
          } else {
            toggleFirstPersonPointerLock();
          }
        }
        if (code === 'KeyI' && !hud.isAnyModalVisible()) toggleIgnitionAction();
        if (code === 'KeyL') toggleHeadlightAction();
        if (code === 'KeyZ') physics.toggleTurnSignal(1);
        if (code === 'KeyX') physics.toggleTurnSignal(2);
        if (code === 'KeyB') physics.toggleTurnSignal(3);
        if (code === 'KeyH') triggerHornAction();
        if (code === 'KeyT') {
          const nextIdx = (TIME_ORDER.indexOf(timeMode) + 1) % TIME_ORDER.length;
          const nextMode = TIME_ORDER[nextIdx];
          applyEnvironment(nextMode, weatherMode, { broadcast: true });
        }
        if (code === 'KeyR') {
          if (physics.onFoot) {
            toggleWalkModeAction(true);
          } else if (physics.fallen) {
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
        if (code === 'KeyU' && !hud.isAnyModalVisible()) {
          toggleWalkModeAction(false);
        }
        if (code === 'KeyK') triggerKickOrStopAction();
        if (code === 'KeyG' && !hud.isAnyModalVisible()) {
          if (activeServiceZone) {
            confirmServiceZoneAction();
          } else if (physics.onFoot) {
            toggleWalkModeAction(false);
          }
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
      if (code === 'ControlLeft' || code === 'ControlRight') keyInput.ctrl = false;
      if (code === 'AltLeft' || code === 'AltRight') keyInput.alt = false;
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
      physics.uralHasSidecar,
      bikeColors[currentBikeId].rimHex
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
        if (physics.onFoot) {
          physics.mountBike(true);
          syncWalkControlsUI();
        }
        const c = bikeColors[currentBikeId];
        hud.syncWorkshopUI(
          currentBikeId,
          c.bikeHex,
          c.frameHex,
          c.rimHex,
          physics.getBikeState(currentBikeId),
          physics.uralHasSidecar
        );
        hud.openWorkshopTab('paint');
        hud.setWorkshopVisible(true);
      } else if (activeServiceZone.id === 'showroom') {
        hud.openTab('bike');
        hud.setGarageVisible(true);
      }
    }

    if (zoneActionBtn) {
      zoneActionBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (activeServiceZone) {
          confirmServiceZoneAction();
        } else if (physics.onFoot) {
          toggleWalkModeAction(false);
        }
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
      toggleWalk: toggleWalkModeAction,
      getEnvironment: () => ({ timeMode, weatherMode }),
      getCameraMode: () => cameraMode
    };

    const upVec = new THREE.Vector3(0, 1, 0);
    const tmpCamDir = new THREE.Vector3();
    const tmpCamRight = new THREE.Vector3();
    const tmpFpEye = new THREE.Vector3();
    const tmpWorkshopAnchor = new THREE.Vector3();

    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const isNight = TIME_PRESETS[timeMode].isNight;
      const inMenu = hud.isGarageVisible();
      const inWorkshop = hud.isWorkshopVisible();
      const inModal = inMenu || inWorkshop;
      const curMapMode = world.getMapMode ? world.getMapMode() : 'test';
      const workshopBayX = -24.2;
      const workshopBayZ = curMapMode === 'soviet' ? 6.4 : 14.0;
      const workshopBayY = curMapMode === 'soviet' ? 1.285 : 0.045;
      const actorPosPre = physics.onFoot ? physics.walkerPos : physics.pos;
      traffic.update(dt, isNight, actorPosPre);

      if (!inModal) {
        if (physics.onFoot && cameraMode !== 4) {
          if (input.lookLeft) {
            walkCamYaw += dt * 2.0;
            lastWalkOrbitAt = now;
          }
          if (input.lookRight) {
            walkCamYaw -= dt * 2.0;
            lastWalkOrbitAt = now;
          }
        }
        const walkViewYaw = cameraMode === 2 ? walkCamYaw : (walkCamYaw + orbitYawOffset);
        const remoteCols = multiplayer.getRemoteColliders(curMapMode);
        physics.update(dt, cameraMode === 4 ? FREE_CAM_IDLE_INPUT : input, bikeRig, traffic.getObstacles(), remoteCols, walkViewYaw);
      } else {
        menuSpinTime += dt;
        const hasSc = physics.isSidecarActive();
        const standLean = hasSc ? 0 : 0.068;
        if (inWorkshop) {
          bikeRig.root.position.set(workshopBayX, workshopBayY, workshopBayZ);
          bikeRig.root.rotation.y = -Math.PI * 0.5;
        } else {
          bikeRig.root.position.set(physics.pos.x, physics.pos.y, physics.pos.z);
          bikeRig.root.rotation.y = physics.yaw;
        }
        bikeRig.chassis.position.y = 0;
        bikeRig.chassis.rotation.set(0, 0, standLean, 'YXZ');
        bikeRig.forkGroup.rotation.y = 0;
        if (bikeRig.setKickstand) bikeRig.setKickstand(0);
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

      const lightsLit = headlightOn && physics.ignitionOn;
      if (bikeRig.updateInstruments) {
        const curKmh = inModal ? 0 : Math.abs(physics.speed) * 3.6;
        bikeRig.updateInstruments(
          curKmh,
          physics.rpmNorm,
          physics.gear,
          lightsLit,
          isNight,
          !inModal && physics.engineRunning,
          physics.ignitionOn,
          physics.ignitionBlend
        );
      }

      particles.update(dt);

      const isLedHl = bikeRig.isLedHeadlight && bikeRig.isLedHeadlight();
      bikeRig.headlightSpot.intensity = lightsLit ? ((isNight ? 4.8 : 1.6) * (isLedHl ? 1.25 : 1.0)) : 0;
      if (bikeRig.setHeadlightState) {
        bikeRig.setHeadlightState(lightsLit, isNight, physics.ignitionOn || inWorkshop);
      } else {
        bikeRig.headlightLensMat.emissiveIntensity = lightsLit ? 1.5 : 0.1;
      }

      const actorPos = inWorkshop
        ? tmpWorkshopAnchor.set(workshopBayX, workshopBayY, workshopBayZ)
        : ((physics.onFoot && !inModal) ? physics.walkerPos : physics.pos);
      const sp = TIME_PRESETS[timeMode].sunPos;
      sunLight.position.set(actorPos.x + sp[0], actorPos.y + sp[1], actorPos.z + sp[2]);
      sunLight.target.position.copy(actorPos);

      const isSovietMap = (world.getMapMode && world.getMapMode() === 'soviet');

      for (let i = 0; i < showcaseRigs.length; i++) {
        showcaseRigs[i].root.rotation.y += dt * 0.25;
      }

      // Интерактивные маркеры у АЗС №76, 3D Гаража и Мотосалона (доступны и пешком!)
      activeServiceZone = null;
      if (world.serviceZones) {
        const zones = world.serviceZones;
        for (let i = 0; i < zones.length; i++) {
          const zn = zones[i];
          if (zn.beaconMesh) {
            zn.beaconMesh.rotation.y += dt * 1.6;
            zn.beaconMesh.position.y = zn.baseY + (zn.beaconHeight || 0.95) + Math.sin(now * 0.003 + i) * 0.14;
          }
          if (!inModal && Math.hypot(actorPos.x - zn.x, actorPos.z - zn.z) <= zn.radius) {
            activeServiceZone = zn;
          }
        }
      }
      const distToParkedBike = Math.hypot(physics.walkerPos.x - physics.pos.x, physics.walkerPos.z - physics.pos.z);
      const canMountNearbyBike = physics.onFoot && !inModal && !activeServiceZone && distToParkedBike <= 3.8;
      if (zoneActionBtn) {
        if (activeServiceZone && !inModal) {
          zoneActionBtn.style.display = 'block';
          zoneActionBtn.classList.toggle('garage-zone', activeServiceZone.id === 'garage');
          zoneActionBtn.classList.toggle('showroom-zone', activeServiceZone.id === 'showroom');
          zoneActionBtn.textContent = activeServiceZone.id === 'azs'
            ? '⛽ АЗС-76: Заправить бак [G]'
            : (activeServiceZone.id === 'showroom'
              ? '🏍 Мотосалон: Выбрать технику [G]'
              : '🔧 3D Гараж: Тюнинг и покраска [G]');
        } else if (canMountNearbyBike) {
          zoneActionBtn.style.display = 'block';
          zoneActionBtn.classList.remove('garage-zone', 'showroom-zone');
          zoneActionBtn.textContent = '🏍 Сесть на мотоцикл [U / G]';
        } else {
          zoneActionBtn.style.display = 'none';
        }
      }

      if (raceState.active) {
        if (!inModal) raceState.elapsed += dt;
        cpRing.rotation.y += dt * 1.8;
        const cp = raceState.target;
        if (Math.hypot(actorPos.x - cp.x, actorPos.z - cp.z) < 7.5) {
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

      const isFirstPerson = (!inModal && cameraMode === 2);
      const walkingNow = (!inModal && physics.onFoot);
      bikeRig.riderGroup.visible = !walkingNow && !inWorkshop;
      if (bikeRig.setFirstPerson) bikeRig.setFirstPerson(!walkingNow && !inWorkshop && isFirstPerson);

      let walkRelHeadYaw = 0;
      if (walkingNow) {
        if (isFirstPerson) {
          let dyaw = walkCamYaw - physics.walkerYaw;
          while (dyaw > Math.PI) dyaw -= Math.PI * 2;
          while (dyaw < -Math.PI) dyaw += Math.PI * 2;
          if (Math.abs(dyaw) > 0.72) {
            const turn = (dyaw - Math.sign(dyaw) * 0.72) * Math.min(1, dt * 10);
            physics.walkerYaw += turn;
            dyaw -= turn;
          }
          walkRelHeadYaw = dyaw;
        } else if (cameraMode !== 4 && !dragOrbitActive && (now - lastWalkOrbitAt) > 2400 && physics.walkerSpeed > 0.55) {
          let align = physics.walkerYaw - walkCamYaw;
          while (align > Math.PI) align -= Math.PI * 2;
          while (align < -Math.PI) align += Math.PI * 2;
          walkCamYaw += align * Math.min(1, dt * 0.68);
        }

        walkerRig.root.visible = true;
        walkerRig.root.position.copy(physics.walkerPos);
        walkerRig.root.rotation.set(0, physics.walkerYaw, 0);
        walkerRig.setFirstPerson(isFirstPerson);
        walkerRig.updateWalkPose(
          physics.walkerSpeed,
          physics.walkerWalkPhase,
          physics.walkerVelY,
          physics.walkerGrounded,
          walkRelHeadYaw,
          isFirstPerson ? headPitch : 0,
          dt
        );
      } else {
        walkerRig.root.visible = false;
      }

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
      } else if (inWorkshop) {
        menuSpinTime += dt;
        const previewYaw = 0.88 + (dragOrbitActive ? 0 : Math.sin(menuSpinTime * 0.25) * 0.12) + orbitYawOffset;
        const vFwdX = -Math.sin(previewYaw);
        const vFwdZ = -Math.cos(previewYaw);
        const dist = Math.max(1.45, Math.min(2.85, 2.38 + orbitZoomOffset));
        const height = Math.max(0.55, Math.min(2.15, 1.08 + orbitPitchOffset * 1.6));
        const desiredX = Math.max(workshopBayX - 3.3, Math.min(workshopBayX + 3.6, workshopBayX - vFwdX * dist));
        const desiredZ = Math.max(workshopBayZ - 2.45, Math.min(workshopBayZ + 2.45, workshopBayZ - vFwdZ * dist));
        const desiredY = workshopBayY + height;

        camera.fov += (54 + portraitFovBoost - camera.fov) * 0.12;
        camera.updateProjectionMatrix();

        const baseLook = new THREE.Vector3(workshopBayX, workshopBayY + 0.68, workshopBayZ);
        tmpCamDir.copy(baseLook).sub(new THREE.Vector3(desiredX, desiredY, desiredZ)).normalize();
        tmpCamRight.crossVectors(tmpCamDir, upVec).normalize();

        const shiftLeft = window.innerWidth >= 860 ? 0.56 : 0;
        const targetLook = baseLook.clone().addScaledVector(tmpCamRight, -shiftLeft);

        if (snapWorkshopCam) {
          camPos.set(desiredX, desiredY, desiredZ);
          camLook.copy(targetLook);
          snapWorkshopCam = false;
        } else {
          camPos.lerp(new THREE.Vector3(desiredX, desiredY, desiredZ), Math.min(1, dt * 10));
          camLook.lerp(targetLook, Math.min(1, dt * 12));
        }
        camera.position.copy(camPos);
        camera.lookAt(camLook);
      } else if (cameraMode === 2) {
        if (walkingNow) {
          const targetFov = 86 + Math.min(12, portraitFovBoost * 0.6);
          camera.fov += (targetFov - camera.fov) * 0.12;
          camera.updateProjectionMatrix();

          headPitch += (headPitchTarget - headPitch) * Math.min(1, dt * 18);
          if (walkerRig.eyeAnchor) {
            walkerRig.root.updateMatrixWorld(true);
            walkerRig.eyeAnchor.getWorldPosition(tmpFpEye);
          } else {
            tmpFpEye.set(physics.walkerPos.x, physics.walkerPos.y + 1.48, physics.walkerPos.z);
          }
          tmpFpEye.x += -Math.sin(walkCamYaw) * 0.08;
          tmpFpEye.z += -Math.cos(walkCamYaw) * 0.08;
          const eyeGround = world.getGroundInfo(tmpFpEye.x, tmpFpEye.z).y;
          tmpFpEye.y = Math.max(eyeGround + 0.45, tmpFpEye.y);

          const lookPitch = Math.max(-1.18, Math.min(1.05, -0.05 + headPitch));
          const cosP = Math.cos(lookPitch);
          const dirX = -Math.sin(walkCamYaw) * cosP;
          const dirY = Math.sin(lookPitch);
          const dirZ = -Math.cos(walkCamYaw) * cosP;
          camera.position.copy(tmpFpEye);
          camera.lookAt(tmpFpEye.x + dirX * 10, tmpFpEye.y + dirY * 10, tmpFpEye.z + dirZ * 10);
        } else {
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
        }
      } else if (cameraMode === 4) {
        const cosP = Math.cos(freeCamPitch);
        const dirX = -Math.sin(freeCamYaw) * cosP;
        const dirY = Math.sin(freeCamPitch);
        const dirZ = -Math.cos(freeCamYaw) * cosP;
        const rX = Math.cos(freeCamYaw);
        const rZ = -Math.sin(freeCamYaw);

        const moveFwd = (keyInput.up ? 1 : 0) - (keyInput.down ? 1 : 0);
        const moveRight = (keyInput.right ? 1 : 0) - (keyInput.left ? 1 : 0);
        const moveUp = ((keyInput.lookRight || keyInput.space) ? 1 : 0) - ((keyInput.lookLeft || keyInput.ctrl) ? 1 : 0);
        const spdMul = keyInput.shift ? 3.2 : (keyInput.alt ? 0.3 : 1.0);
        const moveStep = freeCamSpeed * spdMul * dt;

        freeCamPos.x += (dirX * moveFwd + rX * moveRight) * moveStep;
        freeCamPos.y += (dirY * moveFwd + moveUp) * moveStep;
        freeCamPos.z += (dirZ * moveFwd + rZ * moveRight) * moveStep;

        const gFree = world.getGroundInfo(freeCamPos.x, freeCamPos.z).y;
        if (freeCamPos.y < gFree + 0.08) {
          freeCamPos.y = gFree + 0.08;
        }

        camera.fov += (55 + portraitFovBoost - camera.fov) * 0.14;
        camera.updateProjectionMatrix();
        camPos.copy(freeCamPos);
        camera.position.copy(freeCamPos);
        camera.lookAt(freeCamPos.x + dirX * 10, freeCamPos.y + dirY * 10, freeCamPos.z + dirZ * 10);
      } else {
        let dist = walkingNow ? 3.25 : 5.6;
        let height = walkingNow ? 1.72 : 2.55;
        let baseAngle = 0;
        let lookUp = walkingNow ? 1.18 : 1.05;
        if (cameraMode === 1) {
          dist = walkingNow ? 2.30 : 4.15;
          height = walkingNow ? 1.48 : 2.05;
          if (walkingNow) lookUp = 1.15;
        } else if (cameraMode === 3) {
          dist = walkingNow ? 2.65 : 3.25;
          height = walkingNow ? 1.50 : 1.45;
          baseAngle = 2.35;
          lookUp = walkingNow ? 1.12 : 0.85;
        }

        const anchor = walkingNow ? physics.walkerPos : physics.pos;
        const viewYaw = (walkingNow ? walkCamYaw : physics.yaw) + baseAngle + orbitYawOffset;
        const viewFwdX = -Math.sin(viewYaw);
        const viewFwdZ = -Math.cos(viewYaw);

        const targetFov = 60 + portraitFovBoost + (walkingNow ? 0 : Math.min(16, speedKmh / 8.5));
        camera.fov += (targetFov - camera.fov) * 0.08;
        camera.updateProjectionMatrix();

        const desiredX = anchor.x - viewFwdX * dist;
        const desiredZ = anchor.z - viewFwdZ * dist;
        const groundAtCam = world.getGroundInfo(desiredX, desiredZ).y;
        const desiredY = Math.max(groundAtCam + (walkingNow ? 0.55 : 0.75), anchor.y + height + orbitPitchOffset * (walkingNow ? 2.1 : 2.5));

        camPos.lerp(new THREE.Vector3(desiredX, desiredY, desiredZ), Math.min(1, dt * (walkingNow ? 11 : 9.5)));
        const camGroundNow = world.getGroundInfo(camPos.x, camPos.z).y;
        if (camPos.y < camGroundNow + (walkingNow ? 0.45 : 0.65)) {
          camPos.y = camGroundNow + (walkingNow ? 0.45 : 0.65);
        }
        const lookLead = walkingNow ? (cameraMode === 3 ? 0.05 : 0.55) : (cameraMode === 3 ? 0.1 : 2.2);
        const lookFwdX = walkingNow ? -Math.sin(walkCamYaw) : fwdX;
        const lookFwdZ = walkingNow ? -Math.cos(walkCamYaw) : fwdZ;
        const targetLook = new THREE.Vector3(
          anchor.x + lookFwdX * lookLead,
          anchor.y + lookUp,
          anchor.z + lookFwdZ * lookLead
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
        lightsLit,
        !inModal && !!(input.down || input.space),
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
