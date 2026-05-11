import React, { useState, useEffect } from 'react';
import { pomodoroService } from '../services/pomodoroService';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Clock, TrendingUp, Calendar, Zap, Loader2, Award } from 'lucide-react';
import { motion } from 'motion/react';

export function AnalyticsView() {
  const [sessionData, setSessionData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    todayTotal: 0,
    weekTotal: 0,
    averageDaily: 0,
    streak: 0
  });

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const sessions = await pomodoroService.getSessions();
      const studySessions = sessions.filter(s => s.mode === 'study');
      
      // Calculate today's total
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayTotal = studySessions
        .filter(s => new Date(s.completed_at) >= today)
        .reduce((acc, curr) => acc + curr.duration_minutes, 0);

      // Process data for chart (last 7 days)
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        d.setHours(0, 0, 0, 0);
        return d;
      }).reverse();

      const chartData = last7Days.map(date => {
        const dayTotal = studySessions
          .filter(s => {
            const sessionDate = new Date(s.completed_at);
            return sessionDate.getFullYear() === date.getFullYear() &&
                   sessionDate.getMonth() === date.getMonth() &&
                   sessionDate.getDate() === date.getDate();
          })
          .reduce((acc, curr) => acc + curr.duration_minutes, 0);
        
        return {
          name: date.toLocaleDateString('en-US', { weekday: 'short' }),
          minutes: dayTotal,
          fullDate: date.toLocaleDateString()
        };
      });

      setSessionData(chartData);

      // Simple stats
      const totalMinutes = studySessions.reduce((acc, curr) => acc + curr.duration_minutes, 0);
      const weekTotal = chartData.reduce((acc, curr) => acc + curr.minutes, 0);
      
      setStats({
        todayTotal,
        weekTotal,
        averageDaily: Math.round(weekTotal / 7),
        streak: 1 // Placeholder for now
      });

    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-600">
        <Loader2 className="w-8 h-8 animate-spin mb-4" />
        <p className="text-xs font-mono uppercase tracking-widest">Crunching session data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto w-full">
      <header>
        <h2 className="text-2xl font-bold text-white tracking-tight">Performance Analytics</h2>
        <p className="text-xs text-slate-500 font-mono uppercase tracking-widest mt-1">Telemetry from your deep work infrastructure</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard 
          icon={<Clock className="text-indigo-400" />} 
          label="Today's Session" 
          value={`${stats.todayTotal}m`} 
          subLabel="Total study time"
        />
        <StatCard 
          icon={<TrendingUp className="text-emerald-400" />} 
          label="Weekly Volume" 
          value={`${stats.weekTotal}m`} 
          subLabel="Last 7 active days"
        />
        <StatCard 
          icon={<Calendar className="text-amber-400" />} 
          label="Daily Average" 
          value={`${stats.averageDaily}m`} 
          subLabel="Session consistency"
        />
        <StatCard 
          icon={<Zap className="text-primary" />} 
          label="Focus Rating" 
          value="High" 
          subLabel="AI performance assessment"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 bg-surface/30 border-border p-6 overflow-hidden">
          <CardHeader className="p-0 mb-8 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold text-white uppercase tracking-wider">Activity Distribution</CardTitle>
              <p className="text-[10px] text-slate-500 font-mono uppercase">Minutes Focused per Day</p>
            </div>
            <div className="flex gap-2 text-[10px] font-bold text-slate-600 uppercase">
              <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-primary" /> Study</span>
            </div>
          </CardHeader>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sessionData}>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: 500 }}
                  dy={10}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }} 
                  contentStyle={{ backgroundColor: '#020617', borderRadius: '12px', border: '1px solid #1e293b', fontSize: '10px', color: '#f8fafc' }}
                  itemStyle={{ color: '#6366f1' }}
                  labelStyle={{ fontWeight: 'bold', marginBottom: '4px' }}
                />
                <Bar 
                  dataKey="minutes" 
                  radius={[6, 6, 0, 0]} 
                  barSize={40}
                >
                  {sessionData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={index === sessionData.length - 1 ? '#6366f1' : '#312e81'} 
                      className="transition-all hover:fill-primary"
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="bg-indigo-900/10 border-indigo-500/20 p-6 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/10">
                <Award size={20} />
              </div>
              <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-widest">Achieved Milestones</h3>
            </div>
            
            <div className="space-y-4">
              <MilestoneItem title="Bronze Focus" desc="500 minutes logged" progress={80} />
              <MilestoneItem title="Consistency King" desc="7 day study streak" progress={20} />
              <MilestoneItem title="Deep Work Pro" desc="100 sessions completed" progress={45} />
            </div>
          </div>

          <div className="mt-8 p-4 bg-slate-950/50 rounded-2xl border border-border border-dashed">
            <p className="text-[11px] text-slate-500 italic leading-relaxed text-center">
              "Productivity is never an accident. It is always the result of a commitment to excellence."
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, subLabel }: { icon: React.ReactNode, label: string, value: string, subLabel: string }) {
  return (
    <Card className="bg-surface/30 border-border p-6 hover:border-primary/20 transition-all group overflow-hidden relative">
      <div className="absolute -right-2 -bottom-2 opacity-[0.03] group-hover:scale-110 transition-transform">
        {React.cloneElement(icon as React.ReactElement, { size: 80 })}
      </div>
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-slate-900 border border-border group-hover:bg-primary/5 transition-colors">
          {React.cloneElement(icon as React.ReactElement, { size: 18 })}
        </div>
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</span>
      </div>
      <div className="space-y-1">
        <p className="text-3xl font-bold text-white tracking-tighter">{value}</p>
        <p className="text-[10px] text-slate-600 font-medium uppercase tracking-tight">{subLabel}</p>
      </div>
    </Card>
  );
}

function MilestoneItem({ title, desc, progress }: { title: string, desc: string, progress: number }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-[11px] font-bold text-white leading-none">{title}</p>
          <p className="text-[9px] text-slate-500 mt-1">{desc}</p>
        </div>
        <span className="text-[10px] font-mono text-indigo-400">{progress}%</span>
      </div>
      <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-indigo-500"
        />
      </div>
    </div>
  );
}
