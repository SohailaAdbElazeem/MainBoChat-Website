/* eslint-disable @typescript-eslint/no-explicit-any */
// src/app/chats/_components/utils/normalizeChats.ts
import { ChatItem, Message } from '../types';

// السيرفر ممكن يرجّع lastMessage كـ string أو array (["hello"]) أو object
function extractLastText(lm: any): string {
  if (lm == null) return '';
  if (Array.isArray(lm)) return extractLastText(lm.find((x) => x != null));
  if (typeof lm === 'string') return lm;
  return lm.text || lm.message || '';
}

export function normalizeChats(rawChats: any[], myId: string): ChatItem[] {
  if (!Array.isArray(rawChats)) return [];

  const map: Record<string, ChatItem> = {};

  rawChats.forEach((chat) => {
    const isGroup =
      chat.chatType === 'group' ||
      chat.isGroup === true ||
      chat.groupId !== undefined;

    const realGroupId = chat.groupId || chat.id || chat._id;
    const chatKey = isGroup
      ? realGroupId
      : chat.otherUserId || chat.id || chat.chatId || chat._id;

    if (!chatKey) return;

    const lm = Array.isArray(chat.lastMessage) ? chat.lastMessage[0] : chat.lastMessage;
    const lastMsgText = extractLastText(chat.lastMessage);

    // deliveryStatus != null => آخر رسالة أنا اللي بعتها
    const sentByMe = !isGroup && !!chat.deliveryStatus;
    const seenBy = sentByMe
      ? chat.deliveryStatus === 'seen'
      : chat.seen ?? lm?.seen ?? false;

    const msgObj: Message = {
      _id: lm?._id || chat.id || chatKey,
      sender: lm?.sender || (sentByMe ? myId : chatKey),
      receiver: sentByMe ? chatKey : myId,
      message: lastMsgText,
      timestamp: chat.timestamp || lm?.timestamp || new Date().toISOString(),
      seenBy,
      type: chat.lastMessageType || 'text',
    };

    const normalizedMembers = Array.isArray(chat.members)
      ? chat.members.map((m: any) => ({
          _id: m.userId || m._id || m.id,
          userId: m.userId || m._id || m.id,
          name: m.name || m.username || 'مستخدم',
          img: m.image || m.img || m.avatar || '/imgs/user.png',
          avatar: m.image || m.img || m.avatar || '/imgs/user.png',
          image: m.image || m.img || m.avatar || '/imgs/user.png',
          username: m.username || m.name || '',
          role: m.role,
          isAdmin: m.role === 'admin' || m.role === 'owner',
          isOwner: m.role === 'owner',
          joinedAt: m.joinedAt,
        }))
      : [];

    map[chatKey] = {
      chatId: chatKey,
      groupId: isGroup ? realGroupId : undefined,
      chatType: chat.chatType || (isGroup ? 'group' : 'private'),
      name: chat.name || 'مستخدم',
      avatar: chat.avatar || chat.image || '',
      description: chat.description || '',
      userinfo: {
        _id: chatKey,
        name: chat.name || 'مستخدم',
        img: chat.avatar || chat.image || '/imgs/user.png',
        avatar: chat.avatar || chat.image || '/imgs/user.png',
        username: chat.username || '',
      },
      lastMessage: msgObj,
      unreadCount: chat.unreadCount || 0,
      seen: seenBy,
      isGroup,
      isFavorite: chat.isStarred || chat.isFavorite || false,
      typing: false,
      members: normalizedMembers,
      admins: chat.admins || [],
      owner: chat.owner || chat.createdBy,
      isAdmin: chat.isAdmin || false,
      // حقول جديدة من السيرفر
      deliveryStatus: chat.deliveryStatus ?? null,
      vip: chat.vip ?? false,
      muted: chat.muted ?? false,
      membersCount: chat.membersCount,
      memberAvatars: chat.memberAvatars || [],
    } as any;
  });

  return Object.values(map).sort(
    (a, b) =>
      new Date(b.lastMessage?.timestamp || 0).getTime() -
      new Date(a.lastMessage?.timestamp || 0).getTime()
  );
}