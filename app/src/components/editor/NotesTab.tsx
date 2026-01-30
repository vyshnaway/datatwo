
import React, { useState } from 'react';
import { StickyNote, Palette, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { NoteColor } from '../../types';

const NOTE_COLORS: NoteColor[] = ['gray', 'blue', 'red', 'green', 'yellow', 'purple'];

const COLOR_MAP: Record<NoteColor, string> = {
  gray: 'bg-slate-500', blue: 'bg-blue-500', red: 'bg-red-500',
  green: 'bg-emerald-500', yellow: 'bg-yellow-500', purple: 'bg-purple-500'
};

const COLOR_BORDER_MAP: Record<NoteColor, string> = {
  gray: 'border-slate-200', blue: 'border-blue-200', red: 'border-red-200',
  green: 'border-emerald-200', yellow: 'border-yellow-200', purple: 'border-purple-200'
};

const COLOR_BG_MAP: Record<NoteColor, string> = {
  gray: 'bg-slate-50', blue: 'bg-blue-50/50', red: 'bg-red-50/50',
  green: 'bg-emerald-50/50', yellow: 'bg-yellow-50/50', purple: 'bg-purple-50/50'
};

interface NotesTabProps {
  onLimitError: (msg: string) => void;
}

const NotesTab: React.FC<NotesTabProps> = ({ onLimitError }) => {
  const { notes, addNote, updateNote, removeNote, user } = useStore();
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteColor, setNewNoteColor] = useState<NoteColor>('gray');
  const [colorFilter, setColorFilter] = useState<NoteColor | 'all'>('all');

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (newNoteTitle.trim() || newNoteContent.trim()) {
      const success = addNote(newNoteTitle.trim(), newNoteContent.trim(), newNoteColor);
      if (success) {
        setNewNoteTitle('');
        setNewNoteContent('');
      } else {
        onLimitError(`Note limit reached (${user.tier.maxNotes}).`);
      }
    }
  };

  const filteredNotes = notes.filter(n => colorFilter === 'all' || n.color === colorFilter);
  const isNotesAtLimit = notes.length >= user.tier.maxNotes;

  return (
    <div className="flex-1 flex flex-col bg-slate-50/20">
      <div className="p-6 shrink-0 bg-white border-b border-slate-100 shadow-sm space-y-4">
        <form onSubmit={handleAddNote} className="space-y-3">
          <input 
            type="text" 
            value={newNoteTitle} 
            onChange={e => setNewNoteTitle(e.target.value)} 
            placeholder="Title..." 
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:border-blue-500 focus:bg-white transition-all" 
          />
          <div className="relative">
            <textarea 
              value={newNoteContent} 
              onChange={e => setNewNoteContent(e.target.value)} 
              placeholder="Thought..." 
              rows={2} 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium outline-none focus:border-blue-500 focus:bg-white transition-all resize-none" 
            />
            <div className="absolute right-2 bottom-2 flex items-center gap-2">
              <div className="flex items-center gap-1 bg-white/80 backdrop-blur p-1 rounded-full border border-slate-200 shadow-sm">
                {NOTE_COLORS.map(c => (
                  <button key={c} type="button" onClick={() => setNewNoteColor(c)} className={`w-3 h-3 rounded-full ${COLOR_MAP[c]} transition-all ${newNoteColor === c ? 'scale-125 ring-2 ring-white ring-offset-1' : 'opacity-40 hover:opacity-100'}`} />
                ))}
              </div>
              <button 
                type="submit" 
                disabled={isNotesAtLimit}
                className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-lg transition-all ${isNotesAtLimit ? 'bg-slate-300 text-slate-100 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        </form>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <Palette size={12} className="text-slate-400" />
            <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Filter</span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
             <button onClick={() => setColorFilter('all')} className={`whitespace-nowrap px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${colorFilter === 'all' ? 'bg-slate-900 text-white shadow-md' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>All</button>
             {NOTE_COLORS.map(c => (
               <button key={c} onClick={() => setColorFilter(c)} className={`w-4 h-4 rounded-full ${COLOR_MAP[c]} transition-all ${colorFilter === c ? 'ring-2 ring-slate-900 ring-offset-2 scale-110 shadow-sm' : 'opacity-40 hover:opacity-100'}`} />
             ))}
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {filteredNotes.length === 0 ? (
          <div className="py-20 text-center flex flex-col items-center gap-4 text-slate-300">
            <StickyNote size={48} strokeWidth={1} />
            <p className="text-xs font-bold uppercase tracking-widest">No entries yet</p>
          </div>
        ) : (
          filteredNotes.map(note => (
            <div key={note.id} className={`group relative flex flex-col p-4 rounded-2xl border ${COLOR_BORDER_MAP[note.color]} ${COLOR_BG_MAP[note.color]} transition-all hover:shadow-md`}>
              <div className="absolute top-3 right-10 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/40 backdrop-blur rounded-full px-1.5 py-1 border border-white/50">
                {NOTE_COLORS.map(c => (
                  <button key={c} onClick={() => updateNote(note.id, { color: c })} className={`w-2.5 h-2.5 rounded-full ${COLOR_MAP[c]} transition-transform hover:scale-125 ${note.color === c ? 'ring-1 ring-slate-900 ring-offset-1' : ''}`} />
                ))}
              </div>
              <div className="flex items-start justify-between gap-4 mb-2">
                <div className="flex-1 min-w-0">{note.title && <h5 className="text-xs font-black uppercase tracking-tight text-slate-800 line-clamp-1">{note.title}</h5>}</div>
                <button onClick={() => removeNote(note.id)} className="p-1 text-slate-300 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button>
              </div>
              {note.content && <p className="text-[10px] font-medium leading-relaxed text-slate-600 whitespace-pre-wrap">{note.content}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotesTab;
