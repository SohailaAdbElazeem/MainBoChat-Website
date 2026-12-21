// export const TypingBubble = ({ mine }: { mine: boolean }) => {
//   const bubbleStyle: React.CSSProperties = {
//     alignSelf: mine ? "flex-end" : "flex-start",
//     maxWidth: "60%",
//     borderRadius: 25,
//     background: mine ? "#F3F5FF" : "#F3F5FF",
//     fontSize: 13,
//     color: "#333",
//     display: "inline-flex",
//     alignItems: "center",
//     gap: 8,
//     marginTop: 2,
//   };

//   return (
//     <div style={bubbleStyle}>
//       <div className="w-[90px] h-[50px] flex items-center justify-center gap-1">
//         <span className="typing-dot" style={{ animationDelay: "0ms" }} />
//         <span className="typing-dot" style={{ animationDelay: "200ms" }} />
//         <span className="typing-dot" style={{ animationDelay: "400ms" }} />
//         <span className="typing-dot" style={{ animationDelay: "600ms" }} />
//       </div>
//       <style jsx>{`
//         .typing-dot {
//           width: 10px;
//           height: 10px;
//           border-radius: 50%;
//           background: #D72229;
//           display: inline-block;
//           animation: dot-bounce 1s infinite;
//         }
//         @keyframes dot-bounce {
//           0% { transform: translateY(0); }
//           50% { transform: translateY(-8px); }
//           100% { transform: translateY(0); }
//         }
//       `}</style>
//     </div>
//   );
// };


// ///////////////////
'use client';

export const TypingBubble = ({
  mine = false,
  avatar,
}: {
  mine?: boolean;
  avatar?: string;
}) => {
  const bg = mine ? '#D72229' : '#F3F5FF';

  return (
    <div
      className="flex items-center gap-2"
      style={{ alignSelf: mine ? 'flex-start' : 'flex-end', width: 'fit-content' }}
    >
      {/* الفقاعة */}
      <div
        dir="ltr"
        className="relative flex items-center justify-center"
        style={{ background: bg, borderRadius: 30, width: 110, height: 62, gap: 6 }}
      >
        <div
          style={{
            position: 'absolute',
            width: 15,
            height: 15,
            top: '50%',
            [mine ? 'right' : 'left']: -4,
            transform: 'translateY(-50%) rotate(45deg)',
            borderRadius: 3,
            background: bg,
          }}
        />
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="typing-dot" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>

      {/* الصورة */}
      {!mine && (
        <img
          src={avatar || '/imgs/user.png'}
          alt="avatar"
          className="w-[40px] h-[40px] rounded-full object-cover flex-shrink-0"
          onError={(e) => ((e.target as HTMLImageElement).src = '/imgs/user.png')}
        />
      )}
    </div>
  );
};