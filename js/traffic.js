(function () {
  window.SovietMoto = window.SovietMoto || {};

  const CAR_MODELS = [
    { name: 'Жигули ВАЗ-2101', bodyColor: 0xd6d3c9, roofColor: 0xd6d3c9, len: 4.1, w: 1.65, h: 1.42, truck: false },
    { name: 'Жигули ВАЗ-2101', bodyColor: 0x2c6496, roofColor: 0x2c6496, len: 4.1, w: 1.65, h: 1.42, truck: false },
    { name: 'Волга ГАЗ-24', bodyColor: 0x1e2024, roofColor: 0x1e2024, len: 4.7, w: 1.8, h: 1.46, truck: false },
    { name: 'УАЗ-469', bodyColor: 0x4c5938, roofColor: 0x3b442b, len: 4.0, w: 1.78, h: 1.85, truck: false },
    { name: 'ЗИЛ-130', bodyColor: 0x3d7ab5, roofColor: 0xf0ece1, len: 6.2, w: 2.35, h: 2.45, truck: true },
    { name: 'Жигули ВАЗ-2101', bodyColor: 0xa63128, roofColor: 0xa63128, len: 4.1, w: 1.65, h: 1.42, truck: false }
  ];

  function createCarMesh(spec) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: spec.bodyColor, roughness: 0.42, metalness: 0.25 });
    const roofMat = new THREE.MeshStandardMaterial({ color: spec.roofColor, roughness: 0.45, metalness: 0.2 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x22333f, roughness: 0.15, metalness: 0.6 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.9 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdadfe3, metalness: 0.85, roughness: 0.2 });

    if (spec.truck) {
      // Кабина ЗИЛ-130
      const hood = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 1.3), bodyMat);
      hood.position.set(0, 1.0, -2.1);
      hood.castShadow = true;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.4, 1.4), bodyMat);
      cab.position.set(0, 1.65, -1.0);
      cab.castShadow = true;
      const cabTop = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.2, 1.38), roofMat);
      cabTop.position.set(0, 2.42, -1.0);
      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.55, 0.08), glassMat);
      wind.position.set(0, 1.9, -1.72);
      // Деревянный кузов
      const bedMat = new THREE.MeshStandardMaterial({ color: 0x4b5c3b, roughness: 0.85 });
      const bed = new THREE.Mesh(new THREE.BoxGeometry(2.28, 1.15, 3.3), bedMat);
      bed.position.set(0, 1.3, 1.35);
      bed.castShadow = true;
      g.add(hood, cab, cabTop, wind, bed);
    } else {
      const lower = new THREE.Mesh(new THREE.BoxGeometry(spec.w, 0.68, spec.len), bodyMat);
      lower.position.set(0, 0.62, 0);
      lower.castShadow = true;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.86, spec.h - 0.82, spec.len * 0.52), roofMat);
      cabin.position.set(0, 0.96 + (spec.h - 0.82) * 0.5, 0.12);
      cabin.castShadow = true;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.88, (spec.h - 0.88) * 0.72, spec.len * 0.46), glassMat);
      glass.position.set(0, 0.96 + (spec.h - 0.82) * 0.48, 0.12);
      g.add(lower, cabin, glass);
    }

    // Бамперы
    const fBump = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.95, 0.14, 0.14), chromeMat);
    fBump.position.set(0, 0.42, -spec.len * 0.5 - 0.04);
    const rBump = fBump.clone();
    rBump.position.z = spec.len * 0.5 + 0.04;
    g.add(fBump, rBump);

    // Фары и задние фонари
    const headMat = new THREE.MeshStandardMaterial({ color: 0xfff5d1, emissive: 0xffdf99, emissiveIntensity: 0.25 });
    const tailMat = new THREE.MeshStandardMaterial({ color: 0xcc221a, emissive: 0x88100a, emissiveIntensity: 0.35 });
    for (const sx of [-spec.w * 0.34, spec.w * 0.34]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.08), headMat);
      hl.position.set(sx, 0.66, -spec.len * 0.5);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.08), tailMat);
      tl.position.set(sx, 0.68, spec.len * 0.5);
      g.add(hl, tl);
    }

    // 4 колеса
    const wGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.24, 12);
    wGeo.rotateZ(Math.PI / 2);
    const zOff = spec.len * 0.31;
    const xOff = spec.w * 0.48;
    for (const [wx, wz] of [[-xOff, -zOff], [xOff, -zOff], [-xOff, zOff], [xOff, zOff]]) {
      const wh = new THREE.Mesh(wGeo, wheelMat);
      wh.position.set(wx, 0.35, wz);
      g.add(wh);
    }

    return { group: g, headMat, tailMat, radius: spec.w * 0.62 };
  }

  function createTraffic(scene, world) {
    const road = world.ringRoad;
    // Предвычисляем кумулятивную длину петли
    const cumLen = [0];
    let totalLen = 0;
    for (let i = 0; i < road.length; i++) {
      const a = road[i];
      const b = road[(i + 1) % road.length];
      totalLen += Math.hypot(b.x - a.x, b.z - a.z);
      cumLen.push(totalLen);
    }

    function sampleRoad(dist, laneOffset) {
      let d = ((dist % totalLen) + totalLen) % totalLen;
      let idx = 0;
      for (let i = 0; i < road.length; i++) {
        if (d >= cumLen[i] && d <= cumLen[i + 1]) {
          idx = i;
          break;
        }
      }
      const a = road[idx];
      const b = road[(idx + 1) % road.length];
      const segLen = cumLen[idx + 1] - cumLen[idx] || 1;
      const t = (d - cumLen[idx]) / segLen;
      const cx = a.x + (b.x - a.x) * t;
      const cz = a.z + (b.z - a.z) * t;
      const tx = (b.x - a.x) / segLen;
      const tz = (b.z - a.z) / segLen;
      const nx = -tz;
      const nz = tx;
      return {
        x: cx + nx * laneOffset,
        z: cz + nz * laneOffset,
        tx,
        tz
      };
    }

    const cars = [];
    for (let i = 0; i < 8; i++) {
      const spec = CAR_MODELS[i % CAR_MODELS.length];
      const meshInfo = createCarMesh(spec);
      scene.add(meshInfo.group);
      const dir = i % 2 === 0 ? 1 : -1;
      const laneOffset = dir > 0 ? 2.7 : -2.7;
      cars.push({
        spec,
        mesh: meshInfo.group,
        headMat: meshInfo.headMat,
        tailMat: meshInfo.tailMat,
        radius: meshInfo.radius,
        dist: (i / 8) * totalLen + 60,
        dir,
        laneOffset,
        speed: (spec.truck ? 11.5 : 14.5) + (i % 3) * 1.4,
        pauseTimer: 0,
        x: 0,
        z: 0
      });
    }

    let enabled = true;

    function setEnabled(val) {
      enabled = !!val;
      for (let i = 0; i < cars.length; i++) {
        cars[i].mesh.visible = enabled;
      }
    }

    function update(dt, isNight, playerPos) {
      if (!enabled) return;
      for (let i = 0; i < cars.length; i++) {
        const c = cars[i];
        c.headMat.emissiveIntensity = isNight ? 1.8 : 0.22;
        c.tailMat.emissiveIntensity = isNight ? 1.2 : 0.35;

        if (c.pauseTimer > 0) {
          c.pauseTimer -= dt;
        } else {
          // Если игрок совсем близко впереди — чуть притормаживаем
          let spd = c.speed;
          if (playerPos && Math.hypot(c.x - playerPos.x, c.z - playerPos.z) < 9) {
            spd *= 0.35;
          }
          c.dist += c.dir * spd * dt;
        }

        const p = sampleRoad(c.dist, c.laneOffset);
        const fDirX = p.tx * c.dir;
        const fDirZ = p.tz * c.dir;
        const pAhead = sampleRoad(c.dist + c.dir * 2.5, c.laneOffset);

        const g1 = world.getGroundInfo(p.x, p.z);
        const g2 = world.getGroundInfo(pAhead.x, pAhead.z);

        c.x = p.x;
        c.z = p.z;
        c.mesh.position.set(p.x, g1.y + 0.04, p.z);
        // Локальная ось -Z направлена вперёд
        const yaw = Math.atan2(-fDirX, -fDirZ);
        const pitch = Math.atan2(g2.y - g1.y, 2.5);
        c.mesh.rotation.set(pitch, yaw, 0, 'YXZ');
      }
    }

    function getObstacles() {
      return enabled ? cars : [];
    }

    return { update, getObstacles, setEnabled };
  }

  window.SovietMoto.createTraffic = createTraffic;
})();
