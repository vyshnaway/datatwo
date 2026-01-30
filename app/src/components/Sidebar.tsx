
import React, { useRef, useState, useEffect } from 'react';
import { 
  FileText, Settings2, Download, Info, Crown, 
  Printer, FileCode, Hash, StickyNote, Upload, History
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

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onCreateGuide, handleExport, onImport }) => {
  const [isExportOpen, setIsExportOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) setIsExportOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const ActionIcon: React.FC<{ icon: any; active?: boolean; onClick: () => void; label: string; badge?: boolean }> = ({ icon: Icon, active, onClick, label, badge }) => (
    <button onClick={onClick} className={`relative w-full aspect-square flex items-center justify-center transition-all group ${active ? 'text-blue-500 bg-slate-800' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'}`} title={label}>
      <Icon size={20} strokeWidth={active ? 2.5 : 1.5} />
      {active && <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-blue-500" />}
      {badge && <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-blue-500 rounded-full border border-slate-900" />}
      <div className="absolute left-full ml-3 px-2 py-1 bg-slate-800 text-white text-[10px] font-bold rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap uppercase tracking-widest z-[60] shadow-xl">{label}</div>
    </button>
  );

  return (
    <aside className="w-[48px] shrink-0 bg-slate-900 flex flex-col items-center z-50">
      <div className="w-full flex flex-col">
        <ActionIcon icon={FileText} active={activeTab === 'edit'} onClick={() => setActiveTab('edit')} label="Editor" />
        <ActionIcon icon={StickyNote} active={activeTab === 'draft'} onClick={() => setActiveTab('draft')} label="Journal" />
        <ActionIcon icon={Settings2} active={activeTab === 'customize'} onClick={() => setActiveTab('customize')} label="Customize" />
        <ActionIcon icon={History} active={activeTab === 'history'} onClick={() => setActiveTab('history')} label="Snapshots" />
      </div>

      <div className="flex-1" />

      <div className="w-full flex flex-col">
        <div className="relative" ref={exportMenuRef}>
          <ActionIcon icon={Download} onClick={() => setIsExportOpen(!isExportOpen)} label="Forge Output" active={isExportOpen} />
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
