import React, { useState, useEffect } from 'react';
import { flashcardService } from '../services/flashcardService';
import { Deck, Flashcard } from '../types';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { 
  Layers, 
  Plus, 
  Trash2, 
  BookOpen, 
  Layout, 
  ChevronRight, 
  Loader2, 
  ArrowLeft,
  Eye,
  CheckCircle2,
  XCircle,
  RotateCcw
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { cn } from '../lib/utils';

export function FlashcardView() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [selectedDeck, setSelectedDeck] = useState<Deck | null>(null);
  const [isStudyMode, setIsStudyMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [newDeckName, setNewDeckName] = useState('');
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    loadDecks();
  }, []);

  const loadDecks = async () => {
    try {
      const data = await flashcardService.getDecks();
      setDecks(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeckName.trim() || !user) return;
    try {
      const deck = await flashcardService.createDeck({
        name: newDeckName.trim(),
        user_id: user.id
      });
      setDecks([deck, ...decks]);
      setNewDeckName('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteDeck = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await flashcardService.deleteDeck(id);
      setDecks(decks.filter(d => d.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-primary w-8 h-8" />
      </div>
    );
  }

  if (isStudyMode && selectedDeck) {
    return (
      <StudySession 
        deck={selectedDeck} 
        onClose={() => setIsStudyMode(false)} 
      />
    );
  }

  if (selectedDeck) {
    return (
      <DeckManager 
        deck={selectedDeck} 
        onBack={() => setSelectedDeck(null)} 
        onStudy={() => setIsStudyMode(true)}
      />
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Active Knowledge Decks</h2>
          <p className="text-xs text-slate-500 font-mono uppercase tracking-widest mt-1">Spaced Repetition System (SRS) Active</p>
        </div>
        <form onSubmit={handleCreateDeck} className="flex gap-2">
          <input
            type="text"
            placeholder="New Deck Title..."
            value={newDeckName}
            onChange={e => setNewDeckName(e.target.value)}
            className="bg-slate-950 border border-border rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all font-medium"
          />
          <button
            type="submit"
            className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all active:scale-95 flex items-center gap-2"
          >
            <Plus size={16} /> Create
          </button>
        </form>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {decks.map(deck => (
          <div 
            key={deck.id}
            className="group hover:border-primary/40 bg-surface/30 cursor-pointer transition-all active:scale-[0.98] border border-border rounded-xl"
            onClick={() => setSelectedDeck(deck)}
          >
            <CardContent className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/10 group-hover:scale-110 transition-transform">
                  <Layout size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-white leading-tight">{deck.name}</h3>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Indexed Cards: ---</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={(e) => handleDeleteDeck(e, deck.id)}
                  className="p-2 text-slate-600 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
                <ChevronRight size={20} className="text-slate-700 group-hover:text-primary transition-colors" />
              </div>
            </CardContent>
          </div>
        ))}
        {decks.length === 0 && (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-border rounded-3xl opacity-50">
            <Layout size={48} className="mx-auto mb-4 text-slate-700" />
            <p className="font-medium text-slate-500 italic">Your flashcard library is empty. Create a deck to begin.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function DeckManager({ deck, onBack, onStudy }: { deck: Deck, onBack: () => void, onStudy: () => void }) {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newCard, setNewCard] = useState({ question: '', answer: '' });
  const [isAdding, setIsAdding] = useState(false);
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    loadCards();
  }, [deck.id]);

  const loadCards = async () => {
    try {
      const data = await flashcardService.getFlashcards(deck.id);
      setCards(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCard.question.trim() || !newCard.answer.trim() || !user) return;
    setIsAdding(true);
    try {
      const card = await flashcardService.addFlashcard({
        deck_id: deck.id,
        user_id: user.id,
        question: newCard.question.trim(),
        answer: newCard.answer.trim()
      });
      setCards([...cards, card]);
      setNewCard({ question: '', answer: '' });
    } catch (err) {
      console.error(err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteCard = async (id: string) => {
    try {
      await flashcardService.deleteFlashcard(id);
      setCards(cards.filter(c => c.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto w-full">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest hover:text-white transition-colors group"
      >
        <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Back to Library
      </button>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1 uppercase tracking-tighter">{deck.name}</h2>
          <div className="flex items-center gap-3">
             <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 uppercase">Deck ID: {deck.id.slice(0, 8)}</span>
             <span className="text-[10px] font-mono text-slate-400">{cards.length} Logic Gates (Cards)</span>
          </div>
        </div>
        <button 
          onClick={onStudy}
          disabled={cards.length === 0}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-8 py-3 rounded-2xl font-bold uppercase text-xs tracking-[0.2em] transition-all shadow-xl shadow-indigo-500/20 active:scale-95 flex items-center gap-2"
        >
          <BookOpen size={16} /> Study Session
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4">
          <Card className="sticky top-8 bg-surface/50 border-indigo-500/10">
            <CardHeader>
              <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-widest">New Logic Pair</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddCard} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-600 uppercase ml-1">Question (Trigger)</label>
                  <textarea
                    value={newCard.question}
                    onChange={e => setNewCard(prev => ({ ...prev, question: e.target.value }))}
                    className="w-full bg-slate-950 border border-border rounded-xl p-3 text-sm text-white outline-none focus:ring-1 focus:ring-primary/50 transition-all h-24"
                    placeholder="Enter concept or question..."
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-600 uppercase ml-1">Answer (Logic)</label>
                  <textarea
                    value={newCard.answer}
                    onChange={e => setNewCard(prev => ({ ...prev, answer: e.target.value }))}
                    className="w-full bg-slate-950 border border-border rounded-xl p-3 text-sm text-white outline-none focus:ring-1 focus:ring-primary/50 transition-all h-24"
                    placeholder="Enter definition or answer..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={isAdding || !newCard.question.trim() || !newCard.answer.trim()}
                  className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-xs uppercase"
                >
                  {isAdding ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                  Add Node
                </button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-8 space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="animate-spin text-primary w-6 h-6" />
            </div>
          ) : (
            cards.map(card => (
              <div key={card.id} className="group bg-slate-900/30 border border-border rounded-2xl p-5 hover:border-indigo-500/30 transition-all flex justify-between items-start">
                <div className="space-y-3 flex-1 pr-4">
                  <div>
                    <h4 className="text-[9px] font-bold text-indigo-400 uppercase tracking-[0.2em] mb-1">Concept</h4>
                    <p className="text-sm font-medium text-white">{card.question}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-800/50">
                    <h4 className="text-[9px] font-bold text-emerald-400 uppercase tracking-[0.2em] mb-1">Definition</h4>
                    <p className="text-sm text-slate-400 leading-relaxed italic">{card.answer}</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleDeleteCard(card.id)}
                  className="text-slate-700 hover:text-red-400 transition-colors p-1"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
          {cards.length === 0 && !isLoading && (
            <div className="py-20 text-center bg-slate-950/20 border-2 border-dashed border-border rounded-3xl">
              <Eye size={40} className="mx-auto mb-3 text-slate-800" />
              <p className="text-slate-600 text-sm italic">Zero knowledge nodes identified.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StudySession({ deck, onClose }: { deck: Deck, onClose: () => void }) {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionsCompleted, setSessionsCompleted] = useState(false);

  useEffect(() => {
    loadCards();
  }, [deck.id]);

  const loadCards = async () => {
    try {
      const data = await flashcardService.getFlashcards(deck.id);
      // Shuffle cards for session
      setCards(data.sort(() => Math.random() - 0.5));
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);
    } else {
      setSessionsCompleted(true);
    }
  };

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;

  if (sessionsCompleted) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center max-w-md mx-auto space-y-8 animate-in zoom-in-95">
        <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-500 border-2 border-emerald-500/20 shadow-2xl shadow-emerald-500/10">
          <CheckCircle2 size={48} />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-white tracking-tight">Cycle Optimized</h2>
          <p className="text-slate-400 font-medium italic">You've completed the knowledge reinforcement for this logic set.</p>
        </div>
        <div className="flex gap-4 w-full">
           <button 
            onClick={() => { setSessionsCompleted(false); setCurrentIndex(0); setIsFlipped(false); }}
            className="flex-1 btn-secondary py-4 uppercase text-xs tracking-widest font-bold flex items-center justify-center gap-2"
          >
            <RotateCcw size={16} /> Loop
          </button>
          <button 
            onClick={onClose}
            className="flex-1 btn-primary py-4 uppercase text-xs tracking-widest font-bold"
          >
            Terminal Output
          </button>
        </div>
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  return (
    <div className="max-w-xl mx-auto w-full space-y-12 py-8 h-[80vh] flex flex-col justify-center">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.2em] bg-slate-900 px-3 py-1.5 rounded-full border border-slate-800">
           NODE {currentIndex + 1} / {cards.length}
        </span>
        <button onClick={onClose} className="text-slate-600 hover:text-white transition-colors font-mono text-[10px] uppercase">
          Abort Session [ESC]
        </button>
      </div>

      <div 
        className={cn(
          "relative h-96 w-full cursor-pointer perspective-1000",
        )}
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className={cn(
          "w-full h-full relative transition-all duration-500 preserve-3d shadow-2xl rounded-3xl",
          isFlipped ? "rotate-y-180" : ""
        )}>
          {/* Front */}
          <div className="absolute inset-0 w-full h-full bg-indigo-600 rounded-3xl p-10 flex flex-col items-center justify-center text-center backface-hidden border-2 border-white/10 shadow-[0_0_50px_-12px_rgba(79,70,229,0.3)]">
             <div className="absolute top-8 left-1/2 -translate-x-1/2 opacity-20">
               <Eye size={32} />
             </div>
             <h3 className="text-2xl font-bold text-white tracking-tight leading-snug">{currentCard.question}</h3>
             <p className="absolute bottom-10 text-[10px] text-white/40 uppercase tracking-widest font-mono">Click to reveal logic</p>
          </div>

          {/* Back */}
          <div className="absolute inset-0 w-full h-full bg-slate-900 rounded-3xl p-10 flex flex-col items-center justify-center text-center backface-hidden rotate-y-180 border-2 border-indigo-500/20 shadow-2xl">
             <div className="absolute top-8 left-1/2 -translate-x-1/2 opacity-20 text-emerald-500">
               <CheckCircle2 size={32} />
             </div>
             <div className="w-full">
               <h4 className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.3em] mb-4">Definition Result</h4>
               <p className="text-xl font-medium text-slate-200 leading-relaxed italic">"{currentCard.answer}"</p>
             </div>
             <p className="absolute bottom-10 text-[10px] text-slate-500 uppercase tracking-widest font-mono">Click to return to concept</p>
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-8">
        <button 
          onClick={handleNext}
          className="group flex flex-col items-center gap-3 active:scale-95 transition-all"
        >
          <div className="w-16 h-16 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition-all shadow-lg group-hover:shadow-indigo-500/30">
            <ChevronRight size={32} />
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] group-hover:text-indigo-400">Next Node</span>
        </button>
      </div>
    </div>
  );
}

export { };
