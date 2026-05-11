import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { Auth } from './Auth';
import { PomodoroTimer } from './PomodoroTimer';
import { StudyPlanner } from './StudyPlanner';
import { LogOut, LayoutDashboard, Brain, Clock, BarChart3, GraduationCap, User, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { cn } from '../lib/utils';

import { isSupabaseConfigured } from '../lib/supabase';
import { SetupRequired } from './SetupRequired';
import { ProfileView } from './ProfileView';
import { LearningInsights } from './LearningInsights';
import { StudyMaterials } from './StudyMaterials';
import { FlashcardView } from './FlashcardView';
import { AnalyticsView } from './AnalyticsView';

type View = 'overview' | 'library' | 'focus' | 'analytics' | 'profile' | 'flashcards';

export function Dashboard() {
  const { user, profile, signOut, isLoading } = useAuth();
  const [currentView, setCurrentView] = React.useState<View>('overview');

  if (!isSupabaseConfigured) {
    return <SetupRequired />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const renderContent = () => {
    switch (currentView) {
      case 'overview':
        return (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 flex-grow">
            <div className="md:col-span-8 flex flex-col gap-5">
              <StudyPlanner />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 h-full">
                <LearningInsights />
                <div 
                  className="bg-surface/50 p-6 flex flex-col justify-between border border-border rounded-3xl group hover:border-indigo-500/30 transition-all cursor-pointer" 
                  onClick={() => setCurrentView('flashcards')}
                >
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Flashcard Mastery</h3>
                    <Layers size={16} className="text-indigo-400 opacity-50 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white mb-1">Active Study</p>
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-tighter">Reinforce your knowledge base</p>
                  </div>
                  <div className="mt-6 flex items-center justify-between">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-indigo-400">Σ</div>
                      ))}
                    </div>
                    <span className="text-[10px] font-bold text-primary group-hover:underline">Manage Decks →</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="md:col-span-4 flex flex-col gap-5">
              <PomodoroTimer />
              <Card className="p-6 bg-surface shadow-xl">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6">Daily Pulse</h3>
                <div className="flex items-end gap-1.5 h-24 mb-4">
                  {[40, 65, 30, 90, 75, 20, 55].map((h, i) => (
                    <div 
                      key={i} 
                      className={cn(
                        "flex-1 rounded-t-lg transition-all",
                        i === 4 ? "bg-primary" : "bg-primary/20",
                      )} 
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
                <div className="flex justify-between items-center bg-slate-950/30 p-4 rounded-2xl border border-white/5">
                  <p className="text-2xl font-bold text-white">84%</p>
                  <BarChart3 className="text-primary w-8 h-8 opacity-40" />
                </div>
              </Card>
            </div>
          </div>
        );
      case 'focus':
        return (
          <div className="flex flex-col items-center justify-center flex-grow py-12">
            <div className="max-w-xl w-full">
              <PomodoroTimer />
            </div>
          </div>
        );
      case 'library':
        return <StudyMaterials />;
      case 'flashcards':
        return <FlashcardView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'profile':
        return <ProfileView />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-slate-200 flex flex-col lg:flex-row">
      <aside className="w-64 border-r border-border bg-surface/30 p-6 hidden lg:flex flex-col">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 font-bold">
            Σ
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white uppercase cursor-pointer" onClick={() => setCurrentView('overview')}>Smart Study</h1>
            <p className="text-[10px] text-indigo-400 font-mono tracking-widest leading-none">v1.0.4-stable</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          <NavItem 
            icon={<LayoutDashboard size={18} />} 
            label="Overview" 
            active={currentView === 'overview'} 
            onClick={() => setCurrentView('overview')}
          />
          <NavItem 
            icon={<Brain size={18} />} 
            label="Materials" 
            active={currentView === 'library'} 
            onClick={() => setCurrentView('library')}
          />
          <NavItem 
            icon={<Layers size={18} />} 
            label="Flashcards" 
            active={currentView === 'flashcards'} 
            onClick={() => setCurrentView('flashcards')}
          />
          <NavItem 
            icon={<Clock size={18} />} 
            label="Focus" 
            active={currentView === 'focus'} 
            onClick={() => setCurrentView('focus')}
          />
          <NavItem 
            icon={<BarChart3 size={18} />} 
            label="Analytics" 
            active={currentView === 'analytics'} 
            onClick={() => setCurrentView('analytics')}
          />
          <NavItem 
            icon={<User size={18} />} 
            label="Profile" 
            active={currentView === 'profile'} 
            onClick={() => setCurrentView('profile')}
          />
        </nav>

        <div className="pt-6 border-t border-border">
           <button 
             onClick={signOut}
             className="flex items-center gap-3 text-slate-500 hover:text-red-400 transition-colors w-full p-2 rounded-xl hover:bg-red-500/10"
           >
             <LogOut size={18} />
             <span className="text-xs font-bold uppercase tracking-wider">Log Out</span>
           </button>
        </div>
      </aside>

      <main className="flex-1 p-4 lg:p-8 overflow-y-auto flex flex-col gap-6 max-w-7xl mx-auto w-full">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface/30 border border-border p-5 rounded-3xl">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white capitalize">{currentView} System</h2>
            <p className="text-xs text-slate-500 font-mono flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              Authenticated Session • SECURE
            </p>
          </div>
          <div className="flex items-center gap-3 self-start">
             <div className="text-right mr-2 hidden md:block cursor-pointer group" onClick={() => setCurrentView('profile')}>
               <p className="text-xs font-bold text-white leading-none group-hover:text-primary transition-colors">
                 {profile?.full_name || user.email?.split('@')[0]}
               </p>
               <p className="text-[10px] text-indigo-400">{profile?.username ? `@${profile.username}` : 'Intern Portfolio'}</p>
             </div>
             <div 
               className="w-10 h-10 rounded-full border-2 border-border bg-slate-800 p-0.5 shadow-inner cursor-pointer hover:border-primary transition-all active:scale-95"
               onClick={() => setCurrentView('profile')}
             >
               <div className="w-full h-full rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                 {profile?.full_name ? profile.full_name[0].toUpperCase() : user.email?.[0].toUpperCase()}
               </div>
             </div>
          </div>
        </header>

        {renderContent()}

        <footer className="mt-auto pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-[10px] text-slate-600 border-t border-border/50">
          <div className="flex gap-4">
            <span className="flex items-center gap-1"><span className="w-1 h-1 bg-blue-500 rounded-full" /> Production</span>
            <span className="flex items-center gap-1"><span className="w-1 h-1 bg-emerald-500 rounded-full" /> Database: Ready</span>
            <span className="flex items-center gap-1"><span className="w-1 h-1 bg-indigo-500 rounded-full" /> Latency: 24ms</span>
          </div>
          <div>© 2026 Student Portfolio Project</div>
        </footer>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 w-full p-3 rounded-2xl transition-all font-medium",
        active 
          ? "bg-primary text-white shadow-lg shadow-primary/30" 
          : "text-slate-500 hover:bg-slate-800 hover:text-white"
      )}
    >
      {icon}
      <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
    </button>
  );
}
