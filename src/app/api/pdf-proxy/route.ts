const ALLOWED_HOSTS = ['bo-chat.cfd', 'bo-chat.space'];

export async function GET(req: Request) {
  const url = new URL(req.url).searchParams.get('url');

  let target: URL;
  try {
    target = new URL(url ?? '');
  } catch {
    return new Response('Bad url', { status: 400 });
  }

  // نسمح بملفات السيرفر بتاعنا بس
  if (
    target.protocol !== 'https:' ||
    !ALLOWED_HOSTS.includes(target.hostname) ||
    !target.pathname.startsWith('/media/')
  ) {
    return new Response('Not allowed', { status: 403 });
  }

  const res = await fetch(target, { cache: 'no-store', redirect: 'error' });
  if (!res.ok) return new Response('Fetch failed', { status: res.status });

  return new Response(res.body, {
    headers: { 'Content-Type': 'application/pdf' },
  });
}