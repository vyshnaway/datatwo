
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Save, GitBranch, Info, ChevronRight, Edit3, Trash2, History
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { TabState } from '../types';
import MarkdownTab from './editor/MarkdownTab';
import NotesTab from './editor/NotesTab';
import LibraryTab from './editor/LibraryTab';
import CustomizeTab from './editor/CustomizeTab';

interface EditorPanelProps {
  activeTab: TabState;
  setActiveTab: (tab: TabState) => void;
  panelWidth: number | string;
  onImport?: () => void;
  onNewDoc?: () => boolean;
  onCreateGuide?: () => void;
  onOpenEditor?: () => void;
}

const EditorPanel: React.FC<EditorPanelProps> = ({ 
  activeTab, 
  setActiveTab, 
  panelWidth,
  onImport,
  onNewDoc,
  onCreateGuide,
  onOpenEditor
}) => {
  const { 
    markdown, notes, history, saveVersion, createVersion, user, currentSessionId, activeHistoryId,
    loadFromHistory, removeFromHistory
  } = useStore();

  const [limitError, setLimitError] = useState<string | null>(null);

  const activeVersion = useMemo(() => 
    history.find(h => h.id === activeHistoryId), 
    [history, activeHistoryId]
  );

  const currentSnapshots = useMemo(() => 
    history.filter(h => h.sessionId === currentSessionId).sort((a, b) => b.version - a.version),
    [history, currentSessionId]
  );

  const wordCount = useMemo(() => {
    return markdown.trim() ? markdown.trim().split(/\s+/).length : 0;
  }, [markdown]);

  const groupedHistoryCount = useMemo(() => {
    const sessions = new Set(history.map(h => h.sessionId));
    return sessions.size;
  }, [history]);

  const isOverLimit = markdown.length > user.tier.charLimit;
  const isNotesAtLimit = notes.length >= user.tier.maxNotes;
  const isDocsAtLimit = groupedHistoryCount >= user.tier.maxDocs;
  const currentDocVersions = history.filter(h => h.sessionId === currentSessionId).length;
  const isVersionsAtLimit = currentDocVersions >= user.tier.maxVersionsPerDoc;

  const handleCreateVersion = () => {
    const success = createVersion();
    if (!success) setLimitError(`Snapshot limit reached for this project (${user.tier.maxVersionsPerDoc}).`);
  };

  const handleEditIdentity = () => {
    setActiveTab('customize');
  };

  useEffect(() => {
    if (limitError) {
      const timer = setTimeout(() => setLimitError(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [limitError]);

  return (
    <div className="flex h-full flex-col bg-white border-r border-slate-200 min-h-0 shadow-inner" style={{ width: typeof panelWidth === 'number' ? `${panelWidth}px` : panelWidth }}>
      <div className="h-14 border-b border-slate-200 flex items-center px-6 shrink-0 bg-white gap-4 relative">
        {activeTab === 'library' || activeTab === 'customize' || activeTab === 'history' ? (
           <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-800 whitespace-nowrap">
             {activeTab === 'library' ? 'Project Library' : 
              activeTab === 'history' ? 'Snapshots' : 'Document Customize'}
           </h2>
        ) : (
          <div className="flex-1 flex items-center min-w-0">
             <div className="flex-1 flex flex-col justify-center min-w-0 gap-1">
                <div className="flex items-center gap-2 min-w-0">
                   <span className="text-[11px] font-black uppercase tracking-tighter text-slate-900 truncate">
                     {activeVersion?.title || 'Untitled Project'}
                   </span>
                   <ChevronRight size={10} className="text-slate-300 shrink-0" />
                   <div className="flex items-center gap-1 shrink-0 px-1.5 py-0.5 rounded text-[8px] font-bold text-white uppercase tracking-widest bg-brand-orange">
                     V{activeVersion?.version || 1}
                   </div>
                   <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[10px] font-bold text-brand-orange truncate">
                      {activeVersion?.versionName || 'Original'}
                    </span>

                   </div>
                </div>
                <span className="text-[9px] font-medium italic text-slate-400 truncate leading-tight">
                  {activeVersion?.description || activeVersion?.projectDescription || 'Master the Studio with this interactive walkthrough.'}
                </span>
             </div>
          </div>
        )}
        
        <div className="shrink-0 flex items-center gap-1">
          {(activeTab === 'edit' || activeTab === 'draft') && (
            <div className="flex items-center gap-2">
              <button 
                 onClick={handleEditIdentity}
                 className="p-2 text-slate-300 hover:text-brand-orange hover:bg-slate-50 rounded-xl transition-all"
                 title="Edit Identity & Configs"
               >
                 <Edit3 size={18} />
               </button>
            </div>
          )}
        </div>
      </div>

      {limitError && (
        <div className="bg-brand-orange/10 border-b border-brand-orange/20 p-3 flex items-center gap-2 animate-in slide-in-from-top duration-300">
          <Info size={14} className="text-brand-orange" />
          <span className="text-[9px] font-black uppercase tracking-widest text-brand-orange">{limitError}</span>
        </div>
      )}

      <div className="flex-1 overflow-y-auto min-h-0 bg-white flex flex-col">
        {activeTab === 'edit' && <MarkdownTab />}
        {activeTab === 'draft' && <NotesTab onLimitError={setLimitError} />}
        {activeTab === 'history' && (
          <div className="flex-1 p-6 space-y-4 bg-slate-50/50">
             {currentSnapshots.map(snap => (
                <div 
                  key={snap.id} 
                  className={`p-5 rounded-xl border transition-all cursor-pointer group ${snap.id === activeHistoryId ? 'bg-white border-brand-orange shadow-xl ring-4 ring-brand-orange/5' : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'}`}
                  onClick={() => loadFromHistory(snap.id)}
                >
                 <div className="flex items-center justify-between mb-2">
                   <div className="flex items-center gap-2">
                     <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Snapshot V{snap.version}</span>
                     {snap.id === activeHistoryId && <span className="text-[8px] bg-brand-orange text-white px-2 py-0.5 rounded font-black uppercase">Current</span>}
                   </div>
                   <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                     <button onClick={(e) => { e.stopPropagation(); removeFromHistory(snap.id); }} className="p-1.5 text-slate-300 hover:text-red-500 transition-all"><Trash2 size={14} /></button>
                   </div>
                 </div>
                 <h4 className="text-xs font-black uppercase text-slate-800 mb-1">{snap.versionName || 'Original'}</h4>
                 <p className="text-[9px] font-medium italic text-slate-500 mb-3">{snap.description || 'No notes added.'}</p>
                 <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                   <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{new Date(snap.createdAt).toLocaleString()}</span>
                   <ChevronRight size={14} className="text-slate-300" />
                 </div>
               </div>
             ))}
             {currentSnapshots.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-slate-300 gap-3 text-center">
                  <History size={40} strokeWidth={1} />
                  <p className="text-[9px] font-black uppercase tracking-widest">No versions recorded</p>
                </div>
             )}
          </div>
        )}
        {activeTab === 'library' && (
          <LibraryTab 
            onOpenEditor={() => { if (onOpenEditor) onOpenEditor(); }} 
            onImport={() => { if (onImport) onImport(); }}
            onNewDoc={() => onNewDoc ? onNewDoc() : false}
            onCreateGuide={() => { if (onCreateGuide) onCreateGuide(); }}
          />
        )}
        {activeTab === 'customize' && <CustomizeTab />}
      </div>

    </div>
  );
};

export default EditorPanel;
