// // "use client";
// // import React, { useRef, useState } from "react";

// // interface VideoBubbleProps {
// //   src: string;
// //   poster?: string;
// //   radius?: number;
// //   buttonSize?: number;
// //   className?: string;
// //   style?: React.CSSProperties;
// // }

// // export default function VideoBubble({
// //   src,
// //   poster,
// //   radius = 18,
// //   buttonSize = 40,
// //   className = "",
// //   style = {},
// // }: VideoBubbleProps) {
// //   const videoRef = useRef<HTMLVideoElement>(null);
// //   const [isPlaying, setIsPlaying] = useState(false);

// //   const toggle = (e: React.MouseEvent) => {
// //     e.stopPropagation();
// //     const v = videoRef.current;
// //     if (!v) return;
// //     if (v.paused) {
// //       v.play().then(() => setIsPlaying(true)).catch(() => {});
// //     } else {
// //       v.pause();
// //       setIsPlaying(false);
// //     }
// //   };

// //   return (
// //     <div
// //       className={`relative ${className}`}
// //       style={{ ...style, borderRadius: radius, overflow: "hidden", position: "relative" }}
// //     >
// //       <video
// //         ref={videoRef}
// //         src={src}
// //         poster={poster}
// //         className="w-full h-full object-cover"
// //         style={{ borderRadius: radius, display: "block" }}
// //         muted
// //         playsInline
// //         preload="metadata"
// //         onClick={toggle}
// //         onPlay={() => setIsPlaying(true)}
// //         onPause={() => setIsPlaying(false)}
// //         onEnded={() => setIsPlaying(false)}
// //       />

// //       <button
// //         type="button"
// //         onClick={toggle}
// //         className="absolute z-20 flex items-center justify-center rounded-full shadow-lg transition-all hover:scale-105 active:scale-95"
// //         style={{
// //           width: buttonSize,
// //           height: buttonSize,
// //           background: "#D72229",
// //           top: "50%",
// //           left: "50%",
// //           transform: "translate(-50%, -50%)",
// //         }}
// //       >
// //         {isPlaying ? (
// //           <div className="flex items-center gap-[4px]">
// //             <span
// //               className="bg-white rounded-full"
// //               style={{ width: buttonSize * 0.08, height: buttonSize * 0.35 }}
// //             />
// //             <span
// //               className="bg-white rounded-full"
// //               style={{ width: buttonSize * 0.08, height: buttonSize * 0.35 }}
// //             />
// //           </div>
// //         ) : (
// //           <svg
// //             width={buttonSize * 0.35}
// //             height={buttonSize * 0.4}
// //             viewBox="0 0 20 22"
// //             fill="none"
// //             style={{ marginLeft: 3 }}
// //           >
// //             <path d="M2 2L18 11L2 20V2Z" fill="white" stroke="white" strokeWidth="2" strokeLinejoin="round" />
// //           </svg>
// //         )}
// //       </button>
// //     </div>
// //   );
// // }


// "use client";
// import React, { useRef, useState } from "react";

// interface VideoBubbleProps {
//   src: string;
//   poster?: string;
//   radius?: number;
//   buttonSize?: number;
//   className?: string;
//   style?: React.CSSProperties;
// }

// export default function VideoBubble({
//   src,
//   poster,
//   radius = 18,
//   buttonSize = 40,
//   className = "",
//   style = {},
// }: VideoBubbleProps) {
//   const videoRef = useRef<HTMLVideoElement>(null);
//   const [isPlaying, setIsPlaying] = useState(false);

//   const toggle = (e: React.MouseEvent) => {
//     e.stopPropagation();
//     const v = videoRef.current;
//     if (!v) return;
//     if (v.paused) {
//       v.play().then(() => setIsPlaying(true)).catch(() => {});
//     } else {
//       v.pause();
//       setIsPlaying(false);
//     }
//   };

//   return (
//     <div
//       className={`relative ${className}`}
//       style={{ ...style, borderRadius: radius, overflow: "hidden", position: "relative" }}
//     >
//       <video
//         ref={videoRef}
//         src={src}
//         poster={poster}
//         className="w-full h-full object-cover"
//         style={{ borderRadius: radius, display: "block" }}
//         muted
//         playsInline
//         preload="metadata"
//         onClick={toggle}
//         onPlay={() => setIsPlaying(true)}
//         onPause={() => setIsPlaying(false)}
//         onEnded={() => setIsPlaying(false)}
//       />

//       <button
//         type="button"
//         onClick={toggle}
//         className="absolute z-20 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
//         style={{
//           width: buttonSize,
//           height: buttonSize,
//           background: "transparent",
//           border: "none",
//           padding: 0,
//           cursor: "pointer",
//           top: "50%",
//           left: "50%",
//           transform: "translate(-50%, -50%)",
//         }}
//       >
//         {isPlaying ? (
//           // 🟢 الفيديو شغال → Frame.svg (دايرة حمرا + || شفافين)
//           <img
//             src="/imgs/Frame.svg"
//             alt="إيقاف مؤقت"
//             style={{
//               width: "100%",
//               height: "100%",
//               objectFit: "contain",
//               display: "block",
//               pointerEvents: "none",
//             }}
//           />
//         ) : (
//           // 🔴 الفيديو واقف → دايرة حمرا + مثلث تشغيل أبيض
//           <div
//             style={{
//               width: "100%",
//               height: "100%",
//               borderRadius: "50%",
//               background: "#D72229",
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//             }}
//           >
//             <svg
//               width={buttonSize * 0.35}
//               height={buttonSize * 0.4}
//               viewBox="0 0 20 22"
//               fill="none"
//               style={{ marginLeft: 3 }}
//             >
//               <path
//                 d="M2 2L18 11L2 20V2Z"
//                 fill="white"
//                 stroke="white"
//                 strokeWidth="2"
//                 strokeLinejoin="round"
//               />
//             </svg>
//           </div>
//         )}
//       </button>
//     </div>
//   );
// }


"use client";
import React, { useId, useRef, useState } from "react";

interface VideoBubbleProps {
  src: string;
  poster?: string;
  radius?: number;
  buttonSize?: number;
  className?: string;
  style?: React.CSSProperties;
}

export default function VideoBubble({
  src,
  poster,
  radius = 18,
  buttonSize = 40,
  className = "",
  style = {},
}: VideoBubbleProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const maskId = useId(); // ✅ unique لكل instance

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div
      className={`relative ${className}`}
      style={{ ...style, borderRadius: radius, overflow: "hidden", position: "relative" }}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        className="w-full h-full object-cover"
        style={{ borderRadius: radius, display: "block" }}
        muted
        playsInline
        preload="metadata"
        onClick={toggle}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      <button
        type="button"
        onClick={toggle}
        className="absolute z-20 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
        style={{
          width: buttonSize,
          height: buttonSize,
          background: "transparent",
          border: "none",
          padding: 0,
          cursor: "pointer",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
        }}
      >
        {isPlaying ? (
          // 🟢 شغال → دايرة حمرا + خطين || شفافين (الفيديو باين من خلالهم)
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 58 58"
            style={{ display: "block" }}
          >
            <defs>
              <mask id={maskId}>
                {/* كل حاجة بيضا = ظاهرة */}
                <rect width="58" height="58" fill="white" />
                {/* الخطين أسود = مفرّغين (شفافين) */}
                <rect x="21" y="18" width="5.5" height="22" rx="2.75" fill="black" />
                <rect x="31.5" y="18" width="5.5" height="22" rx="2.75" fill="black" />
              </mask>
            </defs>
            <circle cx="29" cy="29" r="29" fill="#D72229" mask={`url(#${maskId})`} />
          </svg>
        ) : (
          // 🔴 واقف → دايرة حمرا + مثلث ▶ أبيض
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 58 58"
            style={{ display: "block" }}
          >
            <circle cx="29" cy="29" r="29" fill="#D72229" />
            <path
              d="M23 17L41 29L23 41V17Z"
              fill="white"
              stroke="white"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>
    </div>
  );
}