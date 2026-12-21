// app/chats/_components/MessageItem.tsx
/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable jsx-a11y/alt-text */
'use client';
import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { Message } from "@/types/types";
import VoicePlayer from "./VoicePlayer";
import { MessageMenu } from "./MessageMenu";
import "../css/custom.css";
import wsService from "@/lib/websocketService";
import LocationBubble, { getLocation } from "./LocationBubble";
import VideoBubble from "./VideoBubble";
import { getPdfInfo, PdfInfo } from "./utils/pdfInfo";

// ================= دوال مساعدة للملفات =================
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "https://bo-chat.space";

const getFileIcon = (type: string): string => {
  switch (type) {
    case 'pdf': return '/icons/pdf.svg';
    case 'word': return '/icons/word.svg';
    case 'excel': return '/icons/excel.svg';
    case 'powerpoint': return '/icons/ppt.svg';
    case 'archive': return '/icons/zip.svg';
    case 'text': return '/icons/txt.svg';
    case 'audio': return '/icons/audio-file.svg';
    case 'video': return '/icons/video-file.svg';
    default: return '/icons/file.svg';
  }
};

// const formatFileSize = (bytes: number): string => {
//   if (bytes === 0) return '0 B';
//   const k = 1024;
//   const sizes = ['B', 'KB', 'MB', 'GB'];
//   const i = Math.floor(Math.log(bytes) / Math.log(k));
//   return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
// };
const formatFileSize = (bytes: number): string => {
  if (!bytes) return '0 بايت';
  if (bytes < 1024) return `${bytes} بايت`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} كيلو بايت`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} م.ب`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} ج.ب`;
};

const getFileExtension = (fileName: string): string => {
  if (!fileName) return '';
  const ext = fileName.split('.').pop();
  return ext ? ext.toUpperCase() : '';
};

const isDocumentFile = (type: string): boolean => {
  const docTypes = ['pdf', 'word', 'excel', 'powerpoint', 'archive', 'text', 'file'];
  return docTypes.includes(type);
};

const resolveMediaItem = (item: any): string | null => {
  if (!item) return null;
  if (item instanceof File || item instanceof Blob) {
    return URL.createObjectURL(item);
  }
  const raw = typeof item === "string" ? item : item.url || item.fileContent;
  if (!raw || typeof raw !== "string") return null;
  return /^(https?:|data:|blob:)/.test(raw)
    ? raw
    : `${API_BASE}${raw.startsWith("/") ? "" : "/"}${raw}`;
};

const useMediaUrl = (media: any) =>
  useMemo(() => {
    if (!media) return null;
    return resolveMediaItem(Array.isArray(media) ? media[0] : media);
  }, [media]);

const useGroupUrls = (msgs?: Message[]) =>
  useMemo(() => {
    if (!msgs || msgs.length < 2) return [];
    return msgs
      .map((g) => {
        const media = g.media ?? (g as any).fileData;
        return resolveMediaItem(Array.isArray(media) ? media[0] : media);
      })
      .filter(Boolean) as string[];
  }, [msgs]);

// ================= تحويل اللينكات في النص لروابط قابلة للضغط =================
const URL_SPLIT_REGEX = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;
const URL_TEST_REGEX = /^(https?:\/\/|www\.)/i;

const renderLinkedText = (text?: string) => {
  if (!text) return null;
  return text.split(URL_SPLIT_REGEX).map((part, i) => {
    if (!part) return null;
    if (URL_TEST_REGEX.test(part)) {
      const href = part.startsWith('http') ? part : `https://${part}`;
      return (
        <a
          key={i}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          dir="ltr"
          style={{ textDecoration: 'underline', color: 'inherit', wordBreak: 'break-all' }}
        >
          {part}
        </a>
      );
    }
    return <span key={i}>{part}</span>;
  });
};

// ================= معاينة اللينك (عبر السوكت) =================
const FIRST_URL_REGEX = /(https?:\/\/[^\s]+|www\.[^\s]+)/i;

const extractFirstUrl = (text?: string): string | null => {
  if (!text) return null;
  const match = text.match(FIRST_URL_REGEX);
  if (!match) return null;
  const url = match[0].replace(/[.,;:!?)]+$/, '');
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
};

const getHostname = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

type LinkPreview = { title?: string; description?: string; image?: string | null };
const linkPreviewCache = new Map<string, LinkPreview | null>();

const useLinkPreview = (url: string | null) => {
  const [preview, setPreview] = useState<LinkPreview | null>(
    url ? linkPreviewCache.get(url) ?? null : null
  );

  useEffect(() => {
    if (!url) {
      setPreview(null);
      return;
    }
    if (linkPreviewCache.has(url)) {
      setPreview(linkPreviewCache.get(url) ?? null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
         const data: any = await wsService.request('chat.getLinkPreview', { url });
        const p: LinkPreview = {
          title: data?.title,
          description: data?.description,
          image: data?.image ?? data?.thumbnail ?? data?.ogImage ?? null,
        };
        linkPreviewCache.set(url, p);
        if (!cancelled) setPreview(p);
      } catch {
         linkPreviewCache.set(url, null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [url]);

  return preview;
};

export const MessageItem = ({
  m,
  myId,
  index,
  recieverImg,
  prevMessage,
  isGroupAdmin = false,
  onReact,
 onLikeChange,
  onEdit,
  onReply,
  onTranslate,
  onDelete,
  onCopy,
  showReactions = true,
  onRetry,
  onImageClick,
  onFileClick,
  translation,
  isTranslating,
  onCopyTranslation,
  onClearTranslation,
  onCallBack,
  onJumpToMessage,
//   onShareClick,
//   groupMessages,
// }: {
  onShareClick,
  onOpenViewOnce,
  openingViewOnceId,
  groupMessages,
}: {
  m: Message;
  myId: string | null;
  onRetry: (m: Message) => void;
  index: number;
  recieverImg: string;
  prevMessage?: Message;
  isGroupAdmin?: boolean;
  onReact?: (messageId: string, emoji: string) => void;
    onLikeChange?: (messageId: string, userId: string, liked: boolean) => void;
  onEdit?: (message: Message) => void;
  onReply?: (message: Message) => void;
  onTranslate?: (message: Message) => void;
  onDelete?: (message: Message) => void;
  onCopy?: (text: string) => void;
  showReactions?: boolean;
  onImageClick?: (imageUrl: string, allImages?: string[]) => void;
  onFileClick?: (fileUrl: string, fileName: string) => void;
  translation?: string;
  isTranslating?: boolean;
  onCopyTranslation?: (text: string) => void;
  onClearTranslation?: () => void;
  onCallBack?: (m: Message) => void;
  onJumpToMessage?: (messageId: string) => void;
  onShareClick?: (share: NonNullable<Message['share']>) => void;
  onOpenViewOnce?: (message: Message) => void;
  openingViewOnceId?: string | null;
  groupMessages?: Message[];
}) => {
  const mine = m.sender === myId;
  const isMediaMsg =
  m.type === 'image' || m.type === 'video' || isDocumentFile(m.type);

const captionText =
  isMediaMsg &&
  !m._deleted &&
  !(m as any).viewOnce &&
  typeof m.message === 'string' &&
  m.message.trim() &&
  m.message.trim() !== (m.fileName || '').trim()
    ? m.message.trim()
    : '';
   
  const isMessageRead =
  (m as any)._readLocal === true ||
  (m as any).isRead === true ||
  (m as any).read === true ||
  (m as any).seen === true ||
  (m as any).isSeen === true ||
  (m as any).readBy === myId ||
  (Array.isArray((m as any).readBy) && (m as any).readBy.length > 0) ||
  (Array.isArray((m as any).seenBy) && (m as any).seenBy.length > 0);
  const isThird = (index + 1) % 2 === 0;
  const mediaUrl = useMediaUrl(m.media ?? (m as any).fileData);

    // لو الـ PDF راجع من السيرفر من غير عدد صفحات/معاينة، نحسبهم من الرابط
  const [pdfInfo, setPdfInfo] = useState<PdfInfo | null>(null);
  const isPdfMsg =
    m.type === 'pdf' || /\.pdf$/i.test((m as any).fileName || '');
  const needsPdfInfo =
    isPdfMsg &&
    !m._deleted &&
    !!mediaUrl &&
    !((m as any).pageCount && (m as any).thumbnail);

  useEffect(() => {
    if (!needsPdfInfo || !mediaUrl) return;
    let cancelled = false;
    getPdfInfo(mediaUrl).then((info) => {
      if (!cancelled && info) setPdfInfo(info);
    });
    return () => {
      cancelled = true;
    };
  }, [needsPdfInfo, mediaUrl]);

  const videoUrls = useMemo(() => {
  const media = m.media ?? (m as any).fileData;
  if (m.type !== 'video' || !Array.isArray(media) || media.length < 2) return [];
  return media.map((x: any) => resolveMediaItem(x)).filter(Boolean) as string[];
}, [m.media, m.type]);

const videoPosters = useMemo(() => {
  const files = (m as any).files;
  if (!Array.isArray(files)) return [];
  return files.map((f: any) => (f?.thumbnail ? resolveMediaItem(f.thumbnail) : undefined));
}, [(m as any).files]);

  const groupUrls = useGroupUrls(groupMessages);
  // const firstUrl = m.type === 'text' || !m.type ? extractFirstUrl(m.message) : null;
  // const linkPreview = useLinkPreview(firstUrl);
const loc = getLocation(m);
  // const loc = m.type === 'text' || !m.type ? parseLocation(m.message) : null;
const firstUrl = !loc && (m.type === 'text' || !m.type) ? extractFirstUrl(m.message) : null;
const linkPreview = useLinkPreview(firstUrl);

const locationTime = (() => {
  const d = new Date(m.timestamp);
  const h = d.getHours();
  return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h >= 12 ? 'مساء' : 'صباحًا'}`;
})();


  const [showMenu, setShowMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const messageRef = useRef<HTMLDivElement>(null);
  const touchTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [liked, setLiked] = useState(m.likes?.includes(myId ?? ""));
  const [likesCount, setLikesCount] = useState(m.likes?.length || 0);
  const [reactions, setReactions] = useState<string[]>(m.likes || []);
  const pendingLikeRef = useRef(false);

  useEffect(() => {
   if (pendingLikeRef.current) return;
  setLiked(m.likes?.includes(myId ?? ""));
  setLikesCount(m.likes?.length || 0);
  setReactions(m.likes || []);
}, [m.likes, myId]);

const handleLike = async () => {
  if (!myId || !m._id) return;
  if (typeof m._id === 'string' && m._id.startsWith('tmp-')) return;

  const wasLiked = !!liked;
  pendingLikeRef.current = true;

  setLiked(!wasLiked);
  setLikesCount((prev) => (wasLiked ? Math.max(prev - 1, 0) : prev + 1));
  setReactions((prev) =>
    wasLiked ? prev.filter((r) => r !== '❤️') : [...prev, '❤️']
  );

  try {
    if ((m as any).groupId) {
      await wsService.request('group.reactMessage', {
        messageId: m._id,
        react: wasLiked ? null : '❤️',
      });
    } else {
      await wsService.request('chat.reactMessage', { messageId: m._id });
    }
    onLikeChange?.(m._id, myId, !wasLiked);
  } catch (err) {
    console.error('LIKE ERROR', err);
    setLiked(wasLiked);
    setLikesCount((prev) => (wasLiked ? prev + 1 : Math.max(prev - 1, 0)));
    setReactions((prev) =>
      wasLiked ? [...prev, '❤️'] : prev.filter((r) => r !== '❤️')
    );
  } finally {
    setTimeout(() => {
      pendingLikeRef.current = false;
    }, 1500);
  }
};

  

  const handleLongPress = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    let clientX: number, clientY: number;

    if ('touches' in e) {
      const touch = e.touches[0];
      clientX = touch.clientX;
      clientY = touch.clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    setMenuPosition({ x: clientX, y: clientY });
    setShowMenu(true);
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
    touchTimerRef.current = setTimeout(() => {
      handleLongPress(e);
    }, 500);
  }, [handleLongPress]);

  const handleTouchEnd = useCallback(() => {
    if (touchTimerRef.current) {
      clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
  }, []);

  const handleTouchMove = useCallback(() => {
    if (touchTimerRef.current) {
      clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
  }, []);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).catch(console.error);
  };

  const isSameDay = (d1: Date, d2: Date) =>
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();

  const getDateLabel = (date: Date) => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (isSameDay(date, today)) return "اليوم";
    if (isSameDay(date, yesterday)) return "أمس";

    return date.toLocaleDateString("ar-EG", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const messageDate = new Date(m.timestamp);
  const showDateHeader = !prevMessage || !isSameDay(new Date(prevMessage.timestamp), messageDate);
  const dateLabel = getDateLabel(messageDate);

  const hasLike = likesCount > 0 && showReactions;
const rowClass = `relative flex flex-row items-center gap-1 ${mine ? "" : "flex-row-reverse"}`;
const rowStyle: React.CSSProperties = hasLike ? { marginBottom: 18 } : {};

  const UploadSpinner = () => (
    <div
      style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 20,
        background: 'rgba(0,0,0,0.35)',
        borderRadius: '50%',
        width: 44,
        height: 44,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg className="animate-spin" width="26" height="26" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" opacity="0.3" />
        <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  );

 
  const ProgressCircle = ({ value }: { value: number }) => {
    const radius = 18;
    const stroke = 3;
    const normalized = radius - stroke * 2;
    const circumference = normalized * 2 * Math.PI;
    const offset = circumference - (value / 100) * circumference;

//     const UploadSpinner = () => (
//   <div
//     style={{
//       position: 'absolute',
//       top: '50%',
//       left: '50%',
//       transform: 'translate(-50%, -50%)',
//       zIndex: 20,
//       background: 'rgba(0,0,0,0.35)',
//       borderRadius: '50%',
//       width: 44,
//       height: 44,
//       display: 'flex',
//       alignItems: 'center',
//       justifyContent: 'center',
//     }}
//   >
//     <svg className="animate-spin" width="26" height="26" viewBox="0 0 24 24" fill="none">
//       <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" opacity="0.3" />
//       <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round" />
//     </svg>
//   </div>
// );

    return (
      <svg width={40} height={40}>
        <circle
          stroke="#fee2e2"
          fill="transparent"
          strokeWidth={stroke}
          r={normalized}
          cx={20}
          cy={20}
        />
        <circle
          stroke="#dc2626"
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={`${circumference} ${circumference}`}
          style={{ strokeDashoffset: offset, transition: "0.2s" }}
          r={normalized}
          cx={20}
          cy={20}
        />
      </svg>
    );
  };

const renderLikeIcon = (_extra?: string) =>
  likesCount > 0 && showReactions ? (
    <div
      style={{
        position: 'absolute',
        bottom: -10,
        ...(mine ? { left: 12 } : { right: 12 }),
        width: 24,
        height: 24,
        borderRadius: '50%',
        background: '#FFFFFF',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 5,
      }}
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#D72229" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 10v12" />
        <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
      </svg>
    </div>
  ) : null;
  
  // ================= شكل الذيل (Tail) =================
  const renderTail = (bgColor: string) => (
    <div
      style={{
        position: 'absolute',
        width: 15,
        height: 15,
        top: '50%',
        [mine ? 'right' : 'left']: -4,
        transform: 'translateY(-50%) rotate(45deg)',
        borderRadius: 3,
        background: bgColor,
        opacity: 1,
      }}
    />
  );

    // ذيل الرسالة الطويلة (مربع 15×15 مايل 45° بارز من نص الجنب)
 
  const renderLongTail = (bgColor: string) => (
  <div
    style={{
      position: 'absolute',
      width: 15,
      height: 15,
      top: '50%',
      [mine ? 'right' : 'left']: -6,
      transform: 'translateY(-50%) rotate(45deg)',
      borderRadius: 4,
      background: bgColor,
      pointerEvents: 'none',
    }}
  />
);

const renderCaptionInside = (color?: string) =>
  captionText ? (
    <div
      dir="rtl"
      className="whitespace-pre-wrap break-words"
      style={{
        fontFamily: 'Cairo, sans-serif',
        fontWeight: 600,
        fontSize: 15,
        lineHeight: 1.7,
        textAlign: 'right',
        padding: '8px 4px 2px',
        color: color ?? (mine ? '#FFFFFF' : '#D72229'),
      }}
    >
      {renderLinkedText(captionText)}
    </div>
  ) : null;
  // ================= عرض رسالة محذوفة =================
  const renderDeletedMessage = () => {
    return (
       <div className={rowClass} style={rowStyle}>
        <div
          style={{
            width: 233,
            minHeight: 60,
            height: 'auto',
            borderRadius: 25,
            background: '#F3F5FF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            padding: '10px 14px',
            boxSizing: 'border-box',
          }}
          dir="rtl"
        >
          <img
            src="/imgs/ImageDelete.svg"
            alt="deleted"
            style={{ width: 14, height: 17, flexShrink: 0, objectFit: 'contain' }}
          />
          <span
            style={{
              fontFamily: 'Cairo, sans-serif',
              fontWeight: 600,
              fontStyle: 'normal',
              fontSize: 14,
              lineHeight: '20px',
              letterSpacing: '0%',
              textAlign: 'right',
              color: '#B4B4B9',
            }}
          >
            تمت إزالة هذه الرسالة بواسطة المرسل
          </span>
        </div>
      </div>
    );
  };

  // ================= عرض الملف =================
const getFileTypeLabel = (
  fileName: string,
  mimeType?: string,
  msgType?: string,
  fileUrl?: string
): string => {
  const typeMap: Record<string, string> = {
    pdf: 'PDF',
    word: 'WORD',
    excel: 'EXCEL',
    powerpoint: 'PPT',
    archive: 'ZIP',
    text: 'TXT',
  };
  const t = (msgType || '').toLowerCase();
  if (typeMap[t]) return typeMap[t];

  // 2) من امتداد اسم الملف (أو من الـ URL كـ fallback)
  const extractExt = (str?: string): string => {
    if (!str) return '';
    const clean = str.split('?')[0].split('#')[0].trim();
    const idx = clean.lastIndexOf('.');
    if (idx <= 0 || idx === clean.length - 1) return '';
    const e = clean.slice(idx + 1).toLowerCase();
    return /^[a-z0-9]{1,5}$/.test(e) ? e : '';
  };

  const extMap: Record<string, string> = {
    pdf: 'PDF',
    doc: 'WORD', docx: 'WORD',
    xls: 'EXCEL', xlsx: 'EXCEL',
    ppt: 'PPT', pptx: 'PPT',
    txt: 'TXT',
    zip: 'ZIP', rar: 'ZIP', '7z': 'ZIP',
    // png: 'IMG', jpg: 'IMG', jpeg: 'IMG', gif: 'IMG', webp: 'IMG',
        jpeg: 'JPG',
  };

  const ext = extractExt(fileName) || extractExt(fileUrl);
  if (extMap[ext]) return extMap[ext];
  if (ext) return ext.toUpperCase();

  // 3) من mimeType
  const mime = (mimeType || '').toLowerCase();
  if (mime.includes('pdf')) return 'PDF';
  if (mime.includes('word') || mime.includes('wordprocessingml')) return 'WORD';
  if (mime.includes('excel') || mime.includes('spreadsheetml')) return 'EXCEL';
  if (mime.includes('powerpoint') || mime.includes('presentationml')) return 'PPT';
  if (mime.includes('zip') || mime.includes('rar') || mime.includes('compressed')) return 'ZIP';
  if (mime.startsWith('image/')) return 'IMG';
  if (mime.startsWith('text/')) return 'TXT';

  // 4) لو m.type قيمة مش معروفة (مثلاً 'document') اعرضيها بدل FILE
  if (t && t !== 'file') return t.toUpperCase();

  return 'FILE';
};

// استخراج اسم الملف من الـ URL
const extractFileNameFromUrl = (url?: string): string => {
  if (!url) return '';
  try {
    const u = new URL(url, API_BASE);
    const last = decodeURIComponent(u.pathname.split('/').pop() || '');
    return /\.[a-z0-9]{1,5}$/i.test(last) ? last : '';
  } catch {
    return '';
  }
};

const getUploadedFileName = (
  m: any,
  fileUrl: string,
  fallbackLabel: string
): string => {
  const direct =
    m.fileName ||
    m.filename ||
    m.originalName ||
    m.originalFileName ||
    m.fileOriginalName ||
    m.name;
  if (typeof direct === 'string' && direct.trim()) return direct.trim();

  const fromUrl = extractFileNameFromUrl(fileUrl);
  if (fromUrl) return fromUrl;

  const msg = (m.message || '').trim();
  if (msg && /\.[a-z0-9]{1,5}$/i.test(msg)) return msg;

  return fallbackLabel;
};

// يقطع الاسم من النص ويسيب الامتداد: 19298324-2819... .jpg
const truncateMiddle = (name: string, max = 24): string => {
  if (name.length <= max) return name;
  const dot = name.lastIndexOf('.');
  const ext = dot > 0 ? name.slice(dot) : '';
  const base = dot > 0 ? name.slice(0, dot) : name;
  const keep = Math.max(6, max - ext.length - 3);
  return `${base.slice(0, keep)}...${ext}`;
};

const renderFileMessage = () => {
  const fileUrl = mediaUrl || '';

  const fileTypeLabel = getFileTypeLabel(
    m.fileName || m.message || '',
    (m as any).mimeType ||
      (m as any).fileType ||
      (m as any).fileMimeType ||
      (m as any).contentType,
    m.type,
    fileUrl
  );

  const fileName = getUploadedFileName(m, fileUrl, fileTypeLabel);
  const fileSize = m.fileSize || 0;
  const fileExtension = fileTypeLabel;

  // const pages = (m as any).pageCount as number | undefined;
  // const thumb = (m as any).thumbnail
  //   ? resolveMediaItem((m as any).thumbnail)
  //   : null;
    const pages = ((m as any).pageCount ?? pdfInfo?.pageCount) as number | undefined;
  const thumb = (m as any).thumbnail
    ? resolveMediaItem((m as any).thumbnail)
    : pdfInfo?.thumbnail || null;

  const cardBg = mine ? '#D72229' : '#F3F5FF';
  const titleColor = mine ? '#FFFFFF' : '#D72229';
  const detailsColor = mine ? 'rgba(255,255,255,0.75)' : '#B4B4B9';
  const badgeBg = mine ? '#FFFFFF' : '#D72229';
  const badgeColor = mine ? '#D72229' : '#FFFFFF';

  // الترتيب هنا مهم جداً عشان الـ RTL
  // المصفوفة: النوع - الحجم - الصفحات
  // هتتعرض في الشاشة من اليمين لليسار: النوع (يمين) - الحجم (نص) - الصفحات (شمال)
  const detailsParts = [
    fileExtension,                         // PDF
    formatFileSize(fileSize),              // 40 م.ب
    // pages ? `${pages} صفحات` : null,       // 10 صفحات (لو موجود)
        pages ? (pages === 1 ? 'صفحة واحدة' : pages === 2 ? 'صفحتان' : `${pages} ${pages <= 10 ? 'صفحات' : 'صفحة'}`) : null,
  ].filter(Boolean);

  return (
    <div className={rowClass} style={rowStyle}>
      <div
        dir="rtl"
        style={{
          position: 'relative',
          width: 300,
          borderRadius: 30,
          background: cardBg,
          overflow: 'hidden',
          cursor: 'pointer',
        }}
        className={`${isThird ? (mine ? 'message-mine' : 'message-other') : ''} ${
          m._sendFailed ? 'opacity-60' : ''
        }`}
        onClick={(e) => {
          e.stopPropagation();
          if (fileUrl && onFileClick) onFileClick(fileUrl, fileName);
          else if (fileUrl) window.open(fileUrl, '_blank');
        }}
        onDoubleClick={() => handleLike()}
      >
        {thumb && (
          <img
            src={thumb}
            alt="preview"
            style={{
              width: '100%',
              height: 110,
              objectFit: 'cover',
              objectPosition: 'top',
              display: 'block',
            }}
          />
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '14px 16px',
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 20,
              background: badgeBg,
              color: badgeColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'Cairo, sans-serif',
              fontWeight: 600,
              fontSize:
                fileExtension.length >= 5
                  ? 10
                  : fileExtension.length === 4
                  ? 12
                  : 15,
              flexShrink: 0,
            }}
          >
            {fileExtension}
          </div>

          <div style={{ flex: 1, minWidth: 0, textAlign: 'right' }}>
            <div
              dir="ltr"
              title={fileName}
              style={{
                fontFamily: 'Cairo, sans-serif',
                fontWeight: 600,
                fontSize: 17,
                color: titleColor,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                textAlign: 'right',
              }}
            >
              {truncateMiddle(fileName)}
              {/* {fileName} */}
            </div>

            {/* التفاصيل: النوع - الحجم - الصفحات */}
            <div
              dir="rtl"
              style={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 6,
                marginTop: 4,
                fontFamily: 'Cairo, sans-serif',
                fontWeight: 500,
                fontSize: 13,
                color: detailsColor,
              }}
            >
              {detailsParts.map((part, i) => (
                <span
                  key={i}
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  {i > 0 && (
                    <span style={{ opacity: 0.6, lineHeight: 1 }}>•</span>
                  )}
                  <span style={{ whiteSpace: 'nowrap' }}>{part}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {typeof m.uploadProgress === 'number' && (
          <div
            style={{
              height: 3,
              background: mine ? 'rgba(255,255,255,0.3)' : '#E5E7EB',
            }}
          >
            <div
              style={{
                width: `${m.uploadProgress}%`,
                height: '100%',
                background: mine ? '#FFFFFF' : '#D72229',
              }}
            />
          </div>
        )}
      </div>

      {renderLikeIcon()}
    </div>
  );
};

  // ================= عرض الصورة =================
  const renderImageMessage = () => {
    if (!mediaUrl) return null;

    return (
       <div className={rowClass} style={rowStyle}>
        <div
          style={{ position: "relative", display: "inline-block" }}
          onDoubleClick={() => handleLike()}
        >
          {/* <div
            className={`flex items-center overflow-hidden w-[200px] max-h-[250px] p-4 rounded-[18px] ${
              mine ? "bg-[#D72229]" : "bg-[#F3F5FF]"
            } ${isThird ? (mine ? "message-mine" : "message-other") : ""}`}
            onClick={() => {
              if (onImageClick && mediaUrl) {
                onImageClick(mediaUrl);
              }
            }}
          >
            <img
              src={mediaUrl}
              style={{
                maxWidth: "100%",
                opacity: typeof m.uploadProgress === "number" ? 0.6 : 1,
              }}
              className="rounded-[18px] object-cover cursor-pointer"
              alt="image"
              loading="lazy"
              referrerPolicy="no-referrer"
              width={180}
              height={230}
            />
          </div> */}

          <div
  className={`flex flex-col overflow-hidden w-[200px] p-4 rounded-[18px] ${
    mine ? "bg-[#D72229]" : "bg-[#F3F5FF]"
  } ${isThird ? (mine ? "message-mine" : "message-other") : ""}`}
  onClick={() => {
    if (onImageClick && mediaUrl) onImageClick(mediaUrl);
  }}
>
  <img
    src={mediaUrl}
    style={{
      maxWidth: "100%",
      maxHeight: 230,
      opacity: typeof m.uploadProgress === "number" ? 0.6 : 1,
    }}
    className="rounded-[18px] object-cover cursor-pointer"
    alt="image"
    loading="lazy"
    referrerPolicy="no-referrer"
    width={180}
    height={230}
  />
  {renderCaptionInside()}
</div>

          {renderTail(mine ? '#D72229' : '#F3F5FF')}

          {typeof m.uploadProgress === "number" && (
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
              }}
            >
              <ProgressCircle value={m.uploadProgress} />
            </div>
          )}

          {renderLikeIcon(" brightness(90%) contrast(95%)")}
        </div>
      </div>
    );
  };

  // ================= عرض مجموعة صور (ستاك مروحة) =================
  // const renderImageStack = () => {
  //   const MAX_VISIBLE = 7;
  //   const urls = groupUrls.slice(0, MAX_VISIBLE);
  //   const extra = groupUrls.length - urls.length;

  //   const getLayer = (i: number) => {
  //     if (i === 0) return { rotate: 0, x: 0, y: 0 };
  //     if (i === 1) return { rotate: 8, x: 10, y: -6 };
  //     if (i === 2) return { rotate: -8, x: -10, y: -10 };
  //     return { rotate: 0, x: 0, y: -6 - (i - 2) * 7 };
  //   };
  //   const extraTop = Math.max(0, urls.length - 3) * 7;
  //   const containerWidth = 170;

  //   const uploading = (groupMessages || []).filter(
  //     (g) => typeof g.uploadProgress === "number"
  //   );
  //   const avgProgress = uploading.length
  //     ? Math.round(
  //         uploading.reduce((s, g) => s + (g.uploadProgress || 0), 0) / uploading.length
  //       )
  //     : null;

  //   return (
  //      <div className={rowClass} style={rowStyle}>
  //       <div
  //         style={{
  //           position: "relative",
  //           width: containerWidth,
  //           height: 190 + extraTop,
  //           margin: "8px 14px 0",
  //         }}
  //         className="cursor-pointer"
  //         onClick={() => onImageClick?.(groupUrls[0], groupUrls)}
  //         onDoubleClick={() => handleLike()}
  //       >
  //         {urls.map((url, i) => {
  //           const { rotate, x, y } = getLayer(i);
  //           return (
  //             <div
  //               key={url + i}
  //               className="absolute overflow-hidden shadow-md"
  //               style={{
  //                 width: 138,
  //                 height: 156,
  //                 top: "50%",
  //                 left: "50%",
  //                 marginTop: -78,
  //                 marginLeft: -69,
  //                 borderRadius: 18,
  //                 border: "2px solid #fff",
  //                 transform: `translate(${x}px, ${y}px) rotate(${rotate}deg)`,
  //                 zIndex: urls.length - i,
  //                 opacity: avgProgress !== null ? 0.6 : 1,
  //               }}
  //             >
  //               <img
  //                 src={url}
  //                 alt={`image ${i + 1}`}
  //                 className="w-full h-full object-cover"
  //                 loading="lazy"
  //                 referrerPolicy="no-referrer"
  //               />
  //               {i === 0 && extra > 0 && (
  //                 <div className="absolute bottom-2 left-2 bg-black/60 text-white text-[12px] font-bold px-2 py-0.5 rounded-full">
  //                   +{extra}
  //                 </div>
  //               )}
  //             </div>
  //           );
  //         })}

  //         {avgProgress !== null && (
  //           <div
  //             style={{
  //               position: "absolute",
  //               top: "50%",
  //               left: "50%",
  //               transform: "translate(-50%, -50%)",
  //               zIndex: 50,
  //             }}
  //           >
  //             <ProgressCircle value={avgProgress} />
  //           </div>
  //         )}
  //       </div>

   
        {/* {renderLikeIcon()} */}
  //     </div>
  //   );
  // };
  // ================= عرض مجموعة صور (ستاك مروحة) =================
  const renderImageStack = () => {
    const MAX_VISIBLE = 7;
    const urls = groupUrls.slice(0, MAX_VISIBLE);
    const extra = groupUrls.length - urls.length;

    const getLayer = (i: number) => {
      if (i === 0) return { rotate: 0, x: 0, y: 0 };
      if (i === 1) return { rotate: 8, x: 10, y: -6 };
      if (i === 2) return { rotate: -8, x: -10, y: -10 };
      return { rotate: 0, x: 0, y: -6 - (i - 2) * 7 };
    };
    const extraTop = Math.max(0, urls.length - 3) * 7;
    const containerWidth = 170;

    const uploading = (groupMessages || []).filter(
      (g) => typeof g.uploadProgress === "number"
    );
    const avgProgress = uploading.length
      ? Math.round(
          uploading.reduce((s, g) => s + (g.uploadProgress || 0), 0) / uploading.length
        )
      : null;

    return (
      <div className={rowClass} style={rowStyle}>
        <div className="flex flex-col items-center">
          <div
            style={{
              position: "relative",
              width: containerWidth,
              height: 190 + extraTop,
              margin: "8px 14px 0",
            }}
            className="cursor-pointer"
            onClick={() => onImageClick?.(groupUrls[0], groupUrls)}
            onDoubleClick={() => handleLike()}
          >
            {urls.map((url, i) => {
              const { rotate, x, y } = getLayer(i);
              return (
                <div
                  key={url + i}
                  className="absolute overflow-hidden shadow-md"
                  style={{
                    width: 138,
                    height: 156,
                    top: "50%",
                    left: "50%",
                    marginTop: -78,
                    marginLeft: -69,
                    borderRadius: 18,
                    border: "2px solid #fff",
                    transform: `translate(${x}px, ${y}px) rotate(${rotate}deg)`,
                    zIndex: urls.length - i,
                    opacity: avgProgress !== null ? 0.6 : 1,
                  }}
                >
                  <img
                    src={url}
                    alt={`image ${i + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  {i === 0 && extra > 0 && (
                    <div className="absolute bottom-2 left-2 bg-black/60 text-white text-[12px] font-bold px-2 py-0.5 rounded-full">
                      +{extra}
                    </div>
                  )}
                </div>
              );
            })}

            {avgProgress !== null && (
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  zIndex: 50,
                }}
              >
                <ProgressCircle value={avgProgress} />
              </div>
            )}
          </div>

          {captionText && (
            <div
              className="rounded-[18px] px-3 py-1"
              style={{ background: mine ? '#D72229' : '#F3F5FF', maxWidth: 200 }}
            >
              {renderCaptionInside()}
            </div>
          )}
        </div>

        {renderLikeIcon()}
      </div>
    );
  };
  // ================= عرض الفيديو =================
// const renderVideoMessage = () => {
//   if (!mediaUrl) return null;

//   return (
//     <div className={rowClass} style={rowStyle}>
//       <div
//         style={{ position: "relative", display: "inline-block" }}
//         onDoubleClick={() => handleLike()}
//       >
//         <div
//           className={`overflow-hidden rounded-[18px] ${
//             mine ? "bg-[#D72229]" : "bg-[#F3F5FF]"
//           } ${isThird ? (mine ? "message-mine" : "message-other") : ""}`}
//           style={{ width: 200, height: 160 }}
//         >
//           <video
//             src={mediaUrl}
//             controls
//             controlsList="nodownload noremoteplayback"
//             disablePictureInPicture
//             style={{
//               width: "100%",
//               height: "100%",
//               objectFit: "cover",
//               display: "block",
//               opacity: typeof m.uploadProgress === "number" ? 0.6 : 1,
//             }}
//           />
//         </div>

//         {renderTail(mine ? '#D72229' : '#F3F5FF')}

//         {typeof m.uploadProgress === "number" && (
//           <div
//             style={{
//               position: "absolute",
//               top: "50%",
//               left: "50%",
//               transform: "translate(-50%, -50%)",
//             }}
//           >
//             <ProgressCircle value={m.uploadProgress} />
//           </div>
//         )}

//         {renderLikeIcon(" brightness(90%) contrast(95%)")}
//       </div>
//     </div>
//   );
// };

const renderVideoMessage = () => {
  if (!mediaUrl) return null;

  // ===== أكتر من فيديو =====
  if (videoUrls.length > 1) {
    const MAX_VISIBLE = 4;
    const visible = videoUrls.slice(0, MAX_VISIBLE);
    const extra = videoUrls.length - visible.length;
    const bg = mine ? '#D72229' : '#F3F5FF';
    const uploading = typeof m.uploadProgress === 'number';

    return (
      <div className={rowClass} style={rowStyle}>
        <div style={{ position: 'relative', display: 'inline-block' }} onDoubleClick={() => handleLike()}>
          <div
            className={`${isThird ? (mine ? 'message-mine' : 'message-other') : ''} ${m._sendFailed ? 'opacity-60' : ''}`}
            style={{
              width: 280,
              padding: 8,
              borderRadius: 25,
              background: bg,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 6,
            }}
          >
            {visible.map((url, i) => (
              <div
                key={url + i}
                style={{ position: 'relative', height: 150, borderRadius: 18, overflow: 'hidden', background: '#000' }}
              >
                <video
                  src={url}
                  poster={videoPosters[i] || undefined}
                  controls
                  playsInline
                  preload="metadata"
                  controlsList="nodownload noremoteplayback"
                  disablePictureInPicture
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                    opacity: uploading ? 0.6 : 1,
                  }}
                />
                {/* <VideoBubble
  src={url}
  poster={videoPosters[i] || undefined}
  radius={18}
  buttonSize={36}
  style={{
    width: '100%',
    height: '100%',
    opacity: uploading ? 0.6 : 1,
  }}
/> */}
                {i === visible.length - 1 && extra > 0 && (
                  <div
                    className="absolute inset-0 flex items-center justify-center text-white font-bold text-[20px] pointer-events-none"
                    style={{ background: 'rgba(0,0,0,0.5)' }}
                  >
                    +{extra}
                  </div>
                )}
              </div>
            ))}
          </div>

          {renderTail(bg)}

          {/* {uploading && (
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
              <ProgressCircle value={m.uploadProgress as number} />
            </div>
          )} */}
{uploading && <UploadSpinner />}
          {renderLikeIcon()}
        </div>
      </div>
    );
  }

  // ===== فيديو واحد (زي ما كان) =====
  return (
    <div className={rowClass} style={rowStyle}>
      <div style={{ position: 'relative', display: 'inline-block' }} onDoubleClick={() => handleLike()}>
        {/* <div
          className={`overflow-hidden rounded-[18px] ${mine ? 'bg-[#D72229]' : 'bg-[#F3F5FF]'} ${
            isThird ? (mine ? 'message-mine' : 'message-other') : ''
          }`}
          style={{ width: 200, height: 160 }}
        >
          <video
            src={mediaUrl}
            controls
            controlsList="nodownload noremoteplayback"
            disablePictureInPicture
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              opacity: typeof m.uploadProgress === 'number' ? 0.6 : 1,
            }}
          />
        </div> */}

<div
  className={`overflow-hidden rounded-[18px] ${mine ? 'bg-[#D72229]' : 'bg-[#F3F5FF]'} ${
    isThird ? (mine ? 'message-mine' : 'message-other') : ''
  }`}
  style={{ width: 200, padding: captionText ? '0 0 8px' : 0 }}
>
  <div style={{ width: 200, height: 160 }}>
    <video
      src={mediaUrl}
      controls
      controlsList="nodownload noremoteplayback"
      disablePictureInPicture
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        display: 'block',
        opacity: typeof m.uploadProgress === 'number' ? 0.6 : 1,
      }}
    />
  </div>
  {captionText && <div style={{ padding: '0 12px' }}>{renderCaptionInside()}</div>}
</div>

        {renderTail(mine ? '#D72229' : '#F3F5FF')}

        {/* {typeof m.uploadProgress === 'number' && (
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
            <ProgressCircle value={m.uploadProgress} />
          </div>
        )} */}
        {typeof m.uploadProgress === 'number' && <UploadSpinner />}

        {renderLikeIcon(' brightness(90%) contrast(95%)')}
      </div>
    </div>
  );
};

  // ================= عرض الصوت =================
  const renderAudioMessage = () => {
    if (!mediaUrl) return null;

    return (
       <div className={rowClass} style={rowStyle}>
        <div
          style={{ position: 'relative' }}
          onDoubleClick={() => handleLike()}
          className={`px-4 py-2.5 rounded-[25px]
            ${mine ? "bg-[#D72229]" : "bg-[#F3F5FF]"}
            ${isThird ? (mine ? "message-mine" : "message-other") : ""}
            ${m._sendFailed ? "opacity-60" : ""}`}
        >
          {renderTail(mine ? '#D72229' : '#F3F5FF')}
          <VoicePlayer media={mediaUrl} isMe={mine} peaks={m.waveData} />
        </div>

        {renderLikeIcon()}
      </div>
    );
  };

  // ================= عرض الملصق =================
  const renderStickerMessage = () => {
  if (!mediaUrl) return null;
  const uploading = typeof m.uploadProgress === 'number';

  return (
    <div className={rowClass} style={rowStyle}>
      <div
        style={{ position: 'relative', display: 'inline-block' }}
        className={m._sendFailed ? 'opacity-60' : ''}
        onDoubleClick={() => handleLike()}
      >
        <img
          src={mediaUrl}
          alt="sticker"
          draggable={false}
          loading="lazy"
          referrerPolicy="no-referrer"
          style={{
            width: 120,
            height: 120,
            objectFit: 'contain',
            display: 'block',
            background: 'transparent',
            opacity: uploading ? 0.6 : 1,
          }}
        />
        {uploading && <UploadSpinner />}
      </div>

      {renderLikeIcon()}
    </div>
  );
};
 
    // ================= عرض الرسالة النصية =================
  const renderTextMessage = () => {
    const reply: any = m.replyTo;
    const hasReply = !!(reply && (reply._id || reply.message || reply.type));
    const replyDeleted = !!reply?.deleted;

    let replyPreviewText = (reply?.message || '').trim();
    let replyIcon = '';

    if (replyDeleted) {
      replyIcon = '🚫';
      replyPreviewText = 'تمت إزالة هذه الرسالة';
    } else if (reply?.type && reply.type !== 'text') {
      const t = reply.type;
      if (t === 'image') { replyIcon = '📷'; replyPreviewText = 'صورة'; }
      else if (t === 'video') { replyIcon = '🎬'; replyPreviewText = 'فيديو'; }
      else if (t === 'audio') { replyIcon = '🎵'; replyPreviewText = 'رسالة صوتية'; }
      else if (t === 'sticker') { replyIcon = '🎨'; replyPreviewText = 'ملصق'; }
      else if (t === 'location') { replyIcon = '📍'; replyPreviewText = 'موقع'; }
      else { replyIcon = '📎'; replyPreviewText = reply.fileName || 'ملف'; }
    }
    const fullReplyText = `${replyIcon ? replyIcon + ' ' : ''}${replyPreviewText}`;

    const isLongText = (m.message || '').length > 45 || (m.message || '').includes('\n');
    const bg = mine ? '#D72229' : '#F3F5FF';

    return (
      <div
        className={`flex flex-col gap-1 ${mine ? "items-start" : "items-end"}`}
        style={{ maxWidth: '100%' }}
      >
        {hasReply && (
          <div
            dir="rtl"
            onClick={(e) => {
              e.stopPropagation();
              if (!replyDeleted && onJumpToMessage && reply?._id) {
                onJumpToMessage(reply._id);
              }
            }}
            className="cursor-pointer hover:opacity-80 active:scale-[0.98] transition-all"
            title="انتقل إلى الرسالة الأصلية"
            style={{
              minWidth: '187px',
              minHeight: '50px',
              borderRadius: '25px',
              border: `1px solid ${replyDeleted ? '#B4B4B9' : '#D72229'}`,
              background: '#ffffff',
              padding: '12px 20px',
              fontFamily: 'Cairo, sans-serif',
              fontWeight: 600,
              fontSize: '14px',
              lineHeight: '1',
              color: replyDeleted ? '#B4B4B9' : '#D72229',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              wordBreak: 'break-word',
              maxWidth: '100%',
            }}
          >
            <span className="truncate">{fullReplyText}</span>
          </div>
        )}
{/* 
        <div className={rowClass} style={rowStyle}>
          <div
            style={{
              position: 'relative',
              ...(isLongText ? { width: 'min(100%, 300px)' } : {}),
            }}
            className={`
              ${mine ? "text-white bg-[#D72229]" : "text-[#D72229] bg-[#F3F5FF]"}
              ${isThird ? (mine ? "message-mine" : "message-other") : ""}
              flex items-center ${isLongText ? 'justify-start px-6 py-5' : 'justify-center px-5 py-2.5'}
              text-[18px] ${isLongText ? '!rounded-[30px]' : '!rounded-[30px]'}
              ${m._sendFailed ? 'opacity-60' : ''}
            `}
            onDoubleClick={() => handleLike()}
          >
            {renderTail(bg)}
            <span
              className="block whitespace-pre-wrap break-words"
              style={isLongText ? { lineHeight: 2.1, textAlign: 'right' } : undefined}
            >
              {renderLinkedText(m.message)}
              {m.edited && (
                <span className="text-[10px] opacity-60 mr-2 inline-block">(تم التعديل)</span>
              )}
            </span>
          </div>

          {renderLikeIcon()}
        </div> */}

          <div className={rowClass} style={{ ...rowStyle, alignItems: 'center' }}>
          <div
            style={{
              position: 'relative',
              width: isLongText ? 300 : undefined,
              maxWidth: '100%',
              flexShrink: 0,
            }}
          >
            <div
              className={`
                relative
                ${mine ? "text-white bg-[#D72229]" : "text-[#D72229] bg-[#F3F5FF]"}
                 ${!isLongText && isThird ? (mine ? "message-mine" : "message-other") : ""}
                flex items-center ${isLongText ? 'justify-start px-6 py-5' : 'justify-center px-5 py-2.5'}
                text-[18px] !rounded-[30px]
                ${m._sendFailed ? 'opacity-60' : ''}
              `}
              onDoubleClick={() => handleLike()}
            >
              {isLongText ? renderLongTail(bg) : renderTail(bg)}
              {/* {renderTail(bg)} */}
              <span
                className="block whitespace-pre-wrap break-words"
                style={isLongText ? { lineHeight: 2.1, textAlign: 'right' } : undefined}
              >
                {renderLinkedText(m.message)}
                {m.edited && (
                  <span className="text-[10px] opacity-60 mr-2 inline-block">(تم التعديل)</span>
                )}
              </span>
            </div>

            {renderLikeIcon()}
          </div>
        </div>
      </div>
    );
  };

  // const renderTextMessage = () => {
  //    const reply: any = m.replyTo;
  //     const hasReply = !!(reply && (reply._id || reply.message || reply.type));
  //     const replyDeleted = !!reply?.deleted;

  //     let replyPreviewText = (reply?.message || '').trim();
  //     let replyIcon = '';

  //     if (replyDeleted) {
  //       replyIcon = '🚫';
  //       replyPreviewText = 'تمت إزالة هذه الرسالة';
  //     } else if (reply?.type && reply.type !== 'text') {
  //       const t = reply.type;
  //       if (t === 'image') { replyIcon = '📷'; replyPreviewText = 'صورة'; }
  //       else if (t === 'video') { replyIcon = '🎬'; replyPreviewText = 'فيديو'; }
  //       else if (t === 'audio') { replyIcon = '🎵'; replyPreviewText = 'رسالة صوتية'; }
  //       else if (t === 'sticker') { replyIcon = '🎨'; replyPreviewText = 'ملصق'; }
  //       else { replyIcon = '📎'; replyPreviewText = reply.fileName || 'ملف'; }
  //     }
  //   const fullReplyText = `${replyIcon ? replyIcon + ' ' : ''}${replyPreviewText}`;

  //   return (
  //     <div
  //       className={`flex flex-col gap-1 ${mine ? "items-start" : "items-end"}`}
  //       style={{ maxWidth: '100%' }}
  //     >
  //       {hasReply && (
  //         <div
  //           dir="rtl"
          
  //           onClick={(e) => {
  //             e.stopPropagation();
  //             if (!replyDeleted && onJumpToMessage && reply?._id) {
  //               onJumpToMessage(reply._id);
  //             }
  //           }}
  //           className="cursor-pointer hover:opacity-80 active:scale-[0.98] transition-all"
  //           title="انتقل إلى الرسالة الأصلية"
  //           style={{
  //             minWidth: '187px',
  //             minHeight: '50px',
  //             borderRadius: '25px',
  //              border: `1px solid ${replyDeleted ? '#B4B4B9' : '#D72229'}`,
  //             background: '#ffffff',
  //             padding: '12px 20px',
  //             fontFamily: 'Cairo, sans-serif',
  //             fontWeight: 600,
  //             fontSize: '14px',
  //             lineHeight: '1',
  //              color: replyDeleted ? '#B4B4B9' : '#D72229',
  //             display: 'flex',
  //             alignItems: 'center',
  //             justifyContent: 'center',
  //             textAlign: 'center',
  //             wordBreak: 'break-word',
  //             maxWidth: '100%',
  //           }}
  //         >
  //           <span className="truncate">{fullReplyText}</span>
  //         </div>
  //       )}

  //        <div className={rowClass} style={rowStyle}>
  //         <div
  //           style={{ position: 'relative' }}
  //           className={`
  //             ${mine ? "text-white bg-[#D72229]" : "text-[#D72229] bg-[#F3F5FF]"}
  //             ${isThird ? (mine ? "message-mine" : "message-other") : ""}
  //             flex items-center justify-center px-5 py-2.5
  //             text-[18px] !rounded-[25px]
  //             ${m._sendFailed ? 'opacity-60' : ''}
  //           `}
  //           onDoubleClick={() => handleLike()}
  //         >
  //           {renderTail(mine ? '#D72229' : '#F3F5FF')}
  //           <span className="block whitespace-pre-wrap break-words">
  //             {renderLinkedText(m.message)}
  //             {m.edited && (
  //               <span className="text-[10px] opacity-60 mr-2 inline-block">(تم التعديل)</span>
  //             )}
  //           </span>
  //         </div>

  //         {renderLikeIcon()}
  //       </div>
  //     </div>
  //   );
  // };

  // ================= عرض رسالة المكالمة =================
  const renderCallMessage = () => {
    const callData = (m as any).callData || {};
    const isMissed =
      callData.status === 'missed' ||
      callData.callStatus === 'missed' ||
      m.message?.toLowerCase().includes('missed') ||
      m.message?.includes('فائتة');

    const label = isMissed ? 'مكالمة فائتة' : (m.message || 'مكالمة');

    const callTime =
      callData.time ||
      callData.callTime ||
      new Date(m.timestamp).toLocaleTimeString('ar-EG', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });

    const bgColor = mine ? '#D72229' : '#F3F5FF';

    return (
       <div className={rowClass} style={rowStyle}>
        <div
          style={{
            position: 'relative',
            width: 200,
            height: 93,
            borderRadius: 25,
            background: bgColor,
            padding: '10px 14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxSizing: 'border-box',
          }}
          onDoubleClick={() => handleLike()}
          dir="rtl"
        >
          {renderTail(bgColor)}
          <div className="flex items-center gap-2" dir="rtl" style={{ justifyContent: 'flex-start' }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: mine ? '#FFFFFF' : '#D72229',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <img
                src={mine ? '/imgs/phone-cross.svg' : '/imgs/phone-cross%204.svg'}
                alt="call"
                style={{ width: 14, height: 14, objectFit: 'contain', display: 'block' }}
                onError={(e) => {
                  console.warn('phone-cross image not found');
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4, minWidth: 0 }}>
              <span
                style={{
                  fontFamily: 'Cairo, sans-serif',
                  fontWeight: 600,
                  fontSize: 14,
                  lineHeight: 1,
                  color: mine ? '#FFFFFF' : '#D72229',
                  textAlign: 'right',
                  whiteSpace: 'nowrap',
                }}
              >
                {label}
              </span>
              <span
                style={{
                  fontFamily: 'Cairo, sans-serif',
                  fontWeight: 600,
                  fontSize: 9,
                  lineHeight: 1,
                  color: '#000000',
                  textAlign: 'right',
                  opacity: 0.85,
                  whiteSpace: 'nowrap',
                }}
              >
                {callTime}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onCallBack) {
                onCallBack(m);
              } else {
                console.log('Callback requested for:', m);
              }
            }}
            style={{
              width: 120,
              height: 30,
              borderRadius: 10,
              background: '#FFFFFF',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'Cairo, sans-serif',
              fontWeight: 600,
              fontSize: 12,
              lineHeight: 1,
              textAlign: 'center',
              color: '#000000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              alignSelf: 'center',
              padding: 0,
            }}
          >
            إعادة الاتصال
          </button>
        </div>
      </div>
    );
  };

  // ================= كارت المعاينة الموحّد (مشاركة + لينك) =================
const renderPreviewCard = ({
  title,
  description,
  thumb,
  isVideo = false,
  onClick,
  breakAll = false,
}: {
  title?: string;
  description?: string;
  thumb?: string | null;
  isVideo?: boolean;
  onClick?: () => void;
  breakAll?: boolean;
}) => {
  const bgColor = mine ? '#D72229' : '#F3F5FF';
  const titleColor = mine ? '#FFFFFF' : '#D72229';
  const descColor = '#000000';
  const IMG_WIDTH = 116;

  return (
     <div className={rowClass} style={rowStyle}>
      <div style={{ position: 'relative' }}>
        {renderTail(bgColor)}

        <div
          dir="rtl"
          onClick={(e) => {
            e.stopPropagation();
            onClick?.();
          }}
          onDoubleClick={() => handleLike()}
          className={`cursor-pointer ${m._sendFailed ? 'opacity-60' : ''}`}
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'stretch',
            width: 300,
            minHeight: 110,
            borderRadius: 35,
            background: bgColor,
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          {thumb && (
            <div style={{ position: 'relative', width: IMG_WIDTH, flexShrink: 0 }}>
              <img
                src={thumb}
                alt="preview"
                loading="lazy"
                referrerPolicy="no-referrer"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `linear-gradient(to right, ${bgColor} 0%, transparent 60%)`,
                }}
              />
              {isVideo && (
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              )}
            </div>
          )}

          <div
            style={{
              flex: 1,
              minWidth: 0,
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            {title && (
              <span
                style={{
                  fontFamily: 'Cairo, sans-serif',
                  fontWeight: 600,
                  fontSize: 15,
                  lineHeight: 1.5,
                  color: titleColor,
                  textAlign: 'right',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  wordBreak: breakAll ? 'break-all' : 'break-word',
                }}
              >
                {title}
              </span>
            )}
            {description && (
              <span
                style={{
                  fontFamily: 'Cairo, sans-serif',
                  fontWeight: 600,
                  fontSize: 12,
                  lineHeight: 1.7,
                  color: descColor,
                  opacity: 0.9,
                  textAlign: 'right',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  wordBreak: breakAll ? 'break-all' : 'break-word',
                }}
              >
                {description}
              </span>
            )}
          </div>

           {thumb && (
            <div
              style={{
                position: 'absolute',
                bottom: -2,
                right: IMG_WIDTH - 8,
                width: 17,
                height: 21,
                borderRadius: 6,
                background: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 2,
              }}
            >
              <img
                src="/imgs/logo-red.png"
                alt="logo"
                style={{ width: 11, height: 13, objectFit: 'contain', display: 'block' }}
              />
            </div>
          )}
        </div>
      </div>

      {renderLikeIcon()}
    </div>
  );
};
  // ================= عرض رسالة المشاركة (بوست/فيديو/ريلز) =================
  const renderShareMessage = () => {
    const share = m.share;
    if (!share) return renderTextMessage();

    return renderPreviewCard({
      title: share.title || share.ownerName || '',
      description: share.content || '',
      thumb: share.thumbnail ? resolveMediaItem(share.thumbnail) : null,
      isVideo: share.mediaType === 'video' || share.type === 'video' || share.type === 'reel',
      onClick: () => onShareClick?.(share),
    });
  };

  // ================= عرض كارت اللينك =================
  const renderLinkCard = () => {
    if (!firstUrl) return renderTextMessage();

    const typedText = (m.message || '').replace(firstUrl, '').trim();

    return renderPreviewCard({
      title: linkPreview?.title || getHostname(firstUrl),
      description: typedText || linkPreview?.description || firstUrl,
       thumb: linkPreview?.image ? resolveMediaItem(linkPreview.image) : 'https://picsum.photos/300/300',
      onClick: () => window.open(firstUrl, '_blank', 'noopener,noreferrer'),
      breakAll: true,
    });
  };

    // ================= عرض رسالة "مرة واحدة" (زي واتساب) =================
  // const renderViewOnceMessage = () => {
  //   const opened = !!(m as any).viewedAt;
  //   const opening = openingViewOnceId === m._id;
  //   const uploading = typeof m.uploadProgress === 'number';
  //   const isVideo = m.type === 'video';
  //   const bgColor = mine ? '#D72229' : '#F3F5FF';
  //   const textColor = mine ? '#FFFFFF' : '#D72229';
  //   const canOpen = !mine && !opened && !opening && !uploading;

  //   const label = uploading
  //     ? 'جاري الإرسال...'
  //     : opened
  //       ? 'تم الفتح'
  //       : mine
  //         ? (isVideo ? 'فيديو' : 'صورة')
  //         : (isVideo ? 'اضغط لعرض الفيديو' : 'اضغط لعرض الصورة');

  //   return (
  //     <div className={rowClass} style={rowStyle}>
  //       <div
  //         dir="rtl"
  //         role={canOpen ? 'button' : undefined}
  //         onClick={(e) => {
  //           e.stopPropagation();
  //           if (canOpen) onOpenViewOnce?.(m);
  //         }}
  //         onDoubleClick={() => handleLike()}
  //         className={`${isThird ? (mine ? 'message-mine' : 'message-other') : ''} ${m._sendFailed ? 'opacity-60' : ''}`}
  //         style={{
  //           position: 'relative',
  //           display: 'flex',
  //           alignItems: 'center',
  //           gap: 10,
  //           minWidth: 170,
  //           padding: '12px 18px',
  //           borderRadius: 25,
  //           background: bgColor,
  //           cursor: canOpen ? 'pointer' : 'default',
  //           opacity: opened ? 0.6 : 1,
  //           boxSizing: 'border-box',
  //         }}
  //       >
  //         {renderTail(bgColor)}

  //         {/* دايرة "1" */}
  //         <span
  //           style={{
  //             width: 30,
  //             height: 30,
  //             borderRadius: '50%',
  //             border: `2px ${opened ? 'solid' : 'dashed'} ${opened ? '#B4B4B9' : textColor}`,
  //             color: opened ? '#B4B4B9' : textColor,
  //             display: 'flex',
  //             alignItems: 'center',
  //             justifyContent: 'center',
  //             fontFamily: 'Cairo, sans-serif',
  //             fontWeight: 700,
  //             fontSize: 13,
  //             flexShrink: 0,
  //           }}
  //         >
  //           {opening ? '…' : '1'}
  //         </span>

  //         <span
  //           style={{
  //             fontFamily: 'Cairo, sans-serif',
  //             fontWeight: 600,
  //             fontSize: 14,
  //             lineHeight: 1.4,
  //             color: opened ? '#B4B4B9' : textColor,
  //             whiteSpace: 'nowrap',
  //           }}
  //         >
  //           {label}
  //         </span>
  //       </div>

  //       {renderLikeIcon()}
  //     </div>
  //   );
  // };

  // ================= عرض رسالة "مرة واحدة" =================
const renderViewOnceMessage = () => {
  const opened = !!(m as any).viewedAt;
  const opening = openingViewOnceId === m._id;
  const uploading = typeof m.uploadProgress === 'number';
  const isVideo = m.type === 'video';

  const bgColor = '#F3F5FF';
  const activeColor = '#D72229';
  const greyColor = '#B4B4B9';
  const color = opened ? greyColor : activeColor;

  const canOpen = !mine && !opened && !opening && !uploading;

  const label = uploading
    ? 'جاري الإرسال...'
    : opened
      ? 'تم الفتح والمشاهدة'
      : isVideo
        ? 'فيديو لمرة واحدة'
        : 'صورة لمرة واحدة';

  return (
    <div className={rowClass} style={rowStyle}>
      <div
        dir="rtl"
        role={canOpen ? 'button' : undefined}
        onClick={(e) => {
          e.stopPropagation();
          if (canOpen) onOpenViewOnce?.(m);
        }}
        onDoubleClick={() => handleLike()}
        className={`${isThird ? (mine ? 'message-mine' : 'message-other') : ''} ${m._sendFailed ? 'opacity-60' : ''}`}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          minWidth: 230,
          height: 70,
          padding: '0 24px',
          borderRadius: 35,
          background: bgColor,
          cursor: canOpen ? 'pointer' : 'default',
          boxSizing: 'border-box',
        }}
      >
        {renderTail(bgColor)}

        {/* الدايرة المنقطة */}
        <span
          style={{
            width: 26,
            height: 26,
            borderRadius: '50%',
            border: `2px dashed ${opened ? greyColor : '#000'}`,
            borderTopColor: opened ? greyColor : activeColor,
            color: '#000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Cairo, sans-serif',
            fontWeight: 700,
            fontSize: 12,
            flexShrink: 0,
          }}
        >
          {opened ? '' : opening ? '…' : '1'}
        </span>

        <span
          style={{
            fontFamily: 'Cairo, sans-serif',
            fontWeight: 600,
            fontSize: 17,
            lineHeight: 1.3,
            color,
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </span>
      </div>

      {renderLikeIcon()}
    </div>
  );
};
  // ================= عرض رسالة الموقع =================
const renderLocationMessage = () => {
  if (!loc) return renderTextMessage();
  return (
    <div
  style={{ position: 'relative', marginBottom: hasLike ? 18 : 0 }}
  className={m._sendFailed ? 'opacity-60' : ''}
  onDoubleClick={() => handleLike()}
>
  {renderLongTail(mine ? '#D72229' : '#F3F5FF')}
  <LocationBubble
    latitude={loc.latitude}
    longitude={loc.longitude}
    time={locationTime}
  />
  {renderLikeIcon()}
</div>
  );
};

  // ================= اختيار نوع العرض حسب نوع الرسالة =================
  const renderContent = () => {
     
        if (m._deleted) return renderDeletedMessage();
    if ((m as any).viewOnce && (m.type === 'image' || m.type === 'video')) {
      return renderViewOnceMessage();
    }
    if (loc) return renderLocationMessage();   // ← الجديد
    if (m.type === 'text' || !m.type) {
      if (firstUrl && !m.replyTo) return renderLinkCard();
      return renderTextMessage();
    }
    if (m.type === 'image' && groupUrls.length > 1) return renderImageStack();
    if (m.type === 'image') return renderImageMessage();
    if (m.type === 'video') return renderVideoMessage();
    if (m.type === 'audio') return renderAudioMessage();
    if (m.type === 'sticker') return renderStickerMessage();
    if (m.type === 'call') return renderCallMessage();
    if (m.type === 'share') return renderShareMessage();
    if (isDocumentFile(m.type)) return renderFileMessage();
    return renderTextMessage();
  };

    const isLongMsg =
    !m._deleted &&
    !loc &&
    (m.type === 'text' || !m.type) &&
    ((m.message || '').length > 45 || (m.message || '').includes('\n')) &&
    !(firstUrl && !m.replyTo);
  const centerAligned =
    !m._deleted &&
    (m.type === 'image' ||
      m.type === 'audio' ||
      m.type === 'sticker' ||
      m.type === 'video' ||
      m.type === 'call' ||
      m.type === 'share' ||
      !!loc ||
      isLongMsg ||
      (!!firstUrl && !m.replyTo));
  // const centerAligned =
  //   !m._deleted &&
  //   (m.type === 'image' ||
  //     m.type === 'audio' ||
  //     m.type === 'sticker' ||
  //     m.type === 'video' ||
  //     m.type === 'call' ||
  //     m.type === 'share' ||
  //     !!loc ||
  //     (!!firstUrl && !m.replyTo));

//   const isMediaMsg =
//   m.type === 'image' || m.type === 'video' || isDocumentFile(m.type);

// const captionText =
//   isMediaMsg &&
//   !m._deleted &&
//   !(m as any).viewOnce &&
//   typeof m.message === 'string' &&
//   m.message.trim() &&
//   m.message.trim() !== (m.fileName || '').trim()
//     ? m.message.trim()
//     : '';

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }} className="relative">
      {showDateHeader && (
        <div className="flex justify-center my-3 w-[100%] position-relative date-label">
          <span className="px-4 py-1 text-sm text-[#B4B4B9] bg-[#fff] z-[99] text-center">
            {dateLabel}
          </span>
        </div>
      )}

      <div
        ref={messageRef}
        data-message-id={m._id}
         className={`flex-row flex relative ${centerAligned || (m.type === 'text' || !m.type) ? 'items-center' : 'items-end'}`}
         style={{
          alignSelf: mine ? "flex-start" : "flex-end",
          maxWidth: "70%",
          width: "fit-content",
        }}
        onContextMenu={handleLongPress}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchMove={handleTouchMove}
      >
        {!mine && (
          <div
            className="flex items-center flex-shrink-0"
            style={{ marginLeft: 6, marginBottom: 4 }}
            title={isMessageRead ? 'تم القراءة' : 'لم تُقرأ'}
          >
            <img
              src={isMessageRead ? '/imgs/read.svg' : '/imgs/unRead.svg'}
              alt={isMessageRead ? 'read' : 'unread'}
              style={{ width: 10, height: 9, objectFit: 'contain', display: 'block', opacity: 1 }}
              onError={(e) => {
                console.warn(`${isMessageRead ? 'read' : 'unRead'}.svg not found`);
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
        )}

        {renderContent()}

        {!mine && (
          <img
            src={recieverImg || '/imgs/user.png'}
            className="w-[40px] h-[40px] rounded-full mr-2 object-cover flex-shrink-0"
            alt="avatar"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/imgs/user.png';
            }}
          />
        )}

        {m._sendFailed && (
          <button
            onClick={() => onRetry(m)}
            className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-red-500 flex items-center gap-1 bg-white px-2 py-1 rounded-full shadow-sm z-10"
          >
            <span>إعادة المحاولة</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        )}
      </div>

{/* {captionText && (
  <div
    dir="rtl"
    className={`px-4 py-2 rounded-[20px] text-[15px] whitespace-pre-wrap break-words ${
      mine ? 'bg-[#D72229] text-white' : 'bg-[#F3F5FF] text-[#D72229]'
    } ${m._sendFailed ? 'opacity-60' : ''}`}
    style={{
      alignSelf: mine ? 'flex-start' : 'flex-end',
      maxWidth: '70%',
      fontFamily: 'Cairo, sans-serif',
      fontWeight: 600,
      marginTop: -2,
    }}
  >
    {renderLinkedText(captionText)}
  </div>
)} */}

      {(isTranslating || translation) && (
        <div
          dir="rtl"
          style={{
            alignSelf: mine ? "flex-start" : "flex-end",
            maxWidth: "70%",
            paddingLeft: 48,
            paddingRight: 48,
            marginTop: 8,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          {/* النص المترجم + أيقونة الترجمة */}
          {translation && (
            <div className="flex items-center gap-2" dir="rtl">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClearTranslation?.();
                }}
                title="إخفاء الترجمة"
                style={{
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  flexShrink: 0,
                }}
              >
                <img
                  src="/imgs/translateMsg.svg"
                  alt="translate"
                  style={{ width: 20, height: 17, display: "block" }}
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </button>

              <span
                dir="ltr"
                style={{
                  fontFamily: "Cairo, sans-serif",
                  fontWeight: 600,
                  fontSize: 16,
                  lineHeight: 1.3,
                  color: "#000000",
                  wordBreak: "break-word",
                }}
              >
                {translation}
              </span>
            </div>
          )}

          {/* جاري الترجمة + إعادة المحاولة */}
          <div className="flex items-center" dir="rtl" style={{ gap: 28 }}>
            <div className="flex items-center gap-2">
              <svg
                className={isTranslating ? "animate-spin" : ""}
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                style={{ flexShrink: 0 }}
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="#B4B4B9"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="0.1 4.2"
                />
              </svg>
              <span
                style={{
                  fontFamily: "Cairo, sans-serif",
                  fontWeight: 600,
                  fontSize: 14,
                  lineHeight: 1,
                  color: "#B4B4B9",
                }}
              >
                جاري الترجمة
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTranslate?.(m);
              }}
              className="flex items-center gap-2"
              style={{
                background: "transparent",
                border: "none",
                padding: 0,
                cursor: "pointer",
              }}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#000"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 12a9 9 0 1 1-3-6.7" />
                <path d="M21 3v6h-6" />
              </svg>
              <span
                style={{
                  fontFamily: "Cairo, sans-serif",
                  fontWeight: 600,
                  fontSize: 14,
                  lineHeight: 1,
                  color: "#D72229",
                }}
              >
                اعادة المحاولة
              </span>
            </button>
          </div>
        </div>
      )}

      {showMenu && (
        <MessageMenu
          message={m}
          myId={myId}
          isGroupAdmin={isGroupAdmin}
          // onReact={handleReact}
           onLike={handleLike}
          onCopy={onCopy || handleCopy}
          onEdit={(msg) => {
            if (onEdit) onEdit(msg);
          }}
          onReply={onReply || (() => {})}
          onTranslate={onTranslate || ((msg) => {
            console.log('Translate:', msg);
          })}
          onDelete={onDelete || (() => {})}
          onClose={() => setShowMenu(false)}
          position={menuPosition}
        />
      )}
    </div>
  );
};