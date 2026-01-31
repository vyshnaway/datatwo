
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

  const toggleSession = (sessionId: string) => {
    const next = new Set(expandedSessions);
    if (next.has(sessionId)) next.delete(sessionId); else next.add(sessionId);
    setExpandedSessions(next);
  };

  const isDocsAtLimit = groupedHistory.length >= user.tier.maxDocs;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-50/30">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mb-8 flex items-center justify-between">
{/* Title removed */}
        </div>

        {groupedHistory.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-20 space-y-6">
            <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center text-slate-200 shadow-sm border border-slate-100">
              <Library size={40} strokeWidth={1.5} />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Library Empty</h3>
              <p className="text-[10px] text-slate-400 font-bold max-w-[240px] leading-relaxed uppercase tracking-widest">Start a new project to see your library grow.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {groupedHistory.map((group) => {
              const isExpanded = expandedSessions.has(group.sessionId);
              const isActive = group.sessionId === currentSessionId;
              
              return (
                <div key={group.sessionId} className={`bg-white border rounded-2xl overflow-hidden transition-all shadow-sm ${isActive ? 'border-blue-300 ring-4 ring-blue-500/5' : 'border-slate-200 hover:border-slate-300'}`}>
                  <div 
                    className="p-6 flex items-center justify-between cursor-pointer group" 
                    onClick={() => toggleSession(group.sessionId)}
                  >
                    <div className="flex flex-col gap-1.5 pr-4 flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="text-xs font-black text-slate-900 uppercase tracking-tight line-clamp-1">{group.latestTitle}</h4>
                        {isActive && <span className="text-[8px] bg-[#2563eb] text-white px-2 py-0.5 rounded font-black tracking-widest uppercase">ACTIVE</span>}
                      </div>
                      <span className="text-[9px] text-slate-400 uppercase font-black tracking-widest">
                        {new Date(group.latestDate).toLocaleDateString()} • {group.items.length} Snapshots
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={(e) => { e.stopPropagation(); loadFromHistory(group.items[0].id); onOpenEditor(); }}
                        className="flex items-center gap-2 px-4 py-2 bg-[#2563eb] text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-700 active:scale-95 transition-all group/btn"
                      >
                        <FileText size={14} className="group-hover/btn:rotate-6 transition-transform" /> OPEN
                        <ChevronDown size={14} className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                  </div>
                  
                  {isExpanded && (
                    <div className="bg-slate-50/50 border-t border-slate-100 divide-y divide-slate-100">
                      {group.items.sort((a, b) => b.version - a.version).map((item) => (
                        <div 
                          key={item.id} 
                          className={`px-8 py-4 flex items-center justify-between hover:bg-white cursor-pointer group/snap ${item.id === activeHistoryId ? 'bg-blue-50/50 border-l-4 border-l-blue-500' : ''}`} 
                          onClick={() => { loadFromHistory(item.id); onOpenEditor(); }}
                        >
                          <div className="flex items-center gap-8 flex-1 min-w-0">
                            <div className="flex flex-col gap-0.5 shrink-0 w-24">
                              <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">SNAPSHOT {item.version}</span>
                              <span className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">{new Date(item.createdAt).toLocaleTimeString()}</span>
                            </div>
                            
                            <div className="flex-1 min-w-0">
                               <div className="flex flex-col">
                                 {item.versionName && (
                                   <span className="text-[10px] font-black uppercase tracking-tight text-blue-600 mb-0.5">
                                     {item.versionName}
                                   </span>
                                 )}
                                 <p className="text-[10px] font-medium italic text-slate-500 leading-snug truncate">
                                   {item.description || "No description provided."}
                                 </p>
                               </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3 ml-6">
                            <button onClick={(e) => { e.stopPropagation(); removeFromHistory(item.id); }} className="p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover/snap:opacity-100 transition-all hover:bg-red-50 rounded-xl">
                              <Trash2 size={16} />
                            </button>
                            <ChevronRight size={16} className="text-slate-200 group-hover/snap:text-blue-500 transition-colors" />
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

      <div className="shrink-0 p-5 bg-white border-t border-slate-100 shadow-[0_-10px_30px_rgba(0,0,0,0.03)] space-y-3">
        <button 
          onClick={onNewDoc} 
          disabled={isDocsAtLimit}
          className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all group shadow-xl active:scale-[0.98] ${isDocsAtLimit ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none border border-slate-200' : 'bg-[#0e1217] text-white hover:bg-black shadow-slate-200'}`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-transform ${isDocsAtLimit ? 'bg-slate-300 text-slate-50' : 'bg-[#2563eb] group-hover:scale-110'}`}>
            <Plus size={20} strokeWidth={3} />
          </div>
          <div className="flex flex-col items-start">
            <span className="text-xs font-black uppercase tracking-[0.2em]">CREATE NEW</span>
            <span className="text-[9px] font-bold uppercase tracking-widest opacity-60">NEW PROJECT SESSION</span>
          </div>
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={onImport} 
            disabled={isDocsAtLimit}
            className={`flex items-center gap-3 p-3 border transition-all group active:scale-[0.98] rounded-xl ${isDocsAtLimit ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-colors ${isDocsAtLimit ? 'bg-slate-100 text-slate-200 border-slate-200' : 'bg-emerald-50 text-emerald-600 border-emerald-100 group-hover:bg-emerald-100'}`}>
              <Upload size={16} />
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest">IMPORT</span>
          </button>
          <button 
            onClick={onCreateGuide} 
            disabled={isDocsAtLimit}
            className={`flex items-center gap-3 p-3 border transition-all group active:scale-[0.98] rounded-xl ${isDocsAtLimit ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-colors ${isDocsAtLimit ? 'bg-slate-100 text-slate-200 border-slate-200' : 'bg-purple-50 text-purple-600 border-purple-100 group-hover:bg-purple-100'}`}>
              <Sparkles size={16} />
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest">HELP</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default LibraryTab;
