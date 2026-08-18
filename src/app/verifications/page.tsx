'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Sidebar } from '@/components/Sidebar';
import { AdminHeader } from '@/components/AdminHeader';
import { fetchApi, VerificationProvider } from '@/lib/api';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  MapPin,
  Phone,
  Mail,
  RefreshCw,
  Search,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

type FilterStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'UNVERIFIED';

export default function VerificationsPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('PENDING');
  const [providers, setProviders] = useState<VerificationProvider[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const loadProviders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchApi<VerificationProvider[]>(`/admin/verifications?status=${statusFilter}`);
      setProviders(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch provider verifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadProviders();
    }
  }, [user, statusFilter]);

  const handleUpdateStatus = async (providerId: string, newStatus: FilterStatus) => {
    setActionLoadingId(providerId);
    try {
      await fetchApi(`/admin/verifications/${providerId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      // Refresh list
      await loadProviders();
    } catch (err: any) {
      alert(`Failed to update verification: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredProviders = providers.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      p.businessName.toLowerCase().includes(q) ||
      p.user.name.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q) ||
      p.area.toLowerCase().includes(q) ||
      p.user.phone.includes(q)
    );
  });

  if (authLoading || !user) return null;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader />

        <main className="p-8 flex-1 space-y-6 max-w-7xl mx-auto w-full">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Provider Verifications & Approvals</h1>
              <p className="text-xs text-slate-500 mt-1">Review applicant business profiles and approve or reject verification requests</p>
            </div>

            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search by name, city, phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64"
                />
              </div>

              <button
                onClick={loadProviders}
                disabled={loading}
                className="p-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex space-x-2 bg-slate-200/60 p-1.5 rounded-2xl w-fit">
            {(['PENDING', 'VERIFIED', 'REJECTED', 'UNVERIFIED'] as FilterStatus[]).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  statusFilter === st
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center space-x-3 text-rose-700 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Provider List Grid */}
          {loading ? (
            <div className="py-20 text-center text-slate-500 flex flex-col items-center justify-center space-y-3">
              <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-medium">Loading providers...</p>
            </div>
          ) : filteredProviders.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm space-y-3">
              <Building2 className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-700">No {statusFilter} Providers Found</h3>
              <p className="text-xs text-slate-500">There are currently no provider profiles matching status filter "{statusFilter}".</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredProviders.map((prov) => (
                <div
                  key={prov.id}
                  className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-amber-50 text-amber-700 border border-amber-200/80 mb-2">
                          Status: {prov.verificationStatus}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900">{prov.businessName}</h3>
                        <p className="text-xs text-slate-500 font-medium">Owner: {prov.user.name}</p>
                      </div>

                      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                        <Building2 className="w-5 h-5" />
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {prov.description}
                    </p>

                    <div className="space-y-1.5 text-xs text-slate-500 pt-1">
                      <div className="flex items-center">
                        <MapPin className="w-3.5 h-3.5 mr-2 text-slate-400" />
                        <span>{prov.area}, {prov.city}</span>
                      </div>
                      <div className="flex items-center">
                        <Phone className="w-3.5 h-3.5 mr-2 text-slate-400" />
                        <span>Phone: {prov.user.phone}</span>
                      </div>
                      {prov.user.email && (
                        <div className="flex items-center">
                          <Mail className="w-3.5 h-3.5 mr-2 text-slate-400" />
                          <span>Email: {prov.user.email}</span>
                        </div>
                      )}
                    </div>

                    {/* Category tags */}
                    {prov.categories && prov.categories.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {prov.categories.map((c) => (
                          <span
                            key={c.category.id}
                            className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-lg text-[10px] font-semibold"
                          >
                            {c.category.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions Bar */}
                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center space-x-3">
                    {prov.verificationStatus !== 'VERIFIED' && (
                      <button
                        onClick={() => handleUpdateStatus(prov.id, 'VERIFIED')}
                        disabled={actionLoadingId === prov.id}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs py-2.5 px-3 rounded-xl shadow-md shadow-emerald-600/20 flex items-center justify-center space-x-1.5 transition-all disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Approve Verification</span>
                      </button>
                    )}

                    {prov.verificationStatus !== 'REJECTED' && (
                      <button
                        onClick={() => handleUpdateStatus(prov.id, 'REJECTED')}
                        disabled={actionLoadingId === prov.id}
                        className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs py-2.5 px-3 rounded-xl shadow-md shadow-rose-600/20 flex items-center justify-center space-x-1.5 transition-all disabled:opacity-50"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Reject Application</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
