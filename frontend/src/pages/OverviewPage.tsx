import React, { useCallback, useEffect, useState } from 'react';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  Mail,
  RefreshCw,
  Search,
  ArrowUpRight,
  Activity,
  Eye,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmailDetailDrawer } from '../components/modals/EmailDetailDrawer';
import { emailsApi, queuesApi } from '../services/api';
import { DashboardStats, EmailRecord, QueueCounts } from '../types';

export const OverviewPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [queueCounts, setQueueCounts] = useState<QueueCounts | null>(null);
  const [recentEmails, setRecentEmails] = useState<EmailRecord[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<EmailRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [searching, setSearching] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, queueRes] = await Promise.all([
        emailsApi.getStats(),
        queuesApi.getSummary().catch(() => null),
      ]);
      setStats(statsRes.stats);
      setRecentEmails(statsRes.recentEmails);
      if (queueRes) setQueueCounts(queueRes.counts);
    } catch {
      toast.error('Failed to load dashboard overview');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      loadOverview();
      return;
    }
    setSearching(true);
    try {
      const res = await emailsApi.search({ q: searchTerm.trim(), limit: 15 });
      setRecentEmails(res.emails);
    } catch {
      toast.error('Search failed');
    } finally {
      setSearching(false);
    }
  };

  const totalScheduled = stats?.totalScheduled ?? 0;
  const totalSent = stats?.totalSent ?? 0;
  const failedCount = stats?.failedCount ?? 0;
  const totalAll = Math.max(1, totalScheduled + totalSent + failedCount);

  const sentPct = Math.round((totalSent / totalAll) * 100);
  const scheduledPct = Math.round((totalScheduled / totalAll) * 100);
  const failedPct = Math.max(0, 100 - sentPct - scheduledPct);

  const kpiCards = [
    {
      label: 'Scheduled',
      value: totalScheduled,
      icon: Clock,
      pill: 'bg-indigo-50 text-indigo-600',
      to: '/scheduled',
    },
    {
      label: 'Delivered',
      value: totalSent,
      icon: CheckCircle2,
      pill: 'bg-emerald-50 text-emerald-600',
      to: '/sent',
    },
    {
      label: 'Failed',
      value: failedCount,
      icon: AlertTriangle,
      pill: 'bg-rose-50 text-rose-600',
      to: '/sent',
    },
    {
      label: 'Senders',
      value: stats?.connectedSenders ?? 0,
      icon: Mail,
      pill: 'bg-amber-50 text-amber-600',
      to: '/senders',
    },
  ];

  return (
    <DashboardLayout onRefresh={loadOverview}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Outbox Overview
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Real-time dispatch health, queue telemetry, and recent campaign activity
            </p>
          </div>
          <button
            type="button"
            onClick={loadOverview}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-sm self-start"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 ${loading ? 'animate-spin' : ''}`} />
            Refresh All
          </button>
        </div>

        {/* Bento Grid: KPIs + Delivery Breakdown + Live Queue Pulse */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* 4 KPI Tiles (2x2 on left) */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            {kpiCards.map(({ label, value, icon: Icon, pill, to }) => (
              <Link
                key={label}
                to={to}
                className="group bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${pill}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 transition" />
                </div>
                <div className="mt-4">
                  <div className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                    {loading ? '—' : value.toLocaleString()}
                  </div>
                  <div className="text-xs font-semibold text-slate-500 mt-0.5">{label}</div>
                </div>
              </Link>
            ))}
          </div>

          {/* Delivery Health + Live Queue Pulse (right 6 cols) */}
          <div className="lg:col-span-6 grid grid-cols-1 gap-4">
            {/* Delivery Breakdown */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Delivery Health Breakdown
                </h2>
                <span className="text-xs font-mono text-slate-500">
                  {totalScheduled + totalSent + failedCount} total jobs
                </span>
              </div>

              <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden flex">
                {totalSent > 0 && (
                  <div
                    className="bg-emerald-500 h-full transition-all"
                    style={{ width: `${sentPct}%` }}
                    title={`Sent: ${totalSent}`}
                  />
                )}
                {totalScheduled > 0 && (
                  <div
                    className="bg-indigo-500 h-full transition-all"
                    style={{ width: `${scheduledPct}%` }}
                    title={`Scheduled: ${totalScheduled}`}
                  />
                )}
                {failedCount > 0 && (
                  <div
                    className="bg-rose-500 h-full transition-all"
                    style={{ width: `${failedPct}%` }}
                    title={`Failed: ${failedCount}`}
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Sent ({sentPct}%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  Scheduled ({scheduledPct}%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  Failed ({failedPct}%)
                </span>
              </div>
            </div>

            {/* Live BullMQ Queue Pulse */}
            <div className="bg-[#0F172A] text-white rounded-2xl border border-slate-800 p-5 shadow-sm flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-400" />
                  <span className="font-display text-sm font-bold">BullMQ Queue Pulse</span>
                </div>
                <Link
                  to="/queues"
                  className="text-[11px] font-mono text-indigo-300 hover:text-indigo-200 inline-flex items-center gap-1"
                >
                  Telemetry <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { label: 'Wait', val: queueCounts?.waiting ?? 0, color: 'text-slate-200' },
                  { label: 'Delay', val: queueCounts?.delayed ?? 0, color: 'text-indigo-300' },
                  { label: 'Active', val: queueCounts?.active ?? 0, color: 'text-amber-300' },
                  { label: 'Fail', val: queueCounts?.failed ?? 0, color: 'text-rose-400' },
                ].map((q) => (
                  <div key={q.label} className="rounded-xl bg-slate-900/90 border border-slate-800 py-2">
                    <div className={`font-mono text-lg font-bold tabular-nums ${q.color}`}>
                      {q.val}
                    </div>
                    <div className="text-[10px] font-mono uppercase text-slate-400">{q.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity Table */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Recent Dispatches
              </h2>
              <p className="text-xs text-slate-500">Click any row to inspect full email details</p>
            </div>
            <form onSubmit={handleSearch} className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter recent dispatches..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
              />
            </form>
          </div>

          {loading || searching ? (
            <div className="p-6 space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-11 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : recentEmails.length === 0 ? (
            <div className="p-14 text-center space-y-2">
              <Mail className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No dispatches yet</p>
              <p className="text-xs text-slate-500">
                Click <strong>Compose</strong> in the top bar to schedule your first campaign.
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
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Timestamp</th>
                    <th className="px-6 py-3 text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentEmails.map((email) => (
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
                      <td className="px-6 py-3.5">
                        <StatusBadge status={email.status} />
                      </td>
                      <td className="px-6 py-3.5 text-xs font-mono text-slate-500">
                        {new Date(email.sentAt || email.scheduledAt).toLocaleString()}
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
        </div>
      </div>

      <EmailDetailDrawer email={selectedEmail} onClose={() => setSelectedEmail(null)} />
    </DashboardLayout>
  );
};
