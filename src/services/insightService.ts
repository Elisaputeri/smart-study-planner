import { supabase } from '../lib/supabase';
import { LearningInsight } from '../types';

export const insightService = {
  async getLatestInsight() {
    const { data, error } = await supabase
      .from('learning_insights')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data as LearningInsight | null;
  },

  async saveInsight(content: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('learning_insights')
      .insert({
        user_id: user.id,
        content
      })
      .select()
      .single();
    
    if (error) throw error;
    return data as LearningInsight;
  }
};
