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