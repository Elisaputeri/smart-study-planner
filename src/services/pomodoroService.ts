import { supabase } from '../lib/supabase';
import { PomodoroSession } from '../types';

export const pomodoroService = {
  async getSessions() {
    const { data, error } = await supabase
      .from('pomodoro_sessions')
      .select('*')
      .order('completed_at', { ascending: false });
    
    if (error) throw error;
    return data as PomodoroSession[];
  },

  async saveSession(session: Omit<PomodoroSession, 'id' | 'completed_at'>) {
    const { data, error } = await supabase
      .from('pomodoro_sessions')
      .insert(session)
      .select()
      .single();
    
    if (error) throw error;
    return data as PomodoroSession;
  },

  async getTodayTotalMinutes() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const { data, error } = await supabase
      .from('pomodoro_sessions')
      .select('duration_minutes')
      .eq('mode', 'study')
      .gte('completed_at', today.toISOString());
    
    if (error) throw error;
    
    const total = (data || []).reduce((acc, curr) => acc + curr.duration_minutes, 0);
    return total;
  }
};
