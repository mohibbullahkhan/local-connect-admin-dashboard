'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Sidebar } from '@/components/Sidebar';
import { AdminHeader } from '@/components/AdminHeader';
import { fetchApi, AdminStats } from '@/lib/api';
import {
  Users,
  UserCheck,
  ShieldCheck,
  Building2,
  Clock,
  MessageSquare,
  ArrowUpRight,
  RefreshCw,
  Mail,
  Phone,
  Calendar,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardOverview() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loadingStats, setLoadingStats] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const loadStats = async () => {
    setLoadingStats(true);
    setError(null);
    try {
      const data = await fetchApi<AdminStats>('/admin/stats');
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load system metrics.');
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadStats();
    }
  }, [user]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span>Verifying admin authentication...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader />

        <main className="p-8 flex-1 space-y-8 max-w-7xl mx-auto w-full">
          {/* Welcome Banner with Admin Info */}
          <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-indigo-500/20 rounded-full blur-2xl" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center space-x-2 bg-indigo-500/30 border border-indigo-400/30 px-3 py-1 rounded-full text-xs font-semibold text-indigo-200 mb-3">
                  <ShieldCheck className="w-4 h-4 text-indigo-300" />
                  <span>Authenticated Backend Admin Session</span>
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight">Welcome back, {user.name}!</h1>
                <p className="text-indigo-200 text-sm mt-1 max-w-xl">
                  Manage provider verification applications, view live database metrics, and control service categories.
                </p>
              </div>

              <button
                onClick={loadStats}
                disabled={loadingStats}
                className="self-start md:self-auto flex items-center space-x-2 bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loadingStats ? 'animate-spin' : ''}`} />
                <span>Refresh Metrics</span>
              </button>
            </div>

            {/* Admin Detail Pills */}
            <div className="mt-6 pt-6 border-t border-indigo-700/50 flex flex-wrap items-center gap-6 text-xs text-indigo-200">
              <span className="flex items-center"><Phone className="w-3.5 h-3.5 mr-1.5 text-indigo-400" /> Phone: {user.phone}</span>
              {user.email && (
                <span className="flex items-center"><Mail className="w-3.5 h-3.5 mr-1.5 text-indigo-400" /> Email: {user.email}</span>
              )}
              <span className="flex items-center"><Calendar className="w-3.5 h-3.5 mr-1.5 text-indigo-400" /> Admin ID: {user.id}</span>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center space-x-3 text-rose-700 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Stats Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Users */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Users</span>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-3xl font-extrabold text-slate-900">
                  {loadingStats ? '...' : stats?.users.total || 0}
                </span>
                <p className="text-xs text-slate-500 mt-1">Registered Accounts in System</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <span>Buyers: <strong>{stats?.users.buyers || 0}</strong></span>
                <span>Providers: <strong>{stats?.users.providers || 0}</strong></span>
              </div>
            </div>

            {/* Total Profiles */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Provider Profiles</span>
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-3xl font-extrabold text-slate-900">
                  {loadingStats ? '...' : stats?.providers.totalProfiles || 0}
                </span>
                <p className="text-xs text-slate-500 mt-1">Service Provider Business Profiles</p>
              </div>
            </div>

            {/* Pending Approvals */}
            <div className="bg-white rounded-2xl p-6 border border-amber-200/80 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">Pending Approvals</span>
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-3xl font-extrabold text-amber-600">
                  {loadingStats ? '...' : stats?.providers.pendingVerifications || 0}
                </span>
                <p className="text-xs text-slate-500 mt-1">Applications awaiting verification</p>
              </div>
              <div className="mt-4 pt-3 border-t border-amber-100">
                <Link
                  href="/verifications"
                  className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center"
                >
                  Review Pending Applications <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
                </Link>
              </div>
            </div>

            {/* Total Inquiries */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Inquiries</span>
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-3xl font-extrabold text-slate-900">
                  {loadingStats
                    ? '...'
                    : Object.values(stats?.inquiries || {}).reduce((a, b) => a + b, 0)}
                </span>
                <p className="text-xs text-slate-500 mt-1">Customer Service Inquiries</p>
              </div>
            </div>
          </div>

          {/* Inquiry Breakdown Table */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Customer Inquiry Status Breakdown</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {['PENDING', 'ACCEPTED', 'DECLINED', 'COMPLETED', 'CANCELLED'].map((status) => {
                const count = stats?.inquiries[status] || 0;
                return (
                  <div key={status} className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-center">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">{status}</span>
                    <div className="text-2xl font-extrabold text-slate-800 mt-2">{count}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
