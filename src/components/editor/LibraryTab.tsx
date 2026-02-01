
import React, { useState, useMemo } from 'react';
import { Library, ChevronDown, Trash2, Plus, Upload, Sparkles, FileText, ChevronRight } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { HistoryItem } from '../../types';

interface HistoryGroup {
  sessionId: string;
  items: HistoryItem[];
  latestTitle: string;
  latestDate: number;
}

interface LibraryTabProps {
  onOpenEditor: () => void;
  onImport: () => void;
  onNewDoc: () => boolean;
  onCreateGuide: () => void;
}

const LibraryTab: React.FC<LibraryTabProps> = ({ onOpenEditor, onImport, onNewDoc, onCreateGuide }) => {
  const { history, currentSessionId, activeHistoryId, loadFromHistory, removeFromHistory, user } = useStore();
  const [expandedSessions, setExpandedSessions] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');

  const groupedHistory = useMemo(() => {
    const groups: Record<string, HistoryGroup> = {};
    history.forEach(item => {
      if (!groups[item.sessionId]) {
        groups[item.sessionId] = { 
          sessionId: item.sessionId, 
          items: [], 
          latestTitle: item.title, 
          latestDate: item.createdAt 
        };
      }
      groups[item.sessionId].items.push(item);
      if (item.createdAt > groups[item.sessionId].latestDate) {
        groups[item.sessionId].latestDate = item.createdAt;
        groups[item.sessionId].latestTitle = item.title;
      }
    });
    return Object.values(groups).sort((a, b) => b.latestDate - a.latestDate);
  }, [history]);

  const filteredHistory = useMemo(() => {
    if (!searchTerm.trim()) return groupedHistory;
    const lower = searchTerm.toLowerCase();
    
    return groupedHistory.map(group => {
       // Check if group title matches
       const groupTitleMatch = group.latestTitle.toLowerCase().includes(lower);
       
       // Filter items that match search
       const matchingItems = group.items.filter(item => 
           (item.title && item.title.toLowerCase().includes(lower)) ||
           (item.versionName && item.versionName.toLowerCase().includes(lower)) ||
           (item.description && item.description.toLowerCase().includes(lower))
       );

       // If group matches, keep all items (or still filter? explicit request: "search through doc versions"). 
       // If I filter items, I lose context if I just want to find the doc.
       // Let's keep items if group matches OR items match.
       if (groupTitleMatch) return { ...group, items: group.items }; // Keep original items if title match? Or filtering helps drill down.
       
       if (matchingItems.length > 0) {
           return { ...group, items: matchingItems };
       }
       return null;
    }).filter(g => g !== null) as HistoryGroup[];
  }, [groupedHistory, searchTerm]);

  // Auto-expand if searching
  React.useEffect(() => {
      if (searchTerm.trim()) {
          const allIds = new Set(filteredHistory.map(g => g.sessionId));
          setExpandedSessions(allIds);
      }
  }, [searchTerm, filteredHistory]);

  const toggleSession = (sessionId: string) => {
    const next = new Set(expandedSessions);
    if (next.has(sessionId)) next.delete(sessionId); else next.add(sessionId);
    setExpandedSessions(next);
  };

  const isDocsAtLimit = groupedHistory.length >= user.tier.maxDocs;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-surface">
      {/* Search Header */}
      <div className="p-4 border-b border-border bg-white/50 backdrop-blur-sm sticky top-0 z-20">
          <div className="relative group">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand transition-colors">
                  <Library size={16} />
              </div>
              <input 
                  type="text" 
                  placeholder="Seach Library..." 
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 pl-10 pr-4 py-2.5 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-brand/10 focus:border-brand transition-all placeholder:text-slate-400 text-foreground"
              />
          </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {filteredHistory.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-10 space-y-4 opacity-60">
            {searchTerm ? (
                <div className="space-y-1">
                    <p className="text-xs text-slate-400">No matches found for "{searchTerm}"</p>
                    <button onClick={() => setSearchTerm('')} className="text-[10px] font-bold text-brand hover:underline">Clear Search</button>
                </div>
            ) : (
                <>
                    <div className="w-16 h-16 bg-sidebar rounded-2xl flex items-center justify-center text-slate-300">
                    <Library size={32} strokeWidth={1.5} />
                    </div>
                    <div className="space-y-1">
                    <h3 className="text-sm font-medium text-foreground">Library Empty</h3>
                    <p className="text-xs text-slate-400">Start a new project to see your library grow.</p>
                    </div>
                </>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredHistory.map((group) => {
              const isExpanded = expandedSessions.has(group.sessionId);
              const isActive = group.sessionId === currentSessionId;
              
              return (
                <div key={group.sessionId} className={`bg-white border border-slate-300 rounded-xl overflow-hidden transition-all duration-300 ${isActive ? 'border-brand/40 shadow-soft-sm' : 'hover:border-black border-border hover:shadow-sm'}`}>
                  <div 
                    className="p-4 flex items-center justify-between cursor-pointer group" 
                    onClick={() => toggleSession(group.sessionId)}
                  >
                    <div className="flex flex-col gap-1 pr-4 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className={`text-sm font-serif font-medium ${isActive ? 'text-brand' : 'text-foreground'} line-clamp-1`}>{group.latestTitle}</h4>
                        {isActive && <div className="w-1.5 h-1.5 rounded-full bg-brand" />}
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {new Date(group.latestDate).toLocaleDateString()} • {group.items.length} Version{group.items.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={(e) => { e.stopPropagation(); loadFromHistory(group.items[0].id); onOpenEditor(); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-brand/10 text-brand rounded-lg text-[10px] font-bold hover:bg-brand hover:text-white transition-all"
                      >
                        OPEN
                      </button>
                      <button className="p-1 text-slate-300 hover:text-foreground transition-colors">
                        <ChevronDown size={14} className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                  </div>
                  
                  {isExpanded && (
                    <div className="bg-slate-50/50 border-t border-slate-100">
                      {group.items.sort((a, b) => b.version - a.version).map((item) => (
                        <div 
                          key={item.id} 
                          className={`px-5 py-3 flex items-center justify-between hover:bg-white cursor-pointer group/snap border-b last:border-0 border-slate-50 transition-colors ${item.id === activeHistoryId ? 'bg-brand/5' : ''}`} 
                          onClick={() => { loadFromHistory(item.id); onOpenEditor(); }}
                        >
                          <div className="flex-1 min-w-0 pr-4">
                             <div className="flex items-center gap-2 mb-0.5">
                               <span className="text-[10px] font-bold text-slate-500">v{item.version}</span>
                               <span className="text-[10px] text-slate-300">•</span>
                               <span className="text-[10px] text-slate-400">{new Date(item.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                             </div>
                             <p className="text-xs text-foreground truncate font-medium">
                               {item.versionName || item.description || "Snapshot"}
                             </p>
                          </div>
                          
                          <div className="flex items-center gap-1 opacity-0 group-hover/snap:opacity-100 transition-opacity">
                            <button onClick={(e) => { e.stopPropagation(); removeFromHistory(item.id); }} className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
                              <Trash2 size={12} />
                            </button>
                            <ChevronRight size={14} className="text-slate-300" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="shrink-0 p-4 bg-surface border-t border-border space-y-3 z-10">
        <button 
          onClick={onNewDoc} 
          disabled={isDocsAtLimit}
          className={`w-full h-10 flex items-center justify-center gap-2 rounded-xl text-xs font-bold transition-all shadow-sm ${isDocsAtLimit ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-brand text-white hover:bg-brand/90 hover:shadow-md'}`}
        >
           <Plus size={16} /> Create New Project
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={onImport} 
            disabled={isDocsAtLimit}
            className={`h-9 flex items-center justify-center gap-2 rounded-xl border text-[10px] font-bold transition-all ${isDocsAtLimit ? 'bg-slate-50 text-slate-300 border-transparent' : 'bg-white border-border text-slate-600 hover:text-foreground hover:bg-black/5 hover:border-slate-300'}`}
          >
            <Upload size={14} /> Import
          </button>
          <button 
            onClick={onCreateGuide} 
            disabled={isDocsAtLimit}
            className={`h-9 flex items-center justify-center gap-2 rounded-xl border hover:bg-black/5 text-[10px] font-bold transition-all ${isDocsAtLimit ? 'bg-slate-50 text-slate-300 border-transparent' : 'bg-white border-border text-slate-600 hover:text-brand hover:border-brand/20'}`}
          >
            <Sparkles size={14} /> Interactive Guide
          </button>
        </div>
      </div>
    </div>
  );
};

export default LibraryTab;
