import { supabase } from '../lib/supabase';
import { Deck, Flashcard } from '../types';

export const flashcardService = {
  async getDecks() {
    const { data, error } = await supabase
      .from('decks')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data as Deck[];
  },

  async createDeck(deck: Omit<Deck, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('decks')
      .insert(deck)
      .select()
      .single();
    
    if (error) throw error;
    return data as Deck;
  },

  async deleteDeck(id: string) {
    const { error } = await supabase
      .from('decks')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  async getFlashcards(deckId: string) {
    const { data, error } = await supabase
      .from('flashcards')
      .select('*')
      .eq('deck_id', deckId)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return data as Flashcard[];
  },

  async addFlashcard(card: Omit<Flashcard, 'id' | 'created_at' | 'next_review' | 'interval_days' | 'ease_factor'>) {
    const { data, error } = await supabase
      .from('flashcards')
      .insert(card)
      .select()
      .single();
    
    if (error) throw error;
    return data as Flashcard;
  },

  async updateFlashcard(id: string, updates: Partial<Flashcard>) {
    const { data, error } = await supabase
      .from('flashcards')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data as Flashcard;
  },

  async deleteFlashcard(id: string) {
    const { error } = await supabase
      .from('flashcards')
      .delete()
      .eq('id', id);
    if (error) throw error;
  }
};
