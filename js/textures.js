(function () {
  window.SovietMoto = window.SovietMoto || {};

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function configureTex(canvas, repeatX, repeatY, maxAnisotropy) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX || 1, repeatY || 1);
    tex.encoding = THREE.sRGBEncoding;
    if (maxAnisotropy) {
      tex.anisotropy = maxAnisotropy;
    }
    tex.needsUpdate = true;
    return tex;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createTextures(renderer) {
    const aniso = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;
    const rand = mulberry32(1984);

    // 1. Советский асфальт с разметкой
    const asphaltC = makeCanvas(256, 256);
    const actx = asphaltC.getContext('2d');
    actx.fillStyle = '#3b3e42';
    actx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4500; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const v = 42 + Math.floor(rand() * 34);
      actx.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
      actx.fillRect(x, y, 2, 2);
    }
    // Потёртая осевая разметка и края
    actx.fillStyle = 'rgba(235, 232, 218, 0.72)';
    actx.fillRect(10, 0, 6, 256);
    actx.fillRect(240, 0, 6, 256);
    actx.fillRect(125, 16, 6, 92);
    actx.fillRect(125, 144, 6, 92);
    // Трещина гудроном
    actx.strokeStyle = 'rgba(22, 23, 25, 0.65)';
    actx.lineWidth = 2;
    actx.beginPath();
    actx.moveTo(40, 20);
    actx.lineTo(75, 95);
    actx.lineTo(65, 170);
    actx.stroke();

    // 2. Просёлочная грунтовка
    const dirtC = makeCanvas(256, 256);
    const dctx = dirtC.getContext('2d');
    dctx.fillStyle = '#7b6246';
    dctx.fillRect(0, 0, 256, 256);
    // Колеи от колёс
    dctx.fillStyle = 'rgba(84, 63, 42, 0.55)';
    dctx.fillRect(46, 0, 44, 256);
    dctx.fillRect(166, 0, 44, 256);
    for (let i = 0; i < 4000; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const tone = rand() > 0.5 ? 'rgba(154,126,92,0.45)' : 'rgba(62,46,31,0.4)';
      dctx.fillStyle = tone;
      dctx.fillRect(x, y, 2 + rand() * 2, 2);
    }

    // 3. Панельный дом / Хрущёвка (диффуз + ночное свечение окон)
    const panelC = makeCanvas(256, 256);
    const pctx = panelC.getContext('2d');
    const panelEmissiveC = makeCanvas(256, 256);
    const ectx = panelEmissiveC.getContext('2d');
    pctx.fillStyle = '#a8a296';
    pctx.fillRect(0, 0, 256, 256);
    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, 256, 256);

    // Плиточные швы
    pctx.strokeStyle = '#757067';
    pctx.lineWidth = 3;
    for (let x = 0; x <= 256; x += 64) {
      pctx.beginPath();
      pctx.moveTo(x, 0);
      pctx.lineTo(x, 256);
      pctx.stroke();
    }
    for (let y = 0; y <= 256; y += 64) {
      pctx.beginPath();
      pctx.moveTo(0, y);
      pctx.lineTo(256, y);
      pctx.stroke();
    }
    // Окна
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const wx = col * 64 + 14;
        const wy = row * 64 + 14;
        pctx.fillStyle = '#d4cfc2';
        pctx.fillRect(wx - 3, wy - 3, 42, 38);
        const lit = rand() > 0.38;
        pctx.fillStyle = lit ? '#465866' : '#252f38';
        pctx.fillRect(wx, wy, 36, 32);
        pctx.fillStyle = '#e6e0d2';
        pctx.fillRect(wx + 17, wy, 2, 32);
        pctx.fillRect(wx, wy + 12, 36, 2);
        if (lit) {
          ectx.fillStyle = rand() > 0.35 ? '#ffb85c' : '#ffe59c';
          ectx.fillRect(wx + 1, wy + 1, 34, 30);
        }
      }
    }

    // 4. Советский бетонный забор ПО-2 (ромбы)
    const fenceC = makeCanvas(256, 128);
    const fctx = fenceC.getContext('2d');
    fctx.fillStyle = '#8b8c87';
    fctx.fillRect(0, 0, 256, 128);
    fctx.strokeStyle = '#62635e';
    fctx.lineWidth = 3;
    fctx.strokeRect(2, 2, 252, 124);
    for (let x = 16; x < 250; x += 38) {
      for (let y = 16; y < 112; y += 34) {
        fctx.fillStyle = '#73746f';
        fctx.beginPath();
        fctx.moveTo(x + 15, y);
        fctx.lineTo(x + 30, y + 14);
        fctx.lineTo(x + 15, y + 28);
        fctx.lineTo(x, y + 14);
        fctx.closePath();
        fctx.fill();
        fctx.strokeStyle = '#a4a59f';
        fctx.lineWidth = 1.5;
        fctx.stroke();
      }
    }

    // 5. Бревенчатый сруб (Изба)
    const logC = makeCanvas(256, 256);
    const lctx = logC.getContext('2d');
    lctx.fillStyle = '#7e5936';
    lctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      const grad = lctx.createLinearGradient(0, y, 0, y + 32);
      grad.addColorStop(0, '#4f351e');
      grad.addColorStop(0.2, '#8b633c');
      grad.addColorStop(0.65, '#9d7247');
      grad.addColorStop(1, '#472f1a');
      lctx.fillStyle = grad;
      lctx.fillRect(0, y, 256, 32);
    }

    // 6. Шифер / металлическая крыша
    const roofC = makeCanvas(128, 128);
    const rctx = roofC.getContext('2d');
    rctx.fillStyle = '#606669';
    rctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 16) {
      rctx.fillStyle = 'rgba(255,255,255,0.09)';
      rctx.fillRect(x, 0, 6, 128);
      rctx.fillStyle = 'rgba(0,0,0,0.18)';
      rctx.fillRect(x + 8, 0, 5, 128);
    }

    // 7. Профнастил (гаражи)
    const metalC = makeCanvas(128, 128);
    const mctx = metalC.getContext('2d');
    mctx.fillStyle = '#5a6b65';
    mctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 12) {
      mctx.fillStyle = 'rgba(255,255,255,0.12)';
      mctx.fillRect(x, 0, 4, 128);
      mctx.fillStyle = 'rgba(0,0,0,0.22)';
      mctx.fillRect(x + 6, 0, 4, 128);
    }
    for (let i = 0; i < 400; i++) {
      mctx.fillStyle = 'rgba(135, 76, 38, 0.22)';
      mctx.fillRect(rand() * 128, rand() * 128, 4, 3);
    }

    // 8. Кора берёзы
    const birchC = makeCanvas(128, 256);
    const bctx = birchC.getContext('2d');
    bctx.fillStyle = '#ece9e2';
    bctx.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 60; i++) {
      bctx.fillStyle = rand() > 0.3 ? '#242424' : '#55524d';
      const w = 8 + rand() * 28;
      const h = 2 + rand() * 6;
      bctx.fillRect(rand() * (128 - w), rand() * 250, w, h);
    }

    // 9. Красный советский кирпич (для ДК, промзоны, сельмага)
    const brickC = makeCanvas(256, 256);
    const brctx = brickC.getContext('2d');
    brctx.fillStyle = '#994735';
    brctx.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 16; row++) {
      const y = row * 16;
      const offset = (row % 2) * 16;
      for (let x = -16; x < 256; x += 32) {
        const shade = Math.floor(rand() * 24) - 12;
        brctx.fillStyle = `rgb(${155 + shade},${72 + shade},${54 + shade})`;
        brctx.fillRect(x + offset + 1, y + 1, 30, 14);
      }
    }

    // 10. ВПП / бетонные плиты аэродрома
    const runwayC = makeCanvas(256, 256);
    const rwctx = runwayC.getContext('2d');
    rwctx.fillStyle = '#6c7072';
    rwctx.fillRect(0, 0, 256, 256);
    rwctx.strokeStyle = '#505456';
    rwctx.lineWidth = 3;
    for (let x = 0; x <= 256; x += 64) {
      rwctx.beginPath(); rwctx.moveTo(x, 0); rwctx.lineTo(x, 256); rwctx.stroke();
    }
    for (let y = 0; y <= 256; y += 64) {
      rwctx.beginPath(); rwctx.moveTo(0, y); rwctx.lineTo(256, y); rwctx.stroke();
    }
    rwctx.fillStyle = 'rgba(240, 235, 210, 0.8)';
    rwctx.fillRect(122, 16, 12, 92);
    rwctx.fillRect(122, 144, 12, 92);

    // 11. Трава / луговая земля (для рельефа)
    const grassC = makeCanvas(256, 256);
    const gctx = grassC.getContext('2d');
    gctx.fillStyle = '#d4dcc8';
    gctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4800; i++) {
      const gx = rand() * 256;
      const gy = rand() * 256;
      gctx.fillStyle = rand() > 0.45 ? 'rgba(95, 130, 62, 0.28)' : 'rgba(195, 205, 165, 0.24)';
      gctx.fillRect(gx, gy, 2, 3 + rand() * 3);
    }

    // 12. Серая клетчатая прототип-текстура (для тестового полигона подвески и трамплинов)
    const testGridC = makeCanvas(512, 512);
    const tctx = testGridC.getContext('2d');
    // 4x4 клеток на тайл (если тайл = 4x4 метра, то каждая клетка 1x1 метр)
    const cell = 128;
    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        const isLight = (gx + gy) % 2 === 0;
        tctx.fillStyle = isLight ? '#868b90' : '#6f7479';
        tctx.fillRect(gx * cell, gy * cell, cell, cell);
      }
    }
    // Лёгкая бетонная фактура, чтобы поверхность выглядела объёмно
    for (let i = 0; i < 6500; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      tctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
      tctx.fillRect(x, y, 2, 2);
    }
    // Подсетка (0.5 м) и чёткие метровые линии (1.0 м)
    tctx.strokeStyle = 'rgba(40, 44, 48, 0.22)';
    tctx.lineWidth = 1;
    for (let p = 64; p < 512; p += 128) {
      tctx.beginPath(); tctx.moveTo(p, 0); tctx.lineTo(p, 512); tctx.stroke();
      tctx.beginPath(); tctx.moveTo(0, p); tctx.lineTo(512, p); tctx.stroke();
    }
    tctx.strokeStyle = 'rgba(38, 42, 46, 0.52)';
    tctx.lineWidth = 2;
    for (let p = 0; p <= 512; p += cell) {
      tctx.beginPath(); tctx.moveTo(p, 0); tctx.lineTo(p, 512); tctx.stroke();
      tctx.beginPath(); tctx.moveTo(0, p); tctx.lineTo(512, p); tctx.stroke();
    }
    // Контрастный внешний контур 4-метрового блока
    tctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    tctx.lineWidth = 2;
    tctx.strokeRect(1, 1, 510, 510);

    // 13. Серая клетчатая текстура для препятствий и рамп (более тёмный графитовый шаг)
    const testBlockC = makeCanvas(256, 256);
    const tbctx = testBlockC.getContext('2d');
    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        tbctx.fillStyle = ((gx + gy) % 2 === 0) ? '#63686e' : '#52565b';
        tbctx.fillRect(gx * 64, gy * 64, 64, 64);
      }
    }
    tbctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    tbctx.lineWidth = 2;
    for (let p = 0; p <= 256; p += 64) {
      tbctx.beginPath(); tbctx.moveTo(p, 0); tbctx.lineTo(p, 256); tbctx.stroke();
      tbctx.beginPath(); tbctx.moveTo(0, p); tbctx.lineTo(256, p); tbctx.stroke();
    }

    return {
      asphalt: configureTex(asphaltC, 1, 1, aniso),
      dirt: configureTex(dirtC, 1, 1, aniso),
      grass: configureTex(grassC, 90, 90, aniso),
      testGrid: configureTex(testGridC, 300, 300, aniso),
      testBlock: configureTex(testBlockC, 1, 1, aniso),
      panel: configureTex(panelC, 3, 3, aniso),
      panelEmissive: configureTex(panelEmissiveC, 3, 3, aniso),
      fence: configureTex(fenceC, 1, 1, aniso),
      log: configureTex(logC, 2, 1, aniso),
      roof: configureTex(roofC, 3, 2, aniso),
      metal: configureTex(metalC, 2, 2, aniso),
      birch: configureTex(birchC, 1, 3, aniso),
      brick: configureTex(brickC, 3, 3, aniso),
      runway: configureTex(runwayC, 1, 1, aniso),

      createSignTexture: function (text, bg, fg, sub) {
        const c = makeCanvas(512, 160);
        const ctx = c.getContext('2d');
        ctx.fillStyle = bg || '#8f251b';
        ctx.fillRect(0, 0, 512, 160);
        ctx.strokeStyle = fg || '#f7e6bd';
        ctx.lineWidth = 8;
        ctx.strokeRect(10, 10, 492, 140);
        ctx.fillStyle = fg || '#f7e6bd';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold 54px "Segoe UI", Arial, sans-serif';
        ctx.fillText(text, 256, sub ? 66 : 82, 468);
        if (sub) {
          ctx.font = 'bold 26px "Segoe UI", Arial, sans-serif';
          ctx.fillText(sub, 256, 118, 468);
        }
        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        return t;
      },

      createPlateTexture: function (plateText) {
        const c = makeCanvas(256, 128);
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#181818';
        ctx.fillRect(0, 0, 256, 128);
        ctx.strokeStyle = '#e5e5e5';
        ctx.lineWidth = 6;
        ctx.strokeRect(6, 6, 244, 116);
        ctx.fillStyle = '#f2f0e6';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold 42px monospace';
        const parts = plateText.split(' ');
        if (parts.length === 2) {
          ctx.fillText(parts[0], 128, 42);
          ctx.fillText(parts[1], 128, 90);
        } else {
          ctx.fillText(plateText, 128, 64);
        }
        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        return t;
      },

      createTankDecalTexture: function (bikeId, bgColor, stripeColor) {
        const c = makeCanvas(256, 96);
        const ctx = c.getContext('2d');
        ctx.fillStyle = bgColor || '#d92218';
        ctx.fillRect(0, 0, 256, 96);

        if (bikeId === 'izh') {
          // Фирменный косой шильдик ИЖ на передней грани бака (чёрный скос + хромированная рамка + логотип ИЖ)
          ctx.beginPath();
          ctx.moveTo(22, 18);
          ctx.lineTo(242, 26);
          ctx.lineTo(234, 78);
          ctx.lineTo(14, 70);
          ctx.closePath();
          ctx.fillStyle = '#141517';
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.strokeStyle = '#eef2f5';
          ctx.stroke();

          ctx.fillStyle = '#f5f7fa';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'italic 900 40px "Segoe UI", Arial, sans-serif';
          ctx.fillText('ИЖ', 128, 49);
        } else if (bikeId === 'jawa') {
          // Крупная белая надпись JAWA прямо по красному баку (фото 3)
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'italic bold 44px "Segoe UI", Arial, sans-serif';
          ctx.fillText('JAWA', 128, 50);
        } else if (bikeId === 'voskhod') {
          // Круглая сине-серебристая эмблема Ковровского завода (фото 4)
          ctx.beginPath();
          ctx.arc(128, 48, 36, 0, Math.PI * 2);
          ctx.fillStyle = '#e5e9ed';
          ctx.fill();
          ctx.lineWidth = 5;
          ctx.strokeStyle = '#c8ced4';
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(128, 48, 28, 0, Math.PI * 2);
          ctx.fillStyle = '#1b497a';
          ctx.fill();
          ctx.fillStyle = '#f2f5f8';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'bold 16px sans-serif';
          ctx.fillText('ЗиД', 128, 49);
        } else if (bikeId === 'alpha') {
          // Alpha RX: глянцевый чёрный фон + широкая бело-серебристая волна снизу и надпись MotoLand (фото 1)
          ctx.fillStyle = '#14161a';
          ctx.fillRect(0, 0, 256, 96);
          ctx.beginPath();
          ctx.moveTo(0, 42);
          ctx.quadraticCurveTo(118, 12, 256, 36);
          ctx.lineTo(256, 96);
          ctx.lineTo(0, 96);
          ctx.closePath();
          ctx.fillStyle = '#eef1f5';
          ctx.fill();
          ctx.strokeStyle = '#14161a';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(14, 58);
          ctx.quadraticCurveTo(124, 30, 242, 50);
          ctx.stroke();
          ctx.fillStyle = '#1a1d22';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'italic bold 24px "Segoe UI", Arial, sans-serif';
          ctx.fillText('MotoLand', 128, 66);
        } else if (bikeId === 'farmer') {
          // Farmer: синяя диагональная рама с чёрно-белой спортивной полосой FARMER (фото 2)
          ctx.fillStyle = bgColor || '#1b46b8';
          ctx.fillRect(0, 0, 256, 96);
          ctx.fillStyle = '#f0f3f8';
          ctx.fillRect(0, 22, 256, 52);
          ctx.fillStyle = '#14171c';
          ctx.fillRect(0, 28, 256, 40);
          ctx.fillStyle = '#f4f6fa';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'italic 900 28px "Segoe UI", Arial, sans-serif';
          ctx.fillText('FARMER', 132, 49);
        } else if (bikeId === 'pilot') {
          // ЗиД-50 Пилот: чистый глянцевый красный бак (фото 3)
          ctx.fillStyle = bgColor || '#dd1c18';
          ctx.fillRect(0, 0, 256, 96);
        } else {
          // Урал: кремовая цировка (фото 2)
          ctx.fillStyle = stripeColor || '#ece4c8';
          ctx.fillRect(0, 40, 256, 16);
        }
        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        return t;
      },

      createKneepadTexture: function () {
        const c = makeCanvas(256, 192);
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#18191b';
        ctx.fillRect(0, 0, 256, 192);
        // Вертикальные резиновые рёбра нигрипса Иж Планета-5 + рельефная окантовка по краям
        for (let x = 20; x < 236; x += 10) {
          ctx.fillStyle = '#25272a';
          ctx.fillRect(x, 18, 5, 156);
          ctx.fillStyle = '#0e0f10';
          ctx.fillRect(x + 5, 18, 5, 156);
        }
        ctx.strokeStyle = '#2c2f33';
        ctx.lineWidth = 10;
        ctx.strokeRect(8, 8, 240, 176);
        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        return t;
      },

      createSidePanelTexture: function (bikeId, bgColor) {
        const c = makeCanvas(256, 160);
        const ctx = c.getContext('2d');
        ctx.fillStyle = bgColor || '#d92218';
        ctx.fillRect(0, 0, 256, 160);

        if (bikeId === 'izh') {
          // Горизонтальная шильдик-полоса "планета 5" и мягкий штампованный кант как на фото
          ctx.strokeStyle = 'rgba(0,0,0,0.32)';
          ctx.lineWidth = 4;
          ctx.strokeRect(8, 8, 240, 144);

          ctx.fillStyle = '#141517';
          ctx.fillRect(0, 58, 256, 26);
          ctx.strokeStyle = 'rgba(236,242,246,0.55)';
          ctx.lineWidth = 2;
          ctx.strokeRect(2, 60, 252, 22);
          ctx.fillStyle = '#f5f7fa';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'italic bold 21px "Segoe UI", Arial, sans-serif';
          ctx.fillText('планета 5', 128, 72);
        } else if (bikeId === 'jawa') {
          ctx.strokeStyle = 'rgba(0,0,0,0.28)';
          ctx.lineWidth = 6;
          ctx.strokeRect(8, 8, 240, 144);
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          ctx.font = 'italic bold 36px "Segoe UI", Arial, sans-serif';
          ctx.fillText('350', 22, 16);
        } else if (bikeId === 'voskhod') {
          ctx.strokeStyle = 'rgba(0,0,0,0.28)';
          ctx.lineWidth = 6;
          ctx.strokeRect(8, 8, 240, 144);
          ctx.fillStyle = '#17191c';
          ctx.fillRect(26, 60, 204, 38);
          ctx.strokeStyle = '#d4d8dc';
          ctx.lineWidth = 3;
          ctx.strokeRect(26, 60, 204, 38);
          ctx.fillStyle = '#f2f4f7';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'bold 23px "Segoe UI", Arial, sans-serif';
          ctx.fillText('ВОСХОД-3М', 128, 80);
        } else if (bikeId === 'alpha') {
          // Alpha RX: белая верхняя половинка с чёрным скосом, наклейкой RX и удлинённым чёрным низом
          ctx.fillStyle = '#16181c';
          ctx.fillRect(0, 0, 256, 160);
          ctx.fillStyle = '#eef1f5';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(256, 0);
          ctx.lineTo(256, 36);
          ctx.lineTo(0, 56);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#f2f5f8';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'italic 900 40px "Segoe UI", Arial, sans-serif';
          ctx.save();
          ctx.translate(158, 68);
          ctx.scale(1.0, 0.68);
          ctx.fillText('RX', 0, 0);
          ctx.restore();
        } else if (bikeId === 'farmer') {
          // Farmer: цельная крышка бардачка на всю нишу под седлом с жёлтой эмблемой Soul сверху
          ctx.fillStyle = bgColor || '#1b46b8';
          ctx.fillRect(0, 0, 256, 160);
          ctx.fillStyle = 'rgba(0,0,0,0.12)';
          ctx.fillRect(0, 62, 256, 3);
          ctx.fillStyle = '#f5ca2e';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'italic 900 34px "Segoe UI", Arial, sans-serif';
          ctx.save();
          ctx.translate(128, 38);
          ctx.scale(1.0, 0.85);
          ctx.fillText('Soul', 0, 0);
          ctx.restore();
        } else if (bikeId === 'pilot') {
          // ЗиД-50 Пилот: красный треугольный щиток со штампованной кромкой (фото 3)
          ctx.fillStyle = bgColor || '#dd1c18';
          ctx.fillRect(0, 0, 256, 160);
          ctx.strokeStyle = 'rgba(0,0,0,0.22)';
          ctx.lineWidth = 7;
          ctx.strokeRect(10, 10, 236, 140);
        }
        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        return t;
      },

      createSidecarPinStripeTexture: function (bgColor, stripeColor) {
        const c = makeCanvas(512, 256);
        const ctx = c.getContext('2d');
        ctx.fillStyle = bgColor || '#3b7a45';
        ctx.fillRect(0, 0, 512, 256);
        // Двойная кремовая цировка как на зелёном Урале (фото 2)
        ctx.strokeStyle = stripeColor || '#ece4c8';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(42, 46, 428, 164, 72) : ctx.strokeRect(42, 46, 428, 164);
        ctx.stroke();
        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        return t;
      },

      createHornTexture: function () {
        const c = makeCanvas(128, 128);
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#d4d8dc';
        ctx.beginPath(); ctx.arc(64, 64, 62, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#202224';
        for (let r = 18; r <= 50; r += 10) {
          for (let a = 0; a < 8; a++) {
            const ang = (a / 8) * Math.PI * 2 + (r * 0.1);
            ctx.beginPath();
            ctx.arc(64 + Math.cos(ang) * r, 64 + Math.sin(ang) * r, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        return t;
      },

      createDialFaceTexture: function (dialType, spec) {
        const isAlpha = !!(spec && spec.id === 'alpha');
        const isFarmer = !!(spec && spec.id === 'farmer');
        const c = makeCanvas(512, 512);
        const ctx = c.getContext('2d');
        ctx.scale(2, 2);
        const isRpm = dialType === 'rpm';
        const bid = spec && spec.id;
        const isJawa = bid === 'jawa';
        const maxSpeed = isJawa ? 160 : (isFarmer ? 120 : 140);

        if (isAlpha || isFarmer) {
          ctx.fillStyle = isAlpha ? '#17191c' : '#23262a';
          ctx.fillRect(0, 0, 256, 256);
          ctx.strokeStyle = 'rgba(255,255,255,0.08)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(128, 128, 120, 0, Math.PI * 2);
          ctx.stroke();

          const startAng = isAlpha ? Math.PI * 1.00 : Math.PI * 0.84;
          const endAng = isAlpha ? Math.PI * 2.20 : Math.PI * 2.16;
          const span = endAng - startAng;

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          if (isRpm) {
            for (let i = 0; i <= 24; i++) {
              const val = i * 0.5;
              const t = val / 12;
              const a = startAng + t * span;
              const isMajor = i % 2 === 0;
              const inner = isMajor ? 88 : 98;
              const isRed = isFarmer && val >= 8;
              ctx.strokeStyle = isRed ? '#e63c32' : '#eef2f6';
              ctx.lineWidth = isMajor ? 3.5 : 1.8;
              ctx.beginPath();
              ctx.moveTo(128 + Math.cos(a) * inner, 128 + Math.sin(a) * inner);
              ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
              ctx.stroke();
              if (isMajor) {
                ctx.font = 'bold 17px "Segoe UI", Arial, sans-serif';
                ctx.fillStyle = isRed ? '#f04a3e' : '#eef2f6';
                ctx.fillText(String(Math.round(val)), 128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70);
              }
            }
            ctx.fillStyle = '#d4dae0';
            ctx.font = 'bold 13px "Segoe UI", Arial, sans-serif';
            ctx.fillText('x1000r/min', 128, isAlpha ? 98 : 186);
          } else if (isFarmer) {
            for (let v = 0; v <= 120; v += 5) {
              const t = v / 120;
              const a = startAng + t * span;
              const isMajor = v % 20 === 0;
              const isMid = v % 10 === 0;
              const inner = isMajor ? 84 : (isMid ? 92 : 98);
              ctx.strokeStyle = '#eef2f6';
              ctx.lineWidth = isMajor ? 3.8 : 2;
              ctx.beginPath();
              ctx.moveTo(128 + Math.cos(a) * inner, 128 + Math.sin(a) * inner);
              ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
              ctx.stroke();
              if (isMajor && v > 0) {
                ctx.font = 'bold 18px "Segoe UI", Arial, sans-serif';
                ctx.fillStyle = '#eef2f6';
                ctx.fillText(String(v), 128 + Math.cos(a) * 66, 128 + Math.sin(a) * 66);
              }
            }
            // Механический одометр сверху и суточный снизу
            ctx.fillStyle = '#111316';
            ctx.fillRect(86, 86, 84, 20);
            ctx.fillRect(101, 152, 54, 18);
            ctx.fillStyle = '#cfd4d8';
            ctx.fillRect(156, 86, 14, 20);
            ctx.fillRect(142, 152, 13, 18);
            ctx.fillStyle = '#e4e8ec';
            ctx.font = 'bold 13px monospace';
            ctx.fillText('0000', 120, 97);
            ctx.fillText('00', 120, 162);
            ctx.fillStyle = '#16181c';
            ctx.fillText('0', 163, 97);
            ctx.fillText('0', 148, 162);
            ctx.fillStyle = '#d4dae0';
            ctx.font = 'bold 14px "Segoe UI", Arial, sans-serif';
            ctx.fillText('km/h', 128, 190);
          } else {
            // Alpha RX спидометр: шкала до 140 км/ч (шаг 20, красная зона с 100)
            for (let v = 0; v <= 140; v += 5) {
              const t = v / 140;
              const a = startAng + t * span;
              const isMajor = v % 20 === 0;
              const isMid = v % 10 === 0;
              const inner = isMajor ? 84 : (isMid ? 91 : 97);
              const isRed = v >= 100;
              ctx.strokeStyle = isRed ? '#e03e33' : '#e8ecf2';
              ctx.lineWidth = isMajor ? 3.5 : (isMid ? 2.2 : 1.6);
              ctx.beginPath();
              ctx.moveTo(128 + Math.cos(a) * inner, 128 + Math.sin(a) * inner);
              ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
              ctx.stroke();
              if (isMajor && v > 0) {
                ctx.font = 'bold 15px "Segoe UI", Arial, sans-serif';
                ctx.fillStyle = isRed ? '#e34236' : '#eef2f6';
                ctx.fillText(String(v), 128 + Math.cos(a) * 65, 128 + Math.sin(a) * 65);
              }
            }
            ctx.fillStyle = '#101214';
            ctx.fillRect(84, 96, 88, 20);
            ctx.fillRect(99, 154, 58, 18);
            ctx.fillStyle = '#cfd4d8';
            ctx.fillRect(157, 96, 15, 20);
            ctx.fillRect(143, 154, 14, 18);
            ctx.fillStyle = '#e2e6ea';
            ctx.font = 'bold 13px monospace';
            ctx.fillText('0000', 120, 107);
            ctx.fillText('00', 120, 164);
            ctx.fillStyle = '#16181c';
            ctx.fillText('0', 164, 107);
            ctx.fillText('0', 150, 164);
            ctx.fillStyle = '#d4dae0';
            ctx.font = 'bold 13px "Segoe UI", Arial, sans-serif';
            ctx.fillText('km/h', 128, 194);
          }

          const tCustom = new THREE.CanvasTexture(c);
          tCustom.encoding = THREE.sRGBEncoding;
          tCustom.anisotropy = aniso;
          return tCustom;
        }

        ctx.fillStyle = '#101316';
        ctx.fillRect(0, 0, 256, 256);

        // Внутренняя металлическая каёмка циферблата
        ctx.strokeStyle = '#c8cfd6';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(128, 128, 118, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(128, 128, 108, 0, Math.PI * 2);
        ctx.stroke();

        const startAng = Math.PI * 0.78;
        const endAng = Math.PI * 2.22;
        const span = endAng - startAng;

        if (isRpm) {
          // Красная зона тахометра (6.5..8 x1000 об/мин)
          ctx.beginPath();
          ctx.arc(128, 128, 96, startAng + (6.2 / 8) * span, endAng);
          ctx.lineWidth = 10;
          ctx.strokeStyle = 'rgba(218, 62, 46, 0.72)';
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'bold 21px "Segoe UI", Arial, sans-serif';
          for (let i = 0; i <= 16; i++) {
            const val = i * 0.5;
            const t = val / 8;
            const a = startAng + t * span;
            const isMajor = i % 2 === 0;
            const inner = isMajor ? 82 : 92;
            ctx.strokeStyle = val >= 6.5 ? '#ff5947' : '#f4e6c4';
            ctx.lineWidth = isMajor ? 4 : 2;
            ctx.beginPath();
            ctx.moveTo(128 + Math.cos(a) * inner, 128 + Math.sin(a) * inner);
            ctx.lineTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104);
            ctx.stroke();
            if (isMajor) {
              ctx.fillStyle = val >= 7 ? '#ff7c6b' : '#f4e8cd';
              ctx.fillText(String(Math.round(val)), 128 + Math.cos(a) * 62, 128 + Math.sin(a) * 62);
            }
          }
          ctx.fillStyle = '#a4acb3';
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText('x1000', 128, 168);
          ctx.fillText('ОБ/МИН', 128, 185);
        } else {
          // Спидометр (0..140 или 0..160 км/ч)
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'bold 18px "Segoe UI", Arial, sans-serif';
          for (let v = 0; v <= maxSpeed; v += 10) {
            const t = v / maxSpeed;
            const a = startAng + t * span;
            const isMajor = v % 20 === 0;
            const inner = isMajor ? 82 : 92;
            ctx.strokeStyle = v >= maxSpeed - 20 ? '#ee5946' : '#f4e6c4';
            ctx.lineWidth = isMajor ? 4 : 2;
            ctx.beginPath();
            ctx.moveTo(128 + Math.cos(a) * inner, 128 + Math.sin(a) * inner);
            ctx.lineTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104);
            ctx.stroke();
            if (isMajor) {
              ctx.fillStyle = v >= maxSpeed - 20 ? '#ff8b7a' : '#f4e8cd';
              ctx.fillText(String(v), 128 + Math.cos(a) * 62, 128 + Math.sin(a) * 62);
            }
          }

          // Окошко механического одометра
          ctx.fillStyle = '#1c2024';
          ctx.fillRect(88, 152, 80, 20);
          ctx.strokeStyle = '#7b828a';
          ctx.lineWidth = 2;
          ctx.strokeRect(88, 152, 80, 20);
          ctx.fillStyle = '#d9ded8';
          ctx.font = 'bold 13px monospace';
          ctx.fillText('00412', 128, 163);

          ctx.fillStyle = '#9aa3ab';
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText('КМ/Ч', 128, 92);

          // Подписи под лампочки N и ФАРА (сами лампочки светятся 3D-диодами сверху!)
          ctx.fillStyle = '#6da67b';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText('N', 100, 194);
          ctx.fillStyle = '#6997cc';
          ctx.fillText('Д', 156, 194);
        }

        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        t.anisotropy = aniso;
        return t;
      },

      createHeadlightGlassTexture: function () {
        const c = makeCanvas(128, 128);
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 64);
        g.addColorStop(0, '#fffce6');
        g.addColorStop(0.55, '#f2e8c4');
        g.addColorStop(1, '#c8bfa3');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 128, 128);
        ctx.strokeStyle = 'rgba(130, 125, 108, 0.38)';
        ctx.lineWidth = 2;
        for (let x = 8; x < 128; x += 12) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 128); ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(64, 64, 24, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(64, 64, 44, 0, Math.PI * 2); ctx.stroke();
        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        return t;
      },

      createSeatTexture: function (hex) {
        const c = makeCanvas(128, 256);
        const ctx = c.getContext('2d');
        ctx.fillStyle = hex || '#26211d';
        ctx.fillRect(0, 0, 128, 256);
        for (let y = 14; y < 245; y += 22) {
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          ctx.fillRect(8, y, 112, 8);
          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          ctx.fillRect(8, y + 10, 112, 3);
        }
        ctx.strokeStyle = 'rgba(220, 200, 170, 0.25)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(10, 8, 108, 240);
        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        return t;
      },

      createTireTextures: function (offroadStyle) {
        const diffC = makeCanvas(256, 256);
        const dctx = diffC.getContext('2d');
        const bumpC = makeCanvas(256, 256);
        const bctx = bumpC.getContext('2d');

        // База резины
        dctx.fillStyle = '#1e2022';
        dctx.fillRect(0, 0, 256, 256);
        bctx.fillStyle = '#686868';
        bctx.fillRect(0, 0, 256, 256);

        // Зернистость резины
        for (let i = 0; i < 3200; i++) {
          const x = rand() * 256;
          const y = rand() * 256;
          dctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
          dctx.fillRect(x, y, 2, 2);
        }

        // Рельефное кольцо-отбортовка на обеих боковинах
        for (const ringY of [48, 208]) {
          dctx.fillStyle = '#2a2d30';
          dctx.fillRect(0, ringY - 3, 256, 6);
          bctx.fillStyle = '#b8b8b8';
          bctx.fillRect(0, ringY - 2, 256, 4);
        }

        // Тонкая маркировка боковины (размер и ребро)
        dctx.fillStyle = '#383c40';
        dctx.font = 'bold 11px monospace';
        dctx.textAlign = 'center';
        dctx.textBaseline = 'middle';
        dctx.fillText(offroadStyle ? '3.75-19  СССР' : '3.50-18  СССР', 128, 30);
        dctx.fillText(offroadStyle ? '3.75-19  СССР' : '3.50-18  СССР', 128, 226);
        bctx.fillStyle = '#929292';
        bctx.font = 'bold 11px monospace';
        bctx.textAlign = 'center';
        bctx.textBaseline = 'middle';
        bctx.fillText(offroadStyle ? '3.75-19  СССР' : '3.50-18  СССР', 128, 30);
        bctx.fillText(offroadStyle ? '3.75-19  СССР' : '3.50-18  СССР', 128, 226);

        // Беговая дорожка протектора (y = 64..192): бесшовный шаг по X (256px)
        dctx.fillStyle = '#0d0e10';
        dctx.fillRect(0, 64, 256, 128);
        bctx.fillStyle = '#181818';
        bctx.fillRect(0, 64, 256, 128);

        // Выпуклые шашки протектора (2 повторяющихся цикла по 128px, со сдвигом для "ёлочки")
        const drawTreadBlock = (x, y, w, h, skew) => {
          dctx.save();
          bctx.save();
          dctx.fillStyle = '#2d3033';
          bctx.fillStyle = '#f2f2f2';

          const drawPoly = (ctx) => {
            ctx.beginPath();
            ctx.moveTo(x + skew, y);
            ctx.lineTo(x + w + skew, y);
            ctx.lineTo(x + w - skew, y + h);
            ctx.lineTo(x - skew, y + h);
            ctx.closePath();
            ctx.fill();
          };
          drawPoly(dctx);
          drawPoly(bctx);
          dctx.restore();
          bctx.restore();
        };

        // 4 колонки шашек (плечо-лево, центр-лево, центр-право, плечо-право)
        for (let rep = -1; rep <= 2; rep++) {
          const bx = rep * 128;
          if (offroadStyle) {
            // Крупная советская "шашечка" для Ижа/Восхода/Урала
            drawTreadBlock(bx + 8, 66, 44, 24, 6);
            drawTreadBlock(bx + 72, 66, 44, 24, 6);
            drawTreadBlock(bx + 36, 95, 48, 27, -6);
            drawTreadBlock(bx + 100, 95, 48, 27, -6);
            drawTreadBlock(bx + 8, 134, 48, 27, 6);
            drawTreadBlock(bx + 72, 134, 48, 27, 6);
            drawTreadBlock(bx + 36, 166, 44, 24, -6);
            drawTreadBlock(bx + 100, 166, 44, 24, -6);
          } else {
            // Классический дорожный протектор с центральной ребристой дорожкой для Явы
            drawTreadBlock(bx + 6, 66, 46, 22, 10);
            drawTreadBlock(bx + 70, 66, 46, 22, 10);
            drawTreadBlock(bx + 16, 94, 44, 26, 8);
            drawTreadBlock(bx + 80, 94, 44, 26, 8);
            // Центральные беговые рёбра
            drawTreadBlock(bx + 0, 123, 124, 10, 0);
            drawTreadBlock(bx + 38, 136, 44, 26, -8);
            drawTreadBlock(bx + 102, 136, 44, 26, -8);
            drawTreadBlock(bx + 30, 168, 46, 22, -10);
            drawTreadBlock(bx + 94, 168, 46, 22, -10);
          }
        }

        const map = new THREE.CanvasTexture(diffC);
        map.wrapS = THREE.RepeatWrapping;
        map.wrapT = THREE.ClampToEdgeWrapping;
        map.repeat.set(22, 1);
        map.anisotropy = aniso;
        map.encoding = THREE.sRGBEncoding;

        const bumpMap = new THREE.CanvasTexture(bumpC);
        bumpMap.wrapS = THREE.RepeatWrapping;
        bumpMap.wrapT = THREE.ClampToEdgeWrapping;
        bumpMap.repeat.set(22, 1);
        bumpMap.anisotropy = aniso;

        return { map, bumpMap };
      },

      createRiderFaceTexture(facialHair) {
        const c = makeCanvas(256, 256);
        const ctx = c.getContext('2d');

        // Базовый тон кожи лица и мягкое затенение шеи/скул
        const baseGrad = ctx.createLinearGradient(0, 40, 0, 235);
        baseGrad.addColorStop(0, '#dfb595');
        baseGrad.addColorStop(0.58, '#d9ad8c');
        baseGrad.addColorStop(1, '#c3906e');
        ctx.fillStyle = baseGrad;
        ctx.fillRect(0, 0, 256, 256);

        // Волосы на затылке и по бокам (u ~ 0..0.35 и 0.65..1.0)
        ctx.fillStyle = '#33251c';
        ctx.fillRect(0, 0, 96, 175);
        ctx.fillRect(160, 0, 96, 175);
        ctx.fillRect(0, 0, 256, 86);
        // Виски / бакенбарды
        ctx.fillStyle = '#3d2c21';
        ctx.fillRect(94, 78, 9, 54);
        ctx.fillRect(153, 78, 9, 54);

        // Лёгкий румянец на щеках
        for (const cx of [111, 145]) {
          const rg = ctx.createRadialGradient(cx, 144, 1, cx, 144, 14);
          rg.addColorStop(0, 'rgba(186, 98, 78, 0.28)');
          rg.addColorStop(1, 'rgba(186, 98, 78, 0)');
          ctx.fillStyle = rg;
          ctx.fillRect(cx - 16, 128, 32, 32);
        }

        // Тень надбровных дуг и переносица
        ctx.fillStyle = 'rgba(148, 98, 70, 0.25)';
        ctx.fillRect(110, 110, 36, 8);
        ctx.fillStyle = 'rgba(155, 102, 74, 0.28)';
        ctx.fillRect(125, 114, 6, 32);

        // Густые естественные брови
        ctx.strokeStyle = '#2e2017';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(109, 109);
        ctx.quadraticCurveTo(116, 106, 123, 109);
        ctx.moveTo(133, 109);
        ctx.quadraticCurveTo(140, 106, 147, 109);
        ctx.stroke();

        // Глаза (белок, радужка, зрачок, верхнее веко, блик)
        for (const ex of [116, 140]) {
          ctx.fillStyle = '#efeae4';
          ctx.beginPath();
          ctx.ellipse(ex, 120, 5.2, 3.0, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#4e6372';
          ctx.beginPath();
          ctx.arc(ex, 120, 2.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#141414';
          ctx.beginPath();
          ctx.arc(ex, 120, 1.25, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.fillRect(ex + 0.6, 118.4, 1.1, 1.1);

          ctx.strokeStyle = '#3f281c';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(ex - 5.4, 118.6);
          ctx.quadraticCurveTo(ex, 116.5, ex + 5.4, 118.6);
          ctx.stroke();
        }

        // Тень под носом и ноздри
        ctx.fillStyle = 'rgba(130, 82, 58, 0.42)';
        ctx.beginPath();
        ctx.ellipse(128, 147, 5, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Щетина (если выбрана)
        if (facialHair === 'stubble') {
          ctx.fillStyle = 'rgba(54, 40, 31, 0.28)';
          ctx.beginPath();
          ctx.ellipse(128, 174, 24, 28, 0, 0, Math.PI * 2);
          ctx.fill();
          for (let i = 0; i < 420; i++) {
            const sx = 102 + rand() * 52;
            const sy = 152 + rand() * 44;
            if (((sx - 128) * (sx - 128)) / 680 + ((sy - 175) * (sy - 175)) / 580 < 1) {
              ctx.fillStyle = rand() > 0.4 ? 'rgba(40, 28, 20, 0.55)' : 'rgba(72, 55, 42, 0.4)';
              ctx.fillRect(sx, sy, 1.3, 1.3);
            }
          }
        }

        // Рот / губы
        ctx.strokeStyle = '#8b4e42';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(120, 165);
        ctx.quadraticCurveTo(128, 167.2, 136, 165);
        ctx.stroke();
        ctx.fillStyle = 'rgba(176, 102, 88, 0.45)';
        ctx.beginPath();
        ctx.ellipse(128, 167.5, 5.5, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Нарисованные усы под носом
        if (facialHair === 'mustache' || facialHair === 'stubble') {
          ctx.fillStyle = facialHair === 'mustache' ? '#2c1e15' : 'rgba(46, 33, 24, 0.8)';
          ctx.beginPath();
          ctx.moveTo(116, 159);
          ctx.quadraticCurveTo(128, 152, 140, 159);
          ctx.quadraticCurveTo(134, 162, 128, 158.5);
          ctx.quadraticCurveTo(122, 162, 116, 159);
          ctx.fill();
        }

        // Лёгкая складка подбородка
        ctx.strokeStyle = 'rgba(128, 82, 58, 0.35)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(128, 180, 7, 0.25 * Math.PI, 0.75 * Math.PI);
        ctx.stroke();

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = aniso;
        tex.needsUpdate = true;
        return tex;
      },

      createJacketTexture(hexColor, plain) {
        const c = makeCanvas(256, 256);
        const ctx = c.getContext('2d');
        ctx.fillStyle = hexColor || '#362a22';
        ctx.fillRect(0, 0, 256, 256);

        // Зерно кожи / плотной ткани куртки
        for (let i = 0; i < 3600; i++) {
          const x = rand() * 256;
          const y = rand() * 256;
          ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.065)';
          ctx.fillRect(x, y, 2, 2);
        }

        // Лёгкое затенение швов и складок
        const shade = ctx.createLinearGradient(0, 0, 0, 256);
        shade.addColorStop(0, 'rgba(255,255,255,0.07)');
        shade.addColorStop(0.5, 'rgba(0,0,0,0.0)');
        shade.addColorStop(1, 'rgba(0,0,0,0.18)');
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, 256, 256);

        if (!plain) {
          // Прошитая кокетка плеч и карманы
          ctx.strokeStyle = 'rgba(0,0,0,0.36)';
          ctx.lineWidth = 2;
          ctx.strokeRect(2, 66, 252, 2);
          ctx.strokeRect(2, 168, 252, 2);

          // Декоративная отстрочка спереди (центр молнии на u = 0.5 -> x = 128)
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = 'rgba(235, 222, 195, 0.25)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(121, 18);
          ctx.lineTo(121, 240);
          ctx.moveTo(135, 18);
          ctx.lineTo(135, 240);
          ctx.stroke();
          ctx.setLineDash([]);

          // Вертикальная металлическая молния по центру груди
          ctx.fillStyle = '#202226';
          ctx.fillRect(125, 14, 6, 230);
          ctx.fillStyle = '#c8c3b4';
          for (let y = 18; y < 240; y += 5) {
            ctx.fillRect(126, y, 4, 2);
          }

          // Нагрудные карманы с застёжкой
          for (const px of [102, 142]) {
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            ctx.fillRect(px, 88, 16, 4);
            ctx.fillStyle = '#c9b37c';
            ctx.beginPath();
            ctx.arc(px + 8, 90, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = aniso;
        tex.needsUpdate = true;
        return tex;
      },

      createPantsTexture(hexColor) {
        const c = makeCanvas(128, 128);
        const ctx = c.getContext('2d');
        ctx.fillStyle = hexColor || '#262e38';
        ctx.fillRect(0, 0, 128, 128);

        // Текстура денима / брезентовых мотобрюк
        for (let y = 0; y < 128; y += 2) {
          ctx.fillStyle = (y % 4 === 0) ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
          ctx.fillRect(0, y, 128, 1);
        }
        // Боковые швы и наколенная накладка
        ctx.strokeStyle = 'rgba(0,0,0,0.28)';
        ctx.lineWidth = 2;
        ctx.strokeRect(2, 0, 1, 128);
        ctx.strokeRect(63, 0, 1, 128);
        ctx.fillStyle = 'rgba(0,0,0,0.14)';
        ctx.fillRect(16, 48, 96, 26);

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = aniso;
        tex.needsUpdate = true;
        return tex;
      },

      createMudflapTexture(bikeId) {
        const diffC = makeCanvas(256, 256);
        const dctx = diffC.getContext('2d');
        const bumpC = makeCanvas(256, 256);
        const bctx = bumpC.getContext('2d');

        // Вулканизированная резина + лёгкая дорожная пыль к нижнему краю
        const bgGrad = dctx.createLinearGradient(0, 0, 0, 256);
        bgGrad.addColorStop(0, '#191b1d');
        bgGrad.addColorStop(0.72, '#1f2124');
        bgGrad.addColorStop(1, '#2b2b29');
        dctx.fillStyle = bgGrad;
        dctx.fillRect(0, 0, 256, 256);

        bctx.fillStyle = '#404040';
        bctx.fillRect(0, 0, 256, 256);

        // Зернистость резины
        for (let i = 0; i < 2400; i++) {
          const x = rand() * 256;
          const y = rand() * 256;
          dctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
          dctx.fillRect(x, y, 2, 2);
          bctx.fillStyle = rand() > 0.5 ? '#505050' : '#323232';
          bctx.fillRect(x, y, 2, 2);
        }

        // Рельефная окантовка по периметру брызговика
        dctx.strokeStyle = '#32363a';
        dctx.lineWidth = 8;
        dctx.strokeRect(14, 14, 228, 228);
        bctx.strokeStyle = '#d4d4d4';
        bctx.lineWidth = 8;
        bctx.strokeRect(14, 14, 228, 228);

        // Внутренняя углублённая рамка
        dctx.strokeStyle = '#121315';
        dctx.lineWidth = 3;
        dctx.strokeRect(24, 24, 208, 208);

        // Фирменная маркировка в верхней-средней части
        const mudflapLabels = {
          ural: 'УРАЛ',
          jawa: 'JAWA',
          voskhod: 'ВОСХОД',
          alpha: 'ALPHA',
          farmer: 'FARMER',
          pilot: 'МИНСК'
        };
        const label = mudflapLabels[bikeId] || 'ИЖ';
        dctx.save();
        bctx.save();
        dctx.fillStyle = '#cfcac0';
        bctx.fillStyle = '#f2f2f2';
        dctx.font = 'bold 38px Arial, sans-serif';
        bctx.font = 'bold 38px Arial, sans-serif';
        dctx.textAlign = 'center';
        bctx.textAlign = 'center';
        dctx.textBaseline = 'middle';
        bctx.textBaseline = 'middle';
        dctx.fillText(label, 128, 76);
        bctx.fillText(label, 128, 76);

        // Овальный кант вокруг эмблемы
        dctx.strokeStyle = '#727579';
        dctx.lineWidth = 3;
        dctx.beginPath();
        dctx.ellipse(128, 76, 82, 28, 0, 0, Math.PI * 2);
        dctx.stroke();
        bctx.strokeStyle = '#c8c8c8';
        bctx.lineWidth = 3;
        bctx.beginPath();
        bctx.ellipse(128, 76, 82, 28, 0, 0, Math.PI * 2);
        bctx.stroke();
        dctx.restore();
        bctx.restore();

        // Нижние ребристые антибрызговые канавки ("ёлочка" и вертикальные рёбра)
        for (let x = 34; x <= 222; x += 18) {
          dctx.fillStyle = '#2d3135';
          dctx.fillRect(x - 3, 178, 6, 54);
          bctx.fillStyle = '#dcdcdc';
          bctx.fillRect(x - 3, 178, 6, 54);
        }

        // Тонкая надпись СССР внизу
        dctx.fillStyle = '#7b7f82';
        dctx.font = 'bold 14px monospace';
        dctx.textAlign = 'center';
        dctx.fillText('СССР • ГОСТ', 128, 224);

        const map = new THREE.CanvasTexture(diffC);
        map.encoding = THREE.sRGBEncoding;
        map.anisotropy = aniso;
        map.needsUpdate = true;

        const bumpMap = new THREE.CanvasTexture(bumpC);
        bumpMap.anisotropy = aniso;
        bumpMap.needsUpdate = true;

        return { map, bumpMap };
      },

      createReflectorTexture(baseHex = '#ffbe00', hiHex = '#fff176', loHex = '#d47400') {
        const c = makeCanvas(128, 256);
        const ctx = c.getContext('2d');
        ctx.fillStyle = loHex;
        ctx.fillRect(0, 0, 128, 256);

        // Призматические грани катафота (ярко-жёлтые ромбики)
        const cell = 16;
        for (let y = 0; y < 256; y += cell) {
          for (let x = 0; x < 128; x += cell) {
            const odd = ((x / cell) + (y / cell)) % 2 === 0;
            ctx.fillStyle = odd ? hiHex : baseHex;
            ctx.beginPath();
            ctx.moveTo(x + cell * 0.5, y + 1);
            ctx.lineTo(x + cell - 1, y + cell * 0.5);
            ctx.lineTo(x + cell * 0.5, y + cell - 1);
            ctx.lineTo(x + 1, y + cell * 0.5);
            ctx.closePath();
            ctx.fill();
          }
        }

        // Тёмный кант и светлый бликовый обод по периметру
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 5;
        ctx.strokeRect(5, 5, 118, 246);
        ctx.strokeStyle = '#1d1a14';
        ctx.lineWidth = 6;
        ctx.strokeRect(1, 1, 126, 254);

        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        t.anisotropy = aniso;
        return t;
      },

      createMudOverlayTexture() {
        const c = makeCanvas(256, 256);
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, 256, 256);

        // Крупные густые сгустки сырой земли и брызги (хорошо заметны на шинах, ободах и двигателе)
        for (let i = 0; i < 160; i++) {
          const cx = rand() * 256;
          const cy = rand() * 256;
          const rx = 6 + rand() * 22;
          const ry = 5 + rand() * 17;
          const rot = rand() * Math.PI;
          const dark = rand() > 0.42;
          ctx.fillStyle = dark ? 'rgba(66, 46, 26, 0.88)' : 'rgba(122, 92, 54, 0.80)';
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
          ctx.fill();
        }
        // Мелкие точки-крапинки грязи
        for (let i = 0; i < 950; i++) {
          const sx = rand() * 256;
          const sy = rand() * 256;
          const r = 1.2 + rand() * 4.0;
          ctx.fillStyle = rand() > 0.48 ? 'rgba(52, 36, 20, 0.92)' : 'rgba(146, 112, 68, 0.84)';
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        }

        const t = new THREE.CanvasTexture(c);
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.encoding = THREE.sRGBEncoding;
        t.anisotropy = aniso;
        return t;
      }
    };
  }

  window.SovietMoto.createTextures = createTextures;
})();
