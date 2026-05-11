import { supabase } from '../lib/supabase';
import { Profile } from '../types';

export const profileService = {
  async getProfile(id: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error; // PGRST116 is code for no rows found
    return data as Profile | null;
  },

  async updateProfile(profile: Partial<Profile>) {
    if (!profile.id) throw new Error('User ID is required');

    const { data, error } = await supabase
      .from('profiles')
      .upsert({
        ...profile,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    return data as Profile;
  }
};
