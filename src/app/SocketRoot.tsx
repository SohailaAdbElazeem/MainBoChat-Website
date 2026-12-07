// // src/app/SocketRoot.tsx  (Server Component)
// import { cookies } from "next/headers";
// import { SocketProvider } from "./chats/_components/hooks/useSocket";

// function getUserIdFromToken(token?: string): string | null {
//   if (!token) return null;
//   try {
//     const payload = token.split(".")[1];
//     const json = Buffer.from(payload, "base64url").toString("utf8");
//     const data = JSON.parse(json);
//     return data.userid ?? data.userId ?? data.id ?? null;
//   } catch {
//     return null;
//   }
// }

// export default async function SocketRoot({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   const cookieStore = await cookies();
//   const token = cookieStore.get(process.env.AUTH_COOKIE_NAME || "bochat_token")?.value;
//   const userId = getUserIdFromToken(token);

//   return <SocketProvider userId={userId}>{children}</SocketProvider>;
// }


"use client";
// src/app/SocketRoot.tsx
import { useAuth } from "@/hooks/useAuth";
import { SocketProvider } from "./chats/_components/hooks/useSocket";

export default function SocketRoot({ children }: { children: React.ReactNode }) {
  const { userId } = useAuth();
  return <SocketProvider userId={userId}>{children}</SocketProvider>;
}