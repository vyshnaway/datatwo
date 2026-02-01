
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
import TOCTab from './editor/TOCTab';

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
    <div className="flex h-full flex-col bg-surface border-l border-border min-h-0 shadow-[20px_0_50px_rgba(0,0,0,0.02)] z-10" style={{ width: typeof panelWidth === 'number' ? `${panelWidth}px` : panelWidth }}>
      {/* Header */}
      {/* Header */}
      {activeTab !== 'library' && (
        <div className="h-16 border-b border-border flex items-center px-6 shrink-0 bg-surface/80 backdrop-blur-sm gap-4 relative z-20">
          {(activeTab === 'customize' || activeTab === 'history') ? (
             <h2 className="text-xs font-serif italic text-slate-500 tracking-wide">
               {activeTab === 'history' ? 'Version History' : 'Page Configuration'}
             </h2>
          ) : (
            <div className="flex-1 flex items-center min-w-0">
               <div className="flex-1 flex flex-col justify-center min-w-0 gap-0.5">
                  <div className="flex items-center gap-3 min-w-0">
                     <span className="text-sm font-serif font-medium text-foreground truncate">
                       {activeVersion?.title || 'Untitled Project'}
                     </span>
                     <span className="px-2 py-0.5 rounded-full bg-sidebar border border-border text-[10px] font-medium text-slate-500">
                       v{activeVersion?.version || 1}
                     </span>
                  </div>
                  <span className="text-[11px] text-slate-400 truncate font-light">
                    {activeVersion?.versionName || 'Snapshot'}
                  </span>
               </div>
            </div>
          )}
          
          <div className="shrink-0 flex items-center gap-1">
            {(activeTab === 'edit' || activeTab === 'draft') && (
              <div className="flex items-center gap-2">
                <button 
                   onClick={handleEditIdentity}
                   className="p-2 text-slate-400 hover:text-foreground hover:bg-sidebar rounded-full transition-all"
                   title="Edit Metadata"
                 >
                   <Edit3 size={16} />
                 </button>
              </div>
            )}
          </div>
        </div>
      )}

      {limitError && (
        <div className="bg-brand/10 border-b border-brand/20 p-4 flex items-center gap-3 animate-in slide-in-from-top duration-300">
          <Info size={16} className="text-brand" />
          <span className="text-sm font-medium text-brand">{limitError}</span>
        </div>
      )}

      <div className="flex-1 overflow-y-auto min-h-0 bg-surface flex flex-col">
        {activeTab === 'edit' && <MarkdownTab />}
        {activeTab === 'toc' && <TOCTab setActiveTab={setActiveTab} />}
        {activeTab === 'draft' && <NotesTab onLimitError={setLimitError} />}
        {activeTab === 'history' && (
          <div className="flex-1 p-6 space-y-4 bg-canvas/30">
             {currentSnapshots.map(snap => (
                <div 
                  key={snap.id} 
                  className={`p-5 rounded-xl border transition-all cursor-pointer group ${snap.id === activeHistoryId ? 'bg-white border-brand shadow-soft-sm ring-1 ring-brand/10' : 'bg-white border-border hover:border-slate-300 shadow-sm'}`}
                  onClick={() => loadFromHistory(snap.id)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-400">Ver {snap.version}</span>
                      {snap.id === activeHistoryId && <span className="w-1.5 h-1.5 rounded-full bg-brand"></span>}
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => { e.stopPropagation(); removeFromHistory(snap.id); }} className="p-1.5 text-slate-300 hover:text-red-500 transition-all"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <h4 className="text-sm font-serif text-foreground mb-1">{snap.versionName || 'Snapshot'}</h4>
                  <p className="text-[11px] text-slate-500 mb-3 line-clamp-2">{snap.description || 'No notes added.'}</p>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                    <span className="text-[10px] text-slate-400">{new Date(snap.createdAt).toLocaleString()}</span>
                    <History size={12} className="text-slate-300" />
                  </div>
                </div>
             ))}
             {currentSnapshots.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-slate-300 gap-3 text-center">
                  <History size={40} strokeWidth={1} />
                  <p className="text-xs font-medium uppercase tracking-widest">No history yet</p>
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
