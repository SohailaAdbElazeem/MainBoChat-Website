const ALLOWED_HOSTS = [
  "bo-chat.space",
  "bo-chat.cfd",
  "lh3.googleusercontent.com",
  "ui-avatars.com",
];

export async function GET(req: Request) {
  const url = new URL(req.url).searchParams.get("url");
  if (!url) return new Response("Missing url", { status: 400 });

  const target = new URL(url);
  if (target.protocol !== "https:" || !ALLOWED_HOSTS.includes(target.hostname)) {
    return new Response("Host not allowed", { status: 403 });
  }

  const res = await fetch(target, { redirect: "error" });
  const type = res.headers.get("content-type") || "";
 
if (!res.ok || !type.startsWith("image/") || type.includes("svg")) {
  return new Response("Failed to load image", { status: 502 });
}

return new Response(res.body, {
  headers: { "Content-Type": type, "X-Content-Type-Options": "nosniff" },
});
}