
import React, { useRef, useState, useEffect } from 'react';
import { 
  FileText, Settings2, Download, 
  Printer, FileCode, Hash, StickyNote, History,
  Save, GitBranch, Sidebar as SidebarIcon, Columns, Monitor
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { TabState } from '../types';

interface SidebarProps {
  activeTab: TabState;
  setActiveTab: (tab: TabState) => void;
  onCreateGuide: () => void;
  handleExport: (format: 'pdf' | 'docx' | 'html' | 'md' | 'txt') => void;
  onImport: () => void;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ActionIcon: React.FC<{ icon: any; active?: boolean; onClick: () => void; label: string; badge?: boolean }> = ({ icon: Icon, active, onClick, label, badge }) => (
  <button onClick={onClick} className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all group ${active ? 'text-brand-orange bg-brand-orange/10' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}>
    <Icon size={22} strokeWidth={active ? 2.5 : 1.5} />
    {active && <div className="absolute left-0 w-[3px] h-6 bg-brand-orange rounded-r-full" />}
    {badge && <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-brand-orange rounded-full border border-white" />}
    <div className="absolute left-full ml-3 px-2 py-1 bg-slate-800 text-white text-[10px] font-bold rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap uppercase tracking-widest z-[60] shadow-xl">{label}</div>
  </button>
);

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, handleExport }) => {
  const { createVersion, saveVersion, history, currentSessionId, user, viewMode, setViewMode } = useStore();
  const currentDocVersions = history.filter(h => h.sessionId === currentSessionId).length;
  const isVersionsAtLimit = currentDocVersions >= user.tier.maxVersionsPerDoc;

  const [isExportOpen, setIsExportOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) setIsExportOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <aside className="shrink-0 bg-surface border-r border-slate-200 flex flex-col items-center py-2 gap-2 z-40 px-1">
      <div className="w-full flex flex-col">
        <ActionIcon icon={FileText} active={activeTab === 'edit'} onClick={() => setActiveTab('edit')} label="Editor" />
        <ActionIcon icon={StickyNote} active={activeTab === 'draft'} onClick={() => setActiveTab('draft')} label="Notes" />
        <ActionIcon icon={Settings2} active={activeTab === 'customize'} onClick={() => setActiveTab('customize')} label="Customize" />
        <ActionIcon icon={History} active={activeTab === 'history'} onClick={() => setActiveTab('history')} label="Snapshots" />
      </div>

      <div className="flex-1" />

      <div className="w-full flex flex-col">
        <div className="relative mb-2 flex flex-col gap-1 items-center border-b border-slate-200 pb-2">
           <ActionIcon icon={SidebarIcon} active={viewMode === 'editor'} onClick={() => setViewMode('editor')} label="Editor Mode" />
           <ActionIcon icon={Columns} active={viewMode === 'mixed'} onClick={() => setViewMode('mixed')} label="Split View" />
           <ActionIcon icon={Monitor} active={viewMode === 'preview'} onClick={() => setViewMode('preview')} label="Preview Mode" />
        </div>

        <div className="relative" ref={exportMenuRef}>
         <ActionIcon icon={Save} onClick={saveVersion} label="Save Progress" />
         <ActionIcon
            icon={GitBranch}
            onClick={() => createVersion()}
            label={isVersionsAtLimit ? "Limit Reached" : "Capture Snapshot"}
         />
          <ActionIcon icon={Download} onClick={() => setIsExportOpen(!isExportOpen)} label="Export Output" active={isExportOpen} />
          {isExportOpen && (
            <div className="absolute left-full bottom-0 mb-[-4px] ml-3 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-[70] animate-in fade-in slide-in-from-left-2 duration-200">
              <div className="px-3 py-2 border-b border-slate-100 mb-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Document Export</span></div>
              <button onClick={() => handleExport('pdf')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 text-left transition-all group">
                <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center"><Printer size={16} /></div>
                <div className="flex flex-col"><span className="text-xs font-black uppercase text-slate-800 tracking-tighter">PDF Document</span></div>
              </button>
              <button onClick={() => handleExport('docx')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 text-left transition-all group">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center"><FileText size={16} /></div>
                <div className="flex flex-col"><span className="text-xs font-black uppercase text-slate-800 tracking-tighter">Word Doc</span></div>
              </button>
              <button onClick={() => handleExport('html')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 text-left transition-all group">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center"><FileCode size={16} /></div>
                <div className="flex flex-col"><span className="text-xs font-black uppercase text-slate-800 tracking-tighter">HTML Web</span></div>
              </button>
              <button onClick={() => handleExport('md')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 text-left transition-all group">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center"><Hash size={16} /></div>
                <div className="flex flex-col"><span className="text-xs font-black uppercase text-slate-800 tracking-tighter">Markdown</span></div>
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
export default Sidebar;
