(function () {
  window.SovietMoto = window.SovietMoto || {};

  const BIKE_SPECS = [
    {
      id: 'izh',
      name: 'Иж Планета-5',
      subtitle: '350 см³ • Одноцилиндровый 2Т',
      desc: 'Ярко-красный дорожник: хромированное переднее и заднее крыло, дуги безопасности, бардачки «Планета 5» и два круглых прибора.',
      color: '#c81a14',
      tankColor: 0xc81a14,
      stripeColor: '#ffffff',
      frameColor: 0x15171a,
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
    },
    {
      id: 'alpha',
      name: 'MotoLand Alpha RX 110',
      subtitle: '110 см³ • Горизонтальный 4Т',
      desc: 'Чёрно-белый мопед Alpha RX: литые 5-лучевые диски, чёрные дуги безопасности, гофры вилки, чёрный кофр-кожух цепи и графика MotoLand.',
      color: '#17191d',
      tankColor: 0x17191d,
      stripeColor: '#eef1f5',
      frameColor: 0x15171a,
      seatColor: 0x1e2022,
      seatHex: '#1e2022',
      jacketColor: 0x252830,
      helmetColor: 0xe6eaee,
      plate: 'МЛ-110 RX',
      isMoped: true,
      wheelRadius: 0.295,
      castSpokes: 'alpha',
      hasSidecar: false,
      hasGaiters: true,
      frontFenderChrome: false,
      hasFrontDisc: false,
      hasCrashBars: true,
      hasHorn: false,
      hasSeatStrap: false,
      hasTailCowl: false,
      rimBlack: false,
      twoStroke: false,
      maxSpeed: 86,
      accel: 12.2,
      offroadGrip: 0.85,
      turnSpeed: 3.15,
      maxLean: 0.29,
      audioProfile: { baseHz: 24, maxHz: 114, twoStroke: false },
      stats: { speed: 52, accel: 64, offroad: 78 }
    },
    {
      id: 'farmer',
      name: 'Дельта Farmer 72',
      subtitle: '72 см³ • Грузовой мопед 4Т',
      desc: 'Ярко-синий мопед Farmer: открытая рама с хром-багажником посередине, серебристый литой кожух цепи, литые диски и бардачок Soul.',
      color: '#1b46b8',
      tankColor: 0x1b46b8,
      stripeColor: '#ffffff',
      frameColor: 0x1b46b8,
      seatColor: 0x1b1c1f,
      seatHex: '#1b1c1f',
      jacketColor: 0x2e425c,
      helmetColor: 0x1f4bb8,
      plate: 'ФР-072 ДЛ',
      isMoped: true,
      wheelRadius: 0.295,
      castSpokes: 'farmer',
      hasSidecar: false,
      hasGaiters: false,
      frontFenderChrome: false,
      hasFrontDisc: false,
      hasCrashBars: false,
      hasHorn: false,
      hasSeatStrap: false,
      hasTailCowl: false,
      rimBlack: false,
      twoStroke: false,
      maxSpeed: 76,
      accel: 10.6,
      offroadGrip: 0.89,
      turnSpeed: 3.25,
      maxLean: 0.27,
      audioProfile: { baseHz: 22, maxHz: 104, twoStroke: false },
      stats: { speed: 44, accel: 56, offroad: 86 }
    },
    {
      id: 'pilot',
      name: 'Минск 125',
      subtitle: '125 см³ • Эндуро 2Т',
      desc: 'Красный «Минск»: чёрная трубчатая рама, высокий объёмный бак, высокое переднее крыло под траверсой, высокий глушитель и заклёпки на седле.',
      color: '#dd1c18',
      tankColor: 0xdd1c18,
      stripeColor: '#ffffff',
      frameColor: 0x121417,
      seatColor: 0x1c1d20,
      seatHex: '#1c1d20',
      jacketColor: 0x3b4432,
      helmetColor: 0xd93026,
      plate: '12-50 МНС',
      isMoped: true,
      wheelRadius: 0.305,
      hasSidecar: false,
      hasGaiters: false,
      highFrontFender: true,
      frontFenderChrome: false,
      hasFrontDisc: false,
      hasCrashBars: false,
      hasHorn: false,
      hasSeatStrap: false,
      hasTailCowl: false,
      rimBlack: false,
      twoStroke: true,
      maxSpeed: 94,
      accel: 14.2,
      offroadGrip: 0.94,
      turnSpeed: 3.25,
      maxLean: 0.30,
      audioProfile: { baseHz: 33, maxHz: 138, twoStroke: true },
      stats: { speed: 62, accel: 76, offroad: 94 }
    }
  ];

  // Скульптурное сводчатое крыло (U/C-образный профиль с юбками, завальцовкой кромок и скруглёнными концами)
  function createTubeSegment(pA, pB, r, mat, radialSegs, addCaps) {
    const diff = pB.clone().sub(pA);
    const len = Math.max(0.004, diff.length());
    const segs = Math.max(12, radialSegs || 12);
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, len, segs),
      mat
    );
    mesh.position.copy(pA).addScaledVector(diff, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize());
    mesh.castShadow = true;
    if (!addCaps) return mesh;
    const g = new THREE.Group();
    g.add(mesh);
    const cGeo = new THREE.CylinderGeometry(r * 1.45, r * 1.45, r * 2.2, segs);
    for (const pt of [pA, pB]) {
      const collar = new THREE.Mesh(cGeo, mat);
      collar.position.copy(pt);
      collar.quaternion.copy(mesh.quaternion);
      g.add(collar);
    }
    return g;
  }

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

    // 4. Спицы (классические 36 перекрёстных спиц либо литые 5-лучевые диски Y-типа для мопедов!)
    const hubR = drumRadius * 0.86;
    const rimR = rimInnerR;
    if (options.castSpokes) {
      const spokeCastMat = options.castWheelMat || (options.castSpokes === 'alpha' ? frameMat : (rimMat || alloyMat));
      const centerFlange = new THREE.Mesh(
        new THREE.CylinderGeometry(hubR * 1.15, hubR * 1.15, 0.052, 18),
        spokeCastMat
      );
      centerFlange.rotation.z = Math.PI / 2;
      wheelGroup.add(centerFlange);

      // Для Alpha RX внутренний борт обода и литые спицы управляются castWheelMat
      if (options.castSpokes === 'alpha') {
        const innerTrack = new THREE.Mesh(
          new THREE.TorusGeometry(rimR + 0.005, 0.014, 6, 32),
          spokeCastMat
        );
        innerTrack.rotation.y = Math.PI / 2;
        innerTrack.scale.set(1, 1, 2.2);
        wheelGroup.add(innerTrack);
      }

      const armCount = 5;
      for (let i = 0; i < armCount; i++) {
        const baseAng = (i / armCount) * Math.PI * 2;
        for (const sAng of [-0.21, 0.21]) {
          const pHub = new THREE.Vector3(
            0,
            Math.cos(baseAng + sAng * 0.25) * (hubR * 0.88),
            Math.sin(baseAng + sAng * 0.25) * (hubR * 0.88)
          );
          const pRim = new THREE.Vector3(
            0,
            Math.cos(baseAng + sAng) * (rimR + 0.004),
            Math.sin(baseAng + sAng) * (rimR + 0.004)
          );
          const armDiff = pRim.clone().sub(pHub);
          const armLen = armDiff.length();
          const armGeo = new THREE.BoxGeometry(0.022, armLen, 0.017);
          const arm = new THREE.Mesh(armGeo, spokeCastMat);
          arm.position.copy(pHub).addScaledVector(armDiff, 0.5);
          arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), armDiff.normalize());
          wheelGroup.add(arm);
        }
      }
    } else {
      const unitSpokeGeo = new THREE.CylinderGeometry(0.0028, 0.0028, 1.0, 5);
      const nippleGeo = new THREE.CylinderGeometry(0.0046, 0.0042, 0.016, 5);
      const upAxis = new THREE.Vector3(0, 1, 0);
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
    }

    // Вращающаяся грязь прямо на покрышке, ободе и тормозном барабане!
    if (options.mudOverlayMat && options.mudCollector) {
      const mudTirePts = tirePoints.map((pt) => new THREE.Vector2(pt.x + 0.0028, pt.y * 1.018));
      const mudTireGeo = new THREE.LatheGeometry(mudTirePts, 36);
      mudTireGeo.rotateZ(Math.PI / 2);
      const mudTire = new THREE.Mesh(mudTireGeo, options.mudOverlayMat);
      mudTire.visible = false;
      wheelGroup.add(mudTire);
      options.mudCollector.push(mudTire);

      const mudRimPts = rimPoints.slice(0, 6).map((pt) => new THREE.Vector2(pt.x + 0.0026, pt.y * 1.022));
      const mudRimGeo = new THREE.LatheGeometry(mudRimPts, 32);
      mudRimGeo.rotateZ(Math.PI / 2);
      const mudRim = new THREE.Mesh(mudRimGeo, options.mudOverlayMat);
      mudRim.visible = false;
      wheelGroup.add(mudRim);
      options.mudCollector.push(mudRim);

      const mudHub = new THREE.Mesh(
        new THREE.CylinderGeometry(drumRadius + 0.004, drumRadius + 0.004, options.bigDrum ? 0.140 : 0.122, 18),
        options.mudOverlayMat
      );
      mudHub.rotation.z = Math.PI / 2;
      mudHub.visible = false;
      wheelGroup.add(mudHub);
      options.mudCollector.push(mudHub);
    }

    if (options.knobbyCollector) {
      const knobbyRing = new THREE.Group();
      const knobMat = tireMat;
      const knobGeo = new THREE.BoxGeometry(tireWidth * 0.72, 0.011, 0.022);
      const numKnobs = 24;
      for (let ki = 0; ki < numKnobs; ki++) {
        const ka = (ki / numKnobs) * Math.PI * 2;
        const km = new THREE.Mesh(knobGeo, knobMat);
        km.position.set(0, Math.cos(ka) * (radius - 0.002), Math.sin(ka) * (radius - 0.002));
        km.rotation.x = ka;
        knobbyRing.add(km);
      }
      knobbyRing.visible = false;
      wheelGroup.add(knobbyRing);
      options.knobbyCollector.push(knobbyRing);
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

    const shroudH = spec.id === 'ural' ? restLen * 0.48 : (spec.id === 'farmer' ? restLen * 0.42 : (spec.id === 'izh' || spec.id === 'alpha' || spec.id === 'pilot' ? restLen * 0.16 : restLen * 0.24));
    const shroudMat = (spec.id === 'izh' || spec.id === 'ural' || spec.id === 'alpha' || spec.id === 'pilot' || spec.id === 'farmer') ? frameMat : chromeMat;
    const upperShroud = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.027, shroudH, 14),
      shroudMat
    );
    upperShroud.position.y = shroudH * 0.5 + 0.014;
    shockRoot.add(upperShroud);

    const upperSpringAnchor = shroudH + 0.014;
    const upperCup = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.025, 0.016, 14), chromeMat);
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

    const lowerBodyH = spec.id === 'izh' ? restLen * 0.52 : restLen * 0.44;
    const lowerBody = new THREE.Mesh(
      new THREE.CylinderGeometry(spec.id === 'izh' ? 0.014 : 0.016, spec.id === 'izh' ? 0.015 : 0.016, lowerBodyH, 12),
      spec.id === 'izh' ? chromeMat : frameMat
    );
    lowerBody.position.y = -lowerBodyH * 0.5 - 0.012;
    lowerGroup.add(lowerBody);

    const lowerCup = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.021, 0.022, 14), chromeMat);
    lowerCup.position.y = -0.052;
    lowerGroup.add(lowerCup);

    if (spec.id === 'izh') {
      // Ступенчатая регулировочная муфта поджима пружины у основания амортизатора Иж П-5
      const preloadCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.023, 0.042, 14), chromeMat);
      preloadCollar.position.y = -0.030;
      lowerGroup.add(preloadCollar);
    }

    if (spec.id === 'ural') {
      const uralSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, restLen * 0.38, 14), chromeMat);
      uralSleeve.position.y = -restLen * 0.21;
      lowerGroup.add(uralSleeve);
    }

    // 3. Витая пружина между верхней и нижней чашками (открытая хром-пружина на весь ход у Иж П-5!)
    const restSpringEnd = restLen - (spec.id === 'izh' ? 0.052 : 0.058);
    const restSpringH = Math.max(0.09, restSpringEnd - upperSpringAnchor);
    const springMat = (spec.id === 'voskhod') ? frameMat : chromeMat;
    const spring = createHelicalSpring(
      spec.id === 'izh' ? 0.0255 : 0.023,
      restSpringH,
      spec.id === 'izh' ? 14 : 11,
      spec.id === 'izh' ? 0.0046 : 0.0042,
      springMat
    );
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

  // Компактная свеча зажигания (шестигранник, керамический изолятор и колпачок) в заданной нише ГБЦ
  function createSparkPlugMesh(plugOrigin, plugDir, headMat, chromeMat, capMat, scale) {
    const sc = scale || 1.0;
    const g = new THREE.Group();
    const dir = plugDir.clone().normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

    const recessCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.015 * sc, 0.017 * sc, 0.022 * sc, 10), headMat);
    recessCollar.position.copy(plugOrigin).addScaledVector(dir, 0.010 * sc);
    recessCollar.quaternion.copy(q);

    const plugHex = new THREE.Mesh(new THREE.CylinderGeometry(0.0078 * sc, 0.0086 * sc, 0.018 * sc, 6), chromeMat);
    plugHex.position.copy(plugOrigin).addScaledVector(dir, 0.024 * sc);
    plugHex.quaternion.copy(q);

    const cerMat = new THREE.MeshStandardMaterial({ color: 0xf0f2f4, roughness: 0.32 });
    const plugIns = new THREE.Mesh(new THREE.CylinderGeometry(0.0052 * sc, 0.0056 * sc, 0.014 * sc, 8), cerMat);
    plugIns.position.copy(plugOrigin).addScaledVector(dir, 0.036 * sc);
    plugIns.quaternion.copy(q);

    const capStem = new THREE.Mesh(new THREE.CylinderGeometry(0.0088 * sc, 0.0095 * sc, 0.022 * sc, 8), capMat);
    capStem.position.copy(plugOrigin).addScaledVector(dir, 0.044 * sc);
    capStem.quaternion.copy(q);

    g.add(recessCollar, plugHex, plugIns, capStem);
    return g;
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

    // Передняя/торцевая часть головки: у горизонтального 4Т — 4-болтовая крышка ГРМ и свеча справа внутри ГБЦ; у Урала — гладкая клапанная крышка без торцевой свечи!
    if (o.sideSparkPlug) {
      const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 0.014, d * 0.56), headMat);
      frontPlate.position.y = headBaseY + 0.055;
      g.add(frontPlate);
      for (const cx of [-1, 1]) {
        for (const cz of [-1, 1]) {
          const b = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, 0.018, 6), chromeMat);
          b.position.set(cx * w * 0.21, headBaseY + 0.056, cz * d * 0.21);
          g.add(b);
        }
      }

      // Верхняя и нижняя квадратные заглушки клапанов ГБЦ (фото 1 и 2)
      for (const sz of [-1, 1]) {
        const tappetBox = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.028, 0.016), headMat);
        tappetBox.position.set(0, headBaseY + 0.022, sz * (d * 0.52));
        const tappetNut = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.020, 6), chromeMat);
        tappetNut.rotation.x = Math.PI / 2;
        tappetNut.position.set(0, headBaseY + 0.022, sz * (d * 0.54));
        g.add(tappetBox, tappetNut);
      }

      // Свеча с белым изолятором в правой нише рёбер ГБЦ (фото 2!)
      g.add(createSparkPlugMesh(
        new THREE.Vector3(w * 0.34, headBaseY + 0.010, -0.005),
        new THREE.Vector3(0.88, -0.34, -0.10),
        headMat,
        chromeMat,
        rubberMat,
        1.12
      ));
      return g;
    }

    if (o.skipPlug) {
      // Гладкая клапанная крышка оппозита Урал с центральной гайкой крепления (свеча стоит сверху ГБЦ)
      const acornNut = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0095, 0.014, 6), chromeMat);
      acornNut.position.y = headBaseY + 0.064;
      g.add(acornNut);
      return g;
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

    // Скульптурный литой картер (объёмный для мотоциклов и компактный/низкий для мопедов!)
    const isHoriz4T = (spec.id === 'alpha' || spec.id === 'farmer');
    const isPilotEng = (spec.id === 'pilot');
    if (isHoriz4T) {
      // Горизонтальный 4Т-двигатель 139FMB / 1P52FMH (фото 1 слева и фото 2 справа — Alpha RX чёрный / Дельта Farmer алюминиевый!)
      const isBlack4T = (spec.id === 'alpha');
      const hCaseMat = isBlack4T ? frameMat : castMat;
      const hTrimMat = isBlack4T ? castMat : alloyMat;

      // 1. Скульптурный многоступенчатый картер с горловиной КПП и приливом стартера сверху
      const fCaseShape = new THREE.Shape();
      fCaseShape.moveTo(-0.115, -0.052);
      fCaseShape.quadraticCurveTo(-0.145, 0.015, -0.095, 0.068);
      fCaseShape.lineTo(0.065, 0.080);
      fCaseShape.quadraticCurveTo(0.145, 0.065, 0.140, -0.015);
      fCaseShape.quadraticCurveTo(0.130, -0.072, 0.055, -0.074);
      fCaseShape.lineTo(-0.075, -0.072);
      fCaseShape.quadraticCurveTo(-0.115, -0.070, -0.115, -0.052);
      const fCaseGeo = new THREE.ExtrudeGeometry(fCaseShape, {
        depth: 0.148,
        bevelEnabled: true,
        bevelThickness: 0.016,
        bevelSize: 0.014,
        bevelSegments: 3,
        curveSegments: 12
      });
      fCaseGeo.translate(0, 0, -0.074);
      fCaseGeo.rotateY(-Math.PI / 2);
      const mCase = new THREE.Mesh(fCaseGeo, hCaseMat);
      mCase.position.set(0, 0.352, 0.02);
      mCase.castShadow = true;
      eng.add(mCase);

      // Верхняя площадка картера + левый цепной прилив редуктора стартера (фото 1) и поперечный стартер вправо (фото 2!)
      const topDeck = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.030, 0.135), hCaseMat);
      topDeck.position.set(0, 0.416, 0.035);
      const gearTowerShape = new THREE.Shape();
      gearTowerShape.moveTo(-0.024, -0.026);
      gearTowerShape.lineTo(0.030, -0.026);
      gearTowerShape.quadraticCurveTo(0.042, 0.008, 0.026, 0.034);
      gearTowerShape.quadraticCurveTo(0.002, 0.048, -0.018, 0.030);
      gearTowerShape.quadraticCurveTo(-0.036, 0.006, -0.024, -0.026);
      const gearTowerGeo = new THREE.ExtrudeGeometry(gearTowerShape, {
        depth: 0.034,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.004,
        bevelSegments: 2,
        curveSegments: 10
      });
      gearTowerGeo.translate(0, 0, -0.017);
      gearTowerGeo.rotateY(-Math.PI / 2);
      const starterGearHousing = new THREE.Mesh(gearTowerGeo, hCaseMat);
      starterGearHousing.position.set(-0.038, 0.442, -0.028);
      starterGearHousing.castShadow = true;
      eng.add(topDeck, starterGearHousing);

      for (const bz of [-0.042, -0.014]) {
        const gBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.008, 6), chromeMat);
        gBolt.rotation.z = Math.PI / 2;
        gBolt.position.set(-0.059, 0.452, bz);
        eng.add(gBolt);
      }

      // Серебристый электростартер сверху картера поперёк — приподнят над картером и смотрит вправо (+X)
      const starterGroup = new THREE.Group();
      starterGroup.position.set(-0.022, 0.456, -0.052);
      starterGroup.rotation.y = 0.10;
      const starterMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.0265, 0.0265, 0.098, 16), alloyMat);
      starterMotor.rotation.z = -Math.PI / 2;
      starterMotor.position.set(0.047, 0, 0);
      starterMotor.castShadow = true;
      const starterFrontRing = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.0265, 0.010, 14), alloyMat);
      starterFrontRing.rotation.z = -Math.PI / 2;
      starterFrontRing.position.set(0.099, 0, 0);
      const starterStud = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.012, 8), chromeMat);
      starterStud.rotation.z = -Math.PI / 2;
      starterStud.position.set(0.106, 0, 0);
      const starterClamp = new THREE.Mesh(new THREE.CylinderGeometry(0.0295, 0.0295, 0.014, 16), hCaseMat);
      starterClamp.rotation.z = -Math.PI / 2;
      starterClamp.position.set(0.014, 0, 0);
      const redBootMat = new THREE.MeshStandardMaterial({ color: 0xb02820, roughness: 0.48 });
      const starterTermBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.008, 0.014, 8), redBootMat);
      starterTermBoot.position.set(0.014, 0.030, -0.008);
      const starterCable = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.014, 0.034, -0.008),
            new THREE.Vector3(0.072, 0.028, -0.020),
            new THREE.Vector3(0.088, -0.008, -0.028),
            new THREE.Vector3(0.042, -0.040, 0.045),
            new THREE.Vector3(-0.005, -0.022, 0.138)
          ]),
          14,
          0.0048,
          6,
          false
        ),
        rubberMat
      );
      starterGroup.add(starterMotor, starterFrontRing, starterStud, starterClamp, starterTermBoot, starterCable);
      eng.add(starterGroup);

      // Задний сапун картера — изогнутая резиновая трубка на обоих фото!
      const breatherHose = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.022, 0.442, 0.085),
            new THREE.Vector3(-0.045, 0.435, 0.145),
            new THREE.Vector3(-0.048, 0.365, 0.168)
          ]),
          10,
          0.006,
          6,
          false
        ),
        rubberMat
      );
      eng.add(breatherHose);

      // 2. Объёмная левая крышка генератора с точеной пробкой-шлицем (фото 1!) и правая крышка сцепления с масляным щупом (фото 2!)
      const domeCoverPts = [
        new THREE.Vector2(0.000, 0.030),
        new THREE.Vector2(0.026, 0.030),
        new THREE.Vector2(0.058, 0.025),
        new THREE.Vector2(0.071, 0.012),
        new THREE.Vector2(0.072, -0.012),
        new THREE.Vector2(0.068, -0.018)
      ];
      const domeCoverGeo = new THREE.LatheGeometry(domeCoverPts, 20);
      domeCoverGeo.rotateZ(-Math.PI / 2);

      // Левая крышка статора (с серебристой круглой пробкой и прорезью по центру + малой верхней меткой ВМТ)
      const leftCov = new THREE.Mesh(domeCoverGeo, hCaseMat);
      leftCov.rotation.y = Math.PI;
      leftCov.position.set(-0.082, 0.352, 0.002);
      leftCov.castShadow = true;
      const inspPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.008, 16), alloyMat);
      inspPlug.rotation.z = Math.PI / 2;
      inspPlug.position.set(-0.112, 0.352, 0.002);
      const inspSlot = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.005, 0.026), rubberMat);
      inspSlot.position.set(-0.115, 0.352, 0.002);
      const timingPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 12), alloyMat);
      timingPlug.rotation.z = Math.PI / 2;
      timingPlug.position.set(-0.104, 0.398, 0.005);
      eng.add(leftCov, inspPlug, inspSlot, timingPlug);

      // Правая крышка сцепления с круглой декоративной шайбой (фото 2) + чёрный масляный щуп!
      const rightCov = new THREE.Mesh(domeCoverGeo, hCaseMat);
      rightCov.position.set(0.082, 0.352, 0.032);
      rightCov.castShadow = true;
      const clutchBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.009, 18), hCaseMat);
      clutchBadge.rotation.z = Math.PI / 2;
      clutchBadge.position.set(0.111, 0.352, 0.032);
      const clutchTrim = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0032, 6, 18), hTrimMat);
      clutchTrim.rotation.y = Math.PI / 2;
      clutchTrim.position.set(0.112, 0.352, 0.032);
      const oilDipstickBase = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.010, 0.030, 10), hCaseMat);
      oilDipstickBase.position.set(0.086, 0.402, 0.078);
      oilDipstickBase.rotation.z = -0.25;
      const oilDipstickCap = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.016, 0.014, 12), rubberMat);
      oilDipstickCap.position.set(0.090, 0.418, 0.078);
      oilDipstickCap.rotation.z = -0.25;
      eng.add(rightCov, clutchBadge, clutchTrim, oilDipstickBase, oilDipstickCap);

      // Болты крепления левой и правой крышек + передний кругляш масляного канала
      const bolt4TGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.012, 6);
      bolt4TGeo.rotateZ(Math.PI / 2);
      for (const sx of [-1, 1]) {
        const frontBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.036, 0.022, 14), hCaseMat);
        frontBoss.rotation.z = Math.PI / 2;
        frontBoss.position.set(sx * 0.086, 0.352, -0.068);
        eng.add(frontBoss);
        const cz0 = sx < 0 ? 0.002 : 0.032;
        for (const [dz, dy] of [[-0.052, 0.028], [0.052, 0.028], [-0.052, -0.028], [0.052, -0.028]]) {
          const b = new THREE.Mesh(bolt4TGeo, chromeMat);
          b.position.set(sx * 0.106, 0.352 + dy, cz0 + dz);
          eng.add(b);
        }
      }

      // 3. Горизонтальный оребрённый цилиндр + ГБЦ с глянцево-чёрным (Alpha) или серебристым (Farmer) оребрением + свечой справа внутри ГБЦ!
      const hCyl = createFinnedCylinder(
        { w: 0.118, d: 0.118, h: 0.125, fins: 7, skipWire: true, sideSparkPlug: true },
        isBlack4T ? frameMat : barrelMat,
        isBlack4T ? frameMat : alloyMat,
        isBlack4T ? frameMat : castMat,
        chromeMat,
        rubberMat
      );
      hCyl.rotation.x = -(Math.PI / 2 - 0.18);
      hCyl.position.set(0, 0.355, -0.175);
      eng.add(hCyl);

      // Крупная выпуклая серебристая круглая крышка распредвала на левом боку ГБЦ (фото 1!)
      const camCapPts = [
        new THREE.Vector2(0.000, 0.016),
        new THREE.Vector2(0.022, 0.014),
        new THREE.Vector2(0.037, 0.006),
        new THREE.Vector2(0.039, 0.000)
      ];
      const camCapGeo = new THREE.LatheGeometry(camCapPts, 18);
      camCapGeo.rotateZ(Math.PI / 2);
      const tappetCapL = new THREE.Mesh(camCapGeo, alloyMat);
      tappetCapL.position.set(-0.061, 0.365, -0.252);
      eng.add(tappetCapL);

      // Высоковольтный провод точно от правого свечного колпачка ГБЦ вверх под бак/раму
      const htWire4T = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.082, 0.356, -0.235),
            new THREE.Vector3(0.078, 0.425, -0.175),
            new THREE.Vector3(0.034, isBlack4T ? 0.675 : 0.565, isBlack4T ? -0.155 : -0.145)
          ]),
          10,
          0.0045,
          5,
          false
        ),
        rubberMat
      );
      eng.add(htWire4T);

      // Изогнутый вверх алюминиевый впускной патрубок + карбюратор PZ19 высоко над стартером
      const carbPos = isBlack4T
        ? new THREE.Vector3(0.0, 0.542, -0.052)
        : new THREE.Vector3(-0.034, 0.478, -0.135);
      const intakePts = isBlack4T
        ? [
            new THREE.Vector3(0, 0.415, -0.228),
            new THREE.Vector3(-0.036, 0.468, -0.176),
            new THREE.Vector3(-0.018, 0.520, -0.122),
            new THREE.Vector3(0.0, 0.540, -0.074)
          ]
        : [
            new THREE.Vector3(0, 0.415, -0.228),
            new THREE.Vector3(-0.024, 0.448, -0.185),
            new THREE.Vector3(-0.034, 0.476, -0.155)
          ];
      const intakeFlange = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.010, 0.028), alloyMat);
      intakeFlange.position.set(0, 0.416, -0.225);
      intakeFlange.rotation.x = 0.25;
      const intakeElbow = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(intakePts), 12, 0.0135, 8, false),
        alloyMat
      );
      intakeElbow.castShadow = true;

      const carbGroup = new THREE.Group();
      carbGroup.position.copy(carbPos);
      const carbBody = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.046, 12), alloyMat);
      carbBody.rotation.x = Math.PI / 2;
      const carbSlide = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.016, 0.050, 12), alloyMat);
      carbSlide.position.set(0, 0.018, 0);
      const carbTopCap = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.016, 0.010, 12), chromeMat);
      carbTopCap.position.set(0, 0.044, 0);
      const carbBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.018, 0.028, 12), alloyMat);
      carbBowl.position.set(0, -0.024, 0);
      const carbChoke = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.014, 0.010), rubberMat);
      carbChoke.position.set(-0.020, 0.008, 0.004);
      carbGroup.add(carbBody, carbSlide, carbTopCap, carbBowl, carbChoke);
      carbGroup.traverse((c) => {
        if (c.isMesh) c.castShadow = true;
      });

      const airBootPts = isBlack4T
        ? [
            new THREE.Vector3(0, 0.542, -0.028),
            new THREE.Vector3(0, 0.548, 0.038),
            new THREE.Vector3(0, 0.556, 0.112)
          ]
        : [
            new THREE.Vector3(-0.034, 0.478, -0.112),
            new THREE.Vector3(-0.048, 0.494, -0.022),
            new THREE.Vector3(-0.012, 0.474, 0.125)
          ];
      const mAirBoot = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(airBootPts), 10, 0.019, 10, false),
        rubberMat
      );
      eng.add(intakeFlange, intakeElbow, carbGroup, mAirBoot);

      if (isBlack4T) {
        const fuelHose = new THREE.Mesh(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              new THREE.Vector3(-0.014, 0.534, -0.052),
              new THREE.Vector3(-0.036, 0.605, -0.078),
              new THREE.Vector3(-0.055, 0.670, -0.108)
            ]),
            8,
            0.0038,
            5,
            false
          ),
          rubberMat
        );
        eng.add(fuelHose);
      }

      // Компактная лапка КПП слева
      const sPiv = new THREE.Group();
      sPiv.position.set(-0.11, 0.32, 0.065);
      sPiv.add(createTubeSegment(new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.045, -0.02, -0.07), 0.007, chromeMat, 6, true));
      eng.add(sPiv);
      eng.userData.shiftLeverPivot = sPiv;

      return eng;
    }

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
    const pilotDz = isPilotEng ? -0.086 : 0;
    const coverScale = isPilotEng ? 0.88 : 1.0;
    const coverY = isPilotEng ? 0.398 : 0.42;
    const coverZ = pilotDz;
    const coverX = isPilotEng ? 0.108 : 0.125;

    const crankcase = new THREE.Mesh(caseGeo, castMat);
    if (isPilotEng) crankcase.scale.set(0.86, 0.86, 0.86);
    crankcase.position.set(0, isPilotEng ? 0.395 : 0.425, -0.01 + pilotDz);
    crankcase.castShadow = true;
    eng.add(crankcase);

    // Оребрение масляного поддона снизу картера
    for (let i = -2; i <= 2; i++) {
      const sumpFin = new THREE.Mesh(
        new THREE.BoxGeometry(0.008, isPilotEng ? 0.012 : 0.014, isPilotEng ? 0.21 : 0.25),
        castMat
      );
      sumpFin.position.set(i * (isPilotEng ? 0.030 : 0.035), isPilotEng ? 0.296 : 0.315, -0.01 + pilotDz);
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
      sideCover.scale.setScalar(coverScale);
      sideCover.position.set(sx * coverX, coverY, coverZ);
      sideCover.castShadow = true;
      eng.add(sideCover);

      // Болты крышки и маслозаливная пробка
      const bossOutX = isPilotEng ? 0.132 : 0.152;
      for (const [bz, by] of [[-0.11, 0.02], [-0.04, 0.075], [0.06, 0.068], [0.13, 0.0], [0.05, -0.068], [-0.06, -0.068]]) {
        const bolt = new THREE.Mesh(boltGeo, chromeMat);
        bolt.position.set(sx * bossOutX, coverY + by * coverScale, coverZ + bz * coverScale);
        eng.add(bolt);
      }

      // Центральный лючок / эмблема на крышке
      const centerBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.048, 0.018, 16), alloyMat);
      centerBoss.scale.setScalar(coverScale);
      centerBoss.rotation.z = Math.PI / 2;
      centerBoss.position.set(sx * bossOutX, coverY + 0.005 * coverScale, coverZ - 0.045 * coverScale);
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
          { w: 0.165, d: 0.165, h: 0.14, fins: 6, skipWire: true, skipPlug: true },
          barrelMat,
          finMat,
          alloyMat,
          chromeMat,
          rubberMat
        );
        cyl.rotation.z = -sx * (Math.PI / 2);
        cyl.position.set(sx * 0.215, 0.455, -0.05);
        eng.add(cyl);

        // Свеча зажигания вверху ГБЦ оппозита Урал + внешний бронепровод к катушке под баком
        eng.add(createSparkPlugMesh(
          new THREE.Vector3(sx * 0.282, 0.492, -0.025),
          new THREE.Vector3(sx * 0.30, 0.94, 0.12),
          alloyMat,
          chromeMat,
          htMatUral,
          1.08
        ));
        const htLead = new THREE.Mesh(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              new THREE.Vector3(sx * 0.298, 0.542, -0.02),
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
        eng.add(htLead);

        // Алюминиевый переходный фланец и юбка цилиндра, плотно входящая в картер
        const cylFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.055, 14), barrelMat);
        cylFlange.rotation.z = Math.PI / 2;
        cylFlange.position.set(sx * 0.132, 0.455, -0.05);
        eng.add(cylFlange);

        // Две хромированные трубки штанг толкателей под цилиндром с уплотнителями на концах!
        for (const pz of [-0.075, -0.025]) {
          const pushRod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), chromeMat);
          pushRod.rotation.z = Math.PI / 2;
          pushRod.position.set(sx * 0.215, 0.375, pz);
          eng.add(pushRod);
          for (const bx of [sx * 0.118, sx * 0.315]) {
            const pSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.018, 6), rubberMat);
            pSeal.rotation.z = Math.PI / 2;
            pSeal.position.set(bx, 0.375, pz);
            eng.add(pSeal);
          }
        }

        // Индивидуальный карбюратор позади каждого цилиндра + плавный впускной патрубок до цилиндра и фильтра!
        const intakeSpigot = createTubeSegment(
          new THREE.Vector3(sx * 0.28, 0.47, -0.01),
          new THREE.Vector3(sx * 0.22, 0.48, 0.07),
          0.020,
          alloyMat,
          8
        );
        const scCarb = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.075, 10), alloyMat);
        scCarb.position.set(sx * 0.22, 0.48, 0.07);
        const scBootCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sx * 0.22, 0.515, 0.07),
          new THREE.Vector3(sx * 0.18, 0.565, 0.095),
          new THREE.Vector3(sx * 0.068, 0.57, 0.11)
        ]);
        const scBoot = new THREE.Mesh(new THREE.TubeGeometry(scBootCurve, 10, 0.020, 8, false), rubberMat);
        eng.add(intakeSpigot, scCarb, scBoot);
      }
    } else if (spec.id === 'jawa') {
      // Двухцилиндровая Ява-350 638 (фото 3): два широких квадратных алюминиевых цилиндра рядом
      for (const sx of [-0.078, 0.078]) {
        const cyl = createFinnedCylinder(
          { w: 0.145, d: 0.17, h: 0.155, fins: 8, skipWire: true },
          barrelMat,
          alloyMat,
          alloyMat,
          chromeMat,
          rubberMat
        );
        cyl.rotation.x = 0.20;
        cyl.position.set(sx, 0.585, -0.07);
        const baseSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.058, 0.075, 12), barrelMat);
        baseSkirt.position.set(sx, 0.495, -0.085);
        baseSkirt.rotation.x = 0.20;
        eng.add(cyl, baseSkirt);
      }
    } else {
      // Иж Планета-5 (фото 1), Восход-3М (фото 4) и компактный ЗиД-50 Пилот 2Т (фото 3)
      const isVoskhod = spec.id === 'voskhod';
      const cyl = createFinnedCylinder(
        {
          w: isPilotEng ? 0.132 : (isVoskhod ? 0.155 : 0.195),
          d: isPilotEng ? 0.132 : (isVoskhod ? 0.155 : 0.185),
          h: isPilotEng ? 0.108 : (isVoskhod ? 0.145 : 0.175),
          fins: isPilotEng ? 7 : (isVoskhod ? 8 : 9),
          skipWire: true
        },
        isPilotEng ? alloyMat : barrelMat,
        (isVoskhod || isPilotEng) ? finMat : barrelMat,
        alloyMat,
        chromeMat,
        rubberMat
      );
      cyl.rotation.x = isPilotEng ? -0.25 : 0.18;
      cyl.position.set(0, isPilotEng ? 0.508 : (isVoskhod ? 0.575 : 0.595), isPilotEng ? -0.180 : -0.07);
      const baseSkirt = new THREE.Mesh(
        new THREE.CylinderGeometry(isPilotEng ? 0.052 : 0.068, isPilotEng ? 0.056 : 0.072, isPilotEng ? 0.064 : 0.085, 12),
        isPilotEng ? alloyMat : barrelMat
      );
      baseSkirt.position.set(0, isPilotEng ? 0.448 : 0.49, isPilotEng ? -0.164 : -0.085);
      baseSkirt.rotation.x = isPilotEng ? -0.25 : 0.18;
      eng.add(cyl, baseSkirt);
    }

    // 4. Детальный карбюратор, катушка зажигания под баком и электропроводка двигателя
    const wireLoomMat = rubberMat;
    if (spec.id !== 'ural') {
      const intakeSpigot = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, isPilotEng ? 0.125 : 0.10, 10), rubberMat);
      intakeSpigot.rotation.x = Math.PI / 2;
      intakeSpigot.position.set(0, isPilotEng ? 0.538 : 0.555, isPilotEng ? -0.069 : 0.02);
      const carbBody = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.078, 10), alloyMat);
      carbBody.position.set(0, 0.555, isPilotEng ? -0.013 : 0.075);
      const floatBowl = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.044, 0.052), alloyMat);
      floatBowl.position.set(0, 0.515, isPilotEng ? -0.010 : 0.078);
      const slideCap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.024, 10), chromeMat);
      slideCap.position.set(0, 0.60, isPilotEng ? -0.013 : 0.075);
      const airBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, isPilotEng ? 0.15 : 0.135, 10), rubberMat);
      airBoot.rotation.x = Math.PI / 2;
      airBoot.position.set(0, 0.555, isPilotEng ? 0.065 : 0.145);

      // Катушка(и) зажигания под хребтом рамы и единый бронепровод точно из колпачка свечи к катушке
      const coilXList = spec.id === 'jawa' ? [-0.055, 0.055] : [0.035];
      const cylPlugX = spec.id === 'jawa' ? [-0.055, 0.055] : (isPilotEng ? [0.026] : [0.008]);
      const htLeadMat2 = new THREE.MeshStandardMaterial({ color: 0xa4281c, roughness: 0.44 });
      for (let i = 0; i < coilXList.length; i++) {
        const cx = coilXList[i];
        const px = cylPlugX[i];
        const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.068, 10), frameMat);
        coil.rotation.x = Math.PI / 2;
        coil.position.set(cx, isPilotEng ? 0.682 : 0.725, isPilotEng ? -0.270 : -0.14);
        eng.add(coil);

        const plugTipY = isPilotEng ? 0.667 : (spec.id === 'voskhod' ? 0.735 : (spec.id === 'jawa' ? 0.748 : 0.768));
        const plugTipZ = isPilotEng ? -0.231 : -0.055;
        const leadCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(px, plugTipY, plugTipZ),
          new THREE.Vector3((px + cx) * 0.55, plugTipY + 0.020, isPilotEng ? -0.252 : -0.085),
          new THREE.Vector3(cx, isPilotEng ? 0.682 : 0.725, isPilotEng ? -0.258 : -0.115)
        ]);
        eng.add(new THREE.Mesh(new THREE.TubeGeometry(leadCurve, 8, 0.005, 5, false), htLeadMat2));
      }

      // Главный жгут проводов от генератора вдоль картера прямо к коробу АКБ и рулевой колонке
      const genLoom = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(isPilotEng ? 0.10 : 0.11, isPilotEng ? 0.43 : 0.45, isPilotEng ? -0.065 : 0.02),
            new THREE.Vector3(isPilotEng ? 0.105 : 0.115, isPilotEng ? 0.50 : 0.52, isPilotEng ? 0.05 : 0.10),
            new THREE.Vector3(0.08, isPilotEng ? 0.58 : 0.59, isPilotEng ? 0.20 : 0.21)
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
            new THREE.Vector3(0.035, isPilotEng ? 0.70 : 0.73, isPilotEng ? -0.27 : -0.16),
            new THREE.Vector3(0.032, isPilotEng ? 0.74 : 0.76, -0.32),
            new THREE.Vector3(0.020, isPilotEng ? 0.76 : 0.78, -0.48)
          ]),
          8,
          0.005,
          5,
          false
        ),
        wireLoomMat
      );
      eng.add(genLoom, frameLoom);

      // Топливный шланг строго от штуцера бензокрана к штуцеру карбюратора
      const hoseCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.055, isPilotEng ? 0.688 : 0.75, isPilotEng ? -0.125 : -0.10),
        new THREE.Vector3(-0.044, isPilotEng ? 0.625 : 0.66, isPilotEng ? -0.065 : -0.02),
        new THREE.Vector3(-0.024, 0.568, isPilotEng ? -0.020 : 0.068)
      ]);
      const fuelHose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 10, 0.0055, 5, false), rubberMat);
      eng.add(intakeSpigot, carbBody, floatBowl, slideCap, airBoot, fuelHose);
    }

    // 5. Ножные органы управления с шлицевыми осями прямо в крышки картера
    const uralFootShiftZ = spec.id === 'ural' ? 0.11 : 0;
    const uralFootShiftX = spec.id === 'ural' ? 0.04 : 0;
    const kickLeverPivot = new THREE.Group();
    kickLeverPivot.position.set((isPilotEng ? 0.125 : 0.14) + uralFootShiftX * 0.5, isPilotEng ? 0.385 : 0.40, (isPilotEng ? 0.024 : 0.11) + uralFootShiftZ * 0.5);
    const kickShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.045, 8), chromeMat);
    kickShaft.rotation.z = Math.PI / 2;
    kickShaft.position.x = -0.018;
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
    kickLeverPivot.add(kickShaft, kickLever, kickRubber);
    eng.add(kickLeverPivot);
    eng.userData.kickLeverPivot = kickLeverPivot;

    // Лапка КПП (слева, изогнута к подножке; у Урала вынесена назад за оппозитные цилиндры)
    const shiftLeverPivot = new THREE.Group();
    const shiftLenScale = isPilotEng ? 0.80 : 1.0;
    shiftLeverPivot.position.set((isPilotEng ? -0.125 : -0.14) - uralFootShiftX * 0.5, isPilotEng ? 0.355 : 0.36, (isPilotEng ? 0.004 : 0.09) + uralFootShiftZ);
    const shiftShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.048, 8), chromeMat);
    shiftShaft.rotation.z = Math.PI / 2;
    shiftShaft.position.x = 0.020;
    const shiftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.035 - uralFootShiftX * 0.4, -0.025, -0.04 * shiftLenScale),
      new THREE.Vector3(-0.04 - uralFootShiftX * 0.6, -0.035, -0.10 * shiftLenScale),
      new THREE.Vector3(-0.085 - uralFootShiftX * 0.7, -0.035, -0.10 * shiftLenScale)
    ]);
    const shiftLever = new THREE.Mesh(new THREE.TubeGeometry(shiftCurve, 10, 0.0075, 6, false), chromeMat);
    const shiftRubber = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.042, 8), rubberMat);
    shiftRubber.rotation.z = Math.PI / 2;
    shiftRubber.position.set(-0.068 - uralFootShiftX * 0.65, -0.035, -0.10 * shiftLenScale);
    shiftLeverPivot.add(shiftShaft, shiftLever, shiftRubber);
    eng.add(shiftLeverPivot);
    eng.userData.shiftLeverPivot = shiftLeverPivot;

    // Педаль заднего тормоза (справа) и тормозная тяга прямо к рычагу заднего барабана!
    const brakePivotX = 0.14 + uralFootShiftX * 0.5;
    const brakePivotZ = 0.12 + uralFootShiftZ;
    const brakeBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, isPilotEng ? 0.065 : 0.045, 8), frameMat);
    brakeBoss.rotation.z = Math.PI / 2;
    brakeBoss.position.set(isPilotEng ? (brakePivotX - 0.030) : (brakePivotX - 0.02), 0.34, brakePivotZ);
    const brakePedalCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(brakePivotX, 0.34, brakePivotZ),
      new THREE.Vector3(0.175 + uralFootShiftX * 0.6, 0.31, 0.04 + uralFootShiftZ),
      new THREE.Vector3(0.18 + uralFootShiftX * 0.7, 0.32, -0.02 + uralFootShiftZ),
      new THREE.Vector3(0.22 + uralFootShiftX * 0.8, 0.32, -0.02 + uralFootShiftZ)
    ]);
    const brakePedal = new THREE.Mesh(new THREE.TubeGeometry(brakePedalCurve, 10, 0.008, 6, false), chromeMat);
    eng.add(brakeBoss, brakePedal);
    if (!isPilotEng) {
      const brakeArmDown = createTubeSegment(
        new THREE.Vector3(brakePivotX, 0.34, brakePivotZ),
        new THREE.Vector3(0.125, 0.295, brakePivotZ + 0.01),
        0.007,
        chromeMat,
        6
      );
      const brakeRod = createTubeSegment(
        new THREE.Vector3(0.125, 0.295, brakePivotZ + 0.01),
        new THREE.Vector3(0.105, 0.285, 0.74),
        0.0045,
        chromeMat,
        5
      );
      eng.add(brakeArmDown, brakeRod);
    }

    return eng;
  }

  function createExhaustAssembly(curvePts, mufflerPos, mufflerPitch, mufflerScale, chromeMat, darkMat, flangeMat, mudMat, mudCollector, opts) {
    const o = opts || {};
    const g = new THREE.Group();
    const sc = mufflerScale || 1.0;
    const hdrR = o.headerR || 0.023;
    const fSc = o.flangeScale || 1.0;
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
    const header = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, hdrR, 12, false), chromeMat);
    header.castShadow = true;
    g.add(header);

    // Ребристая гайка / фланец крепления колена прямо к выпускному окну цилиндра
    const portPos = fullPts[0];
    const portDir = curve.getTangent(0).normalize();
    const nutMat = flangeMat || chromeMat;
    const nutGroup = new THREE.Group();
    nutGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), portDir);
    nutGroup.position.copy(portPos).addScaledVector(portDir, 0.020 * fSc);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.036 * fSc, 0.034 * fSc, 0.042 * fSc, 14), nutMat);
    nutGroup.add(collar);
    for (const fy of [-0.010, 0, 0.010]) {
      const finRing = new THREE.Mesh(new THREE.CylinderGeometry(0.044 * fSc, 0.044 * fSc, 0.004 * fSc, 14), nutMat);
      finRing.position.y = fy * fSc;
      nutGroup.add(finRing);
    }
    g.add(nutGroup);

    // Детализированный глушитель (сток: классика/мопед; тюнинг-прямоток: титаново-карбоновый мегафон)
    const rM = o.mopedSilencer ? 0.78 : 1.0;
    const stockMufGroup = new THREE.Group();
    const lathePts = [
      new THREE.Vector2(hdrR / Math.max(0.4, sc), -0.46),
      new THREE.Vector2(0.036 * rM, -0.37),
      new THREE.Vector2(0.045 * rM, -0.25),
      new THREE.Vector2(0.0475 * rM, -0.10),
      new THREE.Vector2(0.048 * rM, 0.25),
      new THREE.Vector2(0.0495 * rM, 0.265),
      new THREE.Vector2(0.0475 * rM, 0.28),
      new THREE.Vector2(0.036 * rM, 0.42),
      new THREE.Vector2(0.026 * rM, 0.46),
      new THREE.Vector2(0.021 * rM, 0.462)
    ];
    const mufGeo = new THREE.LatheGeometry(lathePts, 24);
    mufGeo.rotateX(Math.PI / 2);
    const muffler = new THREE.Mesh(mufGeo, chromeMat);
    muffler.position.copy(mufflerPos);
    muffler.rotation.x = mufflerPitch;
    muffler.scale.setScalar(sc);
    muffler.castShadow = true;
    stockMufGroup.add(muffler);

    // Хомут обжима в месте стыка патрубка и глушителя + кольцевой хомут с тягой строго к раме
    const clamp = new THREE.Mesh(new THREE.CylinderGeometry((hdrR / sc + 0.006) * sc, (hdrR / sc + 0.006) * sc, 0.034 * sc, 14), nutMat);
    clamp.rotation.x = Math.PI / 2 + mufflerPitch;
    clamp.position.copy(neckPos);
    g.add(clamp);

    const clampCenter = new THREE.Vector3(mufflerPos.x, mufflerPos.y, mufflerPos.z - 0.04);
    const bandClamp = new THREE.Mesh(new THREE.CylinderGeometry(0.050 * rM * sc, 0.050 * rM * sc, 0.024 * sc, 16), o.mopedSilencer ? darkMat : nutMat);
    bandClamp.rotation.x = Math.PI / 2 + mufflerPitch;
    bandClamp.position.copy(clampCenter);
    g.add(bandClamp);

    if (o.mopedSilencer) {
      // Чёрный торцевой срез/наконечник компактного мопедного глушителя (Дельта / Alpha RX)
      const tailCap = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * rM * sc, 0.033 * rM * sc, 0.045 * sc, 16), darkMat);
      tailCap.rotation.x = Math.PI / 2 + mufflerPitch;
      tailCap.position.set(mufflerPos.x, mufflerPos.y + dirY * 0.425 * sc, mufflerPos.z + dirZ * 0.425 * sc);
      stockMufGroup.add(tailCap);
    }
    const bore = new THREE.Mesh(new THREE.CircleGeometry(0.020 * rM * sc, 12), darkMat);
    bore.position.set(
      mufflerPos.x,
      mufflerPos.y + dirY * 0.463 * sc,
      mufflerPos.z + dirZ * 0.463 * sc
    );
    bore.rotation.x = mufflerPitch;
    stockMufGroup.add(bore);

    // Спортивный прямоточный глушитель с титановой проставкой и синим обжжённым срезом
    const sportMufGroup = new THREE.Group();
    const sportCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044 * rM * sc, hdrR * 1.15, 0.14 * sc, 16),
      flangeMat || chromeMat
    );
    sportCone.rotation.x = Math.PI / 2 + mufflerPitch;
    sportCone.position.set(mufflerPos.x, mufflerPos.y - dirY * 0.36 * sc, mufflerPos.z - dirZ * 0.36 * sc);
    const sportCanMat = new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.34, metalness: 0.65 });
    const sportCan = new THREE.Mesh(new THREE.CylinderGeometry(0.048 * rM * sc, 0.045 * rM * sc, 0.48 * sc, 16), sportCanMat);
    sportCan.rotation.x = Math.PI / 2 + mufflerPitch;
    sportCan.position.set(mufflerPos.x, mufflerPos.y - dirY * 0.05 * sc, mufflerPos.z - dirZ * 0.05 * sc);
    sportCan.castShadow = true;
    const sportRing = new THREE.Mesh(new THREE.CylinderGeometry(0.050 * rM * sc, 0.050 * rM * sc, 0.024 * sc, 16), chromeMat);
    sportRing.rotation.x = Math.PI / 2 + mufflerPitch;
    sportRing.position.set(mufflerPos.x, mufflerPos.y + dirY * 0.18 * sc, mufflerPos.z + dirZ * 0.18 * sc);
    const blueTipMat = new THREE.MeshStandardMaterial({ color: 0x4b74d9, roughness: 0.22, metalness: 0.82 });
    const sportTip = new THREE.Mesh(new THREE.CylinderGeometry(0.036 * rM * sc, 0.044 * rM * sc, 0.075 * sc, 16), blueTipMat);
    sportTip.rotation.x = Math.PI / 2 + mufflerPitch;
    sportTip.position.set(mufflerPos.x, mufflerPos.y + dirY * 0.225 * sc, mufflerPos.z + dirZ * 0.225 * sc);
    const sportBore = new THREE.Mesh(new THREE.CircleGeometry(0.032 * rM * sc, 14), darkMat);
    sportBore.position.set(mufflerPos.x, mufflerPos.y + dirY * 0.264 * sc, mufflerPos.z + dirZ * 0.264 * sc);
    sportBore.rotation.x = mufflerPitch;
    sportMufGroup.add(sportCone, sportCan, sportRing, sportTip, sportBore);
    sportMufGroup.visible = false;

    g.add(stockMufGroup, sportMufGroup);
    g.userData.stockMuffler = stockMufGroup;
    g.userData.sportMuffler = sportMufGroup;
    g.userData.sportTipPos = new THREE.Vector3(mufflerPos.x, mufflerPos.y + dirY * 0.27 * sc, mufflerPos.z + dirZ * 0.27 * sc);

    const sxSign = mufflerPos.x >= 0 ? 1 : -1;
    const frameMountPt = o.hangerPt
      ? new THREE.Vector3(o.hangerPt[0], o.hangerPt[1], o.hangerPt[2])
      : new THREE.Vector3(sxSign * 0.095, 0.44, 0.46);
    const mufLugPt = new THREE.Vector3(mufflerPos.x - sxSign * 0.015, mufflerPos.y + 0.032 * rM * sc, mufflerPos.z - 0.04);
    const hanger = createTubeSegment(mufLugPt, frameMountPt, 0.0075, nutMat, 8);
    g.add(hanger);

    // Дополнительный передний кронштейн колена/глушителя к нижней раме
    const braceTarget = o.bracePt
      ? new THREE.Vector3(o.bracePt[0], o.bracePt[1], o.bracePt[2])
      : new THREE.Vector3(sxSign * 0.072, 0.315, neckPos.z + 0.04);
    const frontBrace = createTubeSegment(
      new THREE.Vector3(mufflerPos.x - sxSign * 0.012, mufflerPos.y, neckPos.z + 0.05),
      braceTarget,
      0.0068,
      nutMat,
      6
    );
    g.add(frontBrace);

    // Конформный слой грязи точно по форме колена и глушителя (без обрубленных цилиндров)
    if (mudMat && mudCollector) {
      const mudPts = lathePts.slice(0, 9).map((pt) => new THREE.Vector2(pt.x + 0.0022, pt.y));
      const mufMudGeo = new THREE.LatheGeometry(mudPts, 20);
      mufMudGeo.rotateX(Math.PI / 2);
      const mufMud = new THREE.Mesh(mufMudGeo, mudMat);
      mufMud.position.copy(mufflerPos);
      mufMud.rotation.x = mufflerPitch;
      mufMud.scale.setScalar(sc);
      mufMud.visible = false;
      g.add(mufMud);
      mudCollector.push(mufMud);

      const hdrMud = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, hdrR + 0.0022, 8, false), mudMat);
      hdrMud.visible = false;
      g.add(hdrMud);
      mudCollector.push(hdrMud);
    }

    const tipNode = new THREE.Object3D();
    tipNode.position.copy(bore.position);
    g.add(tipNode);
    g.userData.tipNode = tipNode;

    return g;
  }

  /**
   * Builds a detailed fuel filler neck with painted collar, chrome bezel, rubber gasket,
   * knurled locking cap, and keyhole shutter for any tank or frame-integrated fuel spine.
   */
  function createFuelFillerCapAssembly(opts, paintMat, chromeMat, rubberMat) {
    const {
      scale = 1.0,
      sleeveTopY = 0.007,
      sleeveH = 0.025,
      neckH = 0.011
    } = opts || {};

    const fg = new THREE.Group();
    const sleeveBotR = 0.024 * scale + (sleeveH * 0.087);
    const fillerSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024 * scale, sleeveBotR, sleeveH, 18),
      paintMat
    );
    fillerSleeve.position.y = sleeveTopY - sleeveH * 0.5 + 0.0025;
    fillerSleeve.castShadow = true;

    const neckTopY = sleeveTopY + neckH * scale;
    const fillerNeckRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0255 * scale, 0.0255 * scale, neckH * scale, 18),
      chromeMat
    );
    fillerNeckRing.position.y = sleeveTopY + (neckH * scale) * 0.5;

    const fillerGasket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0275 * scale, 0.0275 * scale, 0.0035 * scale, 18),
      rubberMat
    );
    fillerGasket.position.y = neckTopY + 0.0005 * scale;

    const capBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.031 * scale, 0.030 * scale, 0.011 * scale, 20),
      chromeMat
    );
    capBase.position.y = neckTopY + 0.0065 * scale;
    capBase.castShadow = true;

    const capTopBevel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025 * scale, 0.031 * scale, 0.0055 * scale, 20),
      chromeMat
    );
    capTopBevel.position.y = neckTopY + 0.0145 * scale;

    const capCenterPad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014 * scale, 0.015 * scale, 0.0025 * scale, 16),
      rubberMat
    );
    capCenterPad.position.y = neckTopY + 0.0175 * scale;

    const capKeySlot = new THREE.Mesh(
      new THREE.BoxGeometry(0.0024 * scale, 0.0032 * scale, 0.010 * scale),
      chromeMat
    );
    capKeySlot.position.y = neckTopY + 0.0185 * scale;

    fg.add(fillerSleeve, fillerNeckRing, fillerGasket, capBase, capTopBevel, capCenterPad, capKeySlot);
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      const knurl = new THREE.Mesh(
        new THREE.BoxGeometry(0.0045 * scale, 0.0095 * scale, 0.0045 * scale),
        rubberMat
      );
      knurl.position.set(Math.cos(ang) * 0.0305 * scale, neckTopY + 0.0065 * scale, Math.sin(ang) * 0.0305 * scale);
      knurl.rotation.y = -ang;
      fg.add(knurl);
    }
    return fg;
  }

  // Полигональный параметрический 3D-бак со штампованными гранями, рёбрами жёсткости и выемками под колени
  function createSculptedTank(spec, paintMat, chromeMat, rubberMat, textures) {
    const g = new THREE.Group();

    const decalMat = new THREE.MeshStandardMaterial({
      map: textures.createTankDecalTexture(spec.id, spec.color, spec.stripeColor),
      roughness: 0.28,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });
    g.userData.decalMat = decalMat;

    // У Дельта Farmer (фото 2) вместо верхнего бака — синяя диагональная хребтовая рама с хром-корзиной и серебристым нижним кожухом!
    if (spec.id === 'farmer') {
      const alloyShroudMat = new THREE.MeshStandardMaterial({ color: 0xc8cfd6, roughness: 0.34, metalness: 0.58 });
      const pSpineTop = new THREE.Vector3(0, 0.72, -0.49);
      const pSpineMid = new THREE.Vector3(0, 0.46, -0.08);
      const pSpineRear = new THREE.Vector3(0, 0.48, 0.22);

      const spineBeamShape = new THREE.Shape();
      spineBeamShape.moveTo(-0.006, -0.024);
      spineBeamShape.lineTo(0.055, -0.050);
      spineBeamShape.lineTo(0.49, -0.048);
      spineBeamShape.lineTo(0.49, 0.044);
      spineBeamShape.lineTo(0.062, 0.056);
      spineBeamShape.lineTo(-0.044, 0.098);
      spineBeamShape.closePath();
      const beamGeo = new THREE.ExtrudeGeometry(spineBeamShape, {
        depth: 0.082,
        bevelEnabled: true,
        bevelThickness: 0.010,
        bevelSize: 0.008,
        bevelSegments: 2
      });
      beamGeo.translate(0, 0, -0.041);
      beamGeo.rotateY(-Math.PI / 2);
      const diagBeam = new THREE.Mesh(beamGeo, paintMat);
      diagBeam.position.set(0, 0.70, -0.47);
      diagBeam.rotation.x = 0.58;
      diagBeam.castShadow = true;
      g.add(diagBeam);

      for (const sx of [-1, 1]) {
        const badgePlate = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.056), decalMat);
        badgePlate.position.set(sx * 0.0525, 0.006, 0.16);
        badgePlate.rotation.y = sx * (Math.PI / 2);
        diagBeam.add(badgePlate);
      }

      // Горловина и крышка встроенного в раму топливного бака Дельта Farmer (сверху передней балки между колонкой и корзинкой, фото 2)
      const fillerGroup = createFuelFillerCapAssembly(
        { scale: 1.0, sleeveTopY: 0.0215, sleeveH: 0.046 },
        paintMat,
        chromeMat,
        rubberMat
      );
      fillerGroup.position.set(0, 0.050, 0.095);
      fillerGroup.rotation.x = -0.46;
      diagBeam.add(fillerGroup);

      // Обтекаемый скошенный серебристый центральный кожух под хром-корзиной (плавный силуэт без острого кирпича!)
      const podShape = new THREE.Shape();
      podShape.moveTo(-0.20, -0.022);
      podShape.quadraticCurveTo(-0.08, -0.044, 0.10, -0.036);
      podShape.lineTo(0.14, 0.024);
      podShape.lineTo(-0.02, 0.032);
      podShape.quadraticCurveTo(-0.14, 0.028, -0.20, -0.022);
      const podGeo = new THREE.ExtrudeGeometry(podShape, {
        depth: 0.088,
        bevelEnabled: true,
        bevelThickness: 0.011,
        bevelSize: 0.009,
        bevelSegments: 2
      });
      podGeo.translate(0, 0, -0.044);
      podGeo.rotateY(-Math.PI / 2);
      const lowerCenterPod = new THREE.Mesh(podGeo, alloyShroudMat);
      lowerCenterPod.position.set(0, 0.482, -0.02);
      lowerCenterPod.castShadow = true;
      g.add(lowerCenterPod);

      // Объёмная сетчатая корзинка посередине проёма рамы (без лишних боковых хром-дуг!)
      const basketWireMat = new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: 0.36, metalness: 0.62 });

      const bZ0 = -0.272;
      const bZ1 = 0.098;
      const bTopY = 0.650;
      const bTopW = 0.078;
      const bBotW = 0.065;
      const basketFloorY = (z) => {
        if (z < -0.17) {
          const t = (z - bZ0) / (-0.17 - bZ0);
          return 0.644 - Math.sin(t * Math.PI * 0.5) * 0.100;
        }
        if (z <= 0.03) return 0.544 - Math.sin(((z + 0.17) / 0.20) * Math.PI) * 0.008;
        const t = (z - 0.03) / (bZ1 - 0.03);
        return 0.544 + t * t * 0.032;
      };
      const addBasketWire = (p0, p1, r, mat = basketWireMat) => {
        const seg = createTubeSegment(p0, p1, r, mat, 5);
        seg.castShadow = true;
        g.add(seg);
      };

      // Верхний прямоугольный обод корзины и замкнутый нижний U-контур
      addBasketWire(new THREE.Vector3(-bTopW, bTopY, bZ0), new THREE.Vector3(bTopW, bTopY, bZ0), 0.0048);
      addBasketWire(new THREE.Vector3(-bTopW, bTopY, bZ1), new THREE.Vector3(bTopW, bTopY, bZ1), 0.0048);
      addBasketWire(new THREE.Vector3(-bBotW, basketFloorY(bZ1), bZ1), new THREE.Vector3(bBotW, basketFloorY(bZ1), bZ1), 0.0040);

      for (const sx of [-1, 1]) {
        // Верхняя продольная кромка
        addBasketWire(new THREE.Vector3(sx * bTopW, bTopY, bZ0), new THREE.Vector3(sx * bTopW, bTopY, bZ1), 0.0048);

        // Изогнутая нижняя бортовая проволока вдоль U-лотка
        const botCurvePts = [];
        for (let i = 0; i <= 10; i++) {
          const z = bZ0 + (i / 10) * (bZ1 - bZ0);
          botCurvePts.push(new THREE.Vector3(sx * bBotW, basketFloorY(z), z));
        }
        const botRim = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(botCurvePts), 16, 0.0042, 6, false),
          basketWireMat
        );
        botRim.castShadow = true;
        g.add(botRim);

        // Горизонтальные прутья боковых стенок (переходят в заднюю стенку)
        for (const [ry, zStart] of [[0.614, -0.252], [0.580, -0.218]]) {
          const fRatio = Math.max(0, Math.min(1, (ry - 0.544) / (bTopY - 0.544)));
          const rx = bBotW + (bTopW - bBotW) * fRatio;
          addBasketWire(new THREE.Vector3(sx * rx, ry, zStart), new THREE.Vector3(sx * rx, ry, bZ1), 0.0028);
        }

        // Вертикальные прутья-стойки боковой сетки от изогнутого дна до верхнего обода
        for (let i = 0; i <= 8; i++) {
          const z = -0.248 + (i / 8) * (bZ1 + 0.248);
          const yBot = basketFloorY(z);
          if (bTopY - yBot < 0.015) continue;
          addBasketWire(new THREE.Vector3(sx * bBotW, yBot, z), new THREE.Vector3(sx * bTopW, bTopY, z), 0.0028);
        }
      }

      // Перекладины задней и изогнутой передней/нижней сетки
      for (const ry of [0.614, 0.580]) {
        const fRatio = Math.max(0, Math.min(1, (ry - 0.544) / (bTopY - 0.544)));
        const rx = bBotW + (bTopW - bBotW) * fRatio;
        addBasketWire(new THREE.Vector3(-rx, ry, bZ1), new THREE.Vector3(rx, ry, bZ1), 0.0028);
      }
      for (const bx of [-0.042, -0.014, 0.014, 0.042]) {
        addBasketWire(new THREE.Vector3(bx, basketFloorY(bZ1), bZ1), new THREE.Vector3(bx, bTopY, bZ1), 0.0028);
        const fPts = [];
        for (let i = 0; i <= 6; i++) {
          const z = -0.170 + (i / 6) * (bZ1 + 0.170);
          fPts.push(new THREE.Vector3(bx, basketFloorY(z), z));
        }
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fPts), 10, 0.0028, 5, false), basketWireMat));
      }
      for (const bz of [-0.165, -0.118, -0.070, -0.022, 0.024, 0.068]) {
        const yb = basketFloorY(bz);
        addBasketWire(new THREE.Vector3(-bBotW, yb, bz), new THREE.Vector3(bBotW, yb, bz), 0.0028);
      }
      // Боковые проушины-насечки вдоль передней изогнутой дуги вокруг центральной трубы рамы
      for (const bz of [-0.250, -0.222, -0.195]) {
        const yb = basketFloorY(bz);
        for (const sx of [-1, 1]) {
          addBasketWire(new THREE.Vector3(sx * 0.048, yb + 0.002, bz), new THREE.Vector3(sx * bBotW, yb, bz), 0.0028);
        }
      }

      // Плавный изогнутый подрамник от хребта вверх под сиденье
      const spineRearCurve = new THREE.CatmullRomCurve3([
        pSpineMid,
        new THREE.Vector3(0, 0.47, 0.14),
        new THREE.Vector3(0, 0.57, 0.155),
        new THREE.Vector3(0, 0.676, 0.162)
      ]);
      const spineRearTube = new THREE.Mesh(new THREE.TubeGeometry(spineRearCurve, 18, 0.023, 14, false), paintMat);
      spineRearTube.castShadow = true;
      const spineBlend = new THREE.Mesh(new THREE.SphereGeometry(0.023, 12, 10), paintMat);
      spineBlend.position.set(0, 0.676, 0.162);
      g.add(
        createTubeSegment(pSpineMid, pSpineRear, 0.024, paintMat, 14),
        spineRearTube,
        spineBlend
      );
      return g;
    }

    const len = spec.id === 'ural' ? 0.50 : (spec.id === 'jawa' ? 0.56 : (spec.id === 'alpha' ? 0.48 : (spec.id === 'pilot' ? 0.51 : 0.54)));
    const halfLen = len * 0.5;

    function tankProfile(u) {
      let endTaper = 1.0;
      if (u < 0.07) {
        const s = u / 0.07;
        endTaper = 0.22 + 0.78 * Math.sqrt(Math.max(0, 1 - (1 - s) * (1 - s)));
      } else if (u > 0.93) {
        const s = (1 - u) / 0.07;
        endTaper = 0.22 + 0.78 * Math.sqrt(Math.max(0, 1 - (1 - s) * (1 - s)));
      }

      if (spec.id === 'alpha') {
        // Каплевидный глянцевый бак Alpha RX 110 (фото 1): глубокая посадка поверх хребта рамы
        const yTop = u < 0.28
          ? 0.036 + Math.sin((u / 0.28) * Math.PI * 0.5) * 0.142
          : 0.178 - Math.pow((u - 0.28) / 0.72, 1.15) * 0.132;
        const yBot = -0.062 + u * 0.034;
        const baseW = 0.075 + Math.sin(Math.pow(u, 0.58) * Math.PI) * 0.088 - u * 0.028;
        return { yTop, yBot, halfW: Math.max(0.044, baseW) * endTaper, sharpness: 0.28, flatTop: 0.20 };
      }

      if (spec.id === 'pilot') {
        // Объёмный классический каплевидный красный бак Минск, плотно сидящий на хребте рамы (фото 3)
        const yTop = u < 0.28
          ? 0.038 + Math.sin((u / 0.28) * Math.PI * 0.5) * 0.168
          : 0.206 - Math.pow((u - 0.28) / 0.72, 1.15) * 0.156;
        const yBot = -0.020 - u * 0.022;
        const baseW = 0.086 + Math.sin(Math.pow(u, 0.58) * Math.PI) * 0.082 - u * 0.024;
        return { yTop, yBot, halfW: Math.max(0.052, baseW) * endTaper, sharpness: 0.28, flatTop: 0.22 };
      }

      if (spec.id === 'ural') {
        // Округлая капля Урала: широкий пузатый перед/середина, узкий хвост к седлу
        const yTop = 0.015 + Math.sin(Math.pow(u, 0.72) * Math.PI) * 0.185;
        const yBot = -0.025 + u * 0.025;
        const baseW = 0.065 + Math.sin(Math.pow(u, 0.58) * Math.PI) * 0.122;
        return { yTop, yBot, halfW: baseW * endTaper, sharpness: 0.26, flatTop: 0.18 };
      }

      if (spec.id === 'jawa') {
        // Гранёный клиновидный бак Явы-638: высокая передняя грань, чёткая верхняя полка, сужение к седлу
        const yTop = u < 0.18
          ? 0.06 + (u / 0.18) * 0.138
          : 0.198 - Math.pow((u - 0.18) / 0.82, 1.08) * 0.148;
        const yBot = -0.038 + Math.pow(u, 1.4) * 0.055;
        const baseW = 0.118 + Math.sin(Math.pow(u, 0.52) * Math.PI) * 0.062 - u * 0.048;
        return { yTop, yBot, halfW: Math.max(0.048, baseW) * endTaper, sharpness: 0.90, flatTop: 0.34 };
      }

      if (spec.id === 'voskhod') {
        // Полигональный каплевидный бак Восхода-3М
        const yTop = u < 0.22
          ? 0.03 + Math.sin((u / 0.22) * Math.PI * 0.5) * 0.155
          : 0.185 - Math.pow((u - 0.22) / 0.78, 1.2) * 0.145;
        const yBot = -0.032 + u * 0.035;
        const baseW = 0.088 + Math.sin(Math.pow(u, 0.6) * Math.PI) * 0.080 - u * 0.036;
        return { yTop, yBot, halfW: Math.max(0.046, baseW) * endTaper, sharpness: 0.52, flatTop: 0.24 };
      }

      // Иж Планета-5 (точно по фото!): высокий широкий лоб спереди, ровный штампованный скат к седлу и острые боковые скулы
      const yTop = u < 0.24
        ? 0.045 + Math.sin((u / 0.24) * Math.PI * 0.5) * 0.158
        : 0.203 - Math.pow((u - 0.24) / 0.76, 1.02) * 0.152;
      const yBot = -0.042 + Math.pow(u, 1.3) * 0.050;
      const baseW = u < 0.32
        ? 0.098 + Math.sin((u / 0.32) * Math.PI * 0.5) * 0.072
        : 0.170 - ((u - 0.32) / 0.68) * 0.088;
      return { yTop, yBot, halfW: Math.max(0.056, baseW) * endTaper, sharpness: 0.92, flatTop: 0.26 };
    }

    function kneeIndent(u, absV) {
      if (spec.id === 'ural' || spec.id === 'alpha' || spec.id === 'pilot') return 0;
      if (spec.id === 'izh') {
        // Глубокая D-образная выштамповка-карман под большой резиновый нигрипс Иж Планета-5!
        if (u < 0.44 || u > 0.92) return 0;
        const tu = (u - 0.44) / 0.48;
        const vMin = 0.46 + (1 - Math.sin(tu * Math.PI * 0.85)) * 0.14;
        const vMax = 0.95;
        if (absV < vMin || absV > vMax) return 0;
        const ku = Math.sin(Math.min(1, tu) * Math.PI);
        const kv = Math.sin(((absV - vMin) / (vMax - vMin)) * Math.PI);
        return 0.022 * Math.pow(ku, 0.65) * Math.pow(kv, 0.55);
      }
      const uStart = spec.id === 'jawa' ? 0.45 : 0.50;
      const uEnd = spec.id === 'jawa' ? 0.94 : 0.88;
      if (u < uStart || u > uEnd || absV < 0.36 || absV > 0.95) return 0;
      const ku = Math.sin(((u - uStart) / (uEnd - uStart)) * Math.PI);
      const kv = Math.sin(((absV - 0.36) / 0.59) * Math.PI);
      const depth = spec.id === 'jawa' ? 0.024 : 0.018;
      return depth * ku * kv;
    }

    function sampleTankPoint(u, v) {
      const p = tankProfile(u);
      const absV = Math.abs(v);
      const signV = v < 0 ? -1 : (v > 0 ? 1 : 0);

      const roundX = Math.sin(absV * Math.PI * 0.5);
      const roundY = Math.cos(absV * Math.PI * 0.5);

      // Многогранный штампованный профиль (верхняя площадка + чёткая скула-фаска + боковая грань + подгиб дна)
      const ft = p.flatTop;
      let boxyX, boxyY;
      if (absV <= ft) {
        const s = absV / ft;
        boxyX = s * 0.52;
        boxyY = 1.0 - s * s * 0.05;
      } else if (absV <= ft + 0.16) {
        const t = (absV - ft) / 0.16;
        boxyX = 0.52 + t * 0.34;
        boxyY = 0.95 - t * 0.16;
      } else if (absV <= 0.84) {
        const t = (absV - ft - 0.16) / Math.max(0.01, 0.84 - ft - 0.16);
        boxyX = 0.86 + t * 0.14;
        boxyY = 0.79 - t * 0.56;
      } else {
        const t = (absV - 0.84) / 0.16;
        boxyX = 1.0 - t * 0.12;
        boxyY = 0.23 * (1.0 - t);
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
      const eps = 0.012;
      const u0 = Math.max(0, u - eps);
      const u1 = Math.min(1, u + eps);
      const v0 = Math.max(-1, v - eps);
      const v1 = Math.min(1, v + eps);
      const pu = sampleTankPoint(u1, v).sub(sampleTankPoint(u0, v));
      const pv = sampleTankPoint(u, v1).sub(sampleTankPoint(u, v0));
      const n = new THREE.Vector3().crossVectors(pv, pu).normalize();
      if (v < 0 && n.x > 0) n.negate();
      if (v > 0 && n.x < 0) n.negate();
      return n;
    }

    // 1. Высокополигональная замкнутая штампованная геометрия бака (40 x 32 сечений!)
    const nu = 40;
    const nvTop = 32; // чётное: -1..+1
    const nvBot = 4;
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
        indices.push(a, b, c, b, d, c);
      }
    }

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

    // Хелпер для конформной накладки (с поддержкой фигурного сужения vSpanFn для D-образного нигрипса!)
    function createConformalPatch(uMin, uMax, absVTopFn, absVBotFn, sideSign, offset, thickness, mat, flipUForRight) {
      const su = 14;
      const sv = 8;
      const pPos = [];
      const pUv = [];
      const pIdx = [];
      const getTop = typeof absVTopFn === 'function' ? absVTopFn : () => absVTopFn;
      const getBot = typeof absVBotFn === 'function' ? absVBotFn : () => absVBotFn;

      const layers = thickness > 0 ? 2 : 1;
      for (let layer = 0; layer < layers; layer++) {
        const off = layer === 0 ? offset : -0.002;
        for (let iu = 0; iu <= su; iu++) {
          const tu = iu / su;
          const u = uMin + tu * (uMax - uMin);
          const vt = getTop(tu);
          const vb = getBot(tu);
          for (let iv = 0; iv <= sv; iv++) {
            const tv = iv / sv;
            const absV = vt + tv * (vb - vt);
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
          if (sideSign > 0) pIdx.push(a, b, c, b, d, c);
          else pIdx.push(a, c, b, b, c, d);
        }
      }

      if (layers === 2) {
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
          else pIdx.push(r0, r1, br0, r1, br1, br0);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pPos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(pUv, 2));
      geo.setIndex(pIdx);
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, mat);
    }

    // 2. Конформные шильдики, рельефные нигрипсы и цировки по каждой модели
    if (spec.id === 'ural') {
      const creamMat = new THREE.MeshStandardMaterial({ color: 0xece4c8, roughness: 0.42 });
      for (const sx of [-1, 1]) {
        const seamPts = [];
        for (let i = 0; i <= 18; i++) {
          const u = 0.02 + (i / 18) * 0.94;
          const pt = sampleTankPoint(u, sx * 0.92);
          seamPts.push(pt);
        }
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPts), 20, 0.0085, 6, false), creamMat));

        const topStripePts = [];
        for (let i = 0; i <= 14; i++) {
          const u = 0.08 + (i / 14) * 0.80;
          const pt = sampleTankPoint(u, sx * 0.48);
          const n = computeSurfaceNormal(u, sx * 0.48);
          topStripePts.push(pt.addScaledVector(n, 0.002));
        }
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(topStripePts), 16, 0.003, 5, false), creamMat));
      }
    } else if (spec.id === 'alpha') {
      // Широкая бело-серебристая графика MotoLand на боках чёрного бака (фото 1)
      for (const sx of [-1, 1]) {
        g.add(createConformalPatch(0.10, 0.88, 0.36, 0.95, sx, 0.003, 0, decalMat, sx > 0));
      }
    } else if (spec.id === 'pilot') {
      // ЗиД-50 Пилот — гладкий красный бак без накладок (фото 3)
    } else if (spec.id === 'jawa') {
      for (const sx of [-1, 1]) {
        g.add(createConformalPatch(0.16, 0.44, 0.40, 0.72, sx, 0.003, 0, decalMat, sx > 0));
        g.add(createConformalPatch(0.47, 0.92, 0.36, 0.94, sx, 0.007, 0.009, rubberMat, sx > 0));
      }
    } else if (spec.id === 'voskhod') {
      for (const sx of [-1, 1]) {
        g.add(createConformalPatch(0.16, 0.38, 0.44, 0.74, sx, 0.003, 0, decalMat, sx > 0));
        g.add(createConformalPatch(0.50, 0.84, 0.44, 0.84, sx, 0.008, 0.010, rubberMat, sx > 0));
      }
    } else {
      // Иж Планета-5 (точно по фото): передний косой шильдик ИЖ + крупный ребристый D-нигрипс сзади!
      const kneepadMat = textures.createKneepadTexture
        ? new THREE.MeshStandardMaterial({ map: textures.createKneepadTexture(), roughness: 0.88 })
        : rubberMat;
      for (const sx of [-1, 1]) {
        g.add(createConformalPatch(0.14, 0.43, 0.44, 0.68, sx, 0.0035, 0.004, decalMat, sx > 0));
        g.add(createConformalPatch(
          0.46,
          0.90,
          (tu) => 0.47 + tu * 0.14,
          (tu) => 0.92 - (1 - Math.sin(Math.min(1, tu) * Math.PI * 0.72)) * 0.10,
          sx,
          0.009,
          0.011,
          kneepadMat,
          sx > 0
        ));
      }
    }

    // 3. Горловина и крышка бензобака + бензокран снизу слева (стыкуется точно с топливным шлангом!)
    const capU = spec.id === 'ural' ? 0.36 : 0.25;
    const capBase = sampleTankPoint(capU, 0);
    const pAhead = sampleTankPoint(Math.max(0.02, capU - 0.04), 0);
    const pBehind = sampleTankPoint(Math.min(0.98, capU + 0.04), 0);
    const tankSlopePitch = Math.atan2(pAhead.y - pBehind.y, pBehind.z - pAhead.z);
    const fillerGroup = createFuelFillerCapAssembly(
      { scale: spec.isMoped ? 1.12 : 1.22, sleeveTopY: -0.003, sleeveH: 0.024, neckH: 0.005 },
      paintMat,
      chromeMat,
      rubberMat
    );
    fillerGroup.position.set(0, capBase.y - 0.001, capBase.z);
    fillerGroup.rotation.x = tankSlopePitch * 0.7;
    g.add(fillerGroup);

    // Бензокран под левым краем бака (локально (-0.055, -0.04, 0.06) == мир (-0.055, 0.75, -0.10))
    const petcockY = spec.id === 'alpha' ? -0.050 : -0.032;
    const petcock = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.010, 0.036, 8), chromeMat);
    petcock.position.set(-0.055, petcockY, 0.06);
    const petcockLever = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.006, 0.006), chromeMat);
    petcockLever.position.set(-0.064, petcockY - 0.004, 0.06);
    g.add(petcock, petcockLever);

    return g;
  }

  // Скульптурное двухместное седло (у Иж Планета-5 с выраженной ступенькой для пассажира!)
  function createSculptedSeat(spec, seatMat, frameMat, chromeMat, rubberMat) {
    const g = new THREE.Group();
    const isIzh = spec.id === 'izh';
    const isMoped = !!spec.isMoped;
    const len = isIzh ? 0.67 : (isMoped ? 0.59 : 0.65);
    const zStart = isIzh ? 0.05 : (spec.id === 'alpha' ? 0.05 : (spec.id === 'farmer' ? 0.08 : (spec.id === 'pilot' ? 0.04 : 0.06)));
    const nu = 28;
    const nv = 18;
    const positions = [];
    const uvs = [];
    const indices = [];

    function seatSection(u) {
      let halfW;
      if (u < 0.22) {
        halfW = (isMoped ? 0.062 : 0.072) + Math.sin((u / 0.22) * Math.PI * 0.5) * (isMoped ? 0.052 : 0.062);
      } else if (u > 0.78) {
        const t = (u - 0.78) / 0.22;
        halfW = (isMoped ? 0.112 : 0.130) * (1 - t * t * (isIzh ? 0.28 : 0.48));
      } else {
        halfW = (isMoped ? 0.116 : 0.134) - Math.max(0, (u - 0.35)) * 0.008;
      }

      if (spec.id === 'pilot') {
        // Прямое плоское эндуро-седло ЗиД-50 Пилот (фото 3) с ровной юбкой для заклёпок!
        const endFade = u < 0.05 ? (0.55 + 0.45 * (u / 0.05)) : (u > 0.93 ? (0.55 + 0.45 * ((1 - u) / 0.07)) : 1.0);
        const topY = 0.796 - Math.sin(u * Math.PI * 0.85) * 0.006;
        const skirtY = 0.692;
        return { halfW, topY: skirtY + (topY - skirtY) * endFade, skirtY };
      }

      if (spec.id === 'farmer') {
        // Плотное седло Дельта Farmer с нижней юбкой прямо до верхней трубы рамы (без зазора!)
        const endFade = u < 0.06 ? (0.52 + 0.48 * (u / 0.06)) : (u > 0.93 ? (0.55 + 0.45 * ((1 - u) / 0.07)) : 1.0);
        const step = u > 0.46 ? 0.016 : 0;
        const topY = 0.790 + step;
        const skirtY = 0.680 - u * 0.018;
        return { halfW, topY: skirtY + (topY - skirtY) * endFade, skirtY };
      }

      if (spec.id === 'alpha') {
        // Ступенчатое мягкое сиденье мопеда Alpha RX (фото 1)
        const st = u < 0.48 ? 0 : (u > 0.64 ? 1 : (u - 0.48) / 0.16);
        const sm = st * st * (3 - 2 * st);
        const topY = 0.788 - Math.sin(Math.min(1, u / 0.48) * Math.PI) * 0.010 + sm * 0.036;
        const skirtY = 0.708 + Math.max(0, u - 0.78) * 0.06;
        const endFade = u < 0.06 ? (0.48 + 0.52 * (u / 0.06)) : (u > 0.92 ? (0.50 + 0.50 * ((1 - u) / 0.08)) : 1.0);
        return { halfW, topY: skirtY + (topY - skirtY) * endFade, skirtY };
      }

      if (isIzh) {
        // Настоящий ступенчатый профиль Иж Планета-5 как на фото
        let topY;
        if (u < 0.42) {
          topY = 0.818 - Math.sin((u / 0.42) * Math.PI) * 0.012;
        } else if (u < 0.58) {
          const st = (u - 0.42) / 0.16;
          const sm = st * st * (3 - 2 * st);
          topY = 0.815 + sm * 0.056;
        } else if (u < 0.86) {
          topY = 0.871 + Math.sin(((u - 0.58) / 0.28) * Math.PI) * 0.008;
        } else {
          const dt = (u - 0.86) / 0.14;
          topY = 0.871 - dt * dt * 0.078;
        }
        const skirtY = u > 0.78 ? (0.728 + ((u - 0.78) / 0.22) * 0.042) : 0.728;
        const endFade = u < 0.06 ? (0.45 + 0.55 * (u / 0.06)) : 1.0;
        return { halfW, topY: skirtY + (topY - skirtY) * endFade, skirtY };
      }

      const dip = -Math.sin(Math.min(1, u / 0.56) * Math.PI) * 0.018;
      const pillion = u > 0.42 ? Math.sin(((u - 0.42) / 0.58) * Math.PI * 0.72) * 0.026 : 0;
      const rearDrop = u > 0.88 ? ((u - 0.88) / 0.12) * 0.018 : 0;
      const topY = 0.848 + dip + pillion - rearDrop;
      const skirtY = 0.732 + Math.max(0, u - 0.82) * 0.08;
      const endFade = u < 0.06 ? (0.45 + 0.55 * (u / 0.06)) : (u > 0.92 ? (0.45 + 0.55 * ((1 - u) / 0.08)) : 1.0);
      return {
        halfW,
        topY: skirtY + (topY - skirtY) * endFade,
        skirtY
      };
    }

    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      const s = seatSection(u);
      const z = zStart + u * len;
      for (let iv = 0; iv <= nv; iv++) {
        const v = (iv / nv) * 2 - 1;
        const av = Math.abs(v);
        const sgn = v < 0 ? -1 : (v > 0 ? 1 : 0);
        const xFrac = Math.sin(av * Math.PI * 0.5);
        const yFrac = av < 0.62
          ? 1.0 - Math.pow(av / 0.62, 2) * 0.16
          : 0.84 * Math.cos(((av - 0.62) / 0.38) * Math.PI * 0.5);
        const x = sgn * s.halfW * xFrac;
        const y = s.skirtY + (s.topY - s.skirtY) * yFrac;
        positions.push(x, y, z);
        uvs.push(iv / nv, u * (isIzh ? 2.8 : 2.2));
      }
    }

    const row = nv + 1;
    for (let iu = 0; iu < nu; iu++) {
      for (let iv = 0; iv < nv; iv++) {
        const a = iu * row + iv;
        const b = (iu + 1) * row + iv;
        const c = iu * row + (iv + 1);
        const d = (iu + 1) * row + (iv + 1);
        indices.push(a, b, c, b, d, c);
      }
    }

    const cFront = positions.length / 3;
    positions.push(0, seatSection(0).skirtY, zStart);
    uvs.push(0.5, 0);
    for (let iv = 0; iv < nv; iv++) {
      indices.push(cFront, iv, iv + 1);
    }
    const cBack = positions.length / 3;
    positions.push(0, seatSection(1).skirtY, zStart + len);
    uvs.push(0.5, 1);
    for (let iv = 0; iv < nv; iv++) {
      indices.push(cBack, nu * row + iv + 1, nu * row + iv);
    }

    const seatGeo = new THREE.BufferGeometry();
    seatGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    seatGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    seatGeo.setIndex(indices);
    seatGeo.computeVertexNormals();

    const seatMesh = new THREE.Mesh(seatGeo, seatMat);
    seatMesh.castShadow = true;
    seatMesh.receiveShadow = true;
    g.add(seatMesh);

    const panPtsLeft = [];
    const panPtsRight = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const s = seatSection(u);
      const z = zStart + u * len;
      panPtsLeft.push(new THREE.Vector3(-s.halfW * 0.92, s.skirtY - 0.002, z));
      panPtsRight.push(new THREE.Vector3(s.halfW * 0.92, s.skirtY - 0.002, z));
    }
    const panCurve = new THREE.CatmullRomCurve3(panPtsLeft.concat(panPtsRight.reverse()), true);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(panCurve, 36, 0.0065, 12, true), rubberMat));

    if (spec.hasSeatStrap) {
      const uStrap = isIzh ? 0.45 : 0.52;
      const s = seatSection(uStrap);
      const strapPts = [];
      for (let i = 0; i <= 8; i++) {
        const v = (i / 8) * 2 - 1;
        const av = Math.abs(v);
        const xf = Math.sin(av * Math.PI * 0.5);
        const yf = av < 0.62 ? 1 - Math.pow(av / 0.62, 2) * 0.16 : 0.84 * Math.cos(((av - 0.62) / 0.38) * Math.PI * 0.5);
        strapPts.push(new THREE.Vector3((v < 0 ? -1 : 1) * (s.halfW + 0.004) * xf, s.skirtY + (s.topY - s.skirtY) * yf + 0.004, zStart + uStrap * len));
      }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strapPts), 12, 0.0085, 6, false), rubberMat));
    }

    // Фирменный ряд блестящих заклёпок вдоль нижней юбки седла ЗиД-50 Пилот (фото 3!)
    if (spec.id === 'pilot') {
      const studGeo = new THREE.SphereGeometry(0.0085, 8, 6);
      for (const sx of [-1, 1]) {
        for (let r = 0; r < 6; r++) {
          const u = 0.10 + (r / 5) * 0.80;
          const s = seatSection(u);
          const stud = new THREE.Mesh(studGeo, chromeMat);
          stud.position.set(sx * (s.halfW * 0.99), s.skirtY + 0.016, zStart + u * len);
          g.add(stud);
        }
      }
    }

    return g;
  }

  /**
   * Builds the classic Alpha / Delta oval ruby-red taillight with bottom clear plate window,
   * side mounting screws, back housing cup with rear Phillips bolts, wiring lead, and an
   * L-bent lower plate & side-turn-signal bracket (black housing on Alpha, grey on Delta).
   */
  function createOvalMopedTailLight(housingColorHex, chromeMat, tailLightMat) {
    const g = new THREE.Group();
    const isBlackHousing = housingColorHex === 0x121417;
    const housingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(housingColorHex).convertSRGBToLinear(),
      roughness: isBlackHousing ? 0.34 : 0.40,
      metalness: isBlackHousing ? 0.20 : 0.24
    });
    const bracketMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x121417).convertSRGBToLinear(),
      roughness: 0.36,
      metalness: 0.24
    });
    const clearWinMat = new THREE.MeshStandardMaterial({
      color: 0xeaf0f6,
      emissive: 0xffe4be,
      emissiveIntensity: 0.28,
      roughness: 0.14,
      metalness: 0.08
    });

    // 1. Корпус фонаря (чёрный на Alpha, серый на Delta) с задним трапециевидным приливом и 2 винтами сзади
    const lampGroup = new THREE.Group();
    lampGroup.position.set(0, 0, 0.008);

    const ovalOuter = new THREE.Shape();
    ovalOuter.absellipse(0, 0, 0.053, 0.028, 0, Math.PI * 2, false, 0);

    const cupGeo = new THREE.ExtrudeGeometry(ovalOuter, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.0045,
      bevelSegments: 3,
      curveSegments: 24
    });
    cupGeo.translate(0, 0, -0.022);
    const cupMesh = new THREE.Mesh(cupGeo, housingMat);
    cupMesh.castShadow = true;
    lampGroup.add(cupMesh);

    const backBumpShape = new THREE.Shape();
    backBumpShape.moveTo(-0.017, 0.024);
    backBumpShape.lineTo(0.017, 0.024);
    backBumpShape.quadraticCurveTo(0.025, 0.004, 0.026, -0.026);
    backBumpShape.lineTo(-0.026, -0.026);
    backBumpShape.quadraticCurveTo(-0.025, 0.004, -0.017, 0.024);
    const backBumpGeo = new THREE.ExtrudeGeometry(backBumpShape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 2
    });
    backBumpGeo.translate(0, 0, -0.036);
    const backBump = new THREE.Mesh(backBumpGeo, housingMat);
    backBump.castShadow = true;
    lampGroup.add(backBump);

    for (const sx of [-1, 1]) {
      const earBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 12), housingMat);
      earBoss.rotation.x = Math.PI / 2;
      earBoss.position.set(sx * 0.038, 0.004, -0.023);
      const backScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, 0.004, 10), chromeMat);
      backScrew.rotation.x = Math.PI / 2;
      backScrew.position.set(sx * 0.038, 0.004, -0.027);
      lampGroup.add(earBoss, backScrew);
    }

    // 2. Гладкий выпуклый рубиновый плафон с нижним белым окном подсветки номера и угловыми винтиками
    const lensOval = new THREE.Shape();
    lensOval.absellipse(0, 0, 0.050, 0.0255, 0, Math.PI * 2, false, 0);
    const lensSkirtGeo = new THREE.ExtrudeGeometry(lensOval, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.0025,
      bevelSegments: 3,
      curveSegments: 24
    });
    lensSkirtGeo.translate(0, 0, 0.002);
    const lensSkirt = new THREE.Mesh(lensSkirtGeo, tailLightMat);
    lensSkirt.castShadow = true;

    const lensDome = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), tailLightMat);
    lensDome.scale.set(0.050, 0.0255, 0.016);
    lensDome.position.set(0, 0, 0.018);

    const plateWindow = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.010, 0.016), clearWinMat);
    plateWindow.position.set(0, -0.0225, 0.011);

    lampGroup.add(lensSkirt, lensDome, plateWindow);

    for (const sx of [-1, 1]) {
      const recess = new THREE.Mesh(new THREE.CylinderGeometry(0.0040, 0.0040, 0.004, 12), housingMat);
      recess.rotation.x = Math.PI / 2;
      recess.rotation.z = sx * -0.34;
      recess.position.set(sx * 0.036, 0.005, 0.0255);
      const lensScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.003, 10), chromeMat);
      lensScrew.rotation.x = Math.PI / 2;
      lensScrew.rotation.z = sx * -0.34;
      lensScrew.position.set(sx * 0.0365, 0.005, 0.0268);
      lampGroup.add(recess, lensScrew);
    }
    g.add(lampGroup);

    // 3. Стойка и загнутое L-образное крепление для номера и боковых поворотников
    const neckChannel = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.042, 0.014), bracketMat);
    neckChannel.position.set(0, -0.033, -0.018);
    neckChannel.rotation.x = 0.08;
    neckChannel.castShadow = true;

    const bendShelf = new THREE.Mesh(new THREE.BoxGeometry(0.050, 0.011, 0.036), bracketMat);
    bendShelf.position.set(0, -0.052, -0.001);
    bendShelf.rotation.x = 0.14;
    bendShelf.castShadow = true;

    const bendJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.050, 12), bracketMat);
    bendJoint.rotation.z = Math.PI / 2;
    bendJoint.position.set(0, -0.054, 0.016);
    g.add(neckChannel, bendShelf, bendJoint);

    const brShape = new THREE.Shape();
    brShape.moveTo(-0.026, 0.042);
    brShape.lineTo(0.026, 0.042);
    brShape.quadraticCurveTo(0.038, 0.035, 0.072, 0.033);
    brShape.quadraticCurveTo(0.088, 0.030, 0.088, 0.018);
    brShape.quadraticCurveTo(0.086, 0.008, 0.074, 0.005);
    brShape.lineTo(0.072, -0.042);
    brShape.quadraticCurveTo(0.070, -0.048, 0.058, -0.048);
    brShape.lineTo(-0.058, -0.048);
    brShape.quadraticCurveTo(-0.070, -0.048, -0.072, -0.042);
    brShape.lineTo(-0.074, 0.005);
    brShape.quadraticCurveTo(-0.086, 0.008, -0.088, 0.018);
    brShape.quadraticCurveTo(-0.088, 0.030, -0.072, 0.033);
    brShape.quadraticCurveTo(-0.038, 0.035, -0.026, 0.042);

    for (const sx of [-1, 1]) {
      const slot = new THREE.Path();
      const cx = sx * 0.068;
      slot.absarc(cx - 0.007, 0.022, 0.0036, Math.PI * 0.5, Math.PI * 1.5, false);
      slot.absarc(cx + 0.007, 0.022, 0.0036, -Math.PI * 0.5, Math.PI * 0.5, false);
      slot.closePath();
      brShape.holes.push(slot);
    }

    const brGeo = new THREE.ExtrudeGeometry(brShape, {
      depth: 0.0045,
      bevelEnabled: true,
      bevelThickness: 0.0014,
      bevelSize: 0.0014,
      bevelSegments: 2,
      curveSegments: 12
    });
    brGeo.translate(0, 0, -0.0022);

    const flangeGroup = new THREE.Group();
    flangeGroup.position.set(0, -0.090, 0.022);
    flangeGroup.rotation.x = -0.26;
    const brMesh = new THREE.Mesh(brGeo, bracketMat);
    brMesh.castShadow = true;
    flangeGroup.add(brMesh);
    g.add(flangeGroup);

    // Крепление стойки на заднее крыло и провод питания под крыло
    const leadCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.040, -0.022),
      new THREE.Vector3(-0.010, -0.052, -0.036),
      new THREE.Vector3(-0.018, -0.058, -0.064)
    ]);
    g.add(
      new THREE.Mesh(new THREE.TubeGeometry(leadCurve, 10, 0.0026, 6, false), bracketMat),
      createTubeSegment(new THREE.Vector3(0, -0.044, -0.020), new THREE.Vector3(0, -0.058, -0.034), 0.010, bracketMat, 6)
    );

    return g;
  }

  // Хвостовой обтекатель-пенал (у Иж Планета-5 — длинный скошенный красный пенал со встроенным квадратным фонарём!)
  function createTailSection(spec, paintMat, frameMat, chromeMat, tailLightMat, mudMat, mudCollector) {
    const g = new THREE.Group();

    if (spec.id === 'izh') {
      // Иж Планета-5: боковой профиль настоящего красного пенала (вытянутый, обтекаемый, плавно переходящий в блок-фонарь)
      const sideProf = new THREE.Shape();
      sideProf.moveTo(0.68, 0.728);
      sideProf.lineTo(0.665, 0.788);
      sideProf.lineTo(1.03, 0.774);
      sideProf.lineTo(1.015, 0.682);
      sideProf.quadraticCurveTo(0.86, 0.712, 0.68, 0.728);

      const cowlGeo = new THREE.ExtrudeGeometry(sideProf, {
        depth: 0.155,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.014,
        bevelSegments: 3,
        curveSegments: 10
      });
      cowlGeo.translate(0, 0, -0.0775);
      cowlGeo.rotateY(-Math.PI / 2); // local X (+sideProf.x = Z_back) -> world +Z, Y -> +Y!
      const cowlMesh = new THREE.Mesh(cowlGeo, paintMat);
      cowlMesh.castShadow = true;
      g.add(cowlMesh);

      if (mudMat && mudCollector) {
        const cowlMud = new THREE.Mesh(cowlGeo, mudMat);
        cowlMud.scale.set(1.02, 1.02, 1.01);
        cowlMud.visible = false;
        g.add(cowlMud);
        mudCollector.push(cowlMud);
      }

      // Фирменный крупный блок-фонарь Иж Планета-5 на торце красного пенала (широкий чёрный корпус + высокий рубиновый плафон)
      const lightGroup = new THREE.Group();
      lightGroup.position.set(0, 0.728, 1.042);

      const rubberBezel = new THREE.Mesh(new THREE.BoxGeometry(0.142, 0.104, 0.052), frameMat);
      rubberBezel.position.z = -0.004;
      const lensHousing = new THREE.Mesh(new THREE.BoxGeometry(0.126, 0.092, 0.068), tailLightMat);
      lensHousing.position.z = 0.026;
      const lensSideBevel = new THREE.Mesh(new THREE.BoxGeometry(0.136, 0.076, 0.050), tailLightMat);
      lensSideBevel.position.z = 0.018;
      const topVizor = new THREE.Mesh(new THREE.BoxGeometry(0.144, 0.014, 0.056), frameMat);
      topVizor.position.set(0, 0.054, 0.002);
      lightGroup.add(rubberBezel, lensHousing, lensSideBevel, topVizor);
      g.add(lightGroup);
      return g;
    }

    if (spec.hasTailCowl) {
      // Обтекатель хвоста Явы-638
      const cowlShape = new THREE.Shape();
      cowlShape.moveTo(-0.115, 0.00);
      cowlShape.lineTo(-0.125, 0.065);
      cowlShape.quadraticCurveTo(-0.08, 0.095, 0.03, 0.092);
      cowlShape.quadraticCurveTo(0.11, 0.088, 0.125, 0.050);
      cowlShape.lineTo(0.115, -0.005);
      cowlShape.closePath();

      const cowlGeo = new THREE.ExtrudeGeometry(cowlShape, {
        depth: 0.21,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.014,
        bevelSegments: 4,
        curveSegments: 10
      });
      cowlGeo.translate(0, 0, -0.105);
      const cowlMesh = new THREE.Mesh(cowlGeo, paintMat);
      cowlMesh.position.set(0, 0.725, 0.805);
      cowlMesh.rotation.x = 0.09;
      cowlMesh.castShadow = true;
      g.add(cowlMesh);

      const underTray = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.018, 0.19), frameMat);
      underTray.position.set(0, 0.715, 0.805);
      underTray.rotation.x = 0.09;
      g.add(underTray);

      if (mudMat && mudCollector) {
        const cowlMud = new THREE.Mesh(cowlGeo, mudMat);
        cowlMud.position.copy(cowlMesh.position);
        cowlMud.rotation.copy(cowlMesh.rotation);
        cowlMud.scale.set(1.015, 1.015, 1.015);
        cowlMud.visible = false;
        g.add(cowlMud);
        mudCollector.push(cowlMud);
      }
    }

    // Округлый или квадратный корпус заднего фонаря для Урала, Явы, Восхода и мопедов
    const isPilotTail = spec.id === 'pilot';
    const isFarmerTail = spec.id === 'farmer';
    const isAlphaTail = spec.id === 'alpha';

    if (isAlphaTail || isFarmerTail) {
      const housingHex = isAlphaTail ? 0x121417 : 0x7e858e;
      const ovalTail = createOvalMopedTailLight(housingHex, chromeMat, tailLightMat);
      ovalTail.position.set(0, 0.592, 0.900);
      g.add(ovalTail);
      return g;
    }

    const lightGroup = new THREE.Group();
    const tailZ = isPilotTail ? 0.902 : 1.038;
    const tailY = isPilotTail ? 0.595 : 0.656;
    lightGroup.position.set(0, tailY, tailZ);

    const plinth = createTubeSegment(
      new THREE.Vector3(0, -0.042, -0.018),
      new THREE.Vector3(0, -0.010, 0.002),
      0.026,
      frameMat,
      10
    );
    lightGroup.add(plinth);

    const plateBracket = createTubeSegment(
      new THREE.Vector3(0, -0.032, 0.008),
      new THREE.Vector3(0, -0.125, 0.065),
      0.012,
      frameMat,
      6
    );
    lightGroup.add(plateBracket);

    if (isPilotTail) {
      // Компактный прямоугольный задний фонарь мопеда Минск 125 (фото 3)
      const sqBody = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.056, 0.052), frameMat);
      sqBody.castShadow = true;
      const sqLens = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.044, 0.036), tailLightMat);
      sqLens.position.set(0, 0, 0.022);
      lightGroup.add(sqBody, sqLens);
      g.add(lightGroup);
      return g;
    }

    const hShape = new THREE.Shape();
    hShape.moveTo(-0.048, -0.036);
    hShape.lineTo(0.048, -0.036);
    hShape.quadraticCurveTo(0.056, 0.0, 0.046, 0.038);
    hShape.quadraticCurveTo(0.0, 0.048, -0.046, 0.038);
    hShape.quadraticCurveTo(-0.056, 0.0, -0.048, -0.036);

    const hGeo = new THREE.ExtrudeGeometry(hShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.010,
      bevelSegments: 3
    });
    hGeo.translate(0, 0, -0.027);
    const housing = new THREE.Mesh(hGeo, frameMat);
    housing.castShadow = true;
    lightGroup.add(housing);

    const lensGeo = new THREE.ExtrudeGeometry(hShape, {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.010,
      bevelSize: 0.005,
      bevelSegments: 3
    });
    lensGeo.translate(0, 0, -0.016);
    const lens = new THREE.Mesh(lensGeo, tailLightMat);
    lens.scale.set(0.84, 0.82, 1.0);
    lens.position.set(0, 0, 0.032);
    lightGroup.add(lens);

    const chromeRim = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.0045, 6, 16), chromeMat);
    chromeRim.scale.set(1.06, 0.86, 1.0);
    chromeRim.position.set(0, 0, 0.025);
    lightGroup.add(chromeRim);

    g.add(lightGroup);
    return g;
  }

  // Бевеллированный боковой бардачок/облицовка
  function createSideCoverMesh(spec, paintMat, chromeMat, decalMat, mudMat, mudCollector, frameMat) {
    const g = new THREE.Group();
    const shape = new THREE.Shape();
    const isIzh = spec.id === 'izh';
    if (spec.id === 'alpha') {
      // Двухцветная панель Alpha RX под седлом, вытянутая вниз до картера и диагональной трубы рамы
      shape.moveTo(-0.155, 0.045);
      shape.lineTo(0.145, 0.068);
      shape.lineTo(0.108, -0.070);
      shape.quadraticCurveTo(0.072, -0.140, 0.036, -0.180);
      shape.quadraticCurveTo(-0.040, -0.206, -0.112, -0.156);
      shape.quadraticCurveTo(-0.132, -0.060, -0.155, 0.045);
      shape.closePath();
    } else if (spec.id === 'farmer') {
      // Цельный крыловидный бардачок Дельта Farmer: заполняет проём под седлом целиком вплоть до задней диагональной трубы
      shape.moveTo(-0.124, 0.096);
      shape.lineTo(0.140, 0.096);
      shape.lineTo(-0.056, -0.112);
      shape.lineTo(-0.138, -0.100);
      shape.quadraticCurveTo(-0.144, -0.020, -0.124, 0.096);
      shape.closePath();
    } else if (spec.id === 'pilot') {
      // Красный скруглённо-треугольный боковой щиток ЗиД-50 Пилот (фото 3)
      shape.moveTo(-0.138, 0.055);
      shape.lineTo(0.125, 0.058);
      shape.quadraticCurveTo(0.142, -0.01, 0.075, -0.068);
      shape.lineTo(-0.082, -0.058);
      shape.quadraticCurveTo(-0.145, -0.01, -0.138, 0.055);
    } else if (spec.id === 'jawa') {
      shape.moveTo(-0.148, -0.082);
      shape.lineTo(0.120, -0.092);
      shape.quadraticCurveTo(0.152, 0.0, 0.125, 0.088);
      shape.lineTo(-0.115, 0.102);
      shape.quadraticCurveTo(-0.160, 0.02, -0.148, -0.082);
    } else if (spec.id === 'voskhod') {
      shape.moveTo(-0.132, -0.074);
      shape.quadraticCurveTo(0.0, -0.098, 0.132, -0.062);
      shape.quadraticCurveTo(0.148, 0.02, 0.112, 0.092);
      shape.lineTo(-0.122, 0.090);
      shape.quadraticCurveTo(-0.152, 0.0, -0.132, -0.074);
    } else if (isIzh) {
      // Настоящая трапеция бардачка Иж Планета-5: вертикальный перед, длинный горизонтальный верх и скос под амортизатор сзади!
      shape.moveTo(-0.135, -0.112);
      shape.lineTo(0.095, -0.115);
      shape.quadraticCurveTo(0.128, -0.105, 0.142, -0.020);
      shape.lineTo(0.162, 0.098);
      shape.quadraticCurveTo(0.160, 0.118, 0.135, 0.118);
      shape.lineTo(-0.132, 0.116);
      shape.quadraticCurveTo(-0.155, 0.110, -0.152, 0.010);
      shape.quadraticCurveTo(-0.152, -0.105, -0.135, -0.112);
    } else {
      shape.moveTo(-0.138, -0.086);
      shape.lineTo(0.125, -0.092);
      shape.quadraticCurveTo(0.150, 0.0, 0.130, 0.092);
      shape.lineTo(-0.128, 0.096);
      shape.quadraticCurveTo(-0.152, 0.0, -0.138, -0.086);
    }
    const extDepth = isIzh ? 0.048 : (spec.id === 'farmer' ? 0.036 : 0.044);
    const bevelT = spec.id === 'farmer' ? 0.008 : 0.012;
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: extDepth,
      bevelEnabled: true,
      bevelThickness: bevelT,
      bevelSize: spec.id === 'farmer' ? 0.007 : 0.010,
      bevelSegments: 3,
      curveSegments: 10
    });
    geo.translate(0, 0, -extDepth * 0.5);
    geo.rotateY(-Math.PI / 2); // shape X+ (+rear) -> world Z+!

    // Конформная плоская накладка точно по контуру боковой крышки (без выступающих углов прямоугольника!)
    function makeContourDecalGeo(flipRight) {
      const sGeo = new THREE.ShapeGeometry(shape, 10);
      sGeo.computeBoundingBox();
      const bb = sGeo.boundingBox;
      const wSpan = Math.max(0.001, bb.max.x - bb.min.x);
      const hSpan = Math.max(0.001, bb.max.y - bb.min.y);
      const posAttr = sGeo.attributes.position;
      const uvAttr = sGeo.attributes.uv;
      for (let i = 0; i < posAttr.count; i++) {
        const px = posAttr.getX(i);
        const py = posAttr.getY(i);
        const u = (px - bb.min.x) / wSpan;
        const v = (py - bb.min.y) / hSpan;
        uvAttr.setXY(i, flipRight ? (1 - u) : u, v);
      }
      uvAttr.needsUpdate = true;
      if (flipRight) {
        const idxAttr = sGeo.index;
        if (idxAttr) {
          for (let i = 0; i < idxAttr.count; i += 3) {
            const b = idxAttr.getX(i + 1);
            const c = idxAttr.getX(i + 2);
            idxAttr.setX(i + 1, c);
            idxAttr.setX(i + 2, b);
          }
          idxAttr.needsUpdate = true;
        }
      }
      sGeo.rotateY(-Math.PI / 2);
      sGeo.computeVertexNormals();
      return sGeo;
    }
    const leftDecalGeo = makeContourDecalGeo(false);
    const rightDecalGeo = makeContourDecalGeo(true);

    const sidePos = {
      izh:    { x: 0.112, y: 0.562, z: 0.318 },
      alpha:  { x: 0.098, y: 0.625, z: 0.195 },
      farmer: { x: 0.082, y: 0.556, z: 0.292 },
      pilot:  { x: 0.102, y: 0.618, z: 0.265 }
    }[spec.id] || { x: 0.118, y: 0.605, z: 0.25 };
    const cxPos = sidePos.x;
    const cyPos = sidePos.y;
    const czPos = sidePos.z;
    const faceOffset = extDepth * 0.5 + bevelT + 0.0022;
    const screwMatDark = (spec.id === 'farmer')
      ? new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.55, metalness: 0.25 })
      : null;

    for (const sx of [-1, 1]) {
      const box = new THREE.Mesh(geo, paintMat);
      box.position.set(sx * cxPos, cyPos, czPos);
      box.castShadow = true;
      g.add(box);

      if (spec.id === 'farmer') {
        // Снизу на крышке — наполовину выкрученный хромированный крепёжный винт с резьбой и шлицем
        const screwGrp = new THREE.Group();
        screwGrp.position.set(sx * (cxPos + faceOffset), cyPos - 0.080, czPos - 0.088);
        screwGrp.rotation.y = sx * 0.06;
        screwGrp.rotation.z = sx * -0.05;

        const grommet = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0095, 0.0035, 12), screwMatDark);
        grommet.rotation.z = Math.PI / 2;
        const looseWasher = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.0022, 14), chromeMat);
        looseWasher.rotation.z = Math.PI / 2;
        looseWasher.position.x = sx * 0.0038;
        const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.014, 12), chromeMat);
        shank.rotation.z = Math.PI / 2;
        shank.position.x = sx * 0.007;
        screwGrp.add(grommet, looseWasher, shank);

        for (const tx of [0.0050, 0.0080, 0.0110]) {
          const thr = new THREE.Mesh(new THREE.TorusGeometry(0.0044, 0.0009, 5, 12), screwMatDark);
          thr.rotation.y = Math.PI / 2;
          thr.position.x = sx * tx;
          screwGrp.add(thr);
        }

        const head = new THREE.Mesh(
          new THREE.CylinderGeometry(sx < 0 ? 0.0082 : 0.0092, sx < 0 ? 0.0092 : 0.0082, 0.0055, 14),
          chromeMat
        );
        head.rotation.z = Math.PI / 2;
        head.position.x = sx * 0.0148;
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.0024, 0.0155, 0.0026), screwMatDark);
        slot.position.x = sx * 0.0172;
        slot.rotation.x = 0.45;
        screwGrp.add(head, slot);
        g.add(screwGrp);
      } else {
        const lockCam = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.010, 8), chromeMat);
        lockCam.rotation.z = Math.PI / 2;
        lockCam.position.set(sx * (cxPos + faceOffset), cyPos + (isIzh ? 0.078 : 0.032), czPos + 0.09);
        g.add(lockCam);
      }

      if (spec.id !== 'ural' && spec.id !== 'pilot' && decalMat) {
        const panelDecal = new THREE.Mesh(
          sx < 0 ? leftDecalGeo : rightDecalGeo,
          decalMat
        );
        panelDecal.position.set(sx * (cxPos + faceOffset), cyPos, czPos);
        const decalInset = spec.id === 'alpha' ? 0.97 : 0.94;
        panelDecal.scale.set(1, decalInset, decalInset);
        g.add(panelDecal);
      }

      if (mudMat && mudCollector) {
        const mPatch = new THREE.Mesh(geo, mudMat);
        mPatch.position.set(sx * (cxPos + 0.002), cyPos, czPos);
        mPatch.scale.set(1.04, 1.03, 1.03);
        mPatch.visible = false;
        g.add(mPatch);
        mudCollector.push(mPatch);
      }
    }

    // Чёрный штатный кожух карбюратора / воздухозаборника Иж Планета-5 (встык перед красным бардачком и за цилиндром!)
    if (isIzh && frameMat) {
      const carbShroudShape = new THREE.Shape();
      carbShroudShape.moveTo(-0.02, 0.44);
      carbShroudShape.lineTo(0.175, 0.44);
      carbShroudShape.lineTo(0.175, 0.71);
      carbShroudShape.lineTo(0.04, 0.725);
      carbShroudShape.quadraticCurveTo(-0.02, 0.67, -0.02, 0.56);
      carbShroudShape.closePath();

      const csGeo = new THREE.ExtrudeGeometry(carbShroudShape, {
        depth: 0.165,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.012,
        bevelSegments: 3
      });
      csGeo.translate(0, 0, -0.0825);
      csGeo.rotateY(-Math.PI / 2);
      const carbShroud = new THREE.Mesh(csGeo, frameMat);
      carbShroud.castShadow = true;
      g.add(carbShroud);
    }

    return g;
  }

  function createTurnSignal(amberMat, chromeMat, dirX, squareStyle) {
    const g = new THREE.Group();
    const mountBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.016, 8), chromeMat);
    mountBoss.rotation.z = Math.PI / 2;
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.075, 8), chromeMat);
    stalk.rotation.z = Math.PI / 2;
    stalk.position.x = dirX * 0.038;
    if (squareStyle) {
      const sqCase = new THREE.Mesh(new THREE.BoxGeometry(0.050, 0.038, 0.042), chromeMat);
      sqCase.position.x = dirX * 0.078;
      const sqLens = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.032, 0.022), amberMat);
      sqLens.position.set(dirX * 0.078, 0, -0.022);
      g.add(mountBoss, stalk, sqCase, sqLens);
      return g;
    }
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.020, 0.050, 10), chromeMat);
    housing.rotation.x = Math.PI / 2;
    housing.position.x = dirX * 0.078;
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), amberMat);
    lens.position.set(dirX * 0.078, 0, -0.020);
    g.add(mountBoss, stalk, housing, lens);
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

  function setRiderFirstPerson(r, firstPersonActive, scarfColor) {
    if (!r) return;
    const fp = !!firstPersonActive;
    if (r.headGroup) r.headGroup.visible = !fp;
    if (r.chestExtras) {
      for (let i = 0; i < r.chestExtras.length; i++) {
        r.chestExtras[i].visible = !fp;
      }
    }
    if (r.scarfGroup) {
      r.scarfGroup.visible = (!fp && (scarfColor || 'none') !== 'none');
    }
  }

  function applyRiderAppearance(r, riderCfg, textures, appState, firstPersonActive) {
    if (!r || !riderCfg) return;
    if (riderCfg.jacketColor && riderCfg.jacketColor !== appState.jacketHex) {
      appState.jacketHex = riderCfg.jacketColor;
      if (r.jacketMat.map) r.jacketMat.map.dispose();
      r.jacketMat.map = textures.createJacketTexture(riderCfg.jacketColor, false);
      r.jacketMat.needsUpdate = true;
      if (r.jacketPlainMat) {
        if (r.jacketPlainMat.map) r.jacketPlainMat.map.dispose();
        r.jacketPlainMat.map = textures.createJacketTexture(riderCfg.jacketColor, true);
        r.jacketPlainMat.needsUpdate = true;
      }
    }
    if (riderCfg.pantsColor && riderCfg.pantsColor !== appState.pantsHex) {
      appState.pantsHex = riderCfg.pantsColor;
      if (r.pantsMat.map) r.pantsMat.map.dispose();
      r.pantsMat.map = textures.createPantsTexture(riderCfg.pantsColor);
      r.pantsMat.needsUpdate = true;
    }
    if (riderCfg.helmetColor) r.helmetMat.color.set(riderCfg.helmetColor);
    if (riderCfg.bootsColor) r.leatherMat.color.set(riderCfg.bootsColor);

    const gear = riderCfg.headgear || 'helmet';
    r.helmetGroup.visible = (gear === 'helmet' || gear === 'classic');
    r.peak.visible = (gear === 'helmet');
    if (r.fullfaceGroup) r.fullfaceGroup.visible = (gear === 'fullface');
    if (r.tankistGroup) r.tankistGroup.visible = (gear === 'tankist');
    r.ushankaGroup.visible = (gear === 'ushanka');
    r.capGroup.visible = (gear === 'cap');

    const gog = riderCfg.goggles || 'aviator';
    r.gogglesGroup.visible = (gog !== 'none' && gear !== 'fullface');
    if (r.goggleStrap) {
      const strapScale = gear === 'cap' ? 0.90 : (gear === 'ushanka' ? 1.02 : 1.0);
      r.goggleStrap.scale.set(strapScale, 1, strapScale);
    }
    r.goggleGlassMat.color.setHex(gog === 'dark' ? 0x16191c : 0x6ba6c4);

    const facial = riderCfg.facialHair || 'clean';
    if (facial !== appState.faceHair) {
      appState.faceHair = facial;
      if (r.faceMat.map) r.faceMat.map.dispose();
      r.faceMat.map = textures.createRiderFaceTexture(facial);
      r.faceMat.needsUpdate = true;
    }
    r.mustacheMesh.visible = (facial === 'mustache');

    const scarf = riderCfg.scarf || 'none';
    appState.scarf = scarf;
    if (r.scarfGroup) {
      r.scarfGroup.visible = (!firstPersonActive && scarf !== 'none');
    }
    if (scarf !== 'none' && r.scarfMat) {
      r.scarfMat.color.set(scarf);
    }
  }

  /** Creates an articulated left side kickstand mounted to the lower frame rail. */
  function createSideKickstand(isMopedBike, frameMat, chromeMat) {
    const mountX = isMopedBike ? -0.082 : -0.092;
    const mountY = isMopedBike ? 0.285 : 0.305;
    const mountZ = 0.11;
    const legLen = isMopedBike ? 0.295 : 0.315;

    const root = new THREE.Group();
    root.position.set(mountX, mountY, mountZ);

    const lug = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.032, 0.036), frameMat);
    lug.position.set(0.008, 0.004, 0);
    const pivotBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.032, 8), chromeMat);
    pivotBolt.rotation.z = Math.PI / 2;
    const springPost = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.018, 6), chromeMat);
    springPost.rotation.z = Math.PI / 2;
    springPost.position.set(-0.010, 0.014, 0.022);
    root.add(lug, pivotBolt, springPost);

    const legPivot = new THREE.Group();
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.008, -legLen * 0.48, 0.004),
      new THREE.Vector3(-0.014, -legLen, 0)
    ]);
    const legMesh = new THREE.Mesh(new THREE.TubeGeometry(legCurve, 10, 0.0105, 8, false), frameMat);
    legMesh.castShadow = true;

    const springCoil = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.088, 6), chromeMat);
    springCoil.position.set(-0.014, -0.044, 0.014);
    springCoil.rotation.x = 0.18;

    const tang = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.052, 6), frameMat);
    tang.rotation.z = Math.PI / 2 + 0.18;
    tang.position.set(-0.036, -legLen * 0.62, 0.004);

    // Опорный «башмак» подножки (при откидывании rx = +0.26, rz = -0.52 и наклоне +0.145 ложится плоско на грунт)
    const footPad = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.009, 10), frameMat);
    footPad.scale.set(1.0, 1.0, 1.38);
    footPad.position.set(-0.014, -legLen, 0);
    footPad.rotation.set(-0.26, 0, 0.375, 'ZYX');
    footPad.castShadow = true;

    legPivot.add(legMesh, springCoil, tang, footPad);
    root.add(legPivot);

    function setDeploy(blend) {
      const k = Math.max(0, Math.min(1, blend || 0));
      legPivot.rotation.set(-1.42 + 1.68 * k, 0, -0.06 - 0.46 * k, 'XYZ');
    }
    setDeploy(0);

    return { root, setDeploy };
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
    const isMopedRider = !!spec.isMoped;
    const hipBaseY = isMopedRider ? 0.868 : 0.916;
    const hipZ = isMopedRider ? 0.255 : 0.265;

    // 1. Таз и пояс (плотная посадка строго ПОВЕРХ подушки седла без проваливания)
    const hipsGroup = new THREE.Group();
    hipsGroup.position.set(0, hipBaseY, hipZ);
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

    // Высокополигональный скульптурный череп и лицо (44x32 сегментов, скулы, надбровье, глазницы, подбородок)
    const skullGeo = new THREE.SphereGeometry(0.112, 44, 32);
    const sPos = skullGeo.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      let x = sPos.getX(i);
      let y = sPos.getY(i);
      let z = sPos.getZ(i);
      // Помним: череп повёрнут на +PI/2 вокруг Y, поэтому +X — лицо, ±Z — право/лево!
      if (x > 0.02) {
        // Выраженные скулы и мягкие глазные впадины
        const eyeDistL = Math.hypot(y - 0.015, z - 0.036);
        const eyeDistR = Math.hypot(y - 0.015, z + 0.036);
        const eyeMin = Math.min(eyeDistL, eyeDistR);
        if (eyeMin < 0.030) {
          x -= Math.cos((eyeMin / 0.030) * Math.PI * 0.5) * 0.008;
        }
        // Надбровная дуга
        if (y > 0.022 && y < 0.048 && Math.abs(z) < 0.056) {
          x += Math.sin(((y - 0.022) / 0.026) * Math.PI) * 0.0045;
        }
        // Выступающие скулы по бокам
        if (y > -0.025 && y < 0.012 && Math.abs(z) > 0.042 && Math.abs(z) < 0.088) {
          z += Math.sign(z) * 0.0045;
          x += 0.004;
        }
      }
      if (y < 0) {
        const t = Math.min(1, -y / 0.112); // 0 у скул -> 1 у низа подбородка
        z *= 1.0 - t * 0.28;
        y *= 1.0 + t * 0.10;
        if (x > 0) {
          x *= 1.0 - t * 0.10;
          x += Math.sin(t * Math.PI) * 0.012;
        } else {
          // Плавная затылочная ямка у шеи
          x *= 1.0 - t * 0.12;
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

    // Детализированные брови, нос с крыльями, губы и объёмные глаза
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.25 });
    const irisMat = new THREE.MeshStandardMaterial({ color: 0x3b586e, roughness: 0.18 });
    const lipMat = new THREE.MeshStandardMaterial({ color: 0xb06c64, roughness: 0.55 });
    for (const sx of [-1, 1]) {
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.0065, 0.010), hairMat);
      brow.position.set(sx * 0.032, 0.030, -0.101);
      brow.rotation.z = sx * -0.10;
      brow.rotation.y = sx * -0.22;

      const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.013, 14, 12), scleraMat);
      eyeWhite.scale.set(1.05, 0.72, 0.65);
      eyeWhite.position.set(sx * 0.031, 0.014, -0.098);
      const eyeIris = new THREE.Mesh(new THREE.SphereGeometry(0.007, 10, 8), irisMat);
      eyeIris.scale.set(1.0, 1.0, 0.6);
      eyeIris.position.set(sx * 0.031, 0.014, -0.105);
      headCenter.add(brow, eyeWhite, eyeIris);
    }

    const noseBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.013, 0.042, 14), skinMat);
    noseBridge.position.set(0, -0.002, -0.108);
    noseBridge.rotation.x = 0.26;
    const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.0145, 14, 12), skinMat);
    noseTip.scale.set(0.95, 0.80, 1.12);
    noseTip.position.set(0, -0.019, -0.118);
    for (const sx of [-1, 1]) {
      const nostrilWing = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), skinMat);
      nostrilWing.position.set(sx * 0.010, -0.022, -0.112);
      headCenter.add(nostrilWing);
    }
    const upperLip = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0045, 8, 14, Math.PI), lipMat);
    upperLip.rotation.z = Math.PI;
    upperLip.rotation.x = 0.25;
    upperLip.scale.set(1.15, 0.55, 0.7);
    upperLip.position.set(0, -0.043, -0.107);
    const lowerLip = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 8), lipMat);
    lowerLip.scale.set(1.2, 0.42, 0.62);
    lowerLip.position.set(0, -0.052, -0.106);
    headCenter.add(noseBridge, noseTip, upperLip, lowerLip);

    // Многослойные уши (хрящ + мочка + раковина)
    for (const sx of [-1, 1]) {
      const ear = new THREE.Group();
      ear.position.set(sx * 0.102, -0.008, 0.008);
      ear.rotation.y = sx * -0.22;
      const helix = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.0055, 10, 16, Math.PI * 1.45), skinMat);
      helix.rotation.y = Math.PI / 2;
      helix.rotation.x = -0.3;
      const concha = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), skinMat);
      concha.scale.set(0.38, 1.15, 0.76);
      ear.add(helix, concha);
      headCenter.add(ear);
    }

    // Объёмные волосы (виски, чёлка, затылок)
    const hairBack = new THREE.Mesh(
      new THREE.SphereGeometry(0.115, 28, 20, Math.PI * 0.12, Math.PI * 0.76, 0.12, Math.PI * 0.60),
      hairMat
    );
    hairBack.scale.set(0.95, 1.02, 1.04);
    hairBack.position.set(0, 0.005, 0.006);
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

    // 4. Головной убор №1 и №2: открытый советский мотошлем 3/4 (32x24)
    const helmetGroup = new THREE.Group();
    const helmetShell = new THREE.Mesh(
      new THREE.SphereGeometry(0.134, 34, 24, 0, Math.PI * 2, 0, Math.PI * 0.62),
      helmetMat
    );
    helmetShell.position.set(0, 0.018, 0.012);
    helmetShell.rotation.x = 0.50;
    helmetShell.castShadow = true;
    helmetGroup.add(helmetShell);

    // Боковые "щёки" шлема, прикрывающие уши
    for (const sx of [-1, 1]) {
      const earFlapShell = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.044, 0.040, 18), helmetMat);
      earFlapShell.rotation.z = Math.PI / 2;
      earFlapShell.position.set(sx * 0.110, -0.018, 0.014);
      helmetGroup.add(earFlapShell);

      // Внутренняя мягкая подкладка шлема у скул
      const cheekPad = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.068, 0.062), leatherMat);
      cheekPad.position.set(sx * 0.102, -0.035, -0.016);
      helmetGroup.add(cheekPad);
    }

    // Резиновая окантовка точно по краю выреза лица + полоса ДОСААФ на макушке
    const helmetTrim = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.011, 10, 32), rubberMat);
    helmetTrim.rotation.x = Math.PI / 2 + 0.50;
    helmetTrim.position.set(0, -0.025, -0.011);
    helmetGroup.add(helmetTrim);

    const crownStripeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.102, -0.088),
      new THREE.Vector3(0, 0.148, -0.015),
      new THREE.Vector3(0, 0.140, 0.060),
      new THREE.Vector3(0, 0.095, 0.124),
      new THREE.Vector3(0, 0.022, 0.146)
    ]);
    const crownStripe = new THREE.Mesh(new THREE.TubeGeometry(crownStripeCurve, 20, 0.012, 8, false), stripeMat);
    crownStripe.scale.set(1.6, 0.35, 1.0);
    helmetGroup.add(crownStripe);

    // 3 металлические кнопки для козырька на лбу
    for (const kx of [-0.052, 0, 0.052]) {
      const snap = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 12), chromeMat);
      snap.rotation.x = Math.PI / 2 - 0.35;
      snap.position.set(kx, 0.092, -0.110);
      helmetGroup.add(snap);
    }

    // Изогнутый козырёк, плотно прилегающий к лобной части шлема
    const peak = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.184, 0.014, 24, 1, false, Math.PI * 0.72, Math.PI * 0.56),
      leatherMat
    );
    peak.position.set(0, 0.086, 0.002);
    peak.rotation.x = 0.24;
    peak.castShadow = true;
    helmetGroup.add(peak);

    // Подбородочный ремешок: строго слева направо и чуть назад под челюсть (к шее)
    const chinStrap = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.0075, 8, 24, Math.PI * 1.04), leatherMat);
    chinStrap.rotation.set(-0.22, 0, Math.PI * 0.98);
    chinStrap.position.set(0, -0.018, 0.008);
    const strapClasp = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.018, 0.014), chromeMat);
    strapClasp.position.set(-0.088, -0.056, -0.004);
    helmetGroup.add(chinStrap, strapClasp);
    headCenter.add(helmetGroup);

    // 4B. НОВЫЙ ШЛЕМ: Закрытый интеграл с откидным визором (fullface)
    const fullfaceGroup = new THREE.Group();
    const ffCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.138, 36, 26, 0, Math.PI * 2, 0, Math.PI * 0.68),
      helmetMat
    );
    ffCrown.scale.set(0.96, 1.02, 1.08);
    ffCrown.position.set(0, 0.014, 0.010);
    ffCrown.rotation.x = 0.26;
    ffCrown.castShadow = true;

    const ffChinBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.128, 0.114, 0.072, 28, 1, false, Math.PI * 0.58, Math.PI * 0.84),
      helmetMat
    );
    ffChinBar.position.set(0, -0.058, -0.022);
    ffChinBar.rotation.x = 0.14;
    ffChinBar.castShadow = true;

    const ffVent = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.020, 0.016), rubberMat);
    ffVent.position.set(0, -0.064, -0.146);
    const ffVisorMat = new THREE.MeshStandardMaterial({
      color: 0x1b2630,
      roughness: 0.08,
      metalness: 0.35,
      transparent: true,
      opacity: 0.68
    });
    const ffVisor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.134, 0.134, 0.076, 28, 1, true, Math.PI * 0.62, Math.PI * 0.76),
      ffVisorMat
    );
    ffVisor.position.set(0, 0.008, -0.016);
    const ffEyeTrim = new THREE.Mesh(new THREE.TorusGeometry(0.130, 0.008, 8, 28), rubberMat);
    ffEyeTrim.rotation.x = Math.PI / 2;
    ffEyeTrim.position.set(0, -0.028, -0.016);
    for (const sx of [-1, 1]) {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.016, 14), rubberMat);
      pod.rotation.z = Math.PI / 2;
      pod.position.set(sx * 0.132, 0.008, -0.022);
      fullfaceGroup.add(pod);
    }
    fullfaceGroup.add(ffCrown, ffChinBar, ffVent, ffVisor, ffEyeTrim);
    fullfaceGroup.visible = false;
    headCenter.add(fullfaceGroup);

    // 4C. НОВЫЙ ШЛЕМ: Советский кожаный шлемофон (tankist)
    const tankistGroup = new THREE.Group();
    const tkMat = leatherMat;
    const tkCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.126, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.65),
      tkMat
    );
    tkCrown.scale.set(0.98, 1.0, 1.04);
    tkCrown.position.set(0, 0.016, 0.008);
    tkCrown.rotation.x = 0.42;
    tkCrown.castShadow = true;
    tankistGroup.add(tkCrown);
    // 4 мягких продольных защитных валика сверху
    for (const rx of [-0.056, -0.020, 0.020, 0.056]) {
      const ribCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(rx, 0.072, -0.095),
        new THREE.Vector3(rx, 0.138, -0.018),
        new THREE.Vector3(rx, 0.132, 0.068),
        new THREE.Vector3(rx, 0.076, 0.124)
      ]);
      const rib = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 16, 0.014, 8, false), tkMat);
      tankistGroup.add(rib);
    }
    // Наушные ларингофонные чашки + застёжка под подбородком
    for (const sx of [-1, 1]) {
      const earPod = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.030, 18), rubberMat);
      earPod.rotation.z = Math.PI / 2;
      earPod.position.set(sx * 0.118, -0.014, 0.008);
      const earRim = new THREE.Mesh(new THREE.TorusGeometry(0.039, 0.006, 8, 18), tkMat);
      earRim.rotation.y = Math.PI / 2;
      earRim.position.set(sx * 0.122, -0.014, 0.008);
      tankistGroup.add(earPod, earRim);
    }
    const tkStrap = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.009, 8, 22, Math.PI * 1.04), rubberMat);
    tkStrap.rotation.set(-0.22, 0, Math.PI * 0.98);
    tkStrap.position.set(0, -0.020, 0.008);
    tankistGroup.add(tkStrap);
    tankistGroup.visible = false;
    headCenter.add(tankistGroup);

    // 5. Головной убор №3: многополигональная меховая шапка-ушанка с кокардой
    const ushankaGroup = new THREE.Group();
    const uCrown = new THREE.Mesh(new THREE.SphereGeometry(0.128, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), helmetMat);
    uCrown.scale.set(1.0, 0.85, 1.06);
    uCrown.position.set(0, 0.042, 0.006);
    uCrown.castShadow = true;
    const uFront = new THREE.Mesh(
      new THREE.CylinderGeometry(0.132, 0.138, 0.095, 24, 1, false, Math.PI * 0.66, Math.PI * 0.68),
      furMat
    );
    uFront.position.set(0, 0.072, -0.010);
    const uFrontCap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 20, 14), furMat);
    uFrontCap.scale.set(2.05, 0.92, 0.78);
    uFrontCap.position.set(0, 0.075, -0.106);

    const cockadeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.008, 16), brassMat);
    cockadeBase.rotation.x = Math.PI / 2;
    cockadeBase.position.set(0, 0.076, -0.146);
    const cockadeStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.011, 0), new THREE.MeshStandardMaterial({ color: 0xc9241b, roughness: 0.3 }));
    cockadeStar.scale.set(1.0, 1.0, 0.45);
    cockadeStar.position.set(0, 0.076, -0.150);

    const uBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.134, 0.140, 0.125, 24, 1, false, -Math.PI * 0.34, Math.PI * 0.68),
      furMat
    );
    uBack.position.set(0, 0.018, 0.012);

    for (const sx of [-1, 1]) {
      const earFlap = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.042, 0.155, 16), furMat);
      earFlap.scale.set(0.55, 1.0, 1.15);
      earFlap.position.set(sx * 0.126, -0.012, 0.014);
      earFlap.rotation.z = sx * 0.14;
      const earTie = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 8), leatherMat);
      earTie.position.set(sx * 0.135, -0.098, 0.008);
      ushankaGroup.add(earFlap, earTie);
    }
    ushankaGroup.add(uCrown, uFront, uFrontCap, cockadeBase, cockadeStar, uBack);
    ushankaGroup.visible = false;
    headCenter.add(ushankaGroup);

    // 6. Головной убор №4: советская кепка-восьмиклинка со швами и объёмным козырьком
    const capGroup = new THREE.Group();
    const capCrown = new THREE.Mesh(new THREE.SphereGeometry(0.124, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.48), helmetMat);
    capCrown.scale.set(1.0, 0.68, 1.18);
    capCrown.position.set(0, 0.045, -0.008);
    capCrown.rotation.x = -0.12;
    capCrown.castShadow = true;
    const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.116, 0.022, 24), leatherMat);
    capBand.position.set(0, 0.042, -0.004);
    const capButton = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.008, 14), helmetMat);
    capButton.position.set(0, 0.126, 0.008);
    const capBrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.172, 0.180, 0.012, 24, 1, false, Math.PI * 0.72, Math.PI * 0.56),
      helmetMat
    );
    capBrim.position.set(0, 0.044, -0.002);
    capBrim.rotation.x = 0.22;
    capGroup.add(capCrown, capBand, capButton, capBrim);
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
      const hipRest = new THREE.Vector3(sx * 0.115, hipBaseY - 0.018, hipZ);
      const kneeRest = isUral
        ? new THREE.Vector3(sx * 0.235, 0.712, 0.032)
        : (isMopedRider
          ? new THREE.Vector3(sx * 0.165, 0.665, -0.055)
          : new THREE.Vector3(sx * 0.175, 0.698, -0.064));
      const ankleRest = isUral
        ? new THREE.Vector3(sx * 0.258, 0.348, 0.182)
        : (isMopedRider
          ? new THREE.Vector3(sx * 0.188, 0.335, 0.030)
          : new THREE.Vector3(sx * 0.210, 0.362, 0.062));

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
    const tmpHandBack = new THREE.Vector3();
    const tmpHandUp = new THREE.Vector3();
    const tmpHandX = new THREE.Vector3();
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
      hipsGroup.position.set(hipsShiftX, hipBaseY + hipsShiftY, hipZ + hipsShiftZ);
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

    /** Animates the detached character walking, running, or jumping on foot. */
    function updateWalkPose(walkSpeed, walkPhase, verticalVel, isGrounded, headYaw, headPitch, dt) {
      idleClock += dt || 0.016;
      const spd = Math.max(0, walkSpeed || 0);
      const moveNorm = Math.min(1, spd / 2.2);
      const runNorm = Math.max(0, Math.min(1, (spd - 3.0) / 2.6));
      const grounded = isGrounded !== false;
      const breath = Math.sin(idleClock * 1.9);

      const ankleGroundY = 0.038;
      const bounceY = grounded
        ? Math.abs(Math.sin(walkPhase)) * (0.022 + 0.016 * runNorm) * moveNorm
        : 0;
      const hipBaseWalk = 0.778 - runNorm * 0.024 + bounceY - (!grounded ? 0.028 : 0);
      const hipSwayX = -Math.sin(walkPhase) * 0.014 * moveNorm;
      const hipRotY = Math.sin(walkPhase) * (0.08 + 0.06 * runNorm) * moveNorm;
      const hipRotZ = -Math.sin(walkPhase) * 0.026 * moveNorm;

      hipsGroup.position.set(hipSwayX, hipBaseWalk, 0);
      hipsGroup.rotation.set(0, hipRotY, hipRotZ, 'YXZ');

      const torsoFwdPitch = -0.025 - 0.14 * runNorm + (!grounded ? -0.08 : 0) + breath * 0.008 * (1 - moveNorm);
      torsoPivot.rotation.set(
        torsoFwdPitch,
        -Math.sin(walkPhase) * (0.10 + 0.06 * runNorm) * moveNorm,
        Math.sin(walkPhase) * 0.020 * moveNorm,
        'YXZ'
      );

      // Torso is nearly vertical when walking (vs -0.39 on bike), so compensate to keep gaze level.
      const clampedHeadYaw = Math.max(-1.25, Math.min(1.25, headYaw || 0));
      const clampedHeadPitch = Math.max(-0.55, Math.min(0.55, headPitch || 0));
      headGroup.rotation.set(
        0.025 + 0.10 * runNorm + clampedHeadPitch + breath * 0.008 * (1 - moveNorm),
        clampedHeadYaw * 0.72 + Math.sin(idleClock * 0.65) * 0.04 * (1 - moveNorm),
        0,
        'YXZ'
      );

      if (scarfGroup.visible) {
        const windNorm = Math.min(0.65, spd / 8.5);
        const freq = 4.2 + spd * 0.95;
        const amp = 0.025 + moveNorm * 0.07 + runNorm * 0.08;
        scarfTailA.rotation.set(0.95 * (1 - windNorm * 0.65) + Math.sin(idleClock * freq) * amp, -0.16, 0);
        scarfTailATip.rotation.set(0.26 + Math.sin(idleClock * freq - 1.1) * amp * 1.2, 0, 0);
        scarfTailB.rotation.set(1.04 * (1 - windNorm * 0.60) + Math.cos(idleClock * freq) * amp, -0.04, 0);
      }

      for (let i = 0; i < legSystems.length; i++) {
        const leg = legSystems[i];
        const zTwist = leg.sx * hipRotY * 0.11;
        tmpHip.set(leg.sx * 0.112 + hipSwayX, hipBaseWalk - 0.018, zTwist);

        const phaseLeg = walkPhase + (leg.sx === 1 ? Math.PI : 0);
        const strideAmp = moveNorm * (0.24 + runNorm * 0.14);
        const liftAmp = moveNorm * (0.082 + runNorm * 0.068);
        let strideZ = 0;
        let liftY = 0;
        let bootPitch = 0;

        if (!grounded) {
          strideZ = leg.sx * -0.09;
          liftY = 0.15 + (leg.sx === -1 ? 0.05 : 0) + Math.max(-0.04, Math.min(0.04, (verticalVel || 0) * 0.008));
          bootPitch = -0.18;
        } else {
          strideZ = -Math.sin(phaseLeg) * strideAmp;
          liftY = Math.max(0, Math.cos(phaseLeg)) * liftAmp;
          bootPitch = Math.sin(phaseLeg) * (0.18 * moveNorm + 0.14 * runNorm);
        }

        tmpAnkle.set(leg.sx * 0.106, ankleGroundY + liftY, strideZ);
        tmpLegPole.set(leg.sx * 0.16, 0.22, -0.96).normalize();
        solveLeg(leg, tmpHip, tmpAnkle, tmpLegPole);
        leg.bootPivot.rotation.set(bootPitch, leg.sx * -0.06, 0, 'YXZ');
      }

      hipsGroup.updateMatrix();
      torsoPivot.updateMatrix();
      tmpShoulderMat.multiplyMatrices(hipsGroup.matrix, torsoPivot.matrix);

      for (let i = 0; i < armSystems.length; i++) {
        const arm = armSystems[i];
        tmpShoulder.copy(arm.shoulderAnchor.position).applyMatrix4(tmpShoulderMat);

        const phaseArm = walkPhase + (arm.sx === -1 ? Math.PI : 0);
        const swingZ = !grounded
          ? -0.20 + arm.sx * 0.08
          : (-Math.sin(phaseArm) * moveNorm * (0.21 + runNorm * 0.15) - 0.02 * moveNorm);
        const swingFwdLift = Math.max(0, -swingZ) * (0.28 + 0.24 * runNorm);
        const runTuck = runNorm * 0.16;

        tmpGrip.set(
          tmpShoulder.x + arm.sx * (0.022 - 0.02 * runNorm),
          tmpShoulder.y - (0.638 - swingFwdLift - runTuck) + (!grounded ? 0.18 : 0),
          tmpShoulder.z - 0.035 + swingZ - runNorm * 0.09
        );

        tmpDir.copy(tmpGrip).sub(tmpShoulder);
        const rawDist = tmpDir.length();
        const maxReach = arm.upperLen + arm.foreLen - 0.008;
        const dist = Math.max(0.14, Math.min(maxReach, rawDist));
        tmpDir.divideScalar(Math.max(0.001, rawDist));

        const cosA = Math.max(-0.98, Math.min(0.98,
          (arm.upperLen * arm.upperLen + dist * dist - arm.foreLen * arm.foreLen) / (2 * arm.upperLen * dist)
        ));
        const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

        tmpPole.set(arm.sx * 0.52, -0.18, 0.83).normalize();
        const proj = tmpPole.dot(tmpDir);
        tmpOrtho.copy(tmpPole).addScaledVector(tmpDir, -proj);
        if (tmpOrtho.lengthSq() < 1e-5) {
          tmpOrtho.set(arm.sx * 0.4, 0, 0.9).normalize();
        } else {
          tmpOrtho.normalize();
        }

        tmpElbow.copy(tmpShoulder)
          .addScaledVector(tmpDir, arm.upperLen * cosA)
          .addScaledVector(tmpOrtho, arm.upperLen * sinA);

        orientLimbSegment(arm.upperArmPivot, tmpShoulder, tmpElbow);
        orientLimbSegment(arm.forearmPivot, tmpElbow, tmpGrip);

        arm.handGroup.position.copy(tmpGrip);
        tmpHandUp.copy(tmpElbow).sub(tmpGrip).normalize();
        tmpHandBack.set(arm.sx * 0.92, 0.14, 0.10);
        tmpHandBack.addScaledVector(tmpHandUp, -tmpHandBack.dot(tmpHandUp));
        if (tmpHandBack.lengthSq() < 1e-5) {
          tmpHandBack.set(arm.sx, 0, 0);
        } else {
          tmpHandBack.normalize();
        }
        tmpHandX.crossVectors(tmpHandBack, tmpHandUp).normalize();
        tmpHandBack.crossVectors(tmpHandUp, tmpHandX).normalize();
        tmpGripMat.makeBasis(tmpHandX, tmpHandBack, tmpHandUp);
        arm.handGroup.quaternion.setFromRotationMatrix(tmpGripMat);
      }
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
      fullfaceGroup,
      tankistGroup,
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
      updateWalkPose,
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
  function createSidecar(spec, paintMat, frameMat, chromeMat, seatMat, tireMat, alloyMat, rubberMat, wheelRadius, amberRightMat, textures, flapMat, mudOverlayMat, mudMeshes) {
    const sidecarGroup = new THREE.Group();
    sidecarGroup.position.set(0.78, 0, 0.16);

    const scChassis = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.38, 8), frameMat);
    scChassis.rotation.x = Math.PI / 2;
    scChassis.position.set(0.04, 0.28, 0.05);
    sidecarGroup.add(scChassis);

    // Точные стальные распорки рамы коляски со сварными муфтами (стык в стык с дуплексной рамой Урала!)
    sidecarGroup.add(
      createTubeSegment(new THREE.Vector3(-0.708, 0.315, -0.34), new THREE.Vector3(0.04, 0.28, -0.34), 0.024, frameMat, 8, true),
      createTubeSegment(new THREE.Vector3(-0.685, 0.35, 0.34), new THREE.Vector3(0.04, 0.28, 0.34), 0.024, frameMat, 8, true),
      createTubeSegment(new THREE.Vector3(-0.712, 0.55, -0.50), new THREE.Vector3(0.04, 0.30, -0.44), 0.019, frameMat, 8, true),
      createTubeSegment(new THREE.Vector3(-0.685, 0.70, 0.32), new THREE.Vector3(0.04, 0.32, 0.38), 0.019, frameMat, 8, true)
    );

    // Подножка коляски с двумя приварными кронштейнами прямо к раме люльки scChassis
    const stepArmF = createTubeSegment(new THREE.Vector3(0.04, 0.28, -0.36), new THREE.Vector3(0.35, 0.29, -0.36), 0.014, frameMat, 6);
    const stepArmR = createTubeSegment(new THREE.Vector3(0.04, 0.28, -0.08), new THREE.Vector3(0.35, 0.29, -0.08), 0.014, frameMat, 6);
    const stepTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8), frameMat);
    stepTube.rotation.x = Math.PI / 2;
    stepTube.position.set(0.35, 0.29, -0.22);
    const stepPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, 0.22), rubberMat);
    stepPlate.position.set(0.37, 0.31, -0.22);
    sidecarGroup.add(stepArmF, stepArmR, stepTube, stepPlate);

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

    // Хромированный багажник-подиум на крышке коляски и центральная гайка-барашек крепления ЗАПАСКИ
    const rackLoop = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.18, 0.68, 0.29),
          new THREE.Vector3(-0.18, 0.68, 0.66),
          new THREE.Vector3(0.18, 0.68, 0.66),
          new THREE.Vector3(0.18, 0.68, 0.29)
        ], true),
        20,
        0.009,
        6,
        true
      ),
      chromeMat
    );
    sidecarGroup.add(rackLoop);
    for (const [rx, rz] of [[-0.17, 0.32], [0.17, 0.32], [-0.17, 0.63], [0.17, 0.63]]) {
      sidecarGroup.add(createTubeSegment(new THREE.Vector3(rx, 0.60, rz), new THREE.Vector3(rx, 0.68, rz), 0.0085, chromeMat, 6));
    }
    const spareBolt = createTubeSegment(new THREE.Vector3(0, 0.60, 0.48), new THREE.Vector3(0, 0.80, 0.48), 0.014, chromeMat, 8);
    sidecarGroup.add(spareBolt);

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
    spareWheel.position.set(0, 0.745, 0.48);
    sidecarGroup.add(spareWheel);

    // Глубокое сводчатое зелёное крыло колеса коляски + подпорки + брызговик + габаритный огонь (фото 2)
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

    sidecarGroup.add(
      createTubeSegment(new THREE.Vector3(0.04, 0.28, 0.20), new THREE.Vector3(0.42, 0.34, 0.20), 0.014, frameMat, 6),
      createTubeSegment(new THREE.Vector3(0.38, wheelRadius, 0.32), new THREE.Vector3(0.38, wheelRadius + 0.26, 0.58), 0.0075, frameMat, 6)
    );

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

    // Двухсекционный оранжево-белый фонарь и задний стоп-габарит (сидят вплотную на дуге крыла коляски)
    const fenderLightHousing = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.064, 0.105), paintMat);
    fenderLightHousing.position.set(0.45, wheelRadius + 0.35, 0.14);
    const frontWhiteLens = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.052, 0.025), new THREE.MeshStandardMaterial({
      color: 0xf4f2e8, emissive: 0xffe9b5, emissiveIntensity: 0.45
    }));
    frontWhiteLens.position.set(0.45, wheelRadius + 0.35, 0.084);
    const sideAmberLens = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.052, 0.082), amberRightMat);
    sideAmberLens.position.set(0.492, wheelRadius + 0.35, 0.14);
    sidecarGroup.add(fenderLightHousing, frontWhiteLens, sideAmberLens);

    const scRearLightBase = new THREE.Mesh(new THREE.BoxGeometry(0.070, 0.056, 0.048), frameMat);
    scRearLightBase.position.set(0.45, wheelRadius + 0.20, 0.642);
    scRearLightBase.rotation.x = 0.92;
    const scRearLight = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.044, 0.036), new THREE.MeshStandardMaterial({
      color: 0xcc221a, emissive: 0x770804, emissiveIntensity: 0.7
    }));
    scRearLight.position.set(0.45, wheelRadius + 0.21, 0.654);
    scRearLight.rotation.x = 0.92;
    sidecarGroup.add(scRearLightBase, scRearLight);

    const sidecarWheel = createWheel(
      wheelRadius,
      0.125,
      frameMat,
      chromeMat,
      tireMat,
      alloyMat,
      frameMat,
      { bigDrum: true, mudOverlayMat, mudCollector: mudMeshes }
    );
    sidecarWheel.position.set(0.45, wheelRadius, 0.32);
    sidecarGroup.add(sidecarWheel);

    return { sidecarGroup, sidecarWheel, scFlapObj };
  }

  /**
   * Builds the one-piece tubular crash-bar guard for mopeds (wrap-around side
   * wings with horizontal crossbars, central lower U-cradle, top neck bracket, and lower tabs).
   */
  function createMopedCrashBars(barMat, opts) {
    const o = opts || {};
    const sx = o.scaleX || 1;
    const sy = o.scaleY || 1;
    const sz = o.scaleZ || 1;
    const g = new THREE.Group();
    g.position.set(0, o.posY !== undefined ? o.posY : 0.435, o.posZ !== undefined ? o.posZ : -0.305);
    g.rotation.x = o.rotX !== undefined ? o.rotX : 0.14;

    const rMain = o.tubeR || 0.0115;
    const pt = (x, y, z) => new THREE.Vector3(x * sx, y * sy, z * sz);

    const outerPts = [
      pt(-0.082, -0.118, 0.016),
      pt(-0.150, -0.125, 0.036),
      pt(-0.212, -0.105, 0.056),
      pt(-0.238, -0.030, 0.065),
      pt(-0.236,  0.075, 0.056),
      pt(-0.205,  0.142, 0.032),
      pt(-0.145,  0.155, 0.010),
      pt(-0.065,  0.160, 0.000),
      pt( 0.000,  0.162, 0.000),
      pt( 0.065,  0.160, 0.000),
      pt( 0.145,  0.155, 0.010),
      pt( 0.205,  0.142, 0.032),
      pt( 0.236,  0.075, 0.056),
      pt( 0.238, -0.030, 0.065),
      pt( 0.212, -0.105, 0.056),
      pt( 0.150, -0.125, 0.036),
      pt( 0.082, -0.118, 0.016)
    ];
    const outerPipe = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outerPts, false, 'catmullrom', 0.42), 68, rMain, 12, false),
      barMat
    );
    outerPipe.castShadow = true;
    g.add(outerPipe);

    const innerUPts = [
      pt(-0.102,  0.158, 0.004),
      pt(-0.092,  0.018, 0.010),
      pt(-0.082, -0.118, 0.016),
      pt(-0.074, -0.165, 0.024),
      pt(-0.042, -0.190, 0.028),
      pt( 0.000, -0.194, 0.030),
      pt( 0.042, -0.190, 0.028),
      pt( 0.074, -0.165, 0.024),
      pt( 0.082, -0.118, 0.016),
      pt( 0.092,  0.018, 0.010),
      pt( 0.102,  0.158, 0.004)
    ];
    const innerUPipe = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(innerUPts, false, 'catmullrom', 0.36), 44, rMain, 12, false),
      barMat
    );
    innerUPipe.castShadow = true;
    g.add(innerUPipe);

    for (const side of [-1, 1]) {
      const midBar = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            pt(side * 0.092, 0.016, 0.010),
            pt(side * 0.168, 0.024, 0.038),
            pt(side * 0.236, 0.030, 0.060)
          ]),
          14,
          rMain * 0.87,
          10,
          false
        ),
        barMat
      );
      midBar.castShadow = true;
      g.add(midBar);

      for (const [wx, wy, wz] of [
        [side * 0.102, 0.158, 0.004],
        [side * 0.082, -0.118, 0.016],
        [side * 0.092, 0.016, 0.010],
        [side * 0.236, 0.030, 0.060]
      ]) {
        const weld = new THREE.Mesh(new THREE.SphereGeometry(rMain * 1.08, 10, 8), barMat);
        weld.position.set(wx * sx, wy * sy, wz * sz);
        g.add(weld);
      }

      const botTab = new THREE.Mesh(new THREE.BoxGeometry(0.012 * sx, 0.004, 0.115 * sz), barMat);
      botTab.position.set(side * 0.036 * sx, -0.160 * sy, 0.078 * sz);
      botTab.rotation.x = -0.62;
      g.add(botTab);
    }

    const topSleeve = new THREE.Mesh(new THREE.CylinderGeometry(rMain * 1.15, rMain * 1.15, 0.036 * sx, 12), barMat);
    topSleeve.rotation.z = Math.PI / 2;
    topSleeve.position.set(0, 0.162 * sy, 0);
    const topBracket = new THREE.Mesh(new THREE.BoxGeometry(0.034 * sx, 0.092 * sy, 0.008), barMat);
    const revTilt = g.rotation.x < 0;
    topBracket.position.set(0, 0.204 * sy, (revTilt ? 0.026 : -0.028) * sz);
    topBracket.rotation.x = revTilt ? 0.46 : -0.62;
    g.add(topSleeve, topBracket);

    return g;
  }

  /** Shared 7-segment red LED gear indicator (0 for neutral, 1..4 for gears). */
  function createDigitalGearDisplay(width, height) {
    const cvs = document.createElement('canvas');
    cvs.width = 96;
    cvs.height = 128;
    const ctx = cvs.getContext('2d');
    const tex = new THREE.CanvasTexture(cvs);
    tex.encoding = THREE.sRGBEncoding;

    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color(0xff3824),
      emissiveIntensity: 1.9,
      roughness: 0.25,
      metalness: 0.1,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
    mesh.rotation.x = -Math.PI / 2;

    // Семисегментная карта: [a(top), b(tr), c(br), d(bot), e(bl), f(tl), g(mid)]
    const SEG_MAP = {
      '0': [1, 1, 1, 1, 1, 1, 0],
      '1': [0, 1, 1, 0, 0, 0, 0],
      '2': [1, 1, 0, 1, 1, 0, 1],
      '3': [1, 1, 1, 1, 0, 0, 1],
      '4': [0, 1, 1, 0, 0, 1, 1],
      '5': [1, 0, 1, 1, 0, 1, 1],
      'R': [1, 1, 0, 0, 1, 1, 1]
    };
    const segRects = [
      [22, 16, 52, 12],
      [70, 24, 12, 36],
      [70, 68, 12, 36],
      [22, 100, 52, 12],
      [14, 68, 12, 36],
      [14, 24, 12, 36],
      [22, 58, 52, 12]
    ];

    let lastKey = null;
    function update(gear, bright, powered) {
      const isOn = powered !== false;
      const gNum = Number(gear || 0);
      const ch = isOn
        ? (gNum === 0 ? '0' : (gNum < 0 ? 'R' : String(Math.min(5, Math.max(1, Math.round(gNum))))))
        : 'OFF';
      const key = ch + '|' + (bright ? 1 : 0);
      mat.emissiveIntensity = isOn ? (bright ? 2.1 : 1.15) : 0.0;
      if (key === lastKey) return;
      lastKey = key;

      ctx.fillStyle = '#08090c';
      ctx.fillRect(0, 0, 96, 128);
      const mask = isOn ? (SEG_MAP[ch] || SEG_MAP['0']) : [0, 0, 0, 0, 0, 0, 0];
      for (let i = 0; i < 7; i++) {
        const [rx, ry, rw, rh] = segRects[i];
        const on = !!mask[i];
        ctx.fillStyle = on ? '#ff2918' : (isOn ? 'rgba(72, 14, 12, 0.28)' : 'rgba(42, 10, 10, 0.16)');
        ctx.fillRect(rx, ry, rw, rh);
        if (on) {
          ctx.fillStyle = '#ff7266';
          ctx.fillRect(rx + 2, ry + 2, Math.max(2, rw - 4), Math.max(2, rh - 4));
        }
      }
      tex.needsUpdate = true;
    }

    update(0, false, false);
    return { mesh, update };
  }

  /** Animated 3D ignition key + generous invisible raycast click target. */
  function createIgnitionKeyGroup(chromeMat, darkMat) {
    const group = new THREE.Group();
    const pivot = new THREE.Group();
    group.add(pivot);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.0014, 0.011, 0.0056), chromeMat);
    blade.position.y = 0.0025;
    const fob = new THREE.Mesh(new THREE.BoxGeometry(0.0036, 0.013, 0.0155), darkMat);
    fob.position.y = 0.013;
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd6b04b, roughness: 0.25, metalness: 0.8 });
    const fobTag = new THREE.Mesh(new THREE.BoxGeometry(0.0040, 0.005, 0.006), brassMat);
    fobTag.position.y = 0.0135;
    const keyRing = new THREE.Mesh(new THREE.TorusGeometry(0.0058, 0.0011, 6, 14), brassMat);
    keyRing.position.set(0.0015, 0.0215, 0.0055);
    keyRing.rotation.set(0.35, 0.25, 0);
    pivot.add(blade, fob, fobTag, keyRing);

    const hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.036, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
    );
    hitMesh.position.y = 0.012;
    hitMesh.userData.isIgnitionLock = true;
    group.add(hitMesh);

    return { group, pivot, hitMesh };
  }

  /** Sculpted tapered gauge needle with counterweight tail and two-piece center hub cap. */
  function createGaugeNeedle(length, width, needleMat, collarMat, capMat) {
    const pivot = new THREE.Group();
    const halfW = width * 0.5;
    const tipHalf = Math.max(0.00022, width * 0.08);
    const tailL = length * 0.27;
    const tailFlare = width * 0.72;
    const tailEnd = width * 0.46;

    const shape = new THREE.Shape();
    shape.moveTo(-tipHalf, length);
    shape.lineTo(tipHalf, length);
    shape.lineTo(halfW, 0.002);
    shape.lineTo(halfW * 1.05, -0.0025);
    shape.lineTo(tailFlare, -tailL * 0.82);
    shape.lineTo(tailEnd, -tailL);
    shape.lineTo(-tailEnd, -tailL);
    shape.lineTo(-tailFlare, -tailL * 0.82);
    shape.lineTo(-halfW * 1.05, -0.0025);
    shape.lineTo(-halfW, 0.002);
    shape.closePath();

    const bladeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.0010, bevelEnabled: false });
    const blade = new THREE.Mesh(bladeGeo, needleMat);

    const outerHub = new THREE.Mesh(
      new THREE.CylinderGeometry(width * 1.48, width * 1.58, 0.0018, 16),
      collarMat
    );
    outerHub.rotation.x = Math.PI / 2;
    outerHub.position.z = 0.0007;

    const centerCap = new THREE.Mesh(
      new THREE.CylinderGeometry(width * 0.72, width * 0.78, 0.0024, 14),
      capMat || collarMat
    );
    centerCap.rotation.x = Math.PI / 2;
    centerCap.position.z = 0.0010;

    pivot.add(blade, outerHub, centerCap);
    return pivot;
  }

  /** Extruded directional turn-signal arrow mesh (dir = -1 left, +1 right) lying in XZ plane. */
  function createTurnArrowMesh(dir, mat, scale) {
    const s = scale || 1;
    const w = 0.0086 * s;
    const h = 0.0068 * s;
    const shape = new THREE.Shape();
    shape.moveTo(w * 0.50, 0);
    shape.lineTo(w * 0.02, h * 0.50);
    shape.lineTo(w * 0.02, h * 0.22);
    shape.lineTo(-w * 0.50, h * 0.22);
    shape.lineTo(-w * 0.50, -h * 0.22);
    shape.lineTo(w * 0.02, -h * 0.22);
    shape.lineTo(w * 0.02, -h * 0.50);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.0012, bevelEnabled: false });
    geo.translate(0, 0, -0.0006);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.z = dir < 0 ? Math.PI : 0;

    const holder = new THREE.Group();
    holder.rotation.x = -Math.PI / 2;
    holder.add(mesh);
    return holder;
  }

  /** High-resolution ISO blue high-beam lamp icon (D reflector + 5 rays). */
  function createHighBeamIconMaterial() {
    const cvs = document.createElement('canvas');
    cvs.width = 96;
    cvs.height = 64;
    const ctx = cvs.getContext('2d');
    ctx.fillStyle = '#0c121b';
    ctx.fillRect(0, 0, 96, 64);

    ctx.fillStyle = '#40a6ff';
    ctx.strokeStyle = '#40a6ff';
    // Пять горизонтальных лучей слева
    for (let i = 0; i < 5; i++) {
      const y = 14 + i * 9;
      ctx.fillRect(10, y - 2.2, 26, 4.4);
    }
    // Рефлектор фары D справа
    ctx.beginPath();
    ctx.arc(54, 32, 18, -Math.PI * 0.5, Math.PI * 0.5, false);
    ctx.lineTo(48, 50);
    ctx.quadraticCurveTo(43, 32, 48, 14);
    ctx.closePath();
    ctx.fill();

    const tex = new THREE.CanvasTexture(cvs);
    tex.encoding = THREE.sRGBEncoding;
    return new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color(0x3b9eff),
      emissiveIntensity: 0.14,
      roughness: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
  }

  /** Chrome-ringed jewel indicator lamp for classic motorcycle dials. */
  function createJewelLampMesh(radius, bulbMat, bezelMat) {
    const grp = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.28, 8, 16), bezelMat);
    const bulb = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.84, 14), bulbMat);
    bulb.position.z = 0.0002;
    grp.add(ring, bulb);
    return grp;
  }

  /** Builds the Delta Farmer (chrome twin pods) or Alpha RX (matte-black monoblock) instrument cluster. */
  function createMopedInstrumentConsole(spec, textures, chromeMat, glassLensMat) {
    const isAlpha = spec.id === 'alpha';
    const consoleGroup = new THREE.Group();
    const darkPlasticMat = new THREE.MeshStandardMaterial({
      color: 0x16181c,
      roughness: isAlpha ? 0.56 : 0.42,
      metalness: 0.12
    });
    darkPlasticMat.color.convertSRGBToLinear();
    const rimRingMat = new THREE.MeshStandardMaterial({
      color: 0x16181c,
      roughness: 0.54,
      metalness: 0.12,
      side: THREE.DoubleSide
    });
    rimRingMat.color.convertSRGBToLinear();
    const innerHubMat = new THREE.MeshStandardMaterial({ color: 0x0e1013, roughness: 0.42, metalness: 0.12 });
    innerHubMat.color.convertSRGBToLinear();
    const bracketMat = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.40, metalness: 0.48 });
    bracketMat.color.convertSRGBToLinear();
    const needleMat = new THREE.MeshBasicMaterial({ color: isAlpha ? 0xe62920 : 0xf4f6f8 });
    const dialMaterials = [];

    const dialSep = isAlpha ? 0.060 : 0.066;
    const dialZ = isAlpha ? -0.006 : -0.002;
    const podOuterR = isAlpha ? 0.047 : 0.044;
    const zeroRot = isAlpha ? (0.50 * Math.PI) : (0.66 * Math.PI);
    const sweepRot = isAlpha ? (1.20 * Math.PI) : (1.32 * Math.PI);
    const dialFaceY = isAlpha ? 0.024 : 0.025;

    let speedNeedlePivot = null;
    let rpmNeedlePivot = null;
    let rpmDialHolder = null;

    // 1. Два циферблата: спидометр слева и тахометр справа (корпус глубоко под циферблатом, стрелка 3D с противовесом)
    for (const cfg of [{ type: 'speed', x: -dialSep }, { type: 'rpm', x: dialSep }]) {
      const pod = new THREE.Group();
      pod.position.set(cfg.x, 0, dialZ);
      consoleGroup.add(pod);

      const cup = new THREE.Mesh(new THREE.CylinderGeometry(podOuterR, podOuterR * 0.86, 0.044, 24), darkPlasticMat);
      cup.position.y = dialFaceY - 0.026;
      pod.add(cup);

      if (isAlpha) {
        const cowlWall = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.014, 24, 1, true), rimRingMat);
        cowlWall.position.y = dialFaceY + 0.004;
        const cowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.0438, 0.0048, 8, 24), darkPlasticMat);
        cowlRim.rotation.x = Math.PI / 2;
        cowlRim.position.y = dialFaceY + 0.009;
        pod.add(cowlWall, cowlRim);
      } else {
        const chromeCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.009, 24, 1, true), chromeMat);
        chromeCollar.position.y = dialFaceY + 0.002;
        const chromeBezel = new THREE.Mesh(new THREE.TorusGeometry(0.0432, 0.0038, 8, 24), chromeMat);
        chromeBezel.rotation.x = Math.PI / 2;
        chromeBezel.position.y = dialFaceY + 0.005;
        pod.add(chromeCollar, chromeBezel);
      }

      const dialHolder = new THREE.Group();
      dialHolder.position.set(0, dialFaceY, 0);
      dialHolder.rotation.x = -Math.PI / 2;
      pod.add(dialHolder);

      const dTex = textures.createDialFaceTexture(cfg.type, spec);
      const dMat = new THREE.MeshStandardMaterial({
        map: dTex,
        emissiveMap: dTex,
        emissive: new THREE.Color(0xfff1d0),
        emissiveIntensity: 0.42,
        roughness: 0.55,
        metalness: 0.05,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1
      });
      dialMaterials.push(dMat);

      dialHolder.add(new THREE.Mesh(new THREE.CircleGeometry(0.0405, 28), dMat));

      const needlePivot = createGaugeNeedle(
        0.0345,
        isAlpha ? 0.0036 : 0.0030,
        needleMat,
        innerHubMat,
        chromeMat
      );
      needlePivot.position.z = 0.0024;
      needlePivot.rotation.z = zeroRot;
      dialHolder.add(needlePivot);

      const glassLens = new THREE.Mesh(new THREE.CircleGeometry(0.0405, 24), glassLensMat);
      glassLens.position.z = 0.0054;
      glassLens.renderOrder = 2;
      dialHolder.add(glassLens);

      if (cfg.type === 'speed') speedNeedlePivot = needlePivot;
      else {
        rpmNeedlePivot = needlePivot;
        rpmDialHolder = dialHolder;
      }
    }

    // Левая боковая ручка сброса суточного одометра (как на обоих фото)
    const resetKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.0044, 0.0038, 0.014, 10), darkPlasticMat);
    resetKnob.rotation.z = Math.PI / 2;
    resetKnob.position.set(-dialSep - podOuterR - 0.006, 0.002, dialZ + 0.010);
    consoleGroup.add(resetKnob);

    // 2. Центральный блок индикаторов, замок зажигания и крепёжные «уши»
    const turnLeftMat = new THREE.MeshStandardMaterial({
      color: 0x1a3824,
      emissive: 0x3bf56c,
      emissiveIntensity: 0.08,
      roughness: 0.32
    });
    const turnRightMat = turnLeftMat.clone();
    const gearDisplay = createDigitalGearDisplay(isAlpha ? 0.014 : 0.010, isAlpha ? 0.019 : 0.0132);
    let neutralBulbMat = null;
    const highBeamBulbMat = createHighBeamIconMaterial();
    let ignKeyObj = null;

    if (isAlpha) {
      // Цельнолитая чёрная матовая консоль Alpha RX: мост утоплен ниже циферблатов (y=0.0180) и не пересекает их (x<=±0.0255)
      const bridgeShape = new THREE.Shape();
      bridgeShape.moveTo(-0.0235, 0.034);
      bridgeShape.lineTo(0.0235, 0.034);
      bridgeShape.lineTo(0.0255, -0.022);
      bridgeShape.lineTo(0.0225, -0.056);
      bridgeShape.lineTo(-0.0225, -0.056);
      bridgeShape.lineTo(-0.0255, -0.022);
      bridgeShape.closePath();
      const bridgeGeo = new THREE.ExtrudeGeometry(bridgeShape, {
        depth: 0.034,
        bevelEnabled: true,
        bevelThickness: 0.0025,
        bevelSize: 0.0020,
        bevelSegments: 2
      });
      bridgeGeo.translate(0, 0, -0.017);
      bridgeGeo.rotateX(-Math.PI / 2);
      const bridgeMesh = new THREE.Mesh(bridgeGeo, darkPlasticMat);
      bridgeMesh.position.y = -0.0015;
      consoleGroup.add(bridgeMesh);

      // Верхнее трапециевидное окошко с рельефными стрелками поворотников (чистое разделение по Y)
      const sigWin = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.0028, 0.0185), new THREE.MeshStandardMaterial({
        color: 0x0b1610, roughness: 0.25, metalness: 0.2
      }));
      sigWin.position.set(0, 0.0195, -0.020);
      consoleGroup.add(sigWin);
      for (const sx of [-1, 1]) {
        const arr = createTurnArrowMesh(sx, sx < 0 ? turnLeftMat : turnRightMat, 0.92);
        arr.position.set(sx * 0.0068, 0.0226, -0.020);
        consoleGroup.add(arr);
      }

      // Среднее прямоугольное окошко красного цифрового индикатора передач (0 = нейтраль, 1..4)
      const gearWin = new THREE.Mesh(new THREE.BoxGeometry(0.019, 0.0028, 0.0235), innerHubMat);
      gearWin.position.set(0, 0.0195, 0.008);
      gearDisplay.mesh.position.set(0, 0.0228, 0.008);
      consoleGroup.add(gearWin, gearDisplay.mesh);

      // Динамический значок дальнего света в правом нижнем секторе тахометра Alpha RX
      if (rpmDialHolder) {
        const hbTile = new THREE.Mesh(new THREE.PlaneGeometry(0.0092, 0.0062), highBeamBulbMat);
        hbTile.position.set(0.0145, -0.0190, 0.0013);
        rpmDialHolder.add(hbTile);
      }

      // Выступающий круглый замок зажигания внизу по центру + поворотный 3D-ключ
      const ignCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.017, 0.008, 18), darkPlasticMat);
      ignCollar.position.set(0, 0.0205, 0.044);
      const ignCore = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.009, 16), chromeMat);
      ignCore.position.set(0, 0.0218, 0.044);
      const keySlot = new THREE.Mesh(new THREE.BoxGeometry(0.0020, 0.0095, 0.0085), innerHubMat);
      keySlot.position.set(0, 0.0230, 0.044);
      ignKeyObj = createIgnitionKeyGroup(chromeMat, darkPlasticMat);
      ignKeyObj.group.position.set(0, 0.0245, 0.044);
      consoleGroup.add(ignCollar, ignCore, keySlot, ignKeyObj.group);

      // Нижний раздвоенный стальной кронштейн с двумя кольцами болтов
      const apronBar = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.006, 0.020), bracketMat);
      apronBar.position.set(0, -0.016, 0.062);
      consoleGroup.add(apronBar);
      for (const sx of [-1, 1]) {
        const earLeg = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.005, 0.026), bracketMat);
        earLeg.position.set(sx * 0.020, -0.022, 0.072);
        earLeg.rotation.x = -0.35;
        const earRing = new THREE.Mesh(new THREE.TorusGeometry(0.0075, 0.0032, 6, 14), bracketMat);
        earRing.rotation.x = Math.PI / 2 - 0.35;
        earRing.position.set(sx * 0.020, -0.027, 0.084);
        consoleGroup.add(earLeg, earRing);
      }
    } else {
      // Дельта Farmer (фото 1): центральная башня сужена (x<=±0.024) и утоплена ниже циферблатов (y=0.0205)
      const towerShape = new THREE.Shape();
      towerShape.moveTo(-0.0215, 0.046);
      towerShape.lineTo(0.0215, 0.046);
      towerShape.lineTo(0.0225, 0.028);
      towerShape.lineTo(0.0220, -0.046);
      towerShape.lineTo(-0.0220, -0.046);
      towerShape.lineTo(-0.0225, 0.028);
      towerShape.closePath();
      const towerGeo = new THREE.ExtrudeGeometry(towerShape, {
        depth: 0.034,
        bevelEnabled: true,
        bevelThickness: 0.0025,
        bevelSize: 0.0015,
        bevelSegments: 2
      });
      towerGeo.translate(0, 0, -0.017);
      towerGeo.rotateX(-Math.PI / 2);
      const towerMesh = new THREE.Mesh(towerGeo, darkPlasticMat);
      towerMesh.position.y = 0.0010;
      consoleGroup.add(towerMesh);

      const topEyebrow = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.005, 0.015), darkPlasticMat);
      topEyebrow.position.set(0, 0.0215, -0.0365);
      consoleGroup.add(topEyebrow);

      // Белая трапециевидная окантовка панели индикаторов + объёмные стрелки поворотников + иконка дальнего света + цифровой индикатор передач
      const cCvs = document.createElement('canvas');
      cCvs.width = 256;
      cCvs.height = 256;
      const cCtx = cCvs.getContext('2d');
      cCtx.fillStyle = '#14161a';
      cCtx.fillRect(0, 0, 256, 256);
      cCtx.strokeStyle = '#eef2f6';
      cCtx.lineWidth = 7;
      cCtx.beginPath();
      cCtx.moveTo(24, 16);
      cCtx.lineTo(232, 16);
      cCtx.lineTo(192, 236);
      cCtx.lineTo(64, 236);
      cCtx.closePath();
      cCtx.stroke();
      const cTex = new THREE.CanvasTexture(cCvs);
      cTex.encoding = THREE.sRGBEncoding;
      const facePlane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.039, 0.042),
        new THREE.MeshStandardMaterial({
          map: cTex,
          roughness: 0.4,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1
        })
      );
      facePlane.rotation.x = -Math.PI / 2;
      facePlane.position.set(0, 0.0222, -0.002);
      consoleGroup.add(facePlane);

      for (const sx of [-1, 1]) {
        const arr = createTurnArrowMesh(sx, sx < 0 ? turnLeftMat : turnRightMat, 0.90);
        arr.position.set(sx * 0.0092, 0.0242, -0.0145);
        consoleGroup.add(arr);
      }
      const hbIcon = new THREE.Mesh(new THREE.PlaneGeometry(0.0094, 0.0062), highBeamBulbMat);
      hbIcon.rotation.x = -Math.PI / 2;
      hbIcon.position.set(0, 0.0238, -0.0065);
      consoleGroup.add(hbIcon);

      const gearWin = new THREE.Mesh(new THREE.BoxGeometry(0.0135, 0.0024, 0.0155), innerHubMat);
      gearWin.position.set(0, 0.0234, 0.0065);
      gearDisplay.mesh.position.set(0, 0.0260, 0.0065);
      consoleGroup.add(gearWin, gearDisplay.mesh);

      // Круглый замок зажигания со светлым металлическим центром (фото 1) + поворотный 3D-ключ
      const ignOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.0145, 0.0155, 0.005, 16), innerHubMat);
      ignOuter.position.set(0, 0.0218, 0.032);
      const ignCore = new THREE.Mesh(new THREE.CylinderGeometry(0.0092, 0.0092, 0.006, 16), chromeMat);
      ignCore.position.set(0, 0.0228, 0.032);
      const keySlot = new THREE.Mesh(new THREE.BoxGeometry(0.0018, 0.007, 0.0078), innerHubMat);
      keySlot.position.set(0, 0.0240, 0.032);
      ignKeyObj = createIgnitionKeyGroup(chromeMat, darkPlasticMat);
      ignKeyObj.group.position.set(0, 0.0248, 0.032);
      consoleGroup.add(ignOuter, ignCore, keySlot, ignKeyObj.group);

      // Два нижних изогнутых чёрных кронштейна с отверстиями (фото 1)
      for (const sx of [-1, 1]) {
        const earLeg = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.005, 0.034), bracketMat);
        earLeg.position.set(sx * 0.022, -0.020, 0.056);
        earLeg.rotation.set(-0.35, sx * -0.18, 0);
        const earRing = new THREE.Mesh(new THREE.TorusGeometry(0.0075, 0.0032, 6, 14), bracketMat);
        earRing.rotation.x = Math.PI / 2 - 0.35;
        earRing.position.set(sx * 0.026, -0.028, 0.072);
        consoleGroup.add(earLeg, earRing);
      }
    }

    return {
      group: consoleGroup,
      speedNeedlePivot,
      rpmNeedlePivot,
      neutralBulbMat,
      highBeamBulbMat,
      turnLeftMat,
      turnRightMat,
      gearDisplay,
      ignKeyPivot: ignKeyObj ? ignKeyObj.pivot : null,
      ignitionHitTarget: ignKeyObj ? ignKeyObj.hitMesh : null,
      dialMaterials,
      zeroRot,
      sweepRot
    };
  }

  function buildBikeMesh(spec, textures) {
    const root = new THREE.Group();
    const chassis = new THREE.Group();
    root.add(chassis);

    const paintMat = new THREE.MeshStandardMaterial({ color: spec.tankColor, roughness: spec.isMoped ? 0.18 : 0.16, metalness: 0.18 });
    const frameMat = new THREE.MeshStandardMaterial({ color: spec.frameColor, roughness: 0.44, metalness: 0.36 });
    if (spec.isMoped) {
      paintMat.color.convertSRGBToLinear();
      frameMat.color.convertSRGBToLinear();
    }
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xeaf0f6, roughness: 0.12, metalness: 0.70 });
    const spokeMat = chromeMat.clone();
    const exhaustChromeMat = chromeMat.clone();
    const lowerChromeMat = chromeMat.clone();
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
    const knobbyTires = [];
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
    const turnLeftMat = new THREE.MeshStandardMaterial({
      color: 0xd97d10,
      emissive: 0xff8a00,
      emissiveIntensity: 0.14,
      roughness: 0.22
    });
    const turnRightMat = new THREE.MeshStandardMaterial({
      color: 0xd97d10,
      emissive: 0xff8a00,
      emissiveIntensity: 0.14,
      roughness: 0.22
    });

    const isMoped = !!spec.isMoped;
    const isAlpha = spec.id === 'alpha';
    const isFarmer = spec.id === 'farmer';
    const isPilot = spec.id === 'pilot';
    const squareSignals = (isFarmer || isPilot);
    const wheelRadius = spec.wheelRadius || 0.34;
    const rearZ = isMoped ? 0.625 : 0.74;
    const forkOriginY = (isAlpha || isFarmer) ? 0.650 : (isMoped ? 0.75 : 0.78);
    const forkOriginZ = isMoped ? -0.50 : -0.52;
    const frontWheelLocal = new THREE.Vector3(0, wheelRadius - forkOriginY, isMoped ? -0.14 : -0.17);
    const rake = Math.atan2(0.06 - frontWheelLocal.z, 0.19 - frontWheelLocal.y);
    const topClampFrac = 0.02;
    const botClampFrac = (isAlpha || isFarmer) ? 0.33 : 0.36;
    const topClampY = forkOriginY + 0.19 + (frontWheelLocal.y - 0.19) * topClampFrac;
    const topClampZ = forkOriginZ + 0.06 + (frontWheelLocal.z - 0.06) * topClampFrac;
    const botClampY = forkOriginY + 0.19 + (frontWheelLocal.y - 0.19) * botClampFrac;
    const botClampZ = forkOriginZ + 0.06 + (frontWheelLocal.z - 0.06) * botClampFrac;
    const stemOffsetZ = 0.018;
    const headTopPos = new THREE.Vector3(0, topClampY, topClampZ + stemOffsetZ);
    const headBotPos = new THREE.Vector3(0, botClampY, botClampZ + stemOffsetZ);
    const headMidPos = headTopPos.clone().add(headBotPos).multiplyScalar(0.5);
    const headTubeLen = Math.max(0.16, headTopPos.distanceTo(headBotPos) - 0.006);
    const rimMat = (spec.rimBlack ? frameMat : chromeMat).clone();
    const castWheelMat = (isAlpha ? frameMat : rimMat).clone();
    const baseRimHex = rimMat.color.getHex();
    const baseRimRough = rimMat.roughness;
    let currentRimHex = spec.rimBlack ? '#16181c' : '#eaf0f6';

    // 1. Задний маятник, колесо и подвижные гидравлические амортизаторы
    const swingPivotPos = new THREE.Vector3(0, isMoped ? 0.31 : 0.35, isMoped ? 0.12 : 0.14);
    const rearSwingarmPivot = new THREE.Group();
    rearSwingarmPivot.position.copy(swingPivotPos);
    chassis.add(rearSwingarmPivot);

    const rearWheel = createWheel(wheelRadius, isMoped ? 0.094 : 0.125, rimMat, spokeMat, tireMat, alloyMat, frameMat, {
      isRear: true,
      bigDrum: !spec.hasFrontDisc && !isMoped,
      castSpokes: spec.castSpokes || null,
      castWheelMat,
      mudOverlayMat,
      mudCollector: mudMeshes,
      knobbyCollector: knobbyTires
    });
    rearWheel.position.set(0, wheelRadius - swingPivotPos.y, rearZ - swingPivotPos.z);
    rearSwingarmPivot.add(rearWheel);

    // 2. Трубчатая рама (рулевая колонка строго соосна траверсам и перьям вилки под углом rake!)
    const headTube = new THREE.Mesh(
      new THREE.CylinderGeometry(isMoped ? 0.032 : 0.038, isMoped ? 0.032 : 0.038, headTubeLen, 12),
      isFarmer ? paintMat : frameMat
    );
    headTube.rotation.x = rake;
    headTube.position.copy(headMidPos);
    headTube.castShadow = true;
    chassis.add(headTube);

    if (isAlpha) {
      const backbone = createTubeSegment(
        new THREE.Vector3(0, 0.742, -0.458),
        new THREE.Vector3(0, 0.680, 0.120),
        0.025,
        frameMat,
        10
      );
      chassis.add(backbone);

      // Косынка-усиление рулевой колонки: повторяет наклон опустившейся колонки и уходит прямо внутрь передней части бака
      const gShape = new THREE.Shape();
      gShape.moveTo(-0.486, 0.665);
      gShape.lineTo(-0.436, 0.805);
      gShape.lineTo(-0.398, 0.752);
      gShape.lineTo(-0.375, 0.705);
      gShape.closePath();
      const gussetGeo = new THREE.ExtrudeGeometry(gShape, { depth: 0.044, bevelEnabled: false });
      gussetGeo.translate(0, 0, -0.022);
      gussetGeo.rotateY(-Math.PI / 2);
      const neckGusset = new THREE.Mesh(gussetGeo, frameMat);
      neckGusset.castShadow = true;
      chassis.add(neckGusset);
    } else if (!isFarmer) {
      const neckGusset = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.13, 0.17), frameMat);
      neckGusset.rotation.x = -0.22;
      neckGusset.position.set(0, isMoped ? 0.73 : 0.75, isMoped ? -0.40 : -0.42);
      chassis.add(neckGusset);

      const backbone = new THREE.Mesh(new THREE.CylinderGeometry(isMoped ? 0.026 : 0.030, isMoped ? 0.026 : 0.030, isMoped ? 0.68 : 0.76, 8), frameMat);
      backbone.rotation.x = Math.PI / 2 - 0.18;
      backbone.position.set(0, isMoped ? 0.73 : 0.775, isMoped ? -0.14 : -0.14);
      chassis.add(backbone);
    }

    if (isAlpha) {
      // Alpha RX: подседельная ферма без передней наклонной трубы под цилиндром (крепится в задних узлах + хром-дуги под рулём, фото 1)
      for (const sx of [-1, 1]) {
        chassis.add(
          createTubeSegment(new THREE.Vector3(sx * 0.072, 0.31, 0.12), new THREE.Vector3(sx * 0.086, 0.68, 0.12), 0.018, frameMat, 8),
          createTubeSegment(new THREE.Vector3(sx * 0.086, 0.68, 0.12), new THREE.Vector3(sx * 0.086, 0.64, 0.78), 0.018, frameMat, 8),
          createTubeSegment(new THREE.Vector3(sx * 0.082, 0.31, 0.12), new THREE.Vector3(sx * 0.086, 0.66, 0.44), 0.016, frameMat, 8)
        );
      }
    } else if (isFarmer) {
      // Farmer: цельногнутый скруглённый подрамник (бесшовные изгибы спереди и сзади + плавные узлы сварки + крепление крыла)
      const addWeldBall = (x, y, z, r) => {
        const wb = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), frameMat);
        wb.position.set(x, y, z);
        wb.castShadow = true;
        chassis.add(wb);
      };
      const fTopLoopPts = [
        new THREE.Vector3(-0.048, 0.676, 0.155),
        new THREE.Vector3(-0.078, 0.676, 0.162),
        new THREE.Vector3(-0.086, 0.675, 0.195),
        new THREE.Vector3(-0.086, 0.666, 0.440),
        new THREE.Vector3(-0.086, 0.652, 0.720),
        new THREE.Vector3(-0.076, 0.650, 0.762),
        new THREE.Vector3(0, 0.650, 0.772),
        new THREE.Vector3(0.076, 0.650, 0.762),
        new THREE.Vector3(0.086, 0.652, 0.720),
        new THREE.Vector3(0.086, 0.666, 0.440),
        new THREE.Vector3(0.086, 0.675, 0.195),
        new THREE.Vector3(0.078, 0.676, 0.162),
        new THREE.Vector3(0.048, 0.676, 0.155)
      ];
      const fTopLoop = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fTopLoopPts, true, 'catmullrom', 0.35), 52, 0.017, 14, true),
        frameMat
      );
      fTopLoop.castShadow = true;
      chassis.add(fTopLoop);

      for (const sx of [-1, 1]) {
        const lowerLoopPts = [
          new THREE.Vector3(sx * 0.086, 0.674, 0.172),
          new THREE.Vector3(sx * 0.084, 0.620, 0.164),
          new THREE.Vector3(sx * 0.076, 0.488, 0.150),
          new THREE.Vector3(sx * 0.077, 0.448, 0.164),
          new THREE.Vector3(sx * 0.079, 0.438, 0.215),
          new THREE.Vector3(sx * 0.080, 0.436, 0.325)
        ];
        const lowerCradle = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lowerLoopPts, false, 'catmullrom', 0.45), 24, 0.0155, 14, false),
          frameMat
        );
        lowerCradle.castShadow = true;
        chassis.add(
          lowerCradle,
          createTubeSegment(new THREE.Vector3(sx * 0.076, 0.31, 0.12), new THREE.Vector3(sx * 0.086, 0.666, 0.44), 0.0155, frameMat, 14),
          createTubeSegment(new THREE.Vector3(sx * 0.086, 0.668, 0.325), new THREE.Vector3(sx * 0.080, 0.436, 0.325), 0.014, frameMat, 14)
        );
        addWeldBall(sx * 0.086, 0.674, 0.172, 0.0175);
        addWeldBall(sx * 0.086, 0.668, 0.325, 0.0170);
        addWeldBall(sx * 0.080, 0.436, 0.325, 0.0155);
        addWeldBall(sx * 0.082, 0.538, 0.325, 0.0160);
        addWeldBall(sx * 0.086, 0.666, 0.440, 0.0172);
        addWeldBall(sx * 0.076, 0.310, 0.120, 0.0160);

        const fenderEar = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.032, 0.052), frameMat);
        fenderEar.position.set(sx * 0.070, 0.432, 0.348);
        const sideWasher = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.004, 14), chromeMat);
        sideWasher.rotation.z = Math.PI / 2;
        sideWasher.position.set(sx * 0.077, 0.432, 0.356);
        const sideBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.008, 6), chromeMat);
        sideBolt.rotation.z = Math.PI / 2;
        sideBolt.position.set(sx * 0.081, 0.432, 0.356);
        chassis.add(fenderEar, sideWasher, sideBolt);
      }
      const fenderBridgeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.080, 0.436, 0.325),
        new THREE.Vector3(-0.042, 0.436, 0.332),
        new THREE.Vector3(0, 0.436, 0.334),
        new THREE.Vector3(0.042, 0.436, 0.332),
        new THREE.Vector3(0.080, 0.436, 0.325)
      ]);
      const fenderBridge = new THREE.Mesh(new THREE.TubeGeometry(fenderBridgeCurve, 12, 0.011, 12, false), frameMat);
      fenderBridge.castShadow = true;
      const centerTab = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.012, 0.044), frameMat);
      centerTab.position.set(0, 0.436, 0.345);
      const topWasher = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.004, 14), chromeMat);
      topWasher.position.set(0, 0.443, 0.355);
      const topBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.008, 6), chromeMat);
      topBolt.position.set(0, 0.447, 0.355);
      chassis.add(fenderBridge, centerTab, topWasher, topBolt);
    } else if (isPilot) {
      // Минск: полностью чёрная трубчатая рама (передние дуплексные трубы + подрамник)
      for (const sx of [-1, 1]) {
        const dtCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sx * 0.026, 0.695, -0.49),
          new THREE.Vector3(sx * 0.056, 0.49, -0.34),
          new THREE.Vector3(sx * 0.068, 0.335, -0.22),
          new THREE.Vector3(sx * 0.070, 0.31, 0.12)
        ]);
        chassis.add(new THREE.Mesh(new THREE.TubeGeometry(dtCurve, 18, 0.018, 8, false), frameMat));
        chassis.add(
          createTubeSegment(new THREE.Vector3(sx * 0.070, 0.31, 0.12), new THREE.Vector3(sx * 0.086, 0.675, 0.11), 0.018, frameMat, 8),
          createTubeSegment(new THREE.Vector3(sx * 0.086, 0.675, 0.11), new THREE.Vector3(sx * 0.086, 0.645, 0.78), 0.018, frameMat, 8),
          createTubeSegment(new THREE.Vector3(sx * 0.080, 0.31, 0.12), new THREE.Vector3(sx * 0.086, 0.66, 0.43), 0.016, frameMat, 8)
        );
      }
    } else {
      for (const sx of [-1, 1]) {
        const rx = sx * 0.072;
        const sxPost = sx * 0.095;
        // Единая цельнотянутая полурама: рулевая колонка -> передний подкос -> нижняя колыбель -> стойка под седло
        const cradleCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sx * 0.026, 0.71, -0.535),
          new THREE.Vector3(sx * 0.062, 0.54, -0.35),
          new THREE.Vector3(rx, 0.315, -0.25),
          new THREE.Vector3(rx, 0.315, 0.14),
          new THREE.Vector3(sxPost, 0.722, 0.14)
        ]);
        chassis.add(new THREE.Mesh(new THREE.TubeGeometry(cradleCurve, 26, 0.021, 8, false), frameMat));

        // Подседельная продольная труба и точная диагональная растяжка к оси маятника
        chassis.add(
          createTubeSegment(new THREE.Vector3(sxPost, 0.722, 0.14), new THREE.Vector3(sxPost, 0.675, 0.90), 0.021, frameMat, 8),
          createTubeSegment(new THREE.Vector3(sx * 0.092, 0.35, 0.14), new THREE.Vector3(sxPost, 0.70, 0.46), 0.019, frameMat, 8)
        );
      }
    }

    // Поперечины рамы (связка хребта с подседельными трубами спереди и хвостовая дуга сзади; у Farmer уже цельногнутая дуга!)
    const rPostW = isMoped ? 0.086 : 0.095;
    const rPostY = isMoped ? 0.675 : 0.722;
    const rTailZ = isMoped ? 0.73 : 0.89;
    const rTailY = isMoped ? 0.645 : 0.675;
    if (!isFarmer) {
      const bridgeZ = isAlpha ? 0.12 : (isPilot ? 0.11 : 0.14);
      const bridgeR = isMoped ? 0.018 : 0.021;
      const tailR = isMoped ? 0.017 : 0.019;
      const seatBridgeTube = createTubeSegment(new THREE.Vector3(-rPostW, rPostY, bridgeZ), new THREE.Vector3(rPostW, rPostY, bridgeZ), bridgeR, frameMat, 14);
      const rearLoopTube = createTubeSegment(new THREE.Vector3(-rPostW, rTailY, rTailZ), new THREE.Vector3(rPostW, rTailY, rTailZ), tailR, frameMat, 14);
      chassis.add(seatBridgeTube, rearLoopTube);
      for (const sx of [-1, 1]) {
        const jF = new THREE.Mesh(new THREE.SphereGeometry(bridgeR, 12, 10), frameMat);
        jF.position.set(sx * rPostW, rPostY, bridgeZ);
        const jR = new THREE.Mesh(new THREE.SphereGeometry(tailR, 12, 10), frameMat);
        jR.position.set(sx * rPostW, rTailY, rTailZ);
        chassis.add(jF, jR);
      }
    }

    // Поперечные распорки рамы, нижняя защита картера, ось маятника и кронштейны крепления двигателя
    if (!isMoped) {
      const frontCrossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.14, 8), frameMat);
      frontCrossBar.rotation.z = Math.PI / 2;
      frontCrossBar.position.set(0, 0.55, -0.34);
      const botCrossBarF = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.16, 8), frameMat);
      botCrossBarF.rotation.z = Math.PI / 2;
      botCrossBarF.position.set(0, 0.315, -0.27);
      const botSkidPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.018, 0.44), frameMat);
      botSkidPlate.position.set(0, 0.295, -0.04);
      chassis.add(frontCrossBar, botCrossBarF, botSkidPlate);
    }
    const swingCrossTube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, isMoped ? 0.21 : 0.24, 10), frameMat);
    swingCrossTube.rotation.z = Math.PI / 2;
    swingCrossTube.position.copy(swingPivotPos);
    const pegCrossBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, spec.id === 'ural' ? 0.42 : (isMoped ? 0.28 : 0.34), 8), frameMat);
    pegCrossBeam.rotation.z = Math.PI / 2;
    pegCrossBeam.position.set(0, isMoped ? 0.285 : 0.305, spec.id === 'ural' ? 0.165 : (isMoped ? 0.03 : 0.04));
    chassis.add(swingCrossTube, pegCrossBeam);

    // Косынки-уши крепления двигателя к раме
    for (const sx of [-1, 1]) {
      const engMountR = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, isPilot ? 0.11 : 0.14, isPilot ? 0.085 : 0.09),
        frameMat
      );
      engMountR.position.set(
        sx * (isPilot ? 0.070 : (isMoped ? 0.068 : 0.078)),
        isPilot ? 0.39 : (isMoped ? 0.40 : 0.44),
        isPilot ? 0.078 : (isMoped ? 0.08 : 0.12)
      );
      chassis.add(engMountR);
      if (!isMoped || isPilot) {
        const engMountF = new THREE.Mesh(
          new THREE.BoxGeometry(isPilot ? 0.012 : 0.014, isPilot ? 0.085 : 0.11, isPilot ? 0.070 : 0.12),
          frameMat
        );
        engMountF.position.set(sx * (isPilot ? 0.066 : 0.072), isPilot ? 0.395 : 0.43, isPilot ? -0.252 : -0.21);
        chassis.add(engMountF);
      }
      if (sx === 1 && !isMoped) {
        const engMountTop = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.060, 0.085), frameMat);
        engMountTop.position.set(0, 0.69, -0.08);
        chassis.add(engMountTop);
      }
    }

    // Заполненный центральный отсек под баком/седлом
    if (isFarmer) {
      const fCore = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.094, 0.096), rubberMat);
      fCore.position.set(0, 0.472, 0.145);
      chassis.add(fCore);
    } else {
      const airBoxCore = new THREE.Mesh(new THREE.BoxGeometry(isMoped ? 0.15 : 0.18, 0.16, 0.19), frameMat);
      airBoxCore.position.set(0, isMoped ? 0.56 : 0.56, 0.20);
      const innerWheelArch = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.24, 0.032), rubberMat);
      innerWheelArch.rotation.x = 0.46;
      innerWheelArch.position.set(0, isMoped ? 0.52 : 0.54, isMoped ? 0.33 : 0.37);
      chassis.add(airBoxCore, innerWheelArch);
    }
    const batteryCase = new THREE.Mesh(new THREE.BoxGeometry(isMoped ? 0.105 : 0.14, 0.11, 0.085), rubberMat);
    batteryCase.position.set(0, isFarmer ? 0.60 : (isMoped ? 0.47 : 0.50), isFarmer ? 0.24 : 0.23);
    const batteryTerm = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.018, 0.018), paintMat);
    batteryTerm.position.set(-0.032, isFarmer ? 0.658 : (isMoped ? 0.535 : 0.58), isFarmer ? 0.23 : 0.22);
    chassis.add(batteryCase, batteryTerm);

    // Сложенная трубчатая U-образная центральная подножка (на Дельта Farmer и Минск 125 убрана снизу по запросу!)
    if (!isFarmer && !isPilot) {
      const standPts = [
        new THREE.Vector3(-0.070, isMoped ? 0.275 : 0.312, 0.11),
        new THREE.Vector3(-0.085, isMoped ? 0.19 : 0.24, 0.24),
        new THREE.Vector3(0.085, isMoped ? 0.19 : 0.24, 0.24),
        new THREE.Vector3(0.070, isMoped ? 0.275 : 0.312, 0.11)
      ];
      const centerStand = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(standPts), 14, 0.010, 7, false),
        frameMat
      );
      chassis.add(centerStand);
    }

    // Откидная левая боковая подножка (для всех мотоциклов и мопедов)
    const sideKickstand = createSideKickstand(isMoped, frameMat, chromeMat);
    chassis.add(sideKickstand.root);

    // Клаксон (круглый хромированный сигнал под рулевой колонкой для Ижа — фото 1)
    if (spec.hasHorn) {
      const hornMat = new THREE.MeshStandardMaterial({ map: textures.createHornTexture(), metalness: 0.6, roughness: 0.35 });
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.028, 16), hornMat);
      horn.rotation.z = Math.PI / 2;
      horn.position.set(-0.10, 0.70, -0.42);
      chassis.add(horn);
    }

    // Дуги безопасности двигателя (съёмные в гараже для всех мотоциклов и мопедов!)
    const crashBarsGroup = new THREE.Group();
    if (isFarmer) {
      const deltaBarMat = new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.44, metalness: 0.38 });
      crashBarsGroup.add(createMopedCrashBars(deltaBarMat, {
        posY: 0.435,
        posZ: -0.346,
        rotX: -0.17,
        scaleX: 0.62,
        scaleY: 0.68,
        scaleZ: 0.62,
        tubeR: 0.0088
      }));
    } else if (isMoped) {
      crashBarsGroup.add(createMopedCrashBars(frameMat));
    } else {
      for (const sx of [-1, 1]) {
        const crashCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sx * 0.055, 0.555, -0.34),
          new THREE.Vector3(sx * 0.260, 0.560, -0.31),
          new THREE.Vector3(sx * 0.275, 0.455, -0.27),
          new THREE.Vector3(sx * 0.225, 0.345, -0.24),
          new THREE.Vector3(sx * 0.072, 0.315, -0.26)
        ]);
        crashBarsGroup.add(new THREE.Mesh(new THREE.TubeGeometry(crashCurve, 18, 0.0155, 8, false), frameMat));
      }
    }
    crashBarsGroup.visible = !!spec.hasCrashBars;
    chassis.add(crashBarsGroup);

    // Задний маятник и подвижные амортизаторы (+ золотые бачки газомасляного тюнинга)
    const goldAnodMat = new THREE.MeshStandardMaterial({ color: 0xd99c26, roughness: 0.24, metalness: 0.78 });
    const sportSuspGroup = new THREE.Group();
    sportSuspGroup.visible = false;
    chassis.add(sportSuspGroup);

    const rearShocks = [];
    const shockTopZ = spec.id === 'ural' ? 0.705 : (spec.id === 'izh' ? 0.565 : (isMoped ? 0.48 : 0.55));
    const shockBotZ = spec.id === 'ural' ? 0.725 : (spec.id === 'izh' ? 0.72 : (isMoped ? 0.608 : 0.72));
    const swingArmMat = frameMat;
    for (const sx of [-1, 1]) {
      const swingLen = isMoped ? 0.525 : 0.62;
      const swing = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.040, swingLen), swingArmMat);
      swing.position.set(sx * (isMoped ? 0.102 : 0.115), swingPivotPos.y - swingPivotPos.y, (swingPivotPos.z + rearZ) * 0.5 - swingPivotPos.z);
      rearSwingarmPivot.add(swing);

      const frameBracket = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.042, 0.042), frameMat);
      frameBracket.position.set(sx * (isMoped ? 0.095 : 0.105), isMoped ? 0.645 : 0.695, shockTopZ);
      chassis.add(frameBracket);

      const swingBracket = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.036, 0.036), swingArmMat);
      swingBracket.position.set(sx * (isMoped ? 0.104 : 0.118), (isMoped ? 0.325 : 0.37) - swingPivotPos.y, shockBotZ - swingPivotPos.z);
      rearSwingarmPivot.add(swingBracket);

      const pTop = new THREE.Vector3(sx * (isMoped ? 0.114 : 0.125), isMoped ? 0.645 : 0.695, shockTopZ);
      const pBotRest = new THREE.Vector3(sx * (isMoped ? 0.114 : 0.125), isMoped ? 0.330 : 0.375, shockBotZ);
      const shock = createRearShock(pTop, pBotRest, spec, lowerChromeMat, frameMat, alloyMat, rubberMat);
      chassis.add(shock);

      const gasRes = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.074, 12), goldAnodMat);
      gasRes.position.set(pTop.x + sx * 0.022, pTop.y - 0.038, pTop.z + 0.036);
      gasRes.rotation.x = 0.32;
      const gasCap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.017, 0.012, 12), frameMat);
      gasCap.position.set(pTop.x + sx * 0.022, pTop.y - 0.005, pTop.z + 0.047);
      gasCap.rotation.x = 0.32;
      sportSuspGroup.add(gasRes, gasCap);

      rearShocks.push({
        shock,
        botOffset: pBotRest.clone().sub(swingPivotPos)
      });
    }

    // Задняя ось с натяжителями цепи и тормозным рычагом заднего барабана
    const rearAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, isMoped ? 0.24 : 0.27, 8), spokeMat);
    rearAxle.rotation.z = Math.PI / 2;
    rearAxle.position.set(0, wheelRadius - swingPivotPos.y, rearZ - swingPivotPos.z);
    const rearBrakeArm = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.070, 0.020), lowerChromeMat);
    rearBrakeArm.position.set(isMoped ? 0.092 : 0.105, wheelRadius - swingPivotPos.y - 0.030, rearZ - swingPivotPos.z);
    rearSwingarmPivot.add(rearAxle, rearBrakeArm);

    // Кожух цепи: крупный серебристый литой кожух-маятник у Дельта Farmer (фото 2), чёрный овал у Alpha RX (фото 1), лёгкий у ЗиД Пилот (фото 3)
    const cgShape = new THREE.Shape();
    const cgFrontX = isMoped ? -0.25 : -0.34;
    const cgBackX = isMoped ? 0.22 : 0.28;
    const cgH = isFarmer ? 0.068 : (isAlpha ? 0.056 : 0.044);
    cgShape.moveTo(cgFrontX, isFarmer ? -0.040 : -0.028);
    cgShape.lineTo(cgBackX, -cgH);
    cgShape.quadraticCurveTo(cgBackX + 0.07, 0.0, cgBackX, cgH);
    cgShape.lineTo(cgFrontX, isFarmer ? 0.042 : 0.028);
    cgShape.quadraticCurveTo(cgFrontX - 0.04, 0.0, cgFrontX, isFarmer ? -0.040 : -0.028);
    const cgGeo = new THREE.ExtrudeGeometry(cgShape, {
      depth: isFarmer ? 0.044 : 0.032,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.007,
      bevelSegments: 2
    });
    cgGeo.translate(0, 0, isFarmer ? -0.022 : -0.016);
    cgGeo.rotateY(Math.PI / 2);
    const chainCaseMat = isFarmer ? alloyMat : frameMat;
    if (isPilot) {
      // Открытый маятник и тонкий щиток цепи сверху (фото 3)
      const upperGuard = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.016, 0.44), frameMat);
      upperGuard.position.set(-0.075, wheelRadius - swingPivotPos.y + 0.088, (rearZ - swingPivotPos.z) * 0.55);
      rearSwingarmPivot.add(upperGuard);
    } else {
      const chainGuard = new THREE.Mesh(cgGeo, chainCaseMat);
      chainGuard.position.set(-0.078, swingPivotPos.y - swingPivotPos.y, (swingPivotPos.z + rearZ) * 0.5 - swingPivotPos.z - 0.02);
      const chainDrumCover = new THREE.Mesh(new THREE.CylinderGeometry(isFarmer ? 0.098 : 0.092, isFarmer ? 0.098 : 0.092, isFarmer ? 0.052 : 0.042, 18), chainCaseMat);
      chainDrumCover.rotation.z = Math.PI / 2;
      chainDrumCover.position.set(-0.078, wheelRadius - swingPivotPos.y, rearZ - swingPivotPos.z);
      rearSwingarmPivot.add(chainGuard, chainDrumCover);

      if (isFarmer) {
        const darkAdjusterArm = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.024, 0.34), rubberMat);
        darkAdjusterArm.position.set(-0.104, wheelRadius - swingPivotPos.y - 0.01, (rearZ - swingPivotPos.z) * 0.72);
        rearSwingarmPivot.add(darkAdjusterArm);
      }

      const cgMud = new THREE.Mesh(cgGeo, mudOverlayMat);
      cgMud.position.copy(chainGuard.position);
      cgMud.scale.set(1.06, 1.04, 1.02);
      cgMud.visible = false;
      rearSwingarmPivot.add(cgMud);
      mudMeshes.push(cgMud);
    }

    const isUralBike = spec.id === 'ural';
    for (const sx of [-1, 1]) {
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, isMoped ? 0.12 : 0.14, 8), rubberMat);
      peg.rotation.z = Math.PI / 2;
      peg.position.set(sx * (isUralBike ? 0.255 : (isMoped ? 0.185 : 0.21)), isUralBike ? 0.305 : (isMoped ? 0.285 : 0.31), isUralBike ? 0.165 : (isMoped ? 0.03 : 0.04));
      chassis.add(peg);

      if (isFarmer) {
        // На Дельта Farmer пассажирские подножки крепятся прямо к маятнику (без лишних боковых растяжек рамы)
        const swingPegZ = 0.42 - swingPivotPos.z;
        const swingPegLug = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.024, 0.028), frameMat);
        swingPegLug.position.set(sx * 0.114, 0.020, swingPegZ);
        const passPeg = new THREE.Mesh(new THREE.CylinderGeometry(0.0135, 0.0135, 0.085, 10), rubberMat);
        passPeg.rotation.z = Math.PI / 2;
        passPeg.position.set(sx * 0.162, 0.022, swingPegZ);
        rearSwingarmPivot.add(swingPegLug, passPeg);
      } else {
        const passPeg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.10, 8), rubberMat);
        passPeg.rotation.z = Math.PI / 2;
        passPeg.position.set(sx * (isMoped ? 0.18 : 0.20), isMoped ? 0.35 : 0.39, isMoped ? 0.42 : 0.46);
        const pStayLower = createTubeSegment(new THREE.Vector3(sx * (isMoped ? 0.080 : 0.092), isMoped ? 0.31 : 0.35, 0.15), new THREE.Vector3(sx * (isMoped ? 0.135 : 0.148), isMoped ? 0.35 : 0.39, isMoped ? 0.42 : 0.46), 0.0085, frameMat, 10);
        chassis.add(passPeg, pStayLower);
        if (!isMoped) {
          const pStayUpper = createTubeSegment(new THREE.Vector3(sx * rPostW, 0.46, 0.46), new THREE.Vector3(sx * 0.148, 0.39, 0.46), 0.010, frameMat, 6, true);
          chassis.add(pStayUpper);
        }
      }
    }

    // 3. Детализированный двигатель (литой картер, крышки с болтами, цилиндры, карбюратор, рычаги)
    const castMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.46, metalness: 0.62 });
    const finMat = new THREE.MeshStandardMaterial({ color: 0x8a9096, roughness: 0.44, metalness: 0.65 });
    const engineGroup = createEngineAssembly(spec, castMat, alloyMat, barrelMat, finMat, lowerChromeMat, frameMat, rubberMat);
    chassis.add(engineGroup);

    // Скруглённые бевеллированные боковые бардачки с фирменными наклейками
    const sidePanelMat = (spec.id === 'ural')
      ? frameMat
      : new THREE.MeshStandardMaterial({
          map: textures.createSidePanelTexture(spec.id, spec.color),
          roughness: 0.28
        });
    const sideCovers = createSideCoverMesh(spec, paintMat, lowerChromeMat, sidePanelMat, mudOverlayMat, mudMeshes, frameMat);
    chassis.add(sideCovers);

    // 4. Выхлопные трубы с вхождением колен глубоко в выпускные окна цилиндров и жёсткими хомутами
    const exhaustTips = [];
    const exhaustAssemblies = [];
    const addEx = (ex) => {
      chassis.add(ex);
      exhaustAssemblies.push(ex);
      exhaustTips.push(ex.userData.tipNode);
      return ex;
    };
    if (isAlpha || isFarmer) {
      // Изящная тонкая выхлопная труба от нижней части головки 4Т-мотора вдоль картера к компактному глушителю (Alpha RX / Дельта Farmer)
      const ex = addEx(createExhaustAssembly(
        [
          new THREE.Vector3(0.0, 0.312, -0.255),
          new THREE.Vector3(0.012, 0.232, -0.250),
          new THREE.Vector3(0.048, 0.198, -0.165),
          new THREE.Vector3(0.102, 0.212, -0.045)
        ],
        new THREE.Vector3(0.126, 0.255, 0.365),
        -0.095,
        0.68,
        isAlpha ? frameMat : exhaustChromeMat,
        rubberMat,
        alloyMat,
        mudOverlayMat,
        mudMeshes,
        {
          headerR: 0.0135,
          flangeScale: 0.65,
          mopedSilencer: true,
          hangerPt: [0.118, 0.345, 0.42],
          bracePt: [0.072, 0.295, 0.12]
        }
      ));
      if (isAlpha) {
        const heatShield = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.036, 0.25), exhaustChromeMat);
        heatShield.position.set(0.156, 0.256, 0.35);
        heatShield.rotation.x = -0.095;
        if (ex.userData.stockMuffler) ex.userData.stockMuffler.add(heatShield);
        else chassis.add(heatShield);
      }
    } else if (isPilot) {
      // Нижний классический хромированный глушитель Минск 125 вдоль правой стороны рамы и маятника (фото 3)
      addEx(createExhaustAssembly(
        [
          new THREE.Vector3(0.018, 0.492, -0.238),
          new THREE.Vector3(0.102, 0.395, -0.285),
          new THREE.Vector3(0.108, 0.270, -0.225),
          new THREE.Vector3(0.114, 0.234, -0.145)
        ],
        new THREE.Vector3(0.116, 0.248, 0.365),
        -0.035,
        0.72,
        exhaustChromeMat,
        rubberMat,
        alloyMat,
        mudOverlayMat,
        mudMeshes,
        {
          headerR: 0.016,
          flangeScale: 0.74,
          mopedSilencer: false,
          hangerPt: [0.102, 0.325, 0.33],
          bracePt: [0.076, 0.295, 0.06]
        }
      ));
    } else if (spec.id === 'voskhod') {
      addEx(createExhaustAssembly(
        [
          new THREE.Vector3(0.036, 0.555, -0.115),
          new THREE.Vector3(0.068, 0.515, -0.185),
          new THREE.Vector3(0.115, 0.435, -0.225),
          new THREE.Vector3(0.155, 0.320, -0.19)
        ],
        new THREE.Vector3(0.162, 0.29, 0.49),
        0.0,
        1.0,
        exhaustChromeMat,
        rubberMat,
        alloyMat,
        mudOverlayMat,
        mudMeshes
      ));
    } else if (spec.id === 'ural') {
      for (const sx of [-1, 1]) {
        addEx(createExhaustAssembly(
          [
            new THREE.Vector3(sx * 0.258, 0.415, -0.095),
            new THREE.Vector3(sx * 0.268, 0.395, -0.175),
            new THREE.Vector3(sx * 0.250, 0.335, -0.205),
            new THREE.Vector3(sx * 0.205, 0.285, -0.14)
          ],
          new THREE.Vector3(sx * 0.19, 0.285, 0.47),
          -0.02,
          1.0,
          exhaustChromeMat,
          rubberMat,
          alloyMat,
          mudOverlayMat,
          mudMeshes
        ));
      }
    } else if (spec.id === 'jawa') {
      for (const sx of [-1, 1]) {
        addEx(createExhaustAssembly(
          [
            new THREE.Vector3(sx * 0.078, 0.560, -0.115),
            new THREE.Vector3(sx * 0.092, 0.510, -0.195),
            new THREE.Vector3(sx * 0.125, 0.445, -0.245),
            new THREE.Vector3(sx * 0.158, 0.330, -0.21)
          ],
          new THREE.Vector3(sx * 0.168, 0.39, 0.50),
          -0.18,
          1.0,
          exhaustChromeMat,
          rubberMat,
          alloyMat,
          mudOverlayMat,
          mudMeshes
        ));
      }
    } else {
      // Иж Планета-5 — 1 правая труба прямо от выпускного патрубка цилиндра
      addEx(createExhaustAssembly(
        [
          new THREE.Vector3(0.044, 0.568, -0.122),
          new THREE.Vector3(0.078, 0.520, -0.205),
          new THREE.Vector3(0.122, 0.445, -0.245),
          new THREE.Vector3(0.158, 0.330, -0.21)
        ],
        new THREE.Vector3(0.165, 0.295, 0.49),
        -0.03,
        1.0,
        exhaustChromeMat,
        rubberMat,
        alloyMat,
        mudOverlayMat,
        mudMeshes
      ));
    }

    // 5. Бензобак (или хребтовая рама/корзина у Дельта Farmer)
    const tank = createSculptedTank(spec, paintMat, chromeMat, rubberMat, textures);
    if (isFarmer) {
      tank.position.set(0, 0, 0);
    } else if (isAlpha) {
      tank.position.set(0, 0.718, -0.168);
    } else if (isPilot) {
      tank.position.set(0, 0.720, -0.185);
    } else {
      tank.position.set(0, 0.79, -0.16);
    }
    chassis.add(tank);

    // 6. Скульптурное сиденье, задние багажники (Alpha / Пилот) и поручни пассажира
    const seatGroup = createSculptedSeat(spec, seatMat, frameMat, chromeMat, rubberMat);
    chassis.add(seatGroup);

    if (isAlpha || isPilot) {
      // Широкий скруглённый трубчатый багажник со сварной решёткой (чёрный у Alpha RX, хром у Минск 125!)
      const rackMat = isAlpha ? frameMat : chromeMat;
      const rackY = 0.722;
      const rackPts = [
        new THREE.Vector3(-0.086, 0.655, 0.55),
        new THREE.Vector3(-0.116, 0.718, 0.62),
        new THREE.Vector3(-0.132, rackY, 0.69),
        new THREE.Vector3(-0.130, rackY, 0.78),
        new THREE.Vector3(-0.104, rackY, 0.850),
        new THREE.Vector3(-0.056, rackY, 0.885),
        new THREE.Vector3(0, rackY, 0.895),
        new THREE.Vector3(0.056, rackY, 0.885),
        new THREE.Vector3(0.104, rackY, 0.850),
        new THREE.Vector3(0.130, rackY, 0.78),
        new THREE.Vector3(0.132, rackY, 0.69),
        new THREE.Vector3(0.116, 0.718, 0.62),
        new THREE.Vector3(0.086, 0.655, 0.55)
      ];
      const rackLoop = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rackPts, false, 'catmullrom', 0.42), 54, 0.0095, 12, false),
        rackMat
      );
      rackLoop.castShadow = true;
      chassis.add(rackLoop);

      for (const [rz, rw] of [[0.645, 0.124], [0.710, 0.132], [0.775, 0.129], [0.835, 0.110]]) {
        chassis.add(createTubeSegment(new THREE.Vector3(-rw, rackY, rz), new THREE.Vector3(rw, rackY, rz), 0.0055, rackMat, 10));
      }
      for (const sx of [-1, 1]) {
        const innerRib = new THREE.Mesh(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              new THREE.Vector3(sx * 0.050, rackY, 0.645),
              new THREE.Vector3(sx * 0.050, rackY, 0.780),
              new THREE.Vector3(sx * 0.044, rackY, 0.888)
            ]),
            14,
            0.0052,
            10,
            false
          ),
          rackMat
        );
        innerRib.castShadow = true;
        const weldAnchor = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), rackMat);
        weldAnchor.position.set(sx * 0.086, 0.655, 0.55);
        chassis.add(
          innerRib,
          weldAnchor,
          createTubeSegment(new THREE.Vector3(sx * 0.126, rackY - 0.002, 0.76), new THREE.Vector3(sx * rPostW, 0.645, shockTopZ), 0.0075, rackMat, 10, true),
          createTubeSegment(new THREE.Vector3(sx * 0.106, rackY - 0.002, 0.844), new THREE.Vector3(sx * rPostW, rTailY, rTailZ), 0.0075, rackMat, 10, true)
        );
      }
    } else if (isFarmer) {
      // Объёмный хромированный задний багажник Дельта Farmer с боковыми прорезными рамками и верхней решёткой (подогнан под сдвинутое колесо)
      const fRackTopY = 0.728;
      const fRackBotY = 0.660;
      const fRackW = 0.124;

      for (const sx of [-1, 1]) {
        const sideLoopPts = [
          new THREE.Vector3(sx * fRackW, fRackTopY, 0.568),
          new THREE.Vector3(sx * fRackW, fRackTopY - 0.012, 0.542),
          new THREE.Vector3(sx * fRackW, (fRackTopY + fRackBotY) * 0.5, 0.535),
          new THREE.Vector3(sx * fRackW, fRackBotY + 0.012, 0.542),
          new THREE.Vector3(sx * fRackW, fRackBotY, 0.568),
          new THREE.Vector3(sx * fRackW, fRackBotY, 0.688),
          new THREE.Vector3(sx * fRackW, fRackBotY, 0.804),
          new THREE.Vector3(sx * fRackW, fRackBotY + 0.012, 0.830),
          new THREE.Vector3(sx * fRackW, (fRackTopY + fRackBotY) * 0.5, 0.838),
          new THREE.Vector3(sx * fRackW, fRackTopY - 0.012, 0.830),
          new THREE.Vector3(sx * fRackW, fRackTopY, 0.804),
          new THREE.Vector3(sx * fRackW, fRackTopY, 0.688)
        ];
        const sideFrame = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sideLoopPts, true, 'catmullrom', 0.35), 44, 0.0080, 12, true),
          chromeMat
        );
        sideFrame.castShadow = true;
        chassis.add(sideFrame);

        // Вертикальные перегородки бокового окошка + внутренние стойки крепления к синей раме
        for (const rz of [0.620, 0.695, 0.770]) {
          chassis.add(createTubeSegment(
            new THREE.Vector3(sx * fRackW, fRackBotY, rz),
            new THREE.Vector3(sx * fRackW, fRackTopY, rz),
            0.0058,
            chromeMat,
            10
          ));
        }
        for (const rz of [0.575, 0.725]) {
          chassis.add(createTubeSegment(
            new THREE.Vector3(sx * 0.086, 0.656, rz),
            new THREE.Vector3(sx * fRackW, fRackBotY, rz),
            0.0072,
            chromeMat,
            10
          ));
        }

        const fInnerRib = new THREE.Mesh(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              new THREE.Vector3(sx * 0.048, fRackTopY, 0.668),
              new THREE.Vector3(sx * 0.048, fRackTopY, 0.790),
              new THREE.Vector3(sx * 0.044, fRackTopY, 0.880)
            ]),
            12,
            0.0050,
            10,
            false
          ),
          chromeMat
        );
        fInnerRib.castShadow = true;
        chassis.add(fInnerRib);
      }

      const rearTopBow = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(-fRackW, fRackTopY, 0.796),
            new THREE.Vector3(-0.102, fRackTopY, 0.856),
            new THREE.Vector3(-0.052, fRackTopY, 0.880),
            new THREE.Vector3(0, fRackTopY, 0.886),
            new THREE.Vector3(0.052, fRackTopY, 0.880),
            new THREE.Vector3(0.102, fRackTopY, 0.856),
            new THREE.Vector3(fRackW, fRackTopY, 0.796)
          ]),
          22,
          0.0082,
          12,
          false
        ),
        chromeMat
      );
      const rearBotBow = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(-fRackW, fRackBotY, 0.796),
            new THREE.Vector3(-0.095, fRackBotY + 0.006, 0.842),
            new THREE.Vector3(0, fRackBotY + 0.012, 0.858),
            new THREE.Vector3(0.095, fRackBotY + 0.006, 0.842),
            new THREE.Vector3(fRackW, fRackBotY, 0.796)
          ]),
          18,
          0.0075,
          10,
          false
        ),
        chromeMat
      );
      rearTopBow.castShadow = true;
      rearBotBow.castShadow = true;
      chassis.add(rearTopBow, rearBotBow);

      for (const [rz, rw] of [[0.668, fRackW], [0.730, fRackW], [0.792, fRackW], [0.840, 0.108]]) {
        chassis.add(createTubeSegment(
          new THREE.Vector3(-rw, fRackTopY, rz),
          new THREE.Vector3(rw, fRackTopY, rz),
          0.0052,
          chromeMat,
          10
        ));
      }
    } else if (spec.id === 'izh') {
      // Иж Планета-5: боковые хромированные поручни скрыты, упор-ручка заведена снизу под пенал
      for (const sx of [-1, 1]) {
        const underGrab = createTubeSegment(
          new THREE.Vector3(sx * 0.095, 0.695, 0.72),
          new THREE.Vector3(sx * 0.095, 0.675, 0.90),
          0.010,
          frameMat,
          6
        );
        chassis.add(underGrab);
      }
    } else if (spec.hasTailCowl) {
      // Два боковых хромированных поручня (Ява-350 638)
      for (const sx of [-1, 1]) {
        const sideGrab = new THREE.Mesh(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              new THREE.Vector3(sx * 0.095, 0.70, 0.70),
              new THREE.Vector3(sx * 0.145, 0.72, 0.74),
              new THREE.Vector3(sx * 0.142, 0.715, 0.84),
              new THREE.Vector3(sx * 0.095, 0.682, 0.87)
            ]),
            14,
            0.009,
            6,
            false
          ),
          chromeMat
        );
        chassis.add(sideGrab);
      }
    } else {
      // Задний U-поручень, вваренный строго в концы подседельных труб рамы
      const grabArc = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.095, 0.695, 0.74),
            new THREE.Vector3(-0.095, 0.705, 0.90),
            new THREE.Vector3(0, 0.71, 0.96),
            new THREE.Vector3(0.095, 0.705, 0.90),
            new THREE.Vector3(0.095, 0.695, 0.74)
          ]),
          18,
          0.011,
          7,
          false
        ),
        chromeMat
      );
      chassis.add(grabArc);
    }

    // 7. Заднее крыло, брызговик, фонарь, поворотники, номер
    const rearFenderMat = (spec.id === 'izh') ? lowerChromeMat : paintMat;
    const rearFenderRadius = wheelRadius + (spec.id === 'izh' ? 0.044 : (isMoped ? 0.038 : 0.048));
    const rearFenderY = wheelRadius + (spec.id === 'izh' ? 0.020 : (isMoped ? 0.016 : 0.024));
    const rearFenderStart = Math.PI * (isFarmer ? 0.10 : (isAlpha ? 0.10 : (spec.id === 'izh' ? 0.22 : (isMoped ? 0.22 : 0.24))));
    const rearFenderWidth = isMoped ? 0.132 : 0.168;
    const rearFender = createSculptedFender({
      radius: rearFenderRadius,
      startAngle: rearFenderStart,
      endAngle: Math.PI * 0.94,
      width: rearFenderWidth,
      skirtDepth: spec.id === 'ural' ? 0.048 : (spec.id === 'izh' ? 0.032 : (isMoped ? 0.028 : 0.036)),
      thickness: 0.005
    }, rearFenderMat);
    rearFender.position.set(0, rearFenderY, rearZ);
    chassis.add(rearFender);

    if (isAlpha || isFarmer) {
      // У Alpha RX и Дельты — скрытые боковые кронштейны крепления заднего крыла к подрамнику
      const rfBracketMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x16181c).convertSRGBToLinear(),
        roughness: 0.44,
        metalness: 0.36
      });
      for (const sx of [-1, 1]) {
        chassis.add(
          createTubeSegment(
            new THREE.Vector3(sx * rPostW, 0.648, shockTopZ + 0.02),
            new THREE.Vector3(sx * (rearFenderWidth * 0.48), rearFenderY + rearFenderRadius * 0.72, rearZ + 0.06),
            0.0065,
            rfBracketMat,
            8
          )
        );
      }
    } else {
      for (const sx of [-1, 1]) {
        chassis.add(
          createTubeSegment(
            new THREE.Vector3(sx * rPostW, rTailY, rTailZ),
            new THREE.Vector3(sx * (isMoped ? 0.068 : 0.080), isMoped ? 0.595 : 0.650, isMoped ? 0.870 : 0.995),
            0.0075,
            frameMat,
            6
          )
        );
      }
    }

    const rearFlap = createDetailedMudflap({
      widthTop: isMoped ? 0.118 : 0.146,
      widthMid: isMoped ? 0.134 : 0.166,
      widthBot: isMoped ? 0.146 : 0.184,
      len: isMoped ? 0.135 : 0.175,
      baseRest: -0.22,
      hasReflector: true,
      phase: 0.2
    }, flapMat, frameMat, lowerChromeMat, rubberMat);
    rearFlap.group.position.set(0, isMoped ? 0.375 : 0.437, isMoped ? 0.946 : 1.116);
    chassis.add(rearFlap.group);
    mudflaps.push(rearFlap);

    const tailLightMat = new THREE.MeshStandardMaterial({
      color: (isAlpha || isFarmer) ? 0xb80d09 : 0xd9221a,
      emissive: (isAlpha || isFarmer) ? 0x5c0302 : 0x770604,
      emissiveIntensity: 0.75,
      roughness: 0.25
    });
    if (isAlpha || isFarmer) {
      tailLightMat.color.convertSRGBToLinear();
      tailLightMat.emissive.convertSRGBToLinear();
    }
    const tailSection = createTailSection(spec, paintMat, frameMat, lowerChromeMat, tailLightMat, mudOverlayMat, mudMeshes);
    chassis.add(tailSection);

    if (spec.id === 'izh') {
      // На Иж Планета-5 поворотники на выносных кронштейнах у передней кромки красного пенала (хорошо видны и сбоку, и сзади!)
      const izhSigBar = createTubeSegment(new THREE.Vector3(-0.118, 0.684, 0.668), new THREE.Vector3(0.118, 0.684, 0.668), 0.0085, frameMat, 8);
      chassis.add(izhSigBar);
      for (const sx of [-1, 1]) {
        const rSig = createTurnSignal(sx < 0 ? turnLeftMat : turnRightMat, frameMat, sx);
        rSig.rotation.y = Math.PI;
        rSig.scale.set(1.15, 1.08, 1.08);
        rSig.position.set(sx * 0.112, 0.684, 0.668);
        chassis.add(rSig);
      }
    } else if (isAlpha || isFarmer) {
      // На Alpha и Delta поворотники крепятся прямо по бокам нижнего кронштейна номера/стоп-сигнала
      const sigStalkMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x14161a).convertSRGBToLinear(),
        roughness: 0.42,
        metalness: 0.24
      });
      for (const sx of [-1, 1]) {
        const rSig = createTurnSignal(sx < 0 ? turnLeftMat : turnRightMat, sigStalkMat, -sx, squareSignals);
        rSig.rotation.y = Math.PI;
        rSig.scale.set(0.75, 0.85, 0.85);
        rSig.position.set(sx * 0.076, 0.525, 0.918);
        chassis.add(rSig);
      }
    } else {
      const sigBarZ = isMoped ? 0.870 : 0.995;
      const sigBarY = isMoped ? 0.595 : 0.650;
      const rearSigBar = createTubeSegment(new THREE.Vector3(-0.088, sigBarY, sigBarZ), new THREE.Vector3(0.088, sigBarY, sigBarZ), 0.008, isMoped ? frameMat : chromeMat, 8);
      chassis.add(rearSigBar);
      for (const sx of [-1, 1]) {
        const rSig = createTurnSignal(sx < 0 ? turnLeftMat : turnRightMat, isMoped ? frameMat : chromeMat, sx, squareSignals);
        rSig.rotation.y = Math.PI;
        rSig.position.set(sx * (isMoped ? 0.080 : 0.092), sigBarY, sigBarZ);
        chassis.add(rSig);
      }
    }

    const plateMat = new THREE.MeshStandardMaterial({
      map: textures.createPlateTexture(spec.plate),
      roughness: 0.45
    });
    const plate = new THREE.Mesh(new THREE.BoxGeometry(isMoped ? 0.155 : 0.195, isMoped ? 0.092 : 0.115, 0.015), plateMat);
    if (spec.id === 'izh') {
      plate.position.set(0, 0.548, 1.112);
      plate.rotation.x = 0.22;
      chassis.add(
        createTubeSegment(new THREE.Vector3(0, 0.585, 1.055), new THREE.Vector3(0, 0.548, 1.104), 0.016, frameMat, 6)
      );
    } else if (isAlpha || isFarmer) {
      plate.position.set(0, 0.492, 0.933);
      plate.rotation.x = -0.26;
    } else {
      plate.position.set(0, isMoped ? 0.445 : 0.51, isMoped ? 0.952 : 1.12);
      plate.rotation.x = 0.18;
    }
    chassis.add(plate);

    // Задний кофр (навешивается на багажник/хвост в 3D-гараже)
    const topCaseGroup = new THREE.Group();
    const tcZ = isMoped ? 0.745 : (spec.id === 'izh' ? 0.90 : 0.855);
    const tcY = (isAlpha || isFarmer || isPilot) ? 0.805 : 0.785;
    topCaseGroup.position.set(0, tcY, tcZ);
    const tcAbsMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.62, metalness: 0.14 });
    const tcBase = new THREE.Mesh(new THREE.BoxGeometry(0.285, 0.12, 0.245), tcAbsMat);
    tcBase.castShadow = true;
    const tcLid = new THREE.Mesh(new THREE.BoxGeometry(0.292, 0.055, 0.252), paintMat);
    tcLid.position.y = 0.082;
    tcLid.castShadow = true;
    const tcBackPad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.075, 0.022), rubberMat);
    tcBackPad.position.set(0, 0.04, -0.126);
    const tcRef = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.024, 0.012),
      new THREE.MeshStandardMaterial({ color: 0xd9261c, emissive: 0x550806, emissiveIntensity: 0.45, roughness: 0.2 })
    );
    tcRef.position.set(0, 0.028, 0.126);
    const tcPlate = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.018, 0.19), frameMat);
    tcPlate.position.y = -0.068;
    topCaseGroup.add(tcBase, tcLid, tcBackPad, tcRef, tcPlate);
    topCaseGroup.visible = false;
    chassis.add(topCaseGroup);

    // 8. Передняя телескопическая вилка (поворот руля соосно рулевой колонке + подвижные стаканы подвески!)
    const forkPivot = new THREE.Group();
    forkPivot.position.copy(headMidPos);
    forkPivot.rotation.x = rake;
    chassis.add(forkPivot);

    const forkSteer = new THREE.Group();
    forkPivot.add(forkSteer);

    const forkGroup = new THREE.Group();
    forkGroup.rotation.x = -rake;
    const fgDeltaY = forkOriginY - headMidPos.y;
    const fgDeltaZ = forkOriginZ - headMidPos.z;
    forkGroup.position.set(
      0,
      fgDeltaY * Math.cos(rake) + fgDeltaZ * Math.sin(rake),
      -fgDeltaY * Math.sin(rake) + fgDeltaZ * Math.cos(rake)
    );
    forkSteer.add(forkGroup);

    // Группа неподрессоренных частей передней вилки (колесо, нижние стаканы, тормоз, крыло) — скользит по перьям!
    const frontSliderGroup = new THREE.Group();
    forkGroup.add(frontSliderGroup);
    const forkSlideDir = new THREE.Vector3(0, 0.20 - frontWheelLocal.y, 0.064 - frontWheelLocal.z).normalize();

    const frontWheel = createWheel(wheelRadius, isMoped ? 0.088 : 0.115, rimMat, spokeMat, tireMat, alloyMat, frameMat, {
      hasDisc: spec.hasFrontDisc,
      bigDrum: !spec.hasFrontDisc && !isMoped,
      castSpokes: spec.castSpokes || null,
      castWheelMat,
      mudOverlayMat,
      mudCollector: mudMeshes,
      knobbyCollector: knobbyTires
    });
    frontWheel.position.copy(frontWheelLocal);
    frontSliderGroup.add(frontWheel);

    // Передняя ось через перья вилки
    const frontAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 8), spokeMat);
    frontAxle.rotation.z = Math.PI / 2;
    frontAxle.position.copy(frontWheelLocal);
    frontSliderGroup.add(frontAxle);

    if (spec.hasFrontDisc) {
      // Тормозной суппорт на правом стакане Явы 638 (фото 3)
      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.075, 0.065), alloyMat);
      caliper.position.set(0.085, frontWheelLocal.y + 0.07, frontWheelLocal.z + 0.11);
      frontSliderGroup.add(caliper);
    }

    // Нижняя и верхняя траверсы точно на оси вилки с центральной проушиной под рулевую колонку
    for (const frac of [topClampFrac, botClampFrac]) {
      const clampY = 0.19 + (frontWheelLocal.y - 0.19) * frac;
      const clampZ = 0.06 + (frontWheelLocal.z - 0.06) * frac;
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.028, 0.056), frameMat);
      clamp.position.set(0, clampY, clampZ);
      clamp.rotation.x = rake;
      const stemBoss = new THREE.Mesh(new THREE.CylinderGeometry(isMoped ? 0.036 : 0.042, isMoped ? 0.036 : 0.042, 0.028, 12), frameMat);
      stemBoss.position.set(0, clampY, clampZ + stemOffsetZ);
      stemBoss.rotation.x = rake;
      const stemBridge = new THREE.Mesh(new THREE.BoxGeometry(0.070, 0.026, 0.044), frameMat);
      stemBridge.position.set(0, clampY, clampZ + stemOffsetZ * 0.5);
      stemBridge.rotation.x = rake;
      forkGroup.add(clamp, stemBoss, stemBridge);
      if (frac < 0.1) {
        const stemCap = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.014, 6), chromeMat);
        stemCap.position.set(0, clampY + 0.018 * Math.cos(rake), clampZ + stemOffsetZ + 0.018 * Math.sin(rake));
        stemCap.rotation.x = rake;
        forkGroup.add(stemCap);
      }
    }

    // Два телескопических пера: верх (stanchion) закреплён на траверсах, стакан (slider) движется вверх-вниз!
    const upVec = new THREE.Vector3(0, 1, 0);
    const forkGaiters = [];
    const yellowReflectorMat = (isFarmer || isAlpha)
      ? new THREE.MeshStandardMaterial({
          map: textures.createReflectorTexture(),
          roughness: 0.14,
          metalness: 0.16,
          emissive: 0xffa800,
          emissiveIntensity: 0.42
        })
      : null;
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
        (spec.id === 'ural' || isFarmer || isPilot) ? paintMat : frameMat
      );
      upperShroud.position.y = topY + upperLen * 0.5;
      legGroup.add(upperShroud);

      // Хромированная рабочая труба (перо)
      const stanchionLen = legLen * 0.65;
      const stanchion = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, stanchionLen, 12), lowerChromeMat);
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
      const sideSign = sx < 0 ? -1 : 1;
      const sliderLen = legLen * 0.42;
      const sliderMat = (spec.id === 'ural' || isAlpha) ? frameMat : (spec.id === 'izh' ? lowerChromeMat : (isPilot ? castMat : alloyMat));
      const slider = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.026, sliderLen, 12), sliderMat);
      slider.position.y = botY - sliderLen * 0.5;
      const dustSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.022, 12), rubberMat);
      dustSeal.position.y = botY - sliderLen;
      const axleLug = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.044, 12), sliderMat);
      axleLug.rotation.z = Math.PI / 2;
      axleLug.position.y = botY;
      legSliderGroup.add(slider, dustSeal, axleLug);

      // Крепление крыла перенесено прямо на сам стакан вилки (без торчащих спереди прямоугольников!) + жёлтые катафоты
      if (!spec.highFrontFender) {
        const innerFenderLug = new THREE.Mesh(
          new THREE.BoxGeometry(0.032, 0.034, 0.022),
          spec.frontFenderChrome ? lowerChromeMat : frameMat
        );
        innerFenderLug.position.set(-sideSign * 0.026, botY - sliderLen + 0.006, 0);
        legSliderGroup.add(innerFenderLug);
      }
      if (yellowReflectorMat) {
        const reflY = botY - sliderLen * 0.48;
        const forkBracketCollar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.030, 0.030, 0.018, 12),
          frameMat
        );
        forkBracketCollar.position.y = reflY;
        const forkSideBracket = new THREE.Mesh(
          new THREE.BoxGeometry(0.010, 0.086, 0.032),
          frameMat
        );
        forkSideBracket.position.set(sideSign * 0.029, reflY, 0);
        const reflectorBezel = new THREE.Mesh(
          new THREE.BoxGeometry(0.005, 0.076, 0.026),
          rubberMat
        );
        reflectorBezel.position.set(sideSign * 0.035, reflY, 0);
        const yellowReflector = new THREE.Mesh(
          new THREE.BoxGeometry(0.004, 0.068, 0.020),
          yellowReflectorMat
        );
        yellowReflector.position.set(sideSign * 0.038, reflY, 0);
        legSliderGroup.add(forkBracketCollar, forkSideBracket, reflectorBezel, yellowReflector);
      }

      // Слой грязи строго на самом нижнем стакане вилки (движется соосно со стаканом!)
      const mudSlider = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0315, 0.0285, sliderLen * 0.96, 12),
        mudOverlayMat
      );
      mudSlider.position.y = botY - sliderLen * 0.5;
      mudSlider.visible = false;
      legSliderGroup.add(mudSlider);
      mudMeshes.push(mudSlider);
    }

    // Переднее сводчатое крыло (у ЗиД-50 Пилот — высокое кроссовое под нижней траверсой!) + кронштейны к стаканам
    const frontFenderMat = spec.frontFenderChrome ? lowerChromeMat : paintMat;
    const fenderCfg = {
      izh:     { radius: wheelRadius + 0.032, startAngle: 0.16, endAngle: Math.PI - 0.12, width: 0.148, skirtDepth: 0.034 },
      ural:    { radius: wheelRadius + 0.054, startAngle: 0.12, endAngle: Math.PI - 0.16, width: 0.172, skirtDepth: 0.050 },
      jawa:    { radius: wheelRadius + 0.028, startAngle: 0.28, endAngle: Math.PI - 0.24, width: 0.142, skirtDepth: 0.028 },
      voskhod: { radius: wheelRadius + 0.050, startAngle: 0.20, endAngle: Math.PI - 0.16, width: 0.152, skirtDepth: 0.036 },
      alpha:   { radius: wheelRadius + 0.026, startAngle: 0.24, endAngle: Math.PI - 0.20, width: 0.116, skirtDepth: 0.026 },
      farmer:  { radius: wheelRadius + 0.026, startAngle: 0.26, endAngle: Math.PI - 0.24, width: 0.118, skirtDepth: 0.028 },
      pilot:   { radius: 0.395, startAngle: 0.56, endAngle: 2.38, width: 0.126, skirtDepth: 0.030 }
    }[spec.id];

    const frontFender = createSculptedFender(fenderCfg, frontFenderMat);
    if (spec.highFrontFender) {
      frontFender.position.set(0, -0.428, -0.085);
      forkGroup.add(frontFender);
    } else {
      frontFender.position.copy(frontWheelLocal);
      frontSliderGroup.add(frontFender);

      // Крепление крыла (на Alpha RX и Дельте — V-образные чёрные стойки от нижнего стакана к переднему и заднему краю крыла; на остальных — хромированная дуга)
      if (isAlpha || isFarmer) {
        const ffStayMat = isAlpha
          ? frameMat
          : new THREE.MeshStandardMaterial({
              color: new THREE.Color(0x16181c).convertSRGBToLinear(),
              roughness: 0.44,
              metalness: 0.36
            });
        const stayR = fenderCfg.radius - fenderCfg.skirtDepth * 0.62;
        const fTheta = 0.56;
        const rTheta = Math.PI - 0.50;
        const fenderAttachX = fenderCfg.width * 0.30;
        for (const sx of [-1, 1]) {
          const lugPos = new THREE.Vector3(sx * 0.084, frontWheelLocal.y + 0.038, frontWheelLocal.z + 0.013);
          const fEnd = new THREE.Vector3(
            sx * fenderAttachX,
            frontWheelLocal.y + Math.sin(fTheta) * stayR,
            frontWheelLocal.z - Math.cos(fTheta) * stayR
          );
          const rEnd = new THREE.Vector3(
            sx * fenderAttachX,
            frontWheelLocal.y + Math.sin(rTheta) * stayR,
            frontWheelLocal.z - Math.cos(rTheta) * stayR
          );

          const forkLug = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.026, 0.030), ffStayMat);
          forkLug.position.copy(lugPos);
          forkLug.rotation.x = rake;

          const fMid = lugPos.clone().lerp(fEnd, 0.56);
          fMid.x = sx * 0.062;
          const rMid = lugPos.clone().lerp(rEnd, 0.56);
          rMid.x = sx * 0.062;

          const frontStay = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3([lugPos, fMid, fEnd]), 10, 0.0046, 7, false),
            ffStayMat
          );
          const rearStay = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3([lugPos, rMid, rEnd]), 10, 0.0046, 7, false),
            ffStayMat
          );

          frontSliderGroup.add(forkLug, frontStay, rearStay);
        }
      } else if (spec.id !== 'jawa') {
        const fenderEdgeX = fenderCfg.width * 0.44;
        for (const sx of [-1, 1]) {
          const stayCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(sx * 0.088, frontWheelLocal.y + 0.02, frontWheelLocal.z + 0.01),
            new THREE.Vector3(sx * fenderEdgeX, frontWheelLocal.y + fenderCfg.radius * 0.56, frontWheelLocal.z - fenderCfg.radius * 0.72),
            new THREE.Vector3(sx * fenderEdgeX, frontWheelLocal.y + fenderCfg.radius * 0.88, frontWheelLocal.z - fenderCfg.radius * 0.22)
          ]);
          frontSliderGroup.add(new THREE.Mesh(new THREE.TubeGeometry(stayCurve, 10, 0.005, 5, false), lowerChromeMat));
        }
      }
    }

    // Передняя чёрная табличка MotoLand под фарой Alpha RX (фото 1)
    if (isAlpha) {
      const mlPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.155, 0.038, 0.012),
        new THREE.MeshStandardMaterial({
          map: textures.createSignTexture('MotoLand', '#14161a', '#ffffff'),
          roughness: 0.35
        })
      );
      mlPlate.position.set(0, 0.042, -0.008);
      mlPlate.rotation.x = rake;
      forkGroup.add(mlPlate);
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
      }, flapMat, spec.frontFenderChrome ? lowerChromeMat : frameMat, lowerChromeMat, rubberMat);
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
      // Пульт и хомут крепления рычага + зеркала плотно вокруг трубы руля
      const switchHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.034, 10), frameMat);
      switchHousing.rotation.z = Math.PI / 2;
      switchHousing.rotation.y = -sx * 0.24;
      switchHousing.position.set(sx * 0.238, 0.248, 0.046);
      forkGroup.add(switchHousing);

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
        leftClutchPivot.position.set(-0.242, 0.245, 0.034);
        const lPivotPin = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.022, 8), chromeMat);
        const lever = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.011, 0.018), chromeMat);
        lever.position.set(-0.058, 0, 0.012);
        lever.rotation.y = 0.22;
        leftClutchPivot.add(lPivotPin, lever);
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

        const rPivotPin = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.022, 8), chromeMat);
        rPivotPin.position.set(0.242, 0.245, 0.034);
        const lever = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.011, 0.018), chromeMat);
        lever.position.set(0.300, 0.245, 0.046);
        lever.rotation.y = -0.22;
        forkGroup.add(rPivotPin, lever);
      }

      // Изогнутый трос от пульта на руле вниз вдоль фары
      const cableCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 0.24, 0.24, 0.036),
        new THREE.Vector3(sx * 0.16, 0.12, -0.02),
        new THREE.Vector3(sx * 0.11, -0.08, -0.04),
        new THREE.Vector3(sx * 0.09, -0.35, -0.12)
      ]);
      forkGroup.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 12, 0.004, 5, false), rubberMat));

      const mirMat = (spec.id === 'jawa' || isMoped) ? frameMat : chromeMat;
      const mirStemMat = (spec.id === 'jawa') ? frameMat : chromeMat;
      const mirCapMat = isMoped ? rubberMat : mirMat;
      const stemBase = new THREE.Vector3(sx * 0.238, 0.258, 0.046);
      const mirPos = new THREE.Vector3(sx * 0.26, 0.42, 0.042);
      const stem = createTubeSegment(stemBase, mirPos, 0.0065, mirStemMat, 6);
      const mirCase = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.046, 0.018, 14), mirCapMat);
      mirCase.rotation.x = Math.PI / 2;
      if (spec.id === 'jawa') mirCase.scale.set(0.8, 1.25, 1.0);
      mirCase.position.copy(mirPos);
      const mirGlass = new THREE.Mesh(new THREE.CircleGeometry(0.042, 14), new THREE.MeshStandardMaterial({
        color: 0xb7d4e6, metalness: 0.9, roughness: 0.08
      }));
      if (spec.id === 'jawa') mirGlass.scale.set(0.8, 1.25, 1.0);
      mirGlass.position.set(mirPos.x, mirPos.y, mirPos.z + 0.01);
      forkGroup.add(stem, mirCase, mirGlass);
    }

    // Рабочая приборная панель (у «Дельты» — два хромированных стакана с башней, у Alpha RX — чёрный моноблок, у остальных — классические приборы)
    const maxDialSpeed = spec.id === 'jawa' ? 160 : (isFarmer ? 120 : (isAlpha ? 140 : (isMoped ? 100 : 140)));
    let speedNeedlePivot = null;
    let rpmNeedlePivot = null;
    let neutralBulbMat = null;
    let highBeamBulbMat = null;
    let dashTurnLeftMat = null;
    let dashTurnRightMat = null;
    let dashGearDisplay = null;
    let dashIgnKeyPivot = null;
    const ignitionHitTargets = [];
    let gaugeZeroRot = 0.72 * Math.PI;
    let gaugeSweepRot = 1.44 * Math.PI;
    let dialMaterials = [];

    const glassLensMat = new THREE.MeshStandardMaterial({
      color: 0xdff2ff,
      roughness: 0.06,
      metalness: 0.25,
      transparent: true,
      opacity: 0.14,
      depthWrite: false
    });

    if (isAlpha || isFarmer) {
      const mConsole = createMopedInstrumentConsole(spec, textures, chromeMat, glassLensMat);
      mConsole.group.position.set(0, 0.268, -0.008);
      mConsole.group.rotation.x = 0.78;
      mConsole.group.scale.setScalar(1.06);
      forkGroup.add(mConsole.group);
      speedNeedlePivot = mConsole.speedNeedlePivot;
      rpmNeedlePivot = mConsole.rpmNeedlePivot;
      neutralBulbMat = mConsole.neutralBulbMat;
      highBeamBulbMat = mConsole.highBeamBulbMat;
      dashTurnLeftMat = mConsole.turnLeftMat;
      dashTurnRightMat = mConsole.turnRightMat;
      dashGearDisplay = mConsole.gearDisplay;
      dashIgnKeyPivot = mConsole.ignKeyPivot;
      if (mConsole.ignitionHitTarget) ignitionHitTargets.push(mConsole.ignitionHitTarget);
      dialMaterials = mConsole.dialMaterials;
      gaugeZeroRot = mConsole.zeroRot;
      gaugeSweepRot = mConsole.sweepRot;
    } else {
      const gaugeConfigs = (spec.id === 'izh' || spec.id === 'jawa' || isMoped)
        ? [{ type: 'speed', x: isMoped ? -0.052 : -0.058 }, { type: 'rpm', x: isMoped ? 0.052 : 0.058 }]
        : [{ type: 'speed', x: 0 }];
      const needleMat = new THREE.MeshBasicMaterial({ color: 0xff4526 });

      for (const cfg of gaugeConfigs) {
        // Стальной кронштейн от верхней траверсы (z = 0.055) прямо к донышку стакана прибора
        forkGroup.add(
          createTubeSegment(
            new THREE.Vector3(cfg.x * 0.72, 0.188, 0.055),
            new THREE.Vector3(cfg.x, 0.242, -0.005),
            0.011,
            frameMat,
            6
          )
        );

        const podGroup = new THREE.Group();
        podGroup.position.set(cfg.x, 0.255, -0.012);
        podGroup.rotation.x = 0.72;
        forkGroup.add(podGroup);

        const podBody = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.062, 20), frameMat);
        podBody.position.y = -0.003;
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
          metalness: 0.05,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1
        });
        dialMaterials.push(dMat);

        const face = new THREE.Mesh(new THREE.CircleGeometry(0.046, 28), dMat);
        dialHolder.add(face);

        // Проработанная 3D-стрелка прибора (+Y = вверх на 12 часов; угол = 0.72*PI - norm * 1.44*PI)
        const needlePivot = createGaugeNeedle(0.038, 0.0034, needleMat, frameMat, chromeMat);
        needlePivot.position.z = 0.0034;
        needlePivot.rotation.z = gaugeZeroRot;
        dialHolder.add(needlePivot);

        if (cfg.type === 'speed') {
          speedNeedlePivot = needlePivot;

          // Контрольные лампочки нейтрали (зелёная N) и дальнего света (синяя Д) в хромированных ободках
          neutralBulbMat = new THREE.MeshStandardMaterial({
            color: 0x358c4b,
            emissive: 0x4cff73,
            emissiveIntensity: 1.6,
            roughness: 0.3
          });
          const nBulb = createJewelLampMesh(0.0034, neutralBulbMat, chromeMat);
          nBulb.position.set(-0.011, -0.017, 0.0018);

          highBeamBulbMat = new THREE.MeshStandardMaterial({
            color: 0x2f6cb0,
            emissive: 0x4da6ff,
            emissiveIntensity: 1.4,
            roughness: 0.3
          });
          const hbBulb = createJewelLampMesh(0.0034, highBeamBulbMat, chromeMat);
          hbBulb.position.set(0.011, -0.017, 0.0018);
          dialHolder.add(nBulb, hbBulb);
        } else {
          rpmNeedlePivot = needlePivot;
        }

        const glassLens = new THREE.Mesh(new THREE.CircleGeometry(0.046, 24), glassLensMat);
        glassLens.position.z = 0.0058;
        glassLens.renderOrder = 2;
        dialHolder.add(glassLens);
      }

      // Функциональный замок зажигания с ключом для классических мотоциклов (между приборами или справа)
      const twinClassic = (spec.id === 'izh' || spec.id === 'jawa' || isMoped);
      const clIgnGroup = new THREE.Group();
      clIgnGroup.position.set(twinClassic ? 0 : 0.062, twinClassic ? 0.254 : 0.244, twinClassic ? -0.002 : -0.012);
      clIgnGroup.rotation.x = 0.72;
      const clLockBody = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.017, 0.022, 14), frameMat);
      const clLockCore = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.024, 14), chromeMat);
      const clKey = createIgnitionKeyGroup(chromeMat, rubberMat);
      clKey.group.position.y = 0.013;
      clIgnGroup.add(clLockBody, clLockCore, clKey.group);
      forkGroup.add(clIgnGroup);
      dashIgnKeyPivot = clKey.pivot;
      ignitionHitTargets.push(clKey.hitMesh);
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

    // Боковые кронштейны («уши») с обжимными хомутами на перьях вилки и передние поворотники
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.044, 0.105), frameMat);
      ear.position.set(sx * 0.096, hlY - 0.008, hlZ + 0.044);
      const forkClampRing = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.046, 12), frameMat);
      forkClampRing.position.set(sx * 0.095, hlY - 0.008, hlZ + 0.092);
      forkClampRing.rotation.x = rake;
      forkGroup.add(ear, forkClampRing);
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

    // 6.5" LED-фара с ангельскими глазками, двумя линзами и боковыми ребристыми секциями (тюнинг в гараже для всех байков)
    const ledHeadlightGroup = new THREE.Group();
    ledHeadlightGroup.position.set(0, hlY, hlZ);
    ledHeadlightGroup.visible = false;
    const ledShellMat = new THREE.MeshStandardMaterial({ color: 0x101215, roughness: 0.34, metalness: 0.45 });
    const ledDishMat = new THREE.MeshStandardMaterial({ color: 0x090b0e, roughness: 0.14, metalness: 0.72 });
    const ledChromeMaskMat = new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.20, metalness: 0.88 });
    const ledHaloRingMat = new THREE.MeshStandardMaterial({
      color: 0xf4f8ff,
      emissive: 0xeaf4ff,
      emissiveIntensity: 1.55,
      roughness: 0.14
    });
    const ledLowOpticMat = new THREE.MeshStandardMaterial({
      color: 0x10151c,
      emissive: 0xeef7ff,
      emissiveIntensity: 0.0,
      roughness: 0.08,
      metalness: 0.65
    });
    const ledHighOpticMat = new THREE.MeshStandardMaterial({
      color: 0x10151c,
      emissive: 0xeef7ff,
      emissiveIntensity: 0.0,
      roughness: 0.08,
      metalness: 0.65
    });
    const ledSideOpticMat = new THREE.MeshStandardMaterial({
      color: 0xc2ccd6,
      emissive: 0xeef7ff,
      emissiveIntensity: 0.0,
      roughness: 0.16,
      metalness: 0.65
    });

    const ledOuterBezel = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.0155, 10, 28), ledShellMat);
    ledOuterBezel.position.set(0, 0, -0.031);
    const ledDish = new THREE.Mesh(new THREE.CircleGeometry(0.093, 28), ledDishMat);
    ledDish.rotation.y = Math.PI;
    ledDish.position.set(0, 0, -0.034);
    const ledHaloRing = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.0048, 8, 36), ledHaloRingMat);
    ledHaloRing.position.set(0, 0, -0.038);
    ledHeadlightGroup.add(ledOuterBezel, ledDish, ledHaloRing);

    // Верхняя и нижняя полусферические линзы-проекторы в тёмно-хромовых оправах
    for (const [py, pr, pMat] of [
      [0.037, 0.023, ledLowOpticMat],
      [-0.036, 0.025, ledHighOpticMat]
    ]) {
      const pBezel = new THREE.Mesh(new THREE.TorusGeometry(pr + 0.0028, 0.0030, 10, 32), ledChromeMaskMat);
      pBezel.position.set(0, py, -0.036);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(pr, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), pMat);
      dome.rotation.x = -Math.PI / 2;
      dome.scale.set(1, 0.55, 1);
      dome.position.set(0, py, -0.035);
      ledHeadlightGroup.add(pBezel, dome);
    }

    // Боковые вертикальные D-секции с ребристыми LED-модулями (слева и справа от линз)
    for (const sx of [-1, 1]) {
      const podFrame = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.044, 0.005), ledChromeMaskMat);
      podFrame.position.set(sx * 0.050, 0.001, -0.035);
      ledHeadlightGroup.add(podFrame);
      for (const ry of [-0.013, 0, 0.013]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.009, 0.008), ledSideOpticMat);
        rib.position.set(sx * 0.050, 0.001 + ry, -0.037);
        ledHeadlightGroup.add(rib);
      }
    }
    forkGroup.add(ledHeadlightGroup);

    // Боковые оранжевые катафоты на кронштейнах фары Восхода-3М (фото 4)
    if (spec.id === 'voskhod') {
      const refAmberMat = new THREE.MeshStandardMaterial({ color: 0xf28d18, emissive: 0x602400, emissiveIntensity: 0.25, roughness: 0.25 });
      for (const sx of [-1, 1]) {
        const refSide = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.014, 12), refAmberMat);
        refSide.rotation.z = Math.PI / 2;
        refSide.position.set(sx * 0.104, hlY - 0.022, hlZ + 0.032);
        forkGroup.add(refSide);
      }
    }

    // Передние поворотники крепятся строго в уши/хомуты фары на перьях вилки (без висячих стоек!)
    for (const sx of [-1, 1]) {
      const fSig = createTurnSignal(sx < 0 ? turnLeftMat : turnRightMat, isMoped ? frameMat : chromeMat, sx, squareSignals);
      fSig.position.set(sx * 0.098, hlY + 0.008, hlZ + 0.084);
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

    // Ветровое стекло (спорт-козырёк и высокое туринговое — навешиваются в 3D-гараже)
    const windshieldGroup = new THREE.Group();
    const wsGlassMat = new THREE.MeshStandardMaterial({
      color: 0xcfe4f5,
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      metalness: 0.12,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const wsSportGroup = new THREE.Group();
    const wsSportArc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.145, 0.175, 18, 1, true, Math.PI * 0.66, Math.PI * 0.68),
      wsGlassMat
    );
    wsSportArc.rotation.x = 0.42;
    wsSportArc.position.set(0, hlY + 0.145, hlZ + 0.055);
    const wsSportRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.136, 0.0045, 6, 18, Math.PI * 0.68),
      rubberMat
    );
    wsSportRim.rotation.set(Math.PI * 0.5 + 0.42, 0, Math.PI * 0.16);
    wsSportRim.position.set(0, hlY + 0.215, hlZ + 0.088);
    wsSportGroup.add(wsSportArc, wsSportRim);
    wsSportGroup.visible = false;

    const wsTourGroup = new THREE.Group();
    const wsTourArc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.165, 0.185, 0.34, 20, 1, true, Math.PI * 0.62, Math.PI * 0.76),
      wsGlassMat
    );
    wsTourArc.rotation.x = 0.26;
    wsTourArc.position.set(0, hlY + 0.225, hlZ + 0.065);
    for (const sx of [-1, 1]) {
      wsTourGroup.add(
        createTubeSegment(
          new THREE.Vector3(sx * 0.085, 0.21, 0.04),
          new THREE.Vector3(sx * 0.105, hlY + 0.145, hlZ + 0.015),
          0.0055,
          chromeMat,
          6
        )
      );
    }
    wsTourGroup.add(wsTourArc);
    wsTourGroup.visible = false;
    windshieldGroup.add(wsSportGroup, wsTourGroup);
    forkGroup.add(windshieldGroup);

    // Доп. LED-фары (ПТФ) по бокам вилки (включаются при горящей фаре)
    const auxLightsGroup = new THREE.Group();
    const auxLedMat = new THREE.MeshStandardMaterial({
      color: 0x454d58,
      emissive: 0xd9eeff,
      emissiveIntensity: 0.0,
      roughness: 0.15
    });
    const auxHaloMat = new THREE.MeshBasicMaterial({
      color: 0xdff2ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    for (const sx of [-1, 1]) {
      auxLightsGroup.add(
        createTubeSegment(
          new THREE.Vector3(sx * 0.095, hlY - 0.055, hlZ + 0.085),
          new THREE.Vector3(sx * 0.142, hlY - 0.055, hlZ + 0.015),
          0.006,
          frameMat,
          6
        )
      );
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.025, 0.048, 14), frameMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(sx * 0.145, hlY - 0.055, hlZ + 0.010);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.026, 14), auxLedMat);
      lens.rotation.y = Math.PI;
      lens.position.set(sx * 0.145, hlY - 0.055, hlZ - 0.015);
      const halo = new THREE.Mesh(new THREE.CircleGeometry(0.062, 14), auxHaloMat);
      halo.rotation.y = Math.PI;
      halo.position.set(sx * 0.145, hlY - 0.055, hlZ - 0.019);
      auxLightsGroup.add(pod, lens, halo);
    }
    auxLightsGroup.visible = false;
    forkGroup.add(auxLightsGroup);

    // Золотые крышки преднатяга вилки при спорт-подвеске
    const forkGoldCaps = new THREE.Group();
    for (const sx of [-0.095, 0.095]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.016, 12), goldAnodMat);
      cap.position.set(sx, 0.214, 0.064);
      cap.rotation.x = rake;
      forkGoldCaps.add(cap);
    }
    forkGoldCaps.visible = false;
    forkGroup.add(forkGoldCaps);

    // Жгут проводки от фары и приборки к раме + трос привода спидометра точно из-под корпуса спидометра
    const spdPodX = (spec.id === 'izh' || spec.id === 'jawa' || isMoped) ? (isMoped ? -0.052 : -0.058) : 0;
    const hlLoom = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, hlY + 0.01, hlZ + 0.055),
          new THREE.Vector3(0.025, hlY + 0.03, hlZ + 0.095),
          new THREE.Vector3(0.014, 0.0, 0.06)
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
          new THREE.Vector3(spdPodX, 0.242, -0.012),
          new THREE.Vector3(-0.072, 0.09, -0.04),
          new THREE.Vector3(-0.088, -0.18, -0.10),
          new THREE.Vector3(-0.084, frontWheelLocal.y + 0.03, frontWheelLocal.z + 0.01)
        ]),
        14,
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
    if (spec.highFrontFender) {
      frontMudFender.position.set(0, -0.428, -0.085);
      forkGroup.add(frontMudFender);
    } else {
      frontMudFender.position.copy(frontWheelLocal);
      frontSliderGroup.add(frontMudFender);
    }
    frontMudFender.castShadow = false;
    frontMudFender.visible = false;
    mudMeshes.push(frontMudFender);

    const rearMudFender = createSculptedFender({
      radius: rearFenderRadius + 0.003,
      startAngle: rearFenderStart,
      endAngle: Math.PI * 0.94,
      width: rearFenderWidth + 0.004,
      skirtDepth: spec.id === 'ural' ? 0.048 : (spec.id === 'izh' ? 0.032 : (isMoped ? 0.028 : 0.036)),
      thickness: 0.004
    }, mudOverlayMat);
    rearMudFender.position.set(0, rearFenderY, rearZ);
    rearMudFender.castShadow = false;
    rearMudFender.visible = false;
    chassis.add(rearMudFender);
    mudMeshes.push(rearMudFender);

    // Брызги на картере, цилиндрах, маятнике, нижней раме и дугах (глушители и стаканы вилки покрыты своими точными слоями)
    addMudPatch(
      chassis,
      new THREE.BoxGeometry(isPilot ? 0.22 : (isMoped ? 0.24 : 0.32), isMoped ? 0.16 : 0.20, isPilot ? 0.32 : (isMoped ? 0.34 : 0.42)),
      new THREE.Vector3(0, isPilot ? 0.395 : ((isAlpha || isFarmer) ? 0.355 : 0.415), isPilot ? -0.098 : ((isAlpha || isFarmer) ? -0.06 : -0.01))
    );
    if (!isAlpha && !isFarmer) {
      addMudPatch(
        chassis,
        new THREE.BoxGeometry(isPilot ? 0.15 : 0.22, isPilot ? 0.15 : 0.20, isPilot ? 0.15 : 0.22),
        new THREE.Vector3(0, isPilot ? 0.525 : 0.585, isPilot ? -0.185 : -0.07)
      );
    }
    if (spec.id === 'ural') {
      for (const sx of [-1, 1]) {
        addMudPatch(chassis, new THREE.BoxGeometry(0.21, 0.18, 0.18), new THREE.Vector3(sx * 0.255, 0.455, -0.05));
      }
    }
    for (const sx of [-1, 1]) {
      addMudPatch(rearSwingarmPivot, new THREE.BoxGeometry(0.036, 0.048, isMoped ? 0.56 : 0.62), new THREE.Vector3(sx * (isMoped ? 0.102 : 0.115), 0, (swingPivotPos.z + rearZ) * 0.5 - swingPivotPos.z));
      if (!isMoped) {
        addMudPatch(chassis, new THREE.BoxGeometry(0.028, 0.032, 0.56), new THREE.Vector3(sx * 0.072, 0.315, -0.04));
      }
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
      const sc = createSidecar(spec, paintMat, frameMat, spokeMat, seatMat, tireMat, alloyMat, rubberMat, wheelRadius, turnRightMat, textures, flapMat, mudOverlayMat, mudMeshes);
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

    const riderAppState = {
      faceHair: 'clean',
      jacketHex: '',
      pantsHex: '',
      scarf: 'none'
    };
    let firstPersonActive = false;
    let flapClock = 0;
    let lastDirtLevel = 0;

    const tmpShockBot = new THREE.Vector3();
    const shiftLeverPivot = engineGroup.userData.shiftLeverPivot || null;
    const kickLeverPivot = engineGroup.userData.kickLeverPivot || null;
    const cleanWhiteCol = new THREE.Color(0xffffff);
    const dirtyTireCol = new THREE.Color(0x6e5234);
    const dirtyFlapCol = new THREE.Color(0x7a5c3a);
    const basePaintCol = new THREE.Color(spec.tankColor);
    const baseFrameCol = new THREE.Color(spec.frameColor);
    if (isMoped) {
      basePaintCol.convertSRGBToLinear();
      baseFrameCol.convertSRGBToLinear();
    }
    const mudBrownCol = new THREE.Color(0x5c462e);
    const dustTanCol = new THREE.Color(0x745d42);
    const baseChromeCol = new THREE.Color(0xeaf0f6);
    const dirtySpokeCol = new THREE.Color(0x6b563e);
    const dirtyExhaustCol = new THREE.Color(0x6e553b);
    const dirtyLowerChrCol = new THREE.Color(0x786248);
    const dirtyUpperChrCol = new THREE.Color(0xb8a690);
    const baseRubberCol = new THREE.Color(0x151618);
    const dirtyRubberCol = new THREE.Color(0x4a3a29);
    const baseAlloyCol = new THREE.Color(0xc2c8ce);
    const dirtyAlloyCol = new THREE.Color(0x6e5740);
    const baseCastCol = new THREE.Color(0x9aa0a6);
    const dirtyCastCol = new THREE.Color(0x5c4631);
    const baseBarrelCol = new THREE.Color(0x5c6268);
    const dirtyBarrelCol = new THREE.Color(0x55422e);
    const baseFinCol = new THREE.Color(0x8a9096);
    const dirtyFinCol = new THREE.Color(0x5c4732);
    const baseRimCol = new THREE.Color(baseRimHex);
    const dirtyRimCol = new THREE.Color(spec.rimBlack ? 0x3b2c1d : 0x7c6448);
    let dispSpeedNorm = 0;
    let dispRpmNorm = 0;
    let headlightMode = 'stock';
    let lastLightsOn = false;
    let lastIsNight = false;
    let lastDrlOn = false;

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
      ignitionHitTargets,
      spec,
      setSidecarEnabled: function (enabled) {
        if (!sidecarGroup) return;
        sidecarGroup.visible = !!enabled;
      },
      setDirtLevel: function (level) {
        const d = Math.max(0, Math.min(1, level || 0));
        lastDirtLevel = d;
        mudOverlayMat.opacity = d * 0.94;
        const showMud = d > 0.02;
        for (let i = 0; i < mudMeshes.length; i++) {
          mudMeshes[i].visible = showMud;
        }
        tireMat.color.copy(cleanWhiteCol).lerp(dirtyTireCol, d);
        flapMat.color.copy(cleanWhiteCol).lerp(dirtyFlapCol, d);
        paintMat.color.copy(basePaintCol).lerp(dustTanCol, d * 0.34);
        paintMat.roughness = 0.16 + d * 0.54;
        frameMat.color.copy(baseFrameCol).lerp(mudBrownCol, d * 0.62);
        frameMat.roughness = 0.44 + d * 0.46;
        rubberMat.color.copy(baseRubberCol).lerp(dirtyRubberCol, d * 0.7);
        spokeMat.color.copy(baseChromeCol).lerp(dirtySpokeCol, d * 0.92);
        spokeMat.roughness = 0.12 + d * 0.74;
        spokeMat.metalness = 0.70 - d * 0.48;
        exhaustChromeMat.color.copy(baseChromeCol).lerp(dirtyExhaustCol, d * 0.88);
        exhaustChromeMat.roughness = 0.12 + d * 0.72;
        exhaustChromeMat.metalness = 0.70 - d * 0.46;
        lowerChromeMat.color.copy(baseChromeCol).lerp(dirtyLowerChrCol, d * 0.86);
        lowerChromeMat.roughness = 0.12 + d * 0.70;
        lowerChromeMat.metalness = 0.70 - d * 0.44;
        chromeMat.color.copy(baseChromeCol).lerp(dirtyUpperChrCol, d * 0.42);
        chromeMat.roughness = 0.12 + d * 0.38;
        alloyMat.color.copy(baseAlloyCol).lerp(dirtyAlloyCol, d);
        alloyMat.roughness = 0.32 + d * 0.56;
        alloyMat.metalness = 0.72 - d * 0.46;
        castMat.color.copy(baseCastCol).lerp(dirtyCastCol, d);
        castMat.roughness = 0.46 + d * 0.44;
        barrelMat.color.copy(baseBarrelCol).lerp(dirtyBarrelCol, d);
        finMat.color.copy(baseFinCol).lerp(dirtyFinCol, d);
        finMat.roughness = 0.44 + d * 0.46;
        rimMat.color.copy(baseRimCol).lerp(dirtyRimCol, d);
        rimMat.roughness = baseRimRough + (0.88 - baseRimRough) * d * 0.78;
        const alphaCustomRim = isAlpha && currentRimHex !== '#eaf0f6' && currentRimHex !== '#d6dfe6';
        castWheelMat.color.copy((!isAlpha || alphaCustomRim) ? baseRimCol : baseFrameCol).lerp(dirtyRimCol, d);
        castWheelMat.roughness = ((alphaCustomRim || !isAlpha) ? baseRimRough : 0.44) + 0.44 * d;
      },
      setTurnSignals: function (leftOn, rightOn, powered) {
        const isPow = powered !== false;
        const lActive = isPow && !!leftOn;
        const rActive = isPow && !!rightOn;
        turnLeftMat.emissiveIntensity = lActive ? 3.5 : 0.14;
        turnLeftMat.color.setHex(lActive ? 0xffc633 : 0xd97d10);
        turnRightMat.emissiveIntensity = rActive ? 3.5 : 0.14;
        turnRightMat.color.setHex(rActive ? 0xffc633 : 0xd97d10);
        if (dashTurnLeftMat) dashTurnLeftMat.emissiveIntensity = lActive ? 2.6 : 0.06;
        if (dashTurnRightMat) dashTurnRightMat.emissiveIntensity = rActive ? 2.6 : 0.06;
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
        const swingLenSpan = Math.max(0.45, rearZ - swingPivotPos.z);
        const swingAngle = Math.asin(Math.max(-0.85, Math.min(0.85, vRear / swingLenSpan)));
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
      updateInstruments: function (speedKmh, rpmNorm, gear, headlightOn, isNight, engineRunning, ignitionOn, ignitionBlend) {
        const isPow = ignitionOn !== false;
        const targetSpd = Math.min(1, Math.max(0, (speedKmh || 0) / maxDialSpeed));
        const targetRpm = (isPow && engineRunning) ? Math.min(1, Math.max(0, rpmNorm || 0)) : 0;
        dispSpeedNorm += (targetSpd - dispSpeedNorm) * 0.22;
        dispRpmNorm += (targetRpm - dispRpmNorm) * 0.26;

        if (dashIgnKeyPivot) {
          const kb = ignitionBlend !== undefined ? ignitionBlend : (isPow ? 1 : 0);
          dashIgnKeyPivot.rotation.y = -kb * 0.85;
        }
        if (speedNeedlePivot) {
          speedNeedlePivot.rotation.z = gaugeZeroRot - dispSpeedNorm * gaugeSweepRot;
        }
        if (rpmNeedlePivot) {
          rpmNeedlePivot.rotation.z = gaugeZeroRot - dispRpmNorm * gaugeSweepRot;
        }
        if (dashGearDisplay) {
          dashGearDisplay.update(gear, isPow && (engineRunning || headlightOn), isPow);
        }
        if (neutralBulbMat) {
          neutralBulbMat.emissiveIntensity = (isPow && gear === 0) ? 1.8 : 0.04;
        }
        if (highBeamBulbMat) {
          highBeamBulbMat.emissiveIntensity = (isPow && headlightOn) ? 1.8 : 0.04;
        }
        const backGlow = isPow
          ? (isNight ? (headlightOn ? 0.95 : 0.35) : (engineRunning ? 0.32 : 0.16))
          : 0.0;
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
        setRiderFirstPerson(riderGroup.userData.refs, firstPersonActive, riderAppState.scarf);
        if (firstPersonActive) {
          headlightBeam.visible = false;
          headlightHalo.visible = false;
        }
      },
      setKickstand: function (deploy) {
        sideKickstand.setDeploy(deploy);
      },
      setHeadlightState: function (on, isNight, drlOn) {
        const active = !!on;
        const night = !!isNight;
        const drl = drlOn !== undefined ? !!drlOn : active;
        lastLightsOn = active;
        lastIsNight = night;
        lastDrlOn = drl;

        const isLed = headlightMode !== 'stock';
        const isAmber = headlightMode === 'led_amber';
        headlightSpot.color.setHex(isLed ? 0xeaf5ff : 0xffe9b5);
        headlightBeamMat.color.setHex(isLed ? 0xdcf0ff : 0xffe9a6);
        headlightHaloMat.color.setHex(isLed ? (isAmber ? 0xffd27d : 0xeaf6ff) : 0xfff0be);

        headlightLensMat.emissiveIntensity = active ? (night ? 2.2 : 1.7) : 0.0;
        headlightLensMat.color.setHex(active ? 0xfff5d4 : 0x555b62);

        ledHaloRingMat.color.setHex(isAmber ? 0xff7b00 : 0xf4f8ff);
        ledHaloRingMat.emissive.setHex(isAmber ? 0xff5200 : 0xeaf4ff);
        ledHaloRingMat.emissiveIntensity = active ? (night ? 2.2 : 1.7) : (drl ? (isAmber ? 1.25 : 1.55) : 0.14);

        const opticGlow = active ? (night ? 2.6 : 2.0) : 0.0;
        ledLowOpticMat.color.setHex(active ? 0xf2f8ff : 0x10151c);
        ledLowOpticMat.emissiveIntensity = opticGlow;
        ledHighOpticMat.color.setHex(active ? 0xf2f8ff : 0x10151c);
        ledHighOpticMat.emissiveIntensity = active ? (night ? 2.6 : 1.75) : 0.0;
        ledSideOpticMat.color.setHex(active ? 0xf4f9ff : 0xc2ccd6);
        ledSideOpticMat.emissiveIntensity = opticGlow * 0.92;

        headlightBeamMat.opacity = night ? (isLed ? 0.28 : 0.22) : 0.025;
        headlightHaloMat.opacity = night ? 0.40 : 0.10;
        headlightBeam.visible = active && !firstPersonActive;
        headlightHalo.visible = active && !firstPersonActive;
        auxLedMat.emissiveIntensity = active ? (night ? 2.4 : 1.8) : 0.0;
        auxLedMat.color.setHex(active ? 0xeaf6ff : 0x454d58);
        auxHaloMat.opacity = (active && !firstPersonActive) ? (night ? 0.35 : 0.10) : 0.0;
      },
      isLedHeadlight: function () {
        return headlightMode !== 'stock';
      },
      applyTuning: function (tuneCfg) {
        const t = tuneCfg || {};
        wsSportGroup.visible = t.windshield === 'sport';
        wsTourGroup.visible = t.windshield === 'touring';
        topCaseGroup.visible = !!t.topCase;
        auxLightsGroup.visible = !!t.auxLight;
        headlightMode = t.headlightType || 'stock';
        const isLed = headlightMode !== 'stock';
        hlBezel.visible = !isLed;
        headlightLens.visible = !isLed;
        ledHeadlightGroup.visible = isLed;
        rig.setHeadlightState(lastLightsOn, lastIsNight, lastDrlOn);
        crashBarsGroup.visible = t.crashBars !== undefined ? !!t.crashBars : !!spec.hasCrashBars;
        const hasSportSusp = (t.suspensionStage || 0) > 0;
        sportSuspGroup.visible = hasSportSusp;
        forkGoldCaps.visible = hasSportSusp;

        const isSportEx = t.exhaustType === 'sport';
        for (let i = 0; i < exhaustAssemblies.length; i++) {
          const ex = exhaustAssemblies[i];
          if (ex.userData.stockMuffler) ex.userData.stockMuffler.visible = !isSportEx;
          if (ex.userData.sportMuffler) ex.userData.sportMuffler.visible = isSportEx;
        }
        const showKnobs = t.tireType === 'offroad';
        for (let i = 0; i < knobbyTires.length; i++) {
          knobbyTires[i].visible = showKnobs;
        }
        tireMat.roughness = t.tireType === 'slick' ? 0.46 : (showKnobs ? 0.94 : 0.84);
      },
      headlightPosLocal: new THREE.Vector3(0, hlY, hlZ - 0.08),
      headlightTargetLocal: new THREE.Vector3(0, -1.2, -22),
      updateRiderPose: function (steerAngle, leanAngle, speedMs, dt, inMenu, poseExtras) {
        if (riderGroup.userData.refs && riderGroup.userData.refs.updatePose) {
          riderGroup.userData.refs.updatePose(steerAngle, leanAngle, speedMs, dt, inMenu, poseExtras);
        }
      },
      applyAppearance: function (bikeHex, frameHex, riderCfg, rimHex) {
        if (bikeHex) {
          basePaintCol.set(bikeHex);
          if (isMoped) basePaintCol.convertSRGBToLinear();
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
          baseFrameCol.set(frameHex);
          if (isMoped) baseFrameCol.convertSRGBToLinear();
        }
        if (rimHex) {
          currentRimHex = String(rimHex).toLowerCase();
          baseRimCol.set(rimHex);
          if (isMoped) baseRimCol.convertSRGBToLinear();
        }
        if (bikeHex || frameHex || rimHex) {
          rig.setDirtLevel(lastDirtLevel);
        }
        applyRiderAppearance(riderGroup.userData.refs, riderCfg, textures, riderAppState, firstPersonActive);
      }
    };

    return rig;
  }

  /** Builds a standalone walking character rig that mirrors rider customization. */
  function createWalkerRig(textures, riderCfg) {
    const root = new THREE.Group();
    const dummySpec = {
      id: 'walker',
      isMoped: false,
      hasSidecar: false,
      jacketColor: (riderCfg && riderCfg.jacketColor) || '#362a22',
      helmetColor: (riderCfg && riderCfg.helmetColor) || '#e8e2d3'
    };
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.45, metalness: 0.5 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x151618, roughness: 0.88, metalness: 0.04 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe6edf4, roughness: 0.14, metalness: 0.72 });

    const riderGroup = createDetailedRider(dummySpec, frameMat, rubberMat, chromeMat, textures);
    root.add(riderGroup);

    const refs = riderGroup.userData.refs;
    const appState = {
      faceHair: 'clean',
      jacketHex: '',
      pantsHex: '',
      scarf: 'none'
    };
    let firstPersonActive = false;

    if (riderCfg) {
      applyRiderAppearance(refs, riderCfg, textures, appState, false);
    }
    if (refs && refs.updateWalkPose) {
      refs.updateWalkPose(0, 0, 0, true, 0, 0, 0.016);
    }

    return {
      root,
      riderGroup,
      eyeAnchor: refs ? refs.eyeAnchor : null,
      setFirstPerson: function (fp) {
        firstPersonActive = !!fp;
        setRiderFirstPerson(refs, firstPersonActive, appState.scarf);
      },
      applyAppearance: function (cfg) {
        applyRiderAppearance(refs, cfg, textures, appState, firstPersonActive);
      },
      updateWalkPose: function (walkSpeed, walkPhase, verticalVel, isGrounded, headYaw, headPitch, dt) {
        if (refs && refs.updateWalkPose) {
          refs.updateWalkPose(walkSpeed, walkPhase, verticalVel, isGrounded, headYaw, headPitch, dt);
        }
      }
    };
  }

  window.SovietMoto.BIKE_SPECS = BIKE_SPECS;
  window.SovietMoto.buildBikeMesh = buildBikeMesh;
  window.SovietMoto.createWalkerRig = createWalkerRig;
})();
