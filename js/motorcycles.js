(function () {
  window.SovietMoto = window.SovietMoto || {};

  const BIKE_SPECS = [
    {
      id: 'izh',
      name: 'Иж Планета-5',
      subtitle: '350 см³ • Одноцилиндровый 2Т',
      desc: 'Ярко-красный дорожник: хромированное переднее крыло, дуги безопасности, бардачки «Планета 5» и два круглых прибора.',
      color: '#d92218',
      tankColor: 0xd92218,
      stripeColor: '#ffffff',
      frameColor: 0x181a1d,
      seatColor: 0x201f1f,
      seatHex: '#201f1f',
      jacketColor: 0x362a22,
      helmetColor: 0xe8e2d3,
      plate: '45-18 КЯА',
      hasSidecar: false,
      hasGaiters: false,
      frontFenderChrome: true,
      hasFrontDisc: false,
      hasCrashBars: true,
      hasHorn: true,
      hasSeatStrap: true,
      hasTailCowl: true,
      rimBlack: false,
      twoStroke: true,
      maxSpeed: 118,
      accel: 15.5,
      offroadGrip: 0.85,
      turnSpeed: 2.35,
      maxLean: 0.24,
      audioProfile: { baseHz: 25, maxHz: 112, twoStroke: true },
      stats: { speed: 78, accel: 82, offroad: 85 }
    },
    {
      id: 'ural',
      name: 'Урал М-67 с коляской',
      subtitle: '650 см³ • Оппозитный 4Т',
      desc: 'Зелёный туринговый Урал с кремовой цировкой, брезентовым пологом коляски, чёрными ободами и запаской на багажнике.',
      color: '#3b7a45',
      tankColor: 0x3b7a45,
      stripeColor: '#ece4c8',
      frameColor: 0x181b19,
      seatColor: 0x1e2022,
      seatHex: '#1e2022',
      jacketColor: 0x3f4734,
      helmetColor: 0x4f6344,
      plate: '72-04 СВД',
      hasSidecar: true,
      hasGaiters: false,
      frontFenderChrome: false,
      hasFrontDisc: false,
      hasCrashBars: false,
      hasHorn: false,
      hasSeatStrap: false,
      hasTailCowl: false,
      rimBlack: true,
      twoStroke: false,
      maxSpeed: 102,
      accel: 13.0,
      offroadGrip: 0.96,
      turnSpeed: 2.05,
      maxLean: 0.08,
      audioProfile: { baseHz: 21, maxHz: 86, twoStroke: false },
      stats: { speed: 66, accel: 70, offroad: 98 }
    },
    {
      id: 'jawa',
      name: 'Ява-350 Люкс (638)',
      subtitle: '343 см³ • Двухцилиндровый 2Т',
      desc: 'Красная «Ява 350» с чёрным клином на баке, передним дисковым тормозом, гофрами вилки и задранными вверх трубами.',
      color: '#d9281e',
      tankColor: 0xd9281e,
      stripeColor: '#ffffff',
      frameColor: 0x191a1d,
      seatColor: 0x222121,
      seatHex: '#222121',
      jacketColor: 0x23252a,
      helmetColor: 0xe5dfd0,
      plate: '19-86 ММЦ',
      hasSidecar: false,
      hasGaiters: true,
      frontFenderChrome: false,
      hasFrontDisc: true,
      hasCrashBars: false,
      hasHorn: false,
      hasSeatStrap: false,
      hasTailCowl: true,
      rimBlack: false,
      twoStroke: true,
      maxSpeed: 134,
      accel: 17.5,
      offroadGrip: 0.72,
      turnSpeed: 2.6,
      maxLean: 0.28,
      audioProfile: { baseHz: 30, maxHz: 136, twoStroke: true },
      stats: { speed: 95, accel: 92, offroad: 65 }
    },
    {
      id: 'voskhod',
      name: 'Восход-3М',
      subtitle: '175 см³ • Лёгкий кросс 2Т',
      desc: 'Оранжевый ковровский «Восход-3М»: круглая эмблема ЗиД на баке, оранжевые бардачки, гофры вилки и катафоты у фары.',
      color: '#e34c24',
      tankColor: 0xe34c24,
      stripeColor: '#f2ead2',
      frameColor: 0x1c1e21,
      seatColor: 0x202022,
      seatHex: '#202022',
      jacketColor: 0x2c3745,
      helmetColor: 0xe67e22,
      plate: '08-31 ВЛД',
      hasSidecar: false,
      hasGaiters: true,
      frontFenderChrome: false,
      hasFrontDisc: false,
      hasCrashBars: false,
      hasHorn: false,
      hasSeatStrap: true,
      hasTailCowl: false,
      rimBlack: false,
      twoStroke: true,
      maxSpeed: 104,
      accel: 16.2,
      offroadGrip: 0.92,
      turnSpeed: 2.8,
      maxLean: 0.26,
      audioProfile: { baseHz: 31, maxHz: 126, twoStroke: true },
      stats: { speed: 68, accel: 86, offroad: 94 }
    }
  ];

  // Скульптурное сводчатое крыло (U/C-образный профиль с юбками, завальцовкой кромок и скруглёнными концами)
  function createSculptedFender(opts, mat) {
    const rBase = opts.radius;
    const startAngle = opts.startAngle;
    const endAngle = opts.endAngle;
    const halfWidth = (opts.width || 0.16) * 0.5;
    const skirtDepth = opts.skirtDepth !== undefined ? opts.skirtDepth : 0.036;
    const thickness = opts.thickness || 0.005;
    const arcSegs = 28;
    const profSegs = 12;

    const positions = [];
    const uvs = [];
    const indices = [];

    function vertIndex(layer, iu, iv) {
      return (layer * (arcSegs + 1) + iu) * (profSegs + 1) + iv;
    }

    for (let layer = 0; layer < 2; layer++) {
      for (let iu = 0; iu <= arcSegs; iu++) {
        const u = iu / arcSegs;
        const theta = startAngle + u * (endAngle - startAngle);

        // Овальное скругление переднего и заднего торцов крыла
        let taper = 1.0;
        if (u < 0.13) {
          const s = u / 0.13;
          taper = 0.22 + 0.78 * Math.sqrt(Math.max(0, 1 - (1 - s) * (1 - s)));
        } else if (u > 0.87) {
          const s = (1 - u) / 0.13;
          taper = 0.22 + 0.78 * Math.sqrt(Math.max(0, 1 - (1 - s) * (1 - s)));
        }

        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);

        for (let iv = 0; iv <= profSegs; iv++) {
          const v = (iv / profSegs) * 2 - 1; // -1..+1 поперёк ширины
          const x = halfWidth * taper * Math.sin(v * Math.PI * 0.5);
          const absV = Math.abs(v);
          const bead = absV > 0.86 ? 0.0035 * ((absV - 0.86) / 0.14) : 0;
          const rOuter = rBase - skirtDepth * (v * v) * (0.35 + 0.65 * taper) + bead;
          const r = layer === 0 ? rOuter : (rOuter - thickness);

          const y = sinT * r;
          const z = -cosT * r;
          positions.push(x, y, z);
          uvs.push(u * 1.8, iv / profSegs);
        }
      }
    }

    // Внешняя и внутренняя оболочки
    for (let iu = 0; iu < arcSegs; iu++) {
      for (let iv = 0; iv < profSegs; iv++) {
        const o00 = vertIndex(0, iu, iv);
        const o10 = vertIndex(0, iu + 1, iv);
        const o01 = vertIndex(0, iu, iv + 1);
        const o11 = vertIndex(0, iu + 1, iv + 1);
        indices.push(o00, o10, o01, o10, o11, o01);

        const i00 = vertIndex(1, iu, iv);
        const i10 = vertIndex(1, iu + 1, iv);
        const i01 = vertIndex(1, iu, iv + 1);
        const i11 = vertIndex(1, iu + 1, iv + 1);
        indices.push(i00, i01, i10, i10, i01, i11);
      }
    }

    // Боковые кромки (v = -1 и v = +1)
    for (let iu = 0; iu < arcSegs; iu++) {
      const oL0 = vertIndex(0, iu, 0);
      const oL1 = vertIndex(0, iu + 1, 0);
      const iL0 = vertIndex(1, iu, 0);
      const iL1 = vertIndex(1, iu + 1, 0);
      indices.push(oL0, iL0, oL1, oL1, iL0, iL1);

      const oR0 = vertIndex(0, iu, profSegs);
      const oR1 = vertIndex(0, iu + 1, profSegs);
      const iR0 = vertIndex(1, iu, profSegs);
      const iR1 = vertIndex(1, iu + 1, profSegs);
      indices.push(oR0, oR1, iR0, oR1, iR1, iR0);
    }

    // Передний и задний закруглённые торцы
    for (let iv = 0; iv < profSegs; iv++) {
      const oF0 = vertIndex(0, 0, iv);
      const oF1 = vertIndex(0, 0, iv + 1);
      const iF0 = vertIndex(1, 0, iv);
      const iF1 = vertIndex(1, 0, iv + 1);
      indices.push(oF0, oF1, iF0, oF1, iF1, iF0);

      const oB0 = vertIndex(0, arcSegs, iv);
      const oB1 = vertIndex(0, arcSegs, iv + 1);
      const iB0 = vertIndex(1, arcSegs, iv);
      const iB1 = vertIndex(1, arcSegs, iv + 1);
      indices.push(oB0, iB0, oB1, oB1, iB0, iB1);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // Детализированный 2-сегментный гибкий резиновый брызговик (прижимная планка с болтами, трапеция, рёбра, катафот)
  function createDetailedMudflap(opts, flapMat, metalMat, chromeMat, rubberMat) {
    const wTop = opts.widthTop || 0.145;
    const wMid = opts.widthMid || (wTop + 0.022);
    const wBot = opts.widthBot || (wTop + 0.040);
    const len = opts.len || 0.165;
    const lenTop = len * 0.45;
    const lenBot = len * 0.55;
    const thick = opts.thick || 0.011;
    const arch = opts.arch !== undefined ? opts.arch : 0.014;
    const baseRest = opts.baseRest !== undefined ? opts.baseRest : -0.20;

    function buildSegmentMesh(w0, w1, segLen, vStart, vEnd, roundBottom) {
      const rows = 5;
      const cols = 6;
      const positions = [];
      const uvs = [];
      const indices = [];

      function idx(layer, iu, iv) {
        return (layer * (rows + 1) + iu) * (cols + 1) + iv;
      }

      for (let layer = 0; layer < 2; layer++) {
        const zOff = layer === 0 ? thick * 0.5 : -thick * 0.5;
        for (let iu = 0; iu <= rows; iu++) {
          const uFrac = iu / rows;
          let w = w0 + (w1 - w0) * uFrac;
          if (roundBottom && uFrac > 0.78) {
            const c = (uFrac - 0.78) / 0.22;
            w *= 1.0 - c * c * 0.16;
          }
          const y = -uFrac * segLen;
          const vCoord = vStart + (vEnd - vStart) * uFrac;
          const archFade = roundBottom ? (1.0 - uFrac * 0.7) * 0.35 : (1.0 - uFrac * 0.65);

          for (let iv = 0; iv <= cols; iv++) {
            const xFrac = (iv / cols) * 2 - 1; // -1..+1
            const x = xFrac * w * 0.5;
            const zCurve = -(xFrac * xFrac) * arch * archFade;
            positions.push(x, y, zCurve + zOff);
            uvs.push(iv / cols, vCoord);
          }
        }
      }

      for (let iu = 0; iu < rows; iu++) {
        for (let iv = 0; iv < cols; iv++) {
          // Задняя сторона (+Z)
          const b00 = idx(0, iu, iv);
          const b10 = idx(0, iu + 1, iv);
          const b01 = idx(0, iu, iv + 1);
          const b11 = idx(0, iu + 1, iv + 1);
          indices.push(b00, b10, b01, b10, b11, b01);

          // Передняя (к колесу, -Z)
          const f00 = idx(1, iu, iv);
          const f10 = idx(1, iu + 1, iv);
          const f01 = idx(1, iu, iv + 1);
          const f11 = idx(1, iu + 1, iv + 1);
          indices.push(f00, f01, f10, f10, f01, f11);
        }
      }

      // Боковые и нижняя кромки
      for (let iu = 0; iu < rows; iu++) {
        const bL0 = idx(0, iu, 0), bL1 = idx(0, iu + 1, 0);
        const fL0 = idx(1, iu, 0), fL1 = idx(1, iu + 1, 0);
        indices.push(bL0, fL0, bL1, bL1, fL0, fL1);

        const bR0 = idx(0, iu, cols), bR1 = idx(0, iu + 1, cols);
        const fR0 = idx(1, iu, cols), fR1 = idx(1, iu + 1, cols);
        indices.push(bR0, bR1, fR0, bR1, fR1, fR0);
      }
      for (let iv = 0; iv < cols; iv++) {
        const bB0 = idx(0, rows, iv), bB1 = idx(0, rows, iv + 1);
        const fB0 = idx(1, rows, iv), fB1 = idx(1, rows, iv + 1);
        indices.push(bB0, fB0, bB1, bB1, fB0, fB1);
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();

      const mesh = new THREE.Mesh(geo, flapMat);
      mesh.castShadow = true;
      return mesh;
    }

    const group = new THREE.Group();

    // Металлическая прижимная планка крепления к крылу + 2 хромированных болта
    const clampPlate = new THREE.Mesh(new THREE.BoxGeometry(wTop * 0.88, 0.022, thick + 0.008), metalMat);
    clampPlate.position.set(0, -0.011, 0.002);
    group.add(clampPlate);
    for (const sx of [-1, 1]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.008, 8), chromeMat);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(sx * wTop * 0.28, -0.011, thick * 0.5 + 0.007);
      group.add(bolt);
    }

    // Верхняя гибкая секция брызговика
    const topPivot = new THREE.Group();
    topPivot.position.set(0, -0.014, 0);
    topPivot.rotation.x = baseRest;
    topPivot.add(buildSegmentMesh(wTop, wMid, lenTop, 1.0, 0.55, false));
    group.add(topPivot);

    // Нижняя ещё более мягкая секция (волна/колыхание на скорости!)
    const botPivot = new THREE.Group();
    botPivot.position.set(0, -lenTop + 0.003, 0);
    botPivot.add(buildSegmentMesh(wMid, wBot, lenBot, 0.55, 0.0, true));

    // Рельефный резиновый нижний бортик (жёсткая кромка по бокам)
    for (const sx of [-1, 1]) {
      const sideBead = new THREE.Mesh(new THREE.BoxGeometry(0.008, lenBot * 0.78, thick + 0.005), rubberMat);
      sideBead.position.set(sx * (wMid + wBot) * 0.23, -lenBot * 0.44, 0);
      sideBead.rotation.z = sx * -0.08;
      botPivot.add(sideBead);
    }

    // Задний 3D-катафот в хромированном ободке прямо на брызговике
    if (opts.hasReflector) {
      const refBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.025, 0.008, 14), chromeMat);
      refBezel.rotation.x = Math.PI / 2;
      refBezel.position.set(0, -lenBot * 0.34, thick * 0.5 + 0.003);
      const refLens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.020, 0.020, 0.009, 14),
        new THREE.MeshStandardMaterial({ color: 0xff2218, emissive: 0x6e0604, roughness: 0.16, metalness: 0.15 })
      );
      refLens.rotation.x = Math.PI / 2;
      refLens.position.set(0, -lenBot * 0.34, thick * 0.5 + 0.004);
      botPivot.add(refBezel, refLens);
    }

    topPivot.add(botPivot);

    return {
      group,
      topPivot,
      botPivot,
      baseRest,
      phase: opts.phase || 0
    };
  }

  // Детализированное колесо: профилированная шина (LatheGeometry + bumpMap протектора),
  // П-образный обод с закраинами, 36 спиц с ниппелями, вентиль и тормозной барабан/диск
  function createWheel(radius, tireWidth, rimMat, spokeMat, tireMat, alloyMat, frameMat, opts) {
    const options = opts || {};
    const wheelGroup = new THREE.Group();
    const halfW = tireWidth * 0.5;
    const rimSeatR = radius - tireWidth * 0.84;
    const sideH = radius - rimSeatR;

    // 1. Объёмный профиль покрышки (гладкий каркас без "шестерёнчатых" зубцов)
    const tirePoints = [
      new THREE.Vector2(rimSeatR, -halfW * 0.72),
      new THREE.Vector2(rimSeatR + sideH * 0.34, -halfW * 0.90),
      new THREE.Vector2(rimSeatR + sideH * 0.66, -halfW * 1.00),
      new THREE.Vector2(radius - 0.021, -halfW * 0.86),
      new THREE.Vector2(radius - 0.007, -halfW * 0.62),
      new THREE.Vector2(radius - 0.0015, -halfW * 0.30),
      new THREE.Vector2(radius, 0),
      new THREE.Vector2(radius - 0.0015, halfW * 0.30),
      new THREE.Vector2(radius - 0.007, halfW * 0.62),
      new THREE.Vector2(radius - 0.021, halfW * 0.86),
      new THREE.Vector2(rimSeatR + sideH * 0.66, halfW * 1.00),
      new THREE.Vector2(rimSeatR + sideH * 0.34, halfW * 0.90),
      new THREE.Vector2(rimSeatR, halfW * 0.72)
    ];
    const tireGeo = new THREE.LatheGeometry(tirePoints, 48);
    tireGeo.rotateZ(Math.PI / 2); // Ось колеса вдоль X
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    wheelGroup.add(tire);

    // 2. Профилированный замкнутый обод с закраинами и полкой под ниппели спиц
    const rimInnerR = rimSeatR - 0.015;
    const rimPoints = [
      new THREE.Vector2(rimSeatR + 0.009, halfW * 0.80),
      new THREE.Vector2(rimSeatR - 0.003, halfW * 0.72),
      new THREE.Vector2(rimInnerR, halfW * 0.40),
      new THREE.Vector2(rimInnerR, -halfW * 0.40),
      new THREE.Vector2(rimSeatR - 0.003, -halfW * 0.72),
      new THREE.Vector2(rimSeatR + 0.009, -halfW * 0.80),
      new THREE.Vector2(rimSeatR + 0.009, -halfW * 0.72),
      new THREE.Vector2(rimInnerR + 0.007, -halfW * 0.36),
      new THREE.Vector2(rimInnerR + 0.007, halfW * 0.36),
      new THREE.Vector2(rimSeatR + 0.009, halfW * 0.72),
      new THREE.Vector2(rimSeatR + 0.009, halfW * 0.80)
    ];
    const rimGeo = new THREE.LatheGeometry(rimPoints, 42);
    rimGeo.rotateZ(Math.PI / 2);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    wheelGroup.add(rim);

    // Вентиль (золотник) камеры с колпачком
    const valveStem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.026, 6), spokeMat);
    valveStem.position.set(0, rimInnerR - 0.012, 0);
    const valveCap = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.008, 6), frameMat);
    valveCap.position.set(0, rimInnerR - 0.024, 0);
    wheelGroup.add(valveStem, valveCap);

    // 3. Тормозной барабан, гайка оси и детали ступицы
    const drumRadius = options.hasDisc ? 0.068 : (options.bigDrum ? 0.112 : 0.09);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(drumRadius, drumRadius, 0.115, 20), alloyMat);
    hub.rotation.z = Math.PI / 2;
    wheelGroup.add(hub);

    // Осевая втулка и гайки
    const axleNut = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.155, 6), spokeMat);
    axleNut.rotation.z = Math.PI / 2;
    wheelGroup.add(axleNut);

    if (options.bigDrum) {
      // Ребристая накладка тормозного барабана (фото 1, 2, 4)
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(drumRadius * 0.72, drumRadius * 0.72, 0.128, 20), alloyMat);
      ring.rotation.z = Math.PI / 2;
      const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(drumRadius * 0.42, drumRadius * 0.42, 0.136, 16), alloyMat);
      centerCap.rotation.z = Math.PI / 2;
      wheelGroup.add(ring, centerCap);
    }

    if (options.hasDisc) {
      // Вентилируемый стальной тормозной диск справа (фото 3 Ява 638)
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.012, 24), spokeMat);
      disc.rotation.z = Math.PI / 2;
      disc.position.x = 0.068;
      const innerDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.016, 18), frameMat);
      innerDisc.rotation.z = Math.PI / 2;
      innerDisc.position.x = 0.068;
      wheelGroup.add(disc, innerDisc);
    }

    if (options.isRear) {
      const sprocket = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.016, 20), alloyMat);
      sprocket.rotation.z = Math.PI / 2;
      sprocket.position.x = -0.075;
      wheelGroup.add(sprocket);
    }

    // 4. 36 симметричных перекрёстных спиц с ниппелями у обода
    const unitSpokeGeo = new THREE.CylinderGeometry(0.0028, 0.0028, 1.0, 5);
    const nippleGeo = new THREE.CylinderGeometry(0.0046, 0.0042, 0.016, 5);
    const upAxis = new THREE.Vector3(0, 1, 0);
    const hubR = drumRadius * 0.86;
    const rimR = rimInnerR;
    const spokesPerSide = 18;

    for (const side of [-1, 1]) {
      const hubX = side * 0.042;
      const sidePhase = side > 0 ? Math.PI / spokesPerSide : 0;
      for (let i = 0; i < spokesPerSide; i++) {
        const angHub = (i / spokesPerSide) * Math.PI * 2 + sidePhase;
        const crossDir = (i % 2 === 0) ? 1 : -1;
        const angRim = angHub + crossDir * 0.42;

        const pStart = new THREE.Vector3(hubX, Math.cos(angHub) * hubR, Math.sin(angHub) * hubR);
        const pEnd = new THREE.Vector3(0, Math.cos(angRim) * rimR, Math.sin(angRim) * rimR);
        const diff = pEnd.clone().sub(pStart);
        const len = diff.length();
        const dir = diff.normalize();

        const sp = new THREE.Mesh(unitSpokeGeo, spokeMat);
        sp.position.copy(pStart).addScaledVector(dir, len * 0.5);
        sp.scale.set(1, len, 1);
        sp.quaternion.setFromUnitVectors(upAxis, dir);
        wheelGroup.add(sp);

        // Латунный/хромированный ниппель спицы у внутреннего пояска обода
        const nip = new THREE.Mesh(nippleGeo, spokeMat);
        nip.position.copy(pEnd).addScaledVector(dir, -0.008);
        nip.quaternion.copy(sp.quaternion);
        wheelGroup.add(nip);
      }
    }

    return wheelGroup;
  }

  function createHelicalSpring(coilR, height, turns, wireR, mat) {
    const pts = [];
    const segs = turns * 12;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const a = t * turns * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * coilR, (t - 0.5) * height, Math.sin(a) * coilR));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.Mesh(new THREE.TubeGeometry(curve, segs, wireR, 6, false), mat);
  }

  // Реалистичный гидравлический задний амортизатор с проушинами, стаканами, чашками и подвижной пружиной
  function createRearShock(pTop, pBot, spec, chromeMat, frameMat, alloyMat, rubberMat) {
    const shockRoot = new THREE.Group();
    const diff = pBot.clone().sub(pTop);
    const restLen = Math.max(0.14, diff.length());
    const upY = new THREE.Vector3(0, 1, 0);

    // Ось Y группы направлена от pTop (y = 0) к pBot (y = curLen)
    shockRoot.position.copy(pTop);
    shockRoot.quaternion.setFromUnitVectors(upY, diff.clone().normalize());

    // 1. Верхняя часть (жёстко к кронштейну рамы: проушина, шток, стакан и верхняя чашка)
    const upperEye = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.024, 12), alloyMat);
    upperEye.rotation.z = Math.PI / 2;
    const upperBush = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.028, 10), rubberMat);
    upperBush.rotation.z = Math.PI / 2;
    const upperBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.036, 6), chromeMat);
    upperBolt.rotation.z = Math.PI / 2;
    shockRoot.add(upperEye, upperBush, upperBolt);

    const rodLen = restLen * 0.88;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, rodLen, 8), chromeMat);
    rod.position.y = rodLen * 0.5 + 0.015;
    shockRoot.add(rod);

    const shroudH = spec.id === 'ural' ? restLen * 0.48 : (spec.id === 'izh' ? restLen * 0.28 : restLen * 0.24);
    const shroudMat = (spec.id === 'izh' || spec.id === 'ural') ? frameMat : chromeMat;
    const upperShroud = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.027, shroudH, 14),
      shroudMat
    );
    upperShroud.position.y = shroudH * 0.5 + 0.014;
    shockRoot.add(upperShroud);

    const upperSpringAnchor = shroudH + 0.016;
    const upperCup = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.016, 14), chromeMat);
    upperCup.position.y = upperSpringAnchor;
    shockRoot.add(upperCup);

    // 2. Нижняя часть (ходит вместе с маятником и задним колесом!)
    const lowerGroup = new THREE.Group();
    lowerGroup.position.y = restLen;
    shockRoot.add(lowerGroup);

    const lowerEye = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.024, 12), alloyMat);
    lowerEye.rotation.z = Math.PI / 2;
    const lowerBush = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.028, 10), rubberMat);
    lowerBush.rotation.z = Math.PI / 2;
    const lowerBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.036, 6), chromeMat);
    lowerBolt.rotation.z = Math.PI / 2;
    lowerGroup.add(lowerEye, lowerBush, lowerBolt);

    const lowerBodyH = restLen * 0.44;
    const lowerBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, lowerBodyH, 12),
      frameMat
    );
    lowerBody.position.y = -lowerBodyH * 0.5 - 0.012;
    lowerGroup.add(lowerBody);

    const lowerCup = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.020, 0.020, 14), chromeMat);
    lowerCup.position.y = -0.055;
    lowerGroup.add(lowerCup);

    if (spec.id === 'ural') {
      const uralSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, restLen * 0.38, 14), chromeMat);
      uralSleeve.position.y = -restLen * 0.21;
      lowerGroup.add(uralSleeve);
    }

    // 3. Витая пружина между верхней и нижней чашками (сжимается по Y!)
    const restSpringEnd = restLen - 0.058;
    const restSpringH = Math.max(0.09, restSpringEnd - upperSpringAnchor);
    const springMat = (spec.id === 'voskhod') ? frameMat : chromeMat;
    const spring = createHelicalSpring(0.023, restSpringH, 11, 0.0042, springMat);
    spring.position.y = (upperSpringAnchor + restSpringEnd) * 0.5;
    shockRoot.add(spring);

    const tmpDiff = new THREE.Vector3();
    const tmpDir = new THREE.Vector3();
    shockRoot.userData.updateBot = function (pBotNow) {
      tmpDiff.copy(pBotNow).sub(pTop);
      const curLen = Math.max(0.12, tmpDiff.length());
      tmpDir.copy(tmpDiff).divideScalar(curLen);
      shockRoot.quaternion.setFromUnitVectors(upY, tmpDir);
      lowerGroup.position.y = curLen;

      const springEndNow = Math.max(upperSpringAnchor + 0.04, curLen - 0.058);
      const curSpringH = springEndNow - upperSpringAnchor;
      spring.position.y = (upperSpringAnchor + springEndNow) * 0.5;
      spring.scale.set(1, Math.max(0.45, curSpringH / restSpringH), 1);
    };

    return shockRoot;
  }

  // Создаёт скруглённую прямоугольную пластину ребра охлаждения
  function createSquareFinGeometry(w, d, bevelR, thickness) {
    const hw = w * 0.5 - bevelR;
    const hd = d * 0.5 - bevelR;
    const s = new THREE.Shape();
    s.moveTo(-hw, -d * 0.5);
    s.lineTo(hw, -d * 0.5);
    s.quadraticCurveTo(w * 0.5, -d * 0.5, w * 0.5, -hd);
    s.lineTo(w * 0.5, hd);
    s.quadraticCurveTo(w * 0.5, d * 0.5, hw, d * 0.5);
    s.lineTo(-hw, d * 0.5);
    s.quadraticCurveTo(-w * 0.5, d * 0.5, -w * 0.5, hd);
    s.lineTo(-w * 0.5, -hd);
    s.quadraticCurveTo(-w * 0.5, -d * 0.5, -hw, -d * 0.5);
    const geo = new THREE.ExtrudeGeometry(s, { depth: thickness, bevelEnabled: false });
    geo.translate(0, 0, -thickness * 0.5);
    geo.rotateX(Math.PI / 2); // Пластина в плоскости XZ
    return geo;
  }

  // Детализированный цилиндр и головка (рёбра, свеча, бронепровод под бак)
  function createFinnedCylinder(opts, coreMat, finMat, headMat, chromeMat, rubberMat) {
    const o = opts || {};
    const w = o.w || 0.17;
    const d = o.d || 0.16;
    const h = o.h || 0.145;
    const finCount = o.fins || 7;
    const g = new THREE.Group();

    // Тёмная гильза/сердцевина для контраста в межрёберных щелях
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(Math.min(w, d) * 0.30, Math.min(w, d) * 0.30, h + 0.04, 12),
      coreMat
    );
    core.position.y = 0.01;
    g.add(core);

    // Пакет рёбер цилиндра
    const finGeo = createSquareFinGeometry(w, d, 0.025, 0.0055);
    for (let i = 0; i < finCount; i++) {
      const y = -h * 0.45 + (i / Math.max(1, finCount - 1)) * h * 0.85;
      const fin = new THREE.Mesh(finGeo, finMat);
      fin.position.y = y;
      fin.castShadow = true;
      g.add(fin);
    }

    // Головка цилиндра (чуть крупнее и светлее, с верхними веерными/продольными рёбрами)
    const headBaseY = h * 0.52;
    const headFinGeo = createSquareFinGeometry(w * 1.08, d * 1.08, 0.03, 0.006);
    for (let i = 0; i < 3; i++) {
      const hf = new THREE.Mesh(headFinGeo, headMat);
      hf.position.y = headBaseY + i * 0.016;
      hf.castShadow = true;
      g.add(hf);
    }
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.32, w * 0.38, 0.032, 12), headMat);
    dome.position.y = headBaseY + 0.045;
    g.add(dome);

    // Продольные рёбра охлаждения сверху головки
    for (const rx of [-0.035, 0, 0.035]) {
      const topRib = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.022, d * 0.88), headMat);
      topRib.position.set(rx, headBaseY + 0.055, 0);
      g.add(topRib);
    }

    // Свеча зажигания + красный/тёмный бронепровод в силиконовом колпачке под бак
    const htLeadMat = new THREE.MeshStandardMaterial({ color: 0xa4281c, roughness: 0.44 });
    const plugBase = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.032, 8), chromeMat);
    plugBase.position.set(0.015, headBaseY + 0.068, -0.01);
    plugBase.rotation.z = -0.25;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.013, 0.036, 8), htLeadMat);
    cap.position.set(0.025, headBaseY + 0.092, -0.01);
    cap.rotation.z = -0.25;
    g.add(plugBase, cap);

    if (!o.skipWire) {
      const wireCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.028, headBaseY + 0.104, -0.01),
        new THREE.Vector3(0.042, headBaseY + 0.145, -0.03),
        new THREE.Vector3(0.035, headBaseY + 0.175, -0.07)
      ]);
      const wire = new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 12, 0.0052, 6, false), htLeadMat);
      g.add(wire);
    }

    return g;
  }

  // Детализированный двигатель целиком (литой картер, крышки с болтами, цилиндры, карбюратор, рычаги)
  function createEngineAssembly(spec, castMat, alloyMat, barrelMat, finMat, chromeMat, frameMat, rubberMat) {
    const eng = new THREE.Group();

    // 1. Скульптурный литой картер (коленвал спереди + КПП сзади, ExtrudeGeometry с фаской)
    const caseShape = new THREE.Shape();
    caseShape.moveTo(-0.15, -0.07);
    caseShape.quadraticCurveTo(-0.19, 0.01, -0.14, 0.09);
    caseShape.lineTo(0.08, 0.095);
    caseShape.quadraticCurveTo(0.18, 0.08, 0.18, -0.01);
    caseShape.quadraticCurveTo(0.17, -0.09, 0.07, -0.095);
    caseShape.lineTo(-0.08, -0.095);
    caseShape.quadraticCurveTo(-0.15, -0.095, -0.15, -0.07);

    const caseGeo = new THREE.ExtrudeGeometry(caseShape, {
      depth: 0.19,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.018,
      bevelSegments: 3,
      curveSegments: 12
    });
    caseGeo.translate(0, 0, -0.095);
    caseGeo.rotateY(-Math.PI / 2); // -X становится -Z (перед картера!)
    const crankcase = new THREE.Mesh(caseGeo, castMat);
    crankcase.position.set(0, 0.425, -0.01);
    crankcase.castShadow = true;
    eng.add(crankcase);

    // Оребрение масляного поддона снизу картера
    for (let i = -2; i <= 2; i++) {
      const sumpFin = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.014, 0.25), castMat);
      sumpFin.position.set(i * 0.035, 0.315, -0.01);
      eng.add(sumpFin);
    }

    // 2. Боковые полированные крышки картера (сцепление / генератор) + болты крепления
    const coverShape = new THREE.Shape();
    if (spec.id === 'jawa') {
      // Знаменитая обтекаемая крышка «яйцо» Явы-638 (фото 3)
      coverShape.moveTo(-0.125, -0.045);
      coverShape.quadraticCurveTo(-0.155, 0.03, -0.09, 0.082);
      coverShape.quadraticCurveTo(0.02, 0.092, 0.13, 0.055);
      coverShape.quadraticCurveTo(0.165, 0.0, 0.125, -0.068);
      coverShape.lineTo(-0.08, -0.072);
      coverShape.closePath();
    } else if (spec.id === 'voskhod') {
      // Каплевидная крышка ЗиД Восхода (фото 4)
      coverShape.absarc(-0.045, 0.0, 0.082, Math.PI * 0.5, Math.PI * 1.5, false);
      coverShape.lineTo(0.115, -0.062);
      coverShape.absarc(0.115, 0.0, 0.062, -Math.PI * 0.5, Math.PI * 0.5, false);
      coverShape.closePath();
    } else {
      // Двухсекционная крышка Ижа Планеты-5 / Урала (фото 1)
      coverShape.absarc(-0.055, 0.005, 0.088, Math.PI * 0.5, Math.PI * 1.5, false);
      coverShape.lineTo(0.105, -0.072);
      coverShape.absarc(0.105, 0.0, 0.072, -Math.PI * 0.5, Math.PI * 0.5, false);
      coverShape.closePath();
    }

    const coverGeo = new THREE.ExtrudeGeometry(coverShape, {
      depth: 0.034,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
      curveSegments: 14
    });
    coverGeo.translate(0, 0, -0.017);
    coverGeo.rotateY(-Math.PI / 2);

    const boltGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.014, 6);
    boltGeo.rotateZ(Math.PI / 2);

    for (const sx of [-1, 1]) {
      const sideCover = new THREE.Mesh(coverGeo, alloyMat);
      sideCover.position.set(sx * 0.125, 0.42, 0.00);
      sideCover.castShadow = true;
      eng.add(sideCover);

      // Болты крышки и маслозаливная пробка
      for (const [bz, by] of [[-0.11, 0.02], [-0.04, 0.075], [0.06, 0.068], [0.13, 0.0], [0.05, -0.068], [-0.06, -0.068]]) {
        const bolt = new THREE.Mesh(boltGeo, chromeMat);
        bolt.position.set(sx * 0.152, 0.42 + by, bz);
        eng.add(bolt);
      }

      // Центральный лючок / эмблема на крышке
      const centerBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.048, 0.018, 16), alloyMat);
      centerBoss.rotation.z = Math.PI / 2;
      centerBoss.position.set(sx * 0.152, 0.425, -0.045);
      eng.add(centerBoss);
    }

    // 3. Цилиндры и специфика каждого двигателя
    if (spec.id === 'ural') {
      // Оппозит Урал 650: генератор сверху, передняя крышка ГРМ, горизонтальные цилиндры + штанги толкателей + 2 карбюратора!
      const frontCover = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.092, 0.065, 16), alloyMat);
      frontCover.rotation.x = Math.PI / 2;
      frontCover.position.set(0, 0.45, -0.19);
      eng.add(frontCover);

      // Генератор Г-424 сверху картера
      const gen = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.18, 14), castMat);
      gen.rotation.x = Math.PI / 2;
      gen.position.set(0, 0.56, -0.06);
      eng.add(gen);

      // Корпус воздушного фильтра над КПП
      const airBox = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.11, 16), frameMat);
      airBox.position.set(0, 0.57, 0.11);
      eng.add(airBox);

      const genWire = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.025, 0.585, -0.11),
            new THREE.Vector3(0.045, 0.665, -0.24),
            new THREE.Vector3(0.032, 0.745, -0.43)
          ]),
          10,
          0.0052,
          5,
          false
        ),
        rubberMat
      );
      eng.add(genWire);

      // Двухвыводная катушка зажигания на раме спереди и оба ВВ-провода к свечам оппозита
      const uralCoil = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.072, 10), frameMat);
      uralCoil.rotation.z = Math.PI / 2;
      uralCoil.position.set(0, 0.655, -0.18);
      eng.add(uralCoil);

      const htMatUral = new THREE.MeshStandardMaterial({ color: 0xa4281c, roughness: 0.44 });
      for (const sx of [-1, 1]) {
        const cyl = createFinnedCylinder(
          { w: 0.165, d: 0.165, h: 0.14, fins: 6, skipWire: true },
          barrelMat,
          finMat,
          alloyMat,
          chromeMat,
          rubberMat
        );
        cyl.rotation.z = -sx * (Math.PI / 2);
        cyl.position.set(sx * 0.215, 0.455, -0.05);
        eng.add(cyl);

        // Внешний бронепровод от свечи цилиндра до катушки под баком
        const sparkCap = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.012, 0.032, 8), htMatUral);
        sparkCap.position.set(sx * 0.295, 0.525, -0.02);
        sparkCap.rotation.z = -sx * 0.35;
        const htLead = new THREE.Mesh(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              new THREE.Vector3(sx * 0.30, 0.54, -0.02),
              new THREE.Vector3(sx * 0.24, 0.635, -0.09),
              new THREE.Vector3(sx * 0.08, 0.675, -0.16),
              new THREE.Vector3(sx * 0.02, 0.655, -0.18)
            ]),
            12,
            0.0052,
            6,
            false
          ),
          htMatUral
        );
        eng.add(sparkCap, htLead);

        // Ребристая алюминиевая клапанная крышка на торце цилиндра
        const vc = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.135, 0.135), alloyMat);
        vc.position.set(sx * 0.345, 0.455, -0.05);
        vc.castShadow = true;
        eng.add(vc);
        for (const ry of [-0.032, 0, 0.032]) {
          const vcRib = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.012, 0.115), alloyMat);
          vcRib.position.set(sx * 0.348, 0.455 + ry, -0.05);
          eng.add(vcRib);
        }

        // Две хромированные трубки штанг толкателей под цилиндром!
        for (const pz of [-0.075, -0.025]) {
          const pushRod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.20, 6), chromeMat);
          pushRod.rotation.z = Math.PI / 2;
          pushRod.position.set(sx * 0.22, 0.375, pz);
          eng.add(pushRod);
        }

        // Индивидуальный карбюратор позади каждого цилиндра и воздушный патрубок
        const scCarb = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.075, 10), alloyMat);
        scCarb.position.set(sx * 0.22, 0.48, 0.07);
        const scBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.14, 8), rubberMat);
        scBoot.rotation.z = sx * 0.4;
        scBoot.rotation.x = 0.55;
        scBoot.position.set(sx * 0.12, 0.53, 0.09);
        eng.add(scCarb, scBoot);
      }
    } else if (spec.id === 'jawa') {
      // Двухцилиндровая Ява-350 638 (фото 3): два широких квадратных алюминиевых цилиндра рядом
      for (const sx of [-0.078, 0.078]) {
        const cyl = createFinnedCylinder(
          { w: 0.145, d: 0.17, h: 0.155, fins: 8 },
          barrelMat,
          alloyMat,
          alloyMat,
          chromeMat,
          rubberMat
        );
        cyl.rotation.x = 0.20;
        cyl.position.set(sx, 0.585, -0.07);
        eng.add(cyl);
      }
    } else {
      // Иж Планета-5 (фото 1) и Восход-3М (фото 4): мощный одноцилиндровый блок 2Т
      const isVoskhod = spec.id === 'voskhod';
      const cyl = createFinnedCylinder(
        {
          w: isVoskhod ? 0.155 : 0.195,
          d: isVoskhod ? 0.155 : 0.185,
          h: isVoskhod ? 0.145 : 0.175,
          fins: isVoskhod ? 8 : 9
        },
        barrelMat,
        isVoskhod ? finMat : barrelMat,
        alloyMat,
        chromeMat,
        rubberMat
      );
      cyl.rotation.x = 0.18;
      cyl.position.set(0, isVoskhod ? 0.575 : 0.595, -0.07);
      eng.add(cyl);
    }

    // 4. Детальный карбюратор, катушка зажигания под баком и электропроводка двигателя
    const wireLoomMat = rubberMat;
    if (spec.id !== 'ural') {
      const carbBody = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.078, 10), alloyMat);
      carbBody.position.set(0, 0.555, 0.075);
      const floatBowl = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.044, 0.052), alloyMat);
      floatBowl.position.set(0, 0.515, 0.078);
      const slideCap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.024, 10), chromeMat);
      slideCap.position.set(0, 0.60, 0.075);
      const airBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.11, 10), rubberMat);
      airBoot.rotation.x = Math.PI / 2;
      airBoot.position.set(0, 0.555, 0.145);

      // Катушка(и) зажигания под хребтом рамы и вывод бронепровода от свечи + жгут генератора к бардачку
      const coilOffsets = spec.id === 'jawa' ? [-0.048, 0.048] : [0.042];
      const htLeadMat2 = new THREE.MeshStandardMaterial({ color: 0xa4281c, roughness: 0.44 });
      for (const cx of coilOffsets) {
        const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.068, 10), frameMat);
        coil.rotation.x = Math.PI / 2;
        coil.position.set(cx, 0.72, -0.14);
        eng.add(coil);

        const plugTopY = spec.id === 'voskhod' ? 0.735 : 0.755;
        const leadCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(cx * 1.15, plugTopY, -0.11),
          new THREE.Vector3(cx * 1.1, plugTopY + 0.03, -0.12),
          new THREE.Vector3(cx, 0.72, -0.11)
        ]);
        eng.add(new THREE.Mesh(new THREE.TubeGeometry(leadCurve, 8, 0.005, 5, false), htLeadMat2));
      }

      // Главный жгут проводов от генератора вдоль картера вверх к аккумулятору/бардачку и к фаре
      const genLoom = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.11, 0.45, 0.02),
            new THREE.Vector3(0.12, 0.52, 0.10),
            new THREE.Vector3(0.11, 0.61, 0.18)
          ]),
          8,
          0.005,
          5,
          false
        ),
        wireLoomMat
      );
      const frameLoom = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.035, 0.73, -0.16),
            new THREE.Vector3(0.038, 0.76, -0.32),
            new THREE.Vector3(0.025, 0.78, -0.46)
          ]),
          8,
          0.005,
          5,
          false
        ),
        wireLoomMat
      );
      eng.add(genLoom, frameLoom);

      // Топливный шланг от бензокрана под баком к карбюратору
      const hoseCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.045, 0.72, -0.02),
        new THREE.Vector3(-0.04, 0.64, 0.03),
        new THREE.Vector3(-0.015, 0.56, 0.068)
      ]);
      const fuelHose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 8, 0.0055, 5, false), rubberMat);
      eng.add(carbBody, floatBowl, slideCap, airBoot, fuelHose);
    }

    // 5. Ножные органы управления: изогнутый кикстартер (справа, с поворотной осью), педаль тормоза, лапка КПП
    const uralFootShiftZ = spec.id === 'ural' ? 0.11 : 0;
    const uralFootShiftX = spec.id === 'ural' ? 0.04 : 0;
    const kickLeverPivot = new THREE.Group();
    kickLeverPivot.position.set(0.14 + uralFootShiftX * 0.5, 0.40, 0.11 + uralFootShiftZ * 0.5);
    const kickCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.035, 0.01, 0.04),
      new THREE.Vector3(0.035, 0.09, 0.08),
      new THREE.Vector3(0.080, 0.11, 0.08)
    ]);
    const kickLever = new THREE.Mesh(new THREE.TubeGeometry(kickCurve, 12, 0.009, 6, false), chromeMat);
    const kickRubber = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.055, 8), rubberMat);
    kickRubber.rotation.z = Math.PI / 2;
    kickRubber.position.set(0.085, 0.11, 0.08);
    kickLeverPivot.add(kickLever, kickRubber);
    eng.add(kickLeverPivot);
    eng.userData.kickLeverPivot = kickLeverPivot;

    // Лапка КПП (слева, изогнута к подножке; у Урала вынесена назад за оппозитные цилиндры)
    const shiftLeverPivot = new THREE.Group();
    shiftLeverPivot.position.set(-0.14 - uralFootShiftX * 0.5, 0.36, 0.09 + uralFootShiftZ);
    const shiftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.035 - uralFootShiftX * 0.4, -0.025, -0.04),
      new THREE.Vector3(-0.04 - uralFootShiftX * 0.6, -0.035, -0.10),
      new THREE.Vector3(-0.085 - uralFootShiftX * 0.7, -0.035, -0.10)
    ]);
    const shiftLever = new THREE.Mesh(new THREE.TubeGeometry(shiftCurve, 10, 0.0075, 6, false), chromeMat);
    const shiftRubber = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.042, 8), rubberMat);
    shiftRubber.rotation.z = Math.PI / 2;
    shiftRubber.position.set(-0.068 - uralFootShiftX * 0.65, -0.035, -0.10);
    shiftLeverPivot.add(shiftLever, shiftRubber);
    eng.add(shiftLeverPivot);
    eng.userData.shiftLeverPivot = shiftLeverPivot;

    // Педаль заднего тормоза (справа) и тормозная тяга к заднему барабану
    const brakePedalCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.14 + uralFootShiftX * 0.5, 0.34, 0.12 + uralFootShiftZ),
      new THREE.Vector3(0.175 + uralFootShiftX * 0.6, 0.31, 0.04 + uralFootShiftZ),
      new THREE.Vector3(0.18 + uralFootShiftX * 0.7, 0.32, -0.02 + uralFootShiftZ),
      new THREE.Vector3(0.22 + uralFootShiftX * 0.8, 0.32, -0.02 + uralFootShiftZ)
    ]);
    const brakePedal = new THREE.Mesh(new THREE.TubeGeometry(brakePedalCurve, 10, 0.008, 6, false), chromeMat);
    const brakeRod = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.62, 5), chromeMat);
    brakeRod.rotation.x = Math.PI / 2;
    brakeRod.position.set(0.125, 0.33, 0.44);
    eng.add(brakePedal, brakeRod);

    return eng;
  }

  function createExhaustAssembly(curvePts, mufflerPos, mufflerPitch, mufflerScale, chromeMat, darkMat, flangeMat) {
    const g = new THREE.Group();
    const sc = mufflerScale || 1.0;
    const dirY = -Math.sin(mufflerPitch);
    const dirZ = Math.cos(mufflerPitch);
    const neckPos = new THREE.Vector3(
      mufflerPos.x,
      mufflerPos.y - dirY * 0.455 * sc,
      mufflerPos.z - dirZ * 0.455 * sc
    );
    const preNeckPos = new THREE.Vector3(
      mufflerPos.x,
      neckPos.y - dirY * 0.14 * sc,
      neckPos.z - dirZ * 0.14 * sc
    );
    const insidePos = new THREE.Vector3(
      mufflerPos.x,
      neckPos.y + dirY * 0.045 * sc,
      neckPos.z + dirZ * 0.045 * sc
    );

    const fullPts = curvePts.concat([preNeckPos, neckPos, insidePos]);
    const curve = new THREE.CatmullRomCurve3(fullPts);
    const header = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.023, 10, false), chromeMat);
    header.castShadow = true;
    g.add(header);

    // Ребристая гайка / фланец крепления колена прямо к выпускному окну цилиндра
    const portPos = fullPts[0];
    const portDir = curve.getTangent(0).normalize();
    const nutMat = flangeMat || chromeMat;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.036, 0.036, 12), nutMat);
    collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), portDir);
    collar.position.copy(portPos).addScaledVector(portDir, 0.015);
    g.add(collar);

    const lathePts = [
      new THREE.Vector2(0.024, -0.46),
      new THREE.Vector2(0.045, -0.26),
      new THREE.Vector2(0.048, 0.28),
      new THREE.Vector2(0.036, 0.42),
      new THREE.Vector2(0.025, 0.46)
    ];
    const mufGeo = new THREE.LatheGeometry(lathePts, 14);
    mufGeo.rotateX(Math.PI / 2);
    const muffler = new THREE.Mesh(mufGeo, chromeMat);
    muffler.position.copy(mufflerPos);
    muffler.rotation.x = mufflerPitch;
    muffler.scale.setScalar(sc);
    muffler.castShadow = true;
    g.add(muffler);

    // Хомут обжима в месте стыка патрубка и глушителя + крепёжная скоба к раме
    const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.029 * sc, 0.029 * sc, 0.034 * sc, 12), nutMat);
    clamp.rotation.x = Math.PI / 2 + mufflerPitch;
    clamp.position.copy(neckPos);
    g.add(clamp);

    const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.14, 0.026), nutMat);
    hanger.position.set(mufflerPos.x * 0.92, mufflerPos.y + 0.055, mufflerPos.z - 0.04);
    g.add(hanger);

    const bore = new THREE.Mesh(new THREE.CircleGeometry(0.021 * sc, 10), darkMat);
    bore.position.set(
      mufflerPos.x,
      mufflerPos.y + dirY * 0.462 * sc,
      mufflerPos.z + dirZ * 0.462 * sc
    );
    bore.rotation.x = mufflerPitch;
    g.add(bore);

    const tipNode = new THREE.Object3D();
    tipNode.position.copy(bore.position);
    g.add(tipNode);
    g.userData.tipNode = tipNode;

    return g;
  }

  // Параметрический 3D-бак, индивидуально повторяющий оригинальные формы Иж, Урал, Ява-638 и Восход-3М
  function createSculptedTank(spec, paintMat, chromeMat, rubberMat, textures) {
    const g = new THREE.Group();

    const len = spec.id === 'ural' ? 0.50 : (spec.id === 'jawa' ? 0.56 : 0.54);
    const halfLen = len * 0.5;

    function tankProfile(u) {
      // Мягкое скругление самого переднего и самого заднего торцов
      let endTaper = 1.0;
      if (u < 0.08) {
        const s = u / 0.08;
        endTaper = 0.18 + 0.82 * Math.sqrt(Math.max(0, 1 - (1 - s) * (1 - s)));
      } else if (u > 0.92) {
        const s = (1 - u) / 0.08;
        endTaper = 0.18 + 0.82 * Math.sqrt(Math.max(0, 1 - (1 - s) * (1 - s)));
      }

      if (spec.id === 'ural') {
        // Округлая капля Урала (фото 2): широкий пузатый перед/середина, узкий хвост к седлу
        const yTop = 0.015 + Math.sin(Math.pow(u, 0.72) * Math.PI) * 0.185;
        const yBot = -0.025 + u * 0.025;
        const baseW = 0.065 + Math.sin(Math.pow(u, 0.58) * Math.PI) * 0.122;
        return { yTop, yBot, halfW: baseW * endTaper, sharpness: 0.18, flatTop: 0.15 };
      }

      if (spec.id === 'jawa') {
        // Угловато-клиновидный бак Явы-638 (фото 3): высокая передняя грань, плоская верхняя полка, сужение к седлу
        const yTop = u < 0.18
          ? 0.06 + (u / 0.18) * 0.135
          : 0.195 - Math.pow((u - 0.18) / 0.82, 1.15) * 0.145;
        const yBot = -0.038 + Math.pow(u, 1.4) * 0.055;
        const baseW = 0.115 + Math.sin(Math.pow(u, 0.55) * Math.PI) * 0.062 - u * 0.045;
        return { yTop, yBot, halfW: Math.max(0.05, baseW) * endTaper, sharpness: 0.82, flatTop: 0.36 };
      }

      if (spec.id === 'voskhod') {
        // Плавный грушевидный бак Восхода-3М (фото 4): мягкие округлые плечи и спад
        const yTop = u < 0.22
          ? 0.03 + Math.sin((u / 0.22) * Math.PI * 0.5) * 0.155
          : 0.185 - Math.pow((u - 0.22) / 0.78, 1.25) * 0.145;
        const yBot = -0.032 + u * 0.035;
        const baseW = 0.085 + Math.sin(Math.pow(u, 0.6) * Math.PI) * 0.082 - u * 0.035;
        return { yTop, yBot, halfW: Math.max(0.048, baseW) * endTaper, sharpness: 0.38, flatTop: 0.22 };
      }

      // Иж Планета-5 (фото 1): широкие скулы спереди, плоская слегка выпуклая верхняя полка, сужение с выемкой сзади
      const yTop = u < 0.20
        ? 0.04 + Math.sin((u / 0.20) * Math.PI * 0.5) * 0.155
        : 0.195 - Math.pow((u - 0.20) / 0.80, 1.2) * 0.140;
      const yBot = -0.036 + Math.pow(u, 1.5) * 0.045;
      const baseW = 0.105 + Math.sin(Math.pow(u, 0.55) * Math.PI) * 0.072 - u * 0.042;
      return { yTop, yBot, halfW: Math.max(0.052, baseW) * endTaper, sharpness: 0.66, flatTop: 0.32 };
    }

    function kneeIndent(u, absV) {
      // Реальная 3D-выемка под колени в задней половине боковин (Иж, Ява, Восход)
      if (spec.id === 'ural') return 0;
      const uStart = spec.id === 'jawa' ? 0.45 : 0.50;
      const uEnd = spec.id === 'jawa' ? 0.94 : 0.88;
      if (u < uStart || u > uEnd || absV < 0.36 || absV > 0.95) return 0;
      const ku = Math.sin(((u - uStart) / (uEnd - uStart)) * Math.PI);
      const kv = Math.sin(((absV - 0.36) / 0.59) * Math.PI);
      const depth = spec.id === 'jawa' ? 0.024 : 0.018;
      return depth * ku * kv;
    }

    function sampleTankPoint(u, v) {
      // u: 0 (перед) -> 1 (хвост); v: -1 (левый низ) .. 0 (верхний хребет) .. +1 (правый низ)
      const p = tankProfile(u);
      const absV = Math.abs(v);
      const signV = v < 0 ? -1 : (v > 0 ? 1 : 0);

      // Поперечный профиль: переход от округлого свода к гранёной полке по параметру sharpness
      const roundX = Math.sin(absV * Math.PI * 0.5);
      const roundY = Math.cos(absV * Math.PI * 0.5);

      const ft = p.flatTop;
      let boxyX, boxyY;
      if (absV <= ft) {
        boxyX = (absV / ft) * 0.62;
        boxyY = 1.0 - Math.pow(absV / ft, 2) * 0.08;
      } else if (absV <= ft + 0.14) {
        const t = (absV - ft) / 0.14;
        boxyX = 0.62 + t * 0.36;
        boxyY = 0.92 - t * 0.18;
      } else {
        const t = (absV - ft - 0.14) / (1.0 - ft - 0.14);
        boxyX = 0.98 + Math.sin(t * Math.PI * 0.7) * 0.04 - t * 0.08;
        boxyY = 0.74 * (1.0 - t);
      }

      const sh = p.sharpness;
      const xFrac = roundX * (1 - sh) + boxyX * sh;
      const yFrac = roundY * (1 - sh) + boxyY * sh;

      const xRaw = signV * p.halfW * xFrac;
      const indent = signV * kneeIndent(u, absV);
      const x = xRaw - indent;
      const y = p.yBot + (p.yTop - p.yBot) * yFrac;
      const z = -halfLen + u * len;

      return new THREE.Vector3(x, y, z);
    }

    function computeSurfaceNormal(u, v) {
      const eps = 0.015;
      const u0 = Math.max(0, u - eps);
      const u1 = Math.min(1, u + eps);
      const v0 = Math.max(-1, v - eps);
      const v1 = Math.min(1, v + eps);
      const pu = sampleTankPoint(u1, v).sub(sampleTankPoint(u0, v));
      const pv = sampleTankPoint(u, v1).sub(sampleTankPoint(u, v0));
      // Вдоль +Z (pu) и вправо/вниз (pv): pu x pv при v > 0 даёт +X наружу
      const n = new THREE.Vector3().crossVectors(pv, pu).normalize();
      if (v < 0 && n.x > 0) n.negate();
      if (v > 0 && n.x < 0) n.negate();
      return n;
    }

    // 1. Построение замкнутого 3D-меша бака (верх + бока + поджатое дно с туннелем под раму)
    const nu = 26;
    const nvTop = 20; // чётное: -1..+1
    const nvBot = 4;  // перемычка дна (из +1 обратно к -1)
    const totalV = nvTop + nvBot;

    const positions = [];
    const indices = [];

    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      const p = tankProfile(u);
      for (let iv = 0; iv <= nvTop; iv++) {
        const v = (iv / nvTop) * 2 - 1;
        const pt = sampleTankPoint(u, v);
        positions.push(pt.x, pt.y, pt.z);
      }
      // Туннель дна под хребет рамы
      const pRight = sampleTankPoint(u, 1);
      const pLeft = sampleTankPoint(u, -1);
      for (let ib = 1; ib <= nvBot; ib++) {
        const t = ib / nvBot;
        const bx = pRight.x * (1 - t) + pLeft.x * t;
        const tunnelLift = Math.sin(t * Math.PI) * 0.045;
        const by = p.yBot + tunnelLift;
        const bz = -halfLen + u * len;
        positions.push(bx, by, bz);
      }
    }

    function vIdx(iu, iv) {
      return iu * (totalV + 1) + iv;
    }

    for (let iu = 0; iu < nu; iu++) {
      for (let iv = 0; iv < totalV; iv++) {
        const ivNext = iv + 1;
        const a = vIdx(iu, iv);
        const b = vIdx(iu + 1, iv);
        const c = vIdx(iu, ivNext);
        const d = vIdx(iu + 1, ivNext);
        // Обход так, чтобы нормаль смотрела строго наружу (+Y сверху)
        indices.push(a, b, c, b, d, c);
      }
    }

    // Закрываем передний (iu=0) и задний (iu=nu) микро-торцы к центру
    const cFront = positions.length / 3;
    const pF = tankProfile(0);
    positions.push(0, (pF.yTop + pF.yBot) * 0.5, -halfLen);
    for (let iv = 0; iv < totalV; iv++) {
      indices.push(cFront, vIdx(0, iv), vIdx(0, iv + 1));
    }

    const cBack = positions.length / 3;
    const pB = tankProfile(1);
    positions.push(0, (pB.yTop + pB.yBot) * 0.5, halfLen);
    for (let iv = 0; iv < totalV; iv++) {
      indices.push(cBack, vIdx(nu, iv + 1), vIdx(nu, iv));
    }

    const tankGeo = new THREE.BufferGeometry();
    tankGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    tankGeo.setIndex(indices);
    tankGeo.computeVertexNormals();

    const body = new THREE.Mesh(tankGeo, paintMat);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Хелпер для построения конформной изогнутой накладки / эмблемы точно по форме бака!
    function createConformalPatch(uMin, uMax, absVTop, absVBot, sideSign, offset, thickness, mat, flipUForRight) {
      const su = 10;
      const sv = 6;
      const pPos = [];
      const pUv = [];
      const pIdx = [];

      const layers = thickness > 0 ? 2 : 1;
      for (let layer = 0; layer < layers; layer++) {
        const off = layer === 0 ? offset : -0.002;
        for (let iu = 0; iu <= su; iu++) {
          const tu = iu / su;
          const u = uMin + tu * (uMax - uMin);
          for (let iv = 0; iv <= sv; iv++) {
            const tv = iv / sv;
            const absV = absVTop + tv * (absVBot - absVTop);
            const v = sideSign * absV;
            const pt = sampleTankPoint(u, v);
            const n = computeSurfaceNormal(u, v);
            pt.addScaledVector(n, off);
            pPos.push(pt.x, pt.y, pt.z);
            const texU = flipUForRight ? (1.0 - tu) : tu;
            const texV = 1.0 - tv;
            pUv.push(texU, texV);
          }
        }
      }

      const stride = (su + 1) * (sv + 1);
      for (let iu = 0; iu < su; iu++) {
        for (let iv = 0; iv < sv; iv++) {
          const a = iu * (sv + 1) + iv;
          const b = (iu + 1) * (sv + 1) + iv;
          const c = iu * (sv + 1) + (iv + 1);
          const d = (iu + 1) * (sv + 1) + (iv + 1);
          if (sideSign > 0) {
            pIdx.push(a, b, c, b, d, c);
          } else {
            pIdx.push(a, c, b, b, c, d);
          }
        }
      }

      if (layers === 2) {
        // Сшивка боковых кромок толстой 3D-накладки обратно к баку
        for (let iu = 0; iu < su; iu++) {
          const t0 = iu * (sv + 1);
          const t1 = (iu + 1) * (sv + 1);
          const b0 = stride + t0;
          const b1 = stride + t1;
          if (sideSign > 0) pIdx.push(t0, b0, t1, t1, b0, b1);
          else pIdx.push(t0, t1, b0, t1, b1, b0);

          const et0 = iu * (sv + 1) + sv;
          const et1 = (iu + 1) * (sv + 1) + sv;
          const eb0 = stride + et0;
          const eb1 = stride + et1;
          if (sideSign > 0) pIdx.push(et0, et1, eb0, et1, eb1, eb0);
          else pIdx.push(et0, eb0, et1, et1, eb0, eb1);
        }
        for (let iv = 0; iv < sv; iv++) {
          const f0 = iv;
          const f1 = iv + 1;
          const bf0 = stride + f0;
          const bf1 = stride + f1;
          if (sideSign > 0) pIdx.push(f0, f1, bf0, f1, bf1, bf0);
          else pIdx.push(f0, bf0, f1, f1, bf0, bf1);

          const r0 = su * (sv + 1) + iv;
          const r1 = su * (sv + 1) + iv + 1;
          const br0 = stride + r0;
          const br1 = stride + r1;
          if (sideSign > 0) pIdx.push(r0, br0, r1, r1, br0, br1);
          else pIdx.push(r0, r1, br0, r1, br0, br1);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pPos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(pUv, 2));
      geo.setIndex(pIdx);
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, mat);
    }

    // 2. Конформные шильдики, нигрипсы и канты по каждой из 4 моделей
    const decalMat = new THREE.MeshStandardMaterial({
      map: textures.createTankDecalTexture(spec.id, spec.color, spec.stripeColor),
      roughness: 0.28,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });
    g.userData.decalMat = decalMat;

    if (spec.id === 'ural') {
      // Фирменный светло-кремовый кант-цировка по всему нижнему контуру бака Урала (фото 2!)
      const creamMat = new THREE.MeshStandardMaterial({ color: 0xece4c8, roughness: 0.42 });
      for (const sx of [-1, 1]) {
        const seamPts = [];
        for (let i = 0; i <= 18; i++) {
          const u = 0.02 + (i / 18) * 0.94;
          const pt = sampleTankPoint(u, sx * 0.92);
          seamPts.push(pt);
        }
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPts), 20, 0.0085, 6, false), creamMat));

        // Верхняя тонкая белая/кремовая цировка-полоса на щеке
        const topStripePts = [];
        for (let i = 0; i <= 14; i++) {
          const u = 0.08 + (i / 14) * 0.80;
          const pt = sampleTankPoint(u, sx * 0.48);
          const n = computeSurfaceNormal(u, sx * 0.48);
          topStripePts.push(pt.addScaledVector(n, 0.002));
        }
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(topStripePts), 16, 0.003, 5, false), creamMat));
      }
    } else if (spec.id === 'jawa') {
      // Ява-350 (638): крупная белая надпись JAWA спереди + большой чёрный клин под колени сзади
      for (const sx of [-1, 1]) {
        g.add(createConformalPatch(0.16, 0.44, 0.40, 0.72, sx, 0.003, 0, decalMat, sx > 0));
        g.add(createConformalPatch(0.47, 0.92, 0.36, 0.94, sx, 0.007, 0.009, rubberMat, sx > 0));
      }
    } else if (spec.id === 'voskhod') {
      // Восход-3М: круглая эмблема ЗиД спереди + резиновый нигрипс в выемке сзади
      for (const sx of [-1, 1]) {
        g.add(createConformalPatch(0.16, 0.38, 0.44, 0.74, sx, 0.003, 0, decalMat, sx > 0));
        g.add(createConformalPatch(0.50, 0.84, 0.44, 0.84, sx, 0.008, 0.010, rubberMat, sx > 0));
      }
    } else {
      // Иж Планета-5: чёрная плашка "ИЖ" на щеке + толстая вертикально-прямоугольная ребристая накладка
      for (const sx of [-1, 1]) {
        g.add(createConformalPatch(0.18, 0.45, 0.46, 0.76, sx, 0.003, 0, decalMat, sx > 0));
        g.add(createConformalPatch(0.52, 0.82, 0.42, 0.88, sx, 0.009, 0.011, rubberMat, sx > 0));
      }
    }

    // 3. Горловина и крышка бензобака + бензокран снизу слева
    const capU = spec.id === 'ural' ? 0.36 : 0.25;
    const capBase = sampleTankPoint(capU, 0);
    const capMat = (spec.id === 'izh' || spec.id === 'ural' || spec.id === 'voskhod') ? rubberMat : chromeMat;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.018, 16), chromeMat);
    neck.position.set(0, capBase.y + 0.006, capBase.z);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 0.018, 16), capMat);
    cap.position.set(0, capBase.y + 0.018, capBase.z);
    g.add(neck, cap);

    // Бензокран под левым краем бака
    const petcockPt = sampleTankPoint(0.55, -0.82);
    const petcock = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.032, 8), chromeMat);
    petcock.position.set(petcockPt.x * 0.7, petcockPt.y - 0.015, petcockPt.z);
    g.add(petcock);

    return g;
  }

  function createTurnSignal(amberMat, chromeMat, dirX) {
    const g = new THREE.Group();
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.08, 6), chromeMat);
    stalk.rotation.z = Math.PI / 2;
    stalk.position.x = dirX * 0.04;
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.055, 10), chromeMat);
    housing.rotation.x = Math.PI / 2;
    housing.position.x = dirX * 0.085;
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.027, 10, 8), amberMat);
    lens.position.set(dirX * 0.085, 0, -0.022);
    g.add(stalk, housing, lens);
    return g;
  }

  function orientLimbSegment(pivot, startPos, endPos) {
    const dx = endPos.x - startPos.x;
    const dy = endPos.y - startPos.y;
    const dz = endPos.z - startPos.z;
    const len = Math.max(0.001, Math.hypot(dx, dy, dz));
    pivot.position.copy(startPos);
    const dirX = dx / len;
    const dirY = dy / len;
    const dirZ = dz / len;
    const dot = dirY;
    if (dot > 0.9998) {
      pivot.quaternion.set(0, 0, 0, 1);
    } else if (dot < -0.9998) {
      pivot.quaternion.set(1, 0, 0, 0);
    } else {
      // От вектора (0,1,0) к (dirX, dirY, dirZ): cross = (dirZ, 0, -dirX)
      const q = pivot.quaternion;
      q.set(dirZ, 0, -dirX, 1 + dot).normalize();
    }
    return len;
  }

  function createDetailedRider(spec, frameMat, rubberMat, chromeMat, textures) {
    const riderGroup = new THREE.Group();

    const initialFaceHair = 'clean';
    const jacketMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.createJacketTexture(spec.jacketColor, false),
      roughness: 0.68,
      metalness: 0.08
    });
    const jacketPlainMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.createJacketTexture(spec.jacketColor, true),
      roughness: 0.68,
      metalness: 0.06
    });
    const pantsMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.createPantsTexture('#262e38'),
      roughness: 0.84
    });
    const helmetMat = new THREE.MeshStandardMaterial({
      color: spec.helmetColor,
      roughness: 0.24,
      metalness: 0.14
    });
    const leatherMat = new THREE.MeshStandardMaterial({
      color: 0x1e1a18,
      roughness: 0.62,
      metalness: 0.06
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xd9ad8c,
      roughness: 0.64
    });
    const faceMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.createRiderFaceTexture(initialFaceHair),
      roughness: 0.62
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x2e2017,
      roughness: 0.88
    });
    const furMat = new THREE.MeshStandardMaterial({
      color: 0x3b332c,
      roughness: 0.96
    });
    const knitMat = new THREE.MeshStandardMaterial({
      color: 0x23262b,
      roughness: 0.92
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4b263,
      roughness: 0.30,
      metalness: 0.78
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xf0eadb,
      roughness: 0.32
    });
    const goggleGlassMat = new THREE.MeshStandardMaterial({
      color: 0x6ba6c4,
      roughness: 0.08,
      metalness: 0.75
    });
    const scarfMat = new THREE.MeshStandardMaterial({
      color: 0xa82420,
      roughness: 0.86
    });

    const isUral = spec.id === 'ural';
    const hipZ = 0.265;

    // 1. Таз и пояс (плотная посадка строго ПОВЕРХ подушки седла без проваливания)
    const hipsGroup = new THREE.Group();
    hipsGroup.position.set(0, 0.916, hipZ);
    riderGroup.add(hipsGroup);

    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.148, 18, 12), pantsMat);
    pelvis.scale.set(1.06, 0.44, 0.84);
    pelvis.castShadow = true;
    hipsGroup.add(pelvis);

    // 2. Скульптурный торс (Lathe-профиль с грудной клеткой, талией, лацканами и воротом)
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 0.04, -0.01);
    const baseTorsoPitch = -0.39;
    torsoPivot.rotation.x = baseTorsoPitch;
    hipsGroup.add(torsoPivot);

    const torsoPts = [
      new THREE.Vector2(0.140, 0.00),
      new THREE.Vector2(0.145, 0.09),
      new THREE.Vector2(0.166, 0.21),
      new THREE.Vector2(0.184, 0.31),
      new THREE.Vector2(0.172, 0.39),
      new THREE.Vector2(0.125, 0.435),
      new THREE.Vector2(0.066, 0.455),
      new THREE.Vector2(0.000, 0.455)
    ];
    const chestGeo = new THREE.LatheGeometry(torsoPts, 20);
    const chest = new THREE.Mesh(chestGeo, jacketMat);
    chest.scale.set(1.18, 1.0, 0.72);
    chest.castShadow = true;
    torsoPivot.add(chest);

    // Поясной кожаный ремень поверх низа куртки с латунной пряжкой (движется вместе с торсом)
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.149, 0.152, 0.052, 20), leatherMat);
    belt.scale.set(1.20, 1.0, 0.74);
    belt.position.set(0, 0.032, 0);
    torsoPivot.add(belt);

    const buckleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.044, 0.016), brassMat);
    buckleFrame.position.set(0, 0.032, -0.114);
    const buckleInner = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.026, 0.018), leatherMat);
    buckleInner.position.set(0, 0.032, -0.113);
    torsoPivot.add(buckleFrame, buckleInner);

    // Поддетая трикотажная водолазка под расстёгнутым воротом
    const sweaterV = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.088, 0.11, 14), knitMat);
    sweaterV.position.set(0, 0.415, -0.028);
    torsoPivot.add(sweaterV);

    // Кожаный воротник с отложными лацканами и клёпками
    const collarBack = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.024, 8, 16, Math.PI * 1.32), jacketPlainMat);
    collarBack.rotation.x = Math.PI / 2 - 0.15;
    collarBack.rotation.z = -Math.PI * 0.16;
    collarBack.position.set(0, 0.44, 0.0);
    torsoPivot.add(collarBack);

    const chestExtras = [collarBack, sweaterV];
    for (const sx of [-1, 1]) {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.088, 0.010), jacketPlainMat);
      lapel.position.set(sx * 0.056, 0.376, -0.114);
      lapel.rotation.set(0.32, sx * -0.26, sx * -0.32);
      torsoPivot.add(lapel);

      const snapStud = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.008, 8), chromeMat);
      snapStud.rotation.x = Math.PI / 2 + 0.32;
      snapStud.position.set(sx * 0.068, 0.396, -0.115);
      torsoPivot.add(snapStud);

      // Погончики/усиление на плечах
      const epaulette = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.016, 0.082), jacketPlainMat);
      epaulette.position.set(sx * 0.135, 0.422, 0.0);
      epaulette.rotation.z = sx * -0.22;
      const epButton = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.008, 8), brassMat);
      epButton.position.set(sx * 0.102, 0.436, 0.0);
      torsoPivot.add(epaulette, epButton);
      chestExtras.push(lapel, snapStud, epaulette, epButton);

      // Боковые утяжки куртки с пряжками
      const sideStrap = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.028, 0.09), leatherMat);
      sideStrap.position.set(sx * 0.172, 0.095, -0.01);
      torsoPivot.add(sideStrap);
    }

    // Шарф мотоциклиста (плотно обхватывает шею, два хвоста закреплены строго у ворота за плечом!)
    const scarfGroup = new THREE.Group();
    const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.026, 10, 20), scarfMat);
    scarfCollar.rotation.x = Math.PI / 2 - 0.08;
    scarfCollar.position.set(0, 0.448, -0.008);
    scarfGroup.add(scarfCollar);

    // Небольшой узел шарфа сзади/сбоку у шеи (место выхода концов)
    const scarfKnot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), scarfMat);
    scarfKnot.scale.set(1.1, 0.85, 0.9);
    scarfKnot.position.set(-0.036, 0.446, 0.078);
    scarfGroup.add(scarfKnot);

    function createScarfRibbonSegment(len, wStart, wEnd, hasFringe) {
      const segs = 8;
      const g = new THREE.BoxGeometry(wStart, 0.008, len, 2, 1, segs);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i) + len * 0.5; // 0..len от точки крепления!
        const t = Math.max(0, Math.min(1, vz / len));
        const widthScale = (wStart + (wEnd - wStart) * t) / wStart;
        const archY = Math.sin(t * Math.PI) * 0.012;
        pos.setXYZ(i, vx * widthScale, vy + archY, vz);
      }
      g.computeVertexNormals();
      const mesh = new THREE.Mesh(g, scarfMat);
      mesh.castShadow = true;
      if (hasFringe) {
        for (let f = -2; f <= 2; f++) {
          const fringe = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.002, 0.024, 5), scarfMat);
          fringe.rotation.x = Math.PI / 2;
          fringe.position.set(f * (wEnd * 0.19), 0, len + 0.010);
          mesh.add(fringe);
        }
      }
      return mesh;
    }

    // Длинный основной хвост (2 сочленённых сегмента от ворота назад через левое плечо)
    const scarfTailA = new THREE.Group();
    scarfTailA.position.set(-0.042, 0.446, 0.082);
    const scarfTailABase = createScarfRibbonSegment(0.18, 0.046, 0.056, false);
    scarfTailA.add(scarfTailABase);

    const scarfTailATip = new THREE.Group();
    scarfTailATip.position.set(0, 0, 0.175);
    scarfTailATip.add(createScarfRibbonSegment(0.16, 0.056, 0.062, true));
    scarfTailA.add(scarfTailATip);
    scarfGroup.add(scarfTailA);

    // Второй чуть более короткий конец шарфа
    const scarfTailB = new THREE.Group();
    scarfTailB.position.set(-0.012, 0.440, 0.086);
    scarfTailB.add(createScarfRibbonSegment(0.21, 0.040, 0.052, true));
    scarfGroup.add(scarfTailB);

    scarfGroup.visible = false;
    torsoPivot.add(scarfGroup);

    // 3. Детализированная голова (шея, овал лица с челюстью, нос, уши, волосы, усы/щетина)
    const eyeAnchor = new THREE.Object3D();
    eyeAnchor.position.set(0, 0.565, 0.045);
    torsoPivot.add(eyeAnchor);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.46, -0.01);
    headGroup.rotation.x = 0.32;
    torsoPivot.add(headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.11, 14), skinMat);
    neck.position.set(0, 0.04, 0.0);
    headGroup.add(neck);

    const headCenter = new THREE.Group();
    headCenter.position.set(0, 0.145, -0.005);
    headGroup.add(headCenter);

    // Единый скульптурный череп и нижняя челюсть (без отдельной сферы подбородка — без зазоров и засветов)
    const skullGeo = new THREE.SphereGeometry(0.112, 28, 22);
    const sPos = skullGeo.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      let x = sPos.getX(i);
      let y = sPos.getY(i);
      let z = sPos.getZ(i);
      // Помним: череп будет повёрнут на +PI/2 вокруг Y, поэтому +X здесь — это ПЕРЁД лица!
      if (y < 0) {
        const t = Math.min(1, -y / 0.112); // 0 у скул -> 1 у низа подбородка
        // Сужаем челюсть к подбородку и слегка вытягиваем низ подбородка вперёд (+X)
        z *= 1.0 - t * 0.24;
        y *= 1.0 + t * 0.08;
        if (x > 0) {
          x *= 1.0 - t * 0.08;
          x += Math.sin(t * Math.PI) * 0.010;
        }
      }
      sPos.setXYZ(i, x, y, z);
    }
    skullGeo.computeVertexNormals();

    const skullMesh = new THREE.Mesh(skullGeo, faceMat);
    skullMesh.scale.set(0.92, 1.05, 1.00);
    skullMesh.rotation.y = Math.PI / 2;
    skullMesh.castShadow = true;
    headCenter.add(skullMesh);

    // Скульптурный нос и надбровная дуга
    const noseBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.015, 0.038, 8), skinMat);
    noseBridge.position.set(0, -0.004, -0.108);
    noseBridge.rotation.x = 0.24;
    const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), skinMat);
    noseTip.scale.set(1.0, 0.82, 1.08);
    noseTip.position.set(0, -0.019, -0.116);
    headCenter.add(noseBridge, noseTip);

    // Уши
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), skinMat);
      ear.scale.set(0.42, 1.18, 0.78);
      ear.position.set(sx * 0.102, -0.008, 0.008);
      ear.rotation.y = sx * -0.22;
      headCenter.add(ear);
    }

    // Объёмный затылок/чёлка волос под головным убором
    const hairBack = new THREE.Mesh(
      new THREE.SphereGeometry(0.115, 16, 12, Math.PI * 0.15, Math.PI * 0.70, 0.15, Math.PI * 0.58),
      hairMat
    );
    hairBack.scale.set(0.95, 1.02, 1.04);
    hairBack.position.set(0, 0.004, 0.006);
    headCenter.add(hairBack);

    // 3D-усы под носом (включаются при facialHair === 'mustache')
    const mustacheMesh = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.036, -0.040, -0.095),
          new THREE.Vector3(-0.014, -0.031, -0.108),
          new THREE.Vector3(0, -0.033, -0.110),
          new THREE.Vector3(0.014, -0.031, -0.108),
          new THREE.Vector3(0.036, -0.040, -0.095)
        ]),
        14,
        0.008,
        6,
        false
      ),
      hairMat
    );
    mustacheMesh.visible = false;
    headCenter.add(mustacheMesh);

    // 4. Головной убор №1 и №2: открытый советский мотошлем 3/4 (с козырьком или сфера)
    const helmetGroup = new THREE.Group();
    const helmetShell = new THREE.Mesh(
      new THREE.SphereGeometry(0.132, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.62),
      helmetMat
    );
    helmetShell.position.set(0, 0.018, 0.012);
    helmetShell.rotation.x = 0.50;
    helmetShell.castShadow = true;
    helmetGroup.add(helmetShell);

    // Боковые "щёки" шлема, прикрывающие уши
    for (const sx of [-1, 1]) {
      const earFlapShell = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.038, 12), helmetMat);
      earFlapShell.rotation.z = Math.PI / 2;
      earFlapShell.position.set(sx * 0.110, -0.018, 0.014);
      helmetGroup.add(earFlapShell);

      // Внутренняя мягкая подкладка шлема у скул
      const cheekPad = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.068, 0.062), leatherMat);
      cheekPad.position.set(sx * 0.102, -0.035, -0.016);
      helmetGroup.add(cheekPad);
    }

    // Резиновая окантовка точно по краю выреза лица + полоса ДОСААФ на макушке
    const helmetTrim = new THREE.Mesh(new THREE.TorusGeometry(0.123, 0.011, 8, 24), rubberMat);
    helmetTrim.rotation.x = Math.PI / 2 + 0.50;
    helmetTrim.position.set(0, -0.025, -0.011);
    helmetGroup.add(helmetTrim);

    const crownStripeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.102, -0.088),
      new THREE.Vector3(0, 0.146, -0.015),
      new THREE.Vector3(0, 0.138, 0.060),
      new THREE.Vector3(0, 0.095, 0.122),
      new THREE.Vector3(0, 0.022, 0.144)
    ]);
    const crownStripe = new THREE.Mesh(new THREE.TubeGeometry(crownStripeCurve, 16, 0.012, 6, false), stripeMat);
    crownStripe.scale.set(1.6, 0.35, 1.0);
    helmetGroup.add(crownStripe);

    // 3 металлические кнопки для козырька на лбу
    for (const kx of [-0.052, 0, 0.052]) {
      const snap = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 8), chromeMat);
      snap.rotation.x = Math.PI / 2 - 0.35;
      snap.position.set(kx, 0.092, -0.110);
      helmetGroup.add(snap);
    }

    // Изогнутый козырёк, плотно прилегающий к лобной части шлема
    const peak = new THREE.Mesh(
      new THREE.CylinderGeometry(0.174, 0.182, 0.014, 16, 1, false, Math.PI * 0.72, Math.PI * 0.56),
      leatherMat
    );
    peak.position.set(0, 0.086, 0.002);
    peak.rotation.x = 0.24;
    peak.castShadow = true;
    helmetGroup.add(peak);

    // Подбородочный ремешок: строго слева направо и чуть назад под челюсть (к шее)
    const chinStrap = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.0075, 6, 18, Math.PI * 1.04), leatherMat);
    chinStrap.rotation.set(-0.22, 0, Math.PI * 0.98);
    chinStrap.position.set(0, -0.018, 0.008);
    const strapClasp = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.018, 0.014), chromeMat);
    strapClasp.position.set(-0.088, -0.056, -0.004);
    helmetGroup.add(chinStrap, strapClasp);
    headCenter.add(helmetGroup);

    // 5. Головной убор №3: объёмная меховая шапка-ушанка
    const ushankaGroup = new THREE.Group();
    const uCrown = new THREE.Mesh(new THREE.SphereGeometry(0.128, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), helmetMat);
    uCrown.scale.set(1.0, 0.85, 1.06);
    uCrown.position.set(0, 0.042, 0.006);
    uCrown.castShadow = true;
    const uFront = new THREE.Mesh(
      new THREE.CylinderGeometry(0.132, 0.138, 0.095, 16, 1, false, Math.PI * 0.66, Math.PI * 0.68),
      furMat
    );
    uFront.position.set(0, 0.072, -0.010);
    const uFrontCap = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), furMat);
    uFrontCap.scale.set(2.05, 0.92, 0.78);
    uFrontCap.position.set(0, 0.075, -0.106);

    const uBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.134, 0.140, 0.125, 16, 1, false, -Math.PI * 0.34, Math.PI * 0.68),
      furMat
    );
    uBack.position.set(0, 0.018, 0.012);

    for (const sx of [-1, 1]) {
      const earFlap = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.042, 0.155, 10), furMat);
      earFlap.scale.set(0.55, 1.0, 1.15);
      earFlap.position.set(sx * 0.126, -0.012, 0.014);
      earFlap.rotation.z = sx * 0.14;
      const earTie = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 6), leatherMat);
      earTie.position.set(sx * 0.135, -0.098, 0.008);
      ushankaGroup.add(earFlap, earTie);
    }
    ushankaGroup.add(uCrown, uFront, uFrontCap, uBack);
    ushankaGroup.visible = false;
    headCenter.add(ushankaGroup);

    // 6. Головной убор №4: советская кепка-восьмиклинка
    const capGroup = new THREE.Group();
    const capCrown = new THREE.Mesh(new THREE.SphereGeometry(0.122, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), helmetMat);
    capCrown.scale.set(1.0, 0.68, 1.18);
    capCrown.position.set(0, 0.045, -0.008);
    capCrown.rotation.x = -0.12;
    capCrown.castShadow = true;
    const capButton = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.008, 10), helmetMat);
    capButton.position.set(0, 0.126, 0.008);
    const capBrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.172, 0.180, 0.012, 16, 1, false, Math.PI * 0.72, Math.PI * 0.56),
      helmetMat
    );
    capBrim.position.set(0, 0.044, -0.002);
    capBrim.rotation.x = 0.22;
    capGroup.add(capCrown, capButton, capBrim);
    capGroup.visible = false;
    headCenter.add(capGroup);

    // 7. Детализированные мотоочки («Авиаторы» / «Тёмные» / без очков)
    const gogglesGroup = new THREE.Group();
    const goggleStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.136, 0.026, 20, 1, true), rubberMat);
    goggleStrap.position.set(0, 0.012, 0.01);
    goggleStrap.rotation.x = 0.22;
    gogglesGroup.add(goggleStrap);

    // Перемычка-мостик на переносице
    const noseStrap = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.010, 0.012), leatherMat);
    noseStrap.position.set(0, 0.008, -0.118);
    gogglesGroup.add(noseStrap);

    for (const sx of [-1, 1]) {
      const cup = new THREE.Group();
      cup.position.set(sx * 0.036, 0.008, -0.112);
      cup.rotation.y = sx * -0.22;

      const padRing = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.031, 0.016, 14), rubberMat);
      padRing.rotation.x = Math.PI / 2;
      padRing.scale.set(1.12, 1.0, 0.85);

      const gRim = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.005, 8, 16), chromeMat);
      gRim.scale.set(1.12, 0.85, 1.0);
      gRim.position.z = -0.008;

      const gGlass = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), goggleGlassMat);
      gGlass.scale.set(1.10, 0.84, 0.42);
      gGlass.rotation.x = -Math.PI / 2;
      gGlass.position.z = -0.006;

      cup.add(padRing, gRim, gGlass);
      gogglesGroup.add(cup);
    }
    headCenter.add(gogglesGroup);

    // 8. Сочленённые руки с IK на руль (плечо -> бицепс -> локоть -> предплечье -> перчатка-крага)
    const armUpperLen = 0.34;
    const armForeLen = 0.34;
    const armSystems = [];

    for (const sx of [-1, 1]) {
      const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), jacketPlainMat);
      shoulderCap.position.set(sx * 0.205, 0.365, -0.005);
      torsoPivot.add(shoulderCap);

      const shoulderAnchor = new THREE.Object3D();
      shoulderAnchor.position.set(sx * 0.205, 0.365, -0.005);
      torsoPivot.add(shoulderAnchor);

      const upperArmPivot = new THREE.Group();
      const upperMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, armUpperLen, 12), jacketPlainMat);
      upperMesh.position.y = armUpperLen * 0.5;
      upperMesh.castShadow = true;
      const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), jacketPlainMat);
      elbowBall.position.y = armUpperLen;
      upperArmPivot.add(upperMesh, elbowBall);
      riderGroup.add(upperArmPivot);

      const forearmPivot = new THREE.Group();
      const foreMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.036, armForeLen, 12), jacketPlainMat);
      foreMesh.position.y = armForeLen * 0.5;
      foreMesh.castShadow = true;
      const gauntletCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.037, 0.068, 12), leatherMat);
      gauntletCuff.position.y = armForeLen - 0.032;
      forearmPivot.add(foreMesh, gauntletCuff);
      riderGroup.add(forearmPivot);

      // Перчатка с согнутыми пальцами вокруг рукоятки руля
      const handGroup = new THREE.Group();
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.034, 0.062), leatherMat);
      palm.position.set(0, 0.012, 0.012);
      const knuckles = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.072, 8), leatherMat);
      knuckles.rotation.z = Math.PI / 2;
      knuckles.position.set(0, 0.014, -0.018);
      const curledFingers = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.068, 8), leatherMat);
      curledFingers.rotation.z = Math.PI / 2;
      curledFingers.position.set(0, -0.010, -0.022);
      const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.010, 0.042, 6), leatherMat);
      thumb.rotation.z = Math.PI / 2;
      thumb.position.set(sx * -0.032, -0.008, 0.010);
      handGroup.add(palm, knuckles, curledFingers, thumb);
      riderGroup.add(handGroup);

      armSystems.push({
        sx,
        shoulderAnchor,
        upperArmPivot,
        forearmPivot,
        handGroup,
        upperLen: armUpperLen,
        foreLen: armForeLen,
        gripLocal: new THREE.Vector3(sx * 0.33, 0.242, 0.085)
      });
    }

    // 9. Скульптурные ноги с динамическим 2-суставным IK (опора на землю при остановке, ходьба назад, переключение КПП!)
    const legSystems = [];
    for (const sx of [-1, 1]) {
      const hipRest = new THREE.Vector3(sx * 0.115, 0.898, hipZ);
      const kneeRest = isUral
        ? new THREE.Vector3(sx * 0.235, 0.712, 0.032)
        : new THREE.Vector3(sx * 0.175, 0.698, -0.064);
      const ankleRest = isUral
        ? new THREE.Vector3(sx * 0.258, 0.348, 0.182)
        : new THREE.Vector3(sx * 0.210, 0.362, 0.062);

      // Бедро
      const thighPivot = new THREE.Group();
      const thighLen = orientLimbSegment(thighPivot, hipRest, kneeRest);
      const thighMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.056, thighLen, 12), pantsMat);
      thighMesh.position.y = thighLen * 0.5;
      thighMesh.castShadow = true;
      thighPivot.add(thighMesh);

      const hipSocket = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), pantsMat);
      thighPivot.add(hipSocket);

      const kneeBall = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), pantsMat);
      kneeBall.position.y = thighLen;
      const kneePatch = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.082, 0.025), leatherMat);
      kneePatch.position.set(0, thighLen, -0.044);
      thighPivot.add(kneeBall, kneePatch);
      riderGroup.add(thighPivot);

      // Голень: верх в брюках, низ — голенище кирзового сапога с ремешком и пряжкой
      const shinPivot = new THREE.Group();
      const shinLen = orientLimbSegment(shinPivot, kneeRest, ankleRest);
      const upperShin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.050, shinLen * 0.36, 12), pantsMat);
      upperShin.position.y = shinLen * 0.18;
      upperShin.castShadow = true;

      const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.053, 0.044, shinLen * 0.72, 12), leatherMat);
      bootShaft.position.y = shinLen * 0.64;
      bootShaft.castShadow = true;

      const bootRim = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.008, 6, 14), leatherMat);
      bootRim.rotation.x = Math.PI / 2;
      bootRim.position.y = shinLen * 0.28;

      const bootStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.018, 12), leatherMat);
      bootStrap.position.y = shinLen * 0.88;
      const bootBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.022, 0.022), brassMat);
      bootBuckle.position.set(sx * 0.046, shinLen * 0.88, 0);

      shinPivot.add(upperShin, bootShaft, bootRim, bootStrap, bootBuckle);
      riderGroup.add(shinPivot);

      // Ступня сапога (шарнир в щиколотке, подошва ниже на -0.032 м)
      const bootPivot = new THREE.Group();
      bootPivot.position.copy(ankleRest);
      bootPivot.rotation.y = sx * -0.14;

      const bootMeshOffset = new THREE.Group();
      bootMeshOffset.position.set(0, -0.032, -0.022);

      const heel = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.044, 0.068), rubberMat);
      heel.position.set(0, 0.016, 0.048);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.018, 0.190), rubberMat);
      sole.position.set(0, 0.008, -0.014);
      const vamp = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.052, 0.145), leatherMat);
      vamp.position.set(0, 0.036, 0.005);
      vamp.castShadow = true;
      const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), leatherMat);
      toeCap.scale.set(0.96, 0.62, 1.32);
      toeCap.position.set(0, 0.028, -0.068);
      toeCap.castShadow = true;

      bootMeshOffset.add(heel, sole, vamp, toeCap);
      bootPivot.add(bootMeshOffset);
      riderGroup.add(bootPivot);

      // Естественный вектор направления колена вперёд-наружу для точного IK
      const baseLegDir = ankleRest.clone().sub(hipRest).normalize();
      const kneeVec = kneeRest.clone().sub(hipRest);
      const basePole = kneeVec.addScaledVector(baseLegDir, -kneeVec.dot(baseLegDir)).normalize();

      legSystems.push({
        sx,
        hipRest,
        kneeRest,
        ankleRest,
        thighLen,
        shinLen,
        thighPivot,
        shinPivot,
        bootPivot,
        basePole
      });
    }

    // Вспомогательные векторы и локальные матрицы для IK рук и ног (без зависимости от мировых координат root!)
    const tmpShoulder = new THREE.Vector3();
    const tmpGrip = new THREE.Vector3();
    const tmpDir = new THREE.Vector3();
    const tmpPole = new THREE.Vector3();
    const tmpOrtho = new THREE.Vector3();
    const tmpElbow = new THREE.Vector3();
    const tmpHip = new THREE.Vector3();
    const tmpAnkle = new THREE.Vector3();
    const tmpKnee = new THREE.Vector3();
    const tmpLegPole = new THREE.Vector3();
    const tmpForkPivot = new THREE.Vector3(0, 0.78, -0.52);
    const tmpShoulderMat = new THREE.Matrix4();
    const tmpForkMat = new THREE.Matrix4();
    const tmpGripMat = new THREE.Matrix4();
    const tmpGripQuat = new THREE.Quaternion();
    let boundGripAnchors = null;
    let boundForkChain = null;
    let boundArmChains = null;

    function solveLeg(leg, curHip, curAnkle, poleDir) {
      tmpDir.copy(curAnkle).sub(curHip);
      const rawDist = tmpDir.length();
      const totalRest = leg.thighLen + leg.shinLen;
      const maxNoStretch = totalRest - 0.010;

      let stretch = 1.0;
      let dist = rawDist;
      if (rawDist > maxNoStretch) {
        stretch = Math.min(1.16, rawDist / maxNoStretch);
        dist = Math.min(rawDist, (leg.thighLen + leg.shinLen) * stretch - 0.008);
      }
      dist = Math.max(0.14, dist);
      tmpDir.divideScalar(Math.max(0.001, rawDist));

      const tLen = leg.thighLen * stretch;
      const sLen = leg.shinLen * stretch;
      const cosA = Math.max(-0.98, Math.min(0.98,
        (tLen * tLen + dist * dist - sLen * sLen) / (2 * tLen * dist)
      ));
      const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

      const proj = poleDir.dot(tmpDir);
      tmpOrtho.copy(poleDir).addScaledVector(tmpDir, -proj);
      if (tmpOrtho.lengthSq() < 1e-5) {
        tmpOrtho.set(leg.sx * 0.25, 0.15, -0.95).normalize();
      } else {
        tmpOrtho.normalize();
      }

      tmpKnee.copy(curHip)
        .addScaledVector(tmpDir, tLen * cosA)
        .addScaledVector(tmpOrtho, tLen * sinA);

      orientLimbSegment(leg.thighPivot, curHip, tmpKnee);
      leg.thighPivot.scale.set(1, stretch, 1);

      orientLimbSegment(leg.shinPivot, tmpKnee, curAnkle);
      leg.shinPivot.scale.set(1, stretch, 1);

      leg.bootPivot.position.copy(curAnkle);
    }

    function smooth01(t) {
      const c = Math.max(0, Math.min(1, t));
      return c * c * (3 - 2 * c);
    }

    function evalKickAngle(p) {
      if (p <= 0 || p >= 1) return 0;
      if (p < 0.26) return -0.60 * smooth01(p / 0.26);
      if (p < 0.56) return -0.60 + 2.08 * smooth01((p - 0.26) / 0.30);
      return 1.48 * (1 - smooth01((p - 0.56) / 0.44));
    }

    function solveLegs(pose) {
      const p = pose || {};
      const standRaw = p.standBlend !== undefined ? p.standBlend : 0;
      const b = smooth01(standRaw);
      const pushB = smooth01(p.pushBlend || 0);
      const fallB = smooth01(p.fallBlend || 0);
      const fallDir = p.fallDir || 1;
      const outArc = Math.sin(standRaw * Math.PI);        // отведение ноги в сторону, чтобы не задеть подножку/двигатель
      const walkPhase = p.walkPhase || 0;
      const shiftProg = p.shiftProgress || 0;
      const shiftDir = p.shiftDir || 0;
      const kickProg = p.kickProgress || 0;
      const leanAngle = p.leanAngle || 0;
      const pitchAngle = p.pitchAngle || 0;
      const groundDeltaY = p.footGroundDeltaY !== undefined ? p.footGroundDeltaY : 0;

      // Привставание мотоциклиста в седле при заводке кикстартером
      let kickRise = 0;
      let kickFootBlend = 0;
      let kickAngle = 0;
      if (kickProg > 0 && kickProg < 1 && pushB < 0.1 && fallB < 0.1) {
        kickRise = kickProg < 0.24
          ? smooth01(kickProg / 0.24)
          : (kickProg <= 0.68 ? 1.0 : 1 - smooth01((kickProg - 0.68) / 0.32));
        kickFootBlend = kickProg < 0.22
          ? smooth01(kickProg / 0.22)
          : (kickProg <= 0.64 ? 1.0 : 1 - smooth01((kickProg - 0.64) / 0.36));
        kickAngle = evalKickAngle(kickProg);
      }

      let hipsShiftX = -0.066 * b * (1 - pushB) + kickRise * 0.036;
      let hipsShiftY = -0.008 * b * (1 - pushB) + kickRise * 0.105;
      let hipsShiftZ = -kickRise * 0.025;
      if (pushB > 0.002) {
        hipsShiftX += (isUral ? -0.39 : -0.33) * pushB;
        hipsShiftY += (-0.065) * pushB;
        hipsShiftZ += (-0.21 + Math.sin(walkPhase * 2) * 0.015) * pushB;
      }
      if (fallB > 0.002) {
        hipsShiftX += fallDir * 0.36 * fallB;
        hipsShiftY += (-0.48) * fallB;
        hipsShiftZ += (0.12 * fallDir) * fallB;
      }
      hipsGroup.position.set(hipsShiftX, 0.916 + hipsShiftY, hipZ + hipsShiftZ);
      hipsGroup.rotation.set(
        0.16 * fallB,
        (-0.34 * pushB + fallDir * 0.28 * fallB),
        fallDir * -0.58 * fallB,
        'YXZ'
      );

      for (let i = 0; i < legSystems.length; i++) {
        const leg = legSystems[i];
        tmpHip.set(
          leg.hipRest.x + hipsShiftX * 0.92,
          leg.hipRest.y + hipsShiftY * 0.94,
          leg.hipRest.z + hipsShiftZ * 0.94
        );
        tmpAnkle.copy(leg.ankleRest);
        let bootPitch = 0;
        let bootYaw = leg.sx * -0.14;
        let bootRoll = 0;

        if (fallB > 0.05) {
          const sprawlX = leg.sx * 0.18 + fallDir * 0.68;
          const sprawlY = Math.max(-0.26, 0.12 + groundDeltaY);
          const sprawlZ = leg.sx === -1 ? 0.56 : 0.72;
          tmpAnkle.x = leg.ankleRest.x + (sprawlX - leg.ankleRest.x) * fallB;
          tmpAnkle.y = leg.ankleRest.y + (sprawlY - leg.ankleRest.y) * fallB;
          tmpAnkle.z = leg.ankleRest.z + (sprawlZ - leg.ankleRest.z) * fallB;
          bootPitch = 0.42 * fallB;
          bootYaw = leg.sx * -0.35 * fallB;
          bootRoll = fallDir * -0.55 * fallB;
          tmpLegPole.copy(leg.basePole).lerp(tmpPole.set(fallDir * 0.6, 0.5, -0.5), fallB).normalize();
          solveLeg(leg, tmpHip, tmpAnkle, tmpLegPole);
        } else if (pushB > 0.002) {
          // Пешее толкание мотоцикла «за рога» с левого борта
          const stride = walkPhase ? Math.sin(walkPhase + (leg.sx === 1 ? Math.PI : 0)) : 0;
          const lift = walkPhase ? Math.max(0, Math.cos(walkPhase + (leg.sx === 1 ? Math.PI : 0))) : 0;
          const pushAnkleX = (isUral ? -0.44 : -0.38) + leg.sx * 0.095;
          const pushAnkleY = Math.max(-0.22, Math.min(0.42, 0.036 + groundDeltaY)) + lift * 0.085;
          const pushAnkleZ = 0.16 + stride * 0.21;
          tmpAnkle.x = leg.ankleRest.x + (pushAnkleX - leg.ankleRest.x) * pushB;
          tmpAnkle.y = leg.ankleRest.y + (pushAnkleY - leg.ankleRest.y) * pushB;
          tmpAnkle.z = leg.ankleRest.z + (pushAnkleZ - leg.ankleRest.z) * pushB;
          bootYaw = (leg.sx * -0.14) * (1 - pushB) + (-0.18) * pushB;
          bootPitch = (lift * 0.25 - pitchAngle * 0.7) * pushB;
          bootRoll = (-leanAngle * 0.85) * pushB;
          tmpLegPole.copy(leg.basePole).lerp(tmpPole.set(-0.28, 0.20, -0.94), pushB).normalize();
          solveLeg(leg, tmpHip, tmpAnkle, tmpLegPole);
        } else if (leg.sx === -1) {
          // 1. Постановка левой ноги на землю при остановке + перебирание ногами при заднем ходе
          if (b > 0.002) {
            const standAnkleX = isUral ? -0.415 : -0.295;
            const standAnkleY = Math.max(-0.22, Math.min(0.42, 0.036 + groundDeltaY));
            const walkZ = walkPhase ? Math.sin(walkPhase) * 0.14 : 0;
            const walkY = walkPhase ? Math.max(0, Math.cos(walkPhase)) * 0.085 : 0;
            const standAnkleZ = (isUral ? 0.185 : 0.105) + walkZ;

            tmpAnkle.x = leg.ankleRest.x + (standAnkleX - leg.ankleRest.x) * b - outArc * 0.105;
            tmpAnkle.y = leg.ankleRest.y + (standAnkleY + walkY - leg.ankleRest.y) * b + outArc * 0.045;
            tmpAnkle.z = leg.ankleRest.z + (standAnkleZ - leg.ankleRest.z) * b + outArc * 0.025;

            const toeTap = walkPhase ? Math.cos(walkPhase) * 0.18 : 0;
            bootYaw = (leg.sx * -0.14) * (1 - b) + 0.22 * b;
            bootPitch = (-pitchAngle * 0.85 + toeTap) * b;
            bootRoll = (-leanAngle * 0.90) * b;
          }

          // 2. Анимация переключения передач левой ногой по лапке КПП!
          if (shiftProg > 0 && shiftProg < 1 && shiftDir !== 0 && b < 0.72) {
            const shiftWeight = 1.0 - b * 0.85;
            const forwardReach = Math.sin(shiftProg * Math.PI) * 0.062 * shiftWeight;
            tmpAnkle.z -= forwardReach;
            tmpAnkle.x += Math.sin(shiftProg * Math.PI) * 0.010 * shiftWeight;

            if (shiftDir > 0) {
              const dip = shiftProg < 0.26 ? -Math.sin((shiftProg / 0.26) * Math.PI) * 0.014 : 0;
              const lift = shiftProg >= 0.20 ? Math.sin(((shiftProg - 0.20) / 0.80) * Math.PI) : 0;
              tmpAnkle.y += (dip + lift * 0.056) * shiftWeight;
              bootPitch += (shiftProg < 0.24 ? -0.14 : lift * 0.46) * shiftWeight;
            } else {
              const pre = shiftProg < 0.22 ? Math.sin((shiftProg / 0.22) * Math.PI) * 0.028 : 0;
              const press = shiftProg >= 0.18 ? Math.sin(((shiftProg - 0.18) / 0.82) * Math.PI) : 0;
              tmpAnkle.y += (pre - press * 0.036) * shiftWeight;
              bootPitch += (shiftProg < 0.22 ? 0.18 : -press * 0.44) * shiftWeight;
            }
          }

          if (b > 0.002) {
            tmpLegPole.copy(leg.basePole).lerp(tmpPole.set(isUral ? -0.36 : -0.28, 0.25, -0.92), b).normalize();
          } else {
            tmpLegPole.copy(leg.basePole);
          }
          solveLeg(leg, tmpHip, tmpAnkle, tmpLegPole);
        } else {
          // Правая нога: обычно на подножке, но при заводке резко бьёт по кикстартеру!
          if (kickFootBlend > 0.002) {
            const pedalX = isUral ? 0.258 : 0.232;
            const pedalY = 0.40 + 0.11 * Math.cos(kickAngle) - 0.08 * Math.sin(kickAngle) + 0.038;
            const pedalZ = (isUral ? 0.165 : 0.11) + 0.11 * Math.sin(kickAngle) + 0.08 * Math.cos(kickAngle) + 0.018;
            const rArc = Math.sin(kickFootBlend * Math.PI);
            tmpAnkle.x = leg.ankleRest.x + (pedalX - leg.ankleRest.x) * kickFootBlend + rArc * 0.045;
            tmpAnkle.y = leg.ankleRest.y + (pedalY - leg.ankleRest.y) * kickFootBlend + rArc * 0.030;
            tmpAnkle.z = leg.ankleRest.z + (pedalZ - leg.ankleRest.z) * kickFootBlend;
            bootPitch = (-0.28 + kickAngle * 0.24) * kickFootBlend;
            tmpLegPole.copy(leg.basePole).lerp(tmpPole.set(0.32, 0.35, -0.88), kickFootBlend).normalize();
            solveLeg(leg, tmpHip, tmpAnkle, tmpLegPole);
          } else {
            if (b > 0.002 && walkPhase) {
              tmpAnkle.z -= Math.sin(walkPhase) * 0.06 * b;
            }
            solveLeg(leg, tmpHip, tmpAnkle, leg.basePole);
          }
        }

        leg.bootPivot.rotation.set(bootPitch, bootYaw, bootRoll, 'YXZ');
      }
      return kickRise;
    }

    function solveArms(steerAngle, fallBlend, fallDir) {
      hipsGroup.updateMatrix();
      torsoPivot.updateMatrix();
      tmpShoulderMat.multiplyMatrices(hipsGroup.matrix, torsoPivot.matrix);

      if (boundForkChain) {
        tmpForkMat.identity();
        for (let c = 0; c < boundForkChain.length; c++) {
          boundForkChain[c].updateMatrix();
          tmpForkMat.multiply(boundForkChain[c].matrix);
        }
      }

      const cosS = Math.cos(steerAngle);
      const sinS = Math.sin(steerAngle);
      const fB = smooth01(fallBlend || 0);
      const fDir = fallDir || 1;

      for (let i = 0; i < armSystems.length; i++) {
        const arm = armSystems[i];
        // Положение плеча строго в локальной системе riderGroup (chassis)
        tmpShoulder.copy(arm.shoulderAnchor.position).applyMatrix4(tmpShoulderMat);

        const gAnchor = boundGripAnchors && boundGripAnchors[i];
        const armChain = boundArmChains && boundArmChains[i];
        if (armChain && armChain.length > 0) {
          tmpGripMat.identity();
          for (let c = 0; c < armChain.length; c++) {
            armChain[c].updateMatrix();
            tmpGripMat.multiply(armChain[c].matrix);
          }
          tmpGrip.setFromMatrixPosition(tmpGripMat);
          tmpGripQuat.setFromRotationMatrix(tmpGripMat);
          arm.handGroup.quaternion.copy(tmpGripQuat);
        } else if (gAnchor && boundForkChain) {
          gAnchor.updateMatrix();
          tmpGripMat.multiplyMatrices(tmpForkMat, gAnchor.matrix);
          tmpGrip.setFromMatrixPosition(tmpGripMat);
          tmpGripQuat.setFromRotationMatrix(tmpGripMat);
          arm.handGroup.quaternion.copy(tmpGripQuat);
        } else {
          const lx = arm.gripLocal.x;
          const ly = arm.gripLocal.y;
          const lz = arm.gripLocal.z;
          tmpGrip.set(
            tmpForkPivot.x + lx * cosS + lz * sinS,
            tmpForkPivot.y + ly,
            tmpForkPivot.z - lx * sinS + lz * cosS
          );
          arm.handGroup.rotation.set(0.18, steerAngle + arm.sx * -0.26, 0);
        }

        if (fB > 0.01) {
          tmpElbow.set(
            tmpShoulder.x + fDir * 0.42 + arm.sx * 0.18,
            Math.max(0.08, tmpShoulder.y - 0.16),
            tmpShoulder.z - 0.18
          );
          tmpGrip.lerp(tmpElbow, fB);
        }

        tmpDir.copy(tmpGrip).sub(tmpShoulder);
        const rawDist = tmpDir.length();
        const maxReach = arm.upperLen + arm.foreLen - 0.008;
        const dist = Math.max(0.12, Math.min(maxReach, rawDist));
        tmpDir.divideScalar(Math.max(0.001, rawDist));

        // Закон косинусов для положения локтя наружу-вниз
        const cosA = Math.max(-0.98, Math.min(0.98,
          (arm.upperLen * arm.upperLen + dist * dist - arm.foreLen * arm.foreLen) / (2 * arm.upperLen * dist)
        ));
        const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

        tmpPole.set(arm.sx * 0.72, -0.62, 0.28).normalize();
        const proj = tmpPole.dot(tmpDir);
        tmpOrtho.copy(tmpPole).addScaledVector(tmpDir, -proj);
        if (tmpOrtho.lengthSq() < 1e-5) {
          tmpOrtho.set(arm.sx, -0.5, 0).normalize();
        } else {
          tmpOrtho.normalize();
        }

        tmpElbow.copy(tmpShoulder)
          .addScaledVector(tmpDir, arm.upperLen * cosA)
          .addScaledVector(tmpOrtho, arm.upperLen * sinA);

        orientLimbSegment(arm.upperArmPivot, tmpShoulder, tmpElbow);
        orientLimbSegment(arm.forearmPivot, tmpElbow, tmpGrip);

        arm.handGroup.position.copy(tmpGrip);
      }
    }

    let idleClock = 0;
    function updatePose(steerAngle, leanAngle, speedMs, dt, inMenu, poseExtras) {
      idleClock += dt || 0.016;
      const ex = poseExtras || {};
      const standB = ex.standBlend !== undefined ? ex.standBlend : (inMenu ? 1 : 0);
      const pushB = ex.pushBlend || 0;
      const fallB = ex.fallBlend || 0;
      const fallDir = ex.fallDir || 1;
      const smoothStand = standB * standB * (3 - 2 * standB);

      if (inMenu) {
        torsoPivot.rotation.x = baseTorsoPitch + 0.06 * smoothStand + Math.sin(idleClock * 1.6) * 0.018;
        torsoPivot.rotation.y = Math.sin(idleClock * 0.55) * 0.03;
        torsoPivot.rotation.z = 0.02 * smoothStand;
        headGroup.rotation.x = 0.30 + Math.sin(idleClock * 1.6) * 0.015;
        headGroup.rotation.y = Math.sin(idleClock * 0.72) * 0.12;
        headGroup.rotation.z = Math.sin(idleClock * 0.45) * 0.03;
        if (scarfGroup.visible) {
          // В покое хвосты шарфа спокойно свисают вниз вдоль плеча и верхней части спины
          scarfTailA.rotation.set(0.92 + Math.sin(idleClock * 1.8) * 0.02, -0.18, 0);
          scarfTailATip.rotation.set(0.28 + Math.sin(idleClock * 1.8 - 0.7) * 0.03, Math.sin(idleClock * 1.4) * 0.03, 0);
          scarfTailB.rotation.set(1.05 + Math.cos(idleClock * 1.6) * 0.02, -0.05, 0);
        }
      } else {
        const speedTuck = Math.min(0.14, Math.max(0, speedMs) * 0.0045);
        torsoPivot.rotation.x = baseTorsoPitch - speedTuck + 0.06 * smoothStand - 0.18 * pushB + 0.35 * fallB;
        torsoPivot.rotation.y = steerAngle * 0.28 - 0.44 * pushB + fallDir * 0.35 * fallB;
        torsoPivot.rotation.z = leanAngle * 0.24 + 0.02 * smoothStand + 0.10 * pushB + fallDir * -0.45 * fallB;
        headGroup.rotation.x = 0.32 + speedTuck * 0.85 + 0.16 * pushB;
        headGroup.rotation.y = steerAngle * 0.52 + 0.46 * pushB;
        headGroup.rotation.z = -leanAngle * 0.16;
        if (scarfGroup.visible) {
          // В движении поток воздуха поднимает шарф от воротника горизонтально назад и пускает волну!
          const absSpd = Math.abs(speedMs);
          const windNorm = Math.min(1, absSpd / 20);
          const freq = 5.5 + absSpd * 0.75;
          const restDrop = 0.92 * (1 - windNorm);
          const liftPitch = -0.14 * windNorm;
          const amp = 0.03 + windNorm * 0.18;

          scarfTailA.rotation.x = restDrop + liftPitch + Math.sin(idleClock * freq) * amp * 0.65;
          scarfTailA.rotation.y = -0.14 + Math.cos(idleClock * freq * 0.85) * amp * 0.8 - steerAngle * 0.25;
          scarfTailA.rotation.z = Math.sin(idleClock * freq) * amp * 0.5;

          scarfTailATip.rotation.x = 0.28 * (1 - windNorm) + Math.sin(idleClock * freq - 1.4) * amp * 1.15;
          scarfTailATip.rotation.y = Math.cos(idleClock * freq * 0.85 - 1.2) * amp * 1.2;

          scarfTailB.rotation.x = 1.05 * (1 - windNorm) + liftPitch * 0.8 + Math.sin(idleClock * freq + 1.1) * amp * 0.75;
          scarfTailB.rotation.y = -0.02 + Math.sin(idleClock * freq * 0.9 + 0.8) * amp * 0.9 - steerAngle * 0.20;
        }
      }
      const kickRise = solveLegs({
        standBlend: standB,
        pushBlend: pushB,
        fallBlend: fallB,
        fallDir,
        footGroundDeltaY: ex.footGroundDeltaY,
        walkPhase: ex.walkPhase,
        shiftProgress: ex.shiftProgress,
        shiftDir: ex.shiftDir,
        kickProgress: ex.kickProgress,
        leanAngle,
        pitchAngle: ex.pitchAngle || 0
      });
      if (kickRise > 0) {
        torsoPivot.rotation.x -= kickRise * 0.12;
      }
      solveArms(steerAngle, fallB, fallDir);
    }

    updatePose(0, 0, 0, 0, true);

    riderGroup.userData.refs = {
      evalKickAngle,
      jacketMat,
      jacketPlainMat,
      pantsMat,
      helmetMat,
      leatherMat,
      faceMat,
      scarfMat,
      goggleGlassMat,
      helmetGroup,
      ushankaGroup,
      capGroup,
      peak,
      gogglesGroup,
      goggleStrap,
      mustacheMesh,
      scarfGroup,
      headGroup,
      chestExtras,
      eyeAnchor,
      updatePose,
      setGripAnchors: (anchors, forkChain, armChains) => {
        boundGripAnchors = anchors;
        boundForkChain = forkChain || null;
        boundArmChains = armChains || null;
        solveArms(0);
      }
    };

    return riderGroup;
  }

  // Детализированная коляска Урала по фото 2 (зелёная с цировкой, чёрным пологом и запаской!)
  function createSidecar(spec, paintMat, frameMat, chromeMat, seatMat, tireMat, alloyMat, rubberMat, wheelRadius, amberMat, textures, flapMat) {
    const sidecarGroup = new THREE.Group();
    sidecarGroup.position.set(0.78, 0, 0.16);

    // Стальные распорки и изогнутая рама под коляской (плотная компоновка как на реальном Урале)
    const lowerStrutF = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.72, 8), frameMat);
    lowerStrutF.rotation.z = Math.PI / 2;
    lowerStrutF.position.set(-0.35, 0.29, -0.34);
    const lowerStrutR = lowerStrutF.clone();
    lowerStrutR.position.set(-0.35, 0.29, 0.38);

    const upperBraceF = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.68, 8), frameMat);
    upperBraceF.rotation.set(0.1, 0.2, Math.PI / 2 - 0.35);
    upperBraceF.position.set(-0.37, 0.52, -0.30);
    const upperBraceR = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.68, 8), frameMat);
    upperBraceR.rotation.set(-0.1, -0.15, Math.PI / 2 - 0.38);
    upperBraceR.position.set(-0.37, 0.50, 0.34);
    sidecarGroup.add(lowerStrutF, lowerStrutR, upperBraceF, upperBraceR);

    const scChassis = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.38, 8), frameMat);
    scChassis.rotation.x = Math.PI / 2;
    scChassis.position.set(0.04, 0.28, 0.05);
    sidecarGroup.add(scChassis);

    // Подножка коляски с внешней стороны
    const stepTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8), frameMat);
    stepTube.rotation.x = Math.PI / 2;
    stepTube.position.set(0.35, 0.29, -0.22);
    const stepPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, 0.22), rubberMat);
    stepPlate.position.set(0.37, 0.31, -0.22);
    sidecarGroup.add(stepTube, stepPlate);

    // Плавный лодочный корпус коляски с округлым носом (фото 2)
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-1.02, 0.09);
    hullShape.quadraticCurveTo(-1.04, 0.28, -0.58, 0.30);
    hullShape.lineTo(-0.14, 0.30);
    hullShape.lineTo(0.38, 0.30);
    hullShape.lineTo(0.72, 0.26);
    hullShape.quadraticCurveTo(0.78, 0.14, 0.68, -0.02);
    hullShape.lineTo(-0.78, -0.03);
    hullShape.quadraticCurveTo(-0.99, -0.02, -1.02, 0.09);

    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.56,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.045,
      bevelSegments: 4,
      curveSegments: 16
    });
    hullGeo.translate(0, 0, -0.28);
    hullGeo.rotateY(-Math.PI / 2);
    const hull = new THREE.Mesh(hullGeo, paintMat);
    hull.position.set(0, 0.35, 0.04);
    hull.castShadow = true;
    sidecarGroup.add(hull);

    // Панели с кремовой цировкой по бокам люльки (фото 2!)
    const pinStripeMat = new THREE.MeshStandardMaterial({
      map: textures.createSidecarPinStripeTexture(spec.color, spec.stripeColor),
      roughness: 0.32
    });
    sidecarGroup.userData.pinStripeMat = pinStripeMat;
    for (const sx of [-1, 1]) {
      const sideDecal = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.30), pinStripeMat);
      sideDecal.position.set(sx * 0.335, 0.50, -0.14);
      sideDecal.rotation.y = sx * Math.PI / 2;
      sidecarGroup.add(sideDecal);
    }

    // Чёрный брезентовый полог коляски с ремешками + зелёная передняя ручка (фото 2!)
    const tarpMat = new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: 0.88 });
    const tarp = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.05, 0.72), tarpMat);
    tarp.position.set(0, 0.695, 0.04);
    tarp.rotation.x = -0.08;
    tarp.castShadow = true;
    sidecarGroup.add(tarp);

    const grabHandle = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.014, 6, 14, Math.PI), paintMat);
    grabHandle.rotation.x = -Math.PI / 2;
    grabHandle.position.set(0, 0.72, -0.22);
    sidecarGroup.add(grabHandle);

    // Полноразмерная ЗАПАСКА на заднем багажнике коляски (главная фишка фото 2!)
    const spareWheel = createWheel(
      wheelRadius * 0.96,
      0.12,
      frameMat,
      chromeMat,
      tireMat,
      alloyMat,
      frameMat,
      { bigDrum: false }
    );
    spareWheel.rotation.z = Math.PI / 2;
    spareWheel.rotation.y = 0.08;
    spareWheel.position.set(0, 0.76, 0.48);
    sidecarGroup.add(spareWheel);

    // Глубокое сводчатое зелёное крыло колеса коляски + брызговик + габаритный огонь (фото 2)
    const scFender = createSculptedFender({
      radius: wheelRadius + 0.044,
      startAngle: 0.08,
      endAngle: Math.PI - 0.12,
      width: 0.19,
      skirtDepth: 0.052,
      thickness: 0.005
    }, paintMat);
    scFender.position.set(0.45, wheelRadius, 0.32);
    sidecarGroup.add(scFender);

    const scFlapObj = createDetailedMudflap({
      widthTop: 0.156,
      widthMid: 0.176,
      widthBot: 0.194,
      len: 0.15,
      baseRest: -0.22,
      hasReflector: true,
      phase: 1.7
    }, flapMat, frameMat, chromeMat, rubberMat);
    scFlapObj.group.position.set(0.45, 0.384, 0.698);
    sidecarGroup.add(scFlapObj.group);

    // Двухсекционный оранжево-белый фонарь на крыле коляски
    const fenderLightHousing = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.064, 0.105), paintMat);
    fenderLightHousing.position.set(0.45, wheelRadius + 0.36, 0.14);
    const frontWhiteLens = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.052, 0.025), new THREE.MeshStandardMaterial({
      color: 0xf4f2e8, emissive: 0xffe9b5, emissiveIntensity: 0.45
    }));
    frontWhiteLens.position.set(0.45, wheelRadius + 0.36, 0.084);
    const sideAmberLens = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.052, 0.082), amberMat);
    sideAmberLens.position.set(0.492, wheelRadius + 0.36, 0.14);
    sidecarGroup.add(fenderLightHousing, frontWhiteLens, sideAmberLens);

    const scRearLight = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.04), new THREE.MeshStandardMaterial({
      color: 0xcc221a, emissive: 0x770804, emissiveIntensity: 0.7
    }));
    scRearLight.position.set(0.45, wheelRadius + 0.30, 0.66);
    sidecarGroup.add(scRearLight);

    const sidecarWheel = createWheel(
      wheelRadius,
      0.125,
      frameMat,
      chromeMat,
      tireMat,
      alloyMat,
      frameMat,
      { bigDrum: true }
    );
    sidecarWheel.position.set(0.45, wheelRadius, 0.32);
    sidecarGroup.add(sidecarWheel);

    return { sidecarGroup, sidecarWheel, scFlapObj };
  }

  function buildBikeMesh(spec, textures) {
    const root = new THREE.Group();
    const chassis = new THREE.Group();
    root.add(chassis);

    const paintMat = new THREE.MeshStandardMaterial({ color: spec.tankColor, roughness: 0.22, metalness: 0.22 });
    const frameMat = new THREE.MeshStandardMaterial({ color: spec.frameColor, roughness: 0.48, metalness: 0.42 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf5f8fc, roughness: 0.14, metalness: 0.86 });
    const alloyMat = new THREE.MeshStandardMaterial({ color: 0xc2c8ce, roughness: 0.32, metalness: 0.72 });
    const barrelMat = new THREE.MeshStandardMaterial({ color: 0x5c6268, roughness: 0.55, metalness: 0.55 });
    const tireTextures = textures.createTireTextures(spec.id !== 'jawa');
    const tireMat = new THREE.MeshStandardMaterial({
      map: tireTextures.map,
      bumpMap: tireTextures.bumpMap,
      bumpScale: 0.016,
      roughness: 0.84,
      metalness: 0.04
    });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x151618, roughness: 0.94 });
    const flapTextures = textures.createMudflapTexture(spec.id);
    const flapMat = new THREE.MeshStandardMaterial({
      map: flapTextures.map,
      bumpMap: flapTextures.bumpMap,
      bumpScale: 0.014,
      roughness: 0.88,
      metalness: 0.04
    });
    const mudflaps = [];
    const mudMeshes = [];
    const mudOverlayTex = textures.createMudOverlayTexture ? textures.createMudOverlayTexture() : null;
    const mudOverlayMat = new THREE.MeshStandardMaterial({
      map: mudOverlayTex,
      color: 0x6e5438,
      transparent: true,
      opacity: 0,
      alphaTest: 0.02,
      roughness: 0.96,
      metalness: 0.02,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    const seatMat = new THREE.MeshStandardMaterial({
      map: textures.createSeatTexture(spec.seatHex),
      roughness: 0.7
    });
    const amberMat = new THREE.MeshStandardMaterial({
      color: 0xf28d18,
      emissive: 0x803800,
      emissiveIntensity: 0.35,
      roughness: 0.22
    });

    const wheelRadius = 0.34;
    const rearZ = 0.74;
    const rimMat = spec.rimBlack ? frameMat : chromeMat;

    // 1. Задний маятник, колесо и подвижные гидравлические амортизаторы
    const swingPivotPos = new THREE.Vector3(0, 0.35, 0.14);
    const rearSwingarmPivot = new THREE.Group();
    rearSwingarmPivot.position.copy(swingPivotPos);
    chassis.add(rearSwingarmPivot);

    const rearWheel = createWheel(wheelRadius, 0.125, rimMat, chromeMat, tireMat, alloyMat, frameMat, {
      isRear: true,
      bigDrum: !spec.hasFrontDisc
    });
    rearWheel.position.set(0, wheelRadius - swingPivotPos.y, rearZ - swingPivotPos.z);
    rearSwingarmPivot.add(rearWheel);

    // 2. Дуплексная трубчатая рама
    const headTube = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.22, 10), frameMat);
    headTube.rotation.x = 0.35;
    headTube.position.set(0, 0.79, -0.51);
    chassis.add(headTube);

    const backbone = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.74, 8), frameMat);
    backbone.rotation.x = Math.PI / 2 - 0.18;
    backbone.position.set(0, 0.78, -0.15);
    chassis.add(backbone);

    for (const sx of [-0.07, 0.07]) {
      const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 8), frameMat);
      downTube.rotation.set(-0.36, 0, sx > 0 ? -0.1 : 0.1);
      downTube.position.set(sx * 0.7, 0.56, -0.35);
      chassis.add(downTube);

      const lowerCradle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 8), frameMat);
      lowerCradle.rotation.x = Math.PI / 2;
      lowerCradle.position.set(sx, 0.32, -0.04);
      chassis.add(lowerCradle);

      const seatStay = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.74, 8), frameMat);
      seatStay.rotation.x = Math.PI / 2 - 0.08;
      seatStay.position.set(sx * 1.3, 0.70, 0.52);
      chassis.add(seatStay);

      const subDiag = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 6), frameMat);
      subDiag.rotation.x = 0.65;
      subDiag.position.set(sx * 1.25, 0.54, 0.30);
      chassis.add(subDiag);
    }

    // Клаксон (круглый хромированный сигнал под рулевой колонкой для Ижа — фото 1)
    if (spec.hasHorn) {
      const hornMat = new THREE.MeshStandardMaterial({ map: textures.createHornTexture(), metalness: 0.6, roughness: 0.35 });
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.028, 16), hornMat);
      horn.rotation.z = Math.PI / 2;
      horn.position.set(-0.10, 0.70, -0.42);
      chassis.add(horn);
    }

    // Дуги безопасности двигателя (как на фото 1 Иж Планета-5!)
    if (spec.hasCrashBars) {
      for (const sx of [-1, 1]) {
        const barLoop = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.016, 8, 18), frameMat);
        barLoop.scale.set(0.85, 1.1, 1.0);
        barLoop.rotation.y = sx * 0.35;
        barLoop.position.set(sx * 0.16, 0.51, -0.15);
        chassis.add(barLoop);
      }
    }

    // Задний маятник и подвижные амортизаторы (у Урала стоят прямо вертикально, у остальных под наклоном!)
    const rearShocks = [];
    const shockTopZ = spec.id === 'ural' ? 0.705 : 0.55;
    const shockBotZ = spec.id === 'ural' ? 0.725 : 0.72;
    for (const sx of [-1, 1]) {
      const swing = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.044, 0.62), frameMat);
      swing.position.set(sx * 0.115, 0.35 - swingPivotPos.y, 0.45 - swingPivotPos.z);
      rearSwingarmPivot.add(swing);

      // Кронштейн крепления амортизатора на раме под сиденьем и на маятнике
      const frameBracket = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.045, 0.045), frameMat);
      frameBracket.position.set(sx * 0.105, 0.695, shockTopZ);
      chassis.add(frameBracket);

      const swingBracket = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.04, 0.04), frameMat);
      swingBracket.position.set(sx * 0.118, 0.37 - swingPivotPos.y, shockBotZ - swingPivotPos.z);
      rearSwingarmPivot.add(swingBracket);

      const pTop = new THREE.Vector3(sx * 0.125, 0.695, shockTopZ);
      const pBotRest = new THREE.Vector3(sx * 0.125, 0.375, shockBotZ);
      const shock = createRearShock(pTop, pBotRest, spec, chromeMat, frameMat, alloyMat, rubberMat);
      chassis.add(shock);
      rearShocks.push({
        shock,
        botOffset: pBotRest.clone().sub(swingPivotPos)
      });
    }

    // Задняя ось с натяжителями цепи
    const rearAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.27, 8), chromeMat);
    rearAxle.rotation.z = Math.PI / 2;
    rearAxle.position.set(0, wheelRadius - swingPivotPos.y, rearZ - swingPivotPos.z);
    rearSwingarmPivot.add(rearAxle);

    // Защитный кожух цепи (движется с маятником!)
    const chainGuard = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.085, 0.68), frameMat);
    chainGuard.position.set(-0.082, 0.37 - swingPivotPos.y, 0.40 - swingPivotPos.z);
    const chainDrumCover = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.042, 16), frameMat);
    chainDrumCover.rotation.z = Math.PI / 2;
    chainDrumCover.position.set(-0.082, wheelRadius - swingPivotPos.y, rearZ - swingPivotPos.z);
    rearSwingarmPivot.add(chainGuard, chainDrumCover);

    const isUralBike = spec.id === 'ural';
    for (const sx of [-1, 1]) {
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 8), rubberMat);
      peg.rotation.z = Math.PI / 2;
      peg.position.set(sx * (isUralBike ? 0.255 : 0.21), isUralBike ? 0.305 : 0.31, isUralBike ? 0.165 : 0.04);
      chassis.add(peg);

      const passPeg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.11, 8), rubberMat);
      passPeg.rotation.z = Math.PI / 2;
      passPeg.position.set(sx * 0.20, 0.39, 0.46);
      chassis.add(passPeg);
    }

    // 3. Детализированный двигатель (литой картер, крышки с болтами, цилиндры, карбюратор, рычаги)
    const castMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.46, metalness: 0.62 });
    const finMat = new THREE.MeshStandardMaterial({ color: 0x8a9096, roughness: 0.44, metalness: 0.65 });
    const engineGroup = createEngineAssembly(spec, castMat, alloyMat, barrelMat, finMat, chromeMat, frameMat, rubberMat);
    chassis.add(engineGroup);

    // Боковые бардачки с фирменными наклейками («планета 5», «350», «ВОСХОД-3М»)
    const sidePanelMat = (spec.id === 'ural')
      ? frameMat
      : new THREE.MeshStandardMaterial({
          map: textures.createSidePanelTexture(spec.id, spec.color),
          roughness: 0.28
        });

    for (const sx of [-1, 1]) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.19, 0.27), paintMat);
      box.position.set(sx * 0.135, 0.60, 0.26);
      box.castShadow = true;
      chassis.add(box);

      if (spec.id !== 'ural') {
        const panelDecal = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.165), sidePanelMat);
        panelDecal.position.set(sx * 0.159, 0.60, 0.26);
        panelDecal.rotation.y = sx * Math.PI / 2;
        chassis.add(panelDecal);
      }
    }

    // 4. Выхлопные трубы с точным стыком к выпускным окнам цилиндров и глушителям
    const exhaustTips = [];
    if (spec.id === 'voskhod') {
      const ex = createExhaustAssembly(
        [
          new THREE.Vector3(0.042, 0.54, -0.135),
          new THREE.Vector3(0.11, 0.455, -0.225),
          new THREE.Vector3(0.155, 0.325, -0.20)
        ],
        new THREE.Vector3(0.162, 0.29, 0.49),
        0.0,
        1.0,
        chromeMat,
        rubberMat,
        alloyMat
      );
      chassis.add(ex);
      exhaustTips.push(ex.userData.tipNode);
    } else if (spec.id === 'ural') {
      for (const sx of [-1, 1]) {
        const ex = createExhaustAssembly(
          [
            new THREE.Vector3(sx * 0.265, 0.415, -0.115),
            new THREE.Vector3(sx * 0.265, 0.345, -0.205),
            new THREE.Vector3(sx * 0.21, 0.285, -0.15)
          ],
          new THREE.Vector3(sx * 0.19, 0.285, 0.47),
          -0.02,
          1.0,
          chromeMat,
          rubberMat,
          alloyMat
        );
        chassis.add(ex);
        exhaustTips.push(ex.userData.tipNode);
      }
    } else if (spec.id === 'jawa') {
      for (const sx of [-1, 1]) {
        const ex = createExhaustAssembly(
          [
            new THREE.Vector3(sx * 0.078, 0.545, -0.135),
            new THREE.Vector3(sx * 0.118, 0.46, -0.245),
            new THREE.Vector3(sx * 0.158, 0.33, -0.22)
          ],
          new THREE.Vector3(sx * 0.168, 0.39, 0.50),
          -0.18,
          1.0,
          chromeMat,
          rubberMat,
          alloyMat
        );
        chassis.add(ex);
        exhaustTips.push(ex.userData.tipNode);
      }
    } else {
      // Иж Планета-5 — 1 правая труба прямо от выпускного патрубка цилиндра
      const ex = createExhaustAssembly(
        [
          new THREE.Vector3(0.048, 0.555, -0.148),
          new THREE.Vector3(0.115, 0.465, -0.245),
          new THREE.Vector3(0.158, 0.335, -0.22)
        ],
        new THREE.Vector3(0.165, 0.295, 0.49),
        -0.03,
        1.0,
        chromeMat,
        rubberMat,
        alloyMat
      );
      chassis.add(ex);
      exhaustTips.push(ex.userData.tipNode);
    }

    // 5. Бензобак
    const tank = createSculptedTank(spec, paintMat, chromeMat, rubberMat, textures);
    tank.position.set(0, 0.79, -0.16);
    chassis.add(tank);

    // 6. Сиденье (+ ремешок пассажира и задний обтекатель «утиный хвост» для Ижа/Явы)
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.105, 0.64), seatMat);
    seatBase.position.set(0, 0.77, 0.39);
    seatBase.castShadow = true;
    chassis.add(seatBase);

    const seatPill = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.135, 0.62, 12), seatMat);
    seatPill.rotation.x = Math.PI / 2;
    seatPill.scale.set(1.0, 1.0, 0.46);
    seatPill.position.set(0, 0.80, 0.40);
    chassis.add(seatPill);

    if (spec.hasSeatStrap) {
      const sStrap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.036), rubberMat);
      sStrap.position.set(0, 0.85, 0.40);
      chassis.add(sStrap);
    }

    if (spec.hasTailCowl) {
      // Красный хвост за седлом как на фото 1 (Иж) и фото 3 (Ява 638)
      const tailCowl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.095, 0.22), paintMat);
      tailCowl.position.set(0, 0.77, 0.80);
      tailCowl.rotation.x = 0.14;
      tailCowl.castShadow = true;
      chassis.add(tailCowl);
    }

    const grabRail = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.013, 6, 14, Math.PI), chromeMat);
    grabRail.rotation.x = Math.PI / 2;
    grabRail.rotation.z = Math.PI;
    grabRail.position.set(0, 0.74, 0.76);
    chassis.add(grabRail);

    // 7. Заднее сводчатое крыло (чуть выше для хода задней подвески!), брызговик, фонарь, поворотники, номер
    const rearFender = createSculptedFender({
      radius: wheelRadius + 0.048,
      startAngle: Math.PI * 0.24,
      endAngle: Math.PI * 0.94,
      width: 0.168,
      skirtDepth: spec.id === 'ural' ? 0.048 : 0.036,
      thickness: 0.005
    }, paintMat);
    rearFender.position.set(0, wheelRadius + 0.024, rearZ);
    chassis.add(rearFender);

    const rearFlap = createDetailedMudflap({
      widthTop: 0.146,
      widthMid: 0.166,
      widthBot: 0.184,
      len: 0.175,
      baseRest: -0.22,
      hasReflector: true,
      phase: 0.2
    }, flapMat, frameMat, chromeMat, rubberMat);
    rearFlap.group.position.set(0, 0.437, 1.116);
    chassis.add(rearFlap.group);
    mudflaps.push(rearFlap);

    const tailHousing = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.07), frameMat);
    tailHousing.position.set(0, 0.66, 1.04);
    const tailLightMat = new THREE.MeshStandardMaterial({
      color: 0xd9221a,
      emissive: 0x770604,
      emissiveIntensity: 0.75,
      roughness: 0.25
    });
    const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.075, 0.05), tailLightMat);
    tailLight.position.set(0, 0.66, 1.065);
    chassis.add(tailHousing, tailLight);

    for (const sx of [-1, 1]) {
      const rSig = createTurnSignal(amberMat, chromeMat, sx);
      rSig.rotation.y = Math.PI;
      rSig.position.set(sx * 0.09, 0.68, 0.98);
      chassis.add(rSig);
    }

    const plateMat = new THREE.MeshStandardMaterial({
      map: textures.createPlateTexture(spec.plate),
      roughness: 0.45
    });
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.115, 0.016), plateMat);
    plate.position.set(0, 0.51, 1.12);
    plate.rotation.x = 0.18;
    chassis.add(plate);

    // 8. Передняя телескопическая вилка (поворот руля соосно рулевой колонке + подвижные стаканы подвески!)
    const frontWheelLocal = new THREE.Vector3(0, wheelRadius - 0.78, -0.17);
    const rake = Math.atan2(0.06 - frontWheelLocal.z, 0.19 - frontWheelLocal.y);

    const forkPivot = new THREE.Group();
    forkPivot.position.set(0, 0.79, -0.51);
    forkPivot.rotation.x = rake;
    chassis.add(forkPivot);

    const forkSteer = new THREE.Group();
    forkPivot.add(forkSteer);

    const forkGroup = new THREE.Group();
    forkGroup.rotation.x = -rake;
    forkGroup.position.set(
      0,
      -0.01 * Math.cos(rake) - 0.01 * Math.sin(rake),
      0.01 * Math.sin(rake) - 0.01 * Math.cos(rake)
    );
    forkSteer.add(forkGroup);

    // Группа неподрессоренных частей передней вилки (колесо, нижние стаканы, тормоз, крыло) — скользит по перьям!
    const frontSliderGroup = new THREE.Group();
    forkGroup.add(frontSliderGroup);
    const forkSlideDir = new THREE.Vector3(0, 0.20 - frontWheelLocal.y, 0.064 - frontWheelLocal.z).normalize();

    const frontWheel = createWheel(wheelRadius, 0.115, rimMat, chromeMat, tireMat, alloyMat, frameMat, {
      hasDisc: spec.hasFrontDisc,
      bigDrum: !spec.hasFrontDisc
    });
    frontWheel.position.copy(frontWheelLocal);
    frontSliderGroup.add(frontWheel);

    // Передняя ось через перья вилки
    const frontAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 8), chromeMat);
    frontAxle.rotation.z = Math.PI / 2;
    frontAxle.position.copy(frontWheelLocal);
    frontSliderGroup.add(frontAxle);

    if (spec.hasFrontDisc) {
      // Тормозной суппорт на правом стакане Явы 638 (фото 3)
      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.075, 0.065), alloyMat);
      caliper.position.set(0.085, frontWheelLocal.y + 0.07, frontWheelLocal.z + 0.11);
      frontSliderGroup.add(caliper);
    }

    // Нижняя и верхняя траверсы точно на оси вилки
    for (const frac of [0.02, 0.36]) {
      const clampY = 0.19 + (frontWheelLocal.y - 0.19) * frac;
      const clampZ = 0.06 + (frontWheelLocal.z - 0.06) * frac;
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.028, 0.075), frameMat);
      clamp.position.set(0, clampY, clampZ);
      clamp.rotation.x = rake;
      forkGroup.add(clamp);
    }

    // Два телескопических пера: верх (stanchion) закреплён на траверсах, стакан (slider) движется вверх-вниз!
    const upVec = new THREE.Vector3(0, 1, 0);
    const forkGaiters = [];
    for (const sx of [-0.095, 0.095]) {
      const pTop = new THREE.Vector3(sx, 0.20, 0.064);
      const pAxle = new THREE.Vector3(sx, frontWheelLocal.y, frontWheelLocal.z);
      const legDiff = pAxle.clone().sub(pTop);
      const legLen = legDiff.length();
      const legDir = legDiff.clone().normalize();

      const legGroup = new THREE.Group();
      legGroup.position.copy(pTop).addScaledVector(legDir, legLen * 0.5);
      legGroup.quaternion.setFromUnitVectors(upVec, legDir);
      forkGroup.add(legGroup);

      const legSliderGroup = new THREE.Group();
      legSliderGroup.position.copy(legGroup.position);
      legSliderGroup.quaternion.copy(legGroup.quaternion);
      frontSliderGroup.add(legSliderGroup);

      const topY = -legLen * 0.5; // pTop (т.к. +Y вдоль legDir идёт к pAxle!)
      const botY = legLen * 0.5;  // pAxle

      // Хромированная пробка пера сверху траверсы
      const forkCap = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.016, 10), chromeMat);
      forkCap.position.y = topY - 0.004;
      legGroup.add(forkCap);

      // Верхний кожух пера между траверсами
      const upperLen = legLen * 0.36;
      const upperShroud = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.024, upperLen, 12),
        spec.id === 'ural' ? paintMat : frameMat
      );
      upperShroud.position.y = topY + upperLen * 0.5;
      legGroup.add(upperShroud);

      // Хромированная рабочая труба (перо)
      const stanchionLen = legLen * 0.65;
      const stanchion = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, stanchionLen, 12), chromeMat);
      stanchion.position.y = topY + stanchionLen * 0.5 + 0.02;
      legGroup.add(stanchion);

      // Плотная резиновая гофра вилки для Явы и Восхода (сжимается вместе с ходом вилки!)
      if (spec.hasGaiters) {
        const gaiterStart = topY + upperLen + 0.006;
        const gaiterSpan = legLen * 0.25;
        const gaiterGroup = new THREE.Group();
        gaiterGroup.position.y = gaiterStart;
        const folds = 10;
        for (let g = 0; g < folds; g++) {
          const rib = new THREE.Mesh(new THREE.TorusGeometry(0.023, 0.0075, 6, 12), rubberMat);
          rib.rotation.x = Math.PI / 2;
          rib.position.y = (g / (folds - 1)) * gaiterSpan;
          gaiterGroup.add(rib);
        }
        legGroup.add(gaiterGroup);
        forkGaiters.push({ group: gaiterGroup, span: gaiterSpan });
      }

      // Массивный нижний стакан амортизатора + сальник + осевой кулак (внутри frontSliderGroup!)
      const sliderLen = legLen * 0.42;
      const sliderMat = spec.id === 'ural' ? frameMat : (spec.id === 'izh' ? chromeMat : alloyMat);
      const slider = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.026, sliderLen, 12), sliderMat);
      slider.position.y = botY - sliderLen * 0.5;
      const dustSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.022, 12), rubberMat);
      dustSeal.position.y = botY - sliderLen;
      const axleLug = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.044, 12), sliderMat);
      axleLug.rotation.z = Math.PI / 2;
      axleLug.position.y = botY;
      legSliderGroup.add(slider, dustSeal, axleLug);
    }

    // Переднее сводчатое крыло (движется вместе со стаканами вилки!) + кронштейны к стаканам
    const frontFenderMat = spec.frontFenderChrome ? chromeMat : paintMat;
    const fenderCfg = {
      izh:     { radius: wheelRadius + 0.032, startAngle: 0.16, endAngle: Math.PI - 0.12, width: 0.148, skirtDepth: 0.034 },
      ural:    { radius: wheelRadius + 0.054, startAngle: 0.12, endAngle: Math.PI - 0.16, width: 0.172, skirtDepth: 0.050 },
      jawa:    { radius: wheelRadius + 0.028, startAngle: 0.28, endAngle: Math.PI - 0.24, width: 0.142, skirtDepth: 0.028 },
      voskhod: { radius: wheelRadius + 0.050, startAngle: 0.20, endAngle: Math.PI - 0.16, width: 0.152, skirtDepth: 0.036 }
    }[spec.id];

    const frontFender = createSculptedFender(fenderCfg, frontFenderMat);
    frontFender.position.copy(frontWheelLocal);
    frontSliderGroup.add(frontFender);

    // Боковые кронштейны крепления крыла к стаканам вилки и хромированные усы
    const fenderEdgeX = fenderCfg.width * 0.44;
    for (const sx of [-1, 1]) {
      const mountBracket = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, 0.12, 0.046),
        spec.frontFenderChrome ? chromeMat : frameMat
      );
      mountBracket.position.set(sx * 0.082, frontWheelLocal.y + fenderCfg.radius * 0.72, frontWheelLocal.z);
      mountBracket.rotation.x = rake;
      mountBracket.rotation.z = sx * -0.14;
      frontSliderGroup.add(mountBracket);

      if (spec.id !== 'jawa') {
        const stayCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sx * 0.088, frontWheelLocal.y + 0.02, frontWheelLocal.z + 0.01),
          new THREE.Vector3(sx * fenderEdgeX, frontWheelLocal.y + fenderCfg.radius * 0.56, frontWheelLocal.z - fenderCfg.radius * 0.72),
          new THREE.Vector3(sx * fenderEdgeX, frontWheelLocal.y + fenderCfg.radius * 0.88, frontWheelLocal.z - fenderCfg.radius * 0.22)
        ]);
        frontSliderGroup.add(new THREE.Mesh(new THREE.TubeGeometry(stayCurve, 10, 0.005, 5, false), chromeMat));
      }
    }

    if (spec.frontFenderChrome || spec.id === 'ural') {
      const fFlapObj = createDetailedMudflap({
        widthTop: spec.id === 'ural' ? 0.140 : 0.122,
        widthMid: spec.id === 'ural' ? 0.158 : 0.138,
        widthBot: spec.id === 'ural' ? 0.172 : 0.152,
        len: spec.id === 'ural' ? 0.135 : 0.125,
        baseRest: -0.18,
        hasReflector: false,
        phase: 2.8
      }, flapMat, spec.frontFenderChrome ? chromeMat : frameMat, chromeMat, rubberMat);
      fFlapObj.group.position.set(
        0,
        frontWheelLocal.y + Math.sin(fenderCfg.endAngle) * fenderCfg.radius,
        frontWheelLocal.z - Math.cos(fenderCfg.endAngle) * fenderCfg.radius - 0.004
      );
      frontSliderGroup.add(fFlapObj.group);
      mudflaps.push(fFlapObj);
    }

    // Руль, грипсы, рычаги, зеркала и тросики сцепления/тормоза
    const barCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.37, 0.24, 0.10),
      new THREE.Vector3(-0.22, 0.25, 0.04),
      new THREE.Vector3(-0.08, 0.21, 0.05),
      new THREE.Vector3(0.08, 0.21, 0.05),
      new THREE.Vector3(0.22, 0.25, 0.04),
      new THREE.Vector3(0.37, 0.24, 0.10)
    ]);
    forkGroup.add(new THREE.Mesh(new THREE.TubeGeometry(barCurve, 20, 0.014, 8, false), chromeMat));

    // Стойки (зажимы) руля на верхней траверсе
    for (const sx of [-0.055, 0.055]) {
      const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.04, 8), frameMat);
      riser.position.set(sx, 0.195, 0.055);
      forkGroup.add(riser);
    }

    const gripAnchors = [];
    const armChains = [[], []];
    let leftClutchPivot = null;
    let throttleTwistPivot = null;
    for (const sx of [-1, 1]) {
      if (sx === -1) {
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.125, 10), rubberMat);
        grip.rotation.z = Math.PI / 2;
        grip.rotation.y = 0.28;
        grip.position.set(-0.33, 0.242, 0.085);
        forkGroup.add(grip);

        const gAnchor = new THREE.Object3D();
        gAnchor.position.set(-0.33, 0.242, 0.085);
        gAnchor.rotation.set(0.18, 0.26, 0);
        forkGroup.add(gAnchor);
        gripAnchors.push(gAnchor);
        armChains[0] = [forkPivot, forkSteer, forkGroup, gAnchor];

        leftClutchPivot = new THREE.Group();
        leftClutchPivot.position.set(-0.24, 0.23, 0.03);
        const lever = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.012, 0.02), chromeMat);
        lever.position.set(-0.06, 0, 0.01);
        lever.rotation.y = 0.18;
        leftClutchPivot.add(lever);
        forkGroup.add(leftClutchPivot);
      } else {
        // Правая ручка газа с поворотной осью (крутится на себя при нажатии газа W и на максимум при Shift!)
        const rightThrottleBase = new THREE.Group();
        rightThrottleBase.position.set(0.33, 0.242, 0.085);
        rightThrottleBase.rotation.y = -0.28;
        forkGroup.add(rightThrottleBase);

        // Неподвижный корпус тросика газа у внутренней части грипсы
        const throttleHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.022, 12), frameMat);
        throttleHousing.rotation.z = Math.PI / 2;
        throttleHousing.position.set(-0.072, 0, 0);
        const cableNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.036, 6), alloyMat);
        cableNozzle.position.set(-0.072, -0.022, -0.016);
        cableNozzle.rotation.x = 0.7;
        rightThrottleBase.add(throttleHousing, cableNozzle);

        throttleTwistPivot = new THREE.Group();
        rightThrottleBase.add(throttleTwistPivot);

        const rGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.122, 12), rubberMat);
        rGrip.rotation.z = Math.PI / 2;
        const gripFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.014, 14), rubberMat);
        gripFlange.rotation.z = Math.PI / 2;
        gripFlange.position.set(-0.054, 0, 0);
        // Полоска-метка и резиновые рёбра, чтобы кручение газа было отчётливо видно
        const throttleDot = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.008, 0.008), chromeMat);
        throttleDot.position.set(-0.054, 0.028, 0);
        throttleTwistPivot.add(rGrip, gripFlange, throttleDot);
        for (let r = 0; r < 6; r++) {
          const ang = (r / 6) * Math.PI * 2;
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.004, 0.004), frameMat);
          rib.position.set(0.006, Math.cos(ang) * 0.022, Math.sin(ang) * 0.022);
          throttleTwistPivot.add(rib);
        }

        const gAnchor = new THREE.Object3D();
        gAnchor.rotation.set(0.18, 0.02, 0);
        throttleTwistPivot.add(gAnchor);
        gripAnchors.push(gAnchor);
        armChains[1] = [forkPivot, forkSteer, forkGroup, rightThrottleBase, throttleTwistPivot, gAnchor];

        const lever = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.012, 0.02), chromeMat);
        lever.position.set(0.30, 0.23, 0.03);
        lever.rotation.y = -0.18;
        forkGroup.add(lever);
      }

      // Изогнутый трос от руля вниз вдоль фары (как на фото 3 и 4)
      const cableCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 0.25, 0.23, 0.03),
        new THREE.Vector3(sx * 0.16, 0.12, -0.02),
        new THREE.Vector3(sx * 0.11, -0.08, -0.04),
        new THREE.Vector3(sx * 0.09, -0.35, -0.12)
      ]);
      forkGroup.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 12, 0.004, 5, false), rubberMat));

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.17, 6), spec.id === 'jawa' ? frameMat : chromeMat);
      stem.position.set(sx * 0.24, 0.33, 0.04);
      stem.rotation.z = -sx * 0.22;
      const mirCase = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.046, 0.018, 12), spec.id === 'jawa' ? frameMat : chromeMat);
      mirCase.rotation.x = Math.PI / 2;
      if (spec.id === 'jawa') mirCase.scale.set(0.8, 1.25, 1.0);
      mirCase.position.set(sx * 0.26, 0.42, 0.04);
      const mirGlass = new THREE.Mesh(new THREE.CircleGeometry(0.042, 12), new THREE.MeshStandardMaterial({
        color: 0xb7d4e6, metalness: 0.9, roughness: 0.08
      }));
      if (spec.id === 'jawa') mirGlass.scale.set(0.8, 1.25, 1.0);
      mirGlass.position.set(sx * 0.26, 0.42, 0.05);
      forkGroup.add(stem, mirCase, mirGlass);
    }

    // Рабочая приборная панель (спидометр и тахометр с живыми стрелками и контрольными лампами!)
    const gaugeConfigs = (spec.id === 'izh' || spec.id === 'jawa')
      ? [{ type: 'speed', x: -0.058 }, { type: 'rpm', x: 0.058 }]
      : [{ type: 'speed', x: 0 }];
    const maxDialSpeed = spec.id === 'jawa' ? 160 : 140;
    let speedNeedlePivot = null;
    let rpmNeedlePivot = null;
    let neutralBulbMat = null;
    let highBeamBulbMat = null;
    const dialMaterials = [];

    const needleMat = new THREE.MeshBasicMaterial({ color: 0xff4526 });
    const glassLensMat = new THREE.MeshStandardMaterial({
      color: 0xdff2ff,
      roughness: 0.06,
      metalness: 0.25,
      transparent: true,
      opacity: 0.14,
      depthWrite: false
    });

    for (const cfg of gaugeConfigs) {
      const podGroup = new THREE.Group();
      podGroup.position.set(cfg.x, 0.255, -0.012);
      podGroup.rotation.x = 0.72;
      forkGroup.add(podGroup);

      const podBody = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.068, 18), frameMat);
      podGroup.add(podBody);

      const bezelRing = new THREE.Mesh(new THREE.TorusGeometry(0.050, 0.0045, 8, 22), chromeMat);
      bezelRing.rotation.x = Math.PI / 2;
      bezelRing.position.y = 0.034;
      podGroup.add(bezelRing);

      // Циферблат в локальной плоскости XY (+Z смотрит в глаза водителю, +Y = 12 часов)
      const dialHolder = new THREE.Group();
      dialHolder.position.set(0, 0.0345, 0);
      dialHolder.rotation.x = -Math.PI / 2;
      podGroup.add(dialHolder);

      const dTex = textures.createDialFaceTexture(cfg.type, spec);
      const dMat = new THREE.MeshStandardMaterial({
        map: dTex,
        emissiveMap: dTex,
        emissive: new THREE.Color(0xfff1d0),
        emissiveIntensity: 0.35,
        roughness: 0.55,
        metalness: 0.05
      });
      dialMaterials.push(dMat);

      const face = new THREE.Mesh(new THREE.CircleGeometry(0.046, 24), dMat);
      dialHolder.add(face);

      // 3D-стрелка прибора (+Y = вверх на 12 часов; угол = 0.72*PI - norm * 1.44*PI)
      const needlePivot = new THREE.Group();
      needlePivot.position.z = 0.0018;
      const needleBlade = new THREE.Mesh(new THREE.BoxGeometry(0.0032, 0.038, 0.0012), needleMat);
      needleBlade.position.y = 0.013;
      const needleHub = new THREE.Mesh(new THREE.CylinderGeometry(0.0048, 0.0048, 0.0024, 10), frameMat);
      needleHub.rotation.x = Math.PI / 2;
      needlePivot.add(needleBlade, needleHub);
      needlePivot.rotation.z = 0.72 * Math.PI;
      dialHolder.add(needlePivot);

      if (cfg.type === 'speed') {
        speedNeedlePivot = needlePivot;

        // Контрольные лампочки нейтрали (зелёная N) и дальнего света (синяя Д)
        neutralBulbMat = new THREE.MeshStandardMaterial({
          color: 0x358c4b,
          emissive: 0x4cff73,
          emissiveIntensity: 1.6,
          roughness: 0.3
        });
        const nBulb = new THREE.Mesh(new THREE.CircleGeometry(0.0034, 10), neutralBulbMat);
        nBulb.position.set(-0.010, -0.016, 0.0012);

        highBeamBulbMat = new THREE.MeshStandardMaterial({
          color: 0x2f6cb0,
          emissive: 0x4da6ff,
          emissiveIntensity: 1.4,
          roughness: 0.3
        });
        const hbBulb = new THREE.Mesh(new THREE.CircleGeometry(0.0034, 10), highBeamBulbMat);
        hbBulb.position.set(0.010, -0.016, 0.0012);
        dialHolder.add(nBulb, hbBulb);
      } else {
        rpmNeedlePivot = needlePivot;
      }

      const glassLens = new THREE.Mesh(new THREE.CircleGeometry(0.046, 20), glassLensMat);
      glassLens.position.z = 0.0030;
      dialHolder.add(glassLens);
    }

    // Круглая фара — высоко, точно между «ушами» вилки прямо под приборкой!
    const hlY = 0.142;
    const hlZ = -0.052;
    const hlBodyMat = frameMat;
    const headlightBucket = new THREE.Mesh(new THREE.SphereGeometry(0.104, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), hlBodyMat);
    headlightBucket.rotation.x = Math.PI / 2;
    headlightBucket.position.set(0, hlY, hlZ + 0.02);
    const headlightCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.104, 0.052, 16), hlBodyMat);
    headlightCollar.rotation.x = Math.PI / 2;
    headlightCollar.position.set(0, hlY, hlZ - 0.005);
    forkGroup.add(headlightBucket, headlightCollar);

    // Боковые кронштейны («уши») крепления фары к верхним перьям вилки
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.038, 0.095), frameMat);
      ear.position.set(sx * 0.098, hlY - 0.01, hlZ + 0.045);
      forkGroup.add(ear);
    }

    const hlBezel = new THREE.Mesh(new THREE.TorusGeometry(0.100, 0.015, 8, 18), chromeMat);
    hlBezel.position.set(0, hlY, hlZ - 0.031);
    forkGroup.add(hlBezel);

    const headlightLensMat = new THREE.MeshStandardMaterial({
      map: textures.createHeadlightGlassTexture(),
      color: 0xfff3cc,
      emissive: 0xffe49e,
      emissiveIntensity: 0.9,
      roughness: 0.12
    });
    const headlightLens = new THREE.Mesh(new THREE.CircleGeometry(0.094, 16), headlightLensMat);
    headlightLens.rotation.y = Math.PI;
    headlightLens.position.set(0, hlY, hlZ - 0.036);
    forkGroup.add(headlightLens);

    // Боковые оранжевые катафоты на кронштейнах фары Восхода-3М (фото 4)
    if (spec.id === 'voskhod') {
      for (const sx of [-1, 1]) {
        const refSide = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.014, 12), amberMat);
        refSide.rotation.z = Math.PI / 2;
        refSide.position.set(sx * 0.108, hlY - 0.025, hlZ + 0.03);
        forkGroup.add(refSide);
      }
    }

    // Передние поворотники на кронштейнах фары / на уровне руля (как на фото 1, 3, 4)
    const sigY = spec.id === 'izh' ? hlY + 0.045 : hlY - 0.015;
    const sigZ = spec.id === 'izh' ? hlZ + 0.055 : hlZ + 0.025;
    for (const sx of [-1, 1]) {
      const fSig = createTurnSignal(amberMat, chromeMat, sx);
      fSig.position.set(sx * 0.112, sigY, sigZ);
      forkGroup.add(fSig);
    }

    const headlightSpot = new THREE.SpotLight(0xffe9b5, 2.5, 72, Math.PI * 0.24, 0.45, 1.2);
    headlightSpot.position.set(0, hlY, hlZ - 0.08);
    const spotTarget = new THREE.Object3D();
    spotTarget.position.set(0, -1.2, -22);
    forkGroup.add(spotTarget);
    headlightSpot.target = spotTarget;
    forkGroup.add(headlightSpot);

    // Визуальный луч света и ореол фары (отчётливо видны на встречных и попутных байках днём и ночью)
    const beamGeo = new THREE.CylinderGeometry(0.095, 1.05, 4.4, 16, 4, true);
    beamGeo.translate(0, -2.2, 0);
    beamGeo.rotateX(Math.PI / 2);
    const bPos = beamGeo.attributes.position;
    const bCols = new Float32Array(bPos.count * 3);
    for (let bi = 0; bi < bPos.count; bi++) {
      const bz = bPos.getZ(bi);
      const fade = Math.pow(Math.max(0, 1 - Math.abs(bz) / 4.4), 1.65);
      bCols[bi * 3] = fade;
      bCols[bi * 3 + 1] = fade;
      bCols[bi * 3 + 2] = fade;
    }
    beamGeo.setAttribute('color', new THREE.BufferAttribute(bCols, 3));
    const headlightBeamMat = new THREE.MeshBasicMaterial({
      color: 0xffe9a6,
      vertexColors: true,
      transparent: true,
      opacity: 0.065,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const headlightBeam = new THREE.Mesh(beamGeo, headlightBeamMat);
    headlightBeam.position.set(0, hlY, hlZ - 0.05);
    headlightBeam.rotation.x = -0.055;
    forkGroup.add(headlightBeam);

    const headlightHaloMat = new THREE.MeshBasicMaterial({
      color: 0xfff0be,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const headlightHalo = new THREE.Mesh(new THREE.CircleGeometry(0.165, 16), headlightHaloMat);
    headlightHalo.rotation.y = Math.PI;
    headlightHalo.position.set(0, hlY, hlZ - 0.044);
    forkGroup.add(headlightHalo);

    // Жгут проводки от фары и приборки к раме + трос привода спидометра к переднему колесу
    const hlLoom = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, hlY + 0.01, hlZ + 0.055),
          new THREE.Vector3(0.025, hlY + 0.03, hlZ + 0.095),
          new THREE.Vector3(0.018, 0.04, 0.08)
        ]),
        8,
        0.0068,
        6,
        false
      ),
      rubberMat
    );
    const speedoCable = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.058, 0.245, -0.012),
          new THREE.Vector3(-0.072, 0.09, -0.04),
          new THREE.Vector3(-0.075, -0.18, -0.10),
          new THREE.Vector3(-0.068, frontWheelLocal.y + 0.06, frontWheelLocal.z + 0.02)
        ]),
        12,
        0.0048,
        5,
        false
      ),
      rubberMat
    );
    forkGroup.add(hlLoom, speedoCable);

    // Слои брызг грязи (появляются при езде по грунтовке, песку, траве и смываются в воде!)
    function addMudPatch(parent, geo, pos, rot) {
      const m = new THREE.Mesh(geo, mudOverlayMat);
      if (pos) m.position.copy(pos);
      if (rot) m.rotation.set(rot.x, rot.y, rot.z);
      m.visible = false;
      parent.add(m);
      mudMeshes.push(m);
      return m;
    }

    const frontMudFender = createSculptedFender({
      radius: fenderCfg.radius + 0.003,
      startAngle: fenderCfg.startAngle,
      endAngle: fenderCfg.endAngle,
      width: fenderCfg.width + 0.004,
      skirtDepth: fenderCfg.skirtDepth,
      thickness: 0.004
    }, mudOverlayMat);
    frontMudFender.position.copy(frontWheelLocal);
    frontMudFender.castShadow = false;
    frontMudFender.visible = false;
    frontSliderGroup.add(frontMudFender);
    mudMeshes.push(frontMudFender);

    const rearMudFender = createSculptedFender({
      radius: wheelRadius + 0.051,
      startAngle: Math.PI * 0.24,
      endAngle: Math.PI * 0.94,
      width: 0.172,
      skirtDepth: spec.id === 'ural' ? 0.048 : 0.036,
      thickness: 0.004
    }, mudOverlayMat);
    rearMudFender.position.set(0, wheelRadius + 0.024, rearZ);
    rearMudFender.castShadow = false;
    rearMudFender.visible = false;
    chassis.add(rearMudFender);
    mudMeshes.push(rearMudFender);

    // Брызги на картере, глушителях и боковых бардачках
    addMudPatch(chassis, new THREE.BoxGeometry(0.24, 0.18, 0.34), new THREE.Vector3(0, 0.39, 0.0));
    const mudExSides = (spec.id === 'voskhod' || spec.id === 'izh') ? [1] : [-1, 1];
    const mudExX = spec.id === 'ural' ? 0.19 : (spec.id === 'jawa' ? 0.168 : (spec.id === 'izh' ? 0.165 : 0.162));
    const mudExY = spec.id === 'jawa' ? 0.39 : (spec.id === 'ural' ? 0.285 : (spec.id === 'izh' ? 0.295 : 0.29));
    const mudExZ = spec.id === 'ural' ? 0.47 : (spec.id === 'jawa' ? 0.50 : 0.49);
    const mudExPitch = spec.id === 'jawa' ? -0.18 : (spec.id === 'izh' ? -0.03 : (spec.id === 'ural' ? -0.02 : 0.0));
    for (const sx of [-1, 1]) {
      addMudPatch(chassis, new THREE.BoxGeometry(0.052, 0.195, 0.276), new THREE.Vector3(sx * 0.136, 0.60, 0.26));
    }
    for (const sx of mudExSides) {
      addMudPatch(chassis, new THREE.CylinderGeometry(0.051, 0.051, 0.85, 10), new THREE.Vector3(sx * mudExX, mudExY, mudExZ - 0.12), new THREE.Euler(Math.PI / 2 + mudExPitch, 0, 0));
    }

    // 9. Водитель
    const riderGroup = createDetailedRider(spec, frameMat, rubberMat, chromeMat, textures);
    chassis.add(riderGroup);
    if (riderGroup.userData.refs && riderGroup.userData.refs.setGripAnchors) {
      riderGroup.userData.refs.setGripAnchors(gripAnchors, [forkPivot, forkSteer, forkGroup], armChains);
    }

    // 10. Коляска Урала М-67 (теперь плотнее к раме и съёмная в меню!)
    let sidecarWheel = null;
    let sidecarGroup = null;
    let sidecarFlap = null;
    let pinStripeMat = null;
    if (spec.hasSidecar) {
      const sc = createSidecar(spec, paintMat, frameMat, chromeMat, seatMat, tireMat, alloyMat, rubberMat, wheelRadius, amberMat, textures, flapMat);
      sidecarGroup = sc.sidecarGroup;
      chassis.add(sidecarGroup);
      sidecarWheel = sc.sidecarWheel;
      pinStripeMat = sidecarGroup.userData.pinStripeMat;
      if (sc.scFlapObj) {
        sidecarFlap = sc.scFlapObj;
        mudflaps.push(sc.scFlapObj);
      }
      addMudPatch(sidecarGroup, new THREE.BoxGeometry(0.66, 0.26, 1.38), new THREE.Vector3(0, 0.38, -0.02));
      const scMudFender = createSculptedFender({
        radius: wheelRadius + 0.048,
        startAngle: 0.08,
        endAngle: Math.PI - 0.12,
        width: 0.194,
        skirtDepth: 0.052,
        thickness: 0.004
      }, mudOverlayMat);
      scMudFender.position.set(0.45, wheelRadius, 0.32);
      scMudFender.castShadow = false;
      scMudFender.visible = false;
      sidecarGroup.add(scMudFender);
      mudMeshes.push(scMudFender);
    }

    let lastFaceHair = 'clean';
    let lastJacketHex = '';
    let lastPantsHex = '';
    let lastScarf = 'none';
    let firstPersonActive = false;
    let flapClock = 0;

    const tmpShockBot = new THREE.Vector3();
    const shiftLeverPivot = engineGroup.userData.shiftLeverPivot || null;
    const kickLeverPivot = engineGroup.userData.kickLeverPivot || null;
    const cleanWhiteCol = new THREE.Color(0xffffff);
    const dirtyTireCol = new THREE.Color(0xab8e68);
    const dirtyFlapCol = new THREE.Color(0x9a7f5d);
    let dispSpeedNorm = 0;
    let dispRpmNorm = 0;

    const rig = {
      root,
      chassis,
      forkGroup: forkSteer,
      frontWheel,
      rearWheel,
      sidecarWheel,
      sidecarGroup,
      riderGroup,
      eyeAnchor: riderGroup.userData.refs ? riderGroup.userData.refs.eyeAnchor : null,
      headlightSpot,
      headlightLensMat,
      tailLightMat,
      exhaustTips,
      spec,
      setSidecarEnabled: function (enabled) {
        if (!sidecarGroup) return;
        sidecarGroup.visible = !!enabled;
      },
      setDirtLevel: function (level) {
        const d = Math.max(0, Math.min(1, level || 0));
        mudOverlayMat.opacity = d * 0.90;
        const showMud = d > 0.02;
        for (let i = 0; i < mudMeshes.length; i++) {
          mudMeshes[i].visible = showMud;
        }
        tireMat.color.copy(cleanWhiteCol).lerp(dirtyTireCol, d);
        flapMat.color.copy(cleanWhiteCol).lerp(dirtyFlapCol, d);
      },
      updateThrottle: function (throttleNorm) {
        if (!throttleTwistPivot) return;
        const t = Math.max(0, Math.min(1, throttleNorm || 0));
        throttleTwistPivot.rotation.x = t * 0.86;
      },
      updateSuspension: function (frontComp, rearComp, sideComp) {
        const vFront = Math.max(-0.055, Math.min(0.135, frontComp || 0));
        const slideDist = vFront / Math.max(0.5, forkSlideDir.y);
        frontSliderGroup.position.copy(forkSlideDir).multiplyScalar(slideDist);

        for (let i = 0; i < forkGaiters.length; i++) {
          const g = forkGaiters[i];
          g.group.scale.y = Math.max(0.32, (g.span - slideDist) / g.span);
        }

        const vRear = Math.max(-0.052, Math.min(0.080, rearComp || 0));
        const swingAngle = Math.asin(Math.max(-0.85, Math.min(0.85, vRear / 0.60)));
        rearSwingarmPivot.rotation.x = -swingAngle;
        const cosA = Math.cos(-swingAngle);
        const sinA = Math.sin(-swingAngle);

        for (let i = 0; i < rearShocks.length; i++) {
          const item = rearShocks[i];
          const b = item.botOffset;
          tmpShockBot.set(
            b.x,
            swingPivotPos.y + b.y * cosA - b.z * sinA,
            swingPivotPos.z + b.y * sinA + b.z * cosA
          );
          item.shock.userData.updateBot(tmpShockBot);
        }
        if (sidecarWheel) {
          const vSide = Math.max(-0.045, Math.min(0.055, sideComp || 0));
          sidecarWheel.position.y = wheelRadius + vSide;
        }
      },
      updateShiftControls: function (shiftProgress, shiftDir, clutchPull) {
        if (shiftLeverPivot) {
          let ang = 0;
          if (shiftProgress > 0 && shiftProgress < 1 && shiftDir !== 0) {
            if (shiftDir > 0) {
              ang = shiftProgress >= 0.20 ? Math.sin(((shiftProgress - 0.20) / 0.80) * Math.PI) * 0.30 : 0;
            } else {
              ang = shiftProgress >= 0.18 ? -Math.sin(((shiftProgress - 0.18) / 0.82) * Math.PI) * 0.30 : 0;
            }
          }
          shiftLeverPivot.rotation.x = ang;
        }
        if (leftClutchPivot) {
          leftClutchPivot.rotation.y = (clutchPull || 0) * 0.30;
        }
      },
      updateKickstarter: function (kickProgress) {
        if (!kickLeverPivot) return;
        const fn = riderGroup.userData.refs && riderGroup.userData.refs.evalKickAngle;
        kickLeverPivot.rotation.x = fn ? fn(kickProgress || 0) : 0;
      },
      updateInstruments: function (speedKmh, rpmNorm, gear, headlightOn, isNight, engineRunning) {
        const targetSpd = Math.min(1, Math.max(0, (speedKmh || 0) / maxDialSpeed));
        const targetRpm = engineRunning ? Math.min(1, Math.max(0, rpmNorm || 0)) : 0;
        dispSpeedNorm += (targetSpd - dispSpeedNorm) * 0.22;
        dispRpmNorm += (targetRpm - dispRpmNorm) * 0.26;

        if (speedNeedlePivot) {
          speedNeedlePivot.rotation.z = 0.72 * Math.PI - dispSpeedNorm * (1.44 * Math.PI);
        }
        if (rpmNeedlePivot) {
          rpmNeedlePivot.rotation.z = 0.72 * Math.PI - dispRpmNorm * (1.44 * Math.PI);
        }
        if (neutralBulbMat) {
          neutralBulbMat.emissiveIntensity = (gear === 0) ? 1.8 : 0.08;
        }
        if (highBeamBulbMat) {
          highBeamBulbMat.emissiveIntensity = headlightOn ? 1.8 : 0.08;
        }
        const backGlow = isNight ? (headlightOn ? 0.95 : 0.35) : (engineRunning ? 0.32 : 0.16);
        for (let i = 0; i < dialMaterials.length; i++) {
          dialMaterials[i].emissiveIntensity = backGlow;
        }
      },
      updateMudflaps: function (speedMs, dt, surface, rpmNorm) {
        flapClock += dt || 0.016;
        const absSpd = Math.abs(speedMs || 0);
        const windNorm = Math.min(1, absSpd / 26);
        const roughMul = (surface === 'dirt' || surface === 'grass' || surface === 'sand') ? 1.45 : 1.0;
        const drag = (speedMs || 0) >= -0.25 ? (-windNorm * 0.36) : Math.min(0.10, absSpd * 0.03);
        const freq = 9.0 + absSpd * 0.85;
        const rpmVib = (rpmNorm || 0) * 0.014;
        const ampTop = rpmVib + windNorm * 0.068 * roughMul;
        const ampBot = rpmVib * 1.4 + windNorm * 0.145 * roughMul;

        for (let i = 0; i < mudflaps.length; i++) {
          const f = mudflaps[i];
          const w1 = Math.sin(flapClock * freq + f.phase) * 0.72 + Math.sin(flapClock * freq * 1.8 + f.phase * 2.1) * 0.28;
          const w2 = Math.sin(flapClock * freq - 1.15 + f.phase) * 0.70 + Math.sin(flapClock * freq * 1.9 - 0.6 + f.phase * 1.7) * 0.30;
          f.topPivot.rotation.x = f.baseRest + drag * 0.55 + w1 * ampTop;
          f.botPivot.rotation.x = drag * 0.75 + w2 * ampBot;
          f.botPivot.rotation.z = Math.cos(flapClock * (freq * 0.55) + f.phase) * (windNorm * 0.042);
        }
      },
      setFirstPerson: function (fp) {
        firstPersonActive = !!fp;
        const r = riderGroup.userData.refs;
        if (!r) return;
        if (r.headGroup) r.headGroup.visible = !firstPersonActive;
        if (r.chestExtras) {
          for (let i = 0; i < r.chestExtras.length; i++) {
            r.chestExtras[i].visible = !firstPersonActive;
          }
        }
        if (r.scarfGroup) r.scarfGroup.visible = (!firstPersonActive && lastScarf !== 'none');
        if (firstPersonActive) {
          headlightBeam.visible = false;
          headlightHalo.visible = false;
        }
      },
      setHeadlightState: function (on, isNight) {
        const active = !!on;
        headlightLensMat.emissiveIntensity = active ? (isNight ? 2.2 : 1.7) : 0.0;
        headlightLensMat.color.setHex(active ? 0xfff5d4 : 0x555b62);
        headlightBeamMat.opacity = isNight ? 0.22 : 0.065;
        headlightHaloMat.opacity = isNight ? 0.42 : 0.22;
        headlightBeam.visible = active && !firstPersonActive;
        headlightHalo.visible = active && !firstPersonActive;
      },
      headlightPosLocal: new THREE.Vector3(0, hlY, hlZ - 0.08),
      headlightTargetLocal: new THREE.Vector3(0, -1.2, -22),
      updateRiderPose: function (steerAngle, leanAngle, speedMs, dt, inMenu, poseExtras) {
        if (riderGroup.userData.refs && riderGroup.userData.refs.updatePose) {
          riderGroup.userData.refs.updatePose(steerAngle, leanAngle, speedMs, dt, inMenu, poseExtras);
        }
      },
      applyAppearance: function (bikeHex, frameHex, riderCfg) {
        if (bikeHex) {
          paintMat.color.set(bikeHex);
          if (tank.userData.decalMat) {
            if (tank.userData.decalMat.map) tank.userData.decalMat.map.dispose();
            tank.userData.decalMat.map = textures.createTankDecalTexture(spec.id, bikeHex, spec.stripeColor);
            tank.userData.decalMat.needsUpdate = true;
          }
          if (sidePanelMat && sidePanelMat.map) {
            sidePanelMat.map.dispose();
            sidePanelMat.map = textures.createSidePanelTexture(spec.id, bikeHex);
            sidePanelMat.needsUpdate = true;
          }
          if (pinStripeMat && pinStripeMat.map) {
            pinStripeMat.map.dispose();
            pinStripeMat.map = textures.createSidecarPinStripeTexture(bikeHex, spec.stripeColor);
            pinStripeMat.needsUpdate = true;
          }
        }
        if (frameHex) {
          frameMat.color.set(frameHex);
        }
        if (riderCfg && riderGroup.userData.refs) {
          const r = riderGroup.userData.refs;
          if (riderCfg.jacketColor && riderCfg.jacketColor !== lastJacketHex) {
            lastJacketHex = riderCfg.jacketColor;
            if (r.jacketMat.map) r.jacketMat.map.dispose();
            r.jacketMat.map = textures.createJacketTexture(riderCfg.jacketColor, false);
            r.jacketMat.needsUpdate = true;
            if (r.jacketPlainMat) {
              if (r.jacketPlainMat.map) r.jacketPlainMat.map.dispose();
              r.jacketPlainMat.map = textures.createJacketTexture(riderCfg.jacketColor, true);
              r.jacketPlainMat.needsUpdate = true;
            }
          }
          if (riderCfg.pantsColor && riderCfg.pantsColor !== lastPantsHex) {
            lastPantsHex = riderCfg.pantsColor;
            if (r.pantsMat.map) r.pantsMat.map.dispose();
            r.pantsMat.map = textures.createPantsTexture(riderCfg.pantsColor);
            r.pantsMat.needsUpdate = true;
          }
          if (riderCfg.helmetColor) r.helmetMat.color.set(riderCfg.helmetColor);
          if (riderCfg.bootsColor) r.leatherMat.color.set(riderCfg.bootsColor);

          const gear = riderCfg.headgear || 'helmet';
          r.helmetGroup.visible = (gear === 'helmet' || gear === 'classic');
          r.peak.visible = (gear === 'helmet');
          r.ushankaGroup.visible = (gear === 'ushanka');
          r.capGroup.visible = (gear === 'cap');

          const gog = riderCfg.goggles || 'aviator';
          r.gogglesGroup.visible = (gog !== 'none');
          if (r.goggleStrap) {
            const strapScale = gear === 'cap' ? 0.90 : (gear === 'ushanka' ? 1.02 : 1.0);
            r.goggleStrap.scale.set(strapScale, 1, strapScale);
          }
          if (gog === 'dark') {
            r.goggleGlassMat.color.setHex(0x16191c);
          } else {
            r.goggleGlassMat.color.setHex(0x6ba6c4);
          }

          const facial = riderCfg.facialHair || 'clean';
          if (facial !== lastFaceHair) {
            lastFaceHair = facial;
            if (r.faceMat.map) r.faceMat.map.dispose();
            r.faceMat.map = textures.createRiderFaceTexture(facial);
            r.faceMat.needsUpdate = true;
          }
          r.mustacheMesh.visible = (facial === 'mustache');

          const scarf = riderCfg.scarf || 'none';
          lastScarf = scarf;
          r.scarfGroup.visible = (!firstPersonActive && scarf !== 'none');
          if (scarf !== 'none') {
            r.scarfMat.color.set(scarf);
          }
        }
      }
    };

    return rig;
  }

  window.SovietMoto.BIKE_SPECS = BIKE_SPECS;
  window.SovietMoto.buildBikeMesh = buildBikeMesh;
})();
