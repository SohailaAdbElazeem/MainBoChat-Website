//   Use Socket 
/* eslint-disable @typescript-eslint/no-explicit-any */
// src/app/chats/_components/hooks/useChats.ts  (WebSocket version)
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import wsService from '@/lib/websocketService';
import { markChatSeen } from '@/lib/seenGuard';
import { ChatItem, FilterType } from '../types';
import { normalizeChats } from '../utils/normalizeChats';
import { useSocket } from './useSocket';

interface UseChatsProps {
  myUserId: string;
  // اتساب للتوافق مع الكود القديم، مش مستخدمين دلوقتي
  apiBase?: string;
  token?: string | null;
}

// المعرّف الموحد لعنصر في ليست الشات (خام من السيرفر)
const rawKey = (item: any) =>
  item?.chatType === 'group' ? item.id : item?.otherUserId ?? item?.id;

const sameChat = (c: any, key: string) => c.chatId === key || c.groupId === key;

export function useChats({ myUserId }: UseChatsProps) {
  const { request, connected } = useSocket();

  const [chats, setChats] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [filteredChats, setFilteredChats] = useState<ChatItem[]>([]);
  const [filterLoading, setFilterLoading] = useState(false);

  const typingTimers = useRef<Record<string, any>>({});
  const groupCache = useRef<Record<string, any>>({});
  const fetchSeq = useRef(0);
  const refreshTimer = useRef<any>(null);

  // ================= GROUP DETAILS (socket: group.get) =================
  const fetchGroupDetails = useCallback(
    async (groupId: string) => {
      if (groupCache.current[groupId]) return groupCache.current[groupId];
      try {
        const res: any = await request('group.get', { groupId });
        const g = res?.group || res || {};
        const members = (g.members || []).map((m: any) => ({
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
        }));
        const details = {
          ...g,
          members,
          admins: g.admins || g.administrators || [],
          owner: g.owner || g.createdBy || g.ownerId,
        };
        groupCache.current[groupId] = details;
        return details;
      } catch (e) {
        console.error('group.get failed', e);
        return null;
      }
    },
    [request]
  );

  const enrichGroup = useCallback(
    async (chat: any) => {
      if (chat?.chatType !== 'group') return chat;
      const d = await fetchGroupDetails(chat.id);
      if (!d) return chat;
      return {
        ...chat,
        groupId: chat.id,
        description: d.description || '',
        name: d.name || chat.name,
        members: d.members || [],
        admins: d.admins || [],
        owner: d.owner,
      };
    },
    [fetchGroupDetails]
  );

  // ================= FETCH CHATS (socket: chat.getUserChats) =================
  const fetchChats = useCallback(
    async (category: FilterType = 'all') => {
      if (!myUserId) return null;
      try {
        const res: any = await request('chat.getUserChats', { category });
        const rawList: any[] = res?.items || [];
        const enriched = await Promise.all(rawList.map(enrichGroup));
        return normalizeChats(enriched, myUserId);
      } catch (e) {
        console.error('chat.getUserChats failed', e);
        return null;
      }
    },
    [myUserId, request, enrichGroup]
  );

  // ================= INITIAL LOAD =================
  useEffect(() => {
    if (!myUserId || !connected) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const normalized = await fetchChats('all');
      if (cancelled) return;
      if (normalized) {
        setChats(normalized);
        setFilteredChats(normalized);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [myUserId, connected, fetchChats]);

  // ================= REALTIME =================
  const refreshSoon = useCallback(() => {
    clearTimeout(refreshTimer.current);
    refreshTimer.current = setTimeout(async () => {
      const normalized = await fetchChats('all');
      if (normalized) setChats(normalized);
    }, 400);
  }, [fetchChats]);

  useEffect(() => {
    if (!myUserId) return;

    // رسالة جديدة (خاص/جروب) => السيرفر بيبعت العنصر كامل
    const offList = wsService.on('chat.listUpdated', async (data) => {
      const item = data?.item;
      if (!item) return;
      const key = rawKey(item);
      const enriched = await enrichGroup(item);
      const normalized = normalizeChats([enriched], myUserId)[0];
      if (!normalized) return;

      setChats((prev) => {
        const old = prev.find((c) => sameChat(c, key));
        const merged = { ...(old || {}), ...normalized, typing: false } as ChatItem;
        return [merged, ...prev.filter((c) => !sameChat(c, key))];
      });
    });

    // كتابة (خاص)
    // const offTyping = wsService.on('chat.typing', (data) => {
    //   const sender = data?.sender || data?.actorId;
    const offTyping = wsService.on('chat.typing', (data) => {
  console.log('[LIST] chat.typing received:', data, 'myUserId:', myUserId);
  const sender = data?.sender || data?.actorId;
      if (!sender || (data?.receiver && data.receiver !== myUserId)) return;
      setTyping(sender);
    });

    // كتابة (جروب)
    const offGroupTyping = wsService.on('group.typing', (data) => {
      if (!data?.groupId) return;
      setTyping(data.groupId);
    });

    // الطرف التاني شاف رسايلي
    const offSeen = wsService.on('chat.seen', (data) => {
      const other = data?.actorId;
      if (!other) return;
      markChatSeen(other);
      setChats((prev) =>
        prev.map((c) =>
          c.chatId !== other
            ? c
            : {
                ...c,
                seen: true,
                lastMessage: c.lastMessage
                  ? { ...c.lastMessage, seenBy: true }
                  : c.lastMessage,
              }
        )
      );
    });

    // أحداث بتغيّر شكل الليست => نعمل refresh
    const offs = [
      'chat.messageDeleted',
      'group.deleted',
      'group.addedToGroup',
      'group.removedFromGroup',
      'group.memberAdded',
      'group.memberRemoved',
    ].map((ev) =>
      wsService.on(ev, (data) => {
        if (data?.groupId) delete groupCache.current[data.groupId];
        refreshSoon();
      })
    );
    const offUpdated = wsService.on('group.updated', (data) => {
      if (data?.groupId) delete groupCache.current[data.groupId];
      refreshSoon();
    });

    function setTyping(key: string) {
      setChats((prev) => prev.map((c) => (sameChat(c, key) ? { ...c, typing: true } : c)));
      clearTimeout(typingTimers.current[key]);
      typingTimers.current[key] = setTimeout(() => {
        setChats((prev) => prev.map((c) => (sameChat(c, key) ? { ...c, typing: false } : c)));
      }, 1500);
    }

    return () => {
      offList();
      offTyping();
      offGroupTyping();
      offSeen();
      offUpdated();
      offs.forEach((o) => o());
    };
  }, [myUserId, enrichGroup, refreshSoon]);

  // ================= FILTERS =================
  const filterChatsClientSide = (list: ChatItem[], filter: FilterType): ChatItem[] => {
    switch (filter) {
      case 'all': return list;
      case 'read': return list.filter((c) => c.seen === true || c.lastMessage?.seenBy === true);
      case 'unread': return list.filter((c) => c.unreadCount > 0);
      case 'starred': return list.filter((c) => c.isFavorite === true);
      case 'groups': return list.filter((c) => c.isGroup === true);
      case 'calls': return list.filter((c) => c.chatType === 'call');
      default: return list;
    }
  };

 // ✅ Client-side filter — أسرع، بدون timeout، وشغال حتى لو السيرفر مش بيرد
const handleFilterChange = useCallback(
  (filter: FilterType) => {
    setActiveFilter(filter);
    // فلترة فورية من الـ chats الموجودة (مش محتاج request)
    const filtered =
      filter === 'all' ? chats : filterChatsClientSide(chats, filter);
    setFilteredChats(filtered);
    // ❌ مفيش setFilterLoading ولا fetchChats — لأن البيانات موجودة أصلاً
  },
  [chats]
);

  useEffect(() => {
    setFilteredChats(
      activeFilter === 'all' ? chats : filterChatsClientSide(chats, activeFilter)
    );
  }, [chats, activeFilter]);

  // ================= SEARCH =================
  const searchedChats = useMemo(
    () =>
      filteredChats.filter((chat) => {
        const name = chat.userinfo?.name || chat.name || '';
        return name.toLowerCase().includes(searchTerm.toLowerCase().trim());
      }),
    [filteredChats, searchTerm]
  );

  // ================= MARK AS SEEN =================
  const markMessageAsSeen = useCallback(
    async (messageId: string, senderId?: string) => {
      if (!messageId) return false;
      try {
        await request('chat.seenMessage', { messageId, ...(senderId ? { senderId } : {}) });
        return true;
      } catch {
        return false;
      }
    },
    [request]
  );

  /** يعلّم المحادثة كلها مقروءة (chat.markConversationSeen) ويصفّر العداد محليًا */
  const markConversationSeen = useCallback(
    async (otherUserId: string) => {
      try {
        await request('chat.markConversationSeen', { otherUserId });
        setChats((prev) =>
          prev.map((c) => (c.chatId === otherUserId ? { ...c, unreadCount: 0 } : c))
        );
        return true;
      } catch {
        return false;
      }
    },
    [request]
  );

  // ================= FILTER COUNTS =================
  const getFilterCounts = useMemo(
    () => ({
      all: chats.length,
      read: chats.filter((c) => c.seen === true || c.lastMessage?.seenBy === true).length,
      unread: chats.filter((c) => c.unreadCount > 0).length,
      starred: chats.filter((c) => c.isFavorite === true).length,
      groups: chats.filter((c) => c.isGroup === true).length,
      calls: chats.filter((c) => c.chatType === 'call').length,
    }),
    [chats]
  );

  // ================= REMOVE / UPDATE =================
  const removeChats = useCallback((ids: string[]) => {
    const keep = (c: ChatItem) =>
      !ids.includes(c.chatId) && !ids.includes((c as any).groupId || '');
    setChats((prev) => prev.filter(keep));
    setFilteredChats((prev) => prev.filter(keep));
  }, []);

  const updateChat = useCallback((chatId: string, updates: Partial<ChatItem>) => {
    const apply = (list: ChatItem[]) =>
      list.map((c) => (c.chatId === chatId ? { ...c, ...updates } : c));
    setChats(apply);
    setFilteredChats(apply);
  }, []);

  return {
    chats,
    filteredChats,
    searchedChats,
    loading,
    filterLoading,
    searchTerm,
    setSearchTerm,
    activeFilter,
    handleFilterChange,
    getFilterCounts,
    markMessageAsSeen,
    markConversationSeen,
    fetchChats,
    removeChats,
    updateChat,
  };
}