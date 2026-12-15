import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  Download,
  Eye,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmailDetailDrawer } from '../components/modals/EmailDetailDrawer';
import { emailsApi } from '../services/api';
import { EmailRecord, PaginationMeta } from '../types';

const DELIVERY_TABS = [
  { value: '', label: 'All' },
  { value: 'SENT', label: 'Sent' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'RETRYING', label: 'Retrying' },
  { value: 'DELIVERY_UNKNOWN', label: 'Unknown' },
];

export const SentEmailsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [emails, setEmails] = useState<EmailRecord[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<EmailRecord | null>(null);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 0,
  });
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState(initialQuery);
  const [searchEngine, setSearchEngine] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSent = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        if (search.trim()) {
          const res = await emailsApi.search({
            q: search.trim(),
            status: statusFilter || undefined,
            page,
            limit: 15,
          });
          setEmails(res.emails);
          setPagination(res.pagination);
          setSearchEngine(res.engine);
        } else {
          const res = await emailsApi.getSent({
            page,
            limit: 15,
            status: statusFilter || undefined,
          });
          setEmails(res.emails);
          setPagination(res.pagination);
          setSearchEngine(null);
        }
      } catch {
        toast.error('Failed to load sent emails');
      } finally {
        setLoading(false);
      }
    },
    [statusFilter, search]
  );

  useEffect(() => {
    fetchSent(1);
  }, [fetchSent]);

  const handleExportCsv = () => {
    if (emails.length === 0) {
      toast.error('No rows to export');
      return;
    }
    const headers = ['Recipient', 'Subject', 'Sender', 'Status', 'UpdatedAt', 'ErrorMessage'];
    const escape = (val: string) => `"${String(val || '').replace(/"/g, '""')}"`;
    const rows = emails.map((e) =>
      [
        e.recipient,
        e.subject,
        e.sender?.email || '',
        e.status,
        e.sentAt || e.updatedAt,
        e.errorMessage || '',
      ]
        .map(escape)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulsemail-logs-page-${pagination.page}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${emails.length} rows to CSV`);
  };

  return (
    <DashboardLayout onRefresh={() => fetchSent(pagination.page)}>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Sent &amp; Logs</h1>
            <p className="text-sm text-slate-500">
              Delivery outcomes, Ethereal previews, and Elasticsearch full-text search
            </p>
          </div>
          <div className="flex items-center gap-2">
            {searchEngine && (
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Engine: {searchEngine}
              </span>
            )}
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-sm"
            >
              <Download className="w-3.5 h-3.5 text-indigo-600" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => fetchSent(pagination.page)}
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
            {DELIVERY_TABS.map((tab) => (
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
              placeholder="Search recipient, subject, body..."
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
              <CheckCircle2 className="w-9 h-9 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No delivery logs found</p>
              <p className="text-xs text-slate-500">
                Completed and failed deliveries will appear here once processed by the worker.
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
                    <th className="px-6 py-3">Updated</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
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
                      <td className="px-6 py-3.5 max-w-xs">
                        <div className="text-slate-700 truncate">{email.subject}</div>
                        {email.errorMessage && (
                          <div
                            className="text-[11px] font-mono text-rose-600 truncate mt-0.5"
                            title={email.errorMessage}
                          >
                            {email.errorMessage}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-xs font-mono text-slate-500">
                        {email.sender?.email || '—'}
                      </td>
                      <td className="px-6 py-3.5 text-xs font-mono text-slate-600">
                        {new Date(email.sentAt || email.updatedAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={email.status} />
                      </td>
                      <td
                        className="px-6 py-3.5 text-right space-x-2 whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedEmail(email)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-indigo-600"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Inspect
                        </button>
                        {email.etherealPreviewUrl && (
                          <a
                            href={email.etherealPreviewUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition"
                          >
                            Ethereal <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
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
                  onClick={() => fetchSent(pagination.page - 1)}
                  className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => fetchSent(pagination.page + 1)}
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
