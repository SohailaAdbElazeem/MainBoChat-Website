"use client";
// src/app/SocketRoot.tsx
import { useAuth } from "@/hooks/useAuth";
import { SocketProvider } from "./chats/_components/hooks/useSocket";

export default function SocketRoot({ children }: { children: React.ReactNode }) {
  const { userId } = useAuth();
  return <SocketProvider userId={userId}>{children}</SocketProvider>;
}