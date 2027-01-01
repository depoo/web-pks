'use client';

import { useEffect, useState } from 'react';

interface FlashAlertProps {
  message: string | null;
  type: 'success' | 'error';
  autoHideMs?: number;
  onDismiss?: () => void;
}

export function FlashAlert({
  message,
  type,
  autoHideMs = 2500,
  onDismiss,
}: FlashAlertProps) {
  const [visible, setVisible] = useState(Boolean(message));

  useEffect(() => {
    if (!message) {
      setVisible(false);
      return;
    }

    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      onDismiss?.();
    }, autoHideMs);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message, autoHideMs]);

  if (!message || !visible) return null;

  const styles =
    type === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : 'border-red-200 bg-red-50 text-red-700';

  return (
    <div
      role={type === 'success' ? 'status' : 'alert'}
      className={`mb-4 flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-sm font-medium ${styles}`}
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={() => {
          setVisible(false);
          onDismiss?.();
        }}
        aria-label="Cerrar notificación"
        className="cursor-pointer rounded px-1.5 py-0.5 text-xs font-bold opacity-70 transition hover:bg-black/5 hover:opacity-100"
      >
        ×
      </button>
    </div>
  );
}