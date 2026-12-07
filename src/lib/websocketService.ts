// /* eslint-disable @typescript-eslint/no-explicit-any */
import { useSocketEvent } from './../app/chats/_components/hooks/useSocket';
// // /lib/websocketService.ts
// // Client-side WebSocket with HARD protection against server spam

// type WSHandler = (payload: any) => void;

// class WSService {
//   // private base = "ws://bo-chat.space:3000";
//   // private base = typeof window !== 'undefined' && window.location.protocol === 'https:'
//   // ? "wss://bo-chat.space:4000"
//   // : "ws://bo-chat.space:4000";
    
//   private base =
//   typeof window !== "undefined" && window.location.protocol === "https:"
//     ? "wss://socket.bo-chat.space/ws"
//     : "ws://socket.bo-chat.space/ws";
 
//     // console.log("🟢 Base URL:", this.base);

//   private ws: WebSocket | null = null;
//   private handlers = new Set<WSHandler>();

//   /* ------------------ CONNECTION STATE ------------------ */
//   private lastUserId: string | null = null;
//   private shouldReconnect = true;
//   private isConnecting = false;

//   /* ------------------ RECONNECT ------------------ */
//   private reconnectMs = 1000;
//   private maxReconnectMs = 30000;

//   /* ------------------ PING ------------------ */
//   private pingIntervalId: number | null = null;

//   /* ------------------ ACTIVITY CONTROL ------------------ */
//   private lastActivityHash = "";
//   private lastActivityHandledAt = 0;
//   private ACTIVITY_THROTTLE_MS = 5000; // 🔥 مرة كل 5 ثواني فقط

//   /* ------------------ DEBUG ------------------ */
//   private debug = true;

//   private log(...args: any[]) {
//     if (!this.debug) return;
//     console.log("%c[WS]", "color:#D72229;font-weight:bold;", ...args);
//   }

//    /* ------------------ CONNECT ------------------ */
//   connect(userId: string) {
//     if (!userId) return;

//     // منع التكرار
//     if (
//       this.lastUserId === userId &&
//       this.ws &&
//       this.ws.readyState === WebSocket.OPEN
//     ) {
//       this.log("CONNECT skipped (already connected)");
//       return;
//     }

//     if (this.isConnecting) {
//       this.log("CONNECT skipped (connecting)");
//       return;
//     }

//     this.isConnecting = true;
//     this.shouldReconnect = true;
//     this.lastUserId = userId;

//     // const url = `${this.base}/?userid=${encodeURIComponent(userId)}`;
//     const url = `${this.base}?userid=${encodeURIComponent(this.lastUserId)}`;
//     // const url = `${this.base}?userid=${encodeURIComponent(this.lastUserId)}`;
//       this.log("CONNECT()", url);  // <-- هذا السطر موجود  !

//     this.open(url);
//   }

//   /* ------------------ OPEN ------------------ */
//   private open(url: string) {
//     try {
//       if (this.ws && this.ws.readyState !== WebSocket.CLOSED) {
//         try { this.ws.close(); } catch {}
//       }

//       this.ws = new WebSocket(url);

//       this.ws.addEventListener("open", () => {
//         this.log("SOCKET OPENED");
//         this.isConnecting = false;
//         this.reconnectMs = 1000;
//         this.startPing();
//       });

//       this.ws.addEventListener("message", (ev) => {
//         let parsed: any = ev.data;
//         try {
//           parsed = JSON.parse(ev.data);
//         } catch {
//           return;
//         }

//         this.handleMessage(parsed);
//       });

//       this.ws.addEventListener("close", (ev) => {
//         this.log("SOCKET CLOSED", ev.code, ev.reason);
//         this.isConnecting = false;
//         this.stopPing();

//         if (this.shouldReconnect) {
//           this.scheduleReconnect();
//         }
//       });

//       this.ws.addEventListener("error", (err) => {
//         this.log("SOCKET ERROR", err);
//       });

//     } catch (e) {
//       this.isConnecting = false;
//       this.scheduleReconnect();
//     }
//   }

//   /* ------------------ MESSAGE HANDLER ------------------ */
//   private handleMessage(parsed: any) {
//     // ❌ تجاهل أخطاء السيرفر
//     if (parsed?.status === "error") {
//       this.log("SERVER ERROR ignored", parsed.message);
//       return;
//     }

//     // 🔥 تحكم صارم في user-activity-update
//     if (parsed?.event === "user-activity-update") {
//       const now = Date.now();

//       // 1️⃣ throttle
//       if (now - this.lastActivityHandledAt < this.ACTIVITY_THROTTLE_MS) {
//         this.log("ACTIVITY throttled");
//         return;
//       }

//       // 2️⃣ normalize + dedupe
//       const users = Array.isArray(parsed.activeUsers)
//         ? [...parsed.activeUsers].sort()
//         : [];

//       const hash = JSON.stringify(users);

//       if (hash === this.lastActivityHash) {
//         this.log("ACTIVITY ignored (duplicate)");
//         return;
//       }

//       this.lastActivityHash = hash;
//       this.lastActivityHandledAt = now;

//       this.log("ACTIVITY accepted", users);
//     }

//     // ✅ مرّر الحدث لباقي التطبيق
//     this.handlers.forEach((handler) => {
//       try {
//         handler(parsed);
//       } catch (e) {
//         this.log("HANDLER ERROR", e);
//       }
//     });
//   }

//   /* ------------------ RECONNECT ------------------ */
//   private scheduleReconnect() {
//     if (this.ws && this.ws.readyState !== WebSocket.CLOSED) return;

//     this.log("RECONNECT scheduled in", this.reconnectMs, "ms");

//     setTimeout(() => {
//       this.reconnectMs = Math.min(
//         Math.floor(this.reconnectMs * 1.5),
//         this.maxReconnectMs
//       );

//       if (!this.lastUserId) return;

//       // const url = `${this.base}/?userid=${encodeURIComponent(this.lastUserId)}`;
//       const url = `${this.base}?userid=${encodeURIComponent(this.lastUserId)}`;
//       this.log("RECONNECT now");

//       this.open(url);
//     }, this.reconnectMs);
//   }

//   /* ------------------ SEND ------------------ */
//   send(payload: any) {
//     if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

//     const data =
//       typeof payload === "string"
//         ? payload
//         : JSON.stringify(payload);

//     this.ws.send(data);
//   }

//   /* ------------------ HANDLERS ------------------ */
//   addHandler(fn: WSHandler) {
//     this.handlers.add(fn);
//     return () => {
//       this.handlers.delete(fn);
//     };
//   }

//   /* ------------------ DISCONNECT ------------------ */
//   disconnect() {
//     this.log("DISCONNECT");

//     this.shouldReconnect = false;
//     this.isConnecting = false;

//     try { this.ws?.close(); } catch {}

//     this.ws = null;
//     this.handlers.clear();
//     this.stopPing();
//   }

//   /* ------------------ PING ------------------ */
//   private startPing() {
//     this.stopPing();

//     this.pingIntervalId = window.setInterval(() => {
//       if (this.ws?.readyState === WebSocket.OPEN) {
//         this.ws.send(JSON.stringify({ type: "ping" }));
//       }
//     }, 30000);
//   }

//   private stopPing() {
//     if (this.pingIntervalId) {
//       clearInterval(this.pingIntervalId);
//       this.pingIntervalId = null;
//     }
//   }

//   get socket() {
//     return this.ws;
//   }
//  }

// const wsService = new WSService();
// export default wsService;




// useSocketEvent


// /* eslint-disable @typescript-eslint/no-explicit-any */
// // /lib/websocketService.ts
// // WebSocket client: request/response (requestId) + broadcast events

// export type WSHandler = (msg: any) => void;
// export type WSError = { message: string; statusCode?: number };

// type Pending = {
//   resolve: (v: any) => void;
//   reject: (e: WSError) => void;
//   timer: ReturnType<typeof setTimeout>;
// };

// const DEFAULT_WS =
//   process.env.NEXT_PUBLIC_WS_URL || "wss://socket.bo-chat.space/ws";

// class WSService {
//   private base = DEFAULT_WS;
//   private ws: WebSocket | null = null;

//   private lastUserId: string | null = null;
//   private shouldReconnect = true;
//   private isConnecting = false;
//   private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
//   private reconnectMs = 1000;
//   private maxReconnectMs = 30000;
//   private pingId: number | null = null;

//   // raw handlers (receive every parsed message)
//   private handlers = new Set<WSHandler>();
//   // broadcast handlers by event name (receive msg.data)
//   private eventHandlers = new Map<string, Set<(data: any, msg: any) => void>>();
//   // connection status listeners
//   private statusHandlers = new Set<(connected: boolean) => void>();

//   private pending = new Map<string, Pending>();
//   private queue: string[] = [];
//   private seq = 0;

//   // ✅ سوكتات لسه في CONNECTING بننتظر فتحها عشان نقفلها بأمان
//   private pendingCloseSockets = new Set<WebSocket>();

//   private lastPresenceHash = "";
//   private debug = true;

//   private log(...a: any[]) {
//     if (this.debug) {
//       console.log("%c[WS]", "color:#D72229;font-weight:bold;", ...a);
//     }
//   }

//   /** ✅ لوج مع الـ call stack عشان نعرف مين اللي نادى */
//   private logWithStack(title: string) {
//     if (!this.debug) return;
//     const stack = new Error().stack
//       ?.split("\n")
//       .slice(1, 8)
//       .map((l) => l.trim())
//       .filter((l) => !l.includes("websocketService"))
//       .join("\n");
//     console.log(
//       `%c[WS] ⚠️ ${title}\n%c${stack}`,
//       "color:#F59E0B;font-weight:bold;font-size:11px;",
//       "color:#666;font-size:10px;"
//     );
//   }

//   get connected() {
//     return this.ws?.readyState === WebSocket.OPEN;
//   }

//   get socket() {
//     return this.ws;
//   }

//   /* ---------------- connect ---------------- */
//   connect(userId: string) {
//     if (!userId || typeof window === "undefined") return;

//     // ✅ نفس اليوزر ومتصل أو بيتصل → تجاهل
//     if (
//       this.lastUserId === userId &&
//       this.ws &&
//       (this.ws.readyState === WebSocket.OPEN ||
//         this.ws.readyState === WebSocket.CONNECTING)
//     ) {
//       this.log("connect() skipped (same user, already connecting/connected)", userId);
//       return;
//     }

//     // ✅ يوزر مختلف → اقفل القديم بأمان
//     if (this.lastUserId && this.lastUserId !== userId) {
//       this.log("connect() closing old socket (user changed)", this.lastUserId, "->", userId);
//       this.closeSocket();
//     }

//     if (this.isConnecting) {
//       this.log("connect() skipped (isConnecting=true)");
//       return;
//     }

//     this.shouldReconnect = true;
//     this.lastUserId = userId;
//     this.log("connect() proceeding for user:", userId);
//     this.open();
//   }

//   private url() {
//     return `${this.base}?userid=${encodeURIComponent(this.lastUserId || "")}`;
//   }

//   private open() {
//     if (typeof window === "undefined") return;
//     this.isConnecting = true;

//     try {
//       const targetUrl = this.url();
//       this.log("CONNECTING ->", targetUrl);

//       const ws = new WebSocket(targetUrl);
//       this.ws = ws;

//       ws.addEventListener("open", () => {
//         // ✅ لو ده مش السوكت الحالي، اقفله بصمت
//         if (this.ws !== ws) {
//           this.log("open: orphan socket, closing silently");
//           this.safeClose(ws);
//           return;
//         }
//         this.log("OPEN");
//         this.isConnecting = false;
//         this.reconnectMs = 1000;
//         this.startPing();
//         this.flushQueue();
//         this.statusHandlers.forEach((h) => h(true));
//       });

//       ws.addEventListener("message", (ev) => {
//         // ✅ تجاهل رسائل السوكتات القديمة
//         if (this.ws !== ws) return;
//         let parsed: any;
//         try {
//           parsed = JSON.parse(ev.data);
//         } catch {
//           return;
//         }
//         this.handleMessage(parsed);
//       });

//       ws.addEventListener("close", (ev) => {
//         // ✅ تجاهل إغلاق السوكتات القديمة
//         if (this.ws !== ws) {
//           this.log("close: orphan socket ignored", ev.code);
//           this.pendingCloseSockets.delete(ws);
//           return;
//         }
//         this.log("CLOSE", {
//           code: ev.code,
//           reason: ev.reason,
//           wasClean: ev.wasClean,
//         });
//         this.ws = null;
//         this.isConnecting = false;
//         this.stopPing();

//         this.rejectPending({
//           message: "WebSocket connection closed",
//           statusCode: 503,
//         });

//         this.statusHandlers.forEach((h) => h(false));
//         if (this.shouldReconnect) this.scheduleReconnect();
//       });

//       ws.addEventListener("error", (e) => {
//         if (this.ws !== ws) return;
//         this.log("ERROR", e);
//       });
//     } catch {
//       this.isConnecting = false;
//       this.rejectPending({
//         message: "Failed to initialize WebSocket",
//         statusCode: 503,
//       });
//       this.scheduleReconnect();
//     }
//   }

//   private scheduleReconnect() {
//     if (this.reconnectTimer || !this.lastUserId || !this.shouldReconnect) return;
//     const wait = this.reconnectMs;
//     this.reconnectMs = Math.min(Math.floor(wait * 1.5), this.maxReconnectMs);
//     this.log("RECONNECT scheduled in", wait, "ms");

//     this.reconnectTimer = setTimeout(() => {
//       this.reconnectTimer = null;
//       // ✅ متعملش reconnect لو فيه محاولة اتصال شغالة
//       if (this.shouldReconnect && !this.connected && !this.isConnecting) {
//         this.open();
//       }
//     }, wait);
//   }

//   private rejectPending(err: WSError) {
//     this.pending.forEach((p) => {
//       clearTimeout(p.timer);
//       p.reject(err);
//     });
//     this.pending.clear();
//   }

//   /* ---------------- incoming ---------------- */
//   private handleMessage(msg: any) {
//     // 1) رد على طلب: فيه requestId + success
//     if (msg && msg.requestId && "success" in msg) {
//       const p = this.pending.get(msg.requestId);
//       if (p) {
//         clearTimeout(p.timer);
//         this.pending.delete(msg.requestId);
//         if (msg.success) {
//           p.resolve(msg.response ?? {});
//         } else {
//           p.reject(msg.error || { message: "Unknown error", statusCode: 400 });
//         }
//       }
//       return;
//     }

//     if (msg?.event === "error") {
//       this.log("SERVER ERROR", msg.error ?? msg);
//     }

//     // 2) توحيد وتقليل تكرار أحداث الحضور
//     if (
//       msg?.event === "presence.update" ||
//       msg?.event === "user-activity-update"
//     ) {
//       const rawUsers = Array.isArray(msg.data?.activeUsers)
//         ? msg.data.activeUsers
//         : Array.isArray(msg.activeUsers)
//           ? msg.activeUsers
//           : [];

//       const users = [...rawUsers].map(String).sort();
//       const hash = JSON.stringify(users);
//       if (hash === this.lastPresenceHash) return;
//       this.lastPresenceHash = hash;

//       if (!msg.data || typeof msg.data !== "object") {
//         msg.data = { activeUsers: rawUsers };
//       } else if (
//         !Array.isArray(msg.data.activeUsers) &&
//         Array.isArray(msg.activeUsers)
//       ) {
//         msg.data.activeUsers = msg.activeUsers;
//       }
//     }

//     // 3) raw handlers
//     this.handlers.forEach((h) => {
//       try {
//         h(msg);
//       } catch (e) {
//         this.log("HANDLER ERROR", e);
//       }
//     });

//     // 4) broadcast handlers (مفيش requestId => بث من السيرفر)
//     if (msg?.event && !("success" in msg)) {
//       this.eventHandlers.get(msg.event)?.forEach((h) => {
//         try {
//           h(msg.data, msg);
//         } catch (e) {
//           this.log("EVENT HANDLER ERROR", e);
//         }
//       });
//     }
//   }

//   /* ---------------- outgoing ---------------- */
//   private rawSend(data: string) {
//     if (this.connected) {
//       this.ws!.send(data);
//     } else {
//       this.queue.push(data);
//     }
//   }

//   private flushQueue() {
//     if (!this.connected || this.queue.length === 0) return;
//     const q = this.queue;
//     this.queue = [];
//     q.forEach((d) => {
//       if (this.connected) this.ws!.send(d);
//     });
//   }

//   /** fire-and-forget (زي chat.typing) */
//   emit(event: string, payload: any = {}, extra: Record<string, any> = {}) {
//     this.rawSend(JSON.stringify({ event, payload, ...extra }));
//   }

//   /** طلب + استنى الرد. بيرجع response أو بيرمي { message, statusCode } */
//   request<T = any>(
//     event: string,
//     payload: any = {},
//     extra: Record<string, any> = {},
//     timeoutMs = 15000
//   ): Promise<T> {
//     const requestId = `${Date.now()}-${++this.seq}`;
//     return new Promise<T>((resolve, reject) => {
//       const timer = setTimeout(() => {
//         this.pending.delete(requestId);
//         reject({ message: `Timeout: ${event}`, statusCode: 408 });
//       }, timeoutMs);

//       this.pending.set(requestId, { resolve, reject, timer });
//       this.rawSend(JSON.stringify({ event, requestId, payload, ...extra }));
//     });
//   }

//   /* ---------------- subscriptions ---------------- */
//   addHandler(fn: WSHandler) {
//     this.handlers.add(fn);
//     return () => {
//       this.handlers.delete(fn);
//     };
//   }

//   on(event: string, fn: (data: any, msg: any) => void) {
//     if (!this.eventHandlers.has(event)) {
//       this.eventHandlers.set(event, new Set());
//     }
//     this.eventHandlers.get(event)!.add(fn);
//     return () => {
//       this.eventHandlers.get(event)?.delete(fn);
//     };
//   }

//   onStatus(fn: (connected: boolean) => void) {
//     this.statusHandlers.add(fn);
//     fn(this.connected);
//     return () => {
//       this.statusHandlers.delete(fn);
//     };
//   }

//   /* ---------------- ping / close ---------------- */

//   private startPing() {
//     this.stopPing();
//     this.pingId = window.setInterval(() => {
//       if (this.connected) {
//         this.ws!.send(JSON.stringify({ type: "ping" }));
//       }
//     }, 30000);
//   }

//   private stopPing() {
//     if (this.pingId) {
//       clearInterval(this.pingId);
//       this.pingId = null;
//     }
//   }

//   /**
//    * ✅ إغلاق آمن: لا نعمل close() على سوكت لسه CONNECTING
//    * ده سبب تحذير: WebSocket is closed before the connection is established
//    */
//   private safeClose(ws: WebSocket | null) {
//     if (!ws) return;
//     if (ws.readyState === WebSocket.CLOSED || ws.readyState === WebSocket.CLOSING)
//       return;

//     if (ws.readyState === WebSocket.OPEN) {
//       try {
//         ws.close();
//       } catch {}
//       return;
//     }

//     if (ws.readyState === WebSocket.CONNECTING) {
//       if (this.pendingCloseSockets.has(ws)) return;
//       this.pendingCloseSockets.add(ws);

//       const finalize = () => {
//         this.pendingCloseSockets.delete(ws);
//         if (ws.readyState === WebSocket.OPEN) {
//           try {
//             ws.close();
//           } catch {}
//         }
//       };

//       ws.addEventListener("open", finalize, { once: true });
//       ws.addEventListener("error", finalize, { once: true });

//       // احتياطي لو مفيش open ولا error (نادر)
//       setTimeout(() => {
//         if (this.pendingCloseSockets.has(ws)) {
//           this.pendingCloseSockets.delete(ws);
//           if (ws.readyState === WebSocket.OPEN) {
//             try {
//               ws.close();
//             } catch {}
//           }
//         }
//       }, 5000);
//     }
//   }

//   private closeSocket() {
//     this.stopPing();
//     if (this.reconnectTimer) {
//       clearTimeout(this.reconnectTimer);
//       this.reconnectTimer = null;
//     }
//     const ws = this.ws;
//     this.ws = null;
//     this.isConnecting = false;
//     this.safeClose(ws); // ✅ بدل try { this.ws?.close() } catch {}
//   }

//   disconnect() {
//     this.log("DISCONNECT");
//     // ✅ يطبع الـ stack trace عشان نعرف مين نادى disconnect
//     this.logWithStack("disconnect() called from:");

//     this.shouldReconnect = false;
//     this.closeSocket();
//     this.lastUserId = null;
//     this.lastPresenceHash = "";
//     this.queue = [];
//     this.rejectPending({ message: "Disconnected", statusCode: 0 });
//   }
// }

// const wsService = new WSService();
// export default wsService;


/* eslint-disable @typescript-eslint/no-explicit-any */
// /lib/websocketService.ts
// WebSocket client: request/response (requestId + index) + broadcast events + full debug logs

export type WSHandler = (msg: any) => void;
export type WSError = { message: string; statusCode?: number };

type Pending = {
  resolve: (v: any) => void;
  reject: (e: WSError) => void;
  timer: ReturnType<typeof setTimeout>;
  event: string;
  index: number;
  sentAt: number;
};

const DEFAULT_WS = "wss://sockettest.bo-chat.space/ws"
  // process.env.NEXT_PUBLIC_WS_URL || "wss://socket.bo-chat.space/ws";

class WSService {
  private base = DEFAULT_WS;
  private ws: WebSocket | null = null;

  private lastUserId: string | null = null;
  private shouldReconnect = true;
  private isConnecting = false;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectMs = 1000;
  private maxReconnectMs = 30000;
  private pingId: number | null = null;

  // raw handlers (receive every parsed message)
  private handlers = new Set<WSHandler>();
  // broadcast handlers by event name (receive msg.data)
  private eventHandlers = new Map<string, Set<(data: any, msg: any) => void>>();
  // connection status listeners
  private statusHandlers = new Set<(connected: boolean) => void>();

  private pending = new Map<string, Pending>();
  private queue: string[] = [];
  private seq = 0;
  private indexSeq = 0;

  // ✅ سوكتات لسه في CONNECTING بننتظر فتحها أو إغلاقها عشان ننضفها بأمان
  private pendingCloseSockets = new Set<WebSocket>();

  private lastPresenceHash = "";
  private debug = true;

  private log(...a: any[]) {
    if (this.debug) {
      console.log("%c[WS]", "color:#D72229;font-weight:bold;", ...a);
    }
  }

  private logOut(tag: string, rawJson: string) {
    if (!this.debug) return;
   if (rawJson.length > 2000) {
    console.log(`%c[WS OUT → ${tag}]`, "color:#16A34A;font-weight:bold;", `(payload ${Math.round(rawJson.length / 1024)} KB, not printed)`);
    return;
  }
    let obj: any = rawJson;
    try {
      obj = JSON.parse(rawJson);
    } catch {}
    console.log(
      `%c[WS OUT → ${tag}]`,
      "color:#16A34A;font-weight:bold;",
      obj,
      "\nRAW:",
      rawJson
    );
  }

  private logIn(tag: string, rawData: any, parsed?: any) {
    if (!this.debug) return;
    // console.log(
    //   `%c[WS IN ← ${tag}]`,
    //   "color:#2563EB;font-weight:bold;",
    //   parsed ?? rawData,
    //   "\nRAW:",
    //   rawData
    // );
      if (typeof rawData === 'string' && rawData.length > 2000) {
    console.log(`%c[WS IN ← ${tag}]`, "color:#2563EB;font-weight:bold;", `(${Math.round(rawData.length / 1024)} KB, not printed)`);
    return;
  }
  }

  /** ✅ لوج مع الـ call stack عشان نعرف مين اللي نادى */
  private logWithStack(title: string) {
    if (!this.debug) return;
    const stack = new Error().stack
      ?.split("\n")
      .slice(1, 8)
      .map((l) => l.trim())
      .filter((l) => !l.includes("websocketService"))
      .join("\n");
    console.log(
      `%c[WS] ⚠️ ${title}\n%c${stack}`,
      "color:#F59E0B;font-weight:bold;font-size:11px;",
      "color:#666;font-size:10px;"
    );
  }

  get connected() {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  get socket() {
    return this.ws;
  }

  /* ---------------- connect ---------------- */
  connect(userId: string) {
    if (!userId || typeof window === "undefined") {
      this.log("connect() ignored: missing userId or SSR", { userId });
      return;
    }

    // ✅ نفس اليوزر ومتصل أو بيتصل → تجاهل
    if (
      this.lastUserId === userId &&
      this.ws &&
      (this.ws.readyState === WebSocket.OPEN ||
        this.ws.readyState === WebSocket.CONNECTING)
    ) {
      this.log("connect() skipped (same user, already connecting/connected)", {
        userId,
        readyState: this.ws.readyState,
      });
      return;
    }

    // ✅ يوزر مختلف → اقفل القديم بأمان
    if (this.lastUserId && this.lastUserId !== userId) {
      this.log("connect() closing old socket (user changed)", {
        from: this.lastUserId,
        to: userId,
      });
      this.closeSocket();
    }

    if (this.isConnecting) {
      this.log("connect() skipped (isConnecting=true)");
      return;
    }

    this.shouldReconnect = true;
    this.lastUserId = userId;
    this.log("connect() proceeding for user:", userId);
    this.open();
  }

  private url() {
    return `${this.base}?userid=${encodeURIComponent(this.lastUserId || "")}`;
  }

  private open() {
    if (typeof window === "undefined") return;
    this.isConnecting = true;

    try {
      const targetUrl = this.url();
      this.log("CONNECTING ->", targetUrl);

      const ws = new WebSocket(targetUrl);
      this.ws = ws;

      ws.addEventListener("open", () => {
        // ✅ لو ده مش السوكت الحالي، اقفله بصمت
        if (this.ws !== ws) {
          this.log("open: orphan socket, closing silently");
          this.safeClose(ws);
          return;
        }
        this.log("OPEN", {
          url: targetUrl,
          queuedCount: this.queue.length,
          pendingCount: this.pending.size,
        });
        this.isConnecting = false;
        this.reconnectMs = 1000;
        this.startPing();
        this.flushQueue();
        this.statusHandlers.forEach((h) => h(true));
      });

      ws.addEventListener("message", (ev) => {
        // ✅ تجاهل رسائل السوكتات القديمة
        if (this.ws !== ws) {
          this.log("message: orphan socket ignored", ev.data);
          return;
        }
        let parsed: any;
        try {
          parsed = JSON.parse(ev.data);
        } catch (err) {
          this.logIn("NON-JSON", ev.data, err);
          return;
        }
        this.logIn(parsed?.event || "PARSED", ev.data, parsed);
        this.handleMessage(parsed);
      });

      ws.addEventListener("close", (ev) => {
        // ✅ تجاهل إغلاق السوكتات القديمة
        if (this.ws !== ws) {
          this.log("close: orphan socket ignored", {
            code: ev.code,
            reason: ev.reason,
          });
          this.pendingCloseSockets.delete(ws);
          return;
        }
        this.log("CLOSE", {
          code: ev.code,
          reason: ev.reason,
          wasClean: ev.wasClean,
          pendingCount: this.pending.size,
        });
        this.ws = null;
        this.isConnecting = false;
        this.stopPing();

        this.rejectPending({
          message: "WebSocket connection closed",
          statusCode: 503,
        });

        this.statusHandlers.forEach((h) => h(false));
        if (this.shouldReconnect) this.scheduleReconnect();
      });

      ws.addEventListener("error", (e) => {
        if (this.ws !== ws) return;
        this.log("ERROR", {
          readyState: ws.readyState,
          url: targetUrl,
          event: e,
        });
      });
    } catch (err) {
      this.isConnecting = false;
      this.log("OPEN EXCEPTION", err);
      this.rejectPending({
        message: "Failed to initialize WebSocket",
        statusCode: 503,
      });
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer || !this.lastUserId || !this.shouldReconnect) return;
    const wait = this.reconnectMs;
    this.reconnectMs = Math.min(Math.floor(wait * 1.5), this.maxReconnectMs);
    this.log("RECONNECT scheduled in", wait, "ms");

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.shouldReconnect && !this.connected && !this.isConnecting) {
        this.open();
      }
    }, wait);
  }

  private rejectPending(err: WSError) {
    this.log("rejectPending()", {
      count: this.pending.size,
      err,
      ids: Array.from(this.pending.keys()),
    });
    this.pending.forEach((p) => {
      clearTimeout(p.timer);
      p.reject(err);
    });
    this.pending.clear();
  }

  /* ---------------- incoming ---------------- */
  private handleMessage(msg: any) {
    // 1) رد على طلب: فيه requestId + success
    if (msg && msg.requestId && "success" in msg) {
      const p = this.pending.get(msg.requestId);
      const elapsedMs = p ? Date.now() - p.sentAt : null;

      this.log("MATCH RESPONSE", {
        requestId: msg.requestId,
        event: msg.event,
        index: msg.index,
        success: msg.success,
        foundPending: Boolean(p),
        elapsedMs,
        response: msg.response,
        error: msg.error,
      });

      if (p) {
        clearTimeout(p.timer);
        this.pending.delete(msg.requestId);
        if (msg.success) {
          p.resolve(msg.response ?? {});
        } else {
          p.reject(msg.error || { message: "Unknown error", statusCode: 400 });
        }
      } else {
        this.log("⚠️ Response received for unknown/expired requestId:", msg.requestId);
      }
      return;
    }

    if (msg?.event === "error") {
      this.log("SERVER ERROR", msg.error ?? msg);
    }

    // 2) توحيد وتقليل تكرار أحداث الحضور
    if (
      msg?.event === "presence.update" ||
      msg?.event === "user-activity-update"
    ) {
      const rawUsers = Array.isArray(msg.data?.activeUsers)
        ? msg.data.activeUsers
        : Array.isArray(msg.activeUsers)
          ? msg.activeUsers
          : [];

      const users = [...rawUsers].map(String).sort();
      const hash = JSON.stringify(users);
      if (hash === this.lastPresenceHash) {
        this.log("PRESENCE unchanged (skipped duplicate)", { event: msg.event });
        return;
      }
      this.lastPresenceHash = hash;

      if (!msg.data || typeof msg.data !== "object") {
        msg.data = { activeUsers: rawUsers };
      } else if (
        !Array.isArray(msg.data.activeUsers) &&
        Array.isArray(msg.activeUsers)
      ) {
        msg.data.activeUsers = msg.activeUsers;
      }
    }

    // 3) raw handlers
    this.handlers.forEach((h) => {
      try {
        h(msg);
      } catch (e) {
        this.log("HANDLER ERROR", e);
      }
    });

    // 4) broadcast handlers (مفيش requestId => بث من السيرفر)
    if (msg?.event && !("success" in msg)) {
      const listeners = this.eventHandlers.get(msg.event);
      this.log("BROADCAST", {
        event: msg.event,
        index: msg.index,
        listenersCount: listeners?.size ?? 0,
        data: msg.data,
      });
      listeners?.forEach((h) => {
        try {
          h(msg.data, msg);
        } catch (e) {
          this.log("EVENT HANDLER ERROR", e);
        }
      });
    }
  }

  /* ---------------- outgoing ---------------- */
  private rawSend(data: string, tag = "SEND") {
    if (this.connected) {
      this.logOut(`${tag} (SOCKET OPEN)`, data);
      this.ws!.send(data);
    } else {
      this.logOut(`${tag} (QUEUED - readyState=${this.ws?.readyState ?? "null"})`, data);
      this.queue.push(data);
    }
  }

  private flushQueue() {
    if (!this.connected || this.queue.length === 0) return;
    this.log("FLUSH QUEUE", { count: this.queue.length });
    const q = this.queue;
    this.queue = [];
    q.forEach((d) => {
      if (this.connected) {
        this.logOut("FLUSHED", d);
        this.ws!.send(d);
      }
    });
  }

  /** fire-and-forget (زي chat.typing) */
  emit(event: string, payload: any = {}, extra: Record<string, any> = {}) {
    const index =
      typeof extra.index === "number" ? extra.index : ++this.indexSeq;
    const envelope = {
      event,
      index,
      ...extra,
      payload,
    };
    this.rawSend(JSON.stringify(envelope), `EMIT:${event}`);
  }

  /** طلب + استنى الرد. بيرجع response أو بيرمي { message, statusCode } */
  request<T = any>(
    event: string,
    payload: any = {},
    extra: Record<string, any> = {},
    timeoutMs = 15000
  ): Promise<T> {
    const requestId = `${Date.now()}-${++this.seq}`;
    const index =
      typeof extra.index === "number" ? extra.index : ++this.indexSeq;
    const sentAt = Date.now();

    const envelope = {
      event,
      requestId,
      index,
      ...extra,
      payload,
    };

    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(requestId);
        const err: WSError = { message: `Timeout: ${event}`, statusCode: 408 };
        this.log("⏱️ TIMEOUT (408)", {
          event,
          requestId,
          index,
          waitedMs: Date.now() - sentAt,
          payload,
          stillConnected: this.connected,
        });
        reject(err);
      }, timeoutMs);

      this.pending.set(requestId, { resolve, reject, timer, event, index, sentAt });
      this.rawSend(JSON.stringify(envelope), `REQ:${event}#${index}`);
    });
  }

  /* ---------------- subscriptions ---------------- */
  addHandler(fn: WSHandler) {
    this.handlers.add(fn);
    return () => {
      this.handlers.delete(fn);
    };
  }

  on(event: string, fn: (data: any, msg: any) => void) {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(fn);
    return () => {
      this.eventHandlers.get(event)?.delete(fn);
    };
  }

  onStatus(fn: (connected: boolean) => void) {
    this.statusHandlers.add(fn);
    fn(this.connected);
    return () => {
      this.statusHandlers.delete(fn);
    };
  }

  /* ---------------- ping / close ---------------- */

  private startPing() {
    this.stopPing();
    this.pingId = window.setInterval(() => {
      if (this.connected) {
        const pingPayload = JSON.stringify({ type: "ping" });
        this.logOut("PING", pingPayload);
        this.ws!.send(pingPayload);
      }
    }, 30000);
  }

  private stopPing() {
    if (this.pingId) {
      clearInterval(this.pingId);
      this.pingId = null;
    }
  }

  /**
   * ✅ إغلاق آمن: لا نعمل close() على سوكت لسه CONNECTING
   * ده سبب تحذير: WebSocket is closed before the connection is established
   */
  private safeClose(ws: WebSocket | null) {
    if (!ws) return;
    if (ws.readyState === WebSocket.CLOSED || ws.readyState === WebSocket.CLOSING)
      return;

    if (ws.readyState === WebSocket.OPEN) {
      try {
        ws.close();
      } catch {}
      return;
    }

    if (ws.readyState === WebSocket.CONNECTING) {
      if (this.pendingCloseSockets.has(ws)) return;
      this.pendingCloseSockets.add(ws);

      let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

      const cleanup = () => {
        this.pendingCloseSockets.delete(ws);
        if (fallbackTimer) {
          clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
        ws.removeEventListener("open", finalize);
        ws.removeEventListener("error", finalize);
        ws.removeEventListener("close", cleanup);
      };

      const finalize = () => {
        const shouldCloseNow = ws.readyState === WebSocket.OPEN;
        cleanup();
        if (shouldCloseNow) {
          try {
            ws.close();
          } catch {}
        }
      };

      ws.addEventListener("open", finalize, { once: true });
      ws.addEventListener("error", finalize, { once: true });
      ws.addEventListener("close", cleanup, { once: true });

      fallbackTimer = setTimeout(cleanup, 5000);
    }
  }

  private closeSocket() {
    this.stopPing();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    const ws = this.ws;
    this.ws = null;
    this.isConnecting = false;
    this.safeClose(ws);
  }

  disconnect() {
    this.log("DISCONNECT");
    this.logWithStack("disconnect() called from:");

    this.shouldReconnect = false;
    this.closeSocket();
    this.lastUserId = null;
    this.lastPresenceHash = "";
    this.queue = [];
    this.rejectPending({ message: "Disconnected", statusCode: 0 });
  }
}

const wsService = new WSService();
export default wsService;