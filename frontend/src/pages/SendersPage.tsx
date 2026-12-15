import React, { useCallback, useEffect, useState } from 'react';
import { Mail, Plus, Sparkles, Trash2, Shield, Server } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { sendersApi } from '../services/api';
import { Sender } from '../types';

export const SendersPage: React.FC = () => {
  const [senders, setSenders] = useState<Sender[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [creatingEthereal, setCreatingEthereal] = useState(false);

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [smtpHost, setSmtpHost] = useState('smtp.ethereal.email');
  const [smtpPort, setSmtpPort] = useState(587);
  const [smtpUser, setSmtpUser] = useState('');
  const [smtpPass, setSmtpPass] = useState('');
  const [hourlyLimit, setHourlyLimit] = useState(100);
  const [submitting, setSubmitting] = useState(false);

  const loadSenders = useCallback(async () => {
    setLoading(true);
    try {
      const list = await sendersApi.list();
      setSenders(list);
    } catch {
      toast.error('Failed to load senders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSenders();
  }, [loadSenders]);

  const handleAddSender = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await sendersApi.create({
        email,
        name: name || undefined,
        smtpHost,
        smtpPort,
        smtpUser,
        smtpPass,
        hourlyLimit,
      });
      toast.success('Sender added securely');
      setEmail('');
      setName('');
      setSmtpUser('');
      setSmtpPass('');
      setShowAddForm(false);
      loadSenders();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Failed to add sender';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateEthereal = async () => {
    setCreatingEthereal(true);
    try {
      const sender = await sendersApi.createEthereal({
        name: 'Ethereal Sandbox',
        hourlyLimit: 100,
      });
      toast.success(`Created Ethereal sender: ${sender.email}`);
      loadSenders();
    } catch {
      toast.error('Failed to create Ethereal test account');
    } finally {
      setCreatingEthereal(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await sendersApi.remove(id);
      toast.success('Sender removed');
      setSenders((prev) => prev.filter((s) => s.id !== id));
    } catch {
      toast.error('Failed to remove sender');
    }
  };

  return (
    <DashboardLayout onRefresh={loadSenders}>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">SMTP Senders</h1>
            <p className="text-sm text-slate-500">
              Manage Ethereal test accounts, custom SMTP relays, and hourly rate quotas
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleCreateEthereal}
              disabled={creatingEthereal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-obsidian-950 text-xs font-bold shadow-sm transition disabled:opacity-60"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {creatingEthereal ? 'Provisioning...' : 'Auto-Create Ethereal Sender'}
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-obsidian-900 hover:bg-obsidian-800 text-white text-xs font-semibold transition"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              Add Custom SMTP
            </button>
          </div>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleAddSender}
            className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="font-display text-base font-bold text-slate-900">Add Custom SMTP Sender</h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 text-[11px] font-mono font-semibold">
                <Shield className="w-3.5 h-3.5" />
                AES-256-GCM Encrypted at Rest
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Sender Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sender@domain.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Outreach Team"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Hourly Limit
                </label>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={hourlyLimit}
                  onChange={(e) => setHourlyLimit(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  SMTP Host
                </label>
                <input
                  type="text"
                  required
                  value={smtpHost}
                  onChange={(e) => setSmtpHost(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  SMTP Port
                </label>
                <input
                  type="number"
                  required
                  value={smtpPort}
                  onChange={(e) => setSmtpPort(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  SMTP Username
                </label>
                <input
                  type="text"
                  required
                  value={smtpUser}
                  onChange={(e) => setSmtpUser(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  SMTP Password
                </label>
                <input
                  type="password"
                  required
                  value={smtpPass}
                  onChange={(e) => setSmtpPass(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-obsidian-900 hover:bg-obsidian-800 text-white text-xs font-semibold disabled:opacity-50"
              >
                {submitting ? 'Saving...' : 'Save Sender'}
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-44 bg-white rounded-2xl border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : senders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/90 p-14 text-center space-y-2 shadow-sm">
            <Mail className="w-9 h-9 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">No SMTP senders connected</p>
            <p className="text-xs text-slate-500">
              Click <strong>Auto-Create Ethereal Sender</strong> to spin up a real Ethereal SMTP
              test account in one click.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {senders.map((sender) => {
              const pct = Math.min(
                100,
                Math.round((sender.sentInCurrentWindow / sender.hourlyLimit) * 100)
              );
              return (
                <div
                  key={sender.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition space-y-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-bold text-slate-900 truncate">
                        {sender.name || sender.email}
                      </h3>
                      <p className="text-xs font-mono text-slate-500 truncate mt-0.5">
                        {sender.email}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold border ${
                        sender.isActive
                          ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/25'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          sender.isActive ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                      {sender.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Hourly Quota</span>
                      <span className="font-mono font-semibold text-slate-800 tabular-nums">
                        {sender.sentInCurrentWindow} / {sender.hourlyLimit}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-mono text-slate-500 truncate">
                      <Server className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {sender.smtpHost}:{sender.smtpPort}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(sender.id)}
                      className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-700 font-semibold shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
