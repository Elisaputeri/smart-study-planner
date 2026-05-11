import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { AlertTriangle, Key, Terminal, ExternalLink } from 'lucide-react';

export function SetupRequired() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <Card className="max-w-2xl w-full border-amber-500/20 bg-slate-900/50 shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-amber-600" />
        
        <CardHeader className="text-center pt-8">
          <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500 mx-auto mb-6 border border-amber-500/20 shadow-lg shadow-amber-500/5">
            <AlertTriangle size={32} />
          </div>
          <CardTitle className="text-2xl font-bold text-white tracking-tight underline decoration-amber-500/30 underline-offset-8 decoration-2">
            Configuration.required()
          </CardTitle>
          <p className="text-slate-500 text-xs font-mono uppercase tracking-widest mt-4">
            Study Environment Initialization Error
          </p>
        </CardHeader>

        <CardContent className="space-y-8 p-8">
          <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl">
            <p className="text-sm text-slate-300 leading-relaxed">
              To activate the <span className="text-indigo-400 font-bold">Smart Study Planner</span>, you need to connect your unique Supabase project keys. This ensures you have your own private, secure database.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
              <Terminal size={12} className="text-indigo-500" /> 
              Deployment Instructions
            </h4>
            
            <div className="grid gap-3">
              <Step 
                num="01" 
                title="Get your API Keys" 
                desc="Go to Project Settings > API in your Supabase Dashboard."
              />
              <Step 
                num="02" 
                title="Open Secrets Panel" 
                desc="Click the 'Settings' (gear icon) in the bottom-left of AI Studio."
              />
              <Step 
                num="03" 
                title="Inject Environment" 
                desc="Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the Secrets panel."
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <a 
              href="https://supabase.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex-1 btn-primary py-4 flex items-center justify-center gap-2 text-xs uppercase font-bold tracking-widest"
            >
              Open Supabase <ExternalLink size={14} />
            </a>
            <button 
              onClick={() => window.location.reload()}
              className="flex-1 btn-secondary py-4 text-xs uppercase font-bold tracking-widest"
            >
              Restart Environment
            </button>
          </div>

          <p className="text-[10px] text-slate-600 font-mono text-center">
            &gt; error_code: CONFIG_MISSING_OR_INVALID
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function Step({ num, title, desc }: { num: string, title: string, desc: string }) {
  return (
    <div className="flex items-start gap-4 p-4 rounded-xl border border-slate-800/50 bg-slate-900/30 hover:border-slate-700 transition-colors">
      <span className="text-xs font-mono font-bold text-indigo-500 bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">
        {num}
      </span>
      <div>
        <p className="text-xs font-bold text-white uppercase tracking-tight">{title}</p>
        <p className="text-[11px] text-slate-500 mt-0.5">{desc}</p>
      </div>
    </div>
  );
}
