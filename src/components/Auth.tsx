import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { LogIn, UserPlus, Loader2, GraduationCap } from 'lucide-react';

export function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = isLogin 
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });

    if (error) setError(error.message);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-[10%] left-[10%] w-64 h-64 bg-primary rounded-full blur-[120px]" />
        <div className="absolute bottom-[10%] right-[10%] w-64 h-64 bg-indigo-600 rounded-full blur-[120px]" />
      </div>

      <Card className="w-full max-w-md shadow-2xl border-border bg-surface/80 p-8 relative z-10">
        <CardHeader className="text-center p-0 mb-8">
          <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-xl shadow-primary/20 mx-auto mb-6">
            <GraduationCap size={28} />
          </div>
          <CardTitle className="text-3xl font-bold tracking-tighter text-white">
            {isLogin ? 'System.login()' : 'System.register()'}
          </CardTitle>
          <p className="text-slate-500 text-xs font-mono uppercase tracking-widest mt-3">
            {isLogin ? 'Welcome back, student' : 'Initialize study environment'}
          </p>
        </CardHeader>
        <CardContent className="p-0">
          <form onSubmit={handleAuth} className="space-y-5">
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Identity Endpoint</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950 border border-border rounded-xl focus:ring-1 focus:ring-primary outline-none transition-all text-sm text-slate-200 placeholder:text-slate-700 font-mono shadow-inner"
                placeholder="developer@study.os"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Access Token</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950 border border-border rounded-xl focus:ring-1 focus:ring-primary outline-none transition-all text-sm text-slate-200 placeholder:text-slate-700 font-mono shadow-inner"
                placeholder="••••••••"
                required
              />
            </div>
            
            {error && (
              <div className="p-3 bg-red-500/10 text-red-400 text-[10px] font-mono rounded-xl border border-red-500/20 uppercase tracking-tight">
                ERROR: {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-4 flex items-center justify-center gap-3 text-xs font-bold uppercase tracking-widest shadow-primary/10"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isLogin ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />)}
              {isLogin ? 'Execute Login' : 'Register Service'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-[10px] text-slate-500 hover:text-primary transition-colors font-bold uppercase tracking-widest"
            >
              {isLogin ? "Need an identity? Register here" : "Identity exists? Switch to Login"}
            </button>
          </div>
          
          <div className="mt-10 pt-6 border-t border-border/50 text-center">
             <p className="text-[10px] text-slate-600 font-mono italic">
               &gt; supabase_auth_integration_active: true
             </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
