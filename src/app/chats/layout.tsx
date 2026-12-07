// src/app/chats/layout.tsx  (Server Component)
import { cookies } from "next/headers";
import { SocketProvider } from "./_components/hooks/useSocket";

function getUserIdFromToken(token?: string): string | null {
  if (!token) return null;
  try {
    const payload = token.split(".")[1];
    const json = Buffer.from(payload, "base64url").toString("utf8");
    const data = JSON.parse(json);
    return data.userid ?? data.userId ?? data.id ?? null;
  } catch {
    return null;
  }
}

export default async function ChatsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies(); // Next 15: async
  const token = cookieStore.get(process.env.AUTH_COOKIE_NAME || "bochat_token")?.value;
  const userId = getUserIdFromToken(token);

  return <SocketProvider userId={userId}>{children}</SocketProvider>;
}