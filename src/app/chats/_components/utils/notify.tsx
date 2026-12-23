'use client';

import { toast as hot, ToastOptions } from 'react-hot-toast';

const styles = {
  success: { icon: '✓', color: '#22C55E' },
  error: { icon: '✕', color: '#D72229' },
  info: { icon: 'i', color: '#000000' },
  warning: { icon: '!', color: '#F59E0B' },
};

const show = (kind: keyof typeof styles, msg: string, opts?: ToastOptions) =>
  hot.custom(
    (t) => (
      <div
        dir="rtl"
        className={`flex items-center gap-3 w-[360px] max-w-[90vw] p-3 rounded-[20px] bg-[#F3F5FF] shadow-lg transition-all duration-300 ${
          t.visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3'
        }`}
        style={{ fontFamily: 'Cairo, sans-serif' }}
      >
        <span
          className="w-9 h-9 shrink-0 rounded-[14px] bg-white flex items-center justify-center font-bold"
          style={{ color: styles[kind].color }}
        >
          {styles[kind].icon}
        </span>
        <p className="flex-1 text-[14px] font-semibold text-black">{msg}</p>
        <button onClick={() => hot.dismiss(t.id)} className="text-[#B4B4B9] px-1">
          ✕
        </button>
      </div>
    ),
    { duration: 3000, position: 'top-center', ...opts }
  );

export const toast = Object.assign(
  (content: Parameters<typeof hot>[0], opts?: ToastOptions) =>
    typeof content === 'string' ? show('info', content, opts) : hot(content, opts),
  {
    success: (m: string, o?: ToastOptions) => show('success', m, o),
    error: (m: string, o?: ToastOptions) => show('error', m, o),
    info: (m: string, o?: ToastOptions) => show('info', m, o),
    warning: (m: string, o?: ToastOptions) => show('warning', m, o),
    dismiss: hot.dismiss,
  }
);