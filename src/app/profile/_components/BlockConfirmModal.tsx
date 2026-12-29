 // src/app/profile/_components/BlockConfirmModal.tsx

"use client";

import React from "react";
import { useTranslations } from 'next-intl';

type Props = {
  open: boolean;
  username?: string;
  onCancel: () => void;
  onConfirm: () => void;
  loading?: boolean;
};

export default function BlockConfirmModal({
  open,
  username = "User",
  onCancel,
  onConfirm,
  loading = false,
}: Props) {
  const t = useTranslations('BlockConfirmModal');
  const commonT = useTranslations('Common');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-[#000]/10 backdrop-blur-md" />
      
      {/* Modal */}
      <div className="relative z-10 bg-[linear-gradient(270deg,rgba(255,255,255,0.8)_0%,#8d8d8d94_80%)] backdrop-blur-lg w-full max-w-md rounded-[24px] shadow-xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-[#FFFFFF]/10 backdrop-blur-lg">
          <h2 className="font-semibold text-[18px] p-4">{t('title')}</h2>
        </div>

        {/* Body */}
        <div className="p-6 text-center">
          <p className="text-sm leading-relaxed">
            <span className="font-semibold text-[18px]">
              {t('blockPrefix', { username })}
            </span>
            <br />
            <span className="mt-2 block">{t('body')}</span>
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-center gap-3 p-4 border-t border-[#707070]">
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`py-3 w-[150px] rounded-[23px] transition-all ${
              loading ? "opacity-50 cursor-not-allowed" : "bg-black cursor-pointer hover:bg-gray-800"
            } text-white`}
          >
            {loading ? t('canceling') : t('confirm')}
          </button>
          <button
            onClick={onCancel}
            disabled={loading}
            className="py-3 w-[150px] rounded-[23px] border border-black bg-gray-700 text-white cursor-pointer hover:bg-gray-600 transition-colors"
          >
            {t('cancel')}
          </button>
        </div>
      </div>
    </div>
  );
}