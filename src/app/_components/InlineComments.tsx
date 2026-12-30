/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import Loader from "@/components/Loader";

 
type Props = {
  comments: any[];
  loading: boolean;
  isQuestion: boolean;
  language: string;
  myUserId?: string;
  isPostOwner: boolean;
  markingId: string | null;
  commentText: string;
  setCommentText: (v: string) => void;
  onSubmitComment: () => void;
  replyToId: string | null;
  setReplyToId: (v: string | null) => void;
  replyText: string;
  setReplyText: (v: string) => void;
  onSubmitReply: (id: string) => void;
  onLike: (id: string) => void;
  onMark: (id: string) => void;
  onDelete: (id: string) => void;
  onReport: (id: string) => void;
  onBlock: (userId: string) => void;
  timeAgo: (date?: string) => string;
  t: Record<string, string>;
  postUserHandle?: string;
};

const isMarked = (c: any) => !!c.isCorrect;

 const getUser = (c: any) => {
  const u =
    c.userdata || c.user || c.userinfo || c.commenter ||
    (typeof c.userid === "object" ? c.userid : null) || {};
  return {
    id: typeof c.userid === "object" ? c.userid?._id : c.userid,
    name: c.name || u.name || c.username || u.username || "مستخدم",
    username: String(c.username || u.username || "").replaceAll(" ", ""),
    img: c.userimg || u.userimg || u.img || "/imgs/user.png",
  };
};

export default function InlineComments(p: Props) {
  const [showAll, setShowAll] = useState(false);
  const [openReplies, setOpenReplies] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const ar = p.language === "ar";

  // الإجابة المختارة تظهر الأول
  const sorted = [...p.comments].sort((a, b) => Number(isMarked(b)) - Number(isMarked(a)));
  const visible = showAll ? sorted : sorted.slice(0, 1);

  const likeButton = (c: any) => {
    const liked = !!c.isReacted;
    return (
      <button onClick={() => p.onLike(c._id)} aria-label="like">
        <img
          src={liked ? "/imgs/heart-active.svg" : "/imgs/heart.svg"}
          alt=""
          className="w-[18px] h-[18px]"
        />
      </button>
    );
  };

  const header = (c: any) => (
    <div className="flex items-start justify-between gap-2">
      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="flex items-center gap-1 font-semibold text-[15px]">
            {getUser(c).name}
            {c.vip && <img src="/imgs/vip.svg" alt="vip" className="w-4 h-4" />}
          </span>
          {isMarked(c) && (
            <span className="flex items-center gap-1 text-[12px] font-semibold text-[#D72229]">
              {p.isQuestion ? (ar ? "أفضل إجابة" : "Best answer") : ar ? "تعليق مميز" : "Top comment"}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="8" r="6" />
                <path d="M8.5 13 7 22l5-3 5 3-1.5-9" />
              </svg>
            </span>
          )}
        </div>
        {getUser(c).username && (
          <p className="text-[11px] text-black/40">
            <bdi dir="ltr">@{getUser(c).username}</bdi>
          </p>
        )}
      </div>

      <div className="flex items-center gap-1 text-xs text-black/40">
        <span>{p.timeAgo(c.createdAt)}</span>
        <button
          onClick={() => setMenuId(menuId === c._id ? null : c._id)}
          aria-label="menu"
          className="p-1"
        >
          <img src="/imgs/dots.svg" alt="" className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  const menu = (c: any) => {
    if (menuId !== c._id) return null;
    const mine = getUser(c).id === p.myUserId;
    const items = [
      p.isPostOwner && {
        label: isMarked(c) ? p.t.unmark : p.t.markAnswer,
        run: () => p.onMark(c._id),
        disabled: p.markingId === c._id,
      },
      mine && { label: p.t.delete, run: () => p.onDelete(c._id) },
      !mine && { label: p.t.report, run: () => p.onReport(c._id) },
      !mine && { label: p.t.block, run: () => p.onBlock(getUser(c).id) },
    ].filter(Boolean) as { label: string; run: () => void; disabled?: boolean }[];

    return (
      <div className="absolute end-0 top-7 z-20 min-w-[150px] rounded-[16px] bg-white p-1 shadow-lg">
        {items.map((item) => (
          <button
            key={item.label}
            disabled={item.disabled}
            onClick={() => {
              item.run();
              setMenuId(null);
            }}
            className="block w-full rounded-[12px] px-3 py-2 text-start text-sm hover:bg-black/5 disabled:opacity-50"
          >
            {item.label}
          </button>
        ))}
      </div>
    );
  };

 
const inputRow = (
  value: string,
  onChange: (v: string) => void,
  onSend: () => void,
  placeholder: string,
  button: string,
  replyHandle?: string
) => {
  const showFakePlaceholder = !value && !!replyHandle;
  return (
     <div
  className="mt-2 flex items-center p-1"
  style={{
    // width: 325,
    // height: 30,
    borderTopRightRadius: 23,
    borderBottomRightRadius: 23,
    background:
      "linear-gradient(270deg, #F2F2F4 34.62%, rgba(242, 242, 244, 0) 100%)",
  }}
>
      <div className="relative min-w-0 flex-1">
        {showFakePlaceholder && (
          <span
            dir="rtl"
            className="pointer-events-none absolute inset-y-0 start-3 flex items-center gap-1"
            style={{
              fontFamily: "Cairo",
              fontWeight: 600,
              fontSize: "14px",
              lineHeight: "100%",
              textAlign: "right",
            }}
          >
            <span style={{ color: "#B4B4B9" }}>
              {ar ? "رد على" : "Reply to"}
            </span>
            <span style={{ color: "#D72229" , fontSize: "12px",}}>@{replyHandle}</span>
          </span>
        )}
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSend()}
          placeholder={showFakePlaceholder ? "" : placeholder}
          className="w-full bg-transparent px-3 py-2 text-sm outline-none"
        />
      </div>
    
            <button
        onClick={onSend}
        aria-label={button}
        className="flex shrink-0 items-center justify-center"
        style={{
          width: 35,
          height: 35,
          borderRadius: 18.5,
          background: "#F2F2F4",
          opacity: 1,
        }}
      >
        <img
          src={value.trim() ? "/imgs/sendBtn.svg" : "/imgs/send.svg"}
          alt={button}
          style={{
            width: 16,
            height: 16,
            opacity: 1,
          }}
        />
      </button>
    </div>
  );
};
  return (
 
<section
  data-no-capture
  className="px-5 py-4 text-start"
  style={{
    fontFamily: "Cairo",
    position: "relative",
    background:
      "linear-gradient(180deg, #F6F6F6 59%, rgba(246, 246, 246, 0.15) 100%)",
  }}
>
  {/* الخط الفاصل بتدرج لوني */}
  <div
    aria-hidden
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      width: 329,
      height: 0,
      border: "1px solid transparent",
      borderImageSource:
        "linear-gradient(90deg, rgba(180, 180, 185, 0.25) 30.29%, rgba(180, 180, 185, 0) 100%)",
      borderImageSlice: 1,
    }}
  />
      {p.loading && p.comments.length === 0 && <Loader />}
      {!p.loading && p.comments.length === 0 && (
        <p className="text-center text-sm text-black/50 py-3">
          {p.isQuestion ? p.t.beFirstAnswer : p.t.beFirstComment}
        </p>
      )}

      {visible.map((c) => {
        const replies: any[] = c.replies || [];
        const likes = c.reactsCount || 0;

        return (
          <div key={c._id} className="flex gap-3 mb-3">
            {/* عمود الصورة + خط الربط */}
            <div className="flex w-[44px] shrink-0 flex-col items-center">
              <img
                src={getUser(c).img}
                alt=""
                className={`h-[44px] w-[44px] rounded-full object-cover ${c.vip ? "ring-2 ring-[#C58B52]" : ""}`}
              />
              {replies.length > 0 && (
                <>
                  <span className="w-px flex-1 bg-[#C58B52]" />
                  <img
                    src={getUser(replies[0]).img}
                    alt=""
                    className="h-[20px] w-[20px] rounded-full object-cover"
                  />
                </>
              )}
            </div>

            <div className="relative min-w-0 flex-1">
              {header(c)}
              {menu(c)}
              <p className="mt-1 whitespace-pre-wrap break-words text-[13px] leading-6 text-start">
                <bdi>{c.content}</bdi>
              </p>

              <div className="mt-2 flex items-center gap-3">
                {likeButton(c)}
                <button
                  onClick={() => {
                    p.setReplyText("");
                    p.setReplyToId(p.replyToId === c._id ? null : c._id);
                  }}
                  aria-label={p.t.reply}
                >
                  <img src="/imgs/comment.svg" alt="" className="w-[18px] h-[18px]" />
                </button>
              </div>

              <button
                onClick={() => setOpenReplies(openReplies === c._id ? null : c._id)}
                className="mt-2 flex gap-3 text-[12px] text-black/40"
              >
                <span>{likes} {ar ? "لايك" : "likes"}</span>
                <span aria-hidden>.</span>
                <span>{replies.length} {ar ? "تعليق" : "replies"}</span>
              </button>

              {openReplies === c._id &&
                replies.map((r) => (
                  <div key={r._id} className="mt-3 flex gap-2">
                    <img src={getUser(r).img} alt="" className="h-8 w-8 rounded-full object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold">{getUser(r).name}</p>
                      <p className="text-[12px] leading-5 text-start"><bdi>{r.content}</bdi></p>
                    </div>
                    {likeButton(r)}
                  </div>
                ))}
 
                {p.replyToId === c._id &&
                    inputRow(
                        p.replyText,
                        p.setReplyText,
                        () => p.onSubmitReply(c._id),
                        p.t.replyTo.replace("{name}", getUser(c).name),
                        p.t.send,
                        getUser(c).username
                    )}
            </div>
          </div>
        );
      })}

      {sorted.length > 1 && (
        <button onClick={() => setShowAll(!showAll)} className="text-[12px] font-semibold text-[#D72229]">
          {showAll
            ? p.t.hide
            : p.isQuestion
            ? ar ? `عرض كل الإجابات (${sorted.length})` : `View all answers (${sorted.length})`
            : ar ? `عرض كل التعليقات (${sorted.length})` : `View all comments (${sorted.length})`}
        </button>
      )}
 

{inputRow(
  p.commentText,
  p.setCommentText,
  p.onSubmitComment,
  p.isQuestion ? p.t.writeAnswer : ar ? "اكتب تعليقك هنا" : "Write a comment",
  p.t.publish,
  p.postUserHandle
)}
    </section>
  );
}