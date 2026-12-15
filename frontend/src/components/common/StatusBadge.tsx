import React from 'react';
import { EmailStatus } from '../../types';

const STATUS_STYLES: Record<EmailStatus, { bg: string; text: string; dot: string; label: string }> = {
  SCHEDULED: {
    bg: 'bg-indigo-50 border-indigo-200',
    text: 'text-indigo-700',
    dot: 'bg-indigo-500',
    label: 'Scheduled',
  },
  PROCESSING: {
    bg: 'bg-amber-50 border-amber-200',
    text: 'text-amber-700',
    dot: 'bg-amber-500 animate-pulse',
    label: 'Processing',
  },
  SENT: {
    bg: 'bg-emerald-50 border-emerald-200',
    text: 'text-emerald-700',
    dot: 'bg-emerald-500',
    label: 'Sent',
  },
  FAILED: {
    bg: 'bg-rose-50 border-rose-200',
    text: 'text-rose-700',
    dot: 'bg-rose-500',
    label: 'Failed',
  },
  RETRYING: {
    bg: 'bg-orange-50 border-orange-200',
    text: 'text-orange-700',
    dot: 'bg-orange-500 animate-pulse',
    label: 'Retrying',
  },
  DELIVERY_UNKNOWN: {
    bg: 'bg-violet-50 border-violet-200',
    text: 'text-violet-700',
    dot: 'bg-violet-500',
    label: 'Unknown',
  },
};

export const StatusBadge: React.FC<{ status: EmailStatus }> = ({ status }) => {
  const style = STATUS_STYLES[status] || STATUS_STYLES.SCHEDULED;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase border ${style.bg} ${style.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
};
