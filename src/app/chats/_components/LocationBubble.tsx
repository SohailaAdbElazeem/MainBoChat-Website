"use client";
import React, { useEffect, useState } from "react";

const LOCATION_RE =
  /^https:\/\/www\.google\.com\/maps\?q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/;

export const parseLocation = (text?: string | null) => {
  const m = text?.trim().match(LOCATION_RE);
  return m ? { latitude: parseFloat(m[1]), longitude: parseFloat(m[2]) } : null;
};

export const getLocation = (m: any) => {
  if (!m) return null;
  if (m.type === "location") {
    const src = m.location ?? m.loc ?? m.coords ?? m;
    const lat = Number(src.lat ?? src.latitude);
    const lng = Number(src.lng ?? src.lon ?? src.longitude);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return { latitude: lat, longitude: lng };
    }
    return parseLocation(m.message);
  }
  if (m.type === "text" || !m.type) return parseLocation(m.message);
  return null;
};

type Props = { latitude: number; longitude: number; time: string };

const Z = 16;
const W = 220;
const H = 180;

// إحداثيات -> بكسل عالمي (بدون تقريب)
const toWorldPx = (lat: number, lng: number) => {
  const n = 2 ** Z;
  const x = ((lng + 180) / 360) * n * 256;
  const latRad = (lat * Math.PI) / 180;
  const y =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) *
    n *
    256;
  return { x, y };
};

// كاش لموقع المستخدم عشان ما نطلبوش مع كل رسالة
let cachedMe: { lat: number; lng: number } | null = null;
let mePromise: Promise<{ lat: number; lng: number } | null> | null = null;

const getMyPosition = () => {
  if (cachedMe) return Promise.resolve(cachedMe);
  if (mePromise) return mePromise;
  mePromise = new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      return resolve(null);
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        cachedMe = { lat: p.coords.latitude, lng: p.coords.longitude };
        resolve(cachedMe);
      },
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  });
  return mePromise;
};

export default function LocationBubble({ latitude, longitude, time }: Props) {
  const [me, setMe] = useState<{ lat: number; lng: number } | null>(cachedMe);

  useEffect(() => {
    let alive = true;
    getMyPosition().then((p) => alive && setMe(p));
    return () => {
      alive = false;
    };
  }, []);

  // مركز الخريطة = الدبوس الأحمر، مزحزح عشان يبقى يمين/فوق زي الصورة
  const pin = toWorldPx(latitude, longitude);
  const PIN_X = W * 0.74; // مكان الدبوس الأفقي داخل الكارت
  const PIN_Y = H * 0.5; // مكان طرف الدبوس السفلي
  const originX = pin.x - PIN_X;
  const originY = pin.y - PIN_Y;

  // التايلز اللي بتغطي الكارت
  const tx0 = Math.floor(originX / 256);
  const ty0 = Math.floor(originY / 256);
  const tx1 = Math.floor((originX + W) / 256);
  const ty1 = Math.floor((originY + H) / 256);
  const tiles: { x: number; y: number }[] = [];
  for (let y = ty0; y <= ty1; y++)
    for (let x = tx0; x <= tx1; x++) tiles.push({ x, y });

  // النقطة الخضراء (موقعي) لو جوه حدود الكارت
  let dot: { x: number; y: number } | null = null;
  if (me) {
    const w = toWorldPx(me.lat, me.lng);
    const x = w.x - originX;
    const y = w.y - originY;
    if (x > 8 && x < W - 8 && y > 8 && y < H - 8) dot = { x, y };
  }

  return (
    <a
      href={`https://www.google.com/maps?q=${latitude},${longitude}`}
      target="_blank"
      rel="noopener noreferrer"
      className="relative block overflow-hidden"
      style={{
        width: W,
        height: H,
        borderRadius: 25,
        background: "#E5E3DF",
        boxShadow: "0 0 0 3px #F3F5FF",
      }}
    >
      {/* الخريطة */}
      <div className="absolute inset-0" style={{ pointerEvents: "none" }}>
        {tiles.map(({ x, y }) => (
          <img
            key={`${x}-${y}`}
            src={`https://tile.openstreetmap.org/${Z}/${x}/${y}.png`}
            alt=""
            draggable={false}
            style={{
              position: "absolute",
              left: x * 256 - originX,
              top: y * 256 - originY,
              width: 256,
              height: 256,
              filter: "grayscale(1) contrast(0.9) brightness(1.08)",
            }}
          />
        ))}
      </div>

      {/* النقطة الخضراء */}
      {dot && (
        <div
          className="absolute"
          style={{
            left: dot.x - 14,
            top: dot.y - 14,
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: "rgba(34,197,94,0.22)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#22C55E",
              border: "2px solid #fff",
              boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
            }}
          />
        </div>
      )}

      {/* الدبوس الأحمر */}
      <svg
        width="32"
        height="42"
        viewBox="0 0 24 32"
        fill="none"
        className="absolute"
        style={{
          left: PIN_X - 16,
          top: PIN_Y - 42,
          filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.3))",
        }}
      >
        <path
          d="M12 0C5.4 0 0 5.3 0 11.8 0 20.6 12 32 12 32s12-11.4 12-20.2C24 5.3 18.6 0 12 0z"
          fill="#D72229"
        />
        <circle cx="12" cy="11.5" r="4.5" fill="#fff" />
      </svg>

      {/* التدرّج + الوقت */}
      <div
        className="absolute bottom-0 left-0 right-0 flex items-end justify-start px-4 pb-2"
        style={{
          height: 70,
          background:
            "linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0.35) 55%, transparent)",
        }}
      >
        <span
          style={{
            fontFamily: "Cairo, sans-serif",
            fontSize: 12,
            color: "#fff",
          }}
        >
          {time}
        </span>
      </div>
    </a>
  );
}