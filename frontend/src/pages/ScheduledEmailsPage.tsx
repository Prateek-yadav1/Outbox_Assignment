import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search, ChevronLeft, ChevronRight, Clock, Eye, Radio } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmailDetailDrawer } from '../components/modals/EmailDetailDrawer';
import { emailsApi } from '../services/api';
import { EmailRecord, PaginationMeta } from '../types';

const STATUS_TABS = [
  { value: '', label: 'All Pending' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'RETRYING', label: 'Retrying' },
];

export const ScheduledEmailsPage: React.FC = () => {
  const [emails, setEmails] = useState<EmailRecord[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<EmailRecord | null>(null);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 0,
  });
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const fetchScheduled = useCallback(
    async (page = 1, silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await emailsApi.getScheduled({
          page,
          limit: 15,
          status: statusFilter || undefined,
          q: search.trim() || undefined,
        });
        setEmails(res.emails);
        setPagination(res.pagination);
      } catch {
        if (!silent) toast.error('Failed to load scheduled emails');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [statusFilter, search]
  );

  useEffect(() => {
    fetchScheduled(1);
  }, [fetchScheduled]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => {
      fetchScheduled(pagination.page, true);
    }, 5000);
    return () => clearInterval(id);
  }, [autoRefresh, fetchScheduled, pagination.page]);

  return (
    <DashboardLayout onRefresh={() => fetchScheduled(pagination.page)}>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Scheduled Queue</h1>
            <p className="text-sm text-slate-500">
              Delayed BullMQ jobs waiting for their dispatch window — click any row to inspect
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoRefresh((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition ${
                autoRefresh
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Radio className={`w-3.5 h-3.5 ${autoRefresh ? 'animate-pulse' : ''}`} />
              {autoRefresh ? 'Live 5s ON' : 'Live 5s'}
            </button>
            <button
              type="button"
              onClick={() => fetchScheduled(pagination.page)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-sm">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  statusFilter === tab.value
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter recipient, subject, sender..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-11 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : emails.length === 0 ? (
            <div className="p-16 text-center space-y-2">
              <Clock className="w-9 h-9 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No scheduled emails in queue</p>
              <p className="text-xs text-slate-500">
                Compose a campaign with a future start time to inspect delayed jobs here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 text-[11px] font-mono font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200/80">
                  <tr>
                    <th className="px-6 py-3">Recipient</th>
                    <th className="px-6 py-3">Subject</th>
                    <th className="px-6 py-3">Sender</th>
                    <th className="px-6 py-3">Scheduled At</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Attempts</th>
                    <th className="px-6 py-3 text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {emails.map((email) => (
                    <tr
                      key={email.id}
                      onClick={() => setSelectedEmail(email)}
                      className="hover:bg-indigo-50/40 cursor-pointer transition"
                    >
                      <td className="px-6 py-3.5 font-medium text-slate-900">{email.recipient}</td>
                      <td className="px-6 py-3.5 text-slate-600 max-w-xs truncate">
                        {email.subject}
                      </td>
                      <td className="px-6 py-3.5 text-xs font-mono text-slate-500">
                        {email.sender?.email || '—'}
                      </td>
                      <td className="px-6 py-3.5 text-xs font-mono text-slate-600">
                        {new Date(email.scheduledAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={email.status} />
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono text-xs text-slate-600">
                        {email.attemptCount}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="px-6 py-3.5 border-t border-slate-200/80 flex items-center justify-between text-xs font-mono text-slate-600">
              <span>
                Page {pagination.page} / {pagination.totalPages} ({pagination.total} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => fetchScheduled(pagination.page - 1)}
                  className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => fetchScheduled(pagination.page + 1)}
                  className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <EmailDetailDrawer email={selectedEmail} onClose={() => setSelectedEmail(null)} />
    </DashboardLayout>
  );
};
