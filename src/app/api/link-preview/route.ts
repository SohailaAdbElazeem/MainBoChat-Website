import { lookup } from "dns/promises";

const isPrivate = (ip: string) => {
  if (ip.includes(":")) return !/^[23]/.test(ip);
  const [a, b] = ip.split(".").map(Number);
  return a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
};

// بيمنع إن حد يستخدم الـ route للوصول لشبكة السيرفر الداخلية
async function safeFetch(link: string) {
  let url = new URL(link);
  for (let i = 0; i < 4; i++) {
    if (!["http:", "https:"].includes(url.protocol) || url.port) throw new Error("blocked");
    const ips = await lookup(url.hostname, { all: true });
    if (ips.some((x) => isPrivate(x.address))) throw new Error("blocked");
    // const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(5000) });
    const res = await fetch(url, {
  redirect: "manual",
  signal: AbortSignal.timeout(5000),
  headers: { "User-Agent": "Mozilla/5.0 (compatible; LinkPreview/1.0)" },
});
    const next = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && next) {
      url = new URL(next, url);
      continue;
    }
    if (!res.ok) throw new Error("failed");
    return { res, url };
  }
  throw new Error("too many redirects");
}

async function readLimited(res: Response, max: number) {
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = res.body!.getReader();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      await reader.cancel();
      throw new Error("too large");
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

const decode = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;/g, "'").replace(/&amp;/g, "&");

export async function GET(req: Request) {
  const link = new URL(req.url).searchParams.get("url");
  if (!link) return new Response("Missing url", { status: 400 });

  try {
    const { res, url } = await safeFetch(link);
    const html = (await readLimited(res, 2_000_000)).toString("utf8");
    const tags = html.match(/<meta[^>]*>/gi) || [];
    const meta = (name: string) => {
    //   const tag = tags.find((t) => new RegExp(`(property|name)=["']${name}["']`, "i").test(t));
    const tag = tags.find((t) => new RegExp(`(property|name|itemprop)=["']${name}["']`, "i").test(t));
    //   return decode(tag?.match(/content=(["'])(.*?)\1/i)?.[2] || "");
    return decode(tag?.match(/content=(["'])([\s\S]*?)\1/i)?.[2] || "").trim();
    };

    let image = "";
    try {
    //   const src = meta("og:image");
    const src = meta("og:image") || meta("twitter:image") || meta("image");
      if (src) {
        const img = await safeFetch(new URL(src, url).href);
        const type = img.res.headers.get("content-type") || "";
        if (/^image\/(jpeg|png|webp|gif)/.test(type)) {
          const data = await readLimited(img.res, 2_000_000);
          image = `data:${type};base64,${data.toString("base64")}`;
        }
      }
    } catch {}

    return Response.json({
      title: meta("og:title") || decode(html.match(/<title[^>]*>([^<]*)/i)?.[1] || ""),
      description: meta("og:description") || meta("description"),
      image,
    });
  } catch {
    return new Response("Preview failed", { status: 502 });
  }
}