import React, { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { TabState } from '../types';

interface StatusBarProps {
  activeTab: TabState;
}

const StatusBar: React.FC<StatusBarProps> = ({ activeTab }) => {
  const { 
    markdown, notes, history, user, currentSessionId
  } = useStore();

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

  return (
    <div className="h-8 px-4 border-t border-slate-200 bg-white flex items-center justify-between shrink-0 z-50 relative shadow-sm">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
          <span className={`text-[9px] font-black uppercase tracking-widest whitespace-nowrap ${isOverLimit ? 'text-red-500' : 'text-slate-400'}`}>
            {wordCount.toLocaleString()} words / {markdown.length.toLocaleString()} chars
          </span>
          <span className={`text-[9px] font-black uppercase tracking-widest whitespace-nowrap ${isDocsAtLimit ? 'text-brand-orange' : 'text-slate-400'}`}>
            {groupedHistoryCount} / {user.tier.maxDocs} docs
          </span>
          <span className={`text-[9px] font-black uppercase tracking-widest whitespace-nowrap ${isVersionsAtLimit ? 'text-purple-600' : 'text-slate-400'}`}>
             {activeTab === 'edit' || activeTab === 'history' ? `${currentDocVersions} / ${user.tier.maxVersionsPerDoc} vers` : ''}
          </span>
          <span className={`text-[9px] font-black uppercase tracking-widest whitespace-nowrap ${isNotesAtLimit ? 'text-emerald-600' : 'text-slate-400'}`}>
             {activeTab === 'draft' ? `${notes.length} / ${user.tier.maxNotes} notes` : ''}
          </span>
        </div>
        <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Dexto Engine v1.1</span>
        </div>
    </div>
  );
};

export default StatusBar;
