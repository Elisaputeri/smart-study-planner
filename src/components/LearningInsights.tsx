import React, { useState, useEffect } from 'react';
import { insightService } from '../services/insightService';
import { Card } from './ui/Card';
import { Save, Loader2, Sparkles, AlertCircle, History } from 'lucide-react';

export function LearningInsights() {
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadLatest();
  }, []);

  const loadLatest = async () => {
    try {
      const data = await insightService.getLatestInsight();
      if (data) {
        setContent(data.content);
        setLastSaved(new Date(data.created_at).toLocaleTimeString());
      }
    } catch (err: any) {
      console.error(err);
      // If table doesn't exist yet, we show a helpful error
      if (err.message?.includes('relation "learning_insights" does not exist')) {
        setError('Table "learning_insights" not found. Please run the SQL from supabase_schema.sql');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!content.trim()) return;
    setIsSaving(true);
    setError(null);
    try {
      await insightService.saveInsight(content);
      setLastSaved(new Date().toLocaleTimeString());
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to save insight');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-indigo-900/10 border-indigo-500/20 p-6 flex flex-col justify-center items-center h-full">
        <Loader2 className="animate-spin text-indigo-400 w-6 h-6" />
      </Card>
    );
  }

  return (
    <Card className="bg-indigo-900/10 border-indigo-500/20 p-6 flex flex-col h-full relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Sparkles size={48} className="text-indigo-400" />
      </div>
      
      <div className="relative z-10 flex flex-col h-full">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-widest">Study Conclusions</h3>
            <p className="text-[10px] text-indigo-500/60 font-mono mt-1 uppercase">Post-Session Insights</p>
          </div>
          {lastSaved && (
            <div className="flex items-center gap-1.5 text-[9px] font-mono text-indigo-400/50 bg-indigo-500/5 px-2 py-1 rounded-full border border-indigo-500/10">
              <History size={10} />
              Last Entry: {lastSaved}
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 p-2 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-[10px] text-red-300">
            <AlertCircle size={12} />
            {error}
          </div>
        )}

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What did you conclude from today's study session? Record your breakthroughs here..."
          className="flex-1 w-full bg-slate-950/40 border border-indigo-500/10 rounded-xl p-3 text-xs text-slate-300 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all resize-none font-medium leading-relaxed"
        />

        <div className="mt-4 flex justify-end">
          <button
            onClick={handleSave}
            disabled={isSaving || !content.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
          >
            {isSaving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
            Journal Result
          </button>
        </div>
      </div>
    </Card>
  );
}
