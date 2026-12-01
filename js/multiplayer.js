(function () {
  window.SovietMoto = window.SovietMoto || {};

  const MAX_PLAYERS = 16;
  const SURFACES = ['asphalt', 'concrete', 'dirt', 'grass', 'sand', 'water', 'wood', 'bump', 'test_grid'];
  const SURFACE_INDEX = {};
  for (let i = 0; i < SURFACES.length; i++) SURFACE_INDEX[SURFACES[i]] = i;

  const ICE_SERVERS = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' }
  ];

  const LS_SERVER_KEY = 'sssr_moto_server_url';
  const INTERP_DELAY_MS = 85;

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpAngle(a, b, t) {
    let diff = (b - a) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  function bytesToBase64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  async function encodeToken(obj) {
    const rawBytes = new TextEncoder().encode(JSON.stringify(obj));
    if (typeof CompressionStream !== 'undefined') {
      try {
        const cs = new CompressionStream('deflate-raw');
        const writer = cs.writable.getWriter();
        writer.write(rawBytes);
        writer.close();
        const buf = await new Response(cs.readable).arrayBuffer();
        return 'MOTOZ:' + bytesToBase64(new Uint8Array(buf));
      } catch (e) {}
    }
    return 'MOTO1:' + bytesToBase64(rawBytes);
  }

  async function decodeToken(rawStr) {
    const cleaned = String(rawStr || '')
      .trim()
      .replace(/^["'`]+|["'`]+$/g, '')
      .replace(/\s+/g, '');
    if (cleaned.startsWith('MOTOZ:')) {
      if (typeof DecompressionStream === 'undefined') {
        throw new Error('Браузер не поддерживает распаковку сжатых кодов');
      }
      const bytes = base64ToBytes(cleaned.slice(6));
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const buf = await new Response(ds.readable).arrayBuffer();
      return JSON.parse(new TextDecoder().decode(buf));
    }
    if (cleaned.startsWith('MOTO1:')) {
      return JSON.parse(new TextDecoder().decode(base64ToBytes(cleaned.slice(6))));
    }
    throw new Error('Неверный формат кода приглашения');
  }

  function resolveServerUrls(rawInput) {
    let base = String(rawInput || '').trim();
    if (!base && typeof window !== 'undefined' && window.location && /^https?:$/i.test(window.location.protocol)) {
      base = window.location.origin;
    }
    if (!base) return null;

    base = base.replace(/\/+$/, '');
    if (/^ws:\/\//i.test(base)) base = 'http://' + base.slice(5);
    else if (/^wss:\/\//i.test(base)) base = 'https://' + base.slice(6);
    else if (!/^https?:\/\//i.test(base)) {
      const isLocal = /^(localhost|127\.0\.0\.1|192\.168\.|10\.|172\.)/i.test(base);
      base = (isLocal ? 'http://' : 'https://') + base;
    }

    base = base.replace(/\/(ws|health)$/i, '');
    const wsBase = base.replace(/^http:/i, 'ws:').replace(/^https:/i, 'wss:');
    return {
      httpOrigin: base,
      healthUrl: base + '/health',
      wsUrl: wsBase + '/ws'
    };
  }

  function createNameTagSprite(nameText) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;

    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: true,
      depthWrite: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(1.55, 0.39, 1);
    sprite.position.set(0, 1.98, 0);

    function setText(text) {
      const safe = (String(text || 'Игрок')).slice(0, 18);
      ctx.clearRect(0, 0, 256, 64);
      ctx.fillStyle = 'rgba(16, 20, 25, 0.78)';
      ctx.strokeStyle = 'rgba(60, 230, 156, 0.88)';
      ctx.lineWidth = 3;
      const w = 236, h = 44, x = 10, y = 10, r = 14;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#eafff5';
      ctx.fillText(safe, 128, 33);
      tex.needsUpdate = true;
    }

    setText(nameText);
    return { sprite, setText, tex };
  }

  class MotoMultiplayer {
    constructor(scene, world, textures, audio, particles) {
      this.scene = scene;
      this.world = world;
      this.textures = textures;
      this.audio = audio;
      this.particles = particles;

      this.localName = 'Мотоциклист';
      this.serverUrl = '';
      if (typeof window !== 'undefined') {
        if (window.location && /^https?:$/i.test(window.location.protocol)) {
          this.serverUrl = window.location.origin;
        }
        try {
          const saved = localStorage.getItem(LS_SERVER_KEY);
          if (saved && (!this.serverUrl || this.serverUrl.startsWith('file:'))) {
            this.serverUrl = saved;
          }
        } catch (e) {}
      }

      this.transport = 'none';
      this.status = 'disconnected';
      this.mode = 'idle';
      this.statusText = 'Не подключено';
      this.roomCode = '';
      this.maxPlayers = MAX_PLAYERS;
      this.myPid = 0;
      this.pingMs = null;

      this.ws = null;
      this.wsConnectingAborted = false;

      this.pc = null;
      this.stateCh = null;
      this.eventsCh = null;
      this.p2pTimeout = null;

      this.sendAccum = 0;
      this.pingAccum = 0;
      this._tmpTipVec = new THREE.Vector3();
      this._tmpSpotPos = new THREE.Vector3();
      this._tmpSpotTgt = new THREE.Vector3();
      this._lastLocalPos = new THREE.Vector3(0, 0, 12);

      // 3 постоянных SpotLight для фар ближайших игроков (без перекомпиляции шейдеров)
      this.remoteSpots = [];
      for (let i = 0; i < 3; i++) {
        const spot = new THREE.SpotLight(0xffe9b5, 0, 72, Math.PI * 0.24, 0.45, 1.2);
        spot.castShadow = false;
        const tgt = new THREE.Object3D();
        spot.target = tgt;
        this.scene.add(tgt);
        this.scene.add(spot);
        this.remoteSpots.push({ spot, tgt });
      }

      this.rigPool = { izh: [], ural: [], jawa: [], voskhod: [], alpha: [], farmer: [], pilot: [] };
      this.walkerPool = [];
      this.peers = new Map();

      this.onStatusChange = null;
      this.onPeerConnected = null;
      this.onPeerDisconnected = null;
      this.onToast = null;
      this.onChat = null;
      this.onEnvSync = null;
      this._lastEnvInfo = { timeMode: 'day', weatherMode: 'clear' };

      // 64-байтный компактный бинарный буфер состояния (обратно совместим с 48 байтами)
      this._txBuf = new ArrayBuffer(64);
      this._txView = new DataView(this._txBuf);
    }

    getDefaultServerUrl() {
      return this.serverUrl;
    }

    setServerUrl(raw) {
      const urls = resolveServerUrls(raw);
      if (urls) {
        this.serverUrl = urls.httpOrigin;
        try { localStorage.setItem(LS_SERVER_KEY, urls.httpOrigin); } catch (e) {}
      } else {
        this.serverUrl = '';
      }
    }

    setLocalName(name) {
      this.localName = String(name || '').trim().slice(0, 18) || 'Мотоциклист';
      if (this.isConnected() && this._lastLocalInfo) {
        this.sendHello(this._lastLocalInfo);
      }
    }

    isConnected() {
      return this.status === 'connected';
    }

    getPlayerCount() {
      return this.isConnected() ? (1 + this.peers.size) : 1;
    }

    getPeerList() {
      const list = [];
      for (const p of this.peers.values()) {
        list.push({
          pid: p.pid,
          name: p.name,
          bikeId: p.bikeId,
          mapMode: p.mapMode,
          hasState: p.hasState,
          x: p.cur.x,
          z: p.cur.z
        });
      }
      return list;
    }

    getStatusSnapshot() {
      return {
        status: this.status,
        mode: this.mode,
        transport: this.transport,
        statusText: this.statusText,
        roomCode: this.roomCode,
        maxPlayers: this.maxPlayers,
        playerCount: this.getPlayerCount(),
        pingMs: this.pingMs,
        localName: this.localName,
        serverUrl: this.serverUrl,
        connected: this.isConnected(),
        peers: this.getPeerList()
      };
    }

    _notifyStatus(status, statusText) {
      if (status !== undefined) this.status = status;
      if (statusText !== undefined) this.statusText = statusText;
      if (this.onStatusChange) {
        this.onStatusChange(this.getStatusSnapshot());
      }
    }

    _acquireRig(bikeId) {
      const specs = window.SovietMoto.BIKE_SPECS || [];
      const spec = specs.find((s) => s.id === bikeId) || specs[0];
      if (!spec) return null;
      const bucket = this.rigPool[spec.id] || (this.rigPool[spec.id] = []);
      let rig = bucket.pop();
      if (!rig) {
        rig = window.SovietMoto.buildBikeMesh(spec, this.textures);
        // Свой SpotLight у пулового байка отключён, свет создают 3 общих пуловых прожектора
        if (rig.headlightSpot) rig.headlightSpot.visible = false;
        this.scene.add(rig.root);
      }
      rig.root.visible = false;
      rig.setFirstPerson(false);
      return rig;
    }

    _releaseRig(rig) {
      if (!rig) return;
      rig.root.visible = false;
      const bucket = this.rigPool[rig.spec.id];
      if (bucket) bucket.push(rig);
    }

    _acquireWalkerRig() {
      let w = this.walkerPool.pop();
      if (!w && window.SovietMoto.createWalkerRig) {
        w = window.SovietMoto.createWalkerRig(this.textures, null);
        this.scene.add(w.root);
      }
      if (w) {
        w.root.visible = false;
        w.setFirstPerson(false);
      }
      return w || null;
    }

    _releaseWalkerRig(w) {
      if (!w) return;
      w.root.visible = false;
      this.walkerPool.push(w);
    }

    _turnOffRemoteSpots() {
      for (let i = 0; i < this.remoteSpots.length; i++) {
        this.remoteSpots[i].spot.intensity = 0;
      }
    }

    _createPeerEntry(pid, meta) {
      const m = meta || {};
      const peer = {
        pid,
        name: (String(m.name || `Игрок ${pid + 1}`)).slice(0, 18),
        mapMode: m.mapMode === 'soviet' ? 'soviet' : 'test',
        bikeId: m.bikeId || 'izh',
        bikeHex: m.bikeHex || '#d92218',
        frameHex: m.frameHex || '#181a1d',
        riderConfig: m.riderConfig || null,
        uralHasSidecar: m.uralHasSidecar !== false,
        oilMl: m.oilMl !== undefined ? Number(m.oilMl) : 33,
        cpgHealth: m.cpgHealth !== undefined ? Number(m.cpgHealth) : 100,
        hasState: false,
        snapshots: [],
        renderClock: 0,
        kickTimer: 0,
        kickSuccess: true,
        kickSoundFired: false,
        shiftTimer: 0,
        shiftDir: 0,
        exhaustTimer: Math.random() * 0.08,
        heatSmokeTimer: Math.random() * 0.15,
        dustTimer: Math.random() * 0.06,
        walkPhase: 0,
        rig: null,
        walkerRig: null,
        nameTag: createNameTagSprite(m.name || `Игрок ${pid + 1}`),
        cur: {
          x: 0, y: 0, z: 12,
          yaw: 0, pitch: 0, lean: 0, steer: 0,
          speed: 0, wheelSpin: 0, frontComp: 0, rearComp: 0, sideComp: 0, driftSlip: 0,
          rpmNorm: 0.14, throttleTwist: 0, footDownBlend: 1, dirt: 0,
          pushBlend: 0, fallBlend: 0, kickstandBlend: 0,
          oilMl: 33, cpgHealth: 100,
          headlightOn: true, braking: false, engineRunning: false,
          fallen: false, pushMode: false, fallDir: 1,
          onFoot: false, wgrounded: true,
          wx: 0, wy: 0, wz: 12, wyaw: 0, wspeed: 0, wphase: 0,
          gear: 0, surface: 'test_grid'
        }
      };
      this.peers.set(pid, peer);
      this._syncPeerRig(peer);
      return peer;
    }

    _removePeerEntry(pid) {
      const peer = this.peers.get(pid);
      if (!peer) return;
      if (peer.nameTag && peer.nameTag.sprite.parent) {
        peer.nameTag.sprite.parent.remove(peer.nameTag.sprite);
      }
      if (peer.nameTag && peer.nameTag.tex) {
        peer.nameTag.tex.dispose();
      }
      this._releaseRig(peer.rig);
      this._releaseWalkerRig(peer.walkerRig);
      peer.rig = null;
      peer.walkerRig = null;
      this.peers.delete(pid);
    }

    _clearAllPeers() {
      for (const pid of Array.from(this.peers.keys())) {
        this._removePeerEntry(pid);
      }
      this._turnOffRemoteSpots();
      if (this.audio && this.audio.updateRemotePeers) {
        this.audio.updateRemotePeers([]);
      }
    }

    _syncPeerRig(peer) {
      if (!peer.rig || peer.rig.spec.id !== peer.bikeId) {
        if (peer.nameTag.sprite.parent) {
          peer.nameTag.sprite.parent.remove(peer.nameTag.sprite);
        }
        this._releaseRig(peer.rig);
        peer.rig = this._acquireRig(peer.bikeId);
      }
      if (!peer.walkerRig) {
        peer.walkerRig = this._acquireWalkerRig();
      }
      if (peer.walkerRig) {
        peer.walkerRig.setFirstPerson(false);
        peer.walkerRig.applyAppearance(peer.riderConfig);
      }
      const rig = peer.rig;
      if (!rig) return;
      rig.setFirstPerson(false);
      rig.applyAppearance(peer.bikeHex, peer.frameHex, peer.riderConfig);
      if (rig.setSidecarEnabled) {
        rig.setSidecarEnabled(rig.spec.hasSidecar ? peer.uralHasSidecar : false);
      }
      if (peer.nameTag.sprite.parent !== rig.root && peer.nameTag.sprite.parent !== (peer.walkerRig && peer.walkerRig.root)) {
        rig.root.add(peer.nameTag.sprite);
      }
      peer.nameTag.setText(peer.name);
    }

    _cleanupTransport() {
      this.wsConnectingAborted = true;
      clearTimeout(this.p2pTimeout);
      this.p2pTimeout = null;

      if (this.ws) {
        try {
          this.ws.onopen = null;
          this.ws.onmessage = null;
          this.ws.onerror = null;
          this.ws.onclose = null;
          this.ws.close();
        } catch (e) {}
        this.ws = null;
      }

      if (this.stateCh) {
        try { this.stateCh.close(); } catch (e) {}
        this.stateCh = null;
      }
      if (this.eventsCh) {
        try { this.eventsCh.close(); } catch (e) {}
        this.eventsCh = null;
      }
      if (this.pc) {
        try { this.pc.close(); } catch (e) {}
        this.pc = null;
      }
    }

    disconnect(silent) {
      const wasConn = this.isConnected();
      this._cleanupTransport();
      this._clearAllPeers();
      this.transport = 'none';
      this.mode = 'idle';
      this.roomCode = '';
      this.pingMs = null;
      this._notifyStatus('disconnected', 'Не подключено');
      if (wasConn && !silent && this.onPeerDisconnected) {
        this.onPeerDisconnected();
      }
    }

    // -------------------------------------------------------------------------
    // РЕЖИМ 1: WEBSOCKET СЕРВЕР RENDER (ДО 16 ИГРОКОВ В КОМНАТЕ)
    // -------------------------------------------------------------------------
    async connectWsRoom(options) {
      const opts = options || {};
      const urls = resolveServerUrls(opts.serverUrl || this.serverUrl);
      if (!urls) {
        this._notifyStatus('error', 'Укажите ссылку на сервер Render (например https://sssr-moto.onrender.com)');
        return;
      }
      this.setServerUrl(urls.httpOrigin);
      this.disconnect(true);

      this.transport = 'ws';
      this.mode = 'ws_room';
      this.wsConnectingAborted = false;

      const wantCreate = !!opts.create;
      const targetRoom = String(opts.roomCode || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
      this._notifyStatus('waking', 'Пробуждаем сервер (на бесплатном Render до 30–50 сек)...');

      try {
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 45000) : null;
        await fetch(urls.healthUrl, ctrl ? { signal: ctrl.signal, mode: 'cors' } : undefined);
        if (timer) clearTimeout(timer);
      } catch (e) {}
      if (this.wsConnectingAborted) return;

      this._notifyStatus('connecting', 'Подключение к игровой комнате...');

      let ws;
      try {
        ws = new WebSocket(urls.wsUrl);
        ws.binaryType = 'arraybuffer';
        this.ws = ws;
      } catch (err) {
        this._notifyStatus('error', 'Неверный адрес WebSocket: ' + err.message);
        return;
      }

      ws.onopen = () => {
        if (this.ws !== ws) return;
        const joinMsg = {
          t: 'join',
          room: targetRoom || (wantCreate ? '' : 'main'),
          create: wantCreate,
          env: this._lastEnvInfo,
          player: Object.assign({ name: this.localName }, this._lastLocalInfo || {})
        };
        try { ws.send(JSON.stringify(joinMsg)); } catch (e) {}
      };

      ws.onmessage = (ev) => {
        if (this.ws !== ws) return;
        if (ev.data instanceof ArrayBuffer) {
          this._handleBinaryPacket(ev.data);
        } else if (typeof ev.data === 'string') {
          this._handleWsJson(ev.data);
        }
      };

      ws.onerror = () => {
        if (this.ws !== ws) return;
        if (this.status !== 'connected') {
          this._cleanupTransport();
          this._clearAllPeers();
          this._notifyStatus('error', 'Не удалось подключиться к серверу. Проверьте URL или подождите минуту.');
        }
      };

      ws.onclose = () => {
        if (this.ws !== ws) return;
        const wasConnected = this.isConnected();
        this._cleanupTransport();
        this._clearAllPeers();
        if (this.status !== 'error') {
          this._notifyStatus('disconnected', wasConnected ? 'Связь с сервером закрыта' : 'Не удалось войти в комнату');
        }
      };
    }

    _handleWsJson(str) {
      let msg;
      try { msg = JSON.parse(str); } catch (e) { return; }
      if (!msg || typeof msg !== 'object') return;

      if (msg.t === 'err') {
        this._cleanupTransport();
        this._clearAllPeers();
        this._notifyStatus('error', msg.msg || 'Ошибка комнаты');
        if (this.onToast) this.onToast(msg.msg || 'Ошибка комнаты');
        return;
      }

      if (msg.t === 'joined') {
        this.myPid = msg.pid || 0;
        this.roomCode = msg.room || 'main';
        this.maxPlayers = msg.maxPlayers || MAX_PLAYERS;
        this._clearAllPeers();
        if (Array.isArray(msg.players)) {
          for (let i = 0; i < msg.players.length; i++) {
            const p = msg.players[i];
            if (p && p.pid !== this.myPid) {
              this._createPeerEntry(p.pid, p.player);
            }
          }
        }
        if (msg.env && this.onEnvSync) {
          this._lastEnvInfo = {
            timeMode: msg.env.timeMode || this._lastEnvInfo.timeMode,
            weatherMode: msg.env.weatherMode || this._lastEnvInfo.weatherMode
          };
          this.onEnvSync(this._lastEnvInfo, null);
        }
        const roomLabel = this.roomCode === 'main' ? 'Общий мир' : `Комната ${this.roomCode}`;
        this._notifyStatus('connected', `${roomLabel} • ${this.getPlayerCount()}/${this.maxPlayers}`);
        if (this._lastLocalInfo) this.sendHello(this._lastLocalInfo);
        if (this.onPeerConnected) this.onPeerConnected(this.roomCode, this.getPlayerCount());
        return;
      }

      if (msg.t === 'peer_join') {
        if (msg.pid === this.myPid) return;
        const p = this._createPeerEntry(msg.pid, msg.player);
        const roomLabel = this.roomCode === 'main' ? 'Общий мир' : `Комната ${this.roomCode}`;
        this._notifyStatus('connected', `${roomLabel} • ${this.getPlayerCount()}/${this.maxPlayers}`);
        if (this.onChat) this.onChat({ system: true, text: `${p.name} зашёл в игру` });
        return;
      }

      if (msg.t === 'peer_meta') {
        const peer = this.peers.get(msg.pid);
        const m = msg.player || {};
        if (!peer) {
          this._createPeerEntry(msg.pid, m);
          return;
        }
        this._applyMetaToPeer(peer, m);
        this._notifyStatus();
        return;
      }

      if (msg.t === 'peer_leave') {
        const peer = this.peers.get(msg.pid);
        const pName = peer ? peer.name : '';
        this._removePeerEntry(msg.pid);
        const roomLabel = this.roomCode === 'main' ? 'Общий мир' : `Комната ${this.roomCode}`;
        this._notifyStatus('connected', `${roomLabel} • ${this.getPlayerCount()}/${this.maxPlayers}`);
        if (pName && this.onChat) this.onChat({ system: true, text: `${pName} вышел` });
        return;
      }

      if (msg.t === 'pong') {
        this.pingMs = Math.max(1, Math.round(performance.now() - (msg.ts || performance.now())));
        const roomLabel = this.roomCode === 'main' ? 'Общий мир' : `Комната ${this.roomCode}`;
        this._notifyStatus('connected', `${roomLabel} • ${this.getPlayerCount()}/${this.maxPlayers} (${this.pingMs} мс)`);
        return;
      }

      if (msg.t === 'chat') {
        if (msg.pid === this.myPid) return;
        const peer = this.peers.get(msg.pid);
        const sender = String(msg.name || (peer ? peer.name : '') || 'Игрок').slice(0, 18);
        const text = String(msg.text || '').trim().slice(0, 140);
        if (text && this.onChat) this.onChat({ pid: msg.pid, name: sender, text });
        return;
      }

      if (msg.t === 'env') {
        if (msg.pid === this.myPid) return;
        const peer = this.peers.get(msg.pid);
        const sender = String(msg.name || (peer ? peer.name : '') || 'Игрок').slice(0, 18);
        this._lastEnvInfo = {
          timeMode: msg.timeMode || this._lastEnvInfo.timeMode,
          weatherMode: msg.weatherMode || this._lastEnvInfo.weatherMode
        };
        if (this.onEnvSync) this.onEnvSync(this._lastEnvInfo, sender);
        return;
      }

      this._handlePeerEvent(msg, msg.pid);
    }

    _applyMetaToPeer(peer, m) {
      peer.name = (String(m.name || peer.name)).slice(0, 18);
      peer.mapMode = m.mapMode === 'soviet' ? 'soviet' : 'test';
      peer.bikeId = m.bikeId || peer.bikeId;
      peer.bikeHex = m.bikeHex || peer.bikeHex;
      peer.frameHex = m.frameHex || peer.frameHex;
      peer.riderConfig = m.riderConfig || peer.riderConfig;
      peer.uralHasSidecar = m.uralHasSidecar !== false;
      if (m.oilMl !== undefined) peer.oilMl = Number(m.oilMl);
      if (m.cpgHealth !== undefined) peer.cpgHealth = Number(m.cpgHealth);
      this._syncPeerRig(peer);
    }

    _handlePeerEvent(msg, pid) {
      const peer = this.peers.get(pid);
      if (!peer || !peer.hasState) return;
      const curMap = this.world && this.world.getMapMode ? this.world.getMapMode() : 'test';
      if (peer.mapMode !== curMap) return;
      const dist = Math.hypot(peer.cur.x - this._lastLocalPos.x, peer.cur.z - this._lastLocalPos.z);

      if (msg.t === 'horn') {
        if (this.audio && this.audio.playRemoteHorn) {
          this.audio.playRemoteHorn(dist);
        }
      } else if (msg.t === 'kick') {
        peer.kickTimer = 0.88;
        peer.kickSuccess = !!msg.ok;
        peer.kickSoundFired = false;
      } else if (msg.t === 'shift') {
        peer.shiftTimer = 0.38;
        peer.shiftDir = Number(msg.dir) || 0;
        if (this.audio && this.audio.playRemoteShift) {
          this.audio.playRemoteShift(dist);
        }
      }
    }

    // -------------------------------------------------------------------------
    // РЕЖИМ 2: ПРЯМОЙ P2P 1-НА-1 БЕЗ СЕРВЕРА
    // -------------------------------------------------------------------------
    _createPeerConnection() {
      if (typeof RTCPeerConnection === 'undefined') {
        throw new Error('WebRTC не поддерживается этим браузером');
      }
      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
      pc.oniceconnectionstatechange = () => {
        const s = pc.iceConnectionState;
        if ((s === 'disconnected' || s === 'failed' || s === 'closed') && this.transport === 'p2p') {
          this.disconnect(false);
          if (this.onToast) this.onToast('Соединение P2P разорвано');
        }
      };
      pc.ondatachannel = (ev) => this._attachP2pChannel(ev.channel);
      this.pc = pc;
      return pc;
    }

    _attachP2pChannel(ch) {
      if (!ch) return;
      if (ch.binaryType !== undefined) ch.binaryType = 'arraybuffer';
      if (ch.label === 'state') this.stateCh = ch;
      else this.eventsCh = ch;

      ch.onopen = () => {
        if (this.transport !== 'p2p') return;
        const evOpen = this.eventsCh && this.eventsCh.readyState === 'open';
        const stOpen = this.stateCh && this.stateCh.readyState === 'open';
        if (evOpen || stOpen) {
          clearTimeout(this.p2pTimeout);
          if (!this.isConnected()) {
            this.myPid = 0;
            this.roomCode = 'P2P';
            this.maxPlayers = 2;
            if (!this.peers.has(100)) this._createPeerEntry(100, { name: 'Друг' });
            this._notifyStatus('connected', 'P2P 1-на-1 • 2/2');
            if (this._lastLocalInfo) this.sendHello(this._lastLocalInfo);
            if (this._lastEnvInfo) this.sendEnv(this._lastEnvInfo.timeMode, this._lastEnvInfo.weatherMode);
            if (this.onPeerConnected) this.onPeerConnected('P2P', 2);
          } else if (evOpen && this._lastLocalInfo) {
            this.sendHello(this._lastLocalInfo);
          }
        }
      };

      ch.onclose = () => {
        if (this.transport !== 'p2p') return;
        const anyOpen = (this.eventsCh && this.eventsCh.readyState === 'open') || (this.stateCh && this.stateCh.readyState === 'open');
        if (!anyOpen && this.isConnected()) this.disconnect(false);
      };

      ch.onmessage = (ev) => {
        if (ev.data instanceof ArrayBuffer) {
          this._handleBinaryPacket(ev.data, 100);
        } else if (typeof ev.data === 'string') {
          this._handleP2pJson(ev.data);
        }
      };
    }

    _handleP2pJson(str) {
      let msg;
      try { msg = JSON.parse(str); } catch (e) { return; }
      if (!msg || typeof msg !== 'object') return;
      if (msg.t === 'hello') {
        const peer = this.peers.get(100) || this._createPeerEntry(100, msg);
        this._applyMetaToPeer(peer, msg);
        this._notifyStatus('connected', `P2P: ${peer.name}${this.pingMs ? ` (${this.pingMs} мс)` : ''}`);
      } else if (msg.t === 'ping') {
        this._sendControlJson({ t: 'pong', ts: msg.ts });
      } else if (msg.t === 'pong') {
        this.pingMs = Math.max(1, Math.round(performance.now() - (msg.ts || performance.now())));
        const peer = this.peers.get(100);
        this._notifyStatus('connected', `P2P: ${peer ? peer.name : 'Друг'} (${this.pingMs} мс)`);
      } else if (msg.t === 'chat') {
        const peer = this.peers.get(100);
        const sender = String(msg.name || (peer ? peer.name : '') || 'Друг').slice(0, 18);
        const text = String(msg.text || '').trim().slice(0, 140);
        if (text && this.onChat) this.onChat({ pid: 100, name: sender, text });
      } else if (msg.t === 'env') {
        const peer = this.peers.get(100);
        const sender = String(msg.name || (peer ? peer.name : '') || 'Друг').slice(0, 18);
        this._lastEnvInfo = {
          timeMode: msg.timeMode || this._lastEnvInfo.timeMode,
          weatherMode: msg.weatherMode || this._lastEnvInfo.weatherMode
        };
        if (this.onEnvSync) this.onEnvSync(this._lastEnvInfo, sender);
      } else {
        this._handlePeerEvent(msg, 100);
      }
    }

    _waitForIceGathering(pc, maxWaitMs) {
      return new Promise((resolve) => {
        if (pc.iceGatheringState === 'complete') { resolve(); return; }
        let done = false, cnt = 0, settle = null;
        const finish = () => {
          if (done) return;
          done = true;
          clearTimeout(hard);
          clearTimeout(settle);
          resolve();
        };
        const hard = setTimeout(finish, maxWaitMs || 1600);
        pc.addEventListener('icegatheringstatechange', () => {
          if (pc.iceGatheringState === 'complete') finish();
        });
        pc.addEventListener('icecandidate', (ev) => {
          if (!ev.candidate) finish();
          else {
            cnt += 1;
            clearTimeout(settle);
            settle = setTimeout(() => { if (cnt >= 1) finish(); }, 350);
          }
        });
      });
    }

    async createManualInvite() {
      this.disconnect(true);
      this.transport = 'p2p';
      this.mode = 'manual_host';
      this._notifyStatus('connecting', 'Собираем P2P-приглашение...');

      const pc = this._createPeerConnection();
      const sCh = pc.createDataChannel('state', { ordered: false, maxRetransmits: 0 });
      const eCh = pc.createDataChannel('events', { ordered: true });
      this._attachP2pChannel(sCh);
      this._attachP2pChannel(eCh);

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await this._waitForIceGathering(pc, 1600);

      const tok = await encodeToken({ t: 'o', n: this.localName, sdp: pc.localDescription.sdp });
      this._notifyStatus('waiting', 'Приглашение готово — отправь другу и вставь ответ');
      return tok;
    }

    async acceptManualInvite(inviteToken) {
      this.disconnect(true);
      const data = await decodeToken(inviteToken);
      if (!data || data.t !== 'o' || !data.sdp) throw new Error('Это не код приглашения от хоста');
      this.transport = 'p2p';
      this.mode = 'manual_guest';
      this._notifyStatus('connecting', 'Генерируем код ответа...');

      const pc = this._createPeerConnection();
      await pc.setRemoteDescription(new RTCSessionDescription({ type: 'offer', sdp: data.sdp }));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await this._waitForIceGathering(pc, 1600);

      const tok = await encodeToken({ t: 'a', n: this.localName, sdp: pc.localDescription.sdp });
      this._notifyStatus('waiting', 'Ответ готов — отправь этот код обратно хосту');
      return tok;
    }

    async completeManualHandshake(answerToken) {
      if (!this.pc || this.mode !== 'manual_host') {
        throw new Error('Сначала нажмите «Создать приглашение»');
      }
      const data = await decodeToken(answerToken);
      if (!data || data.t !== 'a' || !data.sdp) throw new Error('Это не код ответа от друга');
      this._notifyStatus('connecting', 'Устанавливаем прямое соединение...');
      await this.pc.setRemoteDescription(new RTCSessionDescription({ type: 'answer', sdp: data.sdp }));
      this.p2pTimeout = setTimeout(() => {
        if (!this.isConnected() && this.mode === 'manual_host') {
          this._notifyStatus('error', 'Соединение не открылось — проверьте код');
        }
      }, 9000);
    }

    // -------------------------------------------------------------------------
    // ПРОТОКОЛ СОСТОЯНИЯ (48 БАЙТ) И МГНОВЕННЫЕ СОБЫТИЯ (ГУДОК, КИК, КПП)
    // -------------------------------------------------------------------------
    _sendControlJson(obj) {
      if (!this.isConnected() && obj.t !== 'join') return false;
      const str = JSON.stringify(obj);
      if (this.transport === 'ws' && this.ws && this.ws.readyState === 1) {
        try { this.ws.send(str); return true; } catch (e) { return false; }
      }
      if (this.transport === 'p2p') {
        const ch = (this.eventsCh && this.eventsCh.readyState === 'open')
          ? this.eventsCh
          : ((this.stateCh && this.stateCh.readyState === 'open') ? this.stateCh : null);
        if (ch) {
          try { ch.send(str); return true; } catch (e) { return false; }
        }
      }
      return false;
    }

    sendHello(localInfo) {
      if (localInfo) {
        this._lastLocalInfo = {
          name: this.localName,
          mapMode: localInfo.mapMode === 'soviet' ? 'soviet' : 'test',
          bikeId: localInfo.bikeId,
          bikeHex: localInfo.bikeHex,
          frameHex: localInfo.frameHex,
          riderConfig: localInfo.riderConfig ? Object.assign({}, localInfo.riderConfig) : null,
          uralHasSidecar: localInfo.uralHasSidecar !== false,
          oilMl: localInfo.oilMl !== undefined ? Number(localInfo.oilMl) : 33,
          cpgHealth: localInfo.cpgHealth !== undefined ? Number(localInfo.cpgHealth) : 100
        };
      }
      if (!this.isConnected() || !this._lastLocalInfo) return;
      this._sendControlJson(Object.assign({ t: 'hello' }, this._lastLocalInfo));
    }

    sendHorn() {
      if (!this.isConnected()) return;
      this._sendControlJson({ t: 'horn' });
    }

    sendKick(ok) {
      if (!this.isConnected()) return;
      this._sendControlJson({ t: 'kick', ok: !!ok });
    }

    sendShift(dir) {
      if (!this.isConnected()) return;
      this._sendControlJson({ t: 'shift', dir: Number(dir) || 0 });
    }

    setLocalEnv(timeMode, weatherMode) {
      this._lastEnvInfo = {
        timeMode: timeMode || 'day',
        weatherMode: weatherMode || 'clear'
      };
    }

    sendEnv(timeMode, weatherMode) {
      this.setLocalEnv(timeMode, weatherMode);
      if (!this.isConnected()) return false;
      return this._sendControlJson({
        t: 'env',
        name: this.localName,
        timeMode: this._lastEnvInfo.timeMode,
        weatherMode: this._lastEnvInfo.weatherMode
      });
    }

    sendChat(text) {
      const safe = String(text || '').trim().slice(0, 140);
      if (!safe) return false;
      if (!this.isConnected()) return false;
      return this._sendControlJson({ t: 'chat', name: this.localName, text: safe });
    }

    _sendBinaryState(physics, headlightOn, braking, mapMode) {
      const st = physics.getBikeState();
      const shiftProgress = physics.shiftTimer > 0 ? (1 - physics.shiftTimer / physics.shiftDuration) : 0;
      const kickProgress = physics.kickTimer > 0 ? (1 - physics.kickTimer / physics.kickDuration) : 0;

      const flags =
        (physics.engineRunning ? 1 : 0) |
        (headlightOn ? 2 : 0) |
        (braking ? 4 : 0) |
        (physics.isSidecarActive() ? 8 : 0) |
        (mapMode === 'test' ? 16 : 0) |
        (((clamp(physics.gear, -1, 4) + 2) & 0x7) << 5);

      const surfIdx = SURFACE_INDEX[physics.surface] !== undefined ? SURFACE_INDEX[physics.surface] : 0;
      const shiftBits =
        (surfIdx & 0x0f) |
        ((((clamp(physics.shiftDir || 0, -1, 1) + 1) & 0x03)) << 4) |
        (((physics.turnSignal || 0) & 0x03) << 6);

      const leanToSend = physics.totalRoll !== undefined ? physics.totalRoll : physics.leanAngle;
      const v = this._txView;
      v.setUint8(0, 1);
      v.setUint8(1, 0);
      v.setUint8(2, flags);
      v.setUint8(3, shiftBits);
      v.setFloat32(4, physics.pos.x, true);
      v.setFloat32(8, physics.pos.y, true);
      v.setFloat32(12, physics.pos.z, true);
      v.setFloat32(16, physics.yaw, true);
      v.setInt16(20, Math.round(clamp(physics.pitchAngle, -3, 3) * 10000), true);
      v.setInt16(22, Math.round(clamp(leanToSend, -3, 3) * 10000), true);
      v.setInt16(24, Math.round(clamp(physics.steerAngle, -3, 3) * 10000), true);
      v.setInt16(26, Math.round(clamp(physics.speed, -150, 150) * 200), true);
      v.setInt16(28, Math.round(clamp(physics.frontComp, -1, 1) * 10000), true);
      v.setInt16(30, Math.round(clamp(physics.rearComp, -1, 1) * 10000), true);
      v.setInt16(32, Math.round(clamp(physics.driftSlip, -3, 3) * 10000), true);
      v.setUint8(34, Math.round(clamp01(physics.engineRunning ? physics.rpmNorm : 0) * 255));
      v.setUint8(35, Math.round(clamp01(physics.throttleTwist) * 255));
      v.setUint8(36, Math.round(clamp01(kickProgress) * 255));
      v.setUint8(37, Math.round(clamp01(shiftProgress) * 255));
      v.setUint8(38, Math.round(clamp01(physics.footDownBlend) * 255));
      v.setUint8(39, Math.round(clamp01(st.dirt || 0) * 255));
      v.setFloat32(40, physics.wheelSpin, true);
      v.setUint8(44, Math.round(clamp(st.oilMl || 33, 5, 100)));
      v.setUint8(45, Math.round(clamp(st.cpgHealth !== undefined ? st.cpgHealth : 100, 0, 100)));
      const extraBits =
        (physics.throttleTwist > 0.04 ? 1 : 0) |
        (physics.fallen ? 2 : 0) |
        (physics.pushMode ? 4 : 0) |
        (physics.fallDir < 0 ? 8 : 0) |
        (physics.onFoot ? 16 : 0) |
        (physics.walkerGrounded !== false ? 32 : 0);
      v.setUint8(46, extraBits);
      v.setUint8(47, Math.max(0, Math.min(255, Math.round(clamp(physics.sideComp || 0, -0.1, 0.1) * 1000) + 128)));
      v.setFloat32(48, physics.walkerPos ? physics.walkerPos.x : physics.pos.x, true);
      v.setFloat32(52, physics.walkerPos ? physics.walkerPos.y : physics.pos.y, true);
      v.setFloat32(56, physics.walkerPos ? physics.walkerPos.z : physics.pos.z, true);
      let wYaw = physics.walkerYaw || 0;
      while (wYaw > Math.PI) wYaw -= Math.PI * 2;
      while (wYaw < -Math.PI) wYaw += Math.PI * 2;
      v.setInt16(60, Math.round(clamp(wYaw, -Math.PI, Math.PI) * 4000), true);
      v.setUint8(62, Math.round(clamp(physics.walkerSpeed || 0, 0, 12) * 20));
      v.setUint8(63, Math.round(clamp01(physics.kickstandBlend || 0) * 255));

      if (this.transport === 'ws' && this.ws && this.ws.readyState === 1) {
        if (this.ws.bufferedAmount < 65536) {
          try { this.ws.send(this._txBuf); } catch (e) {}
        }
      } else if (this.transport === 'p2p') {
        const ch = (this.stateCh && this.stateCh.readyState === 'open')
          ? this.stateCh
          : ((this.eventsCh && this.eventsCh.readyState === 'open') ? this.eventsCh : null);
        if (ch && ch.bufferedAmount < 32768) {
          try { ch.send(this._txBuf); } catch (e) {}
        }
      }
    }

    _handleBinaryPacket(buf, forcedPid) {
      if (!buf || buf.byteLength < 44) return;
      const v = new DataView(buf);
      if (v.getUint8(0) !== 1) return;

      const pid = forcedPid !== undefined ? forcedPid : v.getUint8(1);
      if (this.transport === 'ws' && pid === this.myPid) return;

      let peer = this.peers.get(pid);
      if (!peer) peer = this._createPeerEntry(pid, null);

      const flags = v.getUint8(2);
      const shiftBits = v.getUint8(3);
      const rxTime = performance.now();

      const snap = {
        rxTime,
        engineRunning: !!(flags & 1),
        headlightOn: !!(flags & 2),
        braking: !!(flags & 4),
        uralHasSidecar: !!(flags & 8),
        mapMode: (flags & 16) ? 'test' : 'soviet',
        gear: ((flags >> 5) & 0x7) - 2,
        surface: SURFACES[shiftBits & 0x0f] || 'asphalt',
        shiftDir: ((shiftBits >> 4) & 0x03) - 1,
        turnSignal: (shiftBits >> 6) & 0x03,
        x: v.getFloat32(4, true),
        y: v.getFloat32(8, true),
        z: v.getFloat32(12, true),
        yaw: v.getFloat32(16, true),
        pitch: v.getInt16(20, true) / 10000,
        lean: v.getInt16(22, true) / 10000,
        steer: v.getInt16(24, true) / 10000,
        speed: v.getInt16(26, true) / 200,
        frontComp: v.getInt16(28, true) / 10000,
        rearComp: v.getInt16(30, true) / 10000,
        driftSlip: v.getInt16(32, true) / 10000,
        rpmNorm: v.getUint8(34) / 255,
        throttleTwist: v.getUint8(35) / 255,
        kickProgress: v.getUint8(36) / 255,
        shiftProgress: v.getUint8(37) / 255,
        footDownBlend: v.getUint8(38) / 255,
        dirt: v.getUint8(39) / 255,
        wheelSpin: v.getFloat32(40, true),
        oilMl: buf.byteLength >= 46 ? v.getUint8(44) : peer.oilMl,
        cpgHealth: buf.byteLength >= 46 ? v.getUint8(45) : peer.cpgHealth,
        fallen: buf.byteLength >= 47 ? !!(v.getUint8(46) & 2) : false,
        pushMode: buf.byteLength >= 47 ? !!(v.getUint8(46) & 4) : false,
        fallDir: (buf.byteLength >= 47 && (v.getUint8(46) & 8)) ? -1 : 1,
        onFoot: buf.byteLength >= 47 ? !!(v.getUint8(46) & 16) : false,
        wgrounded: buf.byteLength >= 47 ? !!(v.getUint8(46) & 32) : true,
        sideComp: buf.byteLength >= 48 ? ((v.getUint8(47) - 128) / 1000) : 0,
        wx: buf.byteLength >= 60 ? v.getFloat32(48, true) : v.getFloat32(4, true),
        wy: buf.byteLength >= 60 ? v.getFloat32(52, true) : v.getFloat32(8, true),
        wz: buf.byteLength >= 60 ? v.getFloat32(56, true) : v.getFloat32(12, true),
        wyaw: buf.byteLength >= 64 ? (v.getInt16(60, true) / 4000) : v.getFloat32(16, true),
        wspeed: buf.byteLength >= 64 ? (v.getUint8(62) / 20) : 0,
        kickstandBlend: buf.byteLength >= 64 ? (v.getUint8(63) / 255) : 0
      };

      peer.uralHasSidecar = snap.uralHasSidecar;
      peer.mapMode = snap.mapMode;
      peer.oilMl = snap.oilMl;
      peer.cpgHealth = snap.cpgHealth;

      // Резервный подхват кика/переключения, если событие пропустилось
      if (snap.kickProgress > 0.05 && snap.kickProgress < 0.85 && peer.kickTimer <= 0) {
        peer.kickTimer = 0.88 * (1 - snap.kickProgress);
        peer.kickSuccess = true;
        peer.kickSoundFired = snap.kickProgress >= 0.42;
      }

      peer.snapshots.push(snap);
      if (peer.snapshots.length > 14) {
        peer.snapshots.shift();
      }

      if (!peer.hasState) {
        peer.hasState = true;
        peer.renderClock = rxTime - INTERP_DELAY_MS;
        Object.assign(peer.cur, snap);
      }
    }

    _samplePeerSnapshots(peer, dt) {
      const snaps = peer.snapshots;
      if (!snaps || snaps.length === 0) return null;
      const latest = snaps[snaps.length - 1];

      // Плавная фазовая подстройка локальных часов отрисовки на 85 мс позади потока пакетов
      peer.renderClock += dt * 1000;
      const desiredClock = latest.rxTime - INTERP_DELAY_MS;
      const err = desiredClock - peer.renderClock;
      if (Math.abs(err) > 260) {
        peer.renderClock = desiredClock;
      } else {
        peer.renderClock += err * Math.min(1, dt * 3.2);
      }

      const tSample = peer.renderClock;
      if (tSample <= snaps[0].rxTime) {
        return snaps[0];
      }
      if (tSample >= latest.rxTime) {
        const ex = Math.min(0.095, (tSample - latest.rxTime) / 1000);
        const moveYaw = latest.yaw - latest.driftSlip * 0.65;
        return Object.assign({}, latest, {
          x: latest.x - Math.sin(moveYaw) * latest.speed * ex,
          z: latest.z - Math.cos(moveYaw) * latest.speed * ex,
          wheelSpin: latest.wheelSpin - (latest.speed * ex) / 0.34
        });
      }

      let a = snaps[0];
      let b = latest;
      for (let i = 0; i < snaps.length - 1; i++) {
        if (snaps[i].rxTime <= tSample && snaps[i + 1].rxTime >= tSample) {
          a = snaps[i];
          b = snaps[i + 1];
          break;
        }
      }
      const span = Math.max(1, b.rxTime - a.rxTime);
      const u = clamp01((tSample - a.rxTime) / span);
      const jump = Math.hypot(b.x - a.x, b.z - a.z);
      if (jump > 10) return b;

      return {
        x: lerp(a.x, b.x, u),
        y: lerp(a.y, b.y, u),
        z: lerp(a.z, b.z, u),
        yaw: lerpAngle(a.yaw, b.yaw, u),
        pitch: lerp(a.pitch, b.pitch, u),
        lean: lerp(a.lean, b.lean, u),
        steer: lerp(a.steer, b.steer, u),
        speed: lerp(a.speed, b.speed, u),
        frontComp: lerp(a.frontComp, b.frontComp, u),
        rearComp: lerp(a.rearComp, b.rearComp, u),
        sideComp: lerp(a.sideComp || 0, b.sideComp || 0, u),
        driftSlip: lerp(a.driftSlip, b.driftSlip, u),
        rpmNorm: lerp(a.rpmNorm, b.rpmNorm, u),
        throttleTwist: lerp(a.throttleTwist, b.throttleTwist, u),
        footDownBlend: lerp(a.footDownBlend, b.footDownBlend, u),
        dirt: lerp(a.dirt, b.dirt, u),
        wheelSpin: lerp(a.wheelSpin, b.wheelSpin, u),
        oilMl: b.oilMl,
        cpgHealth: b.cpgHealth,
        headlightOn: b.headlightOn,
        braking: b.braking,
        engineRunning: b.engineRunning,
        fallen: !!b.fallen,
        pushMode: !!b.pushMode,
        fallDir: b.fallDir || 1,
        onFoot: !!b.onFoot,
        wgrounded: b.wgrounded !== false,
        wx: lerp(a.wx, b.wx, u),
        wy: lerp(a.wy, b.wy, u),
        wz: lerp(a.wz, b.wz, u),
        wyaw: lerpAngle(a.wyaw, b.wyaw, u),
        wspeed: lerp(a.wspeed || 0, b.wspeed || 0, u),
        kickstandBlend: lerp(a.kickstandBlend || 0, b.kickstandBlend || 0, u),
        gear: b.gear,
        surface: b.surface,
        turnSignal: b.turnSignal || 0
      };
    }

    // -------------------------------------------------------------------------
    // ЕЖЕКАДРОВОЕ ОБНОВЛЕНИЕ ВСЕХ ИГРОКОВ, СВЕТА ФАР, ДЫМА И ЗВУКОВ
    // -------------------------------------------------------------------------
    update(dt, physics, headlightOn, braking, isNight, worldMapMode) {
      const localPos = physics.onFoot ? physics.walkerPos : physics.pos;
      this._lastLocalPos.copy(localPos);

      if (this.isConnected()) {
        const animBusy =
          physics.onFoot ||
          physics.kickTimer > 0 ||
          physics.shiftTimer > 0 ||
          physics.fallen ||
          physics.pushMode ||
          physics.fallBlend > 0.02 ||
          physics.pushBlend > 0.02 ||
          (physics.footDownBlend > 0.02 && physics.footDownBlend < 0.98) ||
          physics.rpmNorm > 0.19;
        const isIdle = physics.onFoot
          ? (Math.abs(physics.walkerSpeed) < 0.08 && physics.walkerGrounded)
          : (!animBusy && Math.abs(physics.speed) < 0.05 && Math.abs(physics.steerAngle) < 0.01 && physics.throttleTwist < 0.02);
        const interval = isIdle ? 0.36 : 0.045; // ~22 Гц при езде, ходьбе и анимациях!
        this.sendAccum += dt;
        if (this.sendAccum >= interval) {
          this.sendAccum = 0;
          this._sendBinaryState(physics, headlightOn, braking, worldMapMode);
        }
        this.pingAccum += dt;
        if (this.pingAccum >= 2.5) {
          this.pingAccum = 0;
          this._sendControlJson({ t: 'ping', ts: performance.now() });
        }
      }

      const audioList = [];
      const lightCandidates = [];

      for (const peer of this.peers.values()) {
        const sameMap = peer.mapMode === worldMapMode;
        const rig = peer.rig;
        if (!rig) continue;

        if (!this.isConnected() || !peer.hasState || !sameMap) {
          rig.root.visible = false;
          if (peer.walkerRig) peer.walkerRig.root.visible = false;
          continue;
        }

        const sample = this._samplePeerSnapshots(peer, dt);
        if (!sample) {
          rig.root.visible = false;
          if (peer.walkerRig) peer.walkerRig.root.visible = false;
          continue;
        }

        rig.root.visible = true;
        peer.nameTag.sprite.visible = true;

        const cur = peer.cur;
        const jumpDist = Math.hypot(sample.x - cur.x, sample.z - cur.z);
        const posSm = Math.min(1, dt * 24);
        if (jumpDist > 10) {
          cur.x = sample.x; cur.y = sample.y; cur.z = sample.z;
          cur.yaw = sample.yaw; cur.pitch = sample.pitch; cur.lean = sample.lean; cur.steer = sample.steer;
          cur.wheelSpin = sample.wheelSpin;
        } else {
          cur.x = lerp(cur.x, sample.x, posSm);
          cur.y = lerp(cur.y, sample.y, posSm);
          cur.z = lerp(cur.z, sample.z, posSm);
          cur.yaw = lerpAngle(cur.yaw, sample.yaw, posSm);
          cur.pitch = lerp(cur.pitch, sample.pitch, posSm);
          cur.lean = lerp(cur.lean, sample.lean, posSm);
          cur.steer = lerp(cur.steer, sample.steer, posSm);
          // Плавное 60-FPS вращение колеса с мягкой подстройкой фазы
          cur.wheelSpin -= (cur.speed * dt) / 0.34;
          if (Math.abs(sample.wheelSpin - cur.wheelSpin) > 6.0) {
            cur.wheelSpin = sample.wheelSpin;
          } else {
            cur.wheelSpin += (sample.wheelSpin - cur.wheelSpin) * Math.min(1, dt * 7);
          }
        }
        cur.speed = lerp(cur.speed, sample.speed, posSm);
        cur.frontComp = lerp(cur.frontComp, sample.frontComp, posSm);
        cur.rearComp = lerp(cur.rearComp, sample.rearComp, posSm);
        cur.sideComp = lerp(cur.sideComp, sample.sideComp || 0, posSm);
        cur.driftSlip = lerp(cur.driftSlip, sample.driftSlip, posSm);
        cur.rpmNorm = lerp(cur.rpmNorm, sample.rpmNorm, Math.min(1, dt * 14));
        cur.throttleTwist = lerp(cur.throttleTwist, sample.throttleTwist, Math.min(1, dt * 16));
        cur.footDownBlend = lerp(cur.footDownBlend, sample.footDownBlend, Math.min(1, dt * 14));
        cur.pushBlend = lerp(cur.pushBlend || 0, sample.pushMode ? 1 : 0, Math.min(1, dt * 9));
        cur.fallBlend = lerp(cur.fallBlend || 0, sample.fallen ? 1 : 0, Math.min(1, dt * 9));
        cur.dirt = lerp(cur.dirt, sample.dirt, Math.min(1, dt * 8));
        cur.oilMl = sample.oilMl;
        cur.cpgHealth = sample.cpgHealth;
        cur.headlightOn = sample.headlightOn;
        cur.braking = sample.braking;
        cur.engineRunning = sample.engineRunning;
        cur.fallen = !!sample.fallen;
        cur.pushMode = !!sample.pushMode;
        cur.fallDir = sample.fallDir || 1;
        cur.onFoot = !!sample.onFoot;
        cur.wgrounded = sample.wgrounded !== false;
        cur.kickstandBlend = lerp(cur.kickstandBlend || 0, sample.kickstandBlend || 0, Math.min(1, dt * 10));
        const wJump = Math.hypot((sample.wx || 0) - cur.wx, (sample.wz || 0) - cur.wz);
        if (wJump > 10) {
          cur.wx = sample.wx; cur.wy = sample.wy; cur.wz = sample.wz; cur.wyaw = sample.wyaw;
        } else {
          cur.wx = lerp(cur.wx, sample.wx, posSm);
          cur.wy = lerp(cur.wy, sample.wy, posSm);
          cur.wz = lerp(cur.wz, sample.wz, posSm);
          cur.wyaw = lerpAngle(cur.wyaw, sample.wyaw, posSm);
        }
        cur.wspeed = lerp(cur.wspeed || 0, sample.wspeed || 0, posSm);
        if (cur.onFoot && cur.wspeed > 0.25 && cur.wgrounded) {
          cur.wphase += cur.wspeed * (cur.wspeed > 3.1 ? 3.55 : 4.65) * dt;
        } else if (!cur.onFoot || cur.wspeed <= 0.25) {
          cur.wphase = 0;
        }
        cur.gear = sample.gear;
        cur.surface = sample.surface;
        cur.turnSignal = sample.turnSignal || 0;

        if (cur.pushMode && Math.abs(cur.speed) > 0.12) peer.walkPhase += cur.speed * 4.4 * dt;
        else if (cur.speed < -0.25) peer.walkPhase += Math.abs(cur.speed) * 4.5 * dt;
        else peer.walkPhase = 0;

        const distToMe = Math.hypot(cur.x - localPos.x, cur.z - localPos.z);

        // Локальная 60-FPS анимация кикстартера и переключения передач
        let kickProgress = 0;
        if (peer.kickTimer > 0) {
          peer.kickTimer = Math.max(0, peer.kickTimer - dt);
          kickProgress = 1 - peer.kickTimer / 0.88;
          if (kickProgress >= 0.42 && !peer.kickSoundFired) {
            peer.kickSoundFired = true;
            if (this.audio && this.audio.playRemoteKickstart) {
              this.audio.playRemoteKickstart(peer.kickSuccess, distToMe, rig.spec.audioProfile);
            }
          }
        }
        let shiftProgress = 0;
        if (peer.shiftTimer > 0) {
          peer.shiftTimer = Math.max(0, peer.shiftTimer - dt);
          shiftProgress = 1 - peer.shiftTimer / 0.38;
        }

        const chassisLiftY = 0.34 * (1 - Math.cos(cur.pitch));
        rig.root.position.set(cur.x, cur.y, cur.z);
        rig.root.rotation.set(0, cur.yaw + cur.driftSlip, 0);
        rig.chassis.position.y = chassisLiftY;
        rig.chassis.rotation.set(cur.pitch, 0, cur.lean, 'YXZ');
        rig.forkGroup.rotation.y = cur.steer;
        rig.frontWheel.rotation.x = cur.wheelSpin;
        rig.rearWheel.rotation.x = cur.wheelSpin;
        if (rig.sidecarWheel) rig.sidecarWheel.rotation.x = cur.wheelSpin;

        if (rig.updateSuspension) rig.updateSuspension(cur.frontComp, cur.rearComp, cur.sideComp);
        if (rig.setKickstand) rig.setKickstand(cur.onFoot ? (cur.kickstandBlend || 1) : 0);
        if (rig.setSidecarEnabled) rig.setSidecarEnabled(rig.spec.hasSidecar ? peer.uralHasSidecar : false);
        if (rig.setDirtLevel) rig.setDirtLevel(cur.dirt);
        if (rig.updateThrottle) rig.updateThrottle(cur.throttleTwist);

        const clutchPull = shiftProgress > 0 ? Math.sin(shiftProgress * Math.PI) : 0;
        if (rig.updateShiftControls) rig.updateShiftControls(shiftProgress, peer.shiftDir, clutchPull);
        if (rig.updateKickstarter) rig.updateKickstarter(kickProgress);

        if (rig.riderGroup) rig.riderGroup.visible = !cur.onFoot;
        if (!cur.onFoot && rig.updateRiderPose) {
          rig.updateRiderPose(cur.steer, cur.lean, cur.speed, dt, false, {
            standBlend: cur.footDownBlend,
            pushBlend: cur.pushBlend,
            fallBlend: cur.fallBlend,
            fallDir: cur.fallDir,
            footGroundDeltaY: 0,
            walkPhase: peer.walkPhase,
            shiftProgress,
            shiftDir: peer.shiftDir,
            kickProgress,
            pitchAngle: cur.pitch
          });
        }
        if (peer.walkerRig) {
          if (cur.onFoot) {
            peer.walkerRig.root.visible = true;
            peer.walkerRig.root.position.set(cur.wx, cur.wy, cur.wz);
            peer.walkerRig.root.rotation.set(0, cur.wyaw, 0);
            peer.walkerRig.updateWalkPose(cur.wspeed, cur.wphase, 0, cur.wgrounded, 0, 0, dt);
            if (peer.nameTag.sprite.parent !== peer.walkerRig.root) {
              peer.walkerRig.root.add(peer.nameTag.sprite);
            }
          } else {
            peer.walkerRig.root.visible = false;
            if (peer.nameTag.sprite.parent !== rig.root) {
              rig.root.add(peer.nameTag.sprite);
            }
          }
        }
        if (rig.updateMudflaps) {
          rig.updateMudflaps(cur.speed, dt, cur.surface, cur.engineRunning ? cur.rpmNorm : 0);
        }
        if (rig.updateInstruments) {
          rig.updateInstruments(Math.abs(cur.speed) * 3.6, cur.rpmNorm, cur.gear, cur.headlightOn, isNight, cur.engineRunning);
        }

        rig.tailLightMat.emissiveIntensity = cur.braking ? 2.4 : 0.75;
        if (rig.setTurnSignals) {
          const tSig = cur.turnSignal || 0;
          const blinkOn = tSig !== 0 && (Math.floor(performance.now() / 320) % 2 === 0);
          rig.setTurnSignals(blinkOn && (tSig === 1 || tSig === 3), blinkOn && (tSig === 2 || tSig === 3));
        }
        if (rig.setHeadlightState) {
          rig.setHeadlightState(cur.headlightOn, isNight);
        } else {
          rig.headlightLensMat.emissiveIntensity = cur.headlightOn ? 1.7 : 0.05;
        }

        if (cur.headlightOn && distToMe < 72) {
          lightCandidates.push({ dist: distToMe, rig });
        }

        // Данные для синтезатора звука соседних мотоциклов
        audioList.push({
          dist: distToMe,
          rpmNorm: cur.rpmNorm,
          throttle: cur.throttleTwist,
          engineRunning: cur.engineRunning,
          profile: rig.spec.audioProfile,
          oilMl: cur.oilMl,
          cpgHealth: cur.cpgHealth
        });

        // Дым выхлопа (с полным учётом пропорции 2Т масла и перегрева ЦПГ!) и пыль под колёсами
        if (distToMe < 85 && this.particles) {
          const is2T = !!rig.spec.twoStroke;
          const throttleOn = cur.throttleTwist > 0.08;
          if (cur.engineRunning) {
            let exRate = is2T ? (throttleOn ? 0.05 : 0.095) : 0.16;
            let smokeScale = 0.11;
            let smokeLife = 0.40;
            let smokeGrow = 1.6;
            let smokeOpacity = 0.32;
            let smokeColor = is2T ? 0xc8d2dc : 0xdad8d2;
            let slowFade = false;

            if (is2T) {
              if (cur.oilMl >= 42) {
                const over = Math.min(1, (cur.oilMl - 42) / 58);
                exRate = (throttleOn ? 0.028 : 0.052) * (1 - over * 0.38);
                smokeScale = 0.22 + over * 0.30;
                smokeLife = 2.4 + over * 3.8;
                smokeGrow = 3.2 + over * 4.4;
                smokeOpacity = 0.48 + over * 0.32;
                smokeColor = 0xe2eaf2;
                slowFade = true;
              } else if (cur.oilMl < 22) {
                const under = Math.max(0.15, cur.oilMl / 22);
                exRate = (throttleOn ? 0.09 : 0.16) / under;
                smokeScale = 0.075;
                smokeLife = 0.26;
                smokeOpacity = 0.16;
              }
            }

            peer.exhaustTimer += dt;
            if (peer.exhaustTimer >= exRate && rig.exhaustTips && rig.exhaustTips.length > 0) {
              peer.exhaustTimer = 0;
              rig.root.updateMatrixWorld(true);
              const backX = Math.sin(cur.yaw);
              const backZ = Math.cos(cur.yaw);
              const puffs = (is2T && cur.oilMl >= 62) ? 2 : 1;
              for (let i = 0; i < rig.exhaustTips.length; i++) {
                const tip = rig.exhaustTips[i];
                if (tip.isObject3D) tip.getWorldPosition(this._tmpTipVec);
                else this._tmpTipVec.copy(tip).applyMatrix4(rig.chassis.matrixWorld);
                for (let k = 0; k < puffs; k++) {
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

            if (is2T && cur.cpgHealth < 45) {
              peer.heatSmokeTimer += dt;
              const hRate = cur.cpgHealth < 15 ? 0.11 : 0.24;
              if (peer.heatSmokeTimer >= hRate) {
                peer.heatSmokeTimer = 0;
                this.particles.spawn(
                  cur.x + (Math.random() - 0.5) * 0.12,
                  cur.y + 0.68,
                  cur.z + (Math.random() - 0.5) * 0.12,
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

          const speedKmh = Math.abs(cur.speed) * 3.6;
          peer.dustTimer += dt;
          if (speedKmh > 14 && peer.dustTimer >= 0.07) {
            peer.dustTimer = 0;
            const backX = Math.sin(cur.yaw);
            const backZ = Math.cos(cur.yaw);
            if (cur.surface === 'dirt' || cur.surface === 'sand' || cur.surface === 'grass') {
              const col = cur.surface === 'sand' ? 0xd9c28f : 0x9c8260;
              this.particles.spawn(cur.x + backX * 0.85, cur.y + 0.18, cur.z + backZ * 0.85, (Math.random() - 0.5) * 1.2, 0.85, (Math.random() - 0.5) * 1.2, col, 0.45, 0.5, 1.9);
            } else if (cur.surface === 'water') {
              this.particles.spawn(cur.x + backX * 0.6, cur.y + 0.25, cur.z + backZ * 0.6, (Math.random() - 0.5) * 2.0, 2.0, (Math.random() - 0.5) * 2.0, 0xcde8f5, 0.42, 0.45, 1.7);
            }
          }
        }
      }

      // Направляем до 3 реальных SpotLight на фары ближайших игроков
      lightCandidates.sort((a, b) => a.dist - b.dist);
      for (let i = 0; i < this.remoteSpots.length; i++) {
        const slot = this.remoteSpots[i];
        const cand = lightCandidates[i];
        if (!cand || !cand.rig.forkGroup) {
          slot.spot.intensity = 0;
          continue;
        }
        const r = cand.rig;
        r.root.updateMatrixWorld(true);
        if (r.headlightPosLocal) this._tmpSpotPos.copy(r.headlightPosLocal).applyMatrix4(r.forkGroup.matrixWorld);
        else this._tmpSpotPos.set(0, 0.8, -0.6).applyMatrix4(r.forkGroup.matrixWorld);

        if (r.headlightTargetLocal) this._tmpSpotTgt.copy(r.headlightTargetLocal).applyMatrix4(r.forkGroup.matrixWorld);
        else this._tmpSpotTgt.set(0, -1.2, -22).applyMatrix4(r.forkGroup.matrixWorld);

        slot.spot.position.copy(this._tmpSpotPos);
        slot.tgt.position.copy(this._tmpSpotTgt);
        slot.spot.intensity = isNight ? 4.8 : 2.0;
      }

      // Обновляем звук двигателей ближайших игроков
      if (this.audio && this.audio.updateRemotePeers) {
        this.audio.updateRemotePeers(audioList);
      }
    }

    getRemoteMinimapInfo(worldMapMode) {
      if (!this.isConnected()) return [];
      const arr = [];
      for (const peer of this.peers.values()) {
        if (!peer.hasState || peer.mapMode !== worldMapMode) continue;
        arr.push({
          pid: peer.pid,
          x: peer.cur.onFoot ? peer.cur.wx : peer.cur.x,
          z: peer.cur.onFoot ? peer.cur.wz : peer.cur.z,
          yaw: peer.cur.onFoot ? peer.cur.wyaw : peer.cur.yaw,
          name: peer.name
        });
      }
      return arr;
    }

    getRemoteColliders(worldMapMode) {
      if (!this.isConnected()) return null;
      const arr = [];
      for (const peer of this.peers.values()) {
        if (!peer.hasState || peer.mapMode !== worldMapMode) continue;
        arr.push({
          x: peer.cur.x,
          z: peer.cur.z,
          r: (peer.bikeId === 'ural' && peer.uralHasSidecar) ? 0.95 : 0.64
        });
        if (peer.cur.onFoot) {
          arr.push({
            x: peer.cur.wx,
            z: peer.cur.wz,
            r: 0.36
          });
        }
      }
      return arr.length > 0 ? arr : null;
    }
  }

  window.SovietMoto.MotoMultiplayer = MotoMultiplayer;
})();
