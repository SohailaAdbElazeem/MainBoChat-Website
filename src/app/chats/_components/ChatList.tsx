 
// // src/app/chats/_components/ChatList.tsx
// /* eslint-disable @next/next/no-img-element */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// 'use client';

// import { useEffect, useState, useCallback } from 'react';
// import { useRouter, usePathname } from 'next/navigation';
// import { Search } from 'lucide-react';
// import { toast } from 'react-hot-toast';

// import ChatFilters from './ChatFilters';
// import { useChats } from './hooks/useChats';
// import { useSelectionMode } from './hooks/useSelectionMode';
// import { useDropdown } from './hooks/useDropdown';
// import { useBlockedUsers } from './hooks/useBlockedUsers';

// import GroupAvatar from './components/GroupAvatar';
// import CreateGroupModal from './components/CreateGroupModal';

// import { formatMessageTime } from './utils/formatTime';
// import { FilterType } from './types';

// import { useZegoCall } from '@/components/ZegoCallProvider';

// type Props = {
//   userId?: string | null;
//   apiBase: string;
//   activeChatId?: string | null;
// };

// export default function ChatList({
//   userId: propUserId,
//   apiBase,
//   activeChatId: propActiveChatId,
// }: Props) {
//   const router = useRouter();
//   const pathname = usePathname();
//   const activeChatId = propActiveChatId || pathname?.split('/').pop();

//   const token =
//     typeof window !== 'undefined'
//       ? localStorage.getItem('accessToken')
//       : null;

//   const [myUserId, setMyUserId] = useState<string>(propUserId || '');

//   useEffect(() => {
//     if (propUserId) {
//       setMyUserId(propUserId);
//       return;
//     }
//     const raw = localStorage.getItem('userData');
//     if (!raw) return;
//     try {
//       const parsed = JSON.parse(raw);
//       setMyUserId(parsed._id || parsed.id || '');
//     } catch {}
//   }, [propUserId]);

//   // ================= Zego =================
//   const { startCall, isReady } = useZegoCall();

//   // ================= Hooks =================
//   const {
//     chats,
//     searchedChats,
//     loading,
//     filterLoading,
//     searchTerm,
//     setSearchTerm,
//     activeFilter,
//     handleFilterChange,
//     getFilterCounts,
//     markMessageAsSeen,
//     updateChat,
//     removeChats,
//     fetchChats,
//   } = useChats({ myUserId, apiBase, token });

//   const {
//     selectionMode,
//     selectedChats,
//     toggleChatSelection,
//     clearSelection,
//     handleMouseDown,
//     handleMouseUp,
//     handleMouseLeave,
//   } = useSelectionMode();

//   const { openDropdown, setOpenDropdown, setRef } = useDropdown();
//   const { isUserBlocked } = useBlockedUsers({ apiBase, token });

//   // ================= Modals =================
//   const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);

//   // ================= Section Title =================
//   const getSectionTitle = () => {
//     if (selectionMode) return '';
//     switch (activeFilter) {
//       case 'all':
//         return 'قسم الرسائل العام';
//       case 'read':
//         return 'قسم الرسائل المقروء';
//       case 'unread':
//         return 'قسم الرسائل غير المقروء';
//       case 'starred':
//         return 'قسم الرسائل المميزة';
//       case 'groups':
//         return 'قسم المجموعات';
//       case 'calls':
//         return 'قسم المكالمات';
//       default:
//         return 'قسم الرسائل العام';
//     }
//   };

//   // ================= Resolve target user ID for calls =================
//   const resolveTargetUser = (chat: any) => {
//     if (!chat) return { id: '', name: '', username: '', avatar: '' };

//     const id =
//       chat?.userId ||
//       chat?.userinfo?._id ||
//       chat?.userinfo?.id ||
//       chat?.otherUserId ||
//       chat?.receiverId ||
//       (chat?.isGroup ? '' : chat?.chatId) ||
//       '';

//     const name =
//       chat?.userinfo?.name ||
//       chat?.userinfo?.username ||
//       chat?.name ||
//       'مستخدم';

//     const username =
//       chat?.userinfo?.username ||
//       chat?.username ||
//       name;

//     const avatar =
//       chat?.userinfo?.img ||
//       chat?.userinfo?.avatar ||
//       chat?.avatar ||
//       '/imgs/user.png';

//     return { id: String(id), name, username, avatar };
//   };

//   // ================= Dropdown Actions =================
//   const handleDropdownAction = async (
//     action: string,
//     chatId: string,
//     chatType: string
//   ) => {
//     setOpenDropdown(null);

//     const chat: any = chats.find((c) => c.chatId === chatId);
//     const chatName = chat?.name || 'هذه المحادثة';
//     const isGroup = chatType === 'group' || chat?.isGroup;

//     switch (action) {
//       case 'block':
//         await handleBlockUser(chatId, chatName);
//         break;
//       case 'report':
//         toast.success('جاري فتح نافذة الإبلاغ...');
//         break;
//       case 'search':
//         toast.info('جاري البحث في المحادثة...');
//         break;
//       case 'archive':
//         await handleArchiveChat(chatId, chatType);
//         break;
//       case 'delete':
//         await handleDeleteChat(chatId, chatType, chatName, isGroup);
//         break;
//       case 'leave':
//         await handleLeaveGroup(chatId, chatName);
//         break;
//       case 'call':
//         handleStartCall(chat, isGroup);
//         break;
//     }
//   };

//   // ================= Start Call (⭐ محدّث) =================
//   const handleStartCall = useCallback(
//     (chat: any, isGroup: boolean) => {
//       if (!isReady) {
//         toast.error('نظام المكالمات لم يجهز بعد، حاول بعد لحظة');
//         return;
//       }

//       if (isGroup) {
//         toast.info('المكالمات الجماعية قيد الإنشاء...');
//         return;
//       }

//       const {
//         id: targetUserId,
//         name: targetUserName,
//         username,
//         avatar,
//       } = resolveTargetUser(chat);

//       if (!targetUserId) {
//         toast.error('لا يمكن تحديد المستخدم المستهدف');
//         console.error('❌ لم أستطع استخراج userID من:', chat);
//         return;
//       }

//       if (targetUserId === myUserId) {
//         toast.error('لا يمكنك الاتصال بنفسك');
//         return;
//       }

//       console.log('📞 بدء المكالمة مع:', targetUserName, targetUserId);

//       // ✅ ابدأ المكالمة مباشرة — الـ Sidebar هيظهر CallSidebarCard تلقائياً
//       startCall(
//         targetUserId,
//         targetUserName,
//         false, // isVideo
//         avatar
//       );
//     },
//     [isReady, myUserId, startCall]
//   );

//   // ================= Block User =================
//   const handleBlockUser = async (chatId: string, chatName: string) => {
//     if (!token) return;
//     const isBlocked = isUserBlocked(chatId);
//     const url = isBlocked
//       ? `${apiBase}/unblock${myUserId}`
//       : `${apiBase}/block${myUserId}`;

//     try {
//       const res = await fetch(url, {
//         method: 'POST',
//         headers: {
//           Authorization: `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ blockedid: chatId }),
//       });

//       const data = await res.json();
//       if (res.ok && data.success) {
//         toast.success(isBlocked ? 'تم رفع الحظر' : 'تم حظر المستخدم');
//       } else {
//         toast.error(`فشل: ${data.response || data.message || 'خطأ'}`);
//       }
//     } catch (error) {
//       console.error('Block error:', error);
//       toast.error('حدث خطأ أثناء العملية');
//     }
//   };

//   // ================= Archive / Favorite =================
//   const handleArchiveChat = async (chatId: string, chatType: string) => {
//     if (!token) return;
//     const currentChat = chats.find((c) => c.chatId === chatId);
//     if (!currentChat) return;

//     const isCurrentlyFavorite = currentChat.isFavorite || false;
//     const url = isCurrentlyFavorite
//       ? `${apiBase}/chats/unfavorite`
//       : `${apiBase}/chats/favorite`;

//     try {
//       const res = await fetch(url, {
//         method: 'POST',
//         headers: {
//           Authorization: `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ chatId, chatType }),
//       });

//       const data = await res.json();
//       if (data.success) {
//         toast.success(
//           isCurrentlyFavorite ? 'تم إزالة الأرشفة' : 'تمت الأرشفة'
//         );
//         updateChat(chatId, { isFavorite: !isCurrentlyFavorite } as any);
//       } else {
//         toast.error(`فشل: ${data.response || 'خطأ'}`);
//       }
//     } catch (error) {
//       console.error('Archive error:', error);
//       toast.error('حدث خطأ');
//     }
//   };

//   // ================= Delete Chat =================
//   const handleDeleteChat = async (
//     chatId: string,
//     chatType: string,
//     chatName: string,
//     isGroup: boolean
//   ) => {
//     if (!token) return;

//     const endpoint = isGroup
//       ? `${apiBase}/chats/groups/DeleteGroup/${chatId}`
//       : `${apiBase}/chats/delete/${chatId}`;

//     try {
//       const res = await fetch(endpoint, {
//         method: 'DELETE',
//         headers: {
//           Authorization: `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         },
//       });

//       const data = await res.json();
//       if (res.ok && (data.success || data.status === 'success')) {
//         toast.success(isGroup ? 'تم حذف المجموعة' : 'تم حذف المحادثة');
//         removeChats([chatId]);
//         if (activeChatId === chatId) {
//           router.push('/chats');
//         }
//       } else {
//         toast.error(
//           `فشل الحذف: ${data.response || data.message || 'خطأ'}`
//         );
//       }
//     } catch (error) {
//       console.error('Delete error:', error);
//       toast.error('حدث خطأ أثناء الحذف');
//     }
//   };

//   // ================= Leave Group =================
//   const handleLeaveGroup = async (chatId: string, groupName: string) => {
//     if (!token) return;

//     try {
//       const res = await fetch(`${apiBase}/chats/groups/LeaveGroup/${chatId}`, {
//         method: 'POST',
//         headers: {
//           Authorization: `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         },
//       });

//       const data = await res.json();
//       if (data.success) {
//         toast.success('تم الخروج من المجموعة');
//         removeChats([chatId]);
//         if (activeChatId === chatId) {
//           router.push('/chats');
//         }
//       } else {
//         toast.error(`فشل الخروج: ${data.response || 'خطأ'}`);
//       }
//     } catch (error) {
//       console.error('Leave error:', error);
//       toast.error('حدث خطأ');
//     }
//   };

//   // ================= Bulk Actions =================
//   const handleBulkDelete = async () => {
//     if (!token || selectedChats.length === 0) return;
//     for (const id of selectedChats) {
//       const chat = chats.find((c) => c.chatId === id);
//       if (chat) {
//         await handleDeleteChat(id, chat.chatType, chat.name, chat.isGroup);
//       }
//     }
//     clearSelection();
//   };

//   const handleBulkArchive = async () => {
//     if (selectedChats.length === 0) return;
//     for (const id of selectedChats) {
//       const chat = chats.find((c) => c.chatId === id);
//       if (chat) await handleArchiveChat(id, chat.chatType);
//     }
//     clearSelection();
//   };

//   const handleBulkCall = () => {
//     if (!isReady) {
//       toast.error('نظام المكالمات لم يجهز بعد');
//       return;
//     }

//     if (selectedChats.length !== 1) {
//       toast.info('المكالمات الجماعية قيد الإنشاء...');
//       clearSelection();
//       return;
//     }

//     const chat = chats.find((c) => c.chatId === selectedChats[0]);
//     if (chat) {
//       handleStartCall(chat, !!chat.isGroup);
//     }
//     clearSelection();
//   };

//   const handleBulkGroupMessage = () => clearSelection();

//   if (loading)
//     return <div className="p-4 text-center">جارٍ التحميل...</div>;

//   return (
//     <>
//       <div className="relative h-full flex flex-col">
//         {/* ===== Header ===== */}
//         <div className="flex items-center justify-between px-4 mb-5">
//           <h1 className="text-[20px] font-semibold text-right text-black leading-[100%] font-[Cairo]">
//             {getSectionTitle()}
//           </h1>
//           {!selectionMode && (
//             <button
//               onClick={() => setIsCreateGroupOpen(true)}
//               className="flex items-center justify-center w-6 h-6 rounded-full hover:bg-gray-100 transition-colors bg-transparent border-none p-0 cursor-pointer"
//               aria-label="إنشاء مجموعة"
//             >
//               <img
//                 src="/imgs/createGrup.svg"
//                 alt="إنشاء مجموعة"
//                 className="w-6 h-6 block"
//               />
//             </button>
//           )}
//         </div>

//         {/* ===== Selection Toolbar ===== */}
//         {selectionMode && selectedChats.length > 0 && (
//           <div
//             className="w-full px-4 mb-3 -mt-10"
//             style={{
//               background:
//                 'linear-gradient(0deg, #FFFFFF 0%, #F2F2F2 46.74%)',
//               paddingTop: '8px',
//               paddingBottom: '8px',
//             }}
//           >
//             <div className="flex items-center justify-center gap-2 mt-[30px]">
//               <button
//                 onClick={handleBulkDelete}
//                 className="hover:bg-[#FFEBEE] hover:scale-105 transition-all"
//                 style={{
//                   width: '63px',
//                   height: '31px',
//                   borderRadius: '10px',
//                   background: '#FFFFFF',
//                   border: 'none',
//                   cursor: 'pointer',
//                 }}
//               >
//                 <span
//                   style={{
//                     fontFamily: 'Cairo',
//                     fontWeight: 600,
//                     fontSize: '12px',
//                     color: '#B4B4B9',
//                   }}
//                 >
//                   حذف
//                 </span>
//               </button>
//               <button
//                 onClick={handleBulkGroupMessage}
//                 className="hover:bg-[#E8F5E9] hover:scale-105 transition-all"
//                 style={{
//                   width: '102px',
//                   height: '31px',
//                   borderRadius: '10px',
//                   background: '#FFFFFF',
//                   border: 'none',
//                   cursor: 'pointer',
//                 }}
//               >
//                 <span
//                   style={{
//                     fontFamily: 'Cairo',
//                     fontWeight: 600,
//                     fontSize: '12px',
//                     color: '#B4B4B9',
//                   }}
//                 >
//                   رسالة جماعية
//                 </span>
//               </button>
//               <button
//                 onClick={handleBulkCall}
//                 className="hover:bg-[#E8F4FD] hover:scale-105 transition-all"
//                 style={{
//                   width: '102px',
//                   height: '31px',
//                   borderRadius: '10px',
//                   background: '#FFFFFF',
//                   border: 'none',
//                   cursor: 'pointer',
//                 }}
//               >
//                 <span
//                   style={{
//                     fontFamily: 'Cairo',
//                     fontWeight: 600,
//                     fontSize: '12px',
//                     color: '#B4B4B9',
//                   }}
//                 >
//                   مكالمة جماعية
//                 </span>
//               </button>
//               <button
//                 onClick={handleBulkArchive}
//                 className="hover:bg-[#FFF8E1] hover:scale-105 transition-all"
//                 style={{
//                   width: '63px',
//                   height: '31px',
//                   borderRadius: '10px',
//                   background: '#FFFFFF',
//                   border: 'none',
//                   cursor: 'pointer',
//                 }}
//               >
//                 <span
//                   style={{
//                     fontFamily: 'Cairo',
//                     fontWeight: 600,
//                     fontSize: '12px',
//                     color: '#B4B4B9',
//                   }}
//                 >
//                   مميز
//                 </span>
//               </button>
//             </div>
//             <div className="text-center mt-2">
//               <span
//                 style={{
//                   fontFamily: 'Cairo',
//                   fontWeight: 600,
//                   fontSize: '25px',
//                   color: '#000',
//                 }}
//               >
//                 تم تحديد {selectedChats.length} محادثة
//               </span>
//             </div>
//           </div>
//         )}

//         {/* ===== Search ===== */}
//         <div className="flex items-center justify-center w-full mb-3">
//           <div className="w-[95%] bg-[#F2F2F2] flex h-[50px] items-center px-4 gap-1 rounded-[27px]">
//             <Search className="text-[#B6B7B7]" />
//             <input
//               type="text"
//               placeholder=" اكتب هنا ما تريد ان تكتشفه"
//               className="focus:outline-none placeholder:text-[#B6B7B7] bg-transparent w-full"
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//             />
//             {searchTerm && (
//               <button
//                 onClick={() => setSearchTerm('')}
//                 className="text-gray-400 hover:text-gray-600 text-sm"
//               >
//                 ✕
//               </button>
//             )}
//           </div>
//         </div>

//         {/* ===== Filters ===== */}
//         <ChatFilters
//           onFilterChange={handleFilterChange as any}
//           activeFilter={activeFilter as any}
//           counts={getFilterCounts as any}
//         />

//         {/* ===== Chat List ===== */}
//         {filterLoading ? (
//           <div className="text-center py-10 text-gray-500">
//             جاري تحميل المحادثات...
//           </div>
//         ) : (
//           <div className="flex flex-col gap-1 overflow-y-auto flex-1 pb-24">
//             {searchedChats.length === 0 && (
//               <div className="text-center text-gray-500 py-10">
//                 {searchTerm.trim() !== ''
//                   ? `لا توجد محادثات مع "${searchTerm}"`
//                   : 'لا توجد محادثات في هذا القسم'}
//               </div>
//             )}

//             {searchedChats.map((chat) => {
//               const isLastFromMe = chat.lastMessage?.sender === myUserId;
//               const isMessageSeen =
//                 chat.seen === true || chat.lastMessage?.seenBy === true;
//               const hasUnread = chat.unreadCount > 0 && !isLastFromMe;
//               const time = formatMessageTime(
//                 chat.lastMessage?.timestamp || ''
//               );
//               const isDropdownOpen = openDropdown === chat.chatId;
//               const isSelected = selectedChats.includes(chat.chatId);

//               return (
//                 <div
//                   key={chat.chatId}
//                   className={`flex items-center gap-3 px-3 py-1 transition cursor-pointer relative group ${
//                     activeChatId === chat.chatId
//                       ? 'active-chat'
//                       : 'hover:bg-gray-100'
//                   } ${isSelected ? 'bg-[#FAFAFA] rounded-lg' : ''}`}
//                   dir="ltr"
//                   ref={(el) => setRef(chat.chatId, el)}
//                   onMouseDown={(e) => handleMouseDown(chat.chatId, e)}
//                   onMouseUp={handleMouseUp}
//                   onMouseLeave={handleMouseLeave}
//                 >
//                   {selectionMode && (
//                     <div className="flex-shrink-0">
//                       <img
//                         src={
//                           isSelected
//                             ? '/imgs/check (2).svg'
//                             : '/imgs/uncheck.svg'
//                         }
//                         alt={isSelected ? 'محدد' : 'غير محدد'}
//                         onClick={() => toggleChatSelection(chat.chatId)}
//                         style={{
//                           width: '20px',
//                           height: '20px',
//                           cursor: 'pointer',
//                         }}
//                       />
//                     </div>
//                   )}

//                   <div
//                     className="flex items-center gap-3 flex-1"
//                     onClick={() => {
//                       if (selectionMode) {
//                         toggleChatSelection(chat.chatId);
//                       } else {
//                         if (isLastFromMe && chat.lastMessage?._id) {
//                           markMessageAsSeen(chat.lastMessage._id);
//                         }
//                         updateChat(chat.chatId, { unreadCount: 0 } as any);

//                         const targetId = chat.isGroup
//                           ? (chat as any).groupId || chat.chatId
//                           : chat.chatId;

//                         router.push(`/chats/${targetId}`);
//                       }
//                     }}
//                   >
//                     {chat.isGroup ? (
//                       <GroupAvatar chat={chat} myUserId={myUserId} />
//                     ) : (
//                       <img
//                         src={chat.userinfo?.img || '/imgs/user.png'}
//                         className="w-[60px] h-[60px] rounded-[25px] object-cover flex-shrink-0"
//                         alt={chat.userinfo?.name}
//                       />
//                     )}

//                     <div className="flex-1">
//                       <div className="font-medium text-black flex items-center justify-between">
//                         <div className="flex flex-col">
//                           <span
//                             className="truncate"
//                             style={{
//                               fontSize: chat.isGroup ? '18px' : '16px',
//                             }}
//                           >
//                             {chat.name}
//                           </span>
//                           {chat.isGroup &&
//                             chat.description &&
//                             chat.description !== 'no' && (
//                               <span
//                                 className="truncate"
//                                 style={{
//                                   fontFamily: 'Cairo',
//                                   fontSize: '15px',
//                                   color: '#000000',
//                                   maxWidth: '150px',
//                                   overflow: 'hidden',
//                                   textOverflow: 'ellipsis',
//                                   whiteSpace: 'nowrap',
//                                 }}
//                               >
//                                 {chat.description}
//                               </span>
//                             )}
//                         </div>
//                       </div>
//                       <div className="text-sm text-[#B4B4B9] truncate max-w-[120px] overflow-hidden">
//                         {chat.typing
//                           ? 'يكتب الان ...'
//                           : chat.lastMessage?.message || ''}
//                       </div>
//                     </div>
//                   </div>

//                   {!selectionMode && (
//                     <div className="flex flex-col items-center gap-1 mt-6">
//                       <div className="flex items-center gap-1">
//                         <span className="text-[10px] text-gray-400">
//                           {time}
//                         </span>
//                         <img
//                           src={
//                             isMessageSeen
//                               ? '/imgs/read.svg'
//                               : '/imgs/unread.svg'
//                           }
//                           alt={isMessageSeen ? 'مقروءة' : 'غير مقروءة'}
//                           style={{ width: '13px', height: '12px' }}
//                         />
//                       </div>

//                       {chat.isFavorite && (
//                         <img
//                           src="/imgs/archive (2).svg"
//                           alt="مؤرشفة"
//                           style={{ width: '13px', height: '13px' }}
//                         />
//                       )}

//                       {!isLastFromMe && hasUnread && (
//                         <span
//                           className="text-white text-[10px] font-semibold flex items-center justify-center"
//                           style={{
//                             width: '22px',
//                             height: '15px',
//                             borderRadius: '6px',
//                             background: '#D72229',
//                             fontFamily: 'Cairo',
//                             fontSize: '10px',
//                           }}
//                         >
//                           {chat.unreadCount}
//                         </span>
//                       )}

//                       <button
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           setOpenDropdown(
//                             isDropdownOpen ? null : chat.chatId
//                           );
//                         }}
//                         className={`p-1 rounded-full transition-colors ${
//                           isDropdownOpen
//                             ? 'bg-gray-200'
//                             : 'opacity-0 group-hover:opacity-100 hover:bg-gray-200'
//                         }`}
//                       >
//                         <img
//                           src="/imgs/dropdwnBtn.svg"
//                           alt="قائمة"
//                           style={{
//                             width: '12px',
//                             height: '6px',
//                             transform: isDropdownOpen
//                               ? 'rotate(180deg)'
//                               : 'rotate(0deg)',
//                           }}
//                         />
//                       </button>

//                       {isDropdownOpen && (
//                         <div
//                           className="absolute top-full right-2 mt-1 rounded-lg shadow-lg z-50 py-1"
//                           style={{
//                             width: '154px',
//                             borderRadius: '8px',
//                             backgroundColor: '#F5F5F5',
//                           }}
//                           onClick={(e) => e.stopPropagation()}
//                         >
//                           {/* اتصال */}
//                           <button
//                             onClick={() =>
//                               handleDropdownAction(
//                                 'call',
//                                 chat.chatId,
//                                 chat.chatType
//                               )
//                             }
//                             className="w-full px-2 py-3 text-sm hover:bg-white flex items-center justify-between gap-2"
//                             style={{
//                               borderBottom: '0.33px solid #3C3C434D',
//                             }}
//                           >
//                             <img
//                               src="/imgs/fire-emergency-call 1.svg"
//                               alt="اتصال"
//                               style={{ width: '16px', height: '16px' }}
//                             />
//                             <span
//                               style={{
//                                 fontFamily: 'Cairo',
//                                 fontWeight: 600,
//                                 fontSize: '15px',
//                               }}
//                             >
//                               اتصال
//                             </span>
//                           </button>

//                           {/* حظر / رفع الحظر */}
//                           <button
//                             onClick={() =>
//                               handleDropdownAction(
//                                 'block',
//                                 chat.chatId,
//                                 chat.chatType
//                               )
//                             }
//                             className="w-full px-2 py-3 text-sm hover:bg-white flex items-center justify-between gap-2"
//                             style={{
//                               borderBottom: '0.33px solid #3C3C434D',
//                             }}
//                           >
//                             <img
//                               src="/imgs/block.svg"
//                               alt="حظر"
//                               style={{ width: '16px', height: '16px' }}
//                             />
//                             <span
//                               style={{
//                                 fontFamily: 'Cairo',
//                                 fontWeight: 600,
//                                 fontSize: '15px',
//                               }}
//                             >
//                               {isUserBlocked(chat.chatId)
//                                 ? 'رفع الحظر'
//                                 : 'حظر'}
//                             </span>
//                           </button>

//                           {/* إبلاغ */}
//                           <button
//                             onClick={() =>
//                               handleDropdownAction(
//                                 'report',
//                                 chat.chatId,
//                                 chat.chatType
//                               )
//                             }
//                             className="w-full px-2 py-3 text-sm hover:bg-white flex items-center justify-between gap-2"
//                             style={{
//                               borderBottom: '0.33px solid #3C3C434D',
//                             }}
//                           >
//                             <img
//                               src="/imgs/report.svg"
//                               alt="إبلاغ"
//                               style={{ width: '16px', height: '16px' }}
//                             />
//                             <span
//                               style={{
//                                 fontFamily: 'Cairo',
//                                 fontWeight: 600,
//                                 fontSize: '15px',
//                               }}
//                             >
//                               إبلاغ
//                             </span>
//                           </button>

//                           {/* بحث */}
//                           <button
//                             onClick={() =>
//                               handleDropdownAction(
//                                 'search',
//                                 chat.chatId,
//                                 chat.chatType
//                               )
//                             }
//                             className="w-full px-2 py-3 text-sm hover:bg-white flex items-center justify-between gap-2"
//                             style={{
//                               borderBottom: '0.33px solid #3C3C434D',
//                             }}
//                           >
//                             <img
//                               src="/imgs/search.svg"
//                               alt="بحث"
//                               style={{ width: '16px', height: '16px' }}
//                             />
//                             <span
//                               style={{
//                                 fontFamily: 'Cairo',
//                                 fontWeight: 600,
//                                 fontSize: '15px',
//                               }}
//                             >
//                               بحث
//                             </span>
//                           </button>

//                           {/* أرشفة */}
//                           <button
//                             onClick={() =>
//                               handleDropdownAction(
//                                 'archive',
//                                 chat.chatId,
//                                 chat.chatType
//                               )
//                             }
//                             className="w-full px-2 py-3 text-sm hover:bg-white flex items-center justify-between gap-2"
//                             style={{
//                               borderBottom: '0.33px solid #3C3C434D',
//                             }}
//                           >
//                             <img
//                               src="/imgs/archive.svg"
//                               alt="أرشفة"
//                               style={{ width: '16px', height: '16px' }}
//                             />
//                             <span
//                               style={{
//                                 fontFamily: 'Cairo',
//                                 fontWeight: 600,
//                                 fontSize: '15px',
//                               }}
//                             >
//                               {chat.isFavorite ? 'إزالة أرشفة' : 'أرشفة'}
//                             </span>
//                           </button>

//                           {/* حذف الدردشة */}
//                           <button
//                             onClick={() =>
//                               handleDropdownAction(
//                                 'delete',
//                                 chat.chatId,
//                                 chat.chatType
//                               )
//                             }
//                             className="w-full px-2 py-3 text-sm hover:bg-white flex items-center justify-between gap-2"
//                             style={{
//                               borderBottom: chat.isGroup
//                                 ? '0.33px solid #3C3C434D'
//                                 : 'none',
//                             }}
//                           >
//                             <img
//                               src="/imgs/delete.svg"
//                               alt="حذف"
//                               style={{ width: '16px', height: '16px' }}
//                             />
//                             <span
//                               style={{
//                                 fontFamily: 'Cairo',
//                                 fontWeight: 600,
//                                 fontSize: '15px',
//                                 color: '#D72229',
//                               }}
//                             >
//                               حذف الدردشة
//                             </span>
//                           </button>

//                           {/* خروج (للمجموعات فقط) */}
//                           {chat.isGroup && (
//                             <button
//                               onClick={() =>
//                                 handleDropdownAction(
//                                   'leave',
//                                   chat.chatId,
//                                   chat.chatType
//                                 )
//                               }
//                               className="w-full px-2 py-3 text-sm hover:bg-white flex items-center justify-between gap-2"
//                             >
//                               <img
//                                 src="/imgs/leave.svg"
//                                 alt="خروج"
//                                 style={{ width: '16px', height: '16px' }}
//                               />
//                               <span
//                                 style={{
//                                   fontFamily: 'Cairo',
//                                   fontWeight: 600,
//                                   fontSize: '15px',
//                                   color: '#D72229',
//                                 }}
//                               >
//                                 خروج
//                               </span>
//                             </button>
//                           )}
//                         </div>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               );
//             })}
//           </div>
//         )}

//         {/* ===== Create Group Modal ===== */}
//         <CreateGroupModal
//           isOpen={isCreateGroupOpen}
//           onClose={() => setIsCreateGroupOpen(false)}
//           apiBase={apiBase}
//           token={token}
//           myUserId={myUserId}
//           chats={chats}
//           onSuccess={async (groupId) => {
//             await fetchChats('all');
//             router.push(`/chats/${groupId}`);
//           }}
//         />
//       </div>
//     </>
//   );
// }



//////////////////////////////////////
//////////////////////////////////////
//////////////////////////////////////

// src/app/chats/_components/ChatList.tsx
/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Search } from 'lucide-react';
import { toast } from 'react-hot-toast';

import ChatFilters from './ChatFilters';
import { useChats } from './hooks/useChats';
import { useSelectionMode } from './hooks/useSelectionMode';
import { useDropdown } from './hooks/useDropdown';
import { useBlockedUsers } from './hooks/useBlockedUsers';
import { useSocket } from './hooks/useSocket';

import GroupAvatar from './components/GroupAvatar';
import CreateGroupModal from './components/CreateGroupModal';

import { formatMessageTime } from './utils/formatTime';
import { FilterType } from './types';

import { useZegoCall } from '@/components/ZegoCallProvider';

type Props = {
  userId?: string | null;
  apiBase: string;
  activeChatId?: string | null;
};

export default function ChatList({
  userId: propUserId,
  apiBase,
  activeChatId: propActiveChatId,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const activeChatId = propActiveChatId || pathname?.split('/').pop();

  // ✅ WebSocket بدل HTTP
  const { request, emit, connected } = useSocket();

  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('accessToken')
      : null;

  const [myUserId, setMyUserId] = useState<string>(propUserId || '');

  useEffect(() => {
    if (propUserId) {
      setMyUserId(propUserId);
      return;
    }
    const raw = localStorage.getItem('userData');
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      setMyUserId(parsed._id || parsed.id || '');
    } catch {}
  }, [propUserId]);

  // ================= Zego (لسه HTTP حسب المرجع) =================
  const { startCall, isReady } = useZegoCall();

  // ================= Hooks =================
  const {
    chats,
    searchedChats,
    loading,
    filterLoading,
    searchTerm,
    setSearchTerm,
    activeFilter,
    handleFilterChange,
    getFilterCounts,
    markMessageAsSeen,
    updateChat,
    removeChats,
    fetchChats,
  } = useChats({ myUserId, apiBase, token });

  const {
    selectionMode,
    selectedChats,
    toggleChatSelection,
    clearSelection,
    handleMouseDown,
    handleMouseUp,
    handleMouseLeave,
  } = useSelectionMode();

  const { openDropdown, setOpenDropdown, setRef } = useDropdown();

  // ================= Blocked Users (محلي + fallback من HTTP) =================
  // ملاحظة: مفيش event في المرجع لقائمة المحظورين، فبنستخدم useBlockedUsers للقراءة الأولى
  // وبعدين ندير الحالة محلياً بعد كل block/unblock من السوكيت
  const { isUserBlocked: isUserBlockedInitial } = useBlockedUsers({
    apiBase,
    token,
  });

  const [blockOverrides, setBlockOverrides] = useState<Record<string, boolean>>(
    {}
  );

  const isUserBlocked = useCallback(
    (chatId: string): boolean => {
      if (chatId in blockOverrides) return blockOverrides[chatId];
      return isUserBlockedInitial(chatId);
    },
    [blockOverrides, isUserBlockedInitial]
  );

  // ================= Modals =================
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);

  // ================= Section Title =================
  const getSectionTitle = () => {
    if (selectionMode) return '';
    switch (activeFilter) {
      case 'all':
        return 'قسم الرسائل العام';
      case 'read':
        return 'قسم الرسائل المقروء';
      case 'unread':
        return 'قسم الرسائل غير المقروء';
      case 'starred':
        return 'قسم الرسائل المميزة';
      case 'groups':
        return 'قسم المجموعات';
      case 'calls':
        return 'قسم المكالمات';
      default:
        return 'قسم الرسائل العام';
    }
  };

  // ================= Resolve target user ID for calls =================
  const resolveTargetUser = (chat: any) => {
    if (!chat) return { id: '', name: '', username: '', avatar: '' };

    const id =
      chat?.userId ||
      chat?.userinfo?._id ||
      chat?.userinfo?.id ||
      chat?.otherUserId ||
      chat?.receiverId ||
      (chat?.isGroup ? '' : chat?.chatId) ||
      '';

    const name =
      chat?.userinfo?.name ||
      chat?.userinfo?.username ||
      chat?.name ||
      'مستخدم';

    const username = chat?.userinfo?.username || chat?.username || name;

    const avatar =
      chat?.userinfo?.img ||
      chat?.userinfo?.avatar ||
      chat?.avatar ||
      '/imgs/user.png';

    return { id: String(id), name, username, avatar };
  };

  // ================= Dropdown Actions =================
  const handleDropdownAction = async (
    action: string,
    chatId: string,
    chatType: string
  ) => {
    setOpenDropdown(null);

    const chat: any = chats.find((c) => c.chatId === chatId);
    const chatName = chat?.name || 'هذه المحادثة';
    const isGroup = chatType === 'group' || chat?.isGroup;

    switch (action) {
      case 'block':
        await handleBlockUser(chatId, chatName);
        break;
      case 'report':
        toast.success('جاري فتح نافذة الإبلاغ...');
        break;
      case 'search':
        toast.info('جاري البحث في المحادثة...');
        break;
      case 'archive':
        await handleArchiveChat(chatId, chatType);
        break;
      case 'delete':
        await handleDeleteChat(chatId, chatType, chatName, isGroup);
        break;
      case 'leave':
        await handleLeaveGroup(chatId, chatName);
        break;
      case 'call':
        handleStartCall(chat, isGroup);
        break;
    }
  };

  // ================= Start Call (لسه Zego/HTTP) =================
  const handleStartCall = useCallback(
    (chat: any, isGroup: boolean) => {
      if (!isReady) {
        toast.error('نظام المكالمات لم يجهز بعد، حاول بعد لحظة');
        return;
      }

      if (isGroup) {
        toast.info('المكالمات الجماعية قيد الإنشاء...');
        return;
      }

      const { id: targetUserId, name: targetUserName, avatar } =
        resolveTargetUser(chat);

      if (!targetUserId) {
        toast.error('لا يمكن تحديد المستخدم المستهدف');
        console.error('❌ لم أستطع استخراج userID من:', chat);
        return;
      }

      if (targetUserId === myUserId) {
        toast.error('لا يمكنك الاتصال بنفسك');
        return;
      }

      console.log('📞 بدء المكالمة مع:', targetUserName, targetUserId);
      startCall(targetUserId, targetUserName, false, avatar);
    },
    [isReady, myUserId, startCall]
  );

  // ================= Block User (✅ WebSocket) =================
  const handleBlockUser = async (chatId: string, chatName: string) => {
    if (!connected) {
      toast.error('السوكت غير متصل، حاول لاحقاً');
      return;
    }

    const isBlocked = isUserBlocked(chatId);

    try {
      if (isBlocked) {
        // ✅ chat.unblockUser
        await request('chat.unblockUser', { blockedId: chatId });
        setBlockOverrides((prev) => ({ ...prev, [chatId]: false }));
        toast.success('تم رفع الحظر');
      } else {
        // ✅ chat.blockUser
        await request('chat.blockUser', { blockedId: chatId });
        setBlockOverrides((prev) => ({ ...prev, [chatId]: true }));
        toast.success('تم حظر المستخدم');
      }
    } catch (e: any) {
      console.error('Block error:', e);
      toast.error(`فشل: ${e?.message || 'حدث خطأ'}`);
    }
  };

  // ================= Archive / Favorite (✅ WebSocket) =================
  const handleArchiveChat = async (chatId: string, chatType: string) => {
    if (!connected) {
      toast.error('السوكت غير متصل، حاول لاحقاً');
      return;
    }

    const currentChat = chats.find((c) => c.chatId === chatId);
    if (!currentChat) return;

    const isCurrentlyFavorite = currentChat.isFavorite || false;
    // ✅ تحويل chatType للشكل المطلوب في السوكيت
    const socketChatType: 'private' | 'group' = currentChat.isGroup
      ? 'group'
      : 'private';
    const socketChatId = currentChat.isGroup
      ? (currentChat as any).groupId || chatId
      : chatId;

    try {
      if (isCurrentlyFavorite) {
        // ✅ chat.unfavoriteChat
        await request('chat.unfavoriteChat', {
          chatId: socketChatId,
          chatType: socketChatType,
        });
        updateChat(chatId, { isFavorite: false } as any);
        toast.success('تم إزالة الأرشفة');
      } else {
        // ✅ chat.favoriteChat
        await request('chat.favoriteChat', {
          chatId: socketChatId,
          chatType: socketChatType,
        });
        updateChat(chatId, { isFavorite: true } as any);
        toast.success('تمت الأرشفة');
      }
    } catch (e: any) {
      console.error('Archive error:', e);
      toast.error(`فشل: ${e?.message || 'حدث خطأ'}`);
    }
  };

  // ================= Delete Chat (✅ WebSocket) =================
  const handleDeleteChat = async (
    chatId: string,
    chatType: string,
    chatName: string,
    isGroup: boolean
  ) => {
    if (!connected) {
      toast.error('السوكت غير متصل، حاول لاحقاً');
      return;
    }

    // ✅ chat.deleteChat — بيمسح المحادثة من عندك بس
    // للجروب: chatType: 'group' و chatId = groupId
    const socketChatType: 'private' | 'group' = isGroup ? 'group' : 'private';
    const socketChatId = isGroup
      ? (chats.find((c) => c.chatId === chatId) as any)?.groupId || chatId
      : chatId;

    try {
      await request('chat.deleteChat', {
        chatId: socketChatId,
        chatType: socketChatType,
      });

      toast.success(isGroup ? 'تم حذف المحادثة من عندك' : 'تم حذف المحادثة');
      removeChats([chatId]);

      if (activeChatId === chatId) {
        router.push('/chats');
      }
    } catch (e: any) {
      console.error('Delete error:', e);
      toast.error(`فشل الحذف: ${e?.message || 'خطأ'}`);
    }
  };

  // ================= Leave Group (✅ WebSocket) =================
  const handleLeaveGroup = async (chatId: string, groupName: string) => {
    if (!connected) {
      toast.error('السوكت غير متصل، حاول لاحقاً');
      return;
    }

    const chat = chats.find((c) => c.chatId === chatId) as any;
    const groupId = chat?.groupId || chatId;

    try {
      // ✅ group.leave
      await request('group.leave', { groupId });

      toast.success('تم الخروج من المجموعة');
      removeChats([chatId]);

      if (activeChatId === chatId) {
        router.push('/chats');
      }
    } catch (e: any) {
      console.error('Leave error:', e);
      toast.error(`فشل الخروج: ${e?.message || 'خطأ'}`);
    }
  };

  // ================= Bulk Actions =================
  const handleBulkDelete = async () => {
    if (selectedChats.length === 0) return;
    for (const id of selectedChats) {
      const chat = chats.find((c) => c.chatId === id);
      if (chat) {
        await handleDeleteChat(id, chat.chatType, chat.name, chat.isGroup);
      }
    }
    clearSelection();
  };

  const handleBulkArchive = async () => {
    if (selectedChats.length === 0) return;
    for (const id of selectedChats) {
      const chat = chats.find((c) => c.chatId === id);
      if (chat) await handleArchiveChat(id, chat.chatType);
    }
    clearSelection();
  };

  const handleBulkCall = () => {
    if (!isReady) {
      toast.error('نظام المكالمات لم يجهز بعد');
      return;
    }

    if (selectedChats.length !== 1) {
      toast.info('المكالمات الجماعية قيد الإنشاء...');
      clearSelection();
      return;
    }

    const chat = chats.find((c) => c.chatId === selectedChats[0]);
    if (chat) {
      handleStartCall(chat, !!chat.isGroup);
    }
    clearSelection();
  };

  const handleBulkGroupMessage = () => clearSelection();

  if (loading)
    return <div className="p-4 text-center">جارٍ التحميل...</div>;

  return (
    <>
      <div className="relative h-full flex flex-col">
        {/* ===== Header ===== */}
        <div className="flex items-center justify-between px-4 mb-5">
          <h1 className="text-[20px] font-semibold text-right text-black leading-[100%] font-[Cairo]">
            {getSectionTitle()}
          </h1>
          {!selectionMode && (
            <button
              onClick={() => setIsCreateGroupOpen(true)}
              className="flex items-center justify-center w-6 h-6 rounded-full hover:bg-gray-100 transition-colors bg-transparent border-none p-0 cursor-pointer"
              aria-label="إنشاء مجموعة"
            >
              <img
                src="/imgs/createGrup.svg"
                alt="إنشاء مجموعة"
                className="w-6 h-6 block"
              />
            </button>
          )}
        </div>

        {/* ===== Selection Toolbar ===== */}
        {selectionMode && selectedChats.length > 0 && (
          <div
            className="w-full px-4 mb-3 -mt-10"
            style={{
              background:
                'linear-gradient(0deg, #FFFFFF 0%, #F2F2F2 46.74%)',
              paddingTop: '8px',
              paddingBottom: '8px',
            }}
          >
            <div className="flex items-center justify-center gap-2 mt-[30px]">
              <button
                onClick={handleBulkDelete}
                className="hover:bg-[#FFEBEE] hover:scale-105 transition-all"
                style={{
                  width: '63px',
                  height: '31px',
                  borderRadius: '10px',
                  background: '#FFFFFF',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    fontFamily: 'Cairo',
                    fontWeight: 600,
                    fontSize: '12px',
                    color: '#B4B4B9',
                  }}
                >
                  حذف
                </span>
              </button>
              <button
                onClick={handleBulkGroupMessage}
                className="hover:bg-[#E8F5E9] hover:scale-105 transition-all"
                style={{
                  width: '102px',
                  height: '31px',
                  borderRadius: '10px',
                  background: '#FFFFFF',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    fontFamily: 'Cairo',
                    fontWeight: 600,
                    fontSize: '12px',
                    color: '#B4B4B9',
                  }}
                >
                  رسالة جماعية
                </span>
              </button>
              <button
                onClick={handleBulkCall}
                className="hover:bg-[#E8F4FD] hover:scale-105 transition-all"
                style={{
                  width: '102px',
                  height: '31px',
                  borderRadius: '10px',
                  background: '#FFFFFF',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    fontFamily: 'Cairo',
                    fontWeight: 600,
                    fontSize: '12px',
                    color: '#B4B4B9',
                  }}
                >
                  مكالمة جماعية
                </span>
              </button>
              <button
                onClick={handleBulkArchive}
                className="hover:bg-[#FFF8E1] hover:scale-105 transition-all"
                style={{
                  width: '63px',
                  height: '31px',
                  borderRadius: '10px',
                  background: '#FFFFFF',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    fontFamily: 'Cairo',
                    fontWeight: 600,
                    fontSize: '12px',
                    color: '#B4B4B9',
                  }}
                >
                  مميز
                </span>
              </button>
            </div>
            <div className="text-center mt-2">
              <span
                style={{
                  fontFamily: 'Cairo',
                  fontWeight: 600,
                  fontSize: '25px',
                  color: '#000',
                }}
              >
                تم تحديد {selectedChats.length} محادثة
              </span>
            </div>
          </div>
        )}

        {/* ===== Search ===== */}
        <div className="flex items-center justify-center w-full mb-3">
          <div className="w-[95%] bg-[#F2F2F2] flex h-[50px] items-center px-4 gap-1 rounded-[27px]">
            <Search className="text-[#B6B7B7]" />
            <input
              type="text"
              placeholder=" اكتب هنا ما تريد ان تكتشفه"
              className="focus:outline-none placeholder:text-[#B6B7B7] bg-transparent w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-gray-400 hover:text-gray-600 text-sm"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* ===== Filters ===== */}
        <ChatFilters
          onFilterChange={handleFilterChange as any}
          activeFilter={activeFilter as any}
          counts={getFilterCounts as any}
        />

        {/* ===== Chat List ===== */}
        {filterLoading ? (
          <div className="text-center py-10 text-gray-500">
            جاري تحميل المحادثات...
          </div>
        ) : (
          <div className="flex flex-col gap-1 overflow-y-auto flex-1 pb-24">
            {searchedChats.length === 0 && (
              <div className="text-center text-gray-500 py-10">
                {searchTerm.trim() !== ''
                  ? `لا توجد محادثات مع "${searchTerm}"`
                  : 'لا توجد محادثات في هذا القسم'}
              </div>
            )}

            {searchedChats.map((chat) => {
              const isLastFromMe = chat.lastMessage?.sender === myUserId;
              const isMessageSeen =
                chat.seen === true || chat.lastMessage?.seenBy === true;
              const hasUnread = chat.unreadCount > 0 && !isLastFromMe;
              const time = formatMessageTime(
                chat.lastMessage?.timestamp || ''
              );
              const isDropdownOpen = openDropdown === chat.chatId;
              const isSelected = selectedChats.includes(chat.chatId);

              return (
                <div
                  key={chat.chatId}
                  className={`flex items-center gap-3 px-3 py-1 transition cursor-pointer relative group ${
                    activeChatId === chat.chatId
                      ? 'active-chat'
                      : 'hover:bg-gray-100'
                  } ${isSelected ? 'bg-[#FAFAFA] rounded-lg' : ''}`}
                  dir="ltr"
                  ref={(el) => setRef(chat.chatId, el)}
                  onMouseDown={(e) => handleMouseDown(chat.chatId, e)}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseLeave}
                >
                  {selectionMode && (
                    <div className="flex-shrink-0">
                      <img
                        src={
                          isSelected
                            ? '/imgs/check (2).svg'
                            : '/imgs/uncheck.svg'
                        }
                        alt={isSelected ? 'محدد' : 'غير محدد'}
                        onClick={() => toggleChatSelection(chat.chatId)}
                        style={{
                          width: '20px',
                          height: '20px',
                          cursor: 'pointer',
                        }}
                      />
                    </div>
                  )}

                  <div
                    className="flex items-center gap-3 flex-1"
                    onClick={() => {
                      if (selectionMode) {
                        toggleChatSelection(chat.chatId);
                      } else {
                        if (isLastFromMe && chat.lastMessage?._id) {
                          markMessageAsSeen(chat.lastMessage._id);
                        }
                        updateChat(chat.chatId, { unreadCount: 0 } as any);

                        const targetId = chat.isGroup
                          ? (chat as any).groupId || chat.chatId
                          : chat.chatId;

                        router.push(`/chats/${targetId}`);
                      }
                    }}
                  >
                    {chat.isGroup ? (
                      <GroupAvatar chat={chat} myUserId={myUserId} />
                    ) : (
                      <img
                        src={chat.userinfo?.img || '/imgs/user.png'}
                        className="w-[60px] h-[60px] rounded-[25px] object-cover flex-shrink-0"
                        alt={chat.userinfo?.name}
                      />
                    )}

                    <div className="flex-1">
                      <div className="font-medium text-black flex items-center justify-between">
                        <div className="flex flex-col">
                          <span
                            className="truncate"
                            style={{
                              fontSize: chat.isGroup ? '18px' : '16px',
                            }}
                          >
                            {chat.name}
                          </span>
                          {chat.isGroup &&
                            chat.description &&
                            chat.description !== 'no' && (
                              <span
                                className="truncate"
                                style={{
                                  fontFamily: 'Cairo',
                                  fontSize: '15px',
                                  color: '#000000',
                                  maxWidth: '150px',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {chat.description}
                              </span>
                            )}
                        </div>
                      </div>
                      <div className="text-sm text-[#B4B4B9] truncate max-w-[120px] overflow-hidden">
                        {chat.typing
                          ? 'يكتب الان ...'
                          : chat.lastMessage?.message || ''}
                      </div>
                    </div>
                  </div>

                  {!selectionMode && (
                    <div className="flex flex-col items-center gap-1 mt-6">
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-gray-400">
                          {time}
                        </span>
                        <img
                          src={
                            isMessageSeen
                              ? '/imgs/read.svg'
                              : '/imgs/unread.svg'
                          }
                          alt={isMessageSeen ? 'مقروءة' : 'غير مقروءة'}
                          style={{ width: '13px', height: '12px' }}
                        />
                      </div>

                      {chat.isFavorite && (
                        <img
                          src="/imgs/archive (2).svg"
                          alt="مؤرشفة"
                          style={{ width: '13px', height: '13px' }}
                        />
                      )}

                      {!isLastFromMe && hasUnread && (
                        <span
                          className="text-white text-[10px] font-semibold flex items-center justify-center"
                          style={{
                            width: '22px',
                            height: '15px',
                            borderRadius: '6px',
                            background: '#D72229',
                            fontFamily: 'Cairo',
                            fontSize: '10px',
                          }}
                        >
                          {chat.unreadCount}
                        </span>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenDropdown(
                            isDropdownOpen ? null : chat.chatId
                          );
                        }}
                        className={`p-1 rounded-full transition-colors ${
                          isDropdownOpen
                            ? 'bg-gray-200'
                            : 'opacity-0 group-hover:opacity-100 hover:bg-gray-200'
                        }`}
                      >
                        <img
                          src="/imgs/dropdwnBtn.svg"
                          alt="قائمة"
                          style={{
                            width: '12px',
                            height: '6px',
                            transform: isDropdownOpen
                              ? 'rotate(180deg)'
                              : 'rotate(0deg)',
                          }}
                        />
                      </button>

                      {isDropdownOpen && (
                        <div
                          className="absolute top-full right-2 mt-1 rounded-lg shadow-lg z-50 py-1"
                          style={{
                            width: '154px',
                            borderRadius: '8px',
                            backgroundColor: '#F5F5F5',
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* اتصال */}
                          <button
                            onClick={() =>
                              handleDropdownAction(
                                'call',
                                chat.chatId,
                                chat.chatType
                              )
                            }
                            className="w-full px-2 py-3 text-sm hover:bg-white flex items-center justify-between gap-2"
                            style={{
                              borderBottom: '0.33px solid #3C3C434D',
                            }}
                          >
                            <img
                              src="/imgs/fire-emergency-call 1.svg"
                              alt="اتصال"
                              style={{ width: '16px', height: '16px' }}
                            />
                            <span
                              style={{
                                fontFamily: 'Cairo',
                                fontWeight: 600,
                                fontSize: '15px',
                              }}
                            >
                              اتصال
                            </span>
                          </button>

                          {/* حظر / رفع الحظر */}
                          <button
                            onClick={() =>
                              handleDropdownAction(
                                'block',
                                chat.chatId,
                                chat.chatType
                              )
                            }
                            className="w-full px-2 py-3 text-sm hover:bg-white flex items-center justify-between gap-2"
                            style={{
                              borderBottom: '0.33px solid #3C3C434D',
                            }}
                          >
                            <img
                              src="/imgs/block.svg"
                              alt="حظر"
                              style={{ width: '16px', height: '16px' }}
                            />
                            <span
                              style={{
                                fontFamily: 'Cairo',
                                fontWeight: 600,
                                fontSize: '15px',
                              }}
                            >
                              {isUserBlocked(chat.chatId)
                                ? 'رفع الحظر'
                                : 'حظر'}
                            </span>
                          </button>

                          {/* إبلاغ */}
                          <button
                            onClick={() =>
                              handleDropdownAction(
                                'report',
                                chat.chatId,
                                chat.chatType
                              )
                            }
                            className="w-full px-2 py-3 text-sm hover:bg-white flex items-center justify-between gap-2"
                            style={{
                              borderBottom: '0.33px solid #3C3C434D',
                            }}
                          >
                            <img
                              src="/imgs/report.svg"
                              alt="إبلاغ"
                              style={{ width: '16px', height: '16px' }}
                            />
                            <span
                              style={{
                                fontFamily: 'Cairo',
                                fontWeight: 600,
                                fontSize: '15px',
                              }}
                            >
                              إبلاغ
                            </span>
                          </button>

                          {/* بحث */}
                          <button
                            onClick={() =>
                              handleDropdownAction(
                                'search',
                                chat.chatId,
                                chat.chatType
                              )
                            }
                            className="w-full px-2 py-3 text-sm hover:bg-white flex items-center justify-between gap-2"
                            style={{
                              borderBottom: '0.33px solid #3C3C434D',
                            }}
                          >
                            <img
                              src="/imgs/search.svg"
                              alt="بحث"
                              style={{ width: '16px', height: '16px' }}
                            />
                            <span
                              style={{
                                fontFamily: 'Cairo',
                                fontWeight: 600,
                                fontSize: '15px',
                              }}
                            >
                              بحث
                            </span>
                          </button>

                          {/* أرشفة */}
                          <button
                            onClick={() =>
                              handleDropdownAction(
                                'archive',
                                chat.chatId,
                                chat.chatType
                              )
                            }
                            className="w-full px-2 py-3 text-sm hover:bg-white flex items-center justify-between gap-2"
                            style={{
                              borderBottom: '0.33px solid #3C3C434D',
                            }}
                          >
                            <img
                              src="/imgs/archive.svg"
                              alt="أرشفة"
                              style={{ width: '16px', height: '16px' }}
                            />
                            <span
                              style={{
                                fontFamily: 'Cairo',
                                fontWeight: 600,
                                fontSize: '15px',
                              }}
                            >
                              {chat.isFavorite ? 'إزالة أرشفة' : 'أرشفة'}
                            </span>
                          </button>

                          {/* حذف الدردشة */}
                          <button
                            onClick={() =>
                              handleDropdownAction(
                                'delete',
                                chat.chatId,
                                chat.chatType
                              )
                            }
                            className="w-full px-2 py-3 text-sm hover:bg-white flex items-center justify-between gap-2"
                            style={{
                              borderBottom: chat.isGroup
                                ? '0.33px solid #3C3C434D'
                                : 'none',
                            }}
                          >
                            <img
                              src="/imgs/delete.svg"
                              alt="حذف"
                              style={{ width: '16px', height: '16px' }}
                            />
                            <span
                              style={{
                                fontFamily: 'Cairo',
                                fontWeight: 600,
                                fontSize: '15px',
                                color: '#D72229',
                              }}
                            >
                              حذف الدردشة
                            </span>
                          </button>

                          {/* خروج (للمجموعات فقط) */}
                          {chat.isGroup && (
                            <button
                              onClick={() =>
                                handleDropdownAction(
                                  'leave',
                                  chat.chatId,
                                  chat.chatType
                                )
                              }
                              className="w-full px-2 py-3 text-sm hover:bg-white flex items-center justify-between gap-2"
                            >
                              <img
                                src="/imgs/leave.svg"
                                alt="خروج"
                                style={{ width: '16px', height: '16px' }}
                              />
                              <span
                                style={{
                                  fontFamily: 'Cairo',
                                  fontWeight: 600,
                                  fontSize: '15px',
                                  color: '#D72229',
                                }}
                              >
                                خروج
                              </span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ===== Create Group Modal ===== */}
        <CreateGroupModal
          isOpen={isCreateGroupOpen}
          onClose={() => setIsCreateGroupOpen(false)}
          apiBase={apiBase}
          token={token}
          myUserId={myUserId}
          chats={chats}
          onSuccess={async (groupId) => {
            await fetchChats('all');
            router.push(`/chats/${groupId}`);
          }}
        />
      </div>
    </>
  );
}