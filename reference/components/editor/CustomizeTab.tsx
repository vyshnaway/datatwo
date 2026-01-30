
import React, { useState, useMemo } from 'react';
import { useStore } from '../../store/useStore';
import { THEMES, THEME_CONFIGS, PAGE_SIZES } from '../../constants';
import { PageSize, ThemeType } from '../../types';
import { ExternalLink, Cpu, Link2, Globe, FileStack, Palette, Settings, Check, Info } from 'lucide-react';

type SubTab = 'configs' | 'template' | 'aesthetic';

const CustomizeTab: React.FC = () => {
  const { 
    theme, setTheme, themeOptions, setThemeOptions, pageSize, setPageSize, 
    history, activeHistoryId, updateActiveMetadata, updateProjectMetadata
  } = useStore();
  
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('configs');

  const activeVersion = useMemo(() => 
    history.find(h => h.id === activeHistoryId), 
    [history, activeHistoryId]
  );

  const externalResources = [
    { name: 'Inter Typeface', provider: 'Google Fonts', url: 'https://fonts.google.com/specimen/Inter' },
    { name: 'Highlight.js', provider: 'CDNJS', url: 'https://cdnjs.com/libraries/highlight.js' },
    { name: 'html2pdf.js', provider: 'Cloudflare', url: 'https://cdnjs.com/libraries/html2pdf.js' }
  ];

  const renderConfigs = () => (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="space-y-6">
        <label className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] flex items-center gap-2">
          <Settings size={12} /> PROJECT IDENTITY
        </label>
        
        <div className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[8px] font-black uppercase text-slate-400 tracking-widest block ml-1">Document Title</label>
            <input 
              type="text" 
              value={activeVersion?.title || ''} 
              onChange={(e) => updateProjectMetadata({ title: e.target.value })}
              placeholder="e.g. Q4 Growth Specification"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 outline-none focus:border-blue-500 focus:bg-white transition-all"
            />
          </div>

          <div className="space-y-1.5">
             <label className="text-[8px] font-black uppercase text-slate-400 tracking-widest block ml-1">Document Description</label>
             <textarea 
               value={activeVersion?.projectDescription || ''} 
               onChange={(e) => updateProjectMetadata({ projectDescription: e.target.value })}
               placeholder="Broad project goals..."
               rows={2}
               className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium italic text-slate-600 outline-none focus:border-blue-500 focus:bg-white transition-all resize-none"
             />
          </div>

          <div className="pt-4 border-t border-slate-100">
            <label className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] flex items-center gap-2 mb-4">
              <Info size={12} /> VERSION METADATA
            </label>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                    <label className="text-[8px] font-black uppercase text-slate-400 tracking-widest block ml-1">Version Title</label>
                    <input 
                      type="text" 
                      value={activeVersion?.versionName || ''} 
                      onChange={(e) => updateActiveMetadata({ versionName: e.target.value })}
                      placeholder="e.g. Final Draft"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-blue-600 outline-none focus:border-blue-500 focus:bg-white transition-all"
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[8px] font-black uppercase text-slate-400 tracking-widest block ml-1">Page Format</label>
                    <select 
                      value={pageSize} 
                      onChange={e => setPageSize(e.target.value as PageSize)} 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:border-blue-500 transition-all"
                    >
                      {Object.entries(PAGE_SIZES).map(([id, p]) => (<option key={id} value={id}>{p.label}</option>))}
                    </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[8px] font-black uppercase text-slate-400 tracking-widest block ml-1">Version Description</label>
                <textarea 
                  value={activeVersion?.description || ''} 
                  onChange={(e) => updateActiveMetadata({ description: e.target.value })}
                  placeholder="Snapshot specific notes..."
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium italic text-slate-600 outline-none focus:border-blue-500 focus:bg-white transition-all resize-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-8 border-t border-slate-100 space-y-4">
        <label className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] flex items-center gap-2">
          <Link2 size={12} /> RESOURCE REPOSITORY
        </label>
        <div className="space-y-2">
          <input 
            type="text" 
            value={activeVersion?.assetSourceUrl || ''} 
            onChange={(e) => updateActiveMetadata({ assetSourceUrl: e.target.value })}
            placeholder="e.g. https://github.com/user/assets"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:border-blue-500 focus:bg-white transition-all"
          />
          <p className="text-[8px] font-medium italic text-slate-400 leading-relaxed uppercase tracking-tighter ml-1">
            Link external image or font assets for absolute path persistence.
          </p>
        </div>
      </div>
    </div>
  );

  const renderTemplate = () => (
    <div className="space-y-6 animate-in fade-in duration-300">
      <label className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] flex items-center gap-2">
        <FileStack size={12} /> SELECT VISUAL ENGINE
      </label>
      <div className="grid grid-cols-1 gap-4">
        {Object.entries(THEMES).map(([id, t]) => {
          const isSelected = theme === id;
          return (
            <button 
              key={id}
              onClick={() => setTheme(id as ThemeType)}
              className={`text-left p-6 rounded-[1.5rem] border transition-all relative overflow-hidden group ${isSelected ? 'border-blue-500 bg-blue-50 ring-4 ring-blue-500/5' : 'border-slate-200 bg-white hover:border-slate-300'}`}
            >
               {isSelected && <Check size={16} className="absolute top-4 right-4 text-blue-600" />}
               <h4 className={`text-sm font-black uppercase tracking-tight mb-1 ${isSelected ? 'text-blue-900' : 'text-slate-900'}`}>{t.label}</h4>
               <p className={`text-[10px] font-medium leading-relaxed ${isSelected ? 'text-blue-600' : 'text-slate-500'}`}>{t.description}</p>
               <div className={`mt-4 h-1.5 w-12 rounded-full transition-all ${isSelected ? 'bg-blue-600' : 'bg-slate-100 group-hover:w-16 group-hover:bg-slate-200'}`} />
            </button>
          );
        })}
      </div>
      <div className="pt-8 border-t border-slate-100">
        <p className="text-[8px] font-bold uppercase text-slate-300 tracking-[0.2em] text-center">Engine v1.0.4-stable</p>
      </div>
    </div>
  );

  const renderAesthetic = () => (
    <div className="space-y-8 animate-in fade-in duration-300">
      <label className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] flex items-center gap-2">
        <Palette size={12} /> STYLE REFINEMENT
      </label>
      
      <div className="space-y-6">
        {THEME_CONFIGS[theme].options.map(opt => (
          <div key={opt.id} className="space-y-2">
            <label className="text-[8px] font-black uppercase text-slate-400 tracking-widest ml-1">{opt.label}</label>
            {opt.type === 'select' ? (
              <select 
                value={String(themeOptions[opt.id] || '')} 
                onChange={e => setThemeOptions({ [opt.id]: e.target.value })} 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold appearance-none outline-none focus:border-blue-500"
              >
                {opt.values?.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}
              </select>
            ) : (
              <button 
                onClick={() => setThemeOptions({ [opt.id]: !themeOptions[opt.id] })} 
                className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${themeOptions[opt.id] ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-200'}`}
              >
                <span className="text-xs font-bold">{opt.label}</span>
                <div className={`w-10 h-5 rounded-full relative transition-colors ${themeOptions[opt.id] ? 'bg-blue-600' : 'bg-slate-300'}`}>
                  <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all shadow-sm ${themeOptions[opt.id] ? 'right-1' : 'left-1'}`} />
                </div>
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="pt-12 border-t border-slate-100 space-y-4">
         <div className="flex items-center gap-2">
           <Cpu size={12} className="text-slate-400" />
           <label className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em]">EXTERNAL RESOURCES</label>
         </div>
         <div className="grid grid-cols-1 gap-2">
           {externalResources.map((res) => (
             <a 
               key={res.name} 
               href={res.url} 
               target="_blank" 
               rel="noopener noreferrer" 
               className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:bg-white group transition-all"
             >
               <div className="flex flex-col">
                 <span className="text-[10px] font-black uppercase text-slate-800 tracking-tight">{res.name}</span>
                 <span className="text-[8px] font-bold uppercase text-slate-400 tracking-widest">{res.provider}</span>
               </div>
               <ExternalLink size={12} className="text-slate-300 group-hover:text-blue-500 transition-colors" />
             </a>
           ))}
         </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="h-12 flex bg-slate-50 border-b border-slate-200 shrink-0 p-1">
        {(['configs', 'template', 'aesthetic'] as SubTab[]).map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveSubTab(tab)} 
            className={`flex-1 flex items-center justify-center rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${activeSubTab === tab ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
          >
            {tab}
          </button>
        ))}
      </div>
      
      <div className="flex-1 overflow-y-auto p-8 pb-24">
        {activeSubTab === 'configs' && renderConfigs()}
        {activeSubTab === 'template' && renderTemplate()}
        {activeSubTab === 'aesthetic' && renderAesthetic()}
      </div>
    </div>
  );
};

export default CustomizeTab;
