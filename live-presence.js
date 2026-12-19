(() => {
  "use strict";

  /**
   * Real-time Live Visitor Presence Engine (Zero-dependency, GitHub Pages ready)
   * - Native MQTT 3.1.1 over Secure WebSockets (WSS) with Retained Presence + LWT (Last Will)
   * - Automatic multi-broker failover (EMQX -> HiveMQ -> Mosquitto)
   * - Clock-skew-proof peer discovery ("who" ping + local receipt timestamps)
   * - Same-device BroadcastChannel bridge for instant multi-tab sync
   * - Instant leave cleanup on pagehide / beforeunload + broker LWT fallback on abrupt close
   *
   * Optional Private Broker Override:
   * Set window.LIVE_PRESENCE_CONFIG = { brokers: [{ name: "Custom", url: "wss://...", username: "", password: "" }], roomId: "..." }
   */

  const DEFAULT_BROKERS = [
    { name: "EMQX", url: "wss://broker.emqx.io:8084/mqtt" },
    { name: "HiveMQ", url: "wss://broker.hivemq.com:8884/mqtt" },
    { name: "Mosquitto", url: "wss://test.mosquitto.org:8081/mqtt" }
  ];

  const KEEPALIVE_SEC = 24;
  const PING_INTERVAL_MS = 17000;
  const HEARTBEAT_INTERVAL_MS = 18000;
  const SILENT_SYNC_INTERVAL_MS = 35000;
  const PEER_TTL_MS = 52000;
  const RETAINED_MAX_SKEW_MS = 120000;
  const ZOMBIE_CLEANUP_AGE_MS = 180000;
  const CONNECT_TIMEOUT_MS = 6500;

  const textEncoder = new TextEncoder();
  const textDecoder = new TextDecoder();

  /* =========================================================
     Helpers: Encoding, Hashing, Device Detection, Sound
     ========================================================= */
  function randomHex(len) {
    const bytes = new Uint8Array(Math.ceil(len / 2));
    if (window.crypto && crypto.getRandomValues) {
      crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, len)
      .toUpperCase();
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  function detectDeviceInfo() {
    const ua = navigator.userAgent || "";
    const isZalo = /Zalo/i.test(ua);
    const isMessenger = /FBAN|FBAV|Messenger/i.test(ua);
    const isIPhone = /iPhone/i.test(ua);
    const isIPad = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const isWindows = /Windows/i.test(ua);
    const isMac = /Macintosh/i.test(ua) && !isIPad;
    const isEdge = /Edg/i.test(ua);
    const isChrome = /Chrome|CriOS/i.test(ua) && !isEdge;
    const isSafari = /Safari/i.test(ua) && !isChrome && !isEdge;
    const isFirefox = /Firefox|FxiOS/i.test(ua);

    let os = "Thiết bị";
    let icon = "desktop";
    if (isIPhone) {
      os = "iPhone";
      icon = "phone";
    } else if (isIPad) {
      os = "iPad";
      icon = "phone";
    } else if (isAndroid) {
      os = "Android";
      icon = "phone";
    } else if (isWindows) {
      os = "Windows";
      icon = "desktop";
    } else if (isMac) {
      os = "Mac";
      icon = "desktop";
    } else if (/Linux/i.test(ua)) {
      os = "Linux";
      icon = "desktop";
    }

    let app = "";
    if (isZalo) app = "Zalo";
    else if (isMessenger) app = "Messenger";
    else if (isEdge) app = "Edge";
    else if (isChrome) app = "Chrome";
    else if (isSafari) app = "Safari";
    else if (isFirefox) app = "Firefox";

    return {
      label: app ? `${os} • ${app}` : os,
      icon
    };
  }

  /* =========================================================
     Minimal OASIS MQTT 3.1.1 Packet Codec (over WebSocket)
     ========================================================= */
  function encodeVarInt(num) {
    const out = [];
    let x = num;
    do {
      let digit = x % 128;
      x = Math.floor(x / 128);
      if (x > 0) digit |= 0x80;
      out.push(digit);
    } while (x > 0);
    return out;
  }

  function encodeUtf8String(str) {
    const bytes = textEncoder.encode(str);
    const out = new Uint8Array(2 + bytes.length);
    out[0] = (bytes.length >> 8) & 0xff;
    out[1] = bytes.length & 0xff;
    out.set(bytes, 2);
    return out;
  }

  function concatBytes(arrays) {
    let total = 0;
    for (let i = 0; i < arrays.length; i++) total += arrays[i].length;
    const out = new Uint8Array(total);
    let offset = 0;
    for (let i = 0; i < arrays.length; i++) {
      out.set(arrays[i], offset);
      offset += arrays[i].length;
    }
    return out;
  }

  function buildPacket(headerByte, bodyBytes) {
    const remLen = new Uint8Array(encodeVarInt(bodyBytes.length));
    return concatBytes([new Uint8Array([headerByte]), remLen, bodyBytes]);
  }

  function buildConnectPacket({ clientId, keepalive, willTopic, willMessage, willRetain, username, password }) {
    let flags = 0x02; // Clean Session
    const payloadParts = [encodeUtf8String(clientId)];

    if (willTopic) {
      flags |= 0x04; // Will Flag (QoS 0)
      if (willRetain) flags |= 0x20;
      payloadParts.push(encodeUtf8String(willTopic));
      payloadParts.push(encodeUtf8String(willMessage || ""));
    }
    if (username) {
      flags |= 0x80;
      payloadParts.push(encodeUtf8String(username));
      if (password) {
        flags |= 0x40;
        payloadParts.push(encodeUtf8String(password));
      }
    }

    const varHeader = new Uint8Array([
      0x00, 0x04, 0x4d, 0x51, 0x54, 0x54, // "MQTT"
      0x04, // Level 4 (MQTT 3.1.1)
      flags,
      (keepalive >> 8) & 0xff,
      keepalive & 0xff
    ]);

    return buildPacket(0x10, concatBytes([varHeader, ...payloadParts]));
  }

  function buildSubscribePacket(packetId, topics) {
    const parts = [new Uint8Array([(packetId >> 8) & 0xff, packetId & 0xff])];
    for (let i = 0; i < topics.length; i++) {
      parts.push(encodeUtf8String(topics[i]));
      parts.push(new Uint8Array([0x00])); // QoS 0
    }
    return buildPacket(0x82, concatBytes(parts));
  }

  function buildPublishPacket(topic, payloadStr, retain) {
    const topicBytes = encodeUtf8String(topic);
    const payloadBytes = payloadStr ? textEncoder.encode(payloadStr) : new Uint8Array(0);
    const headerByte = retain ? 0x31 : 0x30; // QoS 0
    return buildPacket(headerByte, concatBytes([topicBytes, payloadBytes]));
  }

  function buildPingReqPacket() {
    return new Uint8Array([0xc0, 0x00]);
  }

  function buildDisconnectPacket() {
    return new Uint8Array([0xe0, 0x00]);
  }

  function buildPubAckPacket(packetId) {
    return new Uint8Array([0x40, 0x02, (packetId >> 8) & 0xff, packetId & 0xff]);
  }

  /* =========================================================
     LivePresence Class
     ========================================================= */
  class LivePresence {
    constructor(options = {}) {
      const globalCfg = window.LIVE_PRESENCE_CONFIG || {};
      this.brokers = Array.isArray(globalCfg.brokers) && globalCfg.brokers.length
        ? globalCfg.brokers
        : DEFAULT_BROKERS;

      const hostKey = (location.host || "local") + location.pathname.replace(/\/index\.html$/i, "/");
      const roomHash = globalCfg.roomId || `r_${hashString("tnls_live_v1_" + hostKey)}`;
      this.roomId = roomHash;
      this.baseTopic = `tnls/v1/${this.roomId}`;
      this.presencePrefix = `${this.baseTopic}/p/`;
      this.eventTopic = `${this.baseTopic}/ev`;

      this.sessionId = `s${randomHex(8).toLowerCase()}`;
      this.shortCode = this.sessionId.slice(-4).toUpperCase();
      this.device = detectDeviceInfo();
      this.joinedAt = Date.now();

      this.quizState = {
        q: 1,
        done: 0,
        total: options.total || 40,
        graded: false,
        score: null
      };

      this.ws = null;
      this.brokerIdx = 0;
      this.connected = false;
      this.activeBrokerName = "";
      this.status = "connecting"; // connecting | online | reconnecting | offline
      this.rxBuffer = new Uint8Array(0);
      this.packetId = 1;
      this.retryCount = 0;

      this.connectTimeout = null;
      this.reconnectTimeout = null;
      this.pingInterval = null;
      this.heartbeatInterval = null;
      this.silentSyncInterval = null;
      this.sweepInterval = null;
      this.lastPongAt = 0;
      this.destroyed = false;
      this.initialSyncDone = false;
      this.initialSyncTimer = null;

      this.peers = new Map(); // sessionId -> peerObj
      this.peakCount = 1;
      this.totalJoinsObserved = 0;
      this.listeners = new Set();

      this.bc = null;
      this._initSelf();
      this._initBroadcastChannel();
      this._bindLifecycle();
    }

    getDisplayName() {
      return `Khách #${this.shortCode}`;
    }

    _buildSelfPayload() {
      const now = Date.now();
      return {
        id: this.sessionId,
        code: this.shortCode,
        name: this.getDisplayName(),
        device: this.device.label,
        deviceIcon: this.device.icon,
        q: this.quizState.q,
        done: this.quizState.done,
        total: this.quizState.total,
        graded: this.quizState.graded,
        score: this.quizState.score,
        joinedAt: this.joinedAt,
        ts: now
      };
    }

    _initSelf() {
      const payload = this._buildSelfPayload();
      this.peers.set(this.sessionId, {
        ...payload,
        isSelf: true,
        receivedAtLocal: Date.now()
      });
    }

    subscribe(fn) {
      this.listeners.add(fn);
      fn(this.getSnapshot(), { type: "init" });
      return () => this.listeners.delete(fn);
    }

    getSnapshot() {
      const list = Array.from(this.peers.values()).sort((a, b) => {
        if (a.isSelf) return -1;
        if (b.isSelf) return 1;
        return (b.joinedAt || 0) - (a.joinedAt || 0);
      });
      const count = list.length;
      if (count > this.peakCount) this.peakCount = count;

      return {
        status: this.status,
        broker: this.activeBrokerName,
        roomId: this.roomId,
        onlineCount: count,
        othersCount: Math.max(0, count - 1),
        peakCount: this.peakCount,
        totalJoinsObserved: this.totalJoinsObserved,
        selfId: this.sessionId,
        selfName: this.getDisplayName(),
        peers: list
      };
    }

    _emit(event) {
      const snap = this.getSnapshot();
      this.listeners.forEach((fn) => {
        try {
          fn(snap, event);
        } catch (_) {}
      });
    }

    /* =========================================================
       Public Quiz State Sync API
       ========================================================= */
    updateQuizState(partial, emitSubmitEvent = false) {
      this.quizState = { ...this.quizState, ...partial };
      this._initSelf();
      this._broadcastPresenceNow();

      if (emitSubmitEvent && partial.graded) {
        const evPayload = JSON.stringify({
          type: "submit",
          id: this.sessionId,
          name: this.getDisplayName(),
          score: this.quizState.score,
          done: this.quizState.done,
          total: this.quizState.total,
          ts: Date.now()
        });
        this._publishMqtt(this.eventTopic, evPayload, false);
        this._postBC({ channel: "ev", data: JSON.parse(evPayload) });
      }
      this._emit({ type: "update" });
    }

    /* =========================================================
       Start / Connection / Failover
       ========================================================= */
    start() {
      if (this.destroyed) return;
      // Ensure initialSyncDone flips true even if operating via BroadcastChannel before broker connects
      this.initialSyncTimer = setTimeout(() => {
        this.initialSyncDone = true;
      }, 1500);
      this._connectBroker();

      this.sweepInterval = setInterval(() => this._sweepStalePeers(), 5000);
      this.heartbeatInterval = setInterval(() => {
        if (!document.hidden) {
          this._broadcastPresenceNow();
        }
      }, HEARTBEAT_INTERVAL_MS);
      this.silentSyncInterval = setInterval(() => {
        if (!document.hidden) {
          this.silentSync();
        }
      }, SILENT_SYNC_INTERVAL_MS);
    }

    silentSync() {
      if (this.destroyed || navigator.onLine === false) return;
      if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
        this.reconnectNow();
        return;
      }
      this._broadcastPresenceNow();
      this._publishMqtt(
        this.eventTopic,
        JSON.stringify({ type: "who", from: this.sessionId, ts: Date.now() }),
        false
      );
      this._postBC({ channel: "ev", data: { type: "who", from: this.sessionId } });
    }

    reconnectNow() {
      this.retryCount = 0;
      this._teardownSocket();
      this._connectBroker();
    }

    _connectBroker() {
      if (this.destroyed) return;
      clearTimeout(this.reconnectTimeout);
      clearTimeout(this.connectTimeout);

      const broker = this.brokers[this.brokerIdx % this.brokers.length];
      this.status = this.retryCount === 0 ? "connecting" : "reconnecting";
      this.activeBrokerName = broker.name;
      this._emit({ type: "status" });

      let ws;
      try {
        ws = new WebSocket(broker.url, "mqtt");
        ws.binaryType = "arraybuffer";
      } catch (_) {
        this._scheduleFailover();
        return;
      }

      this.ws = ws;
      this.rxBuffer = new Uint8Array(0);

      this.connectTimeout = setTimeout(() => {
        if (this.ws === ws && !this.connected) {
          try {
            ws.close();
          } catch (_) {}
          this._scheduleFailover();
        }
      }, CONNECT_TIMEOUT_MS);

      ws.onopen = () => {
        if (this.ws !== ws) return;
        const connectPkt = buildConnectPacket({
          clientId: `tnls_${this.sessionId}_${randomHex(4).toLowerCase()}`,
          keepalive: KEEPALIVE_SEC,
          willTopic: `${this.presencePrefix}${this.sessionId}`,
          willMessage: "",
          willRetain: true,
          username: broker.username || "",
          password: broker.password || ""
        });
        try {
          ws.send(connectPkt);
        } catch (_) {
          this._scheduleFailover();
        }
      };

      ws.onmessage = (evt) => {
        if (this.ws !== ws) return;
        if (evt.data instanceof ArrayBuffer) {
          this._handleIncomingBytes(new Uint8Array(evt.data));
        }
      };

      ws.onerror = () => {
        if (this.ws !== ws) return;
        // onclose will trigger failover
      };

      ws.onclose = () => {
        if (this.ws !== ws) return;
        clearTimeout(this.connectTimeout);
        clearInterval(this.pingInterval);
        this.pingInterval = null;
        this.connected = false;
        if (!this.destroyed) {
          this._scheduleFailover();
        }
      };
    }

    _teardownSocket() {
      clearTimeout(this.connectTimeout);
      clearTimeout(this.reconnectTimeout);
      clearInterval(this.pingInterval);
      this.pingInterval = null;
      this.connected = false;
      if (this.ws) {
        const old = this.ws;
        this.ws = null;
        try {
          old.onopen = old.onmessage = old.onerror = old.onclose = null;
          old.close();
        } catch (_) {}
      }
    }

    _scheduleFailover() {
      if (this.destroyed) return;
      this._teardownSocket();
      this.retryCount++;
      this.brokerIdx = (this.brokerIdx + 1) % this.brokers.length;
      this.status = navigator.onLine === false ? "offline" : "reconnecting";
      this._emit({ type: "status" });

      const delay = Math.min(8000, 1200 * Math.pow(1.4, Math.min(this.retryCount - 1, 5)));
      this.reconnectTimeout = setTimeout(() => this._connectBroker(), delay);
    }

    /* =========================================================
       MQTT Binary Frame Parser
       ========================================================= */
    _handleIncomingBytes(chunk) {
      this.rxBuffer = this.rxBuffer.length ? concatBytes([this.rxBuffer, chunk]) : chunk;

      while (this.rxBuffer.length >= 2) {
        const headerByte = this.rxBuffer[0];
        let multiplier = 1;
        let remLength = 0;
        let idx = 1;
        let completeVarInt = false;

        while (idx < this.rxBuffer.length && idx <= 4) {
          const digit = this.rxBuffer[idx++];
          remLength += (digit & 0x7f) * multiplier;
          multiplier *= 128;
          if ((digit & 0x80) === 0) {
            completeVarInt = true;
            break;
          }
        }

        if (!completeVarInt) {
          if (idx > 4) this.rxBuffer = new Uint8Array(0);
          return;
        }

        const totalPacketLen = idx + remLength;
        if (this.rxBuffer.length < totalPacketLen) return;

        const body = this.rxBuffer.subarray(idx, totalPacketLen);
        this.rxBuffer = this.rxBuffer.subarray(totalPacketLen);
        this._dispatchPacket(headerByte, body);
      }
    }

    _dispatchPacket(headerByte, body) {
      const type = headerByte & 0xf0;
      this.lastPongAt = Date.now();

      if (type === 0x20) {
        // CONNACK
        const returnCode = body[1];
        if (returnCode === 0) {
          this._onMqttConnected();
        } else {
          this._scheduleFailover();
        }
      } else if (type === 0x30) {
        // PUBLISH
        const retainFlag = (headerByte & 0x01) === 1;
        const qos = (headerByte >> 1) & 0x03;
        if (body.length < 2) return;
        const topicLen = (body[0] << 8) | body[1];
        let pos = 2 + topicLen;
        if (pos > body.length) return;
        const topic = textDecoder.decode(body.subarray(2, pos));

        if (qos > 0) {
          if (pos + 2 > body.length) return;
          const pid = (body[pos] << 8) | body[pos + 1];
          pos += 2;
          if (qos === 1 && this.ws && this.ws.readyState === WebSocket.OPEN) {
            try {
              this.ws.send(buildPubAckPacket(pid));
            } catch (_) {}
          }
        }

        const payloadStr = pos < body.length ? textDecoder.decode(body.subarray(pos)) : "";
        this._onMqttMessage(topic, payloadStr, retainFlag);
      } else if (type === 0xd0) {
        // PINGRESP
        this.lastPongAt = Date.now();
      }
    }

    _onMqttConnected() {
      clearTimeout(this.connectTimeout);
      this.connected = true;
      this.retryCount = 0;
      this.status = "online";
      this.lastPongAt = Date.now();
      this.initialSyncDone = false;

      clearTimeout(this.initialSyncTimer);
      this.initialSyncTimer = setTimeout(() => {
        this.initialSyncDone = true;
      }, 1500);

      // Subscribe to room presence wildcard + live event stream
      const pid = (this.packetId = (this.packetId % 65000) + 1);
      this._sendRaw(buildSubscribePacket(pid, [`${this.presencePrefix}+`, this.eventTopic]));

      // Publish our own retained presence + ask existing peers to reply (clock-skew-proof sync)
      this._broadcastPresenceNow();
      this._publishMqtt(
        this.eventTopic,
        JSON.stringify({ type: "who", from: this.sessionId, ts: Date.now() }),
        false
      );

      clearInterval(this.pingInterval);
      this.pingInterval = setInterval(() => {
        if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
        if (Date.now() - this.lastPongAt > (KEEPALIVE_SEC + 10) * 1000) {
          this._scheduleFailover();
          return;
        }
        this._sendRaw(buildPingReqPacket());
      }, PING_INTERVAL_MS);

      this._emit({ type: "status" });
    }

    _sendRaw(bytes) {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        try {
          this.ws.send(bytes);
          return true;
        } catch (_) {}
      }
      return false;
    }

    _publishMqtt(topic, payloadStr, retain) {
      return this._sendRaw(buildPublishPacket(topic, payloadStr, retain));
    }

    _broadcastPresenceNow() {
      const payload = this._buildSelfPayload();
      const json = JSON.stringify(payload);
      this._publishMqtt(`${this.presencePrefix}${this.sessionId}`, json, true);
      this._postBC({ channel: "presence", data: payload });
    }

    /* =========================================================
       Incoming Messages & Peer State Management
       ========================================================= */
    _onMqttMessage(topic, payloadStr, retainFlag) {
      if (topic.startsWith(this.presencePrefix)) {
        const peerId = topic.slice(this.presencePrefix.length);
        if (!peerId || peerId === this.sessionId) return;

        if (!payloadStr) {
          this._handlePeerLeave(peerId);
          return;
        }

        try {
          const data = JSON.parse(payloadStr);
          if (!data || !data.id) return;

          // Filter out ancient zombie retained messages from past sessions
          if (retainFlag && typeof data.ts === "number") {
            const age = Date.now() - data.ts;
            if (age > ZOMBIE_CLEANUP_AGE_MS) {
              // Quietly sweep dead retained ghost older than 3 minutes
              this._publishMqtt(topic, "", true);
              return;
            }
            if (age > RETAINED_MAX_SKEW_MS) {
              return;
            }
          }

          this._upsertPeer(data, retainFlag);
        } catch (_) {}
        return;
      }

      if (topic === this.eventTopic && payloadStr) {
        try {
          const ev = JSON.parse(payloadStr);
          if (!ev || ev.from === this.sessionId || ev.id === this.sessionId) return;
          this._handleEventMessage(ev);
        } catch (_) {}
      }
    }

    _handleEventMessage(ev) {
      if (ev.type === "who") {
        // Reply with a tiny random jitter so rooms with many users don't burst at once
        const jitter = 60 + Math.floor(Math.random() * 240);
        setTimeout(() => {
          if (this.destroyed) return;
          if (this.connected) {
            this._broadcastPresenceNow();
          } else {
            this._postBC({ channel: "presence", data: this._buildSelfPayload() });
          }
        }, jitter);
      } else if (ev.type === "leave" && ev.id) {
        this._handlePeerLeave(ev.id);
      } else if (ev.type === "submit" && ev.id) {
        const label = ev.name || `Khách #${String(ev.id).slice(-4).toUpperCase()}`;
        this._emit({
          type: "peer_submit",
          peerName: label,
          score: ev.score
        });
      }
    }

    _upsertPeer(data, isRetained) {
      const peerId = data.id;
      const existed = this.peers.has(peerId);
      const prev = existed ? this.peers.get(peerId) : null;

      const peerObj = {
        id: peerId,
        code: data.code || String(peerId).slice(-4).toUpperCase(),
        name: String(data.name || `Khách #${String(peerId).slice(-4).toUpperCase()}`).slice(0, 28),
        device: String(data.device || "Thiết bị").slice(0, 28),
        deviceIcon: data.deviceIcon === "phone" ? "phone" : "desktop",
        q: Number(data.q) || 1,
        done: Number(data.done) || 0,
        total: Number(data.total) || 40,
        graded: !!data.graded,
        score: data.score !== undefined ? data.score : null,
        joinedAt: Number(data.joinedAt) || (prev ? prev.joinedAt : Date.now()),
        ts: Number(data.ts) || Date.now(),
        isSelf: false,
        receivedAtLocal: Date.now()
      };

      this.peers.set(peerId, peerObj);

      if (!existed) {
        const isLiveNewJoin = this.initialSyncDone && !isRetained;
        this.totalJoinsObserved++;

        if (isLiveNewJoin) {
          this._emit({
            type: "peer_join",
            peer: peerObj
          });
        } else {
          this._emit({ type: "update" });
        }
      } else {
        this._emit({ type: "update" });
      }
    }

    _handlePeerLeave(peerId) {
      const peer = this.peers.get(peerId);
      if (!peer || peer.isSelf) return;
      this.peers.delete(peerId);
      this._emit({ type: "peer_leave", peer });
    }

    _sweepStalePeers() {
      const now = Date.now();
      let changed = false;
      for (const [id, peer] of this.peers.entries()) {
        if (peer.isSelf) continue;
        if (now - peer.receivedAtLocal > PEER_TTL_MS) {
          this.peers.delete(id);
          changed = true;
        }
      }
      if (changed) {
        this._emit({ type: "update" });
      }
    }

    /* =========================================================
       Same-Device BroadcastChannel Bridge
       ========================================================= */
    _initBroadcastChannel() {
      if (typeof BroadcastChannel === "undefined") return;
      try {
        this.bc = new BroadcastChannel(`tnls_live_${this.roomId}`);
        this.bc.onmessage = (e) => {
          const msg = e.data;
          if (!msg || !msg.data || msg.data.id === this.sessionId) return;
          if (msg.channel === "presence") {
            this._upsertPeer(msg.data, false);
          } else if (msg.channel === "ev") {
            this._handleEventMessage(msg.data);
          }
        };
        this._postBC({ channel: "ev", data: { type: "who", from: this.sessionId } });
      } catch (_) {
        this.bc = null;
      }
    }

    _postBC(msg) {
      if (!this.bc) return;
      try {
        this.bc.postMessage(msg);
      } catch (_) {}
    }

    /* =========================================================
       Page Lifecycle (Clean instant leave + Mobile Resume)
       ========================================================= */
    _announceLeave() {
      if (this.destroyed) return;
      this._publishMqtt(`${this.presencePrefix}${this.sessionId}`, "", true);
      this._publishMqtt(
        this.eventTopic,
        JSON.stringify({ type: "leave", id: this.sessionId, ts: Date.now() }),
        false
      );
      this._postBC({ channel: "ev", data: { type: "leave", id: this.sessionId } });
      this._sendRaw(buildDisconnectPacket());
    }

    _bindLifecycle() {
      const handleLeave = () => {
        this._announceLeave();
      };
      window.addEventListener("pagehide", handleLeave);
      window.addEventListener("beforeunload", handleLeave);

      document.addEventListener("visibilitychange", () => {
        if (!document.hidden && !this.destroyed) {
          this.silentSync();
        }
      });

      window.addEventListener("focus", () => {
        if (!document.hidden && !this.destroyed) {
          this.silentSync();
        }
      });

      window.addEventListener("online", () => {
        if (!this.destroyed) {
          this.silentSync();
        }
      });

      window.addEventListener("offline", () => {
        this.status = "offline";
        this._emit({ type: "status" });
      });
    }
  }

  window.LivePresence = LivePresence;
})();
