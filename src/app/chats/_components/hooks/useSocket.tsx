"use client";
// src/app/chats/_components/hooks/useSocket.tsx
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import wsService from "@/lib/websocketService";

type SocketCtx = {
  connected: boolean;
//   request: <T = any>(event: string, payload?: any, extra?: Record<string, any>) => Promise<T>;
request: <T = any>(event: string, payload?: any, extra?: Record<string, any>, timeoutMs?: number) => Promise<T>;
  emit: (event: string, payload?: any, extra?: Record<string, any>) => void;
};

const Ctx = createContext<SocketCtx | null>(null);

// export function SocketProvider({
//   userId,
//   children,
// }: {
//   userId: string | null | undefined;
//   children: React.ReactNode;
// }) {
//   const [connected, setConnected] = useState(false);

//   useEffect(() => {
//     if (!userId) return;
//     wsService.connect(userId);
//     const off = wsService.onStatus(setConnected);
//     return () => {
//       off();
//     };
//   }, [userId]);
import { useAuth } from "@/hooks/useAuth";    

export function SocketProvider({
  userId,
  children,
}: {
  userId: string | null | undefined;
  children: React.ReactNode;
}) {
  const [connected, setConnected] = useState(false);
  const { userId: authUserId } = useAuth();
  const effectiveUserId = userId || authUserId;

  useEffect(() => {
    console.log("SocketProvider userId =", { fromLayout: userId, fromAuth: authUserId });
    if (!effectiveUserId) return;
    wsService.connect(effectiveUserId);
    const off = wsService.onStatus(setConnected);
    return () => {
      off();
    };
  }, [effectiveUserId]);
 
const request = useCallback(
  <T = any,>(event: string, payload?: any, extra?: Record<string, any>, timeoutMs?: number) =>
    wsService.request<T>(event, payload, extra, timeoutMs),
  []
);

  const emit = useCallback(
    (event: string, payload?: any, extra?: Record<string, any>) =>
      wsService.emit(event, payload, extra),
    []
  );

  return <Ctx.Provider value={{ connected, request, emit }}>{children}</Ctx.Provider>;
}

export function useSocket() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSocket must be used inside <SocketProvider>");
  return c;
}

/** اشتراك في حدث بث من السيرفر (data فقط) */
export function useSocketEvent(event: string, handler: (data: any, msg: any) => void) {
  useEffect(() => wsService.on(event, handler), [event, handler]);
}