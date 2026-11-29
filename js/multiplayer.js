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

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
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

    // Убираем возможный хвост /ws или /health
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

      this.transport = 'none'; // none | ws | p2p
      this.status = 'disconnected'; // disconnected | waking | connecting | waiting | connected | error
      this.mode = 'idle';           // idle | ws_room | manual_host | manual_guest
      this.statusText = 'Не подключено';
      this.roomCode = '';
      this.maxPlayers = MAX_PLAYERS;
      this.myPid = 0;
      this.pingMs = null;

      // WebSocket (до 16 игроков)
      this.ws = null;
      this.wsConnectingAborted = false;
      this.wsPingTimer = null;

      // WebRTC P2P (резерв 1 на 1 без сервера)
      this.pc = null;
      this.stateCh = null;
      this.eventsCh = null;
      this.p2pTimeout = null;

      this.sendAccum = 0;
      this.idleHeartbeatAccum = 0;
      this.pingAccum = 0;
      this._tmpTipVec = new THREE.Vector3();

      // Пул 3D-моделей мотоциклов и карта активных игроков (pid -> peerObj)
      this.rigPool = { izh: [], ural: [], jawa: [], voskhod: [] };
      this.peers = new Map();

      this.onStatusChange = null;
      this.onPeerConnected = null;
      this.onPeerDisconnected = null;
      this.onToast = null;

      // Переиспользуемый буфер 44 байта для отправки состояния
      this._txBuf = new ArrayBuffer(44);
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
        if (rig.headlightSpot) rig.headlightSpot.visible = false; // Экономия GPU-источников света при 16 игроках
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
        hasState: false,
        lastPacketAt: 0,
        exhaustTimer: Math.random() * 0.08,
        dustTimer: Math.random() * 0.06,
        walkPhase: 0,
        rig: null,
        nameTag: createNameTagSprite(m.name || `Игрок ${pid + 1}`),
        target: {
          x: 0, y: 0, z: 12,
          yaw: 0, pitch: 0, lean: 0, steer: 0,
          speed: 0, wheelSpin: 0, frontComp: 0, rearComp: 0, driftSlip: 0,
          rpmNorm: 0.14, throttleTwist: 0, kickProgress: 0,
          shiftProgress: 0, shiftDir: 0, footDownBlend: 1,
          dirt: 0, headlightOn: true, braking: false, engineRunning: false,
          gear: 0, surface: 'test_grid'
        },
        cur: {
          x: 0, y: 0, z: 12,
          yaw: 0, pitch: 0, lean: 0, steer: 0,
          speed: 0, wheelSpin: 0, frontComp: 0, rearComp: 0, driftSlip: 0,
          rpmNorm: 0.14, throttleTwist: 0, dirt: 0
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
      peer.rig = null;
      this.peers.delete(pid);
    }

    _clearAllPeers() {
      for (const pid of Array.from(this.peers.keys())) {
        this._removePeerEntry(pid);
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
      const rig = peer.rig;
      if (!rig) return;
      rig.setFirstPerson(false);
      rig.applyAppearance(peer.bikeHex, peer.frameHex, peer.riderConfig);
      if (rig.setSidecarEnabled) {
        rig.setSidecarEnabled(rig.spec.hasSidecar ? peer.uralHasSidecar : false);
      }
      if (peer.nameTag.sprite.parent !== rig.root) {
        rig.root.add(peer.nameTag.sprite);
      }
      peer.nameTag.setText(peer.name);
    }

    _cleanupTransport() {
      this.wsConnectingAborted = true;
      clearInterval(this.wsPingTimer);
      clearTimeout(this.p2pTimeout);
      this.wsPingTimer = null;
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

      // Мягко будим бесплатный Render через /health перед WebSocket-рукопожатием
      try {
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 45000) : null;
        await fetch(urls.healthUrl, ctrl ? { signal: ctrl.signal, mode: 'cors' } : undefined);
        if (timer) clearTimeout(timer);
      } catch (e) {
        // Пробуем открыть WebSocket в любом случае
      }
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
      try {
        msg = JSON.parse(str);
      } catch (e) {
        return;
      }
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
        if (this.onToast) this.onToast(`Подключился игрок: ${p.name}`);
        return;
      }

      if (msg.t === 'peer_meta') {
        const peer = this.peers.get(msg.pid);
        const m = msg.player || {};
        if (!peer) {
          this._createPeerEntry(msg.pid, m);
          return;
        }
        peer.name = (String(m.name || peer.name)).slice(0, 18);
        peer.mapMode = m.mapMode === 'soviet' ? 'soviet' : 'test';
        peer.bikeId = m.bikeId || peer.bikeId;
        peer.bikeHex = m.bikeHex || peer.bikeHex;
        peer.frameHex = m.frameHex || peer.frameHex;
        peer.riderConfig = m.riderConfig || peer.riderConfig;
        peer.uralHasSidecar = m.uralHasSidecar !== false;
        this._syncPeerRig(peer);
        this._notifyStatus();
        return;
      }

      if (msg.t === 'peer_leave') {
        const peer = this.peers.get(msg.pid);
        const pName = peer ? peer.name : '';
        this._removePeerEntry(msg.pid);
        const roomLabel = this.roomCode === 'main' ? 'Общий мир' : `Комната ${this.roomCode}`;
        this._notifyStatus('connected', `${roomLabel} • ${this.getPlayerCount()}/${this.maxPlayers}`);
        if (pName && this.onToast) this.onToast(`Вышел игрок: ${pName}`);
        return;
      }

      if (msg.t === 'pong') {
        this.pingMs = Math.max(1, Math.round(performance.now() - (msg.ts || performance.now())));
        const roomLabel = this.roomCode === 'main' ? 'Общий мир' : `Комната ${this.roomCode}`;
        this._notifyStatus('connected', `${roomLabel} • ${this.getPlayerCount()}/${this.maxPlayers} (${this.pingMs} мс)`);
        return;
      }

      if (msg.t === 'horn') {
        const peer = this.peers.get(msg.pid);
        if (peer && this.audio && this.audio.playHorn && peer.hasState) {
          this.audio.playHorn();
        }
      }
    }

    // -------------------------------------------------------------------------
    // РЕЖИМ 2: ПРЯМОЙ P2P 1-НА-1 БЕЗ СЕРВЕРА (НА СЛУЧАЙ ОТСУТСТВИЯ СЕРВЕРА)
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
        peer.name = (String(msg.name || 'Друг')).slice(0, 18);
        peer.mapMode = msg.mapMode === 'soviet' ? 'soviet' : 'test';
        peer.bikeId = msg.bikeId || peer.bikeId;
        peer.bikeHex = msg.bikeHex || peer.bikeHex;
        peer.frameHex = msg.frameHex || peer.frameHex;
        peer.riderConfig = msg.riderConfig || peer.riderConfig;
        peer.uralHasSidecar = msg.uralHasSidecar !== false;
        this._syncPeerRig(peer);
        this._notifyStatus('connected', `P2P: ${peer.name}${this.pingMs ? ` (${this.pingMs} мс)` : ''}`);
      } else if (msg.t === 'ping') {
        this._sendControlJson({ t: 'pong', ts: msg.ts });
      } else if (msg.t === 'pong') {
        this.pingMs = Math.max(1, Math.round(performance.now() - (msg.ts || performance.now())));
        const peer = this.peers.get(100);
        this._notifyStatus('connected', `P2P: ${peer ? peer.name : 'Друг'} (${this.pingMs} мс)`);
      } else if (msg.t === 'horn') {
        if (this.audio && this.audio.playHorn) this.audio.playHorn();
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
    // ОБЩИЙ БИНАРНЫЙ ПРОТОКОЛ СОСТОЯНИЯ (44 БАЙТА) И СОБЫТИЯ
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
          uralHasSidecar: localInfo.uralHasSidecar !== false
        };
      }
      if (!this.isConnected() || !this._lastLocalInfo) return;
      this._sendControlJson(Object.assign({ t: 'hello' }, this._lastLocalInfo));
    }

    sendHorn() {
      if (!this.isConnected()) return;
      this._sendControlJson({ t: 'horn' });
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
      const shiftBits = (surfIdx & 0x0f) | ((((clamp(physics.shiftDir || 0, -1, 1) + 1) & 0x03)) << 4);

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
      v.setInt16(22, Math.round(clamp(physics.leanAngle, -3, 3) * 10000), true);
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
      const t = peer.target;

      t.engineRunning = !!(flags & 1);
      t.headlightOn = !!(flags & 2);
      t.braking = !!(flags & 4);
      peer.uralHasSidecar = !!(flags & 8);
      peer.mapMode = (flags & 16) ? 'test' : 'soviet';
      t.gear = ((flags >> 5) & 0x7) - 2;
      t.surface = SURFACES[shiftBits & 0x0f] || 'asphalt';
      t.shiftDir = ((shiftBits >> 4) & 0x03) - 1;

      t.x = v.getFloat32(4, true);
      t.y = v.getFloat32(8, true);
      t.z = v.getFloat32(12, true);
      t.yaw = v.getFloat32(16, true);
      t.pitch = v.getInt16(20, true) / 10000;
      t.lean = v.getInt16(22, true) / 10000;
      t.steer = v.getInt16(24, true) / 10000;
      t.speed = v.getInt16(26, true) / 200;
      t.frontComp = v.getInt16(28, true) / 10000;
      t.rearComp = v.getInt16(30, true) / 10000;
      t.driftSlip = v.getInt16(32, true) / 10000;
      t.rpmNorm = v.getUint8(34) / 255;
      t.throttleTwist = v.getUint8(35) / 255;
      t.kickProgress = v.getUint8(36) / 255;
      t.shiftProgress = v.getUint8(37) / 255;
      t.footDownBlend = v.getUint8(38) / 255;
      t.dirt = v.getUint8(39) / 255;
      t.wheelSpin = v.getFloat32(40, true);
      peer.lastPacketAt = performance.now();

      if (!peer.hasState) {
        peer.hasState = true;
        Object.assign(peer.cur, {
          x: t.x, y: t.y, z: t.z, yaw: t.yaw,
          pitch: t.pitch, lean: t.lean, steer: t.steer, speed: t.speed,
          wheelSpin: t.wheelSpin, frontComp: t.frontComp, rearComp: t.rearComp,
          driftSlip: t.driftSlip, rpmNorm: t.rpmNorm, throttleTwist: t.throttleTwist, dirt: t.dirt
        });
      }
    }

    // -------------------------------------------------------------------------
    // ЕЖЕКАДРОВОЕ ОБНОВЛЕНИЕ ВСЕХ УЧАСТНИКОВ КОМНАТЫ (ДО 16 ИГРОКОВ)
    // -------------------------------------------------------------------------
    update(dt, physics, headlightOn, braking, isNight, worldMapMode) {
      if (this.isConnected()) {
        const isIdle = Math.abs(physics.speed) < 0.08 && Math.abs(physics.steerAngle) < 0.01 && physics.kickTimer <= 0 && physics.throttleTwist < 0.02;
        const interval = isIdle ? 0.45 : 0.064; // ~15.5 Гц при езде, ~2 Гц на стоянке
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

      const nowMs = performance.now();
      for (const peer of this.peers.values()) {
        const sameMap = peer.mapMode === worldMapMode;
        const rig = peer.rig;
        if (!rig) continue;

        if (!this.isConnected() || !peer.hasState || !sameMap) {
          rig.root.visible = false;
          continue;
        }

        rig.root.visible = true;
        peer.nameTag.sprite.visible = true;

        const t = peer.target;
        const cur = peer.cur;
        const age = Math.min(0.11, Math.max(0, (nowMs - peer.lastPacketAt) / 1000));
        const moveYaw = t.yaw - t.driftSlip * 0.65;
        const predX = t.x - Math.sin(moveYaw) * t.speed * age;
        const predZ = t.z - Math.cos(moveYaw) * t.speed * age;

        const jumpDist = Math.hypot(predX - cur.x, predZ - cur.z);
        const sm = Math.min(1, dt * 15);
        if (jumpDist > 12) {
          cur.x = predX; cur.y = t.y; cur.z = predZ;
          cur.yaw = t.yaw; cur.pitch = t.pitch; cur.lean = t.lean; cur.steer = t.steer;
          cur.wheelSpin = t.wheelSpin;
        } else {
          cur.x += (predX - cur.x) * sm;
          cur.y += (t.y - cur.y) * sm;
          cur.z += (predZ - cur.z) * sm;
          cur.yaw = lerpAngle(cur.yaw, t.yaw, sm);
          cur.pitch += (t.pitch - cur.pitch) * sm;
          cur.lean += (t.lean - cur.lean) * sm;
          cur.steer += (t.steer - cur.steer) * sm;
          cur.wheelSpin += (t.wheelSpin - cur.wheelSpin) * sm;
        }
        cur.speed += (t.speed - cur.speed) * sm;
        cur.frontComp += (t.frontComp - cur.frontComp) * sm;
        cur.rearComp += (t.rearComp - cur.rearComp) * sm;
        cur.driftSlip += (t.driftSlip - cur.driftSlip) * sm;
        cur.rpmNorm += (t.rpmNorm - cur.rpmNorm) * sm;
        cur.throttleTwist += (t.throttleTwist - cur.throttleTwist) * sm;
        cur.dirt += (t.dirt - cur.dirt) * Math.min(1, dt * 6);

        if (cur.speed < -0.25) peer.walkPhase += Math.abs(cur.speed) * 4.5 * dt;
        else peer.walkPhase = 0;

        const chassisLiftY = 0.34 * (1 - Math.cos(cur.pitch));
        rig.root.position.set(cur.x, cur.y, cur.z);
        rig.root.rotation.set(0, cur.yaw + cur.driftSlip, 0);
        rig.chassis.position.y = chassisLiftY;
        rig.chassis.rotation.set(cur.pitch, 0, cur.lean, 'YXZ');
        rig.forkGroup.rotation.y = cur.steer;
        rig.frontWheel.rotation.x = cur.wheelSpin;
        rig.rearWheel.rotation.x = cur.wheelSpin;
        if (rig.sidecarWheel) rig.sidecarWheel.rotation.x = cur.wheelSpin;

        if (rig.updateSuspension) rig.updateSuspension(cur.frontComp, cur.rearComp);
        if (rig.setSidecarEnabled) rig.setSidecarEnabled(rig.spec.hasSidecar ? peer.uralHasSidecar : false);
        if (rig.setDirtLevel) rig.setDirtLevel(cur.dirt);
        if (rig.updateThrottle) rig.updateThrottle(cur.throttleTwist);

        const clutchPull = t.shiftProgress > 0 ? Math.sin(t.shiftProgress * Math.PI) : 0;
        if (rig.updateShiftControls) rig.updateShiftControls(t.shiftProgress, t.shiftDir, clutchPull);
        if (rig.updateKickstarter) rig.updateKickstarter(t.kickProgress);

        if (rig.updateRiderPose) {
          rig.updateRiderPose(cur.steer, cur.lean, cur.speed, dt, false, {
            standBlend: t.footDownBlend,
            footGroundDeltaY: 0,
            walkPhase: peer.walkPhase,
            shiftProgress: t.shiftProgress,
            shiftDir: t.shiftDir,
            kickProgress: t.kickProgress,
            pitchAngle: cur.pitch
          });
        }
        if (rig.updateMudflaps) {
          rig.updateMudflaps(cur.speed, dt, t.surface, t.engineRunning ? cur.rpmNorm : 0);
        }
        if (rig.updateInstruments) {
          rig.updateInstruments(Math.abs(cur.speed) * 3.6, cur.rpmNorm, t.gear, t.headlightOn, isNight, t.engineRunning);
        }

        rig.tailLightMat.emissiveIntensity = t.braking ? 2.4 : 0.75;
        rig.headlightLensMat.emissiveIntensity = t.headlightOn ? 1.6 : 0.1;

        const distToMe = Math.hypot(cur.x - physics.pos.x, cur.z - physics.pos.z);
        if (distToMe < 65 && this.particles) {
          if (t.engineRunning) {
            peer.exhaustTimer += dt;
            if (peer.exhaustTimer >= 0.11 && rig.exhaustTips && rig.exhaustTips.length > 0) {
              peer.exhaustTimer = 0;
              rig.root.updateMatrixWorld(true);
              const backX = Math.sin(cur.yaw);
              const backZ = Math.cos(cur.yaw);
              for (let i = 0; i < rig.exhaustTips.length; i++) {
                const tip = rig.exhaustTips[i];
                if (tip.isObject3D) tip.getWorldPosition(this._tmpTipVec);
                else this._tmpTipVec.copy(tip).applyMatrix4(rig.chassis.matrixWorld);
                this.particles.spawn(
                  this._tmpTipVec.x + backX * 0.05,
                  this._tmpTipVec.y,
                  this._tmpTipVec.z + backZ * 0.05,
                  backX * 2.0,
                  0.4,
                  backZ * 2.0,
                  rig.spec.twoStroke ? 0xc8d2dc : 0xdad8d2,
                  0.10,
                  0.36,
                  1.5,
                  0.26
                );
              }
            }
          }
          const speedKmh = Math.abs(cur.speed) * 3.6;
          peer.dustTimer += dt;
          if (speedKmh > 14 && peer.dustTimer >= 0.08) {
            peer.dustTimer = 0;
            const backX = Math.sin(cur.yaw);
            const backZ = Math.cos(cur.yaw);
            if (t.surface === 'dirt' || t.surface === 'sand' || t.surface === 'grass') {
              const col = t.surface === 'sand' ? 0xd9c28f : 0x9c8260;
              this.particles.spawn(cur.x + backX * 0.85, cur.y + 0.18, cur.z + backZ * 0.85, (Math.random() - 0.5) * 1.2, 0.85, (Math.random() - 0.5) * 1.2, col, 0.45, 0.5, 1.9);
            } else if (t.surface === 'water') {
              this.particles.spawn(cur.x + backX * 0.6, cur.y + 0.25, cur.z + backZ * 0.6, (Math.random() - 0.5) * 2.0, 2.0, (Math.random() - 0.5) * 2.0, 0xcde8f5, 0.42, 0.45, 1.7);
            }
          }
        }
      }
    }

    getRemoteMinimapInfo(worldMapMode) {
      if (!this.isConnected()) return [];
      const arr = [];
      for (const peer of this.peers.values()) {
        if (!peer.hasState || peer.mapMode !== worldMapMode) continue;
        arr.push({
          pid: peer.pid,
          x: peer.cur.x,
          z: peer.cur.z,
          yaw: peer.cur.yaw,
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
      }
      return arr.length > 0 ? arr : null;
    }
  }

  window.SovietMoto.MotoMultiplayer = MotoMultiplayer;
})();
