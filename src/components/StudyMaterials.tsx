import React, { useState, useEffect } from 'react';
import { materialService } from '../services/materialService';
import { StudyMaterial } from '../types';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { 
  Library, 
  Plus, 
  ExternalLink, 
  Book, 
  FileText, 
  Link as LinkIcon, 
  StickyNote, 
  Trash2, 
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export function StudyMaterials() {
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const user = useAuthStore(state => state.user);

  const [formData, setFormData] = useState({
    title: '',
    url: '',
    notes: '',
    type: 'link' as StudyMaterial['type']
  });

  useEffect(() => {
    loadMaterials();
  }, []);

  const loadMaterials = async () => {
    try {
      const data = await materialService.getMaterials();
      setMaterials(data);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('relation "study_materials" does not exist')) {
        setError('Database table not synchronized yet.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !user) return;
    
    setIsAdding(true);
    setError(null);
    try {
      const newMaterial = await materialService.addMaterial({
        user_id: user.id,
        ...formData
      });
      setMaterials([newMaterial, ...materials]);
      setFormData({ title: '', url: '', notes: '', type: 'link' });
      setIsAdding(false);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to add material');
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await materialService.deleteMaterial(id);
      setMaterials(materials.filter(m => m.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const getIcon = (type: StudyMaterial['type']) => {
    switch (type) {
      case 'book': return <Book size={16} />;
      case 'document': return <FileText size={16} />;
      case 'note': return <StickyNote size={16} />;
      default: return <LinkIcon size={16} />;
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-surface/30 border-border">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
              <Library size={20} />
            </div>
            <div>
              <CardTitle className="text-white text-lg font-bold tracking-tight">Study Materials</CardTitle>
              <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Important Resources & References</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-8">
            <div className="md:col-span-12">
              <input
                type="text"
                placeholder="Material Title (e.g. Advanced Calculus PDF)"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full bg-slate-950/50 border border-border rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:ring-1 focus:ring-primary/50 transition-all font-medium"
                required
              />
            </div>
            <div className="md:col-span-8">
              <input
                type="text"
                placeholder="Resource URL (Optional)"
                value={formData.url}
                onChange={e => setFormData({ ...formData, url: e.target.value })}
                className="w-full bg-slate-950/50 border border-border rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:ring-1 focus:ring-primary/50 transition-all font-mono"
              />
            </div>
            <div className="md:col-span-4">
              <select
                value={formData.type}
                onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                className="w-full bg-slate-950/50 border border-border rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:ring-1 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
              >
                <option value="link">🌐 Web Link</option>
                <option value="document">📄 Document</option>
                <option value="book">📚 Book Reference</option>
                <option value="note">📝 Personal Note</option>
              </select>
            </div>
            <div className="md:col-span-12 flex gap-2">
               <textarea
                placeholder="Additional notes or quotes from this material..."
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                className="flex-1 bg-slate-950/50 border border-border rounded-xl px-4 py-3 text-sm text-slate-200 outline-none focus:ring-1 focus:ring-primary/50 transition-all resize-none h-20"
              />
              <button
                type="submit"
                disabled={isAdding || !formData.title.trim()}
                className="bg-primary hover:bg-primary/90 disabled:opacity-50 text-white w-20 rounded-xl flex flex-col items-center justify-center gap-1 transition-all active:scale-95 shadow-lg shadow-primary/20"
              >
                {isAdding ? <Loader2 size={24} className="animate-spin" /> : <Plus size={24} />}
                <span className="text-[10px] font-bold uppercase tracking-tighter">Add</span>
              </button>
            </div>
          </form>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-3">
              <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
              <p className="text-xs text-red-300/80 font-medium">{error}</p>
            </div>
          )}

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-primary w-8 h-8" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {materials.map(material => (
                <div key={material.id} className="group bg-slate-900/50 border border-border rounded-2xl p-4 hover:border-indigo-500/40 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2 text-indigo-400">
                      {getIcon(material.type)}
                      <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">{material.type}</span>
                    </div>
                    <button 
                      onClick={() => handleDelete(material.id)}
                      className="text-slate-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  
                  <h4 className="text-sm font-bold text-white mb-2 leading-tight">{material.title}</h4>
                  
                  {material.notes && (
                    <p className="text-[11px] text-slate-500 line-clamp-2 mb-3 italic">"{material.notes}"</p>
                  )}
                  
                  {material.url ? (
                    <a 
                      href={material.url.startsWith('http') ? material.url : `https://${material.url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors bg-indigo-500/10 px-2.5 py-1.5 rounded-lg border border-indigo-500/20"
                    >
                      View Resource <ExternalLink size={10} />
                    </a>
                  ) : (
                    <span className="text-[9px] font-mono text-slate-700 tracking-tighter italic">No external link provided</span>
                  )}
                </div>
              ))}
              {materials.length === 0 && (
                <div className="col-span-full py-20 text-center border-2 border-dashed border-border rounded-3xl">
                  <Library size={48} className="text-slate-800 mx-auto mb-4" />
                  <p className="text-slate-500 font-medium">No important materials indexed yet.</p>
                  <p className="text-[10px] text-slate-600 uppercase tracking-widest mt-1">Start by adding a reference above</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
