import { Post } from "@/types/types";

export async function getPost(postId: string): Promise<Post> {
  const token = localStorage.getItem("accessToken");
  const res = await fetch(`https://bo-chat.space/homepage/posts/GetPost/${postId}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error(`GetPost failed: ${res.status}`);
  const data = await res.json();
 const post = data.response || data.post || data.data || data;
return Array.isArray(post) ? post[0] : post;
}