import React from 'react';
import { X, ExternalLink, AlertCircle, Clock, CheckCircle2, Mail, Hash } from 'lucide-react';
import { EmailRecord } from '../../types';
import { StatusBadge } from '../common/StatusBadge';

interface EmailDetailDrawerProps {
  email: EmailRecord | null;
  onClose: () => void;
}

export const EmailDetailDrawer: React.FC<EmailDetailDrawerProps> = ({ email, onClose }) => {
  if (!email) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between border-b border-slate-800">
          <div className="min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-300">
              Email Inspector
            </span>
            <h3 className="font-display text-base font-bold truncate mt-0.5">{email.subject}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            title="Close"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="flex items-center justify-between">
            <StatusBadge status={email.status} />
            <span className="text-xs font-mono text-slate-500">
              Attempts: <strong className="text-slate-900">{email.attemptCount}</strong>
            </span>
          </div>

          {email.errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Delivery Error</div>
                <div className="font-mono mt-1 break-all">{email.errorMessage}</div>
              </div>
            </div>
          )}

          {/* Metadata Grid */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 divide-y divide-slate-200/80 text-xs">
            <div className="px-4 py-2.5 flex items-center justify-between gap-3">
              <span className="text-slate-500 inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> Recipient
              </span>
              <span className="font-mono font-semibold text-slate-900 truncate">
                {email.recipient}
              </span>
            </div>
            <div className="px-4 py-2.5 flex items-center justify-between gap-3">
              <span className="text-slate-500 inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> Sender
              </span>
              <span className="font-mono text-slate-700 truncate">
                {email.sender?.email || '—'}
              </span>
            </div>
            <div className="px-4 py-2.5 flex items-center justify-between gap-3">
              <span className="text-slate-500 inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Scheduled
              </span>
              <span className="font-mono text-slate-700">
                {new Date(email.scheduledAt).toLocaleString()}
              </span>
            </div>
            {email.sentAt && (
              <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-500 inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Sent At
                </span>
                <span className="font-mono text-slate-700">
                  {new Date(email.sentAt).toLocaleString()}
                </span>
              </div>
            )}
            {email.providerMessageId && (
              <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-500 inline-flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5" /> Message ID
                </span>
                <span className="font-mono text-[11px] text-slate-600 truncate max-w-[240px]">
                  {email.providerMessageId}
                </span>
              </div>
            )}
          </div>

          {/* Email Content */}
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-2">Message Body</div>
            <div className="p-4 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
              {email.body}
            </div>
          </div>
        </div>

        {/* Footer */}
        {email.etherealPreviewUrl && (
          <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex justify-end">
            <a
              href={email.etherealPreviewUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition"
            >
              Open Ethereal Preview
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
