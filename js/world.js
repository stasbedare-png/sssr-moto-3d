(function () {
  window.SovietMoto = window.SovietMoto || {};

  const WORLD_SIZE = 1600;
  const WORLD_HALF = WORLD_SIZE / 2;
  const WATER_LEVEL = -1.8;

  // Ключевые контрольные точки кольцевого шоссе (замкнутый маршрут)
  const RING_CONTROL_POINTS = [
    [0, 55],
    [0, -110],
    [0, -260],
    [65, -390],
    [245, -435],
    [420, -325],
    [455, -115],
    [435, -35],    // Прямой заезд на мост
    [435, 30],     // Центр моста через реку
    [435, 95],     // Прямой съезд с моста
    [400, 175],
    [245, 330],
    [35, 365],
    [-210, 330],
    [-380, 165],
    [-395, -95],
    [-265, -225],
    [-145, -130],
    [-95, 30],
    [-35, 78]
  ];

  // Просёлочная грунтовка через центр и леса
  const DIRT_CONTROL_POINTS = [
    [-370, -85],
    [-220, 20],
    [-60, 155],
    [130, 110],
    [260, -10],
    [175, -165],
    [20, -210]
  ];

  // Ответвление к промзоне
  const IND_CONTROL_POINTS = [
    [245, -435],
    [315, -320],
    [330, -220],
    [420, -325]
  ];

  function catmullRomSpline(pts, closed, samplesPerSeg) {
    const res = [];
    const n = pts.length;
    const count = closed ? n : n - 1;
    for (let i = 0; i < count; i++) {
      const p0 = pts[(i - 1 + n) % n];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[(i + 2) % n];
      const cp0 = (!closed && i === 0) ? p1 : p0;
      const cp3 = (!closed && i === n - 2) ? p2 : p3;
      for (let s = 0; s < samplesPerSeg; s++) {
        const t = s / samplesPerSeg;
        const t2 = t * t;
        const t3 = t2 * t;
        const x = 0.5 * (
          2 * p1[0] +
          (-cp0[0] + p2[0]) * t +
          (2 * cp0[0] - 5 * p1[0] + 4 * p2[0] - cp3[0]) * t2 +
          (-cp0[0] + 3 * p1[0] - 3 * p2[0] + cp3[0]) * t3
        );
        const z = 0.5 * (
          2 * p1[1] +
          (-cp0[1] + p2[1]) * t +
          (2 * cp0[1] - 5 * p1[1] + 4 * p2[1] - cp3[1]) * t2 +
          (-cp0[1] + 3 * p1[1] - 3 * p2[1] + cp3[1]) * t3
        );
        res.push({ x, z });
      }
    }
    if (!closed) {
      const last = pts[n - 1];
      res.push({ x: last[0], z: last[1] });
    }
    return res;
  }

  const ringRoad = catmullRomSpline(RING_CONTROL_POINTS, true, 16);
  const dirtRoad = catmullRomSpline(DIRT_CONTROL_POINTS, false, 14);
  const indRoad = catmullRomSpline(IND_CONTROL_POINTS, false, 10);

  function distToSegmentSq(px, pz, ax, az, bx, bz) {
    const abx = bx - ax;
    const abz = bz - az;
    const lenSq = abx * abx + abz * abz;
    if (lenSq < 1e-6) {
      const dx = px - ax;
      const dz = pz - az;
      return { distSq: dx * dx + dz * dz, t: 0 };
    }
    let t = ((px - ax) * abx + (pz - az) * abz) / lenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const cx = ax + abx * t;
    const cz = az + abz * t;
    const dx = px - cx;
    const dz = pz - cz;
    return { distSq: dx * dx + dz * dz, t };
  }

  function minRoadDist(px, pz, pts, closed) {
    let bestSq = Infinity;
    const len = closed ? pts.length : pts.length - 1;
    for (let i = 0; i < len; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const d = distToSegmentSq(px, pz, a.x, a.z, b.x, b.z);
      if (d.distSq < bestSq) bestSq = d.distSq;
    }
    return Math.sqrt(bestSq);
  }

  // Высота рельефа без сглаживания под дороги
  function rawTerrainHeight(x, z) {
    // Плавные холмы среднерусской возвышенности (не уходят ниже WATER_LEVEL кроме озера и реки)
    let h = 5.4 +
      Math.sin(x * 0.0055) * Math.cos(z * 0.005) * 3.8 +
      Math.sin((x + z) * 0.009) * 1.7 +
      Math.cos(x * 0.017 - z * 0.013) * 0.8;

    // Возвышенность на северо-востоке и юго-западе
    const hillDist1 = Math.hypot(x - 530, z + 430);
    if (hillDist1 < 220) {
      h += Math.pow(1 - hillDist1 / 220, 2) * 20;
    }
    const hillDist2 = Math.hypot(x + 540, z + 390);
    if (hillDist2 < 200) {
      h += Math.pow(1 - hillDist2 / 200, 2) * 17;
    }

    // Плоские плато для посёлка, гаражей, промзоны и аэродрома
    const villageDist = Math.hypot(x - 0, z + 200);
    const garageDist = Math.hypot(x - 0, z - 15);
    const indDist = Math.hypot(x - 330, z + 225);
    const airDist = Math.max(Math.abs(x + 240) / 195, Math.abs(z - 285) / 48);

    const flatten = (dist, inner, outer, target) => {
      if (dist < outer) {
        const k = dist <= inner ? 1 : 1 - (dist - inner) / (outer - inner);
        const smooth = k * k * (3 - 2 * k);
        h = h * (1 - smooth) + target * smooth;
      }
    };

    flatten(garageDist, 45, 95, 1.2);
    flatten(villageDist, 100, 175, 1.5);
    flatten(indDist, 75, 130, 2.2);
    if (airDist < 1.5) {
      const k = airDist <= 1.0 ? 1 : 1 - (airDist - 1.0) / 0.5;
      const smooth = k * k * (3 - 2 * k);
      h = h * (1 - smooth) + 2.0 * smooth;
    }

    // Озеро "Зеркальное" вокруг (150, 215)
    const lakeDist = Math.hypot((x - 150) * 0.92, (z - 215) * 1.15);
    if (lakeDist < 118) {
      const k = lakeDist < 72 ? 1 : 1 - (lakeDist - 72) / 46;
      const smooth = k * k * (3 - 2 * k);
      h = h * (1 - smooth) + (-4.2) * smooth;
    }

    // Река от озера через мост (435, 30) на восток
    if (x > 160) {
      const riverCenterZ = 195 - (x - 160) * 0.58 + Math.sin(x * 0.025) * 14;
      const riverDist = Math.abs(z - riverCenterZ);
      if (riverDist < 36) {
        const k = riverDist < 14 ? 1 : 1 - (riverDist - 14) / 22;
        const smooth = k * k * (3 - 2 * k);
        h = h * (1 - smooth) + (-4.0) * smooth;
      }
    }

    // Краевой вал границы карты
    const edgeDist = Math.max(Math.abs(x), Math.abs(z));
    if (edgeDist > 690) {
      const e = Math.min(1, (edgeDist - 690) / 110);
      h += e * e * 22;
    }

    return h;
  }

  function isOnBridge(x, z) {
    // Мост через реку в районе x: [418..455], z: [-10..70]
    return x > 416 && x < 454 && z > -14 && z < 76;
  }

  let bridgeStartY = null;
  let bridgeEndY = null;

  function bridgeDeckHeight(z) {
    if (bridgeStartY === null) {
      bridgeStartY = getTerrainHeight(435, -14.05) + 0.14;
      bridgeEndY = getTerrainHeight(435, 76.05) + 0.14;
    }
    const t = Math.max(0, Math.min(1, (z - (-14)) / 90));
    const baseLine = bridgeStartY * (1 - t) + bridgeEndY * t;
    return baseLine + Math.sin(t * Math.PI) * 2.2;
  }

  function getTerrainHeight(x, z) {
    let h = rawTerrainHeight(x, z);

    // Если мост — дорога по нему идёт над водой, но рельеф под ним остаётся рекой
    if (isOnBridge(x, z)) {
      return h;
    }

    // Лёгкое выравнивание рельефа вдоль кольцевого шоссе и грунтовки
    const dRing = minRoadDist(x, z, ringRoad, true);
    if (dRing < 16) {
      // Берем среднюю высоту по бокам, чтобы полотно не перекашивало
      const avg = (rawTerrainHeight(x - 6, z) + rawTerrainHeight(x + 6, z) +
        rawTerrainHeight(x, z - 6) + rawTerrainHeight(x, z + 6)) * 0.25;
      const k = dRing < 6.5 ? 1 : 1 - (dRing - 6.5) / 9.5;
      const smooth = k * k * (3 - 2 * k);
      h = h * (1 - smooth * 0.72) + Math.max(WATER_LEVEL + 0.9, avg) * (smooth * 0.72);
    }

    const dDirt = minRoadDist(x, z, dirtRoad, false);
    if (dDirt < 10) {
      const k = dDirt < 4 ? 1 : 1 - (dDirt - 4) / 6;
      const smooth = k * k * (3 - 2 * k);
      h = h * (1 - smooth * 0.35) + Math.max(WATER_LEVEL + 0.6, h) * (smooth * 0.35);
    }

    return h;
  }

  // Полная высота опоры для мотоцикла (с учётом моста и трамплинов!)
  function getGroundInfo(x, z, ramps) {
    const terrainY = getTerrainHeight(x, z);
    let y = terrainY;
    let surface = 'grass';
    let onBridge = false;

    if (isOnBridge(x, z)) {
      const deckY = bridgeDeckHeight(z);
      if (Math.abs(x - 435) < 7.2) {
        y = deckY;
        surface = 'asphalt';
        onBridge = true;
      }
    }

    if (!onBridge) {
      if (terrainY < WATER_LEVEL - 0.05) {
        surface = 'water';
      } else if (terrainY < WATER_LEVEL + 0.55) {
        surface = 'sand';
      }

      // Аэродром ВПП
      if (x > -430 && x < -60 && z > 272 && z < 302) {
        surface = 'concrete';
        y = Math.max(y, 2.13);
      } else {
        const dRing = minRoadDist(x, z, ringRoad, true);
        const dInd = minRoadDist(x, z, indRoad, false);
        if (dRing < 5.7 || dInd < 5.2) {
          surface = 'asphalt';
          y += 0.14;
        } else if (x > -34 && x < -5.6 && z > -18 && z < 32) {
          surface = 'concrete';
          y = Math.max(y, 1.28);
        } else if (x > 5.7 && x < 34 && z > -15 && z < 15) {
          surface = 'concrete';
          y = Math.max(y, 1.28);
        } else if (x > -64 && x < -20 && z > -158 && z < -114) {
          surface = 'asphalt';
        } else {
          const dDirt = minRoadDist(x, z, dirtRoad, false);
          if (dDirt < 4.0 && terrainY > WATER_LEVEL + 0.1) {
            surface = 'dirt';
            y += 0.12;
          }
        }
      }
    }

    // Деревянный пирс на озере "Зеркальное" (92, 200, угол 0.35*PI, 3.4 x 16)
    {
      const pierAngle = Math.PI * 0.35;
      const dx = x - 92;
      const dz = z - 200;
      const cosA = Math.cos(-pierAngle);
      const sinA = Math.sin(-pierAngle);
      const lx = dx * cosA - dz * sinA;
      const lz = dx * sinA + dz * cosA;
      if (Math.abs(lx) <= 1.75 && Math.abs(lz) <= 8.05) {
        const pierTop = WATER_LEVEL + 0.73;
        if (pierTop > y) {
          y = pierTop;
          surface = 'wood';
        }
      }
    }

    // Проверка трамплинов
    let rampSlope = 0;
    if (ramps) {
      for (let i = 0; i < ramps.length; i++) {
        const r = ramps[i];
        const dx = x - r.x;
        const dz = z - r.z;
        const forward = dx * r.dirX + dz * r.dirZ;
        const side = -dx * r.dirZ + dz * r.dirX;
        if (Math.abs(side) <= r.halfW && forward >= -r.halfL && forward <= r.halfL) {
          const t = (forward + r.halfL) / (2 * r.halfL);
          const rampY = r.baseY + t * r.height;
          if (rampY > y) {
            y = rampY;
            surface = 'wood';
            rampSlope = Math.atan2(r.height, 2 * r.halfL);
          }
        }
      }
    }

    return { y, surface, onBridge, rampSlope };
  }

  function getTerrainNormal(x, z, ramps) {
    const eps = 0.6;
    const hL = getGroundInfo(x - eps, z, ramps).y;
    const hR = getGroundInfo(x + eps, z, ramps).y;
    const hD = getGroundInfo(x, z - eps, ramps).y;
    const hU = getGroundInfo(x, z + eps, ramps).y;
    const v = new THREE.Vector3(hL - hR, 2 * eps, hD - hU).normalize();
    return v;
  }

  function getLocationName(x, z) {
    if (Math.hypot(x - 20, z) < 17) return 'Мотосалон (Выбор техники)';
    if (Math.hypot(x, z - 5) < 75) return 'Гаражный кооператив';
    if (Math.hypot(x + 42, z + 135) < 42) return 'АЗС-76 (Заправка)';
    if (Math.hypot(x, z + 210) < 155) return 'Посёлок «Светлый Путь»';
    if (Math.hypot(x - 330, z + 225) < 120) return 'Промзона и стройка';
    if (x > -450 && x < -40 && z > 220 && z < 350) return 'Старый аэродром';
    if (Math.hypot(x - 150, z - 215) < 135) return 'Озеро «Зеркальное»';
    if (isOnBridge(x, z)) return 'Мост через реку';
    if (x > 250 && z > -20 && z < 160) return 'Речная долина';
    return 'Просёлки и Берёзовая роща';
  }

  function buildRoadRibbon(points, closed, width, yOffset, material, useBridgeDeck) {
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];
    const half = width * 0.5;
    let distAcc = 0;

    const count = closed ? points.length + 1 : points.length;
    for (let i = 0; i < count; i++) {
      const curr = points[i % points.length];
      const prev = points[(i - 1 + points.length) % points.length];
      const next = points[(i + 1) % points.length];

      let tx, tz;
      if (!closed && i === 0) {
        tx = next.x - curr.x;
        tz = next.z - curr.z;
      } else if (!closed && i === count - 1) {
        tx = curr.x - prev.x;
        tz = curr.z - prev.z;
      } else {
        tx = next.x - prev.x;
        tz = next.z - prev.z;
      }

      const len = Math.hypot(tx, tz) || 1;
      tx /= len;
      tz /= len;
      const nx = -tz;
      const nz = tx;

      if (i > 0) {
        distAcc += Math.hypot(curr.x - prev.x, curr.z - prev.z);
      }

      const lx = curr.x + nx * half;
      const lz = curr.z + nz * half;
      const rx = curr.x - nx * half;
      const rz = curr.z - nz * half;

      let ly = getTerrainHeight(lx, lz) + yOffset;
      let cy = getTerrainHeight(curr.x, curr.z) + yOffset;
      let ry = getTerrainHeight(rx, rz) + yOffset;

      if (useBridgeDeck && isOnBridge(curr.x, curr.z)) {
        const by = bridgeDeckHeight(curr.z) + 0.05;
        ly = by;
        cy = by;
        ry = by;
      }

      positions.push(lx, ly, lz, curr.x, cy, curr.z, rx, ry, rz);
      normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
      uvs.push(0, distAcc / 12, 0.5, distAcc / 12, 1, distAcc / 12);

      if (i < count - 1) {
        const base = i * 3;
        // Левая половина дороги (left -> center) и правая (center -> right)
        indices.push(
          base, base + 3, base + 1,
          base + 1, base + 3, base + 4,
          base + 1, base + 4, base + 2,
          base + 2, base + 4, base + 5
        );
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, material);
    mesh.receiveShadow = true;
    return mesh;
  }

  function createWorld(scene, textures, initialMapMode) {
    let mapMode = initialMapMode || 'test';
    const worldGroup = new THREE.Group();
    const testGroup = new THREE.Group();
    scene.add(worldGroup);
    scene.add(testGroup);

    const sovietColliders = [];   // { type: 'circle'|'box', x, z, r } или { minX, maxX, minZ, maxZ }
    const sovietRamps = [];       // { x, z, dirX, dirZ, halfW, halfL, height, baseY }
    const testColliders = [];
    const testRamps = [];
    const testFeatures = [];      // { minX, maxX, minZ, maxZ, evalY, surface, kind }
    const colliders = sovietColliders;
    const ramps = sovietRamps;
    const nightLights = []; // Огни, включающиеся ночью
    const emissiveMats = [];

    // 1. Меш рельефа (плотная сетка для точного совпадения с физикой)
    const segs = 220;
    const terrainGeo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, segs, segs);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const tmpCol = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const vy = getTerrainHeight(vx, vz);
      posAttr.setY(i, vy);

      // Цвет вершины (sRGB -> Linear для точной цветопередачи с ACESFilmic)
      let r = 0.24, g = 0.42, b = 0.17;
      if (vy < WATER_LEVEL - 0.1) {
        r = 0.22; g = 0.27; b = 0.20;
      } else if (vy < WATER_LEVEL + 0.7) {
        r = 0.72; g = 0.64; b = 0.43;
      } else if (vy > 11) {
        const t = Math.min(1, (vy - 11) / 14);
        r = 0.28 + t * 0.14;
        g = 0.41 - t * 0.05;
        b = 0.19 + t * 0.08;
      } else {
        const patch = Math.sin(vx * 0.03) * Math.cos(vz * 0.027);
        r = 0.23 + patch * 0.04;
        g = 0.41 + patch * 0.05;
        b = 0.16 + patch * 0.02;
      }
      tmpCol.setRGB(r, g, b).convertSRGBToLinear();
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }

    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      map: textures.grass,
      vertexColors: true,
      roughness: 0.95,
      metalness: 0.02
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    worldGroup.add(terrainMesh);

    // 2. Вода (озеро и река)
    const waterGeo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x1e5c70,
      roughness: 0.16,
      metalness: 0.35,
      transparent: true,
      opacity: 0.84
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.position.y = WATER_LEVEL;
    waterMesh.receiveShadow = true;
    worldGroup.add(waterMesh);

    // 3. Дороги
    const asphaltMat = new THREE.MeshStandardMaterial({
      map: textures.asphalt,
      roughness: 0.86,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2
    });
    const dirtMat = new THREE.MeshStandardMaterial({
      map: textures.dirt,
      roughness: 0.96,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });

    worldGroup.add(buildRoadRibbon(ringRoad, true, 11.4, 0.14, asphaltMat, true));
    worldGroup.add(buildRoadRibbon(indRoad, false, 10.2, 0.14, asphaltMat, false));
    worldGroup.add(buildRoadRibbon(dirtRoad, false, 7.8, 0.12, dirtMat, false));

    // Площадка Аэродрома (бетонная ВПП)
    const runwayMat = new THREE.MeshStandardMaterial({
      map: textures.runway.clone(),
      roughness: 0.85
    });
    runwayMat.map.repeat.set(1, 22);
    runwayMat.map.needsUpdate = true;
    const runway = new THREE.Mesh(new THREE.BoxGeometry(28, 0.35, 360), runwayMat);
    runway.rotation.y = Math.PI / 2;
    runway.position.set(-245, 1.95, 287);
    runway.receiveShadow = true;
    worldGroup.add(runway);

    // Бетонная площадка у гаражей (слева от дороги) и у Мотосалона (справа от дороги)
    const padGeo = new THREE.BoxGeometry(28, 0.25, 48);
    const padMat = new THREE.MeshStandardMaterial({ color: 0x5c5f62, roughness: 0.9 });
    const garagePad = new THREE.Mesh(padGeo, padMat);
    garagePad.position.set(-19.6, 1.15, 7);
    garagePad.receiveShadow = true;
    worldGroup.add(garagePad);

    const showroomPad = new THREE.Mesh(new THREE.BoxGeometry(28.2, 0.25, 30), padMat);
    showroomPad.position.set(19.8, 1.15, 0);
    showroomPad.receiveShadow = true;
    worldGroup.add(showroomPad);

    // 4. Мост через реку (x = 435, z от -14 до 76)
    const bridgeMat = new THREE.MeshStandardMaterial({ color: 0x767a7e, roughness: 0.85 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x3f4c54, roughness: 0.55, metalness: 0.5 });
    for (let s = 0; s < 12; s++) {
      const z1 = -14 + (s / 12) * 90;
      const z2 = -14 + ((s + 1) / 12) * 90;
      const ym = (bridgeDeckHeight(z1) + bridgeDeckHeight(z2)) * 0.5;
      const dy = bridgeDeckHeight(z2) - bridgeDeckHeight(z1);
      const len = Math.hypot(7.5, dy);
      const seg = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.7, len + 0.3), bridgeMat);
      seg.position.set(435, ym - 0.3, (z1 + z2) * 0.5);
      seg.rotation.x = -Math.atan2(dy, 7.5);
      seg.castShadow = true;
      seg.receiveShadow = true;
      worldGroup.add(seg);

      // Отбойники по краям моста
      for (const side of [-6.4, 6.4]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.0, len + 0.25), steelMat);
        rail.position.set(435 + side, ym + 0.45, (z1 + z2) * 0.5);
        rail.rotation.x = seg.rotation.x;
        rail.castShadow = true;
        worldGroup.add(rail);
      }
    }
    // Опоры моста и коллайдеры перил
    for (const pz of [5, 30, 55]) {
      for (const px of [430, 440]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 9.0, 2.5), bridgeMat);
        pillar.position.set(px, -1.5, pz);
        pillar.castShadow = true;
        worldGroup.add(pillar);
      }
    }
    colliders.push({ type: 'box', minX: 428.0, maxX: 429.2, minZ: -14, maxZ: 76 });
    colliders.push({ type: 'box', minX: 440.8, maxX: 442.0, minZ: -14, maxZ: 76 });

    // Вспомогательная функция добавления коробки с коллайдером
    function addBuildingBox(x, z, w, h, d, mat, rotY, yBase) {
      const base = yBase !== undefined ? yBase : getTerrainHeight(x, z);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, base + h * 0.5 - 0.15, z);
      if (rotY) mesh.rotation.y = rotY;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      worldGroup.add(mesh);

      if (!rotY) {
        colliders.push({
          type: 'box',
          minX: x - w * 0.5,
          maxX: x + w * 0.5,
          minZ: z - d * 0.5,
          maxZ: z + d * 0.5
        });
      } else {
        const r = Math.hypot(w, d) * 0.42;
        colliders.push({ type: 'circle', x, z, r });
      }
      return { mesh, base };
    }

    // 5. Гаражный кооператив (слева от стартовой дороги, лицом на восток — бокс №3 открыт как 3D-гараж тюнинга!)
    const metalMat = new THREE.MeshStandardMaterial({ map: textures.metal, roughness: 0.65, metalness: 0.35 });
    const darkDoorMat = new THREE.MeshStandardMaterial({ color: 0x35443e, roughness: 0.7, metalness: 0.3 });
    for (let i = 0; i < 5; i++) {
      if (i === 2) continue;
      const gx = -24;
      const gz = -8 + i * 7.2;
      addBuildingBox(gx, gz, 7.5, 3.1, 6.2, metalMat, 0, 1.2);
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.35, 4.4), darkDoorMat);
      door.position.set(gx + 3.78, 1.2 + 1.18, gz);
      worldGroup.add(door);
    }
    // Вывеска ГСК-1
    const signPostMat = new THREE.MeshStandardMaterial({ color: 0x45494e, metalness: 0.5 });
    const gskSign = new THREE.Mesh(
      new THREE.BoxGeometry(7.0, 1.9, 0.25),
      new THREE.MeshStandardMaterial({ map: textures.createSignTexture('ГСК «СИГНАЛ»', '#224739', '#f5e6c0', 'СОВЕТСКИЕ МОТОЦИКЛЫ') })
    );
    gskSign.position.set(-19.5, 4.4, -14);
    gskSign.rotation.y = Math.PI * 0.25;
    worldGroup.add(gskSign);
    const poleL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.6, 8), signPostMat);
    poleL.position.set(-21.5, 2.9, -16);
    const poleR = poleL.clone();
    poleR.position.set(-17.5, 2.9, -12);
    worldGroup.add(poleL, poleR);
    colliders.push({ type: 'circle', x: -21.5, z: -16, r: 0.34 });
    colliders.push({ type: 'circle', x: -17.5, z: -12, r: 0.34 });

    // 5А. Отдельное здание «МОТОСАЛОН» (стеклянный павильон выбора техники с подиумами)
    function addShowroomBuilding(targetGroup, targetColliders, cx, cz, baseY) {
      const floorMat = new THREE.MeshStandardMaterial({ color: 0xcbd2da, roughness: 0.55 });
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xe6e3da, roughness: 0.8 });
      const roofCreamMat = new THREE.MeshStandardMaterial({ color: 0xd8d3c4, roughness: 0.6 });
      const trimBlueMat = new THREE.MeshStandardMaterial({ color: 0x194885, roughness: 0.45, metalness: 0.25 });
      const trimRedMat = new THREE.MeshStandardMaterial({ color: 0xb82820, roughness: 0.5 });
      const steelColMat = new THREE.MeshStandardMaterial({ color: 0x262e38, roughness: 0.45, metalness: 0.65 });
      const glassMat = new THREE.MeshStandardMaterial({
        color: 0x9bd2f5,
        transparent: true,
        opacity: 0.26,
        roughness: 0.12,
        metalness: 0.35
      });
      const podMat = new THREE.MeshStandardMaterial({ color: 0xf1f4f8, roughness: 0.38, metalness: 0.2 });
      const podGlowMat = new THREE.MeshBasicMaterial({ color: 0x4da6ff });

      const addBox = (lx, ly, lz, w, h, d, mat, cast = true) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(cx + lx, baseY + ly, cz + lz);
        m.castShadow = cast;
        m.receiveShadow = true;
        targetGroup.add(m);
        return m;
      };

      // Плитка зала и цоколь
      addBox(0.3, 0.10, 0, 10.6, 0.22, 21.4, floorMat, false);
      // Задняя стена, тёмная контрастная стена-витрина за техникой и боковые крылья
      addBox(4.8, 2.65, 0, 0.6, 5.2, 21.0, wallMat);
      addBox(4.42, 1.55, 0, 0.18, 2.7, 18.8, new THREE.MeshStandardMaterial({ color: 0x24303e, roughness: 0.72 }));
      addBox(0.2, 2.65, -10.2, 9.8, 5.2, 0.6, wallMat);
      addBox(0.2, 2.65, 10.2, 9.8, 5.2, 0.6, wallMat);

      // Панорамная остеклённая витрина со стальными стойками (лицом к -X)
      for (const mz of [-9.9, -6.6, -2.6, 2.6, 6.6, 9.9]) {
        addBox(-4.25, 2.65, mz, 0.24, 5.2, 0.24, steelColMat);
      }
      addBox(-4.25, 4.95, 0, 0.28, 0.5, 20.4, steelColMat);
      addBox(-4.25, 0.36, -6.2, 0.22, 0.72, 7.6, trimBlueMat);
      addBox(-4.25, 0.36, 6.2, 0.22, 0.72, 7.6, trimBlueMat);
      addBox(-4.25, 2.65, -6.2, 0.08, 4.1, 7.4, glassMat, false);
      addBox(-4.25, 2.65, 6.2, 0.08, 4.1, 7.4, glassMat, false);
      addBox(-4.25, 4.25, 0, 0.08, 1.1, 5.0, glassMat, false);

      // Выступающий козырёк-навес и фирменная облицовка
      addBox(-0.6, 5.45, 0, 12.6, 0.58, 22.4, roofCreamMat);
      addBox(-0.6, 5.82, 0, 12.7, 0.26, 22.5, trimBlueMat);
      addBox(-0.6, 6.02, 0, 12.75, 0.14, 22.55, trimRedMat);

      // Две колонны навеса по краям площадки
      for (const pz of [-9.6, 9.6]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 5.2, 10), steelColMat);
        col.position.set(cx - 6.2, baseY + 2.6, cz + pz);
        col.castShadow = true;
        targetGroup.add(col);
        targetColliders.push({ type: 'circle', x: cx - 6.2, z: cz + pz, r: 0.45 });
      }

      // Большая фасадная вывеска «МОТОСАЛОН» (ниже верхней панели HUD при виде от входа)
      const signMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 1.75, 11.2),
        new THREE.MeshStandardMaterial({
          map: textures.createSignTexture('МОТОСАЛОН', '#163f73', '#ffffff', 'ВЫБОР МОТОЦИКЛОВ И МОПЕДОВ')
        })
      );
      signMesh.position.set(cx - 5.5, baseY + 6.45, cz);
      targetGroup.add(signMesh);

      // 3 выставочных подиума с подсветкой внутри зала
      const podiumSpots = [];
      for (const pz of [-5.4, 0, 5.4]) {
        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.72, 0.24, 24), podMat);
        plinth.position.set(cx + 0.5, baseY + 0.22, cz + pz);
        plinth.receiveShadow = true;
        const glowRing = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.045, 8, 28), podGlowMat);
        glowRing.rotation.x = Math.PI / 2;
        glowRing.position.set(cx + 0.5, baseY + 0.33, cz + pz);
        targetGroup.add(plinth, glowRing);
        podiumSpots.push({
          x: cx + 0.5,
          y: baseY + 0.34,
          z: cz + pz,
          rotY: pz === 0 ? -Math.PI * 0.5 : (pz < 0 ? -Math.PI * 0.62 : -Math.PI * 0.38)
        });
      }

      // Внутренний светильник павильона для ночи
      const hallLight = new THREE.PointLight(0xdceeff, 0, 26, 1.4);
      hallLight.position.set(cx - 1.2, baseY + 4.4, cz);
      targetGroup.add(hallLight);
      nightLights.push(hallLight);

      // Коллайдер зала павильона
      targetColliders.push({
        type: 'box',
        minX: cx - 4.5,
        maxX: cx + 5.2,
        minZ: cz - 10.6,
        maxZ: cz + 10.6
      });

      return podiumSpots;
    }

    const sovietShowroomSpots = addShowroomBuilding(worldGroup, colliders, 23.0, 0, 1.28);

    // 5Б. Открытый заездной 3D-ГАРАЖ (Тюнинг, покраска, установка деталей, обслуживание)
    function addTuningGarageBuilding(targetGroup, targetColliders, cx, cz, baseY) {
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x4b525a, roughness: 0.78 });
      const innerWallMat = new THREE.MeshStandardMaterial({ color: 0x727980, roughness: 0.82 });
      const roofMat = new THREE.MeshStandardMaterial({ color: 0x2f363d, roughness: 0.65, metalness: 0.35 });
      const trimGreenMat = new THREE.MeshStandardMaterial({ color: 0x22684c, roughness: 0.48, metalness: 0.25 });
      const steelMat2 = new THREE.MeshStandardMaterial({ color: 0x242a30, roughness: 0.42, metalness: 0.65 });
      const floorConcreteMat = new THREE.MeshStandardMaterial({ color: 0x52575e, roughness: 0.85 });
      const epoxyPadMat = new THREE.MeshStandardMaterial({ color: 0x2e353d, roughness: 0.45, metalness: 0.15 });
      const stripeYellowMat = new THREE.MeshStandardMaterial({ color: 0xe6a82e, roughness: 0.55 });
      const redToolMat = new THREE.MeshStandardMaterial({ color: 0xb82820, roughness: 0.4, metalness: 0.3 });
      const tirePropMat = new THREE.MeshStandardMaterial({ color: 0x18191c, roughness: 0.9 });

      const addGBox = (lx, ly, lz, w, h, d, mat, cast = true) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(cx + lx, baseY + ly, cz + lz);
        m.castShadow = cast;
        m.receiveShadow = true;
        targetGroup.add(m);
        return m;
      };

      // Гладкий пол внутри бокса и заездной пандус-площадка (+X открыто!)
      addGBox(0.3, 0.02, 0, 10.6, 0.05, 6.8, floorConcreteMat, false);
      addGBox(0.15, 0.048, 0, 4.4, 0.02, 3.1, epoxyPadMat, false);
      // Жёлтая разметка сервисного подъёмника
      addGBox(0.15, 0.056, -1.52, 4.4, 0.01, 0.08, stripeYellowMat, false);
      addGBox(0.15, 0.056, 1.52, 4.4, 0.01, 0.08, stripeYellowMat, false);

      // Три несущие стены (задняя и две боковые; передняя полностью открыта для заезда!)
      addGBox(-4.1, 1.95, 0, 0.36, 3.9, 6.6, wallMat);
      addGBox(-3.90, 1.95, 0, 0.08, 3.7, 6.2, innerWallMat, false);
      addGBox(0, 1.95, -3.15, 8.4, 3.9, 0.34, wallMat);
      addGBox(0, 1.95, 3.15, 8.4, 3.9, 0.34, wallMat);

      // Крыша с козырьком, балками и поднятыми вверх рольставнями на въезде
      addGBox(0.2, 4.02, 0, 9.2, 0.28, 7.0, roofMat);
      addGBox(4.35, 3.85, 0, 0.85, 0.38, 7.05, trimGreenMat);
      for (const sz of [-2.85, 2.85]) {
        addGBox(4.15, 1.95, sz, 0.36, 3.9, 0.62, steelMat2);
      }
      addGBox(4.15, 3.45, 0, 0.38, 0.72, 5.2, steelMat2);
      // Вал поднятой рулонной двери над проёмом (высота проёма 3.1м)
      const shutterDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 5.1, 12), steelMat2);
      shutterDrum.rotation.x = Math.PI / 2;
      shutterDrum.position.set(cx + 3.85, baseY + 3.22, cz);
      targetGroup.add(shutterDrum);

      // Вывеска над въездом «ГАРАЖ • ТЮНИНГ»
      const gSign = new THREE.Mesh(
        new THREE.BoxGeometry(0.26, 1.15, 5.2),
        new THREE.MeshStandardMaterial({
          map: textures.createSignTexture('ГАРАЖ • ТЮНИНГ', '#184232', '#f7f2e4', 'ДЕТАЛИ • ПОКРАСКА • РЕМОНТ')
        })
      );
      gSign.position.set(cx + 4.78, baseY + 4.35, cz);
      targetGroup.add(gSign);

      // Внутренний антураж мастерской (верстак, красная тележка с инструментом, компрессор, покрышки)
      addGBox(-3.35, 0.48, -1.65, 0.85, 0.92, 2.1, steelMat2);
      addGBox(-3.35, 0.96, -1.65, 0.90, 0.06, 2.15, new THREE.MeshStandardMaterial({ color: 0x8f6b47, roughness: 0.8 }));
      addGBox(-3.45, 0.56, 1.45, 0.65, 1.08, 1.05, redToolMat);
      addGBox(-3.20, 1.65, -0.1, 0.08, 1.1, 2.4, steelMat2);
      const compTank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.82, 12), redToolMat);
      compTank.rotation.x = Math.PI / 2;
      compTank.position.set(-2.95 + cx, baseY + 0.34, cz + 2.38);
      targetGroup.add(compTank);

      for (let ti = 0; ti < 3; ti++) {
        const spare = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.11, 8, 16), tirePropMat);
        spare.rotation.x = Math.PI / 2;
        spare.position.set(cx - 1.6, baseY + 0.14 + ti * 0.22, cz - 2.42);
        targetGroup.add(spare);
      }

      // Яркие потолочные лампы дневного света внутри гаража (освещают байк при тюнинге)
      const lampBarMat = new THREE.MeshBasicMaterial({ color: 0xfff3d9 });
      for (const lx of [-1.2, 1.5]) {
        addGBox(lx, 3.78, 0, 1.35, 0.06, 0.22, lampBarMat, false);
      }
      const bayLight = new THREE.PointLight(0xffe9c7, 1.35, 18, 1.3);
      bayLight.position.set(cx + 0.3, baseY + 3.45, cz);
      targetGroup.add(bayLight);

      // Коллайдеры ТОЛЬКО для задней и боковых стен — въезд (+X) полностью свободен!
      targetColliders.push(
        { type: 'box', minX: cx - 4.45, maxX: cx - 3.75, minZ: cz - 3.45, maxZ: cz + 3.45 },
        { type: 'box', minX: cx - 4.45, maxX: cx + 4.45, minZ: cz - 3.45, maxZ: cz - 2.85 },
        { type: 'box', minX: cx - 4.45, maxX: cx + 4.45, minZ: cz + 2.85, maxZ: cz + 3.45 }
      );
    }

    addTuningGarageBuilding(worldGroup, colliders, -24.5, 6.4, 1.24);

    // 6. Посёлок «Светлый Путь»
    const panelMat = new THREE.MeshStandardMaterial({
      map: textures.panel,
      emissiveMap: textures.panelEmissive,
      emissive: new THREE.Color(0xffb554),
      emissiveIntensity: 0.0,
      roughness: 0.85
    });
    emissiveMats.push(panelMat);

    // Пятиэтажные Хрущёвки
    const khrushPositions = [
      { x: -34, z: -225, w: 32, h: 16.5, d: 13 },
      { x: -34, z: -268, w: 32, h: 16.5, d: 13 },
      { x: 36, z: -200, w: 14, h: 16.5, d: 30 },
      { x: -75, z: -205, w: 14, h: 16.5, d: 30 }
    ];
    for (const k of khrushPositions) {
      const { base } = addBuildingBox(k.x, k.z, k.w, k.h, k.d, panelMat);
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(k.w + 0.8, 0.7, k.d + 0.8),
        new THREE.MeshStandardMaterial({ color: 0x3b3d40, roughness: 0.9 })
      );
      roof.position.set(k.x, base + k.h + 0.15, k.z);
      worldGroup.add(roof);
    }

    // Деревенские избы с двускатными крышами
    const logMat = new THREE.MeshStandardMaterial({ map: textures.log, roughness: 0.88 });
    const roofMat = new THREE.MeshStandardMaterial({ map: textures.roof, roughness: 0.8 });
    const izbaList = [
      [-32, -168], [-55, -168], [32, -155], [56, -155],
      [34, -275], [60, -275], [-68, -260], [-88, -235]
    ];
    for (const [ix, iz] of izbaList) {
      const { base } = addBuildingBox(ix, iz, 9.5, 4.0, 8.0, logMat);
      const roofGeo = new THREE.ConeGeometry(7.2, 3.2, 4);
      roofGeo.rotateY(Math.PI / 4);
      const roofMesh = new THREE.Mesh(roofGeo, roofMat);
      roofMesh.position.set(ix, base + 5.4, iz);
      roofMesh.castShadow = true;
      worldGroup.add(roofMesh);
    }

    // Сельмаг (магазин)
    const brickMat = new THREE.MeshStandardMaterial({ map: textures.brick, roughness: 0.86 });
    addBuildingBox(26, -118, 16, 5.2, 11, brickMat);
    const selmagSign = new THREE.Mesh(
      new THREE.BoxGeometry(10, 1.8, 0.25),
      new THREE.MeshStandardMaterial({ map: textures.createSignTexture('СЕЛЬМАГ', '#8b241c', '#ffe9b8', 'ПРОДУКТЫ • ХОЗТОВАРЫ') })
    );
    selmagSign.position.set(26, getTerrainHeight(26, -118) + 6.1, -112.5);
    worldGroup.add(selmagSign);

    // АЗС-76 (Советская заправка на (-42, -135))
    const azsBase = getTerrainHeight(-42, -135);
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0xd8d3c4, roughness: 0.6 });
    const azsRoof = new THREE.Mesh(new THREE.BoxGeometry(16, 0.8, 12), canopyMat);
    azsRoof.position.set(-42, azsBase + 5.2, -135);
    azsRoof.castShadow = true;
    worldGroup.add(azsRoof);
    const redStripe = new THREE.Mesh(
      new THREE.BoxGeometry(16.2, 0.9, 12.2),
      new THREE.MeshStandardMaterial({ color: 0xb82e23, roughness: 0.5 })
    );
    redStripe.position.set(-42, azsBase + 5.9, -135);
    worldGroup.add(redStripe);
    const azsSign = new THREE.Mesh(
      new THREE.BoxGeometry(7.5, 1.5, 0.25),
      new THREE.MeshStandardMaterial({ map: textures.createSignTexture('АЗС №76', '#1e4a73', '#fff3d4', 'АИ-76 • АИ-93 • ДТ') })
    );
    azsSign.position.set(-42, azsBase + 7.2, -129);
    worldGroup.add(azsSign);
    // Колонки и опоры АЗС
    for (const px of [-47, -37]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.2, 0.65), canopyMat);
      col.position.set(px, azsBase + 2.6, -135);
      col.castShadow = true;
      worldGroup.add(col);
      colliders.push({ type: 'circle', x: px, z: -135, r: 0.6 });
    }
    const pumpMat = new THREE.MeshStandardMaterial({ color: 0xd68924, roughness: 0.5 });
    for (const px of [-44, -40]) {
      const pump = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.7, 0.7), pumpMat);
      pump.position.set(px, azsBase + 0.85, -135);
      worldGroup.add(pump);
      colliders.push({ type: 'circle', x: px, z: -135, r: 0.7 });
    }

    // Дом Культуры и памятник со звездой
    addBuildingBox(60, -238, 22, 7.5, 18, brickMat);
    const dkSign = new THREE.Mesh(
      new THREE.BoxGeometry(11, 2.0, 0.25),
      new THREE.MeshStandardMaterial({ map: textures.createSignTexture('ДОМ КУЛЬТУРЫ', '#962319', '#ffe8b0', 'ИМ. 60-ЛЕТИЯ ОКТЯБРЯ') })
    );
    dkSign.position.set(48.8, getTerrainHeight(60, -238) + 6.3, -238);
    dkSign.rotation.y = -Math.PI / 2;
    worldGroup.add(dkSign);

    // Монумент со звездой на площади
    const monY = getTerrainHeight(22, -238);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.4, 4.2), bridgeMat);
    plinth.position.set(22, monY + 0.7, -238);
    const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.9, 6.2, 4), bridgeMat);
    obelisk.position.set(22, monY + 4.5, -238);
    obelisk.rotation.y = Math.PI / 4;
    const starMat = new THREE.MeshStandardMaterial({ color: 0xd12820, emissive: 0x550804, roughness: 0.35 });
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), starMat);
    star.position.set(22, monY + 8.1, -238);
    worldGroup.add(plinth, obelisk, star);
    colliders.push({ type: 'circle', x: 22, z: -238, r: 2.4 });

    // Автобусная остановка на въезде в посёлок
    const busY = getTerrainHeight(9.5, -108);
    const busRoof = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.3, 6.8), canopyMat);
    busRoof.position.set(9.5, busY + 2.8, -108);
    const busBack = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.7, 6.6), brickMat);
    busBack.position.set(11.0, busY + 1.35, -108);
    worldGroup.add(busRoof, busBack);
    colliders.push({ type: 'box', minX: 10.6, maxX: 11.4, minZ: -111.5, maxZ: -104.5 });

    // 7. Промзона и бетонный забор ПО-2 (ромбы)
    const indBase = getTerrainHeight(345, -220);
    addBuildingBox(358, -210, 26, 11, 34, brickMat, 0, indBase);
    // Труба котельной
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.0, 28, 12), brickMat);
    chimney.position.set(340, indBase + 14, -240);
    chimney.castShadow = true;
    worldGroup.add(chimney);
    colliders.push({ type: 'circle', x: 340, z: -240, r: 2.1 });
    // Водонапорная башня
    const towerLeg = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 13, 10), brickMat);
    towerLeg.position.set(298, getTerrainHeight(298, -245) + 6.5, -245);
    const towerTop = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.6, 4.5, 12), metalMat);
    towerTop.position.set(298, getTerrainHeight(298, -245) + 14.5, -245);
    worldGroup.add(towerLeg, towerTop);
    colliders.push({ type: 'circle', x: 298, z: -245, r: 2.0 });

    // Секции забора ПО-2 вдоль промзоны
    const fenceMat = new THREE.MeshStandardMaterial({ map: textures.fence, roughness: 0.9 });
    for (let i = 0; i < 10; i++) {
      const fx = 305 + i * 8;
      const fz = -182;
      addBuildingBox(fx, fz, 7.9, 2.5, 0.35, fenceMat);
    }

    // 8. Трамплины для прыжков (в промзоне, на аэродроме, у гаражей и в лесу)
    const woodRampMat = new THREE.MeshStandardMaterial({ map: textures.log, roughness: 0.85 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xe09c2b, roughness: 0.6 });
    function addRamp(x, z, dirX, dirZ, width, length, height) {
      const len = Math.hypot(dirX, dirZ) || 1;
      const dx = dirX / len;
      const dz = dirZ / len;
      const baseY = getTerrainHeight(x, z);

      // Клин-призма трамплина
      const shape = new THREE.Shape();
      shape.moveTo(-length * 0.5, 0);
      shape.lineTo(length * 0.5, 0);
      shape.lineTo(length * 0.5, height);
      shape.closePath();

      const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
      extrudeGeo.translate(0, 0, -width * 0.5);
      // По умолчанию форма в XY (+X вперед, +Y вверх, ширина по Z).
      // Поворачиваем на +90 по Y, чтобы +X стал -Z (или сонаправляем с atan2)
      const angle = Math.atan2(dx, dz);
      const rampMesh = new THREE.Mesh(extrudeGeo, woodRampMat);
      rampMesh.position.set(x, baseY - 0.1, z);
      rampMesh.rotation.y = angle - Math.PI / 2;
      rampMesh.castShadow = true;
      rampMesh.receiveShadow = true;
      worldGroup.add(rampMesh);

      // Предупреждающая оранжевая полоса на краю вылета
      const edgeStripe = new THREE.Mesh(new THREE.BoxGeometry(width, 0.25, 0.55), stripeMat);
      edgeStripe.position.set(x + dx * (length * 0.5 - 0.3), baseY + height - 0.12, z + dz * (length * 0.5 - 0.3));
      edgeStripe.rotation.y = angle;
      worldGroup.add(edgeStripe);

      ramps.push({
        x,
        z,
        dirX: dx,
        dirZ: dz,
        halfW: width * 0.5,
        halfL: length * 0.5,
        height,
        baseY
      });
    }

    addRamp(18, -30, 0, -1, 5.5, 9.0, 2.2);          // Трамплин у гаражей
    addRamp(-185, 287, -1, 0, 7.5, 11.0, 2.8);       // Большой трамплин на аэродроме
    addRamp(-295, 287, 1, 0, 7.5, 11.0, 2.8);        // Встречный трамплин на аэродроме
    addRamp(318, -205, 0, -1, 6.0, 10.0, 2.6);       // Трамплин в промзоне
    addRamp(35, 130, 1, 0.3, 5.5, 9.5, 2.3);         // Лесной трамплин у озера

    // 9. Фонарные столбы в посёлке и у гаражей (работают ночью!)
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xffeed0,
      emissive: 0xffba5c,
      emissiveIntensity: 0.1
    });
    emissiveMats.push(bulbMat);
    const lampSpots = [
      [-7, 10], [-7, -45], [7, -120], [-7, -170], [7, -220], [-7, -270],
      [-30, -125], [30, -238], [322, -220]
    ];
    for (let i = 0; i < lampSpots.length; i++) {
      const [lx, lz] = lampSpots[i];
      const ly = getTerrainHeight(lx, lz);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 6.2, 6), signPostMat);
      post.position.set(lx, ly + 3.1, lz);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.12), signPostMat);
      arm.position.set(lx + (lx < 0 ? 0.6 : -0.6), ly + 6.1, lz);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), bulbMat);
      bulb.position.set(lx + (lx < 0 ? 1.1 : -1.1), ly + 5.95, lz);
      worldGroup.add(post, arm, bulb);
      colliders.push({ type: 'circle', x: lx, z: lz, r: 0.38 });

      if (i % 2 === 0) {
        const ptLight = new THREE.PointLight(0xffb454, 0, 32, 1.6);
        ptLight.position.set(bulb.position.x, bulb.position.y - 0.3, bulb.position.z);
        worldGroup.add(ptLight);
        nightLights.push(ptLight);
      }
    }

    // 10. Деревья (Берёзы и Сосны через InstancedMesh — 60 FPS!)
    const treeCountBirch = 280;
    const treeCountPine = 280;

    const birchPositions = [];
    const pinePositions = [];
    let seed = 4242;
    function nextRand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    function canPlaceTree(x, z) {
      if (Math.abs(x) > 700 || Math.abs(z) > 700) return false;
      const y = getTerrainHeight(x, z);
      if (y < WATER_LEVEL + 0.9) return false;
      if (Math.hypot(x, z - 5) < 55) return false;       // Гаражи
      if (Math.hypot(x, z + 205) < 120) return false;    // Посёлок
      if (Math.hypot(x - 335, z + 225) < 85) return false;// Промзона
      if (x > -455 && x < -45 && z > 240 && z < 330) return false; // Аэродром
      if (minRoadDist(x, z, ringRoad, true) < 10.5) return false;
      if (minRoadDist(x, z, indRoad, false) < 9.5) return false;
      if (minRoadDist(x, z, dirtRoad, false) < 7.5) return false;
      return true;
    }

    let guard = 0;
    while ((birchPositions.length < treeCountBirch || pinePositions.length < treeCountPine) && guard < 12000) {
      guard++;
      const tx = (nextRand() - 0.5) * 1380;
      const tz = (nextRand() - 0.5) * 1380;
      if (!canPlaceTree(tx, tz)) continue;
      const ty = getTerrainHeight(tx, tz);
      const scale = 0.8 + nextRand() * 0.55;
      if (birchPositions.length < treeCountBirch && nextRand() > 0.45) {
        birchPositions.push({ x: tx, y: ty, z: tz, scale });
      } else if (pinePositions.length < treeCountPine) {
        pinePositions.push({ x: tx, y: ty, z: tz, scale });
      }
      colliders.push({ type: 'circle', x: tx, z: tz, r: 0.48 * scale });
    }

    // Берёзы
    const bTrunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 5.4, 7);
    const bTrunkMat = new THREE.MeshStandardMaterial({ map: textures.birch, roughness: 0.85 });
    const bCrownGeo = new THREE.DodecahedronGeometry(2.1, 1);
    const bCrownMat = new THREE.MeshStandardMaterial({ color: 0x568d37, roughness: 0.85 });

    const bTrunks = new THREE.InstancedMesh(bTrunkGeo, bTrunkMat, birchPositions.length);
    const bCrowns = new THREE.InstancedMesh(bCrownGeo, bCrownMat, birchPositions.length);
    bTrunks.castShadow = true;
    bCrowns.castShadow = true;

    const dummy = new THREE.Object3D();
    birchPositions.forEach((p, idx) => {
      dummy.position.set(p.x, p.y + 2.6 * p.scale, p.z);
      dummy.scale.set(p.scale, p.scale, p.scale);
      dummy.rotation.set(0, idx * 1.1, 0);
      dummy.updateMatrix();
      bTrunks.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(p.x, p.y + 5.6 * p.scale, p.z);
      dummy.scale.set(p.scale * 1.1, p.scale * 1.25, p.scale * 1.1);
      dummy.updateMatrix();
      bCrowns.setMatrixAt(idx, dummy.matrix);
    });
    worldGroup.add(bTrunks, bCrowns);

    // Сосны
    const pTrunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 6.2, 7);
    const pTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.9 });
    const pCrownGeo = new THREE.ConeGeometry(2.3, 6.5, 7);
    const pCrownMat = new THREE.MeshStandardMaterial({ color: 0x264e2b, roughness: 0.88 });

    const pTrunks = new THREE.InstancedMesh(pTrunkGeo, pTrunkMat, pinePositions.length);
    const pCrowns = new THREE.InstancedMesh(pCrownGeo, pCrownMat, pinePositions.length);
    pTrunks.castShadow = true;
    pCrowns.castShadow = true;

    pinePositions.forEach((p, idx) => {
      dummy.position.set(p.x, p.y + 3.0 * p.scale, p.z);
      dummy.scale.set(p.scale, p.scale, p.scale);
      dummy.rotation.set(0, idx * 0.7, 0);
      dummy.updateMatrix();
      pTrunks.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(p.x, p.y + 7.1 * p.scale, p.z);
      dummy.scale.set(p.scale, p.scale, p.scale);
      dummy.updateMatrix();
      pCrowns.setMatrixAt(idx, dummy.matrix);
    });
    worldGroup.add(pTrunks, pCrowns);

    // 11. Стога сена и пирс у озера
    const hayMat = new THREE.MeshStandardMaterial({ color: 0xc29e44, roughness: 0.95 });
    const haySpots = [[-130, -40], [-150, -65], [140, -90], [180, -45], [85, 65]];
    for (const [hx, hz] of haySpots) {
      const hy = getTerrainHeight(hx, hz);
      const hay = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 1), hayMat);
      hay.scale.set(1.2, 0.9, 1.2);
      hay.position.set(hx, hy + 1.1, hz);
      hay.castShadow = true;
      worldGroup.add(hay);
      colliders.push({ type: 'circle', x: hx, z: hz, r: 2.2 });
    }

    // Деревянный пирс на озере "Зеркальное"
    const pier = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.35, 16), woodRampMat);
    pier.position.set(92, WATER_LEVEL + 0.55, 200);
    pier.rotation.y = Math.PI * 0.35;
    pier.castShadow = true;
    pier.receiveShadow = true;
    worldGroup.add(pier);

    // =========================================================================
    // ТЕСТОВЫЙ ПОЛИГОН (СЕРАЯ КЛЕТЧАТАЯ КАРТА ДЛЯ ПОДВЕСКИ И ТРАМПЛИНОВ)
    // =========================================================================
    const testFloorMat = new THREE.MeshStandardMaterial({
      map: textures.testGrid,
      roughness: 0.88,
      metalness: 0.04
    });
    const testFloor = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), testFloorMat);
    testFloor.rotation.x = -Math.PI / 2;
    testFloor.receiveShadow = true;
    testGroup.add(testFloor);

    const testBlockMat = new THREE.MeshStandardMaterial({
      map: textures.testBlock,
      roughness: 0.78,
      metalness: 0.08
    });
    const testRampEdgeMat = new THREE.MeshStandardMaterial({ color: 0xe39b28, roughness: 0.5 });
    const testLaneLineMat = new THREE.MeshStandardMaterial({ color: 0x3b3f44, roughness: 0.9 });
    const testSignPostMat = new THREE.MeshStandardMaterial({ color: 0x45494e, metalness: 0.5 });

    // Вспомогательная функция: объёмная сетчатая фигура для кочек/волн/столов с точным совпадением физики!
    function addTestSurfaceFeature(minX, maxX, minZ, maxZ, segX, segZ, evalY, opts) {
      const o = opts || {};
      const mat = o.mat || testBlockMat;
      const surface = o.surface || 'bump';
      const nx = segX + 1;
      const nz = segZ + 1;
      const pos = [];
      const uvs = [];
      const idx = [];

      for (let iz = 0; iz <= segZ; iz++) {
        const tz = iz / segZ;
        const z = minZ + tz * (maxZ - minZ);
        for (let ix = 0; ix <= segX; ix++) {
          const tx = ix / segX;
          const x = minX + tx * (maxX - minX);
          const y = Math.max(0, evalY(x, z));
          pos.push(x, y, z);
          uvs.push(x * 0.25, z * 0.25);
        }
      }

      for (let iz = 0; iz < segZ; iz++) {
        for (let ix = 0; ix < segX; ix++) {
          const a = iz * nx + ix;
          const b = a + 1;
          const c = (iz + 1) * nx + ix;
          const d = c + 1;
          idx.push(a, c, b, b, c, d);
        }
      }

      // Закрываем боковые юбки по краям (minX, maxX, minZ, maxZ) до y = -0.02
      const addSkirt = (getPointTop) => {
        const baseIdx = pos.length / 3;
        const len = getPointTop.count;
        for (let k = 0; k < len; k++) {
          const p = getPointTop(k);
          pos.push(p.x, p.y, p.z);
          uvs.push((p.x + p.z) * 0.25, p.y * 0.25);
          pos.push(p.x, -0.02, p.z);
          uvs.push((p.x + p.z) * 0.25, 0);
        }
        for (let k = 0; k < len - 1; k++) {
          const i0 = baseIdx + k * 2;
          const i1 = i0 + 1;
          const i2 = i0 + 2;
          const i3 = i0 + 3;
          if (getPointTop.flip) {
            idx.push(i0, i1, i2, i2, i1, i3);
          } else {
            idx.push(i0, i2, i1, i1, i2, i3);
          }
        }
      };

      const leftSide = (k) => {
        const z = minZ + (k / segZ) * (maxZ - minZ);
        return { x: minX, y: Math.max(0, evalY(minX, z)), z };
      };
      leftSide.count = nz;
      leftSide.flip = true;
      addSkirt(leftSide);

      const rightSide = (k) => {
        const z = minZ + (k / segZ) * (maxZ - minZ);
        return { x: maxX, y: Math.max(0, evalY(maxX, z)), z };
      };
      rightSide.count = nz;
      rightSide.flip = false;
      addSkirt(rightSide);

      const frontSide = (k) => {
        const x = minX + (k / segX) * (maxX - minX);
        return { x, y: Math.max(0, evalY(x, minZ)), z: minZ };
      };
      frontSide.count = nx;
      frontSide.flip = false;
      addSkirt(frontSide);

      const backSide = (k) => {
        const x = minX + (k / segX) * (maxX - minX);
        return { x, y: Math.max(0, evalY(x, maxZ)), z: maxZ };
      };
      backSide.count = nx;
      backSide.flip = true;
      addSkirt(backSide);

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(idx);
      geo.computeVertexNormals();

      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      testGroup.add(mesh);

      testFeatures.push({
        minX, maxX, minZ, maxZ,
        evalY,
        surface,
        kind: o.kind || 'bump',
        label: o.label || ''
      });
    }

    function addTestRamp(x, z, dirX, dirZ, width, length, height, kindLabel) {
      const len = Math.hypot(dirX, dirZ) || 1;
      const dx = dirX / len;
      const dz = dirZ / len;
      const shape = new THREE.Shape();
      shape.moveTo(-length * 0.5, 0);
      shape.lineTo(length * 0.5, 0);
      shape.lineTo(length * 0.5, height);
      shape.closePath();

      const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
      extrudeGeo.translate(0, 0, -width * 0.5);
      // Масштабируем UV, чтобы клетка на трамплинах оставалась ровно 1x1 м
      const uvAttr = extrudeGeo.attributes.uv;
      if (uvAttr) {
        for (let i = 0; i < uvAttr.count; i++) {
          uvAttr.setXY(i, uvAttr.getX(i) * 0.25, uvAttr.getY(i) * 0.25);
        }
        uvAttr.needsUpdate = true;
      }

      const angle = Math.atan2(dx, dz);
      const rampMesh = new THREE.Mesh(extrudeGeo, testBlockMat);
      rampMesh.position.set(x, 0, z);
      rampMesh.rotation.y = angle - Math.PI / 2;
      rampMesh.castShadow = true;
      rampMesh.receiveShadow = true;
      testGroup.add(rampMesh);

      const edgeStripe = new THREE.Mesh(new THREE.BoxGeometry(width, 0.22, 0.55), testRampEdgeMat);
      edgeStripe.position.set(x + dx * (length * 0.5 - 0.28), height - 0.10, z + dz * (length * 0.5 - 0.28));
      edgeStripe.rotation.y = angle;
      testGroup.add(edgeStripe);

      testRamps.push({
        x, z, dirX: dx, dirZ: dz,
        halfW: width * 0.5,
        halfL: length * 0.5,
        height,
        baseY: 0,
        label: kindLabel || 'Трамплин'
      });
    }

    function addTestSign(x, z, title, sub, rotY) {
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 1.5, 0.18),
        new THREE.MeshStandardMaterial({ map: textures.createSignTexture(title, '#2e3338', '#f5e6c0', sub), roughness: 0.6 })
      );
      sign.position.set(x, 3.2, z);
      sign.rotation.y = rotY || 0;
      sign.castShadow = true;
      const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), testSignPostMat);
      pL.position.set(x - Math.cos(rotY || 0) * 1.9, 1.6, z + Math.sin(rotY || 0) * 1.9);
      const pR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), testSignPostMat);
      pR.position.set(x + Math.cos(rotY || 0) * 1.9, 1.6, z - Math.sin(rotY || 0) * 1.9);
      testGroup.add(sign, pL, pR);
      testColliders.push({ type: 'circle', x: pL.position.x, z: pL.position.z, r: 0.34 });
      testColliders.push({ type: 'circle', x: pR.position.x, z: pR.position.z, r: 0.34 });
    }

    // Разметочные серые полосы-коридоры на полигоне
    for (const lx of [-38, -24, -10, 6, 23, 42]) {
      const laneBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 290), testLaneLineMat);
      laneBar.position.set(lx, 0.008, -115);
      laneBar.receiveShadow = true;
      testGroup.add(laneBar);
    }

    // 1) ЦЕНТРАЛЬНАЯ ЛИНИЯ (X = 0): Прогрессия трамплинов + приёмник
    addTestRamp(0, -44, 0, -1, 7.6, 8.0, 1.35, 'Малый трамплин 1.35м');
    addTestRamp(0, -96, 0, -1, 8.6, 10.0, 2.55, 'Средний трамплин 2.55м');
    addTestRamp(0, -162, 0, -1, 10.0, 12.0, 4.25, 'Большой трамплин 4.25м');
    addTestRamp(0, -245, 0, 1, 10.0, 11.0, 3.0, 'Обратный трамплин 3.0м');
    addTestSign(5.5, -24, 'ТРАМПЛИНЫ', '1.35м • 2.55м • 4.25м', 0);

    // 2) ПОЛОСА СЛЕВА-1 (X = -15): «Стиральная доска» (гребёнка) -> «Лежачие полицейские» -> «Косые бугры»
    addTestSign(-15, -13, 'ПОДВЕСКА: ГРЕБЁНКА', 'ЧАСТЫЕ ВОЛНЫ И БУГРЫ', 0);
    // 2А. Стиральная доска Z = -18..-76 (шаг 3.2м, высота 0.16м)
    addTestSurfaceFeature(-18.2, -11.8, -76, -18, 8, 120, (x, z) => {
      const dist = -18 - z; // 0..58
      if (dist <= 0 || dist >= 58) return 0;
      const env = Math.min(1, dist / 2.4) * Math.min(1, (58 - dist) / 2.4);
      const wave = 0.5 * (1 - Math.cos((dist / 3.2) * Math.PI * 2));
      return 0.16 * wave * env;
    }, { kind: 'washboard', label: 'Гребёнка' });

    // 2Б. Серия высоких «лежачих полицейских» Z = -80..-140 (6 валов по 0.25м)
    addTestSurfaceFeature(-18.2, -11.8, -140, -80, 8, 130, (x, z) => {
      const rel = -80 - z; // 0..60
      if (rel <= 0 || rel >= 60) return 0;
      const step = rel % 10;
      if (step > 1.5 && step < 4.3) {
        const s = Math.sin(((step - 1.5) / 2.8) * Math.PI);
        return 0.26 * s * s;
      }
      return 0;
    }, { kind: 'speedbumps', label: 'Лежачие бугры' });

    // 2В. Косые рёбра для проверки работы вилки и перекоса Z = -144..-184
    addTestSurfaceFeature(-18.2, -11.8, -184, -144, 24, 90, (x, z) => {
      const rel = -144 - z;
      if (rel <= 0 || rel >= 40) return 0;
      const env = Math.min(1, rel / 3.2) * Math.min(1, (40 - rel) / 3.2);
      const lx = x - (-15);
      const skewed = rel + lx * 0.72;
      const mod = ((skewed % 6.0) + 6.0) % 6.0;
      if (mod > 1.2 && mod < 3.6) {
        const s = Math.sin(((mod - 1.2) / 2.4) * Math.PI);
        return 0.21 * s * s * env;
      }
      return 0;
    }, { kind: 'skew_bumps', label: 'Косые рёбра' });

    // 3) ПОЛОСА СЛЕВА-2 (X = -32): Непрерывный трамплин-«Стол» + Глубокие длинные волны
    addTestSign(-32, -13, 'СТОЛ И ДЛИННЫЕ ВОЛНЫ', 'ХОД ПОДВЕСКИ 1.05м', 0);
    // 3А. Стол (Tabletop) Z = -18..-66: плавный заезд 13м, стол 16м (+2.2м), плавный съезд 19м
    addTestSurfaceFeature(-35.6, -28.4, -66, -18, 10, 64, (x, z) => {
      const rel = -18 - z; // 0..48
      if (rel <= 0 || rel >= 48) return 0;
      if (rel < 13) return 2.2 * (rel / 13);
      if (rel <= 29) return 2.2;
      return 2.2 * (1 - (rel - 29) / 19);
    }, { surface: 'wood', kind: 'tabletop', label: 'Трамплин-стол' });

    // 3Б. Большие плавные волны Z = -76..-174 (шаг 14м, высота 1.05м)
    addTestSurfaceFeature(-35.6, -28.4, -174, -76, 10, 120, (x, z) => {
      const rel = -76 - z;
      if (rel <= 0 || rel >= 98) return 0;
      const env = Math.min(1, rel / 4) * Math.min(1, (98 - rel) / 4);
      const w = 0.5 * (1 - Math.cos((rel / 14.0) * Math.PI * 2));
      return 1.05 * w * env;
    }, { kind: 'rollers', label: 'Большие волны' });

    // 4) ПОЛОСА СПРАВА-1 (X = +15): Средние волны + Шахматные 3D-кочки
    addTestSign(15, -13, 'ВОЛНЫ И 3D-КОЧКИ', 'ПРОВЕРКА ОТБОЯ И СЖАТИЯ', 0);
    // 4А. Средние волны Z = -18..-90 (шаг 8м, высота 0.58м)
    addTestSurfaceFeature(11.5, 18.5, -90, -18, 10, 100, (x, z) => {
      const rel = -18 - z;
      if (rel <= 0 || rel >= 72) return 0;
      const env = Math.min(1, rel / 2.5) * Math.min(1, (72 - rel) / 2.5);
      const w = 0.5 * (1 - Math.cos((rel / 8.0) * Math.PI * 2));
      return 0.58 * w * env;
    }, { kind: 'waves', label: 'Волны' });

    // 4Б. Шахматные 3D-кочки (Moguls) Z = -94..-170 (гладкая сумма соседних рядов без ступенек и разрывов!)
    addTestSurfaceFeature(11.2, 18.8, -170, -94, 34, 110, (x, z) => {
      const rel = -94 - z;
      if (rel <= 0 || rel >= 76) return 0;
      const env = Math.min(1, rel / 4.0) * Math.min(1, (76 - rel) / 4.0);
      const lx = x - 15;
      const rowBase = Math.floor(rel / 7.0);
      let h = 0;
      for (let r = rowBase - 1; r <= rowBase + 1; r++) {
        if (r < 0) continue;
        const rowZ = (r + 0.5) * 7.0;
        const cx = (r % 2 === 0 ? -1.45 : 1.45);
        const r1 = Math.hypot(lx - cx, rel - rowZ);
        if (r1 < 2.6) {
          const v = 0.38 * Math.pow(Math.cos((r1 / 2.6) * Math.PI * 0.5), 2);
          if (v > h) h = v;
        }
        const r2 = Math.hypot(lx + cx * 1.1, rel - (rowZ + 3.5));
        if (r2 < 2.3) {
          const v = 0.30 * Math.pow(Math.cos((r2 / 2.3) * Math.PI * 0.5), 2);
          if (v > h) h = v;
        }
      }
      return h * env;
    }, { kind: 'moguls', label: 'Кочки' });

    // 5) ПОЛОСА СПРАВА-2 (X = +33): Двойной прыжок с приёмником
    addTestSign(33, -13, 'ПРЫЖОК НА ПРИЁМНИК', 'РАЗГОН И ПОСАДКА В СКЛОН', 0);
    addTestRamp(33, -46, 0, -1, 8.0, 8.5, 1.9, 'Трамплин А');
    addTestRamp(33, -102, 0, -1, 9.0, 11.0, 3.1, 'Трамплин-вылет');
    addTestRamp(33, -126, 0, 1, 9.0, 11.0, 2.9, 'Приёмник');

    // 6) ПОЛОСА СПРАВА-3 (X = +50): Полоса грязи, песка и водная лужа для проверки загрязнения и мойки!
    addTestSign(50, -13, 'ГРЯЗЬ • ПЕСОК • МОЙКА', 'ЗАГРЯЗНЕНИЕ И СМЫВ ВОДОЙ', 0);
    const mudStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 62),
      new THREE.MeshStandardMaterial({ map: textures.dirt, roughness: 0.96, polygonOffset: true, polygonOffsetFactor: -1 })
    );
    mudStrip.rotation.x = -Math.PI / 2;
    mudStrip.position.set(50, 0.015, -49);
    mudStrip.receiveShadow = true;
    testGroup.add(mudStrip);

    const sandStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 42),
      new THREE.MeshStandardMaterial({ color: 0xc2ab76, roughness: 0.98, polygonOffset: true, polygonOffsetFactor: -1 })
    );
    sandStrip.rotation.x = -Math.PI / 2;
    sandStrip.position.set(50, 0.015, -105);
    sandStrip.receiveShadow = true;
    testGroup.add(sandStrip);

    const washStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 46),
      new THREE.MeshStandardMaterial({ color: 0x2b7690, roughness: 0.14, metalness: 0.35, transparent: true, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -2 })
    );
    washStrip.rotation.x = -Math.PI / 2;
    washStrip.position.set(50, 0.025, -155);
    washStrip.receiveShadow = true;
    testGroup.add(washStrip);

    const mudLaneLine = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 290), testLaneLineMat);
    mudLaneLine.position.set(58, 0.008, -115);
    testGroup.add(mudLaneLine);

    // Невысокие белые/серые кромки расстояния (50м, 100м, 150м, 200м) вдоль центральной дорожки
    for (const [mz, label] of [[-50, '50 М'], [-100, '100 М'], [-150, '150 М'], [-200, '200 М']]) {
      const mSign = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.9, 0.14),
        new THREE.MeshStandardMaterial({ map: textures.createSignTexture(label, '#494e54', '#ffd982'), roughness: 0.65 })
      );
      mSign.position.set(-7.6, 1.6, mz);
      const mp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 6), testSignPostMat);
      mp.position.set(-7.6, 0.8, mz);
      testGroup.add(mSign, mp);
      testColliders.push({ type: 'circle', x: -7.6, z: mz, r: 0.34 });
    }

    const testShowroomSpots = addShowroomBuilding(testGroup, testColliders, 26.5, 12.0, 0.0);
    addTuningGarageBuilding(testGroup, testColliders, -24.5, 14.0, 0.0);

    // Приводим видимость карт в соответствие с начальным режимом
    worldGroup.visible = (mapMode === 'soviet');
    testGroup.visible = (mapMode === 'test');

    function getTestGroundInfo(x, z) {
      let y = 0;
      let surface = 'test_grid';
      let rampSlope = 0;

      for (let i = 0; i < testFeatures.length; i++) {
        const f = testFeatures[i];
        if (x >= f.minX && x <= f.maxX && z >= f.minZ && z <= f.maxZ) {
          const fy = f.evalY(x, z);
          if (fy > y) {
            y = fy;
            surface = f.surface;
          }
        }
      }

      for (let i = 0; i < testRamps.length; i++) {
        const r = testRamps[i];
        const dx = x - r.x;
        const dz = z - r.z;
        const forward = dx * r.dirX + dz * r.dirZ;
        const side = -dx * r.dirZ + dz * r.dirX;
        if (Math.abs(side) <= r.halfW && forward >= -r.halfL && forward <= r.halfL) {
          const t = (forward + r.halfL) / (2 * r.halfL);
          const rampY = r.baseY + t * r.height;
          if (rampY > y) {
            y = rampY;
            surface = 'wood';
            rampSlope = Math.atan2(r.height, 2 * r.halfL);
          }
        }
      }

      if (surface === 'test_grid' && Math.abs(x - 50) <= 4.25) {
        if (z <= -18 && z >= -80) surface = 'dirt';
        else if (z <= -84 && z >= -126) surface = 'sand';
        else if (z <= -132 && z >= -178) surface = 'water';
      }

      return { y, surface, onBridge: false, rampSlope };
    }

    function getActiveTerrainHeight(x, z) {
      if (mapMode === 'test') return getTestGroundInfo(x, z).y;
      return getTerrainHeight(x, z);
    }

    function getActiveGroundInfo(x, z) {
      if (mapMode === 'test') return getTestGroundInfo(x, z);
      return getGroundInfo(x, z, ramps);
    }

    function getActiveTerrainNormal(x, z) {
      const eps = 0.35;
      const hL = getActiveGroundInfo(x - eps, z).y;
      const hR = getActiveGroundInfo(x + eps, z).y;
      const hD = getActiveGroundInfo(x, z - eps).y;
      const hU = getActiveGroundInfo(x, z + eps).y;
      return new THREE.Vector3(hL - hR, 2 * eps, hD - hU).normalize();
    }

    function getActiveLocationName(x, z) {
      if (mapMode === 'test') {
        if (Math.hypot(x - 22, z - 12) < 17) return 'Полигон: Мотосалон (Выбор техники)';
        if (x > -20 && x < -10 && z < -12 && z > -190) return 'Полигон: Гребёнка и бугры';
        if (x > -37 && x < -27 && z < -14 && z > -180) return 'Полигон: Стол и длинные волны';
        if (x > 10 && x < 20 && z < -14 && z > -175) return 'Полигон: Волны и 3D-кочки';
        if (x > 25 && x < 42 && z < -14 && z > -150) return 'Полигон: Прыжок на приёмник';
        if (x >= 44 && x <= 57 && z < -14 && z > -182) return 'Полигон: Грязь, песок и мойка';
        if (Math.abs(x) <= 8 && z < -25 && z > -260) return 'Полигон: Прямая трамплинов';
        if (Math.hypot(x, z - 12) < 28) return 'Тестовый полигон (Старт)';
        return 'Тестовый полигон (Сетка)';
      }
      return getLocationName(x, z);
    }

    const testCheckpoints = [
      { x: -15, y: 0, z: -45 },
      { x: -15, y: 0, z: -135 },
      { x: -32, y: 0, z: -150 },
      { x: -32, y: 2.2, z: -42 },
      { x: 0, y: 1.35, z: -48 },
      { x: 0, y: 2.55, z: -101 },
      { x: 15, y: 0.4, z: -135 },
      { x: 15, y: 0.5, z: -38 },
      { x: 33, y: 3.1, z: -107 },
      { x: 0, y: 0, z: 10 }
    ];

    // Координаты контрольных точек для гонки (F)
    const sovietCheckpoints = [
      { x: 0, z: -90 },
      { x: 0, z: -260 },
      { x: 245, z: -435 },
      { x: 455, z: -115 },
      { x: 435, z: 30 },
      { x: 245, z: 330 },
      { x: -210, z: 330 },
      { x: -395, z: -95 },
      { x: -115, z: -145 },
      { x: 0, z: 10 }
    ].map((pt) => {
      const info = getGroundInfo(pt.x, pt.z, ramps);
      return { x: pt.x, y: info.y, z: pt.z };
    });

    // Светящиеся наземные маркеры зон обслуживания (АЗС №76, ГСК «Сигнал», Мотосалон)
    function createServiceMarker(id, label, x, z, radius, colorHex, targetGroup, terrainGetter, opts) {
      const o = opts || {};
      const g = (terrainGetter || getGroundInfo)(x, z, ramps);
      const baseY = o.baseY !== undefined ? o.baseY : (g.y + 0.04);
      const beaconHeight = o.beaconHeight || 0.95;
      const ringMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide
      });
      const ringMesh = new THREE.Mesh(new THREE.RingGeometry(o.innerR || 2.1, o.outerR || 2.75, 28), ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.set(x, baseY, z);

      const innerMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.20,
        side: THREE.DoubleSide
      });
      const padMesh = new THREE.Mesh(new THREE.CircleGeometry((o.innerR || 2.1) - 0.05, 28), innerMat);
      padMesh.rotation.x = -Math.PI / 2;
      padMesh.position.set(x, baseY - 0.005, z);

      const beaconMesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.65, 0.08, 8, 20),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.88 })
      );
      beaconMesh.position.set(x, baseY + beaconHeight, z);

      (targetGroup || worldGroup).add(ringMesh, padMesh, beaconMesh);
      return { id, label, x, z, radius, baseY, beaconHeight, ringMesh, beaconMesh };
    }

    const sovietServiceZones = [
      createServiceMarker('azs', 'АЗС-76', -42, -131.5, 6.2, 0xf2a830, worldGroup, getGroundInfo),
      createServiceMarker('garage', '3D Гараж', -23.5, 6.4, 5.2, 0x3ce69c, worldGroup, getGroundInfo, { baseY: 1.31, beaconHeight: 2.35, innerR: 1.45, outerR: 1.95 }),
      createServiceMarker('showroom', 'Мотосалон', 13.5, 0, 6.4, 0x4da6ff, worldGroup, getGroundInfo)
    ];

    const testServiceZones = [
      createServiceMarker('garage', '3D Гараж', -23.5, 14.0, 5.2, 0x3ce69c, testGroup, getTestGroundInfo, { baseY: 0.07, beaconHeight: 2.35, innerR: 1.45, outerR: 1.95 }),
      createServiceMarker('showroom', 'Мотосалон', 17.0, 12.0, 6.4, 0x4da6ff, testGroup, getTestGroundInfo)
    ];

    const worldApi = {
      WORLD_SIZE,
      WORLD_HALF,
      WATER_LEVEL,
      ringRoad,
      dirtRoad,
      indRoad,
      nightLights,
      emissiveMats,
      worldGroup,
      testGroup,
      showroomDisplay: {
        soviet: sovietShowroomSpots,
        test: testShowroomSpots
      },
      testFeatures,
      testRamps,
      sovietRamps,
      getMapMode: () => mapMode,
      setMapMode: (nextMode) => {
        mapMode = (nextMode === 'soviet') ? 'soviet' : 'test';
        worldGroup.visible = (mapMode === 'soviet');
        testGroup.visible = (mapMode === 'test');
        return mapMode;
      },
      getTerrainHeight: getActiveTerrainHeight,
      getGroundInfo: getActiveGroundInfo,
      getTerrainNormal: getActiveTerrainNormal,
      getLocationName: getActiveLocationName
    };

    Object.defineProperties(worldApi, {
      colliders: {
        enumerable: true,
        get: () => (mapMode === 'test' ? testColliders : sovietColliders)
      },
      ramps: {
        enumerable: true,
        get: () => (mapMode === 'test' ? testRamps : sovietRamps)
      },
      raceCheckpoints: {
        enumerable: true,
        get: () => (mapMode === 'test' ? testCheckpoints : sovietCheckpoints)
      },
      serviceZones: {
        enumerable: true,
        get: () => (mapMode === 'test' ? testServiceZones : sovietServiceZones)
      }
    });

    return worldApi;
  }

  window.SovietMoto.createWorld = createWorld;
})();
