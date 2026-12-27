// // app/post/[id]/page.tsx
// 'use client';

// import { useParams } from 'next/navigation';
// import { useEffect, useState } from 'react';
// import Link from 'next/link';
// import Loader from '@/components/Loader';

// // تعريف نوع المنشور (يمكنك استيراده من types/types إذا كان موجوداً)
// interface Post {
//   _id: string;
//   content: string;
//   name: string;
//   username: string;
//   userimg: string;
//   userid: string;
//   createdAt: string;
//   image?: any[];
//   likes?: any[];
//   comments?: any[];
// }

// export default function SinglePostPage() {
//   const params = useParams();
//   const postId = params?.id as string;

//   const [post, setPost] = useState<Post | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     if (!postId) return;

//     const fetchPost = async () => {
//       try {
//         setLoading(true);
       
//         const res = await fetch(`https://bo-chat.space/homepage/posts/GetPost/${postId}`);
        
//         if (!res.ok) {
//           throw new Error('المنشور غير موجود');
//         }
        
//         const data = await res.json();
//         // نفترض أن البيانات تأتي كمصفوفة أو كائن مباشر
//         const postData = Array.isArray(data) ? data[0] : data;
//         setPost(postData);
//       } catch (err: any) {
//         console.error('Error fetching post:', err);
//         setError(err.message || 'حدث خطأ أثناء تحميل المنشور');
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchPost();
//   }, [postId]);

//   // حالات التحميل والخطأ
//   if (loading) {
//     return (
//       <div className="flex justify-center items-center h-screen">
//         <Loader />
//       </div>
//     );
//   }

//   if (error || !post) {
//     return (
//       <div className="flex flex-col items-center justify-center h-screen text-center p-4">
//         <h2 className="text-2xl font-bold text-red-500 mb-2">عذراً!</h2>
//         <p className="text-gray-600">{error || 'المنشور غير موجود'}</p>
//         <Link href="/" className="mt-4 text-red-500 hover:underline">
//           العودة إلى الصفحة الرئيسية
//         </Link>
//       </div>
//     );
//   }

//   // عرض المنشور
//   return (
//     <div className="max-w-2xl mx-auto p-6 mt-10 bg-white rounded-2xl shadow-lg">
//       {/* معلومات المستخدم */}
//       <div className="flex items-center gap-3 mb-4">
//         <img
//           src={post.userimg || '/imgs/user.png'}
//           alt={post.name}
//           className="w-12 h-12 rounded-full object-cover"
//         />
//         <div>
//           <Link href={`/profile/${post.userid}`} className="font-bold hover:underline">
//             {post.name}
//           </Link>
//           <p className="text-sm text-gray-500">@{post.username}</p>
//         </div>
//         <span className="mr-auto text-sm text-gray-400">
//           {new Date(post.createdAt).toLocaleDateString('ar-EG')}
//         </span>
//       </div>

//       {/* محتوى المنشور */}
//       <div className="mb-4">
//         <p className="text-lg whitespace-pre-wrap">{post.content}</p>
//       </div>

//       {/* الصور إن وجدت */}
//       {post.image && post.image.length > 0 && (
//         <div className="grid grid-cols-2 gap-2 mb-4">
//           {post.image.map((img, idx) => (
//             <img
//               key={idx}
//               src={img.image}
//               alt={`صورة ${idx + 1}`}
//               className="rounded-lg object-cover w-full max-h-64"
//             />
//           ))}
//         </div>
//       )}

//       {/* التفاعلات */}
//       <div className="flex items-center gap-6 text-gray-500 border-t pt-4">
//         <span>❤️ {post.likes?.length || 0}</span>
//         <span>💬 {post.comments?.length || 0}</span>
//       </div>

//       {/* زر العودة */}
//       <Link href="/" className="block mt-6 text-center text-red-500 hover:underline">
//         ← العودة إلى الرئيسية
//       </Link>
//     </div>
//   );
// }

// ////////////////////////////////////////////////////
// ////////////////////////////////////////////////////
// ////////////////////////////////////////////////////
// ////////////////////////////////////////////////////
// ////////////////////////////////////////////////////
// ////////////////////////////////////////////////////

// "use client";

// import { useCallback, useEffect, useRef, useState } from "react";
// import PostCard from "./PostCard";
// import Loader from "@/components/Loader";
// import { useLoginModal } from "@/contexts/LoginModalContext";
// import { useTranslation } from "@/contexts/TranslationContext";
// import { Post } from "@/types/types";

// const API_URL = "https://bo-chat.space";
// const LIMIT = 100;

// const translations = {
//   ar: {
//     error: "حصل خطأ أثناء تحميل البوستات",
//     retry: "حاول تاني",
//     empty: "مافيش بوستات لسه",
//     loadMore: "عرض المزيد",
//     login: "سجل دخول عشان تشوف البوستات",
//     loginButton: "تسجيل الدخول",
//   },
//   en: {
//     error: "Failed to load posts",
//     retry: "Try again",
//     empty: "No posts yet",
//     loadMore: "Load more",
//     login: "Log in to see posts",
//     loginButton: "Log in",
//   },
// };

// export default function HomePosts() {
//   const { openLoginModal } = useLoginModal();
//   const { language } = useTranslation();
//   const t = translations[language];

//   const [posts, setPosts] = useState<Post[]>([]);
//   const [page, setPage] = useState(1);
//   const [hasMore, setHasMore] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(false);
//   const [isGuest, setIsGuest] = useState(false);
//   const loadedIds = useRef<string[]>([]);

//   const fetchPosts = useCallback(async (pageNumber: number) => {
//     setLoading(true);
//     setError(false);

//     try {
//       const user = JSON.parse(localStorage.getItem("userData") || "null");
//       const token = localStorage.getItem("accessToken");

//       if (!user?._id) {
//         setIsGuest(true);
//         return;
//       }
//       setIsGuest(false);

//       const params = new URLSearchParams({
//         page: String(pageNumber),
//         limit: String(LIMIT),
//       });

//       if (pageNumber > 1 && loadedIds.current.length) {
//         params.set("seen", loadedIds.current.slice(-LIMIT).join(","));
//       }

//       const res = await fetch(
//         `${API_URL}/homepage/posts/GetPosts/${user._id}?${params}`,
//         { headers: token ? { Authorization: `Bearer ${token}` } : {} }
//       );
//       if (!res.ok) throw new Error(`GetPosts failed: ${res.status}`);

//       const data = await res.json();
//       const list: any[] = Array.isArray(data)
//         ? data
//         : data.posts ?? data.data ?? [];

//       const newPosts = list.map((post) => ({
//         ...post,
//         likes: Array.isArray(post.likes) ? post.likes : [],
//       })) as Post[];

//       setPosts((prev) => {
//         const base = pageNumber === 1 ? [] : prev;
//         const ids = new Set(base.map((p) => p._id));
//         const merged = [...base, ...newPosts.filter((p) => !ids.has(p._id))];
//         loadedIds.current = merged.map((p) => String(p._id));
//         return merged;
//       });
//       setPage(pageNumber);
//       setHasMore(list.length === LIMIT);
//     } catch (err) {
//       console.error("GET POSTS ERROR:", err);
//       setError(true);
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchPosts(1);
//   }, [fetchPosts]);

//   if (isGuest) {
//     return (
//       <div className="text-center py-10">
//         <p className="mb-3">{t.login}</p>
//         <button
//           onClick={openLoginModal}
//           className="px-6 py-3 rounded-[18px] bg-[#D72229] text-white"
//         >
//           {t.loginButton}
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-5">
//       {posts.map((post) => (
//         <PostCard key={post._id} post={post} />
//       ))}

//       {loading && (
//         <div className="flex justify-center py-6">
//           <Loader />
//         </div>
//       )}

//       {!loading && error && (
//         <div className="text-center py-6">
//           <p className="mb-2">{t.error}</p>
//           <button
//             onClick={() => fetchPosts(posts.length ? page + 1 : 1)}
//             className="text-[#D72229] underline"
//           >
//             {t.retry}
//           </button>
//         </div>
//       )}

//       {!loading && !error && posts.length === 0 && (
//         <p className="text-center py-10 text-black/50">{t.empty}</p>
//       )}

//       {!loading && !error && hasMore && (
//         <button
//           onClick={() => fetchPosts(page + 1)}
//           className="w-full py-3 text-[#D72229] font-semibold"
//         >
//           {t.loadMore}
//         </button>
//       )}
//     </div>
//   );
// }



// ////////////////////////////////////////////////////
// ////////////////////////////////////////////////////
// ////////////////////////////////////////////////////
// ////////////////////////////////////////////////////
// ////////////////////////////////////////////////////
// ////////////////////////////////////////////////////


"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import PostCard from "./PostCard";
import Loader from "@/components/Loader";
import { useLoginModal } from "@/contexts/LoginModalContext";
import { useTranslation } from "@/contexts/TranslationContext";
import { Post } from "@/types/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL!;
const LIMIT = Number(process.env.NEXT_PUBLIC_POSTS_LIMIT) || 100;

const translations = {
  ar: {
    error: "حصل خطأ أثناء تحميل البوستات",
    retry: "حاول تاني",
    empty: "مافيش بوستات لسه",
    loadMore: "عرض المزيد",
    login: "سجل دخول عشان تشوف البوستات",
    loginButton: "تسجيل الدخول",
  },
  en: {
    error: "Failed to load posts",
    retry: "Try again",
    empty: "No posts yet",
    loadMore: "Load more",
    login: "Log in to see posts",
    loginButton: "Log in",
  },
} as const;

type Language = keyof typeof translations;

export default function HomePosts() {
  const { openLoginModal } = useLoginModal();
  const { language } = useTranslation();
  const t = translations[(language as Language)] ?? translations.ar;

  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const loadedIds = useRef<string[]>([]);

  const fetchPosts = useCallback(async (pageNumber: number) => {
    setLoading(true);
    setError(false);

    try {
      const user = JSON.parse(localStorage.getItem("userData") || "null");
      const token = localStorage.getItem("accessToken");

      if (!user?._id) {
        setIsGuest(true);
        return;
      }
      setIsGuest(false);

      const params = new URLSearchParams({
        page: String(pageNumber),
        limit: String(LIMIT),
      });

      // seen: دايماً يتبعت لو فيه IDs محملة
      if (loadedIds.current.length) {
        params.set("seen", loadedIds.current.join(","));
      }

      const url = `${API_URL}/homepage/posts/GetPosts/${user._id}?${params}`;

      const res = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error(`GetPosts failed: ${res.status}`);

      const data = await res.json();
      const list: any[] = Array.isArray(data)
        ? data
        : data.posts ?? data.data ?? [];

      const newPosts = list.map((post) => ({
        ...post,
        likes: Array.isArray(post.likes) ? post.likes : [],
      })) as Post[];

      setPosts((prev) => {
        const base = pageNumber === 1 ? [] : prev;
        const ids = new Set(base.map((p) => p._id));
        const merged = [...base, ...newPosts.filter((p) => !ids.has(p._id))];
        loadedIds.current = merged.map((p) => String(p._id));
        return merged;
      });

      setPage(pageNumber);
      setHasMore(list.length === LIMIT);
    } catch (err) {
      console.error("GET POSTS ERROR:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts(1);
  }, [fetchPosts]);

  if (isGuest) {
    return (
      <div className="text-center py-10">
        <p className="mb-3">{t.login}</p>
        <button
          onClick={openLoginModal}
          className="px-6 py-3 rounded-[18px] bg-[#D72229] text-white"
        >
          {t.loginButton}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}

      {loading && (
        <div className="flex justify-center py-6">
          <Loader />
        </div>
      )}

      {!loading && error && (
        <div className="text-center py-6">
          <p className="mb-2">{t.error}</p>
          <button
            onClick={() => fetchPosts(posts.length ? page + 1 : 1)}
            className="text-[#D72229] underline"
          >
            {t.retry}
          </button>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <p className="text-center py-10 text-black/50">{t.empty}</p>
      )}

      {!loading && !error && hasMore && (
        <button
          onClick={() => fetchPosts(page + 1)}
          className="w-full py-3 text-[#D72229] font-semibold"
        >
          {t.loadMore}
        </button>
      )}
    </div>
  );
}