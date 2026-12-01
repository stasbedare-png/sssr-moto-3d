'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 10000;
const ROOT = path.resolve(__dirname);
const MAX_PLAYERS = 16;
const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

// Файлы сервера/сборки не отдаём по HTTP наружу
const BLOCKED_FILES = new Set([
  'server.js',
  'package.json',
  'package-lock.json',
  'render.yaml',
  'serve.ps1',
  'build-single.ps1',
  'build-portable.bat',
  'play.bat'
]);

const rooms = new Map(); // roomCode -> { code, clients: Set<Client> }
const allClients = new Set();

function sanitizeRoomCode(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 16);
}

function pickFreeRoomCode() {
  for (let i = 0; i < 40; i++) {
    const code = String(1000 + Math.floor(Math.random() * 9000));
    if (!rooms.has(code)) return code;
  }
  return 'r' + Math.random().toString(36).slice(2, 7);
}

function encodeWsFrame(opcode, payloadBuf) {
  const payload = Buffer.isBuffer(payloadBuf) ? payloadBuf : Buffer.from(payloadBuf);
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.allocUnsafe(2);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = len;
  } else if (len <= 0xffff) {
    header = Buffer.allocUnsafe(4);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.allocUnsafe(10);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 127;
    header.writeUInt32BE(0, 2);
    header.writeUInt32BE(len >>> 0, 6);
  }
  return Buffer.concat([header, payload]);
}

function sendJson(client, obj) {
  if (!client.alive || client.socket.destroyed) return;
  try {
    client.socket.write(encodeWsFrame(0x1, Buffer.from(JSON.stringify(obj), 'utf8')));
  } catch (e) {}
}

function sendBinary(client, buf) {
  if (!client.alive || client.socket.destroyed) return;
  // Защита от накопления очереди у отстающего клиента
  if (client.socket.writableLength > 262144) return;
  try {
    client.socket.write(encodeWsFrame(0x2, buf));
  } catch (e) {}
}

function broadcastJson(room, obj, exceptClient) {
  const frame = encodeWsFrame(0x1, Buffer.from(JSON.stringify(obj), 'utf8'));
  for (const peer of room.clients) {
    if (peer !== exceptClient && peer.alive && !peer.socket.destroyed) {
      try { peer.socket.write(frame); } catch (e) {}
    }
  }
}

function broadcastBinary(room, buf, exceptClient) {
  const frame = encodeWsFrame(0x2, buf);
  for (const peer of room.clients) {
    if (peer !== exceptClient && peer.alive && !peer.socket.destroyed) {
      if (peer.socket.writableLength > 262144) continue;
      try { peer.socket.write(frame); } catch (e) {}
    }
  }
}

function leaveRoom(client) {
  const room = client.room;
  if (!room) return;
  room.clients.delete(client);
  client.room = null;
  broadcastJson(room, { t: 'peer_leave', pid: client.pid }, client);
  if (room.clients.size === 0) {
    rooms.delete(room.code);
  }
}

function cleanupClient(client) {
  if (!client.alive) return;
  client.alive = false;
  allClients.delete(client);
  leaveRoom(client);
  if (!client.socket.destroyed) {
    try { client.socket.destroy(); } catch (e) {}
  }
}

function sanitizeMeta(raw) {
  const m = raw && typeof raw === 'object' ? raw : {};
  return {
    name: (String(m.name || 'Мотоциклист')).trim().slice(0, 18) || 'Мотоциклист',
    mapMode: m.mapMode === 'soviet' ? 'soviet' : 'test',
    bikeId: ['izh', 'ural', 'jawa', 'voskhod'].includes(m.bikeId) ? m.bikeId : 'izh',
    bikeHex: typeof m.bikeHex === 'string' ? m.bikeHex.slice(0, 16) : '#d92218',
    frameHex: typeof m.frameHex === 'string' ? m.frameHex.slice(0, 16) : '#181a1d',
    riderConfig: m.riderConfig && typeof m.riderConfig === 'object' ? m.riderConfig : null,
    uralHasSidecar: m.uralHasSidecar !== false,
    oilMl: m.oilMl !== undefined ? Math.max(5, Math.min(100, Number(m.oilMl) || 33)) : 33,
    cpgHealth: m.cpgHealth !== undefined ? Math.max(0, Math.min(100, Number(m.cpgHealth))) : 100
  };
}

function sanitizeEnv(raw, prev) {
  const cur = prev || { timeMode: 'day', weatherMode: 'clear' };
  const validTimes = new Set(['morning', 'day', 'sunset', 'night']);
  const validWeather = new Set(['clear', 'cloudy', 'rain', 'fog']);
  const r = raw && typeof raw === 'object' ? raw : {};
  return {
    timeMode: validTimes.has(r.timeMode) ? r.timeMode : cur.timeMode,
    weatherMode: validWeather.has(r.weatherMode) ? r.weatherMode : cur.weatherMode
  };
}

function handleJsonMessage(client, str) {
  let msg;
  try {
    msg = JSON.parse(str);
  } catch (e) {
    return;
  }
  if (!msg || typeof msg !== 'object') return;

  if (msg.t === 'ping') {
    sendJson(client, { t: 'pong', ts: msg.ts });
    return;
  }

  if (msg.t === 'join') {
    leaveRoom(client);
    const wantCreate = !!msg.create;
    let code = sanitizeRoomCode(msg.room);
    if (wantCreate && !code) {
      code = pickFreeRoomCode();
    }
    if (!code) code = 'main';

    let room = rooms.get(code);
    if (!room) {
      if (!wantCreate && code !== 'main') {
        sendJson(client, { t: 'err', msg: `Комната «${code}» не найдена` });
        return;
      }
      room = { code, clients: new Set(), worldState: sanitizeEnv(msg.env, null) };
      rooms.set(code, room);
    }

    if (room.clients.size >= MAX_PLAYERS) {
      sendJson(client, { t: 'err', msg: `Комната «${code}» заполнена (максимум ${MAX_PLAYERS} игроков)` });
      return;
    }

    const usedPids = new Set();
    for (const c of room.clients) usedPids.add(c.pid);
    let pid = 0;
    while (usedPids.has(pid) && pid < MAX_PLAYERS) pid++;

    client.pid = pid;
    client.meta = sanitizeMeta(msg.player);
    client.room = room;
    client.lastState = null;

    const existingPeers = [];
    for (const c of room.clients) {
      existingPeers.push({ pid: c.pid, player: c.meta });
    }

    room.clients.add(client);

    sendJson(client, {
      t: 'joined',
      pid,
      room: room.code,
      maxPlayers: MAX_PLAYERS,
      env: room.worldState,
      players: existingPeers
    });

    // Сразу отправляем новому игроку актуальные позиции всех припаркованных/едущих участников
    for (const c of room.clients) {
      if (c !== client && c.lastState) {
        sendBinary(client, c.lastState);
      }
    }

    broadcastJson(room, { t: 'peer_join', pid, player: client.meta }, client);
    return;
  }

  if (!client.room) return;

  if (msg.t === 'hello') {
    client.meta = sanitizeMeta(msg);
    broadcastJson(client.room, { t: 'peer_meta', pid: client.pid, player: client.meta }, client);
    return;
  }

  if (msg.t === 'horn') {
    broadcastJson(client.room, { t: 'horn', pid: client.pid }, client);
  } else if (msg.t === 'kick') {
    broadcastJson(client.room, { t: 'kick', pid: client.pid, ok: !!msg.ok }, client);
  } else if (msg.t === 'shift') {
    broadcastJson(client.room, { t: 'shift', pid: client.pid, dir: Number(msg.dir) || 0 }, client);
  } else if (msg.t === 'chat') {
    const text = String(msg.text || '').trim().slice(0, 140);
    if (text) {
      broadcastJson(client.room, { t: 'chat', pid: client.pid, name: client.meta.name, text }, client);
    }
  } else if (msg.t === 'env') {
    client.room.worldState = sanitizeEnv(msg, client.room.worldState);
    broadcastJson(client.room, {
      t: 'env',
      pid: client.pid,
      name: client.meta.name,
      timeMode: client.room.worldState.timeMode,
      weatherMode: client.room.worldState.weatherMode
    }, client);
  }
}

function handleBinaryMessage(client, buf) {
  if (!client.room) return;
  if (!buf || buf.length < 44 || buf[0] !== 1) return;
  const pktLen = Math.min(64, buf.length);
  const copy = Buffer.from(buf.subarray(0, pktLen));
  copy[1] = client.pid & 0xff; // Сервер авторитетно вписывает ID слота отправителя
  client.lastState = copy;
  broadcastBinary(client.room, copy, client);
}

function attachWebSocket(socket) {
  const client = {
    socket,
    alive: true,
    lastSeen: Date.now(),
    room: null,
    pid: 0,
    meta: sanitizeMeta(null),
    lastState: null,
    rxBuf: Buffer.alloc(0),
    fragOpcode: 0,
    fragChunks: []
  };

  allClients.add(client);
  socket.setNoDelay(true);

  sendJson(client, { t: 'welcome', maxPlayers: MAX_PLAYERS });

  socket.on('data', (chunk) => {
    client.lastSeen = Date.now();
    client.rxBuf = Buffer.concat([client.rxBuf, chunk]);

    while (client.rxBuf.length >= 2) {
      const b0 = client.rxBuf[0];
      const b1 = client.rxBuf[1];
      const fin = (b0 & 0x80) !== 0;
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f;
      let offset = 2;

      if (len === 126) {
        if (client.rxBuf.length < 4) break;
        len = client.rxBuf.readUInt16BE(2);
        offset = 4;
      } else if (len === 127) {
        if (client.rxBuf.length < 10) break;
        const hi = client.rxBuf.readUInt32BE(2);
        const lo = client.rxBuf.readUInt32BE(6);
        if (hi > 0 || lo > 65536) {
          cleanupClient(client);
          return;
        }
        len = lo;
        offset = 10;
      }

      if (len > 65536 || !masked) {
        cleanupClient(client);
        return;
      }

      const totalNeed = offset + 4 + len;
      if (client.rxBuf.length < totalNeed) break;

      const mask = client.rxBuf.subarray(offset, offset + 4);
      const payload = Buffer.allocUnsafe(len);
      const rawStart = offset + 4;
      for (let i = 0; i < len; i++) {
        payload[i] = client.rxBuf[rawStart + i] ^ mask[i & 3];
      }
      client.rxBuf = client.rxBuf.subarray(totalNeed);

      if (opcode === 0x8) {
        try { socket.end(encodeWsFrame(0x8, Buffer.alloc(0))); } catch (e) {}
        cleanupClient(client);
        return;
      }
      if (opcode === 0x9) {
        try { socket.write(encodeWsFrame(0xA, payload)); } catch (e) {}
        continue;
      }
      if (opcode === 0xA) {
        continue;
      }

      let fullPayload = payload;
      let finalOpcode = opcode;

      if (opcode === 0x0) {
        client.fragChunks.push(payload);
        if (!fin) continue;
        fullPayload = Buffer.concat(client.fragChunks);
        finalOpcode = client.fragOpcode;
        client.fragChunks = [];
      } else if (!fin) {
        client.fragOpcode = opcode;
        client.fragChunks = [payload];
        continue;
      }

      if (finalOpcode === 0x1) {
        handleJsonMessage(client, fullPayload.toString('utf8'));
      } else if (finalOpcode === 0x2) {
        handleBinaryMessage(client, fullPayload);
      }
    }
  });

  socket.on('close', () => cleanupClient(client));
  socket.on('error', () => cleanupClient(client));
}

// Периодическая проверка живых сокетов
setInterval(() => {
  const now = Date.now();
  const pingFrame = encodeWsFrame(0x9, Buffer.alloc(0));
  for (const client of allClients) {
    if (now - client.lastSeen > 45000) {
      cleanupClient(client);
      continue;
    }
    if (!client.socket.destroyed) {
      try { client.socket.write(pingFrame); } catch (e) {}
    }
  }
}, 15000);

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  if (urlPath === '/health') {
    const body = JSON.stringify({
      ok: true,
      maxPlayersPerRoom: MAX_PLAYERS,
      rooms: rooms.size,
      players: allClients.size
    });
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store'
    });
    res.end(body);
    return;
  }

  let relPath;
  try {
    relPath = decodeURIComponent(urlPath).replace(/^\/+/, '');
  } catch (e) {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }
  if (!relPath) relPath = 'index.html';

  if (BLOCKED_FILES.has(relPath.toLowerCase()) || relPath.startsWith('.')) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  const fullPath = path.resolve(ROOT, relPath);
  if (fullPath !== ROOT && !fullPath.startsWith(ROOT + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(fullPath, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    const cache = ext === '.js' && relPath.startsWith('vendor/') ? 'public, max-age=86400' : 'no-cache';
    res.writeHead(200, {
      'Content-Type': mime,
      'Content-Length': st.size,
      'Cache-Control': cache
    });
    fs.createReadStream(fullPath).pipe(res);
  });
});

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  const upgrade = String(req.headers.upgrade || '').toLowerCase();
  if (!key || upgrade !== 'websocket') {
    socket.destroy();
    return;
  }

  const accept = crypto
    .createHash('sha1')
    .update(String(key).trim() + WS_MAGIC)
    .digest('base64');

  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    `Sec-WebSocket-Accept: ${accept}\r\n` +
    '\r\n'
  );

  attachWebSocket(socket);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`CCCP MOTO 3D server listening on port ${PORT} (up to ${MAX_PLAYERS} players/room)`);
});
