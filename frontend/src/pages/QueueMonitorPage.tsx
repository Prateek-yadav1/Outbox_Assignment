import React, { useCallback, useEffect, useState } from 'react';
import { Activity, ExternalLink, RefreshCw, Radio } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { API_BASE_URL, queuesApi } from '../services/api';
import { QueueCounts } from '../types';

export const QueueMonitorPage: React.FC = () => {
  const [counts, setCounts] = useState<QueueCounts | null>(null);
  const [queueName, setQueueName] = useState('email-sending-queue');
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const loadSummary = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await queuesApi.getSummary();
      setQueueName(data.queue);
      setCounts(data.counts);
    } catch {
      if (!silent) toast.error('Failed to load queue summary');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => loadSummary(true), 5000);
    return () => clearInterval(id);
  }, [autoRefresh, loadSummary]);

  const bullBoardUrl = `${API_BASE_URL || 'http://localhost:5000'}/admin/queues`;

  const metrics = [
    {
      label: 'Waiting',
      value: counts?.waiting ?? 0,
      badge: 'text-slate-700 bg-slate-100 border-slate-200',
      border: 'border-t-slate-400',
    },
    {
      label: 'Delayed',
      value: counts?.delayed ?? 0,
      badge: 'text-indigo-700 bg-indigo-50 border-indigo-200',
      border: 'border-t-indigo-500',
    },
    {
      label: 'Active',
      value: counts?.active ?? 0,
      badge: 'text-amber-700 bg-amber-50 border-amber-200',
      border: 'border-t-amber-500',
    },
    {
      label: 'Completed',
      value: counts?.completed ?? 0,
      badge: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      border: 'border-t-emerald-500',
    },
    {
      label: 'Failed',
      value: counts?.failed ?? 0,
      badge: 'text-rose-700 bg-rose-50 border-rose-200',
      border: 'border-t-rose-500',
    },
  ];

  return (
    <DashboardLayout onRefresh={() => loadSummary()}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">BullMQ Telemetry</h1>
            <p className="text-sm text-slate-500">
              Live queue counters for{' '}
              <code className="text-xs font-mono bg-slate-200/70 text-slate-800 px-2 py-0.5 rounded-md">
                {queueName}
              </code>
            </p>
          </div>
          <div className="flex items-center gap-2.5">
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
              onClick={() => loadSummary()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <a
              href={bullBoardUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold shadow-sm"
            >
              <Activity className="w-3.5 h-3.5 text-indigo-400" />
              Open Bull Board
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {metrics.map((m) => (
            <div
              key={m.label}
              className={`bg-white rounded-2xl border border-slate-200/90 border-t-4 ${m.border} p-5 shadow-sm text-center`}
            >
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold uppercase border ${m.badge}`}
              >
                {m.label}
              </span>
              <p className="font-mono text-3xl font-bold text-slate-900 mt-3 tabular-nums">
                {loading ? '—' : m.value}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-[#0F172A] rounded-2xl border border-slate-800 p-6 text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-white">Bull Board Inspector</h2>
            <p className="text-xs text-slate-400 max-w-2xl">
              Inspect individual job payloads, delayed countdown timers, worker stack traces, and
              manually retry failed jobs in the embedded Bull Board UI at{' '}
              <code className="text-indigo-300 font-mono">/admin/queues</code>.
            </p>
          </div>
          <a
            href={bullBoardUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-xs font-bold shrink-0 hover:from-indigo-400 hover:to-violet-400 transition"
          >
            Launch Inspector
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </DashboardLayout>
  );
};
