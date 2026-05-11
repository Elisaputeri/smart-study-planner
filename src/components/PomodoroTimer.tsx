import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, RotateCcw, Coffee, BookOpen, AlertCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { pomodoroService } from '../services/pomodoroService';
import { useAuthStore } from '../store/authStore';

type Mode = 'study' | 'short_break' | 'long_break';

export function PomodoroTimer() {
  const [mode, setMode] = useState<Mode>('study');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const user = useAuthStore(state => state.user);
  const sessionSavedRef = useRef(false);

  const configs: Record<Mode, { time: number; label: string; color: string; ringColor: string }> = {
    study: { time: 25 * 60, label: 'Deep Focus', color: 'text-white', ringColor: 'text-primary' },
    short_break: { time: 5 * 60, label: 'Quick Break', color: 'text-emerald-400', ringColor: 'text-emerald-500' },
    long_break: { time: 15 * 60, label: 'Long Recovery', color: 'text-indigo-400', ringColor: 'text-indigo-500' },
  };

  useEffect(() => {
    let interval: number | undefined;
    if (isActive && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      handleSessionComplete();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const handleSessionComplete = async () => {
    setIsActive(false);
    if (sessionSavedRef.current || !user) return;
    
    sessionSavedRef.current = true;
    try {
      await pomodoroService.saveSession({
        user_id: user.id,
        duration_minutes: Math.ceil(configs[mode].time / 60),
        mode: mode
      });
    } catch (err) {
      console.error('Failed to save session:', err);
    } finally {
      // Auto switch mode if desired, or just notify
      const nextMode = mode === 'study' ? 'short_break' : 'study';
      // Optional: notify user
    }
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
    if (!isActive) sessionSavedRef.current = false;
  };
  
  const resetTimer = (newMode: Mode = mode) => {
    setIsActive(false);
    setMode(newMode);
    setTimeLeft(configs[newMode].time);
    sessionSavedRef.current = false;
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (timeLeft / configs[mode].time) * circumference;

  return (
    <Card className="flex flex-col items-center justify-between p-8 bg-surface/50 border-border h-full min-h-[400px]">
      <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center mb-4">
        {configs[mode].label}
      </h2>

      <div className="relative flex items-center justify-center">
        <svg className="w-52 h-52 transform -rotate-90 scale-110">
          <circle 
            cx="104" cy="104" r={radius} 
            stroke="currentColor" strokeWidth="4" fill="transparent" 
            className="text-slate-800/50" 
          />
          <motion.circle 
            cx="104" cy="104" r={radius} 
            stroke="currentColor" strokeWidth="6" fill="transparent" 
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: "linear" }}
            className={cn("transition-colors duration-500", configs[mode].ringColor)}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span 
            key={timeLeft}
            initial={{ opacity: 0.8 }}
            animate={{ opacity: 1 }}
            className={cn("text-5xl font-mono font-bold tracking-tighter", configs[mode].color)}
          >
            {formatTime(timeLeft)}
          </motion.span>
          <span className="text-[10px] text-slate-600 font-mono mt-1 uppercase tracking-widest">
            {isActive ? 'Active' : 'Paused'}
          </span>
        </div>
      </div>

      <div className="w-full space-y-6">
        <div className="flex gap-2 justify-center">
          {(Object.keys(configs) as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => resetTimer(m)}
              className={cn(
                "px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border",
                mode === m 
                  ? "bg-slate-800 text-white border-slate-700 shadow-lg" 
                  : "bg-transparent text-slate-600 border-transparent hover:text-slate-400"
              )}
            >
              {m.split('_')[0]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTimer}
            className="flex-1 btn-primary py-3 flex items-center justify-center gap-2 group"
          >
            {isActive ? <Square size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
            <span className="text-xs uppercase font-bold tracking-widest">{isActive ? 'Pause' : 'Start'}</span>
          </button>
          <button
            onClick={() => resetTimer()}
            className="w-12 h-12 rounded-xl flex items-center justify-center bg-slate-800 text-slate-500 hover:bg-slate-700 hover:text-slate-300 transition-all border border-slate-700"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </div>
    </Card>
  );
}

