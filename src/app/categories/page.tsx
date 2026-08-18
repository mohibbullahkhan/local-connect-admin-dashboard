'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Sidebar } from '@/components/Sidebar';
import { AdminHeader } from '@/components/AdminHeader';
import { fetchApi, Category } from '@/lib/api';
import { FolderTree, Plus, Edit2, RefreshCw, Check, AlertCircle, Sparkles } from 'lucide-react';

export default function CategoriesPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('plumbing');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const loadCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchApi<Category[]>('/categories');
      setCategories(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadCategories();
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      if (editingId) {
        await fetchApi(`/admin/categories/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify({ name, icon }),
        });
      } else {
        await fetchApi('/admin/categories', {
          method: 'POST',
          body: JSON.stringify({ name, icon }),
        });
      }

      setName('');
      setIcon('plumbing');
      setEditingId(null);
      await loadCategories();
    } catch (err: any) {
      alert(`Error saving category: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setIcon(cat.icon);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setIcon('plumbing');
  };

  if (authLoading || !user) return null;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader />

        <main className="p-8 flex-1 space-y-8 max-w-7xl mx-auto w-full">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Category Directory Management</h1>
              <p className="text-xs text-slate-500 mt-1">Add or edit available local service categories for buyers and providers</p>
            </div>

            <button
              onClick={loadCategories}
              disabled={loading}
              className="self-start md:self-auto flex items-center space-x-2 bg-white border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Directory</span>
            </button>
          </div>

          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center space-x-3 text-rose-700 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Create / Edit Form Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm h-fit">
              <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                <Sparkles className="w-5 h-5 text-indigo-600 mr-2" />
                {editingId ? 'Edit Category' : 'Create New Category'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                    Category Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Electrical Services"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                    Icon Identifier / Key
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. electrical, plumbing, cleaning"
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center space-x-3 pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-3 px-4 rounded-xl shadow-md shadow-indigo-600/30 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{editingId ? 'Save Changes' : 'Add Category'}</span>
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="px-4 py-3 bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl hover:bg-slate-200 transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Category Directory List */}
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Active Categories Directory</h2>

              {loading ? (
                <div className="py-12 text-center text-slate-500">Loading categories...</div>
              ) : categories.length === 0 ? (
                <div className="py-12 text-center text-slate-500">No categories found in system.</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex items-center justify-between hover:bg-slate-100/80 transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-indigo-600 font-bold text-xs shadow-xs uppercase">
                          {cat.icon.slice(0, 3)}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{cat.name}</h4>
                          <span className="text-[10px] text-slate-400 font-mono">Icon: {cat.icon}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => startEdit(cat)}
                        className="p-2 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-white transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
