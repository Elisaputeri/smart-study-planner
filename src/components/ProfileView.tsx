import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { profileService } from '../services/profileService';
import { Profile } from '../types';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { User, Mail, ShieldCheck, Save, Loader2, CheckCircle2 } from 'lucide-react';

export function ProfileView() {
  const { user, profile, setProfile } = useAuthStore();
  const [isLoading, setIsLoading] = useState(!profile);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    username: profile?.username || ''
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        username: profile.username || ''
      });
      setIsLoading(false);
    } else if (user) {
      loadProfile();
    }
  }, [profile, user]);

  const loadProfile = async () => {
    if (!user) return;
    try {
      const data = await profileService.getProfile(user.id);
      if (data) {
        setProfile(data);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSaving(true);
    setMessage(null);

    try {
      const updated = await profileService.updateProfile({
        id: user.id,
        ...formData
      });
      setProfile(updated);
      setMessage({ type: 'success', text: 'Profile updated successfully' });
      setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
      console.error(err);
      setMessage({ type: 'error', text: err.message || 'Failed to update profile' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-600">
        <Loader2 className="w-8 h-8 animate-spin mb-4" />
        <p className="text-xs font-mono uppercase tracking-widest">Retrieving identity data...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto w-full space-y-6">
      <Card className="bg-surface/30 border-border">
        <CardHeader className="flex flex-row items-center gap-4 border-b border-border/50 pb-6">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-primary border border-indigo-500/30">
            <User size={32} />
          </div>
          <div>
            <CardTitle className="text-white text-xl font-bold tracking-tight">{profile?.full_name || 'Identity Profile'}</CardTitle>
            <p className="text-xs text-slate-500 font-mono uppercase tracking-widest">Database Record: {user?.id.slice(0, 8)}...</p>
          </div>
        </CardHeader>
        <CardContent className="pt-8">
          <form onSubmit={handleUpdate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 w-4 h-4" />
                  <input
                    type="text"
                    value={formData.full_name}
                    onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                    className="w-full bg-slate-950/50 border border-border rounded-xl py-3 pl-10 pr-4 text-sm text-slate-200 outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                    placeholder="E.g. John Doe"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Username</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 text-sm font-mono">@</span>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={e => setFormData({ ...formData, username: e.target.value })}
                    className="w-full bg-slate-950/50 border border-border rounded-xl py-3 pl-10 pr-4 text-sm text-slate-200 outline-none focus:ring-1 focus:ring-primary/50 transition-all font-mono"
                    placeholder="johndoe"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Primary Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-700 w-4 h-4" />
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full bg-slate-900 border border-border rounded-xl py-3 pl-10 pr-4 text-sm text-slate-500 cursor-not-allowed italic"
                />
              </div>
              <p className="text-[10px] text-slate-600 italic ml-1">Email verification managed via Supabase Auth</p>
            </div>

            {message && (
              <div className={cn(
                "p-4 rounded-xl border flex items-center gap-3 animate-in fade-in slide-in-from-top-2",
                message.type === 'success' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-red-500/10 border-red-500/20 text-red-400"
              )}>
                {message.type === 'success' ? <CheckCircle2 size={16} /> : <Save size={16} />}
                <span className="text-xs font-bold uppercase tracking-widest">{message.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="w-full btn-primary py-4 flex items-center justify-center gap-3 text-xs font-bold uppercase tracking-widest"
            >
              {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save size={18} />}
              Update Identity Data
            </button>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-indigo-900/5 border-indigo-500/10 border-dashed">
        <CardContent className="py-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
            <ShieldCheck size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-white uppercase tracking-tight">Security Status</p>
            <p className="text-[10px] text-slate-500 leading-tight">
              JWT Token active. Row Level Security ensuring only you can modify this profile record in PostgreSQL.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { cn } from '../lib/utils';
