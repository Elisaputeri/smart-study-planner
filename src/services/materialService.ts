import { supabase } from '../lib/supabase';
import { StudyMaterial } from '../types';

export const materialService = {
  async getMaterials() {
    const { data, error } = await supabase
      .from('study_materials')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data as StudyMaterial[];
  },

  async addMaterial(material: Omit<StudyMaterial, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('study_materials')
      .insert(material)
      .select()
      .single();
    
    if (error) throw error;
    return data as StudyMaterial;
  },

  async deleteMaterial(id: string) {
    const { error } = await supabase
      .from('study_materials')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
};
