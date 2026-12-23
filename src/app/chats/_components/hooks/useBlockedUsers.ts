// // src/app/chats/_components/hooks/useBlockedUsers.ts
// import { useState, useEffect, useCallback } from 'react';

// interface UseBlockedUsersProps {
//   apiBase: string;
//   token: string | null;
// }

// export function useBlockedUsers({ apiBase, token }: UseBlockedUsersProps) {
//   const [blockedUsers, setBlockedUsers] = useState<string[]>([]);

//   const fetchBlockedUsers = useCallback(async () => {
//     if (!token) return;
//     try {
//       const baseUrl = apiBase || 'https://bo-chat.space';
//       const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;

//       const response = await fetch(`${cleanBaseUrl}/block`, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         },
//       });

//       if (!response.ok) return;

//       const responseText = await response.text();
//       let data;
//       try {
//         data = JSON.parse(responseText);
//       } catch {
//         return;
//       }

//       let blockedIds: string[] = [];

//       if (data.success && Array.isArray(data.response)) {
//         blockedIds = data.response.map((u: any) => u._id || u.id || u);
//       } else if (Array.isArray(data)) {
//         blockedIds = data.map((u: any) => u._id || u.id || u);
//       } else if (Array.isArray(data.blockedUsers)) {
//         blockedIds = data.blockedUsers.map((u: any) => u._id || u.id || u);
//       } else if (Array.isArray(data.users)) {
//         blockedIds = data.users.map((u: any) => u._id || u.id || u);
//       } else if (Array.isArray(data.data)) {
//         blockedIds = data.data.map((u: any) => u._id || u.id || u);
//       }

//       setBlockedUsers(blockedIds);
//     } catch (error) {
//       console.error('Error fetching blocked users:', error);
//     }
//   }, [apiBase, token]);

//   useEffect(() => {
//     if (token) fetchBlockedUsers();
//   }, [token, fetchBlockedUsers]);

//   const isUserBlocked = useCallback(
//     (chatId: string) => blockedUsers.includes(chatId),
//     [blockedUsers]
//   );

//   const addBlockedUser = useCallback((chatId: string) => {
//     setBlockedUsers((prev) => [...prev, chatId]);
//   }, []);

//   const removeBlockedUser = useCallback((chatId: string) => {
//     setBlockedUsers((prev) => prev.filter((id) => id !== chatId));
//   }, []);

//   return { blockedUsers, isUserBlocked, addBlockedUser, removeBlockedUser };
// }


// src/app/chats/_components/hooks/useBlockedUsers.ts
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';
import { useSocket } from './useSocket';

interface UseBlockedUsersProps {
  apiBase?: string;
  token?: string | null;
}

const STORAGE_KEY = 'blockedUsers';

export function useBlockedUsers({ apiBase, token }: UseBlockedUsersProps = {}) {
  const { request, connected } = useSocket();
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // ================= تحميل القائمة من localStorage =================
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setBlockedUsers(parsed);
      }
    } catch (e) {
      console.error('Failed to load blocked users from storage', e);
    }
  }, []);

  // ================= حفظ في localStorage =================
  const persist = useCallback((ids: string[]) => {
    setBlockedUsers(ids);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch (e) {
      console.error('Failed to persist blocked users', e);
    }
  }, []);

  // ================= حظر (WebSocket) =================
  const blockUser = useCallback(
    async (blockedId: string) => {
      if (!connected) {
        throw new Error('السوكت غير متصل');
      }
      try {
        await request('chat.blockUser', { blockedId });
        persist([...blockedUsers, blockedId]);
        return true;
      } catch (e: any) {
        console.error('chat.blockUser failed', e);
        throw e;
      }
    },
    [connected, request, blockedUsers, persist]
  );

  // ================= رفع الحظر (WebSocket) =================
  const unblockUser = useCallback(
    async (blockedId: string) => {
      if (!connected) {
        throw new Error('السوكت غير متصل');
      }
      try {
        await request('chat.unblockUser', { blockedId });
        persist(blockedUsers.filter((id) => id !== blockedId));
        return true;
      } catch (e: any) {
        console.error('chat.unblockUser failed', e);
        throw e;
      }
    },
    [connected, request, blockedUsers, persist]
  );

  // ================= فحص الحظر =================
  const isUserBlocked = useCallback(
    (chatId: string) => blockedUsers.includes(chatId),
    [blockedUsers]
  );

  // ================= إضافة/إزالة محلياً (للتوافق مع الكود القديم) =================
  const addBlockedUser = useCallback(
    (chatId: string) => {
      if (!blockedUsers.includes(chatId)) {
        persist([...blockedUsers, chatId]);
      }
    },
    [blockedUsers, persist]
  );

  const removeBlockedUser = useCallback(
    (chatId: string) => {
      persist(blockedUsers.filter((id) => id !== chatId));
    },
    [blockedUsers, persist]
  );

  return {
    blockedUsers,
    loading,
    isUserBlocked,
    blockUser,
    unblockUser,
    addBlockedUser,
    removeBlockedUser,
  };
}