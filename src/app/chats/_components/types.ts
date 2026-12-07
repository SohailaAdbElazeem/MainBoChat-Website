// // // src/app/chats/_components/types.ts
// // export type FilterType = 'all' | 'read' | 'unread' | 'starred' | 'groups' | 'calls';
// // export type CallType = 'audio' | 'video';

// // export interface Message {
// //   _id: string;
// //   sender: string;
// //   receiver: string;
// //   message: string;
// //   timestamp: string;
// //   seenBy?: boolean;
// //   type?: string;
// // }

// // export interface ChatItem {
// //   chatId: string;
// //   groupId?: string;
// //   chatType: string;
// //   name: string;
// //   avatar: string;
// //   description: string;
// //   userinfo: {
// //     _id: string;
// //     name: string;
// //     img: string;
// //     avatar: string;
// //   };
// //   lastMessage?: Message;
// //   unreadCount: number;
// //   seen: boolean;
// //   isGroup: boolean;
// //   isFavorite: boolean;
// //   typing: boolean;
// //   members: any[];
// //   isAdmin: boolean;
// // }

// // export interface ActiveCall {
// //   callId: string;
// //   roomName: string;
// //   callType: CallType;
// //   calleeId: string;
// //   calleeName: string;
// //   direction: 'outgoing' | 'incoming';
// // }

// // // ✅ جديد - للمكالمة الجماعية
// // export interface GroupCallParticipant {
// //   id: string;
// //   name: string;
// //   avatar: string;
// // }


// export type FilterType = 'all' | 'read' | 'unread' | 'starred' | 'groups' | 'calls';
// export type CallType = 'audio' | 'video';

// export type DeliveryStatus = 'sent' | 'delivered' | 'seen';

// export type PrivateChatType =
//   | 'normal'
//   | 'request'
//   | 'accept'
//   | 'deny'
//   | 'block'
//   | 'incomingRequest';


// export type ShareType = 'post' | 'video' | 'reel' | 'story' | string;

// export interface ShareSnapshot {
//   type: ShareType;
//   id: string;
//   title?: string;
//   content?: string;
//   thumbnail?: string | null;
//   mediaType?: 'image' | 'video' | string;
//   ownerId?: string;
//   ownerName?: string;
// }

// export interface ContactSnapshot {
//   userId: string | null;
//   name: string;
//   img: string | null;
//   phone: string;
//   registered: boolean;
// }

// export interface ShareSnapshot {
//   type: 'post' | string;
//   id: string;
//   title?: string;
//   content?: string;
//   thumbnail?: string | null;
//   mediaType?: 'image' | 'video' | string;
//   ownerId?: string;
//   ownerName?: string;
// }

// export interface Message {
//   _id: string;
//   sender: string;
//   receiver?: string;
//   groupId?: string;
//   username?: string;
//   img?: string;
//   message: string;
//   timestamp: string;
//   createdAt?: string;
//   updatedAt?: string;
//   seenBy?: boolean;
//   deliveryStatus?: DeliveryStatus | null;
//   type?: string;
//   edited?: boolean;
//   viewOnce?: boolean;
//   viewedAt?: string | null;
//   replyTo?: string | Record<string, any> | null;
//   phonenumber?: string;
//   contact?: ContactSnapshot | null;
//   share?: ShareSnapshot | null;
//   fileData?: Array<{
//     fileContent?: string;
//     fileName?: string;
//     mimetype?: string;
//     url?: string;
//   }>;
//   waveData?: number[] | string;
// }

// export interface ChatItem {
//   id?: string;
//   chatId: string;
//   groupId?: string;
//   otherUserId?: string;
//   chatType: 'private' | 'group' | string;
//   name: string;
//   avatar: string;
//   memberAvatars?: string[];
//   membersCount?: number;
//   description: string;
//   userinfo: {
//     _id: string;
//     name: string;
//     img: string;
//     avatar: string;
//   };
//   lastMessage?: Message | string;
//   lastMessageType?: string;
//   timestamp?: string;
//   unreadCount: number;
//   seen: boolean;
//   deliveryStatus?: DeliveryStatus | null;
//   vip?: boolean;
//   muted?: boolean;
//   isStarred?: boolean;
//   isGroup: boolean;
//   isFavorite: boolean;
//   typing: boolean;
//   members: any[];
//   isAdmin: boolean;
// }

// export interface GetMessagesResponse {
//   chatType?: PrivateChatType;
//   canSend?: boolean;
//   messages?: Message[];
//   items?: Message[];
// }

// export interface PresenceResponse {
//   userId: string;
//   online: boolean;
//   lastActiveAt: string | null;
//   secondsAgo: number | null;
// }

// export interface ActiveCall {
//   callId: string;
//   roomName: string;
//   callType: CallType;
//   calleeId: string;
//   calleeName: string;
//   direction: 'outgoing' | 'incoming';
// }

// export interface GroupCallParticipant {
//   id: string;
//   name: string;
//   avatar: string;
// }

// /* ---------------- WebSocket Payloads & Responses ---------------- */

// export interface WSRequestEnvelope<T = Record<string, any>> {
//   event: string;
//   requestId?: string;
//   index?: number;
//   sessionId?: string;
//   payload: T;
// }

// export interface WSResponseEnvelope<R = Record<string, any>> {
//   event: string;
//   requestId: string | null;
//   success: boolean;
//   response: R | null;
//   error: {
//     message: string;
//     statusCode?: number;
//   } | null;
//   index?: number;
// }

// export interface WSBroadcastEnvelope<D = Record<string, any>> {
//   event: string;
//   data: D;
//   index?: number;
// }

// export interface SendMessagePayload {
//   receiver: string;
//   message: string;
//   replyTo?: string;
//   viewOnce?: boolean;
// }

// export interface SendGroupMessagePayload {
//   groupId: string;
//   text?: string;
//   fileData?: {
//     fileContent: string;
//     fileName: string;
//     mimetype: string;
//   };
//   type?: string;
// }

// export interface SendContactPayload {
//   receiver?: string;
//   groupId?: string;
//   phone: string;
//   name?: string;
//   contactUserId?: string;
//   replyTo?: string;
// }

// export interface SendSharePayload {
//   receiver: string;
//   shareType: 'post';
//   shareId: string;
//   message?: string;
//   replyTo?: string;
// }

// export interface PrivateAccReplyPayload {
//   receiver: string;
//   reply: 'accept' | 'deny' | 'block';
// }





// src/app/chats/_components/types.ts

export type FilterType = 'all' | 'read' | 'unread' | 'starred' | 'groups' | 'calls';
export type CallType = 'audio' | 'video';

export type DeliveryStatus = 'sent' | 'delivered' | 'seen';

export type PrivateChatType =
  | 'normal'
  | 'request'
  | 'accept'
  | 'deny'
  | 'block'
  | 'incomingRequest';

/* ============================================================
 * Share (المشاركة)
 * ============================================================ */

/** أنواع المشاركة المدعومة (قابلة للتوسّع من السيرفر) */
export type ShareType = 'post' | 'video' | 'reel' | 'story' | string;

/** Snapshot بترجعه رسالة المشاركة — الصورة + الوصف + صاحب المنشور */
export interface ShareSnapshot {
  type: ShareType;
  id: string;
  title?: string;
  content?: string;
  thumbnail?: string | null;
  mediaType?: 'image' | 'video' | string;
  ownerId?: string;
  ownerName?: string;
}

/* ============================================================
 * Message Types (نوع الرسالة)
 * ============================================================ */

/** الأنواع المعروفة — السيرفر ممكن يبعت string تاني، فبنسمح بـ | string */
export type MessageType =
  | 'text'
  | 'image'
  | 'video'
  | 'audio'
  | 'voice'
  | 'sticker'
  | 'file'
  | 'pdf'
  | 'word'
  | 'excel'
  | 'powerpoint'
  | 'archive'
  | 'call'
  | 'contact'
  | 'share';

/* ============================================================
 * Snapshots
 * ============================================================ */

export interface ContactSnapshot {
  userId: string | null;
  name: string;
  img: string | null;
  phone: string;
  registered: boolean;
}

/* ============================================================
 * Message
 * ============================================================ */

export interface Message {
  _id: string;
  sender: string;
  receiver?: string;
  groupId?: string;
  username?: string;
  img?: string;
  message: string;
  timestamp: string;
  createdAt?: string;
  updatedAt?: string;
  seenBy?: boolean;
  deliveryStatus?: DeliveryStatus | null;
  /** نوع الرسالة — يتضمن share, contact, call ... */
  type?: MessageType | string;
  edited?: boolean;
  viewOnce?: boolean;
  viewedAt?: string | null;
  replyTo?: string | Record<string, any> | null;
  phonenumber?: string;
  contact?: ContactSnapshot | null;
  /** بيانات المشاركة (بوست/فيديو/ريلز ...) */
  share?: ShareSnapshot | null;
  fileData?: Array<{
    fileContent?: string;
    fileName?: string;
    mimetype?: string;
    url?: string;
  }>;
  waveData?: number[] | string;
}

/* ============================================================
 * Chat Item (للقائمة الجانبية)
 * ============================================================ */

export interface ChatItem {
  id?: string;
  chatId: string;
  groupId?: string;
  otherUserId?: string;
  chatType: 'private' | 'group' | string;
  name: string;
  avatar: string;
  memberAvatars?: string[];
  membersCount?: number;
  description: string;
  userinfo: {
    _id: string;
    name: string;
    img: string;
    avatar: string;
  };
  lastMessage?: Message | string;
  lastMessageType?: string;
  timestamp?: string;
  unreadCount: number;
  seen: boolean;
  deliveryStatus?: DeliveryStatus | null;
  vip?: boolean;
  muted?: boolean;
  isStarred?: boolean;
  isGroup: boolean;
  isFavorite: boolean;
  typing: boolean;
  members: any[];
  isAdmin: boolean;
}

/* ============================================================
 * Responses
 * ============================================================ */

export interface GetMessagesResponse {
  chatType?: PrivateChatType;
  canSend?: boolean;
  messages?: Message[];
  items?: Message[];
}

export interface PresenceResponse {
  userId: string;
  online: boolean;
  lastActiveAt: string | null;
  secondsAgo: number | null;
}

/* ============================================================
 * Calls
 * ============================================================ */

export interface ActiveCall {
  callId: string;
  roomName: string;
  callType: CallType;
  calleeId: string;
  calleeName: string;
  direction: 'outgoing' | 'incoming';
}

export interface GroupCallParticipant {
  id: string;
  name: string;
  avatar: string;
}

/* ============================================================
 * WebSocket Envelopes
 * ============================================================ */

export interface WSRequestEnvelope<T = Record<string, any>> {
  event: string;
  requestId?: string;
  index?: number;
  sessionId?: string;
  payload: T;
}

export interface WSResponseEnvelope<R = Record<string, any>> {
  event: string;
  requestId: string | null;
  success: boolean;
  response: R | null;
  error: {
    message: string;
    statusCode?: number;
  } | null;
  index?: number;
}

export interface WSBroadcastEnvelope<D = Record<string, any>> {
  event: string;
  data: D;
  index?: number;
}

/* ============================================================
 * Payloads
 * ============================================================ */

export interface SendMessagePayload {
  receiver: string;
  message: string;
  replyTo?: string;
  viewOnce?: boolean;
}

export interface SendGroupMessagePayload {
  groupId: string;
  text?: string;
  fileData?: {
    fileContent: string;
    fileName: string;
    mimetype: string;
  };
  type?: string;
}

export interface SendContactPayload {
  receiver?: string;
  groupId?: string;
  phone: string;
  name?: string;
  contactUserId?: string;
  replyTo?: string;
}

/** مشاركة في محادثة خاصة */
export interface SendSharePayload {
  receiver: string;
  shareType: ShareType;
  shareId: string;
  message?: string;
  replyTo?: string;
  /**
   * اختياري — لو السيرفر بيطلب من العميل إرسال snapshot جاهز.
   * في الغالب غير مطلوب لأن السيرفر بيرجّعه في الـ broadcast.
   */
  shareSnapshot?: Omit<ShareSnapshot, 'id' | 'type'>;
}

/** مشاركة في جروب */
export interface SendGroupSharePayload {
  groupId: string;
  shareType: ShareType;
  shareId: string;
  message?: string;
  replyTo?: string;
  /** اختياري — نفس منطق SendSharePayload */
  shareSnapshot?: Omit<ShareSnapshot, 'id' | 'type'>;
}

export interface PrivateAccReplyPayload {
  receiver: string;
  reply: 'accept' | 'deny' | 'block';
}