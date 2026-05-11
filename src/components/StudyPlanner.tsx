import React, { useState, useEffect } from 'react';
import { Plus, CheckCircle2, Circle, Trash2, Calendar, Target, Loader2, BookOpen, AlertCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { studyService } from '../services/studyService';
import { StudyGoal } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { useAuthStore } from '../store/authStore';

export function StudyPlanner() {
  const [goals, setGoals] = useState<StudyGoal[]>([]);
  const [newGoal, setNewGoal] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    if (user) loadGoals();
  }, [user]);

  const loadGoals = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await studyService.getGoals();
      setGoals(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to connect to database');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoal.trim() || !user) return;

    setError(null);
    const goalTitle = newGoal.trim();
    
    try {
      const goal = await studyService.addGoal({
        title: goalTitle,
        user_id: user.id,
        is_completed: false,
        category: 'General'
      });
      setGoals([goal, ...goals]);
      setNewGoal('');
    } catch (err: any) {
      console.error(err);
      setError(`Database Error: ${err.message || 'Could not add goal'}`);
    }
  };

  const toggleGoal = async (id: string, current: boolean) => {
    try {
      await studyService.toggleGoal(id, !current);
      setGoals(goals.map(g => g.id === id ? { ...g, is_completed: !current } : g));
    } catch (err) {
      console.error(err);
    }
  };

  const deleteGoal = async (id: string) => {
    try {
      await studyService.deleteGoal(id);
      setGoals(goals.filter(g => g.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Card className="h-full bg-surface/30 border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-white text-lg font-bold uppercase tracking-tight">Daily Objectives</CardTitle>
          <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Focus on what matters</p>
        </div>
        <div className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] rounded-full border border-indigo-500/20 font-mono">
          {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
            <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest">Database Sync Error</p>
              <p className="text-xs text-red-300/80 font-medium leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleAddGoal} className="flex gap-2 mb-6">
          <input
            type="text"
            value={newGoal}
            onChange={(e) => setNewGoal(e.target.value)}
            placeholder="Focus on React hooks today..."
            className="flex-1 px-4 py-3 bg-slate-950/50 border border-border rounded-xl outline-none focus:ring-1 focus:ring-primary/50 transition-all text-sm text-slate-200 placeholder:text-slate-600 shadow-inner"
          />
          <button type="submit" className="btn-primary p-3 flex items-center justify-center aspect-square">
            <Plus size={20} />
          </button>
        </form>

        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-600">
               <Loader2 className="w-8 h-8 animate-spin mb-2" />
               <p className="text-[10px] font-mono tracking-widest uppercase">Querying Supabase...</p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {goals.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-border rounded-2xl bg-slate-900/20">
                  <BookOpen className="w-8 h-8 text-slate-800 mx-auto mb-2" />
                  <p className="text-slate-600 text-xs font-medium">No active goals stored</p>
                </div>
              ) : (
                goals.map((goal) => (
                  <motion.div
                    key={goal.id}
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                      goal.is_completed 
                        ? 'bg-slate-950/20 border-transparent opacity-40' 
                        : 'bg-slate-900/40 border-border hover:border-slate-700 shadow-sm'
                    }`}
                  >
                    <button onClick={() => toggleGoal(goal.id, goal.is_completed)} className="shrink-0">
                      {goal.is_completed ? (
                        <CheckCircle2 className="text-emerald-500 w-5 h-5" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-slate-700 hover:border-primary transition-colors flex items-center justify-center" />
                      )}
                    </button>
                    <div className="flex-1 flex flex-col gap-0.5">
                      <span className={`text-sm font-medium leading-none ${goal.is_completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                        {goal.title}
                      </span>
                      <p className="text-[10px] font-mono text-slate-600 uppercase tracking-tighter">Category: {goal.category}</p>
                    </div>
                    <button 
                      onClick={() => deleteGoal(goal.id)}
                      className="text-slate-700 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          )}
        </div>
        
        {!isLoading && goals.length > 0 && (
           <div className="mt-6 flex justify-center">
             <button className="w-full btn-secondary text-xs font-bold uppercase tracking-widest py-3">
                Load All Tasks
             </button>
           </div>
        )}
      </CardContent>
    </Card>
  );
}
