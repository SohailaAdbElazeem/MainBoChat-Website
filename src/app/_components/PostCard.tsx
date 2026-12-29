 /* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
"use client";

import { Post } from "@/types/types";
import Link from "next/link";
import { useState, useRef, useEffect, useLayoutEffect } from "react";
import toast from "react-hot-toast";
import FollowButton from "../profile/_components/FollowButton";
import Loader from "@/components/Loader";
import { useLoginModal } from "@/contexts/LoginModalContext";
import { useTranslation } from "@/contexts/TranslationContext";
import { toPng } from "html-to-image";

// ============================================================
// 1. كائن الترجمات (كامل)
// ============================================================
const translations = {
  ar: {
    // عام
    reels: "الريلز",
    comments: "تقول ايه",
    answers: "الإجابات",
    noAnswers: "مافيش اجابات لسه",
    beFirstAnswer: "ماحدش جاوب لسه… خليك أنت أول واحد يكسر الصمت",
    noComments: "مافيش ردود لسه",
    beFirstComment: "ماحدش رد لسه خليك أنت أول واحد يكسر الصمت",
    addAnswer: "أضف إجابة",
    writeAnswer: "اكتب إجابتك هنا",
    publish: "نشر",
    send: "إرسال",
    more: "المزيد",
    hide: "إخفاء",
    
    // البطاقة المخفية
    hiddenTitle: "تم الاخفاء",
    hiddenDesc1: "بنساعدك إنك تتحكم في المحتوى اللي بيظهر لك",
    hiddenDesc2: "تم إخفاء هذه الفضفضة من موجزك بناءً على تفضيلاتك.",
    undo: "تراجع",
    report: "ابلاغ",
    reportPost: "إبلاغ عن المنشور",
    dontShow: "لا اريد مشاهدة هذا",
    
    // المشاركة (Share)
    sharePost: "شيرها فضفضة",
    sharePlaceholder: "اكتب هذا المحتوى الذي تريد مشاركته",
    shareInMessage: "شيرها في رسالة",
    noFollowers: "لا يوجد متابعون لعرضهم",
    share: "شيرها",
    sharing: "جاري الشير...",
    shareSuccess: "تم إرسال الرسائل إلى {count} متابع",
    shareTextRequired: "يرجى كتابة نص للمشاركة",
    shareFollowerRequired: "يرجى اختيار متابع واحد على الأقل",
    shareError: "حدث خطأ أثناء الإرسال",
    
    // الإعجابات (Likes)
    likesTitle: "تكات الاعجاب بالفضفضة",
    likesBy: "اعجابات بواسطة",
    noLikes: "لا يوجد إعجابات",
    
    // قائمة التعليقات (Comment Menu)
    delete: "حذف",
    unmark: "الغاء التحديد",
    markAnswer: "اختار الاجابة",
    reply: "رد",
    block: "حجب",
    replyTo: "الرد على {name}",
    
    // الوقت
    moment: "منذ لحظات",
    minute: "دقيقة",
    minutes: "دقائق",
    hour: "ساعة",
    hours: "ساعات",
    day: "يوم",
    days: "أيام",
    month: "شهر",
    months: "أشهر",
    ago: "منذ",
    
    // رسائل الـ Toast والأخطاء
    reportSuccess: "تم إرسال البلاغ بنجاح ✅",
    reportError: "حصل خطأ أثناء إرسال البلاغ",
    deleteCommentSuccess: "تم حذف التعليق ✅",
    deleteCommentError: "حدث خطأ أثناء حذف التعليق",
    markSuccess: "تم تحديث حالة الإجابة ✅",
    markError: "حدث خطأ أثناء تحديد الإجابة",
    blockUserSuccess: "تم حجب المستخدم",
    blockUserError: "فشل حجب المستخدم",
    replySent: "تم إرسال الرد",
    loadFollowersError: "فشل في تحميل المتابعين",
    notPostOwner: "أنت لست صاحب هذا المنشور",
    notCommentOwner: "هذا التعليق ليس لك",
    likeError: "حدث خطأ أثناء الإعجاب",
    commentAdded: "تم إضافة التعليق",
    commentError: "حدث خطأ أثناء إرسال التعليق",

    editPost: "تعديل الوصف",
    deletePost: "حذف البوست",
    confirmDelete: "متأكدة إنك عاوز  تحذف البوست؟",
    save: "حفظ",
    cancel: "إلغاء",
    editSuccess: "تم تعديل البوست",
    editError: "حصل خطأ أثناء التعديل",
    deleteSuccess: "تم حذف البوست",
    deleteError: "حصل خطأ أثناء الحذف",
    // الاتجاه
    dir: "rtl",
  },
  en: {
    // General
    reels: "Reels",
    comments: "Say What?",
    answers: "Answers",
    noAnswers: "No answers yet",
    beFirstAnswer: "No one has answered yet... Be the first to break the silence",
    noComments: "No comments yet",
    beFirstComment: "No one has replied yet... Be the first to break the silence",
    addAnswer: "Add an answer",
    writeAnswer: "Write your answer here",
    publish: "Publish",
    send: "Send",
    more: "More",
    hide: "Hide",
    
    // Hidden Card
    hiddenTitle: "Hidden",
    hiddenDesc1: "We help you control the content you see",
    hiddenDesc2: "This post has been hidden from your feed based on your preferences.",
    undo: "Undo",
    report: "Report",
    reportPost: "Report post",
    dontShow: "I don't want to see this",
    
    // Share
    sharePost: "Share this post",
    sharePlaceholder: "Write the content you want to share",
    shareInMessage: "Share in a message",
    noFollowers: "No followers to display",
    share: "Share",
    sharing: "Sharing...",
    shareSuccess: "Messages sent to {count} followers",
    shareTextRequired: "Please write a text to share",
    shareFollowerRequired: "Please select at least one follower",
    shareError: "Error while sending",
    
    // Likes
    likesTitle: "Likes",
    likesBy: "Liked by",
    noLikes: "No likes yet",
    
    // Comment Menu
    delete: "Delete",
    unmark: "Unmark",
    markAnswer: "Mark as answer",
    reply: "Reply",
    block: "Block",
    replyTo: "Reply to {name}",
    
    // Time
    moment: "just now",
    minute: "minute",
    minutes: "minutes",
    hour: "hour",
    hours: "hours",
    day: "day",
    days: "days",
    month: "month",
    months: "months",
    ago: "ago",
    
    // Toast & Error Messages
    reportSuccess: "Report sent successfully ✅",
    reportError: "Error while reporting",
    deleteCommentSuccess: "Comment deleted ✅",
    deleteCommentError: "Error deleting comment",
    markSuccess: "Answer status updated ✅",
    markError: "Error while marking answer",
    blockUserSuccess: "User blocked",
    blockUserError: "Failed to block user",
    replySent: "Reply sent",
    loadFollowersError: "Failed to load followers",
    notPostOwner: "You are not the owner of this post",
    notCommentOwner: "This comment is not yours",
    likeError: "An error occurred while liking",
    commentAdded: "Comment added",
    commentError: "Error sending comment",

    editPost: "Edit description",
    deletePost: "Delete post",
    confirmDelete: "Are you sure you want to delete this post?",
    save: "Save",
    cancel: "Cancel",
    editSuccess: "Post updated",
    editError: "Failed to update post",
    deleteSuccess: "Post deleted",
    deleteError: "Failed to delete post",

    dir: "ltr",
  },
};

// ============================================================
// 2. دوال مساعدة (Helper functions)
// ============================================================
function parseDateFlexible(dateStr?: string | null): Date | null {
  if (!dateStr) return null;
  const s = String(dateStr).trim();
  if (!s || s.toLowerCase().includes("invalid")) return null;
  if (/^\d+$/.test(s)) {
    const d = new Date(Number(s));
    if (!isNaN(d.getTime())) return d;
  }
  const d = new Date(s.replace(" ", "T"));
  if (!isNaN(d.getTime())) return d;
  return null;
}

const rankColor = (rank: number) => {
  if (rank <= 3) return "#A86B2D";    
  if (rank <= 20) return "#D72229";  
  return "#000000";                  
};

//  function PostText({ text, uiLang, hasImage }: { text: string; uiLang: string; hasImage: boolean }) {
function PostText({ text, uiLang, hasImage, maxLines }: { text: string; uiLang: string; hasImage: boolean; maxLines?: number }) {
  const [translated, setTranslated] = useState("");
  const [showTranslated, setShowTranslated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState<string | null>(null);
  const ref = useRef<HTMLParagraphElement>(null);

  const shown = showTranslated ? translated : text;
  const isAr = /[\u0600-\u06FF]/.test(shown);
  // const lines = !hasImage ? 3 : isAr ? 1 : 2;
  const lines = maxLines ?? (!hasImage ? 3 : isAr ? 1 : 2);
  const more = isAr ? "شوف الباقي" : "See more";

  useLayoutEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;

    const measure = () => {
      const box = el.cloneNode(false) as HTMLElement;
      box.style.visibility = "hidden";
      parent.appendChild(box);
      box.textContent = "ا";
      const max = box.offsetHeight * lines + 2; 
      const fits = (value: string) => {
        box.textContent = value;
        return box.offsetHeight <= max;
      };

      if (fits(shown)) setCut(null);
      else {
        let low = 0;
        let high = shown.length;
        while (low < high) {
          const mid = Math.ceil((low + high) / 2);
          if (fits(`${shown.slice(0, mid)}... ${more}`)) low = mid;
          else high = mid - 1;
        }
        setCut(shown.slice(0, low).trimEnd());
      }
      box.remove();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(parent);
    document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, [shown, lines, more]);

  const toggleTranslate = async () => {
    if (showTranslated || translated) return setShowTranslated(!showTranslated);
    setLoading(true);
    try {
      const res = await fetch("https://bo-chat.space/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, to: isAr ? "en" : "ar" }),
      });
      if (!res.ok) throw new Error("Translation failed");
      const data = await res.json();
      const result = data.translatedText || data.text;
      if (result) {
        setTranslated(result);
        setShowTranslated(true);
      }
    } catch (err) {
      console.error("TRANSLATE ERROR:", err);
      toast.error(uiLang === "en" ? "Translation failed" : "حصل خطأ أثناء الترجمة");
    } finally {
      setLoading(false);
    }
  };

  const label = loading
    ? uiLang === "en" ? "Translating..." : "جاري الترجمة..."
    : showTranslated
    ? uiLang === "en" ? "Show original text" : "شوف الكلام الأصلي"
    : uiLang === "en" ? "Translate" : "ترجمة هذا";

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="w-full text-start font-semibold" style={{ fontFamily: "Cairo" }}>
      <div>
        <p
          ref={ref}
          className={`whitespace-pre-wrap break-words text-black/90 leading-[1.8] ${
            hasImage ? "text-[13px]" : "text-[16px]"
          }`}
        >
          {open || cut === null ? shown : `${cut}...`}
          {cut !== null && (
            <button onClick={() => setOpen(!open)} className="ms-1 font-semibold text-[#D72229]">
              {open ? (isAr ? "إخفاء" : "Hide") : more}
            </button>
          )}
        </p>
      </div>

      <button
        onClick={toggleTranslate}
        disabled={loading}
        className="flex items-center gap-1 mt-1 text-[12px] text-[#D72229]"
      >
        <img src="/imgs/translateText.svg" alt="" className="w-[10] h-[10]" />
        {label}
      </button>
    </div>
  );
} 

const LINK_REGEX = /(https?:\/\/|www\.)[^\s]+/i;

 function LinkCard({ url }: { url: string }) {
  const [data, setData] = useState({ title: "", description: "", image: "" });

  useEffect(() => {
    fetch(`/api/link-preview?url=${encodeURIComponent(url)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => json && setData(json))
      .catch(() => {});
  }, [url]);

  const domain = new URL(url).hostname.replace(/\.$/, "");

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex ms-6 h-[136px] overflow-hidden rounded-s-[24px] bg-[#D72229]"
      style={{ fontFamily: "Cairo" }}
    >
      {data.image && (
        <div className="relative w-[45%] shrink-0">
          <img src={data.image} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-y-0 end-0 w-2/3 ltr:bg-gradient-to-l rtl:bg-gradient-to-r from-[#D72229] to-transparent" />
        </div>
      )}
      <div className="flex-1 min-w-0 ps-1 pe-4 pt-2 text-start">
        <p className="text-[9px] text-white truncate"><bdi>{domain}</bdi></p>
        <p className="text-[13px] font-semibold leading-[1.7] text-white line-clamp-2">
          <bdi>{data.title || domain}</bdi>
        </p>
        <p className="mt-1 text-[10px] leading-[1.6] text-black line-clamp-2">
          {/* <bdi>{data.description}</bdi> */}
        <bdi>{data.description || url}</bdi>
        </p>
      </div>
    </a>
  );
}

const SHARE_API = process.env.NEXT_PUBLIC_SHARE_API || "https://bo-chat.space";
// ============================================================
// 3. المكون الرئيسي
// ============================================================
export default function PostCard({ post }: { post: Post }) {
  const { openLoginModal } = useLoginModal();
  const { language } = useTranslation();
  const t = translations[language];

  // ------ دوال الوقت المعتمدة على الترجمة (داخل المكون) ------
  const timeAgo = (dateStr?: string) => {
  const d = parseDateFlexible(dateStr);
  if (!d) return t.moment;
  const sec = (Date.now() - d.getTime()) / 1000;
  const units = [
    [31536000, "y", "سنة", "سنتين", "سنوات"],
    [2592000, "mo", "شهر", "شهرين", "أشهر"],
    [604800, "w", "أسبوع", "أسبوعين", "أسابيع"],
    [86400, "d", "يوم", "يومين", "أيام"],
    [3600, "h", "ساعة", "ساعتين", "ساعات"],
    [60, "m", "دقيقة", "دقيقتين", "دقائق"],
  ] as const;
  const unit = units.find(([size]) => sec >= size);
  if (!unit) return t.moment;
  const [size, short, one, two, many] = unit;
  const n = Math.floor(sec / size);
  if (language === "en") return `${n}${short} ago`;
  if (n === 1) return `منذ ${one}`;
  if (n === 2) return `منذ ${two}`;
  return `منذ ${n} ${n <= 10 ? many : one}`;
};

  // ------ باقي الـ States والـ Hooks ------
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [dislikeCount, setDislikeCount] = useState<number>((post as any).dislikes?.length ?? 0);
  const [likeCount, setLikeCount] = useState(
    Array.isArray(post.likes) ? post.likes.length : 0
  );
  const [expanded, setExpanded] = useState(false);
  const [isLongText, setIsLongText] = useState(false);

const textRef = useRef<HTMLDivElement>(null);
const cardRef = useRef<HTMLElement>(null);
const [savedText, setSavedText] = useState<string | null>(null);
const content: any = savedText ?? post.content;
const rawText: string =
  savedText ??
  (post as any).originalContent ??
  (typeof post.content === "string" ? post.content : "");
const [isEditing, setIsEditing] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const commentCount = Array.isArray(post.comments) ? post.comments.length : 0;
  const sharesCount =
    (Array.isArray(post.shares) && post.shares.length) ||
    (typeof post.shareCount === "number" && post.shareCount) ||
    0;
  const userName = post?.name || "مستخدم";
  const userHandle = (post?.username || "").toString().replaceAll(" ", "");
  const firstImage =
    Array.isArray(post.image) && post.image.length > 0 ? post.image[0] : null;
  const imgW = firstImage?.width ? Number(firstImage.width) : 1080;
  const imgH = firstImage?.height ? Number(firstImage.height) : 1350;
  const isQuestion = post.type === "question";
  // 
  const rank = post.rank ?? 21;      // 21 للتجربة بس
const isVip = post.vip ?? true;    // true للتجربة بس
// 
  const shouldShowImage = !!firstImage?.image;
  const validImage =
    firstImage?.image &&
    (firstImage.image.startsWith("http") || firstImage.image.startsWith("/"));
  const likerAvatars: string[] = Array.isArray(post.likes)
    ? Array.from(
        new Set(
          post.likes
            .map((l: any) => (typeof l?.userimg === "string" ? l.userimg : ""))
            .filter(Boolean)
        )
      ).slice(0, 5)
    : [];
  // const cardClass = isQuestion
  //   ? "rounded-[26px] min-w-[300px] bg-gradient-to-b from-[#EAE8E8] to-[#fff] border border-[#D72229] bg-white"
  //   : "rounded-[26px] min-w-[300px] text-right bg-gradient-to-b from-[#EAE8E8] to-[#fff]";
 const cardClass = `rounded-[26px] min-w-[300px] bg-gradient-to-b from-[#EAE8E8] to-[#fff] ${
  isQuestion ? "" : "text-right"
}`;
  const textInnerBorder =
    post.type === "question" ? " shadow-[inset_0_0_0_1px_#D72229]" : "";
  const [showOverlay, setShowOverlay] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  // const [slide, setSlide] = useState(0);
  const images = Array.isArray(post.image) ? post.image : [];

  const found = !isQuestion && images.length === 0 ? rawText.match(LINK_REGEX)?.[0] : undefined;
  let link = "";
  try {
    if (found) link = new URL(found.startsWith("www.") ? `https://${found}` : found).href;
  } catch {}
  const bodyText = link ? rawText.replace(found!, "").trim() : rawText;
 
  const [myUserId, setMyUserId] = useState<string | undefined>();

useEffect(() => {
  const user = JSON.parse(localStorage.getItem("userData") || "null");
  setMyUserId(user?._id);
}, []);
   const isPostOwner = !!myUserId && post?.userid === myUserId;
  const myUserImg =
    typeof window !== "undefined"
      ? localStorage.getItem("userimg")
      : "/imgs/user.png";
  const token =
    typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

  // --- Read hidden state from localStorage on mount ---
  useEffect(() => {
    if (typeof window !== "undefined" && post._id) {
      const hidden = JSON.parse(localStorage.getItem("hiddenPosts") || "[]");
      if (Array.isArray(hidden) && hidden.includes(post._id)) {
        setIsHidden(true);
      }
    }
  }, [post._id]);

  // ------ دوال التفاعل (Like, Block, Report, Comment, Share) ------
      const handleLike = async () => {
        if (!token || !myUserId) return openLoginModal();

        const next = !liked;
        setLiked(next);
        setLikeCount((c) => c + (next ? 1 : -1));

        if (next && disliked) {
          setDisliked(false);
          setDislikeCount((c) => c - 1);
        }

        try {
          const res = await fetch(`https://bo-chat.space/posts/${post._id}/reactions`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ userid: myUserId }),
          });
          if (!res.ok) throw new Error("Like failed");
        } catch (err) {
          console.error("LIKE ERROR:", err);
          toast.error(t.likeError);
          setLiked(!next);
          setLikeCount((c) => c + (next ? -1 : 1));
        }
      };

      const handleDislike = () => {
        if (!token || !myUserId) return openLoginModal();

        const next = !disliked;
        setDisliked(next);
        setDislikeCount((c) => c + (next ? 1 : -1));

         if (next && liked) handleLike();
      };

 
  useEffect(() => {
  const el = textRef.current;
  if (el) {
    const lineHeight = parseFloat(window.getComputedStyle(el).lineHeight);
    setIsLongText(el.scrollHeight > lineHeight * 3 + 2);
  }
}, [content, isEditing]);

 
// const handleDownload = async () => {
//   for (const [i, img] of images.entries()) {
//     const url = img?.image;
//     if (!url) continue;
//     try {
//       const blob = await (await fetch(url)).blob();
//       const a = document.createElement("a");
//       a.href = URL.createObjectURL(blob);
//       a.download = `post-image-${i + 1}`;
//       a.click();
//       URL.revokeObjectURL(a.href);
//     } catch {
//       window.open(url, "_blank");
//     }
//   }
// };

// const handleDownload = async () => {
//   if (!cardRef.current) return;
//   try {
//     await document.fonts.ready;
//     const url = await toPng(cardRef.current, {
//       pixelRatio: 2,
//       cacheBust: true,
//       filter: (node) => !(node instanceof HTMLElement && node.dataset.noCapture !== undefined),
//     });
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = `post-${post._id}.png`;
//     a.click();
//   } catch (err) {
//     console.error("SCREENSHOT ERROR:", err);
//     toast.error(language === "en" ? "Download failed" : "حصل خطأ أثناء التنزيل");
//   }
// };

const handleDownload = async () => {
  const card = cardRef.current;
  if (!card) return;

  const changed: [HTMLImageElement, string][] = [];
  const broken = new Set<Node>();
  try {
    await Promise.all(
      Array.from(card.querySelectorAll("img")).map(async (img) => {
        const src = img.getAttribute("src") || "";
        if (src.startsWith("http")) {
          changed.push([img, src]);
          img.src = `/api/image-proxy?url=${encodeURIComponent(src)}`;
        }
        img.loading = "eager";
        try {
          await img.decode();
        } catch {
          broken.add(img);
          console.warn("BROKEN IMAGE:", src);
        }
      })
    );
    await document.fonts.ready;

    const a = document.createElement("a");
   a.href = await toPng(card, {
  pixelRatio: 2,
  includeQueryParams: true,
  filter: (node) =>
    !broken.has(node) &&
    !(node instanceof HTMLElement && node.dataset.noCapture !== undefined),
});
    a.download = `post-${post._id}.png`;
    a.click();
  } catch (err) {
    console.error("SCREENSHOT ERROR:", err);
    toast.error(language === "en" ? "Download failed" : "حصل خطأ أثناء التنزيل");
  } finally {
    changed.forEach(([img, src]) => (img.src = src));
  }
};
  const [showMenu, setShowMenu] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const dotsRef = useRef<HTMLDivElement | null>(null);
  const [shareText, setShareText] = useState("");
  const [sharing, setSharing] = useState(false);
  const [extraShares, setExtraShares] = useState(0);
  const isLikedByMe =
    myUserId &&
    Array.isArray(post.likes) &&
    post.likes.some((like: any) => like.userid === myUserId);

  useEffect(() => {
    setLiked(!!isLikedByMe);
  }, [isLikedByMe]);

  // BLOCK
  const handleBlock = () => {
    if (!myUserId || !token) {
      openLoginModal();
      setShowMenu(false);
      return;
    }
    if (typeof window !== "undefined" && post._id) {
      const hidden = JSON.parse(localStorage.getItem("hiddenPosts") || "[]");
      if (!hidden.includes(post._id)) {
        hidden.push(post._id);
        localStorage.setItem("hiddenPosts", JSON.stringify(hidden));
      }
    }
    setIsHidden(true);
    setShowMenu(false);
  };

  // REPORT
  const handleReport = async () => {
    if (!token || !myUserId) {
      openLoginModal();
      return;
    }
    try {
      const res = await fetch(`https://bo-chat.space/report${myUserId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          postid: post._id,
          email: "",
        }),
      });
      const text = await res.text();
      if (!res.ok) throw new Error(text || t.reportError);
      toast.success(t.reportSuccess);
      setShowMenu(false);
    } catch (err) {
      console.error("REPORT ERROR:", err);
      toast.error(t.reportError);
    }
  };

  // COMMENTS
  const [showCommentOverlay, setShowCommentOverlay] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [showCommentMenu, setShowCommentMenu] = useState<string | null>(null);
  const [markingCommentId, setMarkingCommentId] = useState<string | null>(null);
  const [replyToCommentId, setReplyToCommentId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const fetchComments = async () => {
    if (!myUserId || !token) {
      openLoginModal();
      return;
    }
    try {
      setLoadingComments(true);
      const res = await fetch(
        `https://bo-chat.space/getcomments/${myUserId}?postid=${post._id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("Failed to load comments");
      const data = await res.json();
      setComments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("COMMENTS ERROR:", err);
      setComments([]);
    } finally {
      setLoadingComments(false);
    }
  };

  const submitComment = async () => {
    if (!myUserId || !token) {
      openLoginModal();
      return;
    }
    if (!commentText.trim()) return;
    try {
      const res = await fetch(`https://bo-chat.space/posts/${post._id}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userid: myUserId, comment: commentText.trim() }),
      });
      if (!res.ok) throw new Error("Failed to send comment");
      setCommentText("");
      fetchComments();
      toast.success(t.commentAdded);
    } catch (err) {
      console.error("SEND COMMENT ERROR:", err);
      toast.error(t.commentError);
    }
  };

  const handleReportComment = async (commentId: string) => {
    if (!token || !myUserId) {
      openLoginModal();
      return;
    }
    try {
      const res = await fetch(`https://bo-chat.space/report/comment${commentId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userid: myUserId,
          reporttype: "comment",
          reportdescription: "محتوى غير لائق",
        }),
      });
      const data = await res.text();
      if (!res.ok) throw new Error(data || t.reportError);
      toast.success(t.reportSuccess);
      setShowCommentMenu(null);
    } catch (err) {
      console.error("REPORT COMMENT ERROR:", err);
      toast.error(t.reportError);
    }
  };

  const handleCommentLike = async (commentId: string) => {
    if (!token || !myUserId) {
      openLoginModal();
      return;
    }
    setComments((prev) =>
      prev.map((comment) => {
        if (comment._id !== commentId) return comment;
        const alreadyLiked =
          Array.isArray(comment.reacts) && comment.reacts.includes(myUserId);
        return {
          ...comment,
          reacts: alreadyLiked
            ? comment.reacts.filter((id: string) => id !== myUserId)
            : [...(comment.reacts || []), myUserId],
        };
      })
    );
    try {
      const res = await fetch("https://bo-chat.space/comment/react", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userid: myUserId, commentid: commentId }),
      });
      if (!res.ok) throw new Error("Failed to react on comment");
    } catch (err) {
      console.error("COMMENT LIKE ERROR:", err);
      fetchComments();
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!token || !myUserId) {
      openLoginModal();
      return;
    }
    try {
      const res = await fetch(`https://bo-chat.space/delComment${commentId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userid: myUserId }),
      });
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || t.deleteCommentError);
      }
      toast.success(t.deleteCommentSuccess);
      setShowCommentMenu(null);
      fetchComments();
    } catch (err) {
      console.error("DELETE COMMENT ERROR:", err);
      toast.error(t.deleteCommentError);
    }
  };

  const handleMarkComment = async (commentId: string) => {
    if (!token || !myUserId) {
      openLoginModal();
      return;
    }
    setMarkingCommentId(commentId);
    try {
      const res = await fetch(`https://bo-chat.space/comment/mark${commentId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userid: myUserId }),
      });
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || t.markError);
      }
      toast.success(t.markSuccess);
      fetchComments();
    } catch (err) {
      console.error("MARK COMMENT ERROR:", err);
      toast.error(t.markError);
    } finally {
      setMarkingCommentId(null);
    }
  };

  const handleBlockUser = async (blockedUserId: string) => {
    if (!token || !myUserId) {
      openLoginModal();
      return;
    }
    try {
      const response = await fetch(
        `https://bo-chat.space/block${myUserId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ blockedid: blockedUserId }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || t.blockUserError);
      }
      toast.success(t.blockUserSuccess);
      setShowCommentMenu(null);
    } catch (error) {
      console.error(error);
      toast.error(t.blockUserError);
    }
  };

  const submitReply = async (commentId: string) => {
    if (!token || !myUserId) {
      openLoginModal();
      return;
    }
    if (!replyText.trim()) return;

    try {
      const res = await fetch(
        `https://bo-chat.space/posts/${post._id}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            userid: myUserId,
            comment: replyText.trim(),
            replyTo: commentId,
          }),
        }
      );
      const responseText = await res.text();
      let data: any = {};
      try {
        data = JSON.parse(responseText);
      } catch {
        data = { message: responseText };
      }
      if (!res.ok) {
        throw new Error(
          data.message || data.error || `Request failed (${res.status})`
        );
      }
      toast.success(t.replySent);
      await fetchComments();
      setReplyText("");
      setReplyToCommentId(null);
    } catch (err: any) {
      console.error("❌ SUBMIT REPLY ERROR:", err);
      // toast.error(err.message || t.replySent);
      toast.error(err.message || t.commentError);
    }
  };

  // ----------------------- SHARE OVERLAY -----------------------
  const [showShareOverlay, setShowShareOverlay] = useState(false);
  const [followers, setFollowers] = useState<any[]>([]);
  const [selectedFollowers, setSelectedFollowers] = useState<string[]>([]);
  const [loadingFollowers, setLoadingFollowers] = useState(false);

  const fetchFollowersFromAPI = async () => {
    if (!myUserId || !token) {
      console.warn("⚠️ No userId or token");
      return;
    }
    setLoadingFollowers(true);
    try {
      const res = await fetch(`https://bo-chat.space/users/${myUserId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const followersData = data?.followers || [];
      const mapped = followersData.map((f: any) => {
        const follower = f.followerdata || {};
        return {
          _id: f.followerid || follower._id || f._id,
          name: follower.name || "مستخدم",
          username: follower.username || "",
          img: follower.img || "/imgs/user.png",
        };
      });
      setFollowers(mapped);
    } catch (err) {
      console.error("❌ Error fetching followers:", err);
      toast.error(t.loadFollowersError);
    } finally {
      setLoadingFollowers(false);
    }
  };

  useEffect(() => {
    if (showShareOverlay) {
      setSelectedFollowers([]);
      fetchFollowersFromAPI();
    }
  }, [showShareOverlay]);

  const toggleFollowerSelection = (followerId: string) => {
    setSelectedFollowers((prev) =>
      prev.includes(followerId)
        ? prev.filter((id) => id !== followerId)
        : [...prev, followerId]
    );
  };

  const sendMessageToUser = async (receiverId: string, content: string) => {
    const res = await fetch(`https://bo-chat.space/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        senderId: myUserId,
        receiverId,
        content,
        postId: post._id,
      }),
    });
    if (!res.ok) throw new Error("Failed to send message");
    return res.json();
  };

  // const handleShare = async () => {
  //   if (!shareText.trim()) {
  //     toast.error(t.shareTextRequired);
  //     return;
  //   }
  //   if (selectedFollowers.length === 0) {
  //     toast.error(t.shareFollowerRequired);
  //     return;
  //   }
  //   setSharing(true);
  //   try {
  //     await Promise.all(
  //       selectedFollowers.map((followerId) =>
  //         sendMessageToUser(followerId, shareText)
  //       )
  //     );
  //     toast.success(t.shareSuccess.replace('{count}', String(selectedFollowers.length)));
  //     setShareText("");
  //     setSelectedFollowers([]);
  //     setShowShareOverlay(false);
  //   } catch (err) {
  //     console.error("❌ Share error:", err);
  //     toast.error(t.shareError);
  //   } finally {
  //     setSharing(false);
  //   }
  // };

  const handleShare = async () => {
  if (!myUserId || !token) return openLoginModal();
  if (!shareText.trim()) {
    toast.error(t.shareTextRequired);
    return;
  }
  setSharing(true);
  try {
    const res = await fetch(`${SHARE_API}/posts/${post._id}/share`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ userid: myUserId, sharedContent: shareText.trim() }),
    });
    if (!res.ok) throw new Error(`Share failed: ${res.status}`);
    setExtraShares((c) => c + 1);

    const results = await Promise.allSettled(
      selectedFollowers.map((id) => sendMessageToUser(id, shareText.trim()))
    );
    if (results.some((r) => r.status === "rejected")) toast.error(t.shareError);
    else toast.success(language === "en" ? "Post shared" : "تم الشير");

    setShareText("");
    setSelectedFollowers([]);
    setShowShareOverlay(false);
  } catch (err) {
    console.error("SHARE ERROR:", err);
    toast.error(t.shareError);
  } finally {
    setSharing(false);
  }
};
  // LIKES OVERLAY
  const [showLikesOverlay, setShowLikesOverlay] = useState(false);

 
const [editText, setEditText] = useState("");
const [saving, setSaving] = useState(false);
const [isDeleted, setIsDeleted] = useState(false);
const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
const [deleting, setDeleting] = useState(false);

 const handleEditPost = async () => {
  if (!isPostOwner || !token || !editText.trim()) return;
  setSaving(true);
  try {
    const res = await fetch("https://bo-chat.space/homepage/posts/EditPost", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ postid: post._id, content: editText.trim() }),
    });
    if (!res.ok) throw new Error(`Edit failed: ${res.status}`);
     setSavedText(editText.trim());
    setIsEditing(false);
    toast.success(t.editSuccess);
  } catch (err) {
    console.error("EDIT POST ERROR:", err);
    toast.error(t.editError);
  } finally {
    setSaving(false);
  }
};

const handleDeletePost = async () => {
  if (!isPostOwner || !token) return;
  setDeleting(true);
  try {
    const res = await fetch(
      `https://bo-chat.space/homepage/posts/DeletePost/${post._id}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!res.ok) throw new Error(`Delete failed: ${res.status}`);
    toast.success(t.deleteSuccess);
    setIsDeleted(true);
  } catch (err) {
    console.error("DELETE POST ERROR:", err);
    toast.error(t.deleteError);
  } finally {
    setDeleting(false);
  }
};
  // ============================================================
  // 4. RENDER
  // ============================================================
  if (isDeleted) return null;
  if (isHidden) {
    return (
      <article   dir={t.dir} className={`${cardClass} relative`}>
        <div className="p-6 flex flex-col items-start gap-3 min-h-[220px]">
          <div className="flex items-center gap-2 mb-1">
            <img
              src="/icons/Group 8735.svg"
              alt={t.hiddenTitle}
              className="w-[16.36px] h-[15px]"
            />
            <p className="text-[#D72229] text-[14px] font-semibold font-cairo leading-[100%]">
              {t.hiddenTitle}
            </p>
          </div>
        
                    <p
                className="text-black text-[14px] font-semibold font-cairo leading-[1.8] text-start max-w-[314px] self-center"
              >
                {t.hiddenDesc1}
                <br />
                {t.hiddenDesc2}
              </p>
        <div className="flex justify-center items-center gap-3 mt-2 w-full">
  <button
    onClick={() => {
      if (typeof window !== "undefined" && post._id) {
        const hidden = JSON.parse(localStorage.getItem("hiddenPosts") || "[]");
        const updated = hidden.filter((id: string) => id !== post._id);
        localStorage.setItem("hiddenPosts", JSON.stringify(updated));
      }
      setIsHidden(false);
    }}
    className="w-[125px] h-[50px] rounded-[20px] bg-[#D72229] text-white font-semibold font-cairo text-[17px] leading-[100%] hover:bg-[#b91c22] transition shadow-sm flex items-center justify-center"
  >
    {t.undo}
  </button>
  <button
    onClick={handleReport}
    className="w-[182px] h-[50px] rounded-[20px] bg-white text-[#D72229] font-semibold font-cairo text-[17px] leading-[100%] border border-gray-200 hover:bg-gray-50 transition shadow-sm flex items-center justify-center"
  >
    {t.report}
  </button>
</div>
        </div>
      </article>
    );
  }

  // --- Normal rendering ---
  return (
    // <article dir={t.dir} className={`${cardClass + textInnerBorder} relative`}>
    // <article dir={t.dir} className={`${cardClass} relative`}>
 <article ref={cardRef} dir={t.dir} className={`${cardClass} relative`}>
      {/* الهيدر */}
<header className="p-5 flex items-center justify-between gap-3">
  <div
    className="flex items-center gap-3 cursor-pointer"
    onClick={() => {
      if (!myUserId || !token) return openLoginModal();
      window.location.href = `/profile/${post.userid}`;
    }}
  >
    <img
      src={post.userimg || "/imgs/user.png"}
      alt={userName}
      className="h-[46px] w-[46px] shrink-0 rounded-full object-cover"
    />
    <div className="flex flex-col text-start">
      <span className="flex items-center gap-1 font-semibold">
        {userName}
       <img src="/imgs/vip.svg" alt="vip" className="w-4 h-4 shrink-0" />
      </span>
      <span className="text-xs text-black/40">@{userHandle}</span>
    </div>
  </div>

  <div className="flex items-center gap-1 text-xs -translate-y-2">
    {/* {!!post.rank && post.rank <= 100 && (
      <span
        dir="ltr"
        className="flex items-center gap-1 font-bold"
        style={{ color: rankColor(post.rank) }}
      >
        #{post.rank} */}
        {/* <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"> */}
       {!isQuestion && rank <= 100 && (
  <span
    dir="ltr"
    className="flex items-center gap-1 font-bold"
    style={{ color: rankColor(rank) }}
  >
    #{rank}
    <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor">
          <rect x="0" y="6" width="3" height="6" rx="1" />
          <rect x="4.5" y="0" width="3" height="12" rx="1" />
          <rect x="9" y="4" width="3" height="8" rx="1" />
        </svg>
      </span>
    )}
    <span className="text-black/40">{timeAgo(post.createdAt)}</span>
    <button onClick={() => setShowMenu((prev) => !prev)} aria-label="menu">
      <img src="/imgs/dots.svg" alt="Setting" className="w-4 h-4"/>
    </button>
  </div>
</header>

     
{/* {images.length > 0 && (
  <div className="relative ms-6">
    <div
      className="flex aspect-square overflow-x-auto snap-x snap-mandatory no-scrollbar rounded-s-[26px]"
      onScroll={(e) => {
        const el = e.currentTarget;
        setSlide(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
      }}
    >
      {images.map((img: any, i: number) => (
        <img
          key={i}
          src={img.image}
          alt="post image"
          loading="lazy"
          onClick={() => {
            setActiveIndex(i);
            setShowOverlay(true);
          }}
          className="w-full h-full shrink-0 snap-start object-cover cursor-pointer"
        />
      ))}
    </div>

    {images.length > 1 && (
      <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5 pointer-events-none">
        {images.map((_: any, i: number) => (
          <span key={i} className={`w-2 h-2 rounded-full ${i === slide ? "bg-white" : "bg-white/50"}`} />
        ))}
      </div>
    )}
  </div>
)} */}

{images.length === 1 && (
  <div className="ms-6">
    <img
      src={images[0].image}
      alt="post image"
      loading="lazy"
      onClick={() => {
        setActiveIndex(0);
        setShowOverlay(true);
      }}
      className="w-full aspect-square object-cover rounded-s-[26px] cursor-pointer"
    />
  </div>
)}

{images.length > 1 && (
  <div
    dir={language === "ar" ? "ltr" : "rtl"}
    className="flex gap-2 overflow-x-auto no-scrollbar pe-4"
  >
    {images.map((img: any, i: number) => (
      <img
        key={i}
        src={img.image}
        alt="post image"
        loading="lazy"
        onClick={() => {
          setActiveIndex(i);
          setShowOverlay(true);
        }}
        className="w-[106px] h-[108px] shrink-0 rounded-[18px] first:rounded-s-none object-fit cursor-pointer"
      />
    ))}
  </div>
)}

{/* 2) الوصف تحت الصورة */}
{link && <LinkCard key={link} url={link} />}
{isEditing ? (
  <div className="px-4 pt-2 pb-3">
    <textarea
      value={editText}
      onChange={(e) => setEditText(e.target.value)}
      autoFocus
      className="w-full min-h-[100px] p-3 rounded-[16px] bg-white border border-black/10 outline-none resize-none"
    />
    <div className="flex gap-2 mt-2">
      <button
        onClick={handleEditPost}
        disabled={saving || !editText.trim()}
        className="px-5 py-2 rounded-[14px] bg-[#D72229] text-white disabled:opacity-50"
      >
        {t.save}
      </button>
      <button
        onClick={() => setIsEditing(false)}
        disabled={saving}
        className="px-5 py-2 rounded-[14px] bg-white border border-gray-200"
      >
        {t.cancel}
      </button>
    </div>
  </div>
 
 ) : rawText ? (
  isQuestion ? (
    <div className="ms-[30px] ps-9 pe-4 pt-5 pb-2 bg-white border-t border-s border-[#B4B4B9] rounded-ss-[24px] text-start">
      <img src="/imgs/Qs.svg" alt="Question" className="block w-[30px] h-auto mb-1" />
      <PostText key={rawText} text={rawText} uiLang={language} hasImage={images.length > 0} maxLines={2} />
    </div>
  ) : bodyText ? (
    <div className="ps-6 pe-4 pt-2">
      <PostText key={bodyText} text={bodyText} uiLang={language} hasImage={images.length > 0 || !!link} />
    </div>
  ) : null
) : null}
  


      {/* الفوتر */}
<footer className="p-3">
  {isQuestion ? (
    <div className="flex items-center justify-between text-xs">
  <button
    onClick={() => {
      if (!myUserId || !token) return openLoginModal();
      setShowLikesOverlay(true);
    }}
    className="flex -space-x-2 rtl:space-x-reverse ps-3"
    aria-label={t.likesTitle}
  >
    {(Array.isArray(post.likes) ? post.likes.slice(0, 3) : []).map((like: any, i: number) => (
      <img key={i} src={like.userimg || "/imgs/user.png"} alt="" className="w-6 h-6 rounded-full ring-2 ring-white object-cover" />
    ))}
  </button>

  <div className="flex items-center gap-3">
    {/* {images.length > 0 && (
      <button onClick={handleDownload} aria-label="download">
        <FooterIcon name="download" />
      </button>
    )} */}

{/* تحميل */}
<button onClick={handleDownload} aria-label="download" className="px-1">
  <FooterIcon name="download" />
</button>
   <button
  onClick={() => {
    if (!myUserId || !token) return openLoginModal();
    fetchComments();
    setShowCommentOverlay(true);
  }}
  className={`flex items-center gap-1 text-[8px] font-semibold leading-none align-middle tracking-normal ${
    commentCount > 0 ? "text-[#D72229]" : "text-black"
  }`}
  style={{ fontFamily: "Cairo" }}
>
  {commentCount} {t.answers}
  <img
    src={commentCount > 0 ? "/imgs/Answers.svg" : "/imgs/noAnswers.svg"}
    alt=""
    className="w-[18px] h-[18px] object-contain"
  />
</button>

    <button aria-label="gift" className="grid place-items-center rounded-full bg-black/[0.04] w-9 h-9">
      <FooterIcon name="gift" />
    </button>

    <div className="flex items-center rounded-full bg-black/[0.04] h-9 px-3 gap-3">
      <button onClick={handleDislike} aria-label="dislike">
        <FooterIcon name="broken" filled={disliked} />
      </button>
      <span className="w-px h-5 bg-black/10" />
      <button onClick={handleLike} aria-label="like" className="flex items-center gap-2 text-[#D72229]">
        {likeCount}
        <FooterIcon name="heart" filled={liked} />
      </button>
    </div>
  </div>
</div>
  ) : (
    <div dir="ltr" className="flex items-center justify-between text-xs">
      <div className="flex items-center gap-2">
      

{/* لايك + ديسلايك */}
<div className="flex items-center rounded-full bg-black/[0.04] h-9 px-3 gap-3">
  <button onClick={handleLike} aria-label="like" className="flex items-center gap-1 text-[#D72229]">
    <FooterIcon name="heart" filled={liked} />
    {likeCount}
  </button>
  <span className="w-px h-5 bg-black/10" />
  <button onClick={handleDislike} aria-label="dislike" className="flex items-center gap-1">
    <FooterIcon name="broken" filled={disliked} />
    {dislikeCount > 0 && dislikeCount}
  </button>
</div>
        {/* هدية */}
        <button aria-label="gift" className="grid place-items-center rounded-full bg-black/[0.04] w-9 h-9">
          <FooterIcon name="gift" />
        </button>

        {/* تعليقات */}
        <button
          onClick={() => {
            if (!myUserId || !token) return openLoginModal();
            fetchComments();
            setShowCommentOverlay(true);
          }}
          className="flex items-center gap-1 px-1 text-[#D72229]"
        >
          <FooterIcon name="comment" />
          {commentCount}
        </button>

        {/* شير */}
        <button
          onClick={() => {
            if (!myUserId || !token) return openLoginModal();
            setShowShareOverlay(true);
          }}
          className="flex items-center gap-1 px-1"
        >
          <FooterIcon name="send" />
          {/* {sharesCount} */}
          {sharesCount + extraShares}
        </button>

        {/* تحميل */}
        {/* {images.length > 0 && (
          <button onClick={handleDownload} aria-label="download" className="px-1">
            <FooterIcon name="download" />
          </button>
        )} */}
        {/* تحميل */}
<button onClick={handleDownload} aria-label="download" className="px-1">
  <FooterIcon name="download" />
</button>
      </div>

      {/* أول 3 صور بس، والضغط يعرض الكل */}
      <button
        onClick={() => {
          if (!myUserId || !token) return openLoginModal();
          setShowLikesOverlay(true);
        }}
        className="flex -space-x-2"
        aria-label={t.likesTitle}
      >
        {(Array.isArray(post.likes) ? post.likes.slice(0, 3) : []).map((like: any, i: number) => (
          <img
            key={i}
            src={like.userimg || "/imgs/user.png"}
            alt=""
            className="w-6 h-6 rounded-full ring-2 ring-white object-cover"
          />
        ))}
      </button>
    </div>
  )}
</footer>

      {/* القائمة المنسدلة (dots) */}
    

      {showMenu && (
  <div className="absolute z-[9999]" style={{ top: "60px", insetInlineEnd: 0 }}>
    <div className="bg-black/15 rounded-[30px] shadow-xl backdrop-blur-xl p-4 w-[280px] flex flex-col gap-4">
      {isPostOwner ? (
        <>
          <button
            onClick={() => {
               setEditText(rawText);
              setIsEditing(true);
              setShowMenu(false);
            }}
            className="w-full bg-white rounded-[20px] py-3 px-4 flex items-center gap-2"
          >
            <span className="h-8 w-8 bg-[#D8D8D8] flex items-center justify-center rounded-full">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="black">
                <path d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
              </svg>
            </span>
            <span className="text-black">{t.editPost}</span>
          </button>
          <button
            onClick={() => {
              setShowDeleteConfirm(true);
              setShowMenu(false);
            }}
            className="w-full bg-[#D72229] rounded-[20px] py-3 px-4 flex items-center gap-2"
          >
            <span className="h-8 w-8 bg-white flex items-center justify-center rounded-full">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#D72229">
                <path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
              </svg>
            </span>
            <span className="text-white">{t.deletePost}</span>
          </button>
        </>
      ) : (
        <>
          <button onClick={handleBlock} className="w-full bg-white rounded-[20px] py-3 px-4 flex items-center gap-2">
            <span className="h-8 w-8 bg-[#D8D8D8] flex items-center justify-center rounded-full">
              <img src="/icons/eye.svg" className="w-5 h-5 brightness-0" alt="" />
            </span>
            <span className="text-black">{t.dontShow}</span>
          </button>
          <button onClick={handleReport} className="w-full bg-white rounded-[20px] py-3 px-4 flex items-center gap-2">
            <span className="h-8 w-8 bg-[#D8D8D8] flex items-center justify-center rounded-full">
              <img src="/icons/flag.svg" className="w-4 h-4" alt="" />
            </span>
            <span className="text-black">{t.reportPost}</span>
          </button>
        </>
      )}
    </div>
  </div>
)}

{showDeleteConfirm && (
  <div className="fixed inset-0 z-[100000] bg-black/30 flex items-center justify-center">
    <div className="bg-white rounded-[25px] p-6 w-[90%] max-w-[360px] text-center">
      <p className="font-semibold mb-4">{t.confirmDelete}</p>
      <div className="flex justify-center gap-3">
        <button onClick={handleDeletePost} disabled={deleting} className="px-6 py-3 rounded-[18px] bg-[#D72229] text-white disabled:opacity-50">
          {t.deletePost}
        </button>
        <button onClick={() => setShowDeleteConfirm(false)} disabled={deleting} className="px-6 py-3 rounded-[18px] border border-gray-200">
          {t.cancel}
        </button>
      </div>
    </div>
  </div>
)}

      {/* أوفرلاي الصور */}
      {showOverlay && (
        <div className="fixed inset-0 z-[99999] bg-[#000000]/90 backdrop-blur-sm flex items-center justify-center flex-col">
          <div className="mb-[15px] mt-[-15px] flex items-center gap-4">
            <button
              className="cursor-pointer bg-[#FFFFFF]/15 hover:bg-[#FFFFFF]/50 transition w-[55px] h-[55px] flex items-center justify-center rounded-full"
              onClick={() => setShowOverlay(false)}
            >
              <img src="/icons/close.svg" alt="" />
            </button>
            {images.length > 1 && (
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === images.length - 1 ? 0 : prev + 1
                    )
                  }
                  className="cursor-pointer bg-[#FFFFFF]/15 hover:bg-[#FFFFFF]/50 transition w-[55px] h-[55px] flex items-center justify-center rounded-full"
                >
                  <img src="/imgs/arrowright.svg" alt="" />
                </button>
                <button
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === 0 ? images.length - 1 : prev - 1
                    )
                  }
                  className="cursor-pointer bg-[#FFFFFF]/15 hover:bg-[#FFFFFF]/50 transition w-[55px] h-[55px] flex items-center justify-center rounded-full"
                >
                  <img src="/imgs/arrowleft.svg" alt="" />
                </button>
              </div>
            )}
          </div>
          <div>
            <img
              src={images[activeIndex]?.image}
              className="max-h-[550px] max-w-[700px] rounded-[65px] object-contain"
            />
          </div>
        </div>
      )}

      {/* أوفرلاي التعليقات */}
      {showCommentOverlay && (
        <div className="fixed inset-0 z-[9999] bg-[#0000001A] backdrop-blur-[20px] flex items-center justify-center">
          <div className="relative w-[90%] max-w-[600px] rounded-[25px] max-h-[80vh] bg-gradient-to-l from-[#fff] to-[#8D8D8D] flex flex-col z-[99999]">
            <div
              onClick={() => setShowCommentOverlay(false)}
              className="absolute -top-16 left-1/2 w-[50px] h-[50px] bg-[#000]/15 flex items-center justify-center rounded-full hover:bg-[#fff]/10 transform -translate-x-1/2 cursor-pointer z-9999 transition"
            >
              <img src="/icons/close.svg" alt="close" />
            </div>
           
            <h3 className={`text-lg font-semibold p-3 bg-[#fff]/25 backdrop-blur-xl rounded-t-[25px] ${
              language === 'ar' ? 'text-right' : 'text-left'
            }`}>
              {isQuestion ? t.answers : t.comments}
            </h3>
            <div className="overflow-y-auto space-y-2 scrollbar-hidden">
              {loadingComments && <Loader />}
              {!loadingComments && comments.length === 0 && (
                <div className="flex items-center justify-center w-full h-[400px] flex-col gap-4">
                  {isQuestion ? (
                    <>
                      <img src="/icons/answers.svg" className="w-[65px]" alt="" />
                      <p className="text-2xl">{t.noAnswers}</p>
                      <p className="text-md">{t.beFirstAnswer}</p>
                    </>
                  ) : (
                    <>
                      <img src="/icons/nocomments.svg" className="w-[65px]" alt="" />
                      <p className="text-2xl">{t.noComments}</p>
                      <p className="text-md">{t.beFirstComment}</p>
                    </>
                  )}
                </div>
              )}
              {!loadingComments &&
                comments.map((comment, idx) => {
                  const isCommentLikedByMe =
                    myUserId &&
                    Array.isArray(comment.reacts) &&
                    comment.reacts.includes(myUserId);
                  const commentReactsCount = comment.reacts?.length || 0;
                  const isMarked = comment.isMarked || comment.selected || comment.accepted || false;
                  const isPostOwnerFlag = post?.userid === myUserId;
                  const isCommentOwner = comment.userid === myUserId;

                  return (
                    <div key={comment._id || idx} className="mb-3">
                      <div
                        className={`flex relative items-start justify-between p-3 gap-2 bg-[#000]/10 rounded-xl transition-all ${
                          isMarked ? "border-2 border-transparent" : ""
                        }`}
                        style={
                          isMarked
                            ? {
                                borderImage:
                                  "linear-gradient(271.09deg, #D72229 2.17%, rgba(215, 34, 41, 0) 54.32%) 1",
                                borderImageSlice: 1,
                                borderWidth: "2px",
                                borderStyle: "solid",
                                borderRadius: "12px",
                              }
                            : {}
                        }
                      >
                        <div className="flex items-start justify-between gap-3 flex-1">
                          <div className="w-[54px] h-[54px] shrink-0 rounded-[23px] overflow-hidden">
                            <img
                              src={comment.userimg || "/imgs/user.png"}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 text-right">
                            <div className="flex items-center">
                              <div className="flex flex-col">
                                {/* <span className="font-semibold text-[15px] text-white"> */}
                                <span className={`font-semibold text-[15px] text-white ${
                                  language === 'en' ? 'text-left' : 'text-right'
                                }`}>
                                  {comment.name || comment.username || "مستخدم"}
                                </span>
                                <div className="flex gap-2 flex-wrap">
                                  <span className="text-[12px] text-black/50">
                                    @{(comment.username || "").replaceAll(" ", "")}
                                  </span>
                                  <span className="text-[12px] text-[#D72229]">
                                    {timeAgo(comment.createdAt)}
                                  </span>
                                  {isMarked && (
                                    <span className="text-[12px] font-bold text-[#D72229] bg-[#D72229]/10 px-2 py-0.5 rounded-full">
                                      ✓ الإجابة المختارة
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
 
                            <p className={`mt-2 text-sm text-black/80 whitespace-pre-wrap leading-6 ${
                              language === 'en' ? 'text-left' : 'text-right'
                            }`}>
                              {comment.content}
                            </p>
                          </div>
                        </div>

                        <div className="flex cursor-pointer gap-2">
                          <div
                            onClick={() => handleCommentLike(comment._id)}
                            className={`w-[60px] h-[34px] rounded-[15px] ${
                              isCommentLikedByMe ? "bg-[#D72229]" : "bg-[#B4B4B9]"
                            } flex items-center justify-center gap-2`}
                          >
                            {commentReactsCount > 0 && (
                              <p className="text-white text-sm">{commentReactsCount}</p>
                            )}
                            <LikeIcon active={false} white={true} />
                          </div>
                          <div
                            className="w-[50px] h-[34px] rounded-[15px] flex bg-[#B4B4B9]/30 border border-[#fff]/40 
                            items-center justify-center gap-2 cursor-pointer relative"
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowCommentMenu(
                                showCommentMenu === comment._id ? null : comment._id
                              );
                            }}
                          >
                            <img src="/imgs/dots.svg" className="filter invert" alt="" />
                          </div>
                        </div>

                        {showCommentMenu === comment._id && (
                          <div
                            className="absolute bottom-3 left-0 flex flex-wrap gap-1 ml-3 p-2 z-50 translate-y-[20px]"
                            onClick={(e) => e.stopPropagation()}
                          >
                   <button
  onClick={() => {
    if (!isPostOwnerFlag) {
      toast.error(t.notPostOwner);
      return;
    }
    handleMarkComment(comment._id);
  }}
  disabled={markingCommentId === comment._id}
  className={`w-[140px] h-[55px] flex items-center justify-center gap-1.5 rounded-[18px] px-3 py-2 text-sm text-white ${
    isMarked ? "bg-black" : "bg-[#0000004D]"
  } backdrop-blur-[6px] ${!isPostOwnerFlag ? "opacity-100 cursor-not-allowed" : ""}`}
>
  <div className={`${language === 'en' ? 'w-[30px] h-[30px]' : 'w-[38px] h-[38px]'} bg-white rounded-full flex items-center justify-center`}>
    {markingCommentId === comment._id ? (
      <Loader />
    ) : (
      <img
        src="/icons/Vector (15).svg"
        alt={isMarked ? t.unmark : t.markAnswer}
        className={language === 'en' ? 'w-4 h-4' : 'w-5 h-5'}
      />
    )}
  </div>
  <span className={language === 'en' ? 'text-xs' : 'text-sm'}>
    {isMarked ? t.unmark : t.markAnswer}
  </span>
</button>
                       
                            <button
  onClick={() => {
    if (!isCommentOwner) {
      toast.error(t.notCommentOwner);
      return;
    }
    handleDeleteComment(comment._id);
  }}
  className={`${
    language === 'en' ? 'w-[85px]' : 'w-[99px]'
  } h-[55px] flex items-center justify-center gap-1 rounded-[18px] px-3 py-2 text-sm text-white bg-[#0000004D] backdrop-blur-[10px] ${
    !isCommentOwner ? "opacity-100 cursor-not-allowed" : ""
  }`}
>
  <div className={`${
    language === 'en' ? 'w-[30px] h-[30px]' : 'w-[38px] h-[38px]'
  } bg-white rounded-full flex items-center justify-center shrink-0`}>
    <img src="/icons/Vector (14).svg" alt={t.delete} className={`${
      language === 'en' ? 'w-4 h-4' : 'w-5 h-5'
    }`} />
  </div>
  <span className={language === 'en' ? 'text-xs' : 'text-sm'}>
    {t.delete}
  </span>
</button>

                          
                            <button
  onClick={() => {
    setReplyToCommentId(comment._id);
    setReplyText("");
    setShowCommentMenu(null);
  }}
  className={`${
    language === 'en' ? 'w-[80px]' : 'w-[80px]'
  } h-[55px] flex items-center justify-center gap-1 rounded-[18px] px-3 py-2 text-sm text-white bg-[#0000004D] backdrop-blur-[6px]`}
>
  <div className={`${
    language === 'en' ? 'w-[39px] h-[30px]' : 'w-[38px] h-[38px]'
  } bg-white rounded-full flex items-center justify-center`}>
    <img src="/icons/reply.svg" alt={t.reply} className={`${
      language === 'en' ? 'w-4 h-4' : 'w-5 h-5'
    }`} />
  </div>
  <span className={language === 'en' ? 'text-xs' : 'text-sm'}>
    {t.reply}
  </span>
</button>

                        <button
              onClick={() => handleReportComment(comment._id)}
                className="w-[90px] h-[55px] flex items-center justify-center gap-1.5 rounded-[18px] px-3 py-2 text-sm text-white bg-[#D722294D] backdrop-blur-[5px]"
                            >
               <div className={`${
            language === 'en' ? 'w-[39px] h-[30px]' : 'w-[38px] h-[38px]'
          } bg-white rounded-full flex items-center justify-center`}>
                <img
                  src="/icons/flag.svg"
                  style={{
                    filter: "invert(27%) sepia(88%) saturate(2997%) hue-rotate(342deg) brightness(91%) contrast(96%)",
                  }}
                  alt={t.report}
                  className={language === 'en' ? 'w-4 h-4' : 'w-5 h-5'}
                />
              </div>
              <span className={language === 'en' ? 'text-xs' : 'text-sm'}>
                {t.report}
              </span>
            </button>

                            <button
                              onClick={() => handleBlockUser(comment.userid)}
                              className="w-[90px] h-[55px] flex items-center justify-center gap-1.5 rounded-[18px] px-3 py-2 text-sm text-white bg-[#D722294D] backdrop-blur-[5px]"
                            >
                              <div className="w-[38px] h-[38px] bg-white rounded-full flex items-center justify-center">
                                <img src="/icons/ban.svg" alt={t.block} className="w-5 h-5" />
                              </div>
                              <span>{t.block}</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {replyToCommentId === comment._id && (
                        <div className="mr-12 mt-2 flex items-center gap-3 bg-[#fff]/30 backdrop-blur-sm p-2 rounded-[20px]">
                          <div className="w-[40px] h-[40px] rounded-full overflow-hidden shrink-0">
                            <img
                              src={myUserImg || "/imgs/user.png"}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="bg-[#000]/10 backdrop-blur-sm w-full flex rounded-[16px]">
                            <input
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder={t.replyTo.replace('{name}', comment.name)}
                              className="flex-1 bg-transparent outline-none p-2 text-sm"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") submitReply(comment._id);
                              }}
                            />
                            <button
                              onClick={() => submitReply(comment._id)}
                              className="bg-white px-4 py-3 rounded-tl-[19px] rounded-b-[19px] text-[#D72229] font-semibold shrink-0 cursor-pointer"
                            >
                              {t.send}
                            </button>
                          </div>
                        </div>
                      )}

                      {comment.replies && comment.replies.length > 0 && (
                        <div className="mr-10 mt-2 space-y-2">
                          {comment.replies.map((reply: any) => {
                            const isReplyLikedByMe =
                              myUserId &&
                              Array.isArray(reply.reacts) &&
                              reply.reacts.includes(myUserId);
                            const replyReactsCount = reply.reacts?.length || 0;
                            return (
                              <div
                                key={reply._id}
                                className="flex items-start justify-between p-2 bg-[#000]/05 rounded-xl"
                              >
                                <div className="flex items-start gap-3 flex-1">
                                  <div className="w-[40px] h-[40px] shrink-0 rounded-full overflow-hidden">
                                    <img
                                      src={reply.userimg || "/imgs/user.png"}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="flex-1 text-right">
                                    <div className="flex items-center">
                                      <span className="font-semibold text-sm">
                                        {reply.name || reply.username || "مستخدم"}
                                      </span>
                                      <span className="text-[10px] text-black/50 mr-2">
                                        @{(reply.username || "").replaceAll(" ", "")}
                                      </span>
                                      <span className="text-[10px] text-[#D72229] mr-2">
                                        {timeAgo(reply.createdAt)}
                                      </span>
                                    </div>
                                    <p className="text-sm text-black/80 leading-6">
                                      {reply.content}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1">
                                  <div
                                    onClick={() => handleCommentLike(reply._id)}
                                    className={`w-[40px] h-[28px] rounded-[12px] ${
                                      isReplyLikedByMe ? "bg-[#D72229]" : "bg-[#B4B4B9]"
                                    } flex items-center justify-center gap-1 cursor-pointer`}
                                  >
                                    {replyReactsCount > 0 && (
                                      <span className="text-white text-xs">{replyReactsCount}</span>
                                    )}
                                    <LikeIcon active={false} white={true} />
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              <div className="flex items-center gap-3 bg-[#fff]/50 backdrop-blur-xl p-3 rounded-b-[25px]">
                <div className="w-[50px] h-[50px] rounded-[21px] overflow-hidden shrink-0">
                  <img src={myUserImg || "/imgs/user.png"} className="w-full h-full object-cover" />
                </div>
                <div className="bg-[#000]/10 backdrop-blur-xl w-full flex rounded-[19px]">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={t.writeAnswer}
                    className="flex-1 bg-transparent outline-none p-3"
                  />
                  <button
                    onClick={submitComment}
                    className="bg-white px-4 py-3 rounded-tl-[19px] rounded-b-[19px] text-[#D72229] font-semibold shrink-0 cursor-pointer"
                  >
                    {t.publish}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* أوفرلاي المشاركة */}
      {showShareOverlay && (
        <div className="fixed inset-0 z-[100000] bg-[#000]/10 backdrop-blur-[10px] flex items-center justify-center">
          <div className="w-[90%] max-w-[690px] rounded-[25px] backdrop-blur-xl relative bg-gradient-to-l from-[#fff] to-[#8D8D8D]">
            <div
              onClick={() => setShowShareOverlay(false)}
              className="absolute -top-16 left-1/2 w-[50px] h-[50px] bg-[#000]/15 flex items-center justify-center rounded-full hover:bg-[#fff]/10 transform -translate-x-1/2 cursor-pointer z-9999 transition"
            >
              <img src="/icons/close.svg" alt="close" />
            </div>
             
            <h3 className={`text-lg font-semibold bg-[#fff]/25 backdrop-blur-md p-3 rounded-t-[25px] ${
              language === 'ar' ? 'text-right' : 'text-left'
            }`}>
              {t.sharePost}
            </h3>
            <div className="p-5 bg-gradient-to-l from-[#FFFFFF] bg-[##8D8D8D]">
              <textarea
                placeholder={t.sharePlaceholder}
                value={shareText}
                onChange={(e) => setShareText(e.target.value)}
                className="w-full h-[247px] p-4 rounded-[20px] bg-transparent resize-none outline-none border border-black/10 placeholder:text-sm"
              />
            </div>
            <div className="px-5 pb-5 bg-gradient-to-l from-[#FFFFFF] bg-[##8D8D8D] rounded-b-[25px]">
              <div className="text-right mb-3 font-medium flex items-center justify-between">
                <span>{t.shareInMessage}</span>
              </div>
              <div className="flex items-center gap-3 overflow-x-auto pb-3">
                {loadingFollowers ? (
                  <div className="flex items-center justify-center w-full py-4">
                    <Loader />
                  </div>
                ) : followers.length === 0 ? (
                  <p className="text-xs text-black/50 w-full text-center">
                    {t.noFollowers}
                  </p>
                ) : (
                  followers.map((follower) => {
                    const isSelected = selectedFollowers.includes(follower._id);
                    return (
                      <div
                        key={follower._id}
                        onClick={() => toggleFollowerSelection(follower._id)}
                        className={`flex flex-col items-center gap-1 min-w-[80px] cursor-pointer transition ${
                          isSelected ?  "ring-[#D72229]" : "ring-white"
                        }`}
                      >
                        <div className="relative w-[50px] h-[50px] rounded-full overflow-hidden ring-2 ring-white">
                          <img
                            src={follower.img || "/imgs/user.png"}
                            alt={follower.name}
                            className="w-full h-full object-cover"
                          />
                          {isSelected && (
                            <div className="absolute inset-0 bg-[#D72229]/40 flex items-center justify-center">
                              <span className="text-white text-xl font-bold">✓</span>
                            </div>
                          )}
                        </div>
                        <span className="text-xs truncate max-w-[70px]">
                          {follower.name}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
              <div className="flex items-center justify-center">
                <button
                  onClick={handleShare}
                  // className={`w-[300px] mx-auto py-4 rounded-[23px] mt-4 text-white transition ${
                  //   sharing || !shareText.trim()
                  //     ? "bg-black/40 cursor-not-allowed"
                  //     : selectedFollowers.length === 0
                  //     ? "bg-[#D72229] cursor-not-allowed"
                  //     : "bg-[#D72229] hover:bg-[#b91c22] cursor-pointer"
                  // }`}
                  // disabled={sharing || !shareText.trim() || selectedFollowers.length === 0}
                  className={`w-[300px] mx-auto py-4 rounded-[23px] mt-4 text-white transition ${
                  sharing || !shareText.trim()
                    ? "bg-black/40 cursor-not-allowed"
                    : "bg-[#D72229] hover:bg-[#b91c22] cursor-pointer"
                }`}
                disabled={sharing || !shareText.trim()}
                >
                  {sharing ? t.sharing : t.share}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* أوفرلاي الإعجابات */}
      {showLikesOverlay && (
        <div
          className="fixed inset-0 z-[100000] bg-black/10 backdrop-blur-[20px] flex items-center justify-center"
          onClick={() => setShowLikesOverlay(false)}
        >
          <div className="w-[90%] max-w-[690px] rounded-[25px] max-h-[660px] flex flex-col overflow-hidden bg-gradient-to-l from-[#fff] to-[#8D8D8D]">
            <div
              onClick={() => setShowLikesOverlay(false)}
              className="absolute -top-16 left-1/2 w-[50px] h-[50px] bg-[#000]/15 flex items-center justify-center rounded-full hover:bg-[#fff]/10 transform -translate-x-1/2 cursor-pointer z-9999 transition"
            >
              <img src="/icons/close.svg" alt="close" />
            </div>
            <div className="bg-[#fff]/25 backdrop-blur-md px-4 h-[55px] flex items-center">
              <span className="font-semibold text-lg">{t.likesTitle}</span>
            </div>
            <div className="px-5 flex items-center justify-between">
              <p className="text-[13px]">{t.likesBy}</p>
              <p className="text-[13px]">{post.likes.length}</p>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-hidden">
              {Array.isArray(post.likes) && post.likes.length > 0 ? (
                post.likes.map((like: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between py-2 px-4">
                    <div className="flex items-center gap-3">
                      <Link href={`/profile/${like.userid}`}>
                        <div className="w-[54px] h-[54px] rounded-[24px] overflow-hidden cursor-pointer">
                          <img
                            src={like.userimg || "/imgs/user.png"}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </Link>
                      <div className="flex flex-col">
                        <span className="font-medium">{like.name || "مستخدم"}</span>
                        <span className="text-sm text-black/50">
                          @{(like.username || "").replaceAll(" ", "")}
                        </span>
                      </div>
                    </div>
                    {like.userid === myUserId ? null : (
                      <FollowButton
                        followingId={like.userid}
                        serverFollowerIds={like.followerIds || []}
                        requestedFollow={like.requestedFollow || false}
                      />
                    )}
                  </div>
                ))
              ) : (
                <p className="text-center py-6 text-gray-400">{t.noLikes}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

// ============================================================
// 5. مكونات الأيقونات (Icon components)
// ============================================================
function LikeIcon({ active = false, white = true }: { active?: boolean; white?: boolean }) {
  return (
    <img
      src="/icons/like.svg"
      alt=""
      style={{
        filter: active
          ? "invert(27%) sepia(88%) saturate(2997%) hue-rotate(342deg) brightness(91%) contrast(96%)"
          : white
          ? "brightness(0) invert(1)"
          : "none",
      }}
    />
  );
}
function ReplyIcon() {
  return <img src="/icons/comment.svg" alt="" />;
}
function ShareIcon() {
  return <img src="/icons/share.svg" alt="" />;
}
function FooterIcon({
  name,
  filled,
}: {
  name: "heart" | "broken" | "gift" | "comment" | "send" | "download";
  filled?: boolean;
}) {
  return (
    <img
       src={`/imgs/${name}${filled ? "-active" : ""}.svg`}
      alt=""
      className={`w-[18px] h-[18px] object-contain ${filled === false ? "grayscale opacity-50" : ""}`}
    />
  );
}