
import React, { useRef, useState, useEffect } from 'react';
import { 
  FileText, Settings2, Download, 
  Printer, FileCode, Hash, StickyNote, History,
  Save, GitBranch, Eye, EyeOff, List, Link as LinkIcon, Unlink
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
const ActionIcon: React.FC<{ icon: any; active?: boolean; onClick: () => void; label: string; badge?: boolean; disabled?: boolean }> = ({ icon: Icon, active, onClick, label, badge, disabled }) => (
  <button 
    onClick={disabled ? undefined : onClick} 
    className={`relative group w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-300 ${
        disabled ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'
    } ${
        active 
        ? 'bg-white shadow-soft-sm text-foreground scale-100 ring-1 ring-black/5' 
        : !disabled ? 'text-slate-500 hover:text-foreground hover:bg-black/5' : 'text-slate-500'
    }`}
  >
    <Icon size={20} className="transition-transform duration-300" strokeWidth={active ? 2 : 1.5} />
    
    {badge && <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-brand rounded-full border border-white" />}
    
    {!disabled && (
        <div className="absolute left-full ml-3 px-3 py-1.5 bg-slate-900 text-white text-[11px] font-medium rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all translate-x-1 group-hover:translate-x-0 whitespace-nowrap shadow-xl z-[999]">
            {label}
            <div className="absolute left-0 top-1/2 -ml-1 -mt-1 w-2 h-2 bg-slate-900 rotate-45" />
        </div>
    )}
  </button>
);

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, handleExport }) => {
  const { createVersion, saveVersion, history, currentSessionId, user, viewMode, setViewMode, scrollSync, setScrollSync } = useStore();
  const currentDocVersions = history.filter(h => h.sessionId === currentSessionId).length;
  const isVersionsAtLimit = currentDocVersions >= user.tier.maxVersionsPerDoc;

  const [isExportOpen, setIsExportOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  
  const isLibrary = activeTab === 'library';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) setIsExportOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <aside className="shrink-0 flex flex-col items-center py-4 gap-4 z-40 px-2 w-14 overflow-visible">
      <div className="w-full flex flex-col items-center gap-2">
        <ActionIcon icon={FileText} active={activeTab === 'edit'} onClick={() => setActiveTab('edit')} label="Editor" disabled={isLibrary} />
        <ActionIcon icon={List} active={activeTab === 'toc'} onClick={() => setActiveTab('toc')} label="Table of Contents" disabled={isLibrary} />
        <ActionIcon icon={StickyNote} active={activeTab === 'draft'} onClick={() => setActiveTab('draft')} label="Notes" disabled={isLibrary} />
        <ActionIcon icon={Settings2} active={activeTab === 'customize'} onClick={() => setActiveTab('customize')} label="Customize" disabled={isLibrary} />
        <ActionIcon icon={History} active={activeTab === 'history'} onClick={() => setActiveTab('history')} label="Snapshots" disabled={isLibrary} />
      </div>

      <div className="flex-1 w-px bg-linear-to-b from-transparent via-border to-transparent my-2 opacity-50" />

      <div className="w-full flex flex-col items-center gap-2">

        <div className="relative" ref={exportMenuRef}>
          <ActionIcon 
              icon={Save} 
              onClick={saveVersion} 
              label="Save Progress" 
              disabled={isLibrary} 
          />
          <ActionIcon
            icon={GitBranch}
            onClick={() => createVersion()}
            label={isVersionsAtLimit ? "Limit Reached" : "Capture Snapshot"}
            disabled={isLibrary}
          />
          <ActionIcon 
            icon={Download}
            onClick={() => setIsExportOpen(!isExportOpen)} 
            label="Export" 
            active={isExportOpen} 
            disabled={isLibrary} 
          />
          
          {isExportOpen && (
            <div className="absolute left-full bottom-0 ml-4 w-60 bg-surface rounded-2xl shadow-soft-xl border border-border p-3 z-[70] animate-in fade-in slide-in-from-left-2 duration-300">
              <div className="px-3 py-2 mb-2 border-b border-border">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Export Document</span>
              </div>
              <div className="grid gap-1">
                  <button onClick={() => handleExport('pdf')} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-sidebar text-left transition-all group">
                    <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0"><Printer size={16} /></div>
                    <div className="flex flex-col">
                        <span className="text-xs font-semibold text-foreground">PDF Document</span>
                        <span className="text-[9px] text-slate-400">High fidelity print</span>
                    </div>
                  </button>
                  <button onClick={() => handleExport('docx')} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-sidebar text-left transition-all group">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><FileText size={16} /></div>
                    <div className="flex flex-col">
                        <span className="text-xs font-semibold text-foreground">MS Word</span>
                        <span className="text-[9px] text-slate-400">Editable format</span>
                    </div>
                  </button>
                  <button onClick={() => handleExport('html')} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-sidebar text-left transition-all group">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0"><FileCode size={16} /></div>
                    <div className="flex flex-col">
                        <span className="text-xs font-semibold text-foreground">HTML File</span>
                        <span className="text-[9px] text-slate-400">Web ready</span>
                    </div>
                  </button>
                  <button onClick={() => handleExport('md')} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-sidebar text-left transition-all group">
                     <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0"><Hash size={16} /></div>
                     <div className="flex flex-col">
                        <span className="text-xs font-semibold text-foreground">Markdown</span>
                        <span className="text-[9px] text-slate-400">Raw content</span>
                    </div>
                  </button>
              </div>
            </div>
          )}
        </div>
        <div className="relative flex flex-col gap-2 items-center pt-2">
           <ActionIcon 
             icon={scrollSync ? LinkIcon : Unlink} 
             active={scrollSync} 
             onClick={() => setScrollSync(!scrollSync)} 
             label={scrollSync ? "Scroll Sync On" : "Scroll Sync Off"} 
           />
           <ActionIcon 
             icon={viewMode === 'mixed' ? Eye : EyeOff} 
             active={viewMode === 'mixed'} 
             onClick={() => setViewMode(viewMode === 'mixed' ? 'editor' : 'mixed')} 
             label={viewMode === 'mixed' ? "Hide Preview" : "Show Preview"} 
           />
        </div>
      </div>
    </aside>
  );
};
export default Sidebar;
