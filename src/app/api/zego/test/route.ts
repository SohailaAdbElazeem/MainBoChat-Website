 
// src/app/api/zego/test/route.ts
import { NextResponse } from 'next/server';
// @ts-ignore
import { generateToken04 } from '@/lib/zego/zegoServerAssistant';

export async function GET() {
  const appIdRaw = process.env.NEXT_PUBLIC_ZEGO_APP_ID;
  const secretRaw = process.env.ZEGO_SERVER_SECRET;

   const appId = appIdRaw ? Number(appIdRaw.trim()) : null;
  const secret = secretRaw ? secretRaw.trim() : '';

  const len = secret.length;
  const isValid = len === 32 || len === 64;

  let tokenSample: string | null = null;
  let tokenError: string | null = null;

  try {
    if (appId && secret && isValid) {
       tokenSample = generateToken04(
        appId,
        'test_user_123',
        secret,
        3600,
        ''
      );
    } else if (!isValid) {
      tokenError = `طول الـ Secret غير صحيح (${len}). المطلوب 32 أو 64 حرفاً.`;
    }
  } catch (e: any) {
    tokenError = e.message || 'فشل توليد التوكن';
  }

  return NextResponse.json({
    appId: appId ? `موجود (${appId})` : '❌ غير موجود أو غير صالح',
    secretExists: !!secretRaw,
    secretLength: len,
    expectedLength: '32 أو 64',
    isValid,
    tokenGenerated: !!tokenSample,
    tokenPrefix: tokenSample ? tokenSample.slice(0, 15) + '...' : null,
    tokenLength: tokenSample ? tokenSample.length : 0,
    tokenError,
  });
}