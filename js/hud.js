(function () {
  window.SovietMoto = window.SovietMoto || {};

  const SURFACE_NAMES = {
    asphalt: 'Асфальт',
    concrete: 'Бетонка',
    dirt: 'Грунтовка',
    grass: 'Трава',
    sand: 'Песок',
    water: 'Мелководье',
    wood: 'Трамплин / Стол',
    bump: 'Полоса подвески',
    test_grid: 'Полигон (Сетка)'
  };

  const BIKE_PAINT_PRESETS = [
    { name: 'Алый ИЖ', hex: '#d92218' },
    { name: 'Вишня Ява', hex: '#8f1723' },
    { name: 'Морковь Восход', hex: '#e34c24' },
    { name: 'Листва Урал', hex: '#3b7a45' },
    { name: 'Балтика', hex: '#2d7a9c' },
    { name: 'Охра', hex: '#d48c28' },
    { name: 'Чёрный лак', hex: '#1d2024' },
    { name: 'Белая ночь', hex: '#e4dfd3' }
  ];

  const FRAME_PRESETS = [
    { name: 'Чёрный', hex: '#181a1d' },
    { name: 'Графит', hex: '#434950' },
    { name: 'Хаки', hex: '#2b3324' }
  ];

  const HELMET_PRESETS = ['#e8e2d3', '#d92218', '#e67e22', '#4f6344', '#2d7a9c', '#1b1d20'];
  const JACKET_PRESETS = ['#362a22', '#1d1f22', '#3f4734', '#29405c', '#6e2320', '#705130'];
  const PANTS_PRESETS = ['#262e38', '#1c1d20', '#3d4434', '#50565c'];

  class MotoHUD {
    constructor(world, callbacks) {
      this.world = world;
      this.callbacks = callbacks;

      this.speedoCanvas = document.getElementById('speedo-canvas');
      this.sctx = this.speedoCanvas.getContext('2d');
      this.miniCanvas = document.getElementById('minimap-canvas');
      this.mctx = this.miniCanvas.getContext('2d');

      this.locEl = document.getElementById('location-label');
      this.timeEl = document.getElementById('time-label');
      this.onlineTopPill = document.getElementById('online-top-pill');
      this.coordsEl = document.getElementById('coords-label');
      this.surfEl = document.getElementById('surface-label');
      this.headEl = document.getElementById('ind-headlight');
      this.gearEl = document.getElementById('ind-gear');
      this.bikeEl = document.getElementById('ind-bike-name');
      this.odoEl = document.getElementById('odo-value');

      this.hudFuelBar = document.getElementById('hud-fuel-bar');
      this.hudFuelVal = document.getElementById('hud-fuel-val');
      this.hudCpgRow = document.getElementById('hud-cpg-row');
      this.hudCpgBar = document.getElementById('hud-cpg-bar');
      this.hudCpgVal = document.getElementById('hud-cpg-val');
      this.hudDirtRow = document.getElementById('hud-dirt-row');
      this.hudDirtBar = document.getElementById('hud-dirt-bar');
      this.hudDirtVal = document.getElementById('hud-dirt-val');
      this.hudMixVal = document.getElementById('hud-mix-val');

      this.toastBox = document.getElementById('toast-box');
      this.toastTimer = null;
      this.airPopup = document.getElementById('airtime-popup');

      this.chatWrap = document.getElementById('chat-wrap');
      this.chatMsgsEl = document.getElementById('chat-messages');
      this.chatForm = document.getElementById('chat-form');
      this.chatInput = document.getElementById('chat-input');
      this.chatFadeTimer = null;

      this.raceBanner = document.getElementById('race-banner');
      this.raceStatus = document.getElementById('race-status');
      this.raceTimer = document.getElementById('race-timer');
      this.raceBest = document.getElementById('race-best');

      this.garageOverlay = document.getElementById('garage-overlay');
      this.bikeCardsEl = document.getElementById('bike-cards');

      this.activeTab = 'bike';
      this.airHideTimer = 0;
      this.mapStatic = this.buildStaticMinimap();
      this.setupMenuUI();
      this.setupChatUI();
      document.body.classList.add('menu-open');
    }

    getActiveTab() {
      return this.activeTab;
    }

    buildStaticMinimap() {
      const size = 190;
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d');

      if (this.world.getMapMode && this.world.getMapMode() === 'test') {
        const range = 190; // обзор +-190 м вокруг центра (0, -95)
        const cz = -95;
        const toMap = (wx, wz) => [
          ((wx + range) / (range * 2)) * size,
          (((wz - cz) + range) / (range * 2)) * size
        ];

        // Клетчатый серый фон миникарты полигона
        const cellPx = 19;
        for (let py = 0; py < size; py += cellPx) {
          for (let px = 0; px < size; px += cellPx) {
            const light = ((Math.floor(px / cellPx) + Math.floor(py / cellPx)) % 2) === 0;
            ctx.fillStyle = light ? '#64696e' : '#55595e';
            ctx.fillRect(px, py, cellPx, cellPx);
          }
        }

        // Полоса грязи, песка и водной мойки (X = 50)
        const lanePatches = [
          [45.8, -80, 54.2, -18, '#5c4328'],
          [45.8, -126, 54.2, -84, '#d4bb83'],
          [45.8, -178, 54.2, -132, '#4fa6d4']
        ];
        for (const [lx1, lz1, lx2, lz2, col] of lanePatches) {
          const [mx1, my1] = toMap(lx1, lz1);
          const [mx2, my2] = toMap(lx2, lz2);
          ctx.fillStyle = col;
          ctx.fillRect(mx1, my1, Math.max(2, mx2 - mx1), Math.max(3, my2 - my1));
        }

        // Полосы подвески
        if (this.world.testFeatures) {
          ctx.fillStyle = '#8b9096';
          for (const f of this.world.testFeatures) {
            const [x1, y1] = toMap(f.minX, f.minZ);
            const [x2, y2] = toMap(f.maxX, f.maxZ);
            ctx.fillRect(x1, y1, Math.max(2, x2 - x1), Math.max(2, y2 - y1));
          }
        }

        // Трамплины
        const ramps = this.world.testRamps || [];
        ctx.fillStyle = '#e6a84c';
        for (const r of ramps) {
          const [mx, my] = toMap(r.x, r.z);
          const wPx = Math.max(3, (r.halfW * 2 / (range * 2)) * size);
          const lPx = Math.max(4, (r.halfL * 2 / (range * 2)) * size);
          ctx.fillRect(mx - wPx * 0.5, my - lPx * 0.5, wPx, lPx);
        }

        // Стартовая точка
        const [sx, sy] = toMap(0, 12);
        ctx.fillStyle = '#4da3ff';
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();

        return c;
      }

      const half = this.world.WORLD_HALF;
      const toMap = (wx, wz) => [
        ((wx + half) / (half * 2)) * size,
        ((wz + half) / (half * 2)) * size
      ];

      const img = ctx.createImageData(size, size);
      for (let py = 0; py < size; py++) {
        const wz = (py / size) * half * 2 - half;
        for (let px = 0; px < size; px++) {
          const wx = (px / size) * half * 2 - half;
          const h = this.world.getTerrainHeight(wx, wz);
          const idx = (py * size + px) * 4;
          if (h < this.world.WATER_LEVEL) {
            img.data[idx] = 36; img.data[idx + 1] = 89; img.data[idx + 2] = 112;
          } else if (h < this.world.WATER_LEVEL + 0.65) {
            img.data[idx] = 154; img.data[idx + 1] = 140; img.data[idx + 2] = 98;
          } else {
            const shade = Math.max(-18, Math.min(28, Math.round(h * 1.4)));
            img.data[idx] = 44 + shade;
            img.data[idx + 1] = 74 + shade;
            img.data[idx + 2] = 42 + Math.round(shade * 0.5);
          }
          img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);

      const drawPath = (pts, closed, color, width) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        pts.forEach((p, idx) => {
          const [mx, my] = toMap(p.x, p.z);
          if (idx === 0) ctx.moveTo(mx, my);
          else ctx.lineTo(mx, my);
        });
        if (closed) ctx.closePath();
        ctx.stroke();
      };

      drawPath(this.world.dirtRoad, false, '#8d7250', 2);
      drawPath(this.world.ringRoad, true, '#555b62', 3.4);
      drawPath(this.world.indRoad, false, '#555b62', 2.8);

      const [ax, ay] = toMap(-425, 273);
      const [ax2, ay2] = toMap(-65, 301);
      ctx.fillStyle = '#8b9094';
      ctx.fillRect(ax, ay, ax2 - ax, Math.max(4, ay2 - ay));

      const spots = [
        [0, 5, '#e6a84c'],
        [0, -210, '#d9534f'],
        [345, -220, '#8ba8b7'],
        [-42, -135, '#4da3ff']
      ];
      for (const [sx, sz, col] of spots) {
        const [mx, my] = toMap(sx, sz);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      return c;
    }

    renderSwatches(containerId, colors, activeHex, onPick) {
      const box = document.getElementById(containerId);
      box.innerHTML = '';
      colors.forEach((item) => {
        const hex = typeof item === 'string' ? item : item.hex;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'color-swatch-btn' + (hex.toLowerCase() === activeHex.toLowerCase() ? ' active' : '');
        btn.style.background = hex;
        if (item.name) btn.title = item.name;
        btn.addEventListener('click', () => {
          box.querySelectorAll('.color-swatch-btn').forEach((el) => el.classList.remove('active'));
          btn.classList.add('active');
          onPick(hex);
        });
        box.appendChild(btn);
      });
    }

    setupMenuUI() {
      // Переключение вкладок
      document.querySelectorAll('.menu-tab').forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
          const target = tabBtn.dataset.tab;
          this.activeTab = target;
          document.querySelectorAll('.menu-tab').forEach((t) => t.classList.toggle('active', t === tabBtn));
          document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + target));
        });
      });

      // Карточки мотоциклов
      const specs = window.SovietMoto.BIKE_SPECS;
      this.bikeCardsEl.innerHTML = '';
      specs.forEach((spec, idx) => {
        const card = document.createElement('div');
        card.className = 'bike-card' + (idx === 0 ? ' selected' : '');
        card.dataset.bikeId = spec.id;
        card.innerHTML = `
          <div class="bike-card-top">
            <div>
              <div class="bike-name">${idx + 1}. ${spec.name}</div>
              <div class="bike-sub">${spec.subtitle}</div>
            </div>
            <div class="bike-swatch" style="background:${spec.color}"></div>
          </div>
          <div class="bike-desc">${spec.desc}</div>
          <div class="stat-row">
            <span>Скорость (${spec.maxSpeed} км/ч)</span>
            <div class="stat-bar"><div class="stat-fill" style="width:${spec.stats.speed}%"></div></div>
          </div>
        `;
        card.addEventListener('click', () => {
          this.selectBikeCard(spec.id);
          this.callbacks.onSelectBike(spec.id);
        });
        this.bikeCardsEl.appendChild(card);
      });

      // Редактор окраски мотоцикла
      const bikePicker = document.getElementById('bike-color-picker');
      this.renderSwatches('bike-swatches', BIKE_PAINT_PRESETS, specs[0].color, (hex) => {
        bikePicker.value = hex;
        this.callbacks.onBikeColorChange(hex);
      });
      bikePicker.addEventListener('input', (e) => {
        document.querySelectorAll('#bike-swatches .color-swatch-btn').forEach((el) => el.classList.remove('active'));
        this.callbacks.onBikeColorChange(e.target.value);
      });
      document.getElementById('btn-reset-paint').addEventListener('click', () => {
        const def = this.callbacks.onResetBikeColor();
        bikePicker.value = def.bikeHex;
        this.renderSwatches('bike-swatches', BIKE_PAINT_PRESETS, def.bikeHex, (hex) => {
          bikePicker.value = hex;
          this.callbacks.onBikeColorChange(hex);
        });
      });

      const frameBox = document.getElementById('frame-swatches');
      frameBox.innerHTML = '';
      FRAME_PRESETS.forEach((fp, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pill-btn' + (i === 0 ? ' active' : '');
        b.textContent = fp.name;
        b.dataset.hex = fp.hex;
        b.addEventListener('click', () => {
          frameBox.querySelectorAll('.pill-btn').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          this.callbacks.onFrameColorChange(fp.hex);
        });
        frameBox.appendChild(b);
      });

      // Редактор персонажа
      document.querySelectorAll('#facial-buttons .pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#facial-buttons .pill-btn').forEach((x) => x.classList.remove('active'));
          btn.classList.add('active');
          this.callbacks.onRiderChange({ facialHair: btn.dataset.facial });
        });
      });

      document.querySelectorAll('#headgear-buttons .pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#headgear-buttons .pill-btn').forEach((x) => x.classList.remove('active'));
          btn.classList.add('active');
          this.callbacks.onRiderChange({ headgear: btn.dataset.headgear });
        });
      });

      const helmetPicker = document.getElementById('helmet-color-picker');
      this.renderSwatches('helmet-swatches', HELMET_PRESETS, '#e8e2d3', (hex) => {
        helmetPicker.value = hex;
        this.callbacks.onRiderChange({ helmetColor: hex });
      });
      helmetPicker.addEventListener('input', (e) => {
        document.querySelectorAll('#helmet-swatches .color-swatch-btn').forEach((el) => el.classList.remove('active'));
        this.callbacks.onRiderChange({ helmetColor: e.target.value });
      });

      document.querySelectorAll('#goggles-buttons .pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#goggles-buttons .pill-btn').forEach((x) => x.classList.remove('active'));
          btn.classList.add('active');
          this.callbacks.onRiderChange({ goggles: btn.dataset.goggles });
        });
      });

      const jacketPicker = document.getElementById('jacket-color-picker');
      this.renderSwatches('jacket-swatches', JACKET_PRESETS, '#362a22', (hex) => {
        jacketPicker.value = hex;
        this.callbacks.onRiderChange({ jacketColor: hex });
      });
      jacketPicker.addEventListener('input', (e) => {
        document.querySelectorAll('#jacket-swatches .color-swatch-btn').forEach((el) => el.classList.remove('active'));
        this.callbacks.onRiderChange({ jacketColor: e.target.value });
      });

      document.querySelectorAll('#scarf-buttons .pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#scarf-buttons .pill-btn').forEach((x) => x.classList.remove('active'));
          btn.classList.add('active');
          this.callbacks.onRiderChange({ scarf: btn.dataset.scarf });
        });
      });

      const pantsPicker = document.getElementById('pants-color-picker');
      this.renderSwatches('pants-swatches', PANTS_PRESETS, '#262e38', (hex) => {
        pantsPicker.value = hex;
        this.callbacks.onRiderChange({ pantsColor: hex });
      });
      pantsPicker.addEventListener('input', (e) => {
        document.querySelectorAll('#pants-swatches .color-swatch-btn').forEach((el) => el.classList.remove('active'));
        this.callbacks.onRiderChange({ pantsColor: e.target.value });
      });

      document.querySelectorAll('#boots-buttons .pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#boots-buttons .pill-btn').forEach((x) => x.classList.remove('active'));
          btn.classList.add('active');
          this.callbacks.onRiderChange({ bootsColor: btn.dataset.boots });
        });
      });

      // Топливо и разбавление масла (2Т)
      const oilSlider = document.getElementById('oil-slider');
      const applyOilValue = (val) => {
        const ml = Math.max(5, Math.min(100, Math.round(Number(val) || 33)));
        oilSlider.value = ml;
        this.callbacks.onOilChange(ml);
        this.updateOilVerdictUI(ml);
        document.querySelectorAll('#oil-presets .pill-btn').forEach((b) => {
          b.classList.toggle('active', Number(b.dataset.oil) === ml);
        });
      };
      oilSlider.addEventListener('input', (e) => applyOilValue(e.target.value));
      document.querySelectorAll('#oil-presets .pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => applyOilValue(btn.dataset.oil));
      });

      document.getElementById('btn-refuel').addEventListener('click', () => {
        this.callbacks.onRefuel(Number(oilSlider.value));
      });
      const drainBtn = document.getElementById('btn-drain-fuel');
      if (drainBtn) {
        drainBtn.addEventListener('click', () => {
          if (this.callbacks.onDrainFuel) this.callbacks.onDrainFuel();
        });
      }
      document.getElementById('btn-repair-cpg').addEventListener('click', () => {
        this.callbacks.onRepairCpg();
      });

      const washBtn = document.getElementById('btn-wash-bike');
      if (washBtn) {
        washBtn.addEventListener('click', () => {
          if (this.callbacks.onWashBike) this.callbacks.onWashBike();
        });
      }

      document.querySelectorAll('#ural-sidecar-buttons .pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (this.callbacks.onToggleUralSidecar) {
            this.callbacks.onToggleUralSidecar(btn.dataset.sidecar === 'on');
          }
        });
      });

      // Мир, заезд и система
      document.getElementById('btn-drive').addEventListener('click', () => {
        this.setGarageVisible(false);
        this.callbacks.onDriveStart();
      });

      document.getElementById('btn-garage').addEventListener('click', () => {
        this.toggleGarage();
      });

      document.getElementById('btn-race-toggle').addEventListener('click', () => {
        this.callbacks.onToggleRace();
        this.setGarageVisible(false);
        this.callbacks.onDriveStart();
      });

      document.getElementById('btn-recover-road').addEventListener('click', () => {
        this.callbacks.onRecoverRoad();
        this.setGarageVisible(false);
      });

      const soundBtn = document.getElementById('btn-sound-toggle');
      soundBtn.addEventListener('click', () => {
        const on = this.callbacks.onToggleSound();
        soundBtn.textContent = 'Звук: ' + (on ? 'ВКЛ' : 'ВЫКЛ');
      });

      const qualBtn = document.getElementById('btn-quality-toggle');
      qualBtn.addEventListener('click', () => {
        const hi = this.callbacks.onToggleQuality();
        qualBtn.textContent = 'Графика: ' + (hi ? 'Высокая' : 'Средняя');
      });

      const touchBtn = document.getElementById('btn-touch-toggle');
      if (touchBtn) {
        touchBtn.addEventListener('click', () => {
          if (!this.callbacks.onCycleTouchMode) return;
          const mode = this.callbacks.onCycleTouchMode();
          const labels = { auto: 'АВТО', on: 'ВКЛ', off: 'ВЫКЛ' };
          touchBtn.textContent = 'Сенсор (Телефон): ' + (labels[mode] || 'АВТО');
        });
      }

      const fsTopBtn = document.getElementById('btn-fullscreen');
      if (fsTopBtn) {
        fsTopBtn.addEventListener('click', () => {
          if (this.callbacks.onToggleFullscreen) this.callbacks.onToggleFullscreen();
        });
      }

      const fsMenuBtn = document.getElementById('btn-fullscreen-menu');
      if (fsMenuBtn) {
        fsMenuBtn.addEventListener('click', () => {
          if (this.callbacks.onToggleFullscreen) this.callbacks.onToggleFullscreen();
        });
      }

      document.querySelectorAll('#map-buttons .pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (this.callbacks.onSetMapMode) {
            this.callbacks.onSetMapMode(btn.dataset.map);
          }
        });
      });

      document.querySelectorAll('#time-buttons .pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.setActiveTimeButton(btn.dataset.time);
          this.callbacks.onSetTime(btn.dataset.time);
        });
      });

      document.querySelectorAll('#weather-buttons .pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.setActiveWeatherButton(btn.dataset.weather);
          if (this.callbacks.onSetWeather) this.callbacks.onSetWeather(btn.dataset.weather);
        });
      });

      document.querySelectorAll('#teleport-buttons .pill-btn, #teleport-test .pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.callbacks.onTeleport(btn.dataset.spawn);
          this.setGarageVisible(false);
          this.callbacks.onDriveStart();
        });
      });

      // Онлайн P2P
      const copyTextSafe = (txt, okMsg) => {
        if (!txt) return;
        const fallback = () => {
          const ta = document.createElement('textarea');
          ta.value = txt;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (e) {}
          document.body.removeChild(ta);
          this.showToast(okMsg || 'Скопировано в буфер обмена');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() => {
            this.showToast(okMsg || 'Скопировано в буфер обмена');
          }).catch(fallback);
        } else {
          fallback();
        }
      };

      const nameInput = document.getElementById('online-name-input');
      if (nameInput) {
        nameInput.addEventListener('change', () => {
          if (this.callbacks.onOnlineNameChange) this.callbacks.onOnlineNameChange(nameInput.value);
        });
      }

      const serverUrlInput = document.getElementById('online-server-url');
      if (serverUrlInput && this.callbacks.onOnlineGetDefaultServerUrl) {
        serverUrlInput.value = this.callbacks.onOnlineGetDefaultServerUrl() || '';
      }

      const btnJoinPublic = document.getElementById('btn-ws-public');
      if (btnJoinPublic) {
        btnJoinPublic.addEventListener('click', () => {
          const url = serverUrlInput ? serverUrlInput.value : '';
          if (this.callbacks.onOnlineJoinWs) this.callbacks.onOnlineJoinWs(url, 'main', false);
        });
      }

      const btnRoomCreate = document.getElementById('btn-room-create');
      if (btnRoomCreate) {
        btnRoomCreate.addEventListener('click', () => {
          const url = serverUrlInput ? serverUrlInput.value : '';
          if (this.callbacks.onOnlineJoinWs) this.callbacks.onOnlineJoinWs(url, '', true);
        });
      }

      const btnRoomCopy = document.getElementById('btn-room-copy');
      if (btnRoomCopy) {
        btnRoomCopy.addEventListener('click', () => {
          const c = document.getElementById('online-room-code').textContent;
          copyTextSafe(c, `Код комнаты ${c} скопирован!`);
        });
      }

      const btnRoomCancel = document.getElementById('btn-room-cancel');
      if (btnRoomCancel) {
        btnRoomCancel.addEventListener('click', () => {
          if (this.callbacks.onOnlineDisconnect) this.callbacks.onOnlineDisconnect();
        });
      }

      const btnRoomJoin = document.getElementById('btn-room-join');
      if (btnRoomJoin) {
        btnRoomJoin.addEventListener('click', () => {
          const url = serverUrlInput ? serverUrlInput.value : '';
          const code = document.getElementById('online-join-code').value;
          if (this.callbacks.onOnlineJoinWs) this.callbacks.onOnlineJoinWs(url, code, false);
        });
      }

      const manualOut = document.getElementById('online-manual-out');
      const manualIn = document.getElementById('online-manual-in');

      const btnManualOffer = document.getElementById('btn-manual-offer');
      if (btnManualOffer) {
        btnManualOffer.addEventListener('click', async () => {
          if (!this.callbacks.onOnlineManualOffer) return;
          try {
            const tok = await this.callbacks.onOnlineManualOffer();
            manualOut.value = tok;
            manualOut.select();
            this.showToast('Приглашение создано — скопируйте код и отправьте другу');
          } catch (err) {
            this.showToast('Ошибка: ' + err.message);
          }
        });
      }

      const btnManualAccept = document.getElementById('btn-manual-accept');
      if (btnManualAccept) {
        btnManualAccept.addEventListener('click', async () => {
          if (!this.callbacks.onOnlineManualAccept) return;
          try {
            const tok = await this.callbacks.onOnlineManualAccept(manualIn.value);
            manualOut.value = tok;
            manualOut.select();
            this.showToast('Ответ сгенерирован — отправьте этот код обратно хосту!');
          } catch (err) {
            this.showToast('Ошибка кода: ' + err.message);
          }
        });
      }

      const btnManualFinish = document.getElementById('btn-manual-finish');
      if (btnManualFinish) {
        btnManualFinish.addEventListener('click', async () => {
          if (!this.callbacks.onOnlineManualFinish) return;
          try {
            await this.callbacks.onOnlineManualFinish(manualIn.value);
          } catch (err) {
            this.showToast('Ошибка ответа: ' + err.message);
          }
        });
      }

      const btnManualCopy = document.getElementById('btn-manual-copy');
      if (btnManualCopy) {
        btnManualCopy.addEventListener('click', () => {
          if (!manualOut.value.trim()) {
            this.showToast('Сначала создайте приглашение или ответ');
            return;
          }
          copyTextSafe(manualOut.value.trim(), 'P2P-код скопирован!');
        });
      }

      const btnManualClear = document.getElementById('btn-manual-clear');
      if (btnManualClear) {
        btnManualClear.addEventListener('click', () => {
          manualIn.value = '';
        });
      }

      const btnTpFriend = document.getElementById('btn-tp-friend');
      if (btnTpFriend) {
        btnTpFriend.addEventListener('click', () => {
          if (this.callbacks.onOnlineTeleportFriend) {
            this.callbacks.onOnlineTeleportFriend();
            this.setGarageVisible(false);
          }
        });
      }

      const btnOnlineDisc = document.getElementById('btn-online-disconnect');
      if (btnOnlineDisc) {
        btnOnlineDisc.addEventListener('click', () => {
          if (this.callbacks.onOnlineDisconnect) this.callbacks.onOnlineDisconnect();
        });
      }

      this.updateOilVerdictUI(33);
    }

    updateOnlineUI(snap) {
      if (!snap) return;
      const serverUrlInput = document.getElementById('online-server-url');
      if (serverUrlInput && !serverUrlInput.value && snap.serverUrl) {
        serverUrlInput.value = snap.serverUrl;
      }

      const badge = document.getElementById('online-status-badge');
      if (badge) {
        badge.textContent = snap.statusText || 'Не подключено';
        const cls = snap.status === 'connected' ? 'connected'
          : (snap.status === 'waiting' || snap.status === 'connecting' || snap.status === 'waking' ? 'waiting'
            : (snap.status === 'error' ? 'error' : 'offline'));
        badge.className = 'online-badge ' + cls;
      }

      if (this.onlineTopPill) {
        if (snap.connected) {
          this.onlineTopPill.textContent = `Онлайн ${snap.playerCount || 1}/${snap.maxPlayers || 16}`;
          this.onlineTopPill.className = 'online-top-pill online';
        } else if (snap.status === 'waking' || snap.status === 'connecting' || snap.status === 'waiting') {
          this.onlineTopPill.textContent = 'Вход в сеть...';
          this.onlineTopPill.className = 'online-top-pill waking';
        } else {
          this.onlineTopPill.textContent = 'Офлайн';
          this.onlineTopPill.className = 'online-top-pill offline';
        }
      }

      const pill = document.getElementById('online-room-pill');
      const codeEl = document.getElementById('online-room-code');
      const copyBtn = document.getElementById('btn-room-copy');
      const cancelBtn = document.getElementById('btn-room-cancel');
      const showRoom = snap.transport === 'ws' && snap.connected && !!snap.roomCode;
      if (pill) pill.style.display = showRoom ? 'inline-block' : 'none';
      if (codeEl && snap.roomCode) {
        codeEl.textContent = snap.roomCode === 'main' ? 'Общий мир' : snap.roomCode;
      }
      if (copyBtn) copyBtn.style.display = (showRoom && snap.roomCode !== 'main') ? 'inline-block' : 'none';
      if (cancelBtn) {
        cancelBtn.style.display = (snap.status === 'waking' || snap.status === 'connecting' || snap.status === 'waiting' || snap.connected)
          ? 'inline-block'
          : 'none';
      }

      const peerBox = document.getElementById('online-peer-box');
      if (peerBox) {
        peerBox.style.display = snap.connected ? 'flex' : 'none';
        const countEl = document.getElementById('online-room-players-title');
        if (countEl) {
          countEl.textContent = `Игроки в комнате: ${snap.playerCount || 1} / ${snap.maxPlayers || 16}`;
        }
        const listEl = document.getElementById('online-peers-list');
        if (listEl && snap.connected) {
          const peers = snap.peers || [];
          const key = peers.map((p) => `${p.pid}:${p.name}:${p.bikeId}:${p.mapMode}`).join('|');
          if (listEl.dataset.renderKey !== key) {
            listEl.dataset.renderKey = key;
            listEl.innerHTML = '';
            if (peers.length === 0) {
              const empty = document.createElement('div');
              empty.className = 'field-hint';
              empty.style.margin = '2px 0 0';
              empty.textContent = 'Пока вы один в комнате — позовите друзей (до 16 чел.).';
              listEl.appendChild(empty);
            } else {
              for (let i = 0; i < peers.length; i++) {
                const p = peers[i];
                const row = document.createElement('div');
                row.className = 'online-peer-row';
                const info = document.createElement('span');
                const mapStr = p.mapMode === 'test' ? 'Полигон' : 'Сов. карта';
                info.textContent = `${p.name} (${mapStr})`;
                const tp = document.createElement('button');
                tp.type = 'button';
                tp.className = 'mini-btn';
                tp.textContent = 'К нему';
                tp.addEventListener('click', () => {
                  if (this.callbacks.onOnlineTeleportFriend) {
                    this.callbacks.onOnlineTeleportFriend(p.pid);
                    this.setGarageVisible(false);
                  }
                });
                row.appendChild(info);
                row.appendChild(tp);
                listEl.appendChild(row);
              }
            }
          }
        }
      }
    }

    updateOilVerdictUI(ml) {
      const ratio = Math.max(10, Math.round(1000 / ml));
      const readout = document.getElementById('oil-ratio-readout');
      const verdict = document.getElementById('oil-verdict');
      readout.textContent = `${ml} мл/л (1:${ratio})`;

      if (ml < 22) {
        verdict.className = 'verdict-box verdict-warn';
        verdict.textContent = 'НЕДОЛИВ МАСЛА! Сухое трение — быстро изнашивается ЦПГ и падает тяга, возможен клин.';
      } else if (ml <= 42) {
        verdict.className = 'verdict-box verdict-ok';
        verdict.textContent = 'Норма 2Т: оптимальная смазка поршневой, лёгкий сизый дым, ЦПГ не изнашивается.';
      } else if (ml <= 58) {
        verdict.className = 'verdict-box verdict-rich';
        verdict.textContent = 'Обкаточная смесь: масла с запасом, повышенный дым, защита ЦПГ максимальная.';
      } else {
        verdict.className = 'verdict-box verdict-rich';
        verdict.textContent = 'ПЕРЕЛИВ МАСЛА! Валит густой бело-сизый дым из глушителя, свечу закидывает (-тяга).';
      }
    }

    syncCustomizationUI(bikeId, bikeHex, frameHex, riderCfg, bikeState, isTwoStroke, uralHasSidecar) {
      const bikePicker = document.getElementById('bike-color-picker');
      bikePicker.value = bikeHex;
      this.renderSwatches('bike-swatches', BIKE_PAINT_PRESETS, bikeHex, (hex) => {
        bikePicker.value = hex;
        this.callbacks.onBikeColorChange(hex);
      });

      document.querySelectorAll('#frame-swatches .pill-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.hex.toLowerCase() === frameHex.toLowerCase());
      });

      if (riderCfg) {
        document.getElementById('helmet-color-picker').value = riderCfg.helmetColor;
        document.getElementById('jacket-color-picker').value = riderCfg.jacketColor;
        document.getElementById('pants-color-picker').value = riderCfg.pantsColor;
      }

      document.getElementById('oil-mix-block').style.display = isTwoStroke ? 'block' : 'none';
      document.getElementById('four-stroke-note').style.display = isTwoStroke ? 'none' : 'block';
      document.getElementById('cpg-block').style.display = isTwoStroke ? 'block' : 'none';

      const sidecarBlock = document.getElementById('ural-sidecar-block');
      if (sidecarBlock) {
        sidecarBlock.style.display = bikeId === 'ural' ? 'block' : 'none';
        const scOn = uralHasSidecar !== false;
        const statusEl = document.getElementById('ural-sidecar-status');
        if (statusEl) statusEl.textContent = scOn ? 'Установлена' : 'Снята (одиночка)';
        document.querySelectorAll('#ural-sidecar-buttons .pill-btn').forEach((btn) => {
          btn.classList.toggle('active', (btn.dataset.sidecar === 'on') === scOn);
        });
      }

      if (bikeState) {
        document.getElementById('oil-slider').value = bikeState.oilMl;
        this.updateOilVerdictUI(bikeState.oilMl);
        const dirtPct = Math.round((bikeState.dirt || 0) * 100);
        const menuDirtBar = document.getElementById('menu-dirt-bar');
        const menuDirtText = document.getElementById('menu-dirt-text');
        if (menuDirtBar) menuDirtBar.style.width = dirtPct + '%';
        if (menuDirtText) menuDirtText.textContent = dirtPct + '%';
      }
    }

    selectBikeCard(bikeId) {
      document.querySelectorAll('.bike-card').forEach((el) => {
        el.classList.toggle('selected', el.dataset.bikeId === bikeId);
      });
    }

    setActiveMapUI(mapMode) {
      document.querySelectorAll('#map-buttons .pill-btn').forEach((el) => {
        el.classList.toggle('active', el.dataset.map === mapMode);
      });
      const tpTest = document.getElementById('teleport-test');
      const tpSoviet = document.getElementById('teleport-buttons');
      if (tpTest) tpTest.style.display = mapMode === 'test' ? 'flex' : 'none';
      if (tpSoviet) tpSoviet.style.display = mapMode === 'soviet' ? 'flex' : 'none';
      this.mapStatic = this.buildStaticMinimap();
    }

    setActiveTimeButton(mode) {
      document.querySelectorAll('#time-buttons .pill-btn').forEach((el) => {
        el.classList.toggle('active', el.dataset.time === mode);
      });
    }

    setActiveWeatherButton(mode) {
      document.querySelectorAll('#weather-buttons .pill-btn').forEach((el) => {
        el.classList.toggle('active', el.dataset.weather === mode);
      });
    }

    setupChatUI() {
      const btn = document.getElementById('btn-chat-toggle');
      if (btn) {
        btn.addEventListener('click', () => {
          if (this.isChatOpen()) this.closeChat();
          else this.openChat();
        });
      }
      if (this.chatForm) {
        this.chatForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const txt = this.chatInput ? this.chatInput.value.trim() : '';
          if (txt && this.callbacks.onSendChat) {
            this.callbacks.onSendChat(txt);
          }
          if (this.chatInput) this.chatInput.value = '';
          this.closeChat();
        });
      }
    }

    isChatOpen() {
      return !!(this.chatForm && this.chatForm.style.display !== 'none');
    }

    openChat() {
      if (!this.chatForm || !this.chatInput) return;
      this.chatForm.style.display = 'flex';
      if (this.chatWrap) {
        this.chatWrap.classList.add('open');
        this.chatWrap.classList.remove('faded');
      }
      const btn = document.getElementById('btn-chat-toggle');
      if (btn) btn.classList.add('active');
      setTimeout(() => this.chatInput.focus(), 10);
    }

    closeChat() {
      if (!this.chatForm) return;
      this.chatForm.style.display = 'none';
      if (this.chatInput) this.chatInput.blur();
      if (this.chatWrap) this.chatWrap.classList.remove('open');
      const btn = document.getElementById('btn-chat-toggle');
      if (btn) btn.classList.remove('active');
      this._scheduleChatFade();
    }

    _scheduleChatFade() {
      clearTimeout(this.chatFadeTimer);
      this.chatFadeTimer = setTimeout(() => {
        if (this.chatWrap && !this.isChatOpen()) {
          this.chatWrap.classList.add('faded');
        }
      }, 7000);
    }

    addChatMessage(entry) {
      if (!this.chatMsgsEl || !entry || !entry.text) return;
      const el = document.createElement('div');
      el.className = 'chat-msg' + (entry.system ? ' system' : '');
      if (entry.system) {
        el.textContent = entry.text;
      } else {
        const who = document.createElement('span');
        who.className = 'chat-author';
        who.textContent = (entry.name || 'Игрок') + ':';
        el.appendChild(who);
        el.appendChild(document.createTextNode(entry.text));
      }
      this.chatMsgsEl.appendChild(el);
      while (this.chatMsgsEl.children.length > 6) {
        this.chatMsgsEl.removeChild(this.chatMsgsEl.firstChild);
      }
      if (this.chatWrap) this.chatWrap.classList.remove('faded');
      this._scheduleChatFade();
    }

    syncFullscreenUI(isFs) {
      const topBtn = document.getElementById('btn-fullscreen');
      if (topBtn) {
        topBtn.classList.toggle('active', !!isFs);
        const lbl = topBtn.querySelector('.fs-label');
        if (lbl) lbl.textContent = isFs ? 'Свернуть' : 'Экран';
        topBtn.title = isFs ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим';
      }
      const menuBtn = document.getElementById('btn-fullscreen-menu');
      if (menuBtn) {
        menuBtn.textContent = 'Полный экран: ' + (isFs ? 'ВКЛ' : 'ВЫКЛ');
        menuBtn.classList.toggle('active', !!isFs);
      }
    }

    setGarageVisible(visible) {
      this.garageOverlay.style.display = visible ? 'flex' : 'none';
      document.body.classList.toggle('menu-open', !!visible);
      if (this.callbacks.onMenuVisibilityChange) {
        this.callbacks.onMenuVisibilityChange(!!visible);
      }
    }

    isGarageVisible() {
      return this.garageOverlay.style.display !== 'none';
    }

    toggleGarage() {
      this.setGarageVisible(!this.isGarageVisible());
    }

    showToast(text) {
      if (!this.toastBox) return;
      clearTimeout(this.toastTimer);
      this.toastBox.innerHTML = '';
      const el = document.createElement('div');
      el.className = 'toast-msg';
      el.textContent = text;
      this.toastBox.appendChild(el);
      this.toastTimer = setTimeout(() => {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 1850);
    }

    showStunt(airTime) {
      const meters = (airTime * 11).toFixed(0);
      this.airPopup.textContent = `ПРЫЖОК! ${airTime.toFixed(1)} сек (~${meters} м)`;
      this.airPopup.style.display = 'block';
      this.airHideTimer = 2.4;
    }

    drawSpeedometer(speedKmh, rpmNorm) {
      const ctx = this.sctx;
      const w = 210;
      const h = 186;
      const cx = w * 0.5;
      const cy = 98;
      const r = 79;

      ctx.clearRect(0, 0, w, h);

      ctx.beginPath();
      ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(20, 24, 28, 0.9)';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = 'rgba(255, 226, 178, 0.25)';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
      ctx.fillStyle = '#0f1317';
      ctx.fill();

      const startAng = Math.PI * 0.78;
      const endAng = Math.PI * 2.22;
      const span = endAng - startAng;

      ctx.beginPath();
      ctx.arc(cx, cy, r - 24, startAng, startAng + span * Math.min(1, rpmNorm));
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = rpmNorm > 0.85 ? '#d94534' : '#58a862';
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 10px sans-serif';
      for (let v = 0; v <= 140; v += 10) {
        const t = v / 140;
        const ang = startAng + t * span;
        const isMajor = v % 20 === 0;
        const inner = isMajor ? r - 13 : r - 8;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
        ctx.lineTo(cx + Math.cos(ang) * (r - 3), cy + Math.sin(ang) * (r - 3));
        ctx.lineWidth = isMajor ? 2 : 1;
        ctx.strokeStyle = v >= 120 ? '#e35644' : '#f2dfba';
        ctx.stroke();

        if (isMajor) {
          const tx = cx + Math.cos(ang) * (r - 24);
          const ty = cy + Math.sin(ang) * (r - 24);
          ctx.fillStyle = '#f2e4c9';
          ctx.fillText(String(v), tx, ty);
        }
      }

      ctx.fillStyle = '#8b9299';
      ctx.font = 'bold 9.5px sans-serif';
      ctx.fillText('КМ/Ч', cx, cy + 30);
      ctx.fillStyle = '#e6a84c';
      ctx.font = 'bold 25px monospace';
      ctx.fillText(String(Math.round(speedKmh)), cx, cy + 54);

      const speedNorm = Math.min(1, Math.max(0, speedKmh / 140));
      const needleAng = startAng + speedNorm * span;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(needleAng) * 12, cy - Math.sin(needleAng) * 12);
      ctx.lineTo(cx + Math.cos(needleAng) * (r - 7), cy + Math.sin(needleAng) * (r - 7));
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ff5436';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#c4c9ce';
      ctx.fill();
    }

    drawMinimap(playerPos, playerYaw, trafficCars, activeCheckpoint, remotePlayers) {
      const ctx = this.mctx;
      const size = 190;
      const isTest = this.world.getMapMode && this.world.getMapMode() === 'test';
      const half = isTest ? 190 : this.world.WORLD_HALF;
      const centerZ = isTest ? -95 : 0;
      const toMap = (wx, wz) => [
        ((wx + half) / (half * 2)) * size,
        (((wz - centerZ) + half) / (half * 2)) * size
      ];

      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(this.mapStatic, 0, 0);

      ctx.fillStyle = '#d4e2ec';
      for (let i = 0; i < trafficCars.length; i++) {
        const [tx, ty] = toMap(trafficCars[i].x, trafficCars[i].z);
        ctx.fillRect(tx - 1.5, ty - 1.5, 3, 3);
      }

      if (activeCheckpoint) {
        const [cx, cy] = toMap(activeCheckpoint.x, activeCheckpoint.z);
        ctx.strokeStyle = '#ffdf6b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      const [px, py] = toMap(playerPos.x, playerPos.z);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-playerYaw);
      ctx.fillStyle = '#ff4b36';
      ctx.strokeStyle = '#fff8e1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(5, 5);
      ctx.lineTo(0, 2);
      ctx.lineTo(-5, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (remotePlayers) {
        const list = Array.isArray(remotePlayers) ? remotePlayers : [remotePlayers];
        for (let i = 0; i < list.length; i++) {
          const rp = list[i];
          if (!rp) continue;
          const [rx, ry] = toMap(rp.x, rp.z);
          ctx.save();
          ctx.translate(rx, ry);
          ctx.rotate(-(rp.yaw || 0));
          ctx.fillStyle = '#3ce69c';
          ctx.strokeStyle = '#0f2018';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, -7);
          ctx.lineTo(5, 5);
          ctx.lineTo(0, 2);
          ctx.lineTo(-5, 5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    update(dt, physics, headlightOn, timeLabel, trafficCars, raceState, remotePlayers) {
      const speedKmh = Math.abs(physics.speed) * 3.6;
      const shownRpm = physics.engineRunning ? physics.rpmNorm : 0;
      this.drawSpeedometer(speedKmh, shownRpm);
      this.drawMinimap(
        physics.pos,
        physics.yaw,
        trafficCars,
        raceState.active ? raceState.target : null,
        remotePlayers
      );

      this.locEl.textContent = this.world.getLocationName(physics.pos.x, physics.pos.z);
      this.timeEl.textContent = timeLabel;
      this.coordsEl.textContent = `${Math.round(physics.pos.x)}, ${Math.round(physics.pos.z)}`;
      this.surfEl.textContent = SURFACE_NAMES[physics.surface] || 'Дорога';

      this.headEl.className = 'dash-ind' + (headlightOn ? ' on-blue' : '');
      const tcLightBtn = document.getElementById('tc-light');
      if (tcLightBtn) tcLightBtn.classList.toggle('on', !!headlightOn);
      this.gearEl.textContent = physics.gear === 0 ? 'N' : (physics.gear === -1 ? 'R' : String(physics.gear));
      this.bikeEl.textContent = physics.bikeSpec.name;
      this.odoEl.textContent = physics.odometerKm.toFixed(1) + ' км';

      // Обновление компактных шкал (топливо, ЦПГ, грязь по факту)
      const st = physics.getBikeState();
      const is2T = !!physics.bikeSpec.twoStroke;
      const fuelPct = Math.round(st.fuel);
      const cpgPct = Math.round(st.cpgHealth);
      const dirtPct = Math.round((st.dirt || 0) * 100);

      this.hudFuelBar.style.width = fuelPct + '%';
      this.hudFuelVal.textContent = fuelPct + '%';
      if (this.hudDirtRow) this.hudDirtRow.style.display = dirtPct > 0 ? 'grid' : 'none';
      if (this.hudDirtBar) this.hudDirtBar.style.width = dirtPct + '%';
      if (this.hudDirtVal) this.hudDirtVal.textContent = dirtPct + '%';

      this.hudCpgRow.style.display = is2T ? 'grid' : 'none';
      if (is2T) {
        this.hudCpgBar.style.width = cpgPct + '%';
        this.hudCpgVal.textContent = cpgPct + '%';
        this.hudCpgBar.className = 'mech-fill cpg-fill' + (cpgPct <= 25 ? ' crit' : (cpgPct <= 60 ? ' warn' : ''));

        const ratio = Math.max(10, Math.round(1000 / st.oilMl));
        if (st.oilMl < 22) {
          this.hudMixVal.textContent = `1:${ratio} МАЛО`;
          this.hudMixVal.className = 'mix-warn';
        } else if (st.oilMl > 45) {
          this.hudMixVal.textContent = `1:${ratio} ДЫМ`;
          this.hudMixVal.className = 'mix-rich';
        } else {
          this.hudMixVal.textContent = `1:${ratio}`;
          this.hudMixVal.className = 'mix-ok';
        }
      } else {
        this.hudMixVal.textContent = '4Т • АИ-76';
        this.hudMixVal.className = 'mix-ok';
      }

      // Синхронизация прогресс-баров внутри меню, если оно открыто
      if (this.isGarageVisible()) {
        const menuDirtBar = document.getElementById('menu-dirt-bar');
        const menuDirtText = document.getElementById('menu-dirt-text');
        if (menuDirtBar) menuDirtBar.style.width = dirtPct + '%';
        if (menuDirtText) menuDirtText.textContent = dirtPct + '%';
        document.getElementById('menu-fuel-bar').style.width = fuelPct + '%';
        document.getElementById('menu-fuel-text').textContent = fuelPct + '%';
        document.getElementById('menu-cpg-bar').style.width = cpgPct + '%';
        document.getElementById('menu-cpg-text').textContent = cpgPct + '%';
        document.getElementById('menu-cpg-bar').className = 'stat-fill cpg-fill' + (cpgPct <= 25 ? ' crit' : (cpgPct <= 60 ? ' warn' : ''));
        const cpgDesc = document.getElementById('menu-cpg-desc');
        if (cpgPct <= 0) {
          cpgDesc.textContent = 'КЛИН ЦПГ! Поршневая заклинила от сухого трения — требуется капиталка.';
        } else if (cpgPct < 55) {
          cpgDesc.textContent = 'Сильный износ колец и цилиндра! Слышен звон, тяга упала.';
        } else if (cpgPct < 85) {
          cpgDesc.textContent = 'Небольшой износ ЦПГ. Долейте масла до нормы (25–40 мл/л).';
        } else {
          cpgDesc.textContent = 'Компрессия в норме, поршневая работает чисто.';
        }
      }

      if (raceState.active) {
        this.raceBanner.style.display = 'flex';
        this.raceStatus.textContent = `Точка ${raceState.index + 1} / ${raceState.total}`;
        this.raceTimer.textContent = raceState.elapsed.toFixed(1) + ' с';
        this.raceBest.textContent = raceState.best ? `Рекорд: ${raceState.best.toFixed(1)} с` : 'Рекорд: —';
      } else {
        this.raceBanner.style.display = 'none';
      }

      if (this.airHideTimer > 0) {
        this.airHideTimer -= dt;
        if (this.airHideTimer <= 0) {
          this.airPopup.style.display = 'none';
        }
      }
    }
  }

  window.SovietMoto.MotoHUD = MotoHUD;
})();
