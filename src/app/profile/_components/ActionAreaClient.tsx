 "use client";
import React, { useEffect, useState } from "react";
import { useTranslation } from "@/contexts/TranslationContext";
import ActionMenu from "./ActionMenu";
import FollowButton from "./FollowButton";
import BlockConfirmModal from "./BlockConfirmModal";
import { useRouter } from "next/navigation";

// قاموس للترجمة اليدوية للنصوص الثابتة
const translations = {
  ar: { sendMessage: "ارسال رسالة" },
  en: { sendMessage: "Send Message" }
};

export default function ActionAreaClient({
  followingId,
  receiverId,
  username,
  serverFollowerIds = [],
}: {
  username: string;
  followingId: string;
  receiverId: string;
  serverFollowerIds?: string[];
}) {
  const { language, translate } = useTranslation();
  const [myId, setMyId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [showBlock, setShowBlock] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    const accessToken = localStorage.getItem("accessToken");
    const userDataStr = localStorage.getItem("userData");
    if (userDataStr) {
      try {
        const userData = JSON.parse(userDataStr);
        setMyId(userData._id || null);
      } catch (e) { console.error(e); }
    }
    setToken(accessToken);
  }, []);

  const handleBlock = async () => {
    if (!token || !myId) return;
    try {
      setLoading(true);
      const res = await fetch(`https://bo-chat.space/block${myId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ blockedid: receiverId }),
      });
      if (res.ok) {
        setShowBlock(false);
        router.refresh();
      }
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  if (!mounted) return null;
  if (myId && followingId === myId) return null;

  return (
    <>
      
      <div className={`flex gap-1 items-center ${language === 'en' ? 'flex-row' : 'flex-row'}`}>
        
        <ActionMenu onBlock={() => setShowBlock(true)} reportedUserId={receiverId} />

       <button
          onClick={() => router.push(`/chats/${receiverId}`)}
           className={`block py-2 rounded-[17px] px-5 bg-[#EBEBEB] cursor-pointer text-[#D72229] mt-4 transition-all ${
            language === 'en' 
              ? 'min-w-[80px] text-sm py-1.5' 
              : 'min-w-[100px]'       
          }`}
        >
          {translations[language].sendMessage}
        </button>
        <FollowButton
          followingId={followingId}
          serverFollowerIds={serverFollowerIds}
        />
      </div>

      <BlockConfirmModal
        open={showBlock}
        username={username}
        loading={loading}
        onCancel={() => setShowBlock(false)}
        onConfirm={handleBlock}
      />
    </>
  );
}