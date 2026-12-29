// app/api/active-users/route.ts
export const runtime = "nodejs";
export const revalidate = 1800; 

const DEFAULT_ACTIVE_USERS_ID =process.env.ACTIVE_USERS_ID || "6882a4be584078fa6a133783";

export async function GET() {
   const token = process.env.ACTIVE_USERS_TOKEN;
  if (!token) {
    console.error("[active-users] Missing ACTIVE_USERS_TOKEN");
    console.log("TOKEN:", token);
    return new Response(
      JSON.stringify({ error: "Missing ACTIVE_USERS_TOKEN" }),
      { status: 500, headers: { "content-type": "application/json" } }
    );
  }

  const endpoint = `https://bo-chat.space/activeusers/${DEFAULT_ACTIVE_USERS_ID}`;

  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), 10_000);

  try {
    const res = await fetch(endpoint, {
      method: "GET",
       headers: { Authorization: `Bearer ${token}` },
      signal: ctrl.signal,
       cache: "no-store",
      next: { revalidate: 1800 },
    });

    const text = await res.text();
    if (!res.ok) {
       console.error(
        "[active-users] Upstream error",
        res.status,
        text?.slice(0, 500)
      );
       return new Response(
        JSON.stringify({
          error: "Upstream error",
          status: res.status,
          upstreamBody: safeJsonTry(text),
        }),
        {
          status: res.status,
          headers: { "content-type": "application/json" },
        }
      );
    }

     return new Response(text, {
      headers: { "content-type": "application/json" },
    });
  } catch (err: unknown) {
  console.error("[active-users] Request failed:", err instanceof Error ? err.message : err);
  const isAbort = err instanceof Error && err.name === "AbortError";
  return new Response(
    JSON.stringify({
      error: isAbort ? "Upstream timeout" : "Request failed",
      detail: err instanceof Error ? err.message : String(err),
    }),
    { status: 500, headers: { "content-type": "application/json" } }
  );
}finally {
    clearTimeout(to);
  }
}

function safeJsonTry(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
