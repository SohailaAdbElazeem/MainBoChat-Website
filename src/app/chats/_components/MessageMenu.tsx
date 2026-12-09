// // app/chats/_components/MessageMenu.tsx


'use client';

 import React, { useEffect, useMemo } from 'react';
import { Message } from '@/types/types';

interface MessageMenuProps {
  message: Message;
  myId: string | null;
  isGroupAdmin?: boolean;
   onLike: () => void;
  onCopy: (text: string) => void;
  onEdit: (message: Message) => void;
  onReply: (message: Message) => void;
  onTranslate: (message: Message) => void;
  onDelete: (message: Message) => void;
  onClose: () => void;
  position: { x: number; y: number };
}

type MenuItem = {
  id: string;
  label: string;
  icon: string;
  danger?: boolean;
  onClick: () => void;
};

// const emojis = ['❤️', '😂', '😮', '😢', '👍', '👎', '🔥', '⭐', '💯', '🤣', '😍', '🥰'];

// الأنواع اللي مفيهاش نسخ/تعديل/ترجمة (ملفات، فيديو، إلخ)
const NON_TEXT_TYPES = new Set([
  'image', 'video', 'audio', 'sticker', 'call',
  'pdf', 'word', 'excel', 'powerpoint', 'archive', 'text', 'file',
]);

export const MessageMenu: React.FC<MessageMenuProps> = ({
  message, myId, isGroupAdmin = false,
  onLike, onCopy, onEdit, onReply, onTranslate, onDelete,
  onClose, position,
}) => {
  // const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const isMyMessage = message.sender === myId;
  const canModify = isMyMessage || isGroupAdmin;
  const isDeleted = !!(message as any)._deleted;
  const msgType = message.type || 'text';
  const isTextMessage = msgType === 'text';
  const hasText = !!(message.message && String(message.message).trim());

  // ✅ Escape لإغلاق القائمة
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // ====== بناء قائمة الخيارات ======
  const menuItems: MenuItem[] = [];

  // رسالة محذوفة: مفيش أي action
  if (isDeleted) {
    // fall through to return null below
  } else {
    // 1. تفاعل — دايماً
    menuItems.push({
      id: 'react',
      label: 'تفاعل',
      icon: '/imgs/reaction.svg',
      // onClick: () => setShowEmojiPicker((p) => !p),
       onClick: () => { onLike(); onClose(); },
    });

    // 2. نسخ — نص فقط
    if (isTextMessage && hasText) {
      menuItems.push({
        id: 'copy',
        label: 'نسخ',
        icon: '/imgs/copy.svg',
        onClick: () => {
          onCopy(message.message as string);
          onClose();
        },
      });
    }

    // 3. تعديل — نص فقط + canModify
    if (isTextMessage && canModify) {
      menuItems.push({
        id: 'edit',
        label: 'تعديل',
        icon: '/imgs/edit.svg',
        onClick: () => { onEdit(message); onClose(); },
      });
    }

    // 4. رد — دايماً
    menuItems.push({
      id: 'reply',
      label: 'رد',
      icon: '/imgs/replyMsg.svg',
      onClick: () => { onReply(message); onClose(); },
    });

    // 5. ترجمة — نص فقط + مش رسالتي
    if (isTextMessage && !isMyMessage && hasText) {
      menuItems.push({
        id: 'translate',
        label: 'ترجمة',
        icon: '/imgs/translate.svg',
        onClick: () => { onTranslate(message); onClose(); },
      });
    }

    // 6. حذف — canModify
    if (canModify) {
      menuItems.push({
        id: 'delete',
        label: 'حذف',
        icon: '/imgs/delete.svg',
        danger: true,
        onClick: () => { onDelete(message); onClose(); },
      });
    }
  }

  // ====== حساب الموقع النهائي ======
  // const adjustedPosition = useMemo(() => {
  //   const MENU_WIDTH = 200;
  //   const ROW_HEIGHT = 48;
  //   const PICKER_HEIGHT = showEmojiPicker ? 180 : 0;
  //   const menuHeight = menuItems.length * ROW_HEIGHT + PICKER_HEIGHT;

  //   const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1024;
  //   const viewportH = typeof window !== 'undefined' ? window.innerHeight : 768;

  //   let x = position.x;
  //   let y = position.y;

  //   if (x + MENU_WIDTH > viewportW - 10) x = viewportW - MENU_WIDTH - 10;
  //   if (x < 10) x = 10;
  //   if (y + menuHeight > viewportH - 10) y = viewportH - menuHeight - 10;
  //   if (y < 10) y = 10;

  //   return { x, y };
  // }, [position.x, position.y, menuItems.length, showEmojiPicker]);

  const adjustedPosition = useMemo(() => {
  const MENU_WIDTH = 200;
  const ROW_HEIGHT = 48;
  const menuHeight = menuItems.length * ROW_HEIGHT;

  const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 768;

  let x = position.x;
  let y = position.y;

  if (x + MENU_WIDTH > viewportW - 10) x = viewportW - MENU_WIDTH - 10;
  if (x < 10) x = 10;
  if (y + menuHeight > viewportH - 10) y = viewportH - menuHeight - 10;
  if (y < 10) y = 10;

  return { x, y };
}, [position.x, position.y, menuItems.length]);

  // const handleEmojiClick = useCallback((emoji: string) => {
  //   onReact(message._id, emoji);
  //   setShowEmojiPicker(false);
  //   onClose();
  // }, [message._id, onReact, onClose]);

  if (!menuItems.length) return null;

  return (
    <div
      className="fixed z-[99999]"
      style={{ top: adjustedPosition.y, left: adjustedPosition.x }}
      onClick={(e) => e.stopPropagation()}
      role="menu"
      aria-label="قائمة خيارات الرسالة"
    >
      <div className="fixed inset-0 z-[-1]" onClick={onClose} />

      <div className="bg-[#F5F5F5] rounded-[20px] min-w-[170px] overflow-hidden shadow-lg">
        {/* {showEmojiPicker && (
          <div
            className="flex flex-wrap gap-1 p-3 border-b border-gray-200 bg-white max-h-[180px] overflow-y-auto"
            role="group"
            aria-label="اختر تفاعل"
          >
            {emojis.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleEmojiClick(emoji)}
                className="w-10 h-10 text-2xl hover:bg-gray-100 rounded-full transition"
                aria-label={`تفاعل ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        )} */}

        {menuItems.map((item, index) => (
          <button
            key={item.id}
            onClick={item.onClick}
            role="menuitem"
            aria-label={item.label}
            className={`w-full px-4 py-3 text-sm hover:bg-white flex items-center justify-between gap-3 transition cursor-pointer ${
              index === menuItems.length - 1 ? 'rounded-b-[20px]' : ''
            }`}
            style={{
              borderBottom: index < menuItems.length - 1 ? '0.33px solid rgba(60,60,67,0.3)' : 'none',
            }}
          >
            <span className={`font-semibold text-[14px] ${item.danger ? 'text-[#D72229]' : 'text-black'}`}>
              {item.label}
            </span>
            <img src={item.icon} alt="" className="w-4 h-4" />
          </button>
        ))}
      </div>
    </div>
  );
};