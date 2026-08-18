'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { User, ShieldCheck, Phone, Mail } from 'lucide-react';

export function AdminHeader() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between shadow-sm sticky top-0 z-10">
      <div>
        <h2 className="text-xl font-bold text-slate-800">System Dashboard</h2>
        <p className="text-xs text-slate-500">Local Service Finder Administration & Verification Portal</p>
      </div>

      {/* Admin User Information Profile Card */}
      <div className="flex items-center space-x-4 bg-slate-50 border border-slate-200/80 rounded-2xl p-2.5 pr-5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white font-bold text-base shadow-md shadow-indigo-500/20">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} className="w-full h-full rounded-xl object-cover" />
          ) : (
            user.name.charAt(0).toUpperCase()
          )}
        </div>
        <div className="flex flex-col">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-slate-900 text-sm">{user.name}</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700 uppercase tracking-wide">
              <ShieldCheck className="w-3 h-3 mr-1" />
              {user.role}
            </span>
          </div>
          <div className="flex items-center space-x-3 text-xs text-slate-500 mt-0.5">
            <span className="flex items-center"><Phone className="w-3 h-3 mr-1 text-slate-400" />{user.phone}</span>
            {user.email && (
              <span className="flex items-center"><Mail className="w-3 h-3 mr-1 text-slate-400" />{user.email}</span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
