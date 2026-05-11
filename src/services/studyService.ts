import { supabase } from '../lib/supabase';
import { StudyGoal } from '../types';

export const studyService = {
  async getGoals() {
    const { data, error } = await supabase
      .from('study_goals')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data as StudyGoal[];
  },

  async addGoal(goal: Partial<StudyGoal>) {
    const { data, error } = await supabase
      .from('study_goals')
      .insert([goal])
      .select()
      .single();
    
    if (error) throw error;
    return data as StudyGoal;
  },

  async toggleGoal(id: string, is_completed: boolean) {
    const { data, error } = await supabase
      .from('study_goals')
      .update({ is_completed })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data as StudyGoal;
  },

  async deleteGoal(id: string) {
    const { error } = await supabase
      .from('study_goals')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
};
