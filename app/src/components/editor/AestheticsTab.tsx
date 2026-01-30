
import React, { useState, useMemo } from 'react';
import { useStore } from '../../store/useStore';
import { THEMES, THEME_CONFIGS, PAGE_SIZES } from '../../constants';
import { PageSize, ThemeType } from '../../types';
import { ExternalLink, Cpu, Link2, Globe } from 'lucide-react';

type SettingsSubTab = 'style' | 'theme';

const AestheticsTab: React.FC = () => {
  const { 
    theme, setTheme, themeOptions, setThemeOptions, pageSize, setPageSize, 
    history, activeHistoryId, updateActiveMetadata 
  } = useStore();
  const [settingsSubTab, setSettingsSubTab] = useState<SettingsSubTab>('style');

  const activeVersion = useMemo(() => 
    history.find(h => h.id === activeHistoryId), 
    [history, activeHistoryId]
  );

  const externalResources = [
    { name: 'Inter Typeface', provider: 'Google Fonts', url: 'https://fonts.google.com/specimen/Inter' },
    { name: 'Highlight.js', provider: 'CDNJS', url: 'https://cdnjs.com/libraries/highlight.js' },
    { name: 'html2pdf.js', provider: 'Cloudflare', url: 'https://cdnjs.com/libraries/html2pdf.js' },
    { name: 'Marked.js', provider: 'jsDelivr', url: 'https://www.jsdelivr.com/package/npm/marked' }
  ];

  return (
    <div className="flex flex-col h-full">
      <div className="h-12 flex bg-slate-50 border-b border-slate-200 shrink-0">
        <button 
          onClick={() => setSettingsSubTab('style')} 
          className={`flex-1 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest ${settingsSubTab === 'style' ? 'bg-white text-blue-600' : 'text-slate-400'}`}
        >
          Layout
        </button>
        <button 
          onClick={() => setSettingsSubTab('theme')} 
          className={`flex-1 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest ${settingsSubTab === 'theme' ? 'bg-white text-blue-600' : 'text-slate-400'}`}
        >
          Aesthetic
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-8 space-y-12 pb-20">
        {settingsSubTab === 'style' ? (
          <div className="space-y-6">
            <label className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em]">Format</label>
            <select 
              value={pageSize} 
              onChange={e => setPageSize(e.target.value as PageSize)} 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold appearance-none outline-none focus:border-blue-500"
            >
              {Object.entries(PAGE_SIZES).map(([id, p]) => (<option key={id} value={id}>{p.label}</option>))}
            </select>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-6">
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em]">Visual Engine</label>
              <select 
                value={theme} 
                onChange={e => setTheme(e.target.value as ThemeType)} 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold appearance-none outline-none focus:border-blue-500"
              >
                {Object.entries(THEMES).map(([id, t]) => (<option key={id} value={id}>{t.label}</option>))}
              </select>
              <div className="pt-8 border-t border-slate-100 space-y-6">
                {THEME_CONFIGS[theme].options.map(opt => (
                  <div key={opt.id} className="space-y-2">
                    <label className="text-[9px] font-black uppercase text-slate-400 tracking-widest">{opt.label}</label>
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
                        <div className={`w-8 h-4 rounded-full relative ${themeOptions[opt.id] ? 'bg-blue-600' : 'bg-slate-300'}`}>
                          <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${themeOptions[opt.id] ? 'right-0.5' : 'left-0.5'}`} />
                        </div>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* PROJECT ASSET CONFIGURATION */}
            <div className="pt-12 border-t border-slate-100 space-y-4">
              <div className="flex items-center gap-2">
                <Link2 size={12} className="text-slate-400" />
                <label className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em]">Project Assets</label>
              </div>
              <div className="space-y-2">
                <p className="text-[8px] font-bold uppercase text-slate-400 tracking-widest ml-1">Asset Source Link</p>
                <input 
                  type="text" 
                  value={activeVersion?.assetSourceUrl || ''} 
                  onChange={(e) => updateActiveMetadata({ assetSourceUrl: e.target.value })}
                  placeholder="e.g. https://github.com/user/project-assets"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:border-blue-500 focus:bg-white transition-all"
                />
                <p className="text-[8px] font-medium italic text-slate-400 leading-relaxed uppercase tracking-tighter ml-1">
                  Specify where your document assets (images, fonts) are hosted publicly.
                </p>
              </div>
            </div>

            {/* ASSET SOURCE LINKS SECTION */}
            <div className="pt-12 mt-12 border-t border-slate-100">
               <div className="flex items-center gap-2 mb-4">
                 <Cpu size={12} className="text-slate-400" />
                 <label className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em]">External Resources</label>
               </div>
               <div className="grid grid-cols-1 gap-2">
                 {/* User Project Resource if exists */}
                 {activeVersion?.assetSourceUrl && (
                   <a 
                     href={activeVersion.assetSourceUrl} 
                     target="_blank" 
                     rel="noopener noreferrer" 
                     className="flex items-center justify-between p-3 rounded-xl bg-blue-50 border border-blue-200 hover:border-blue-400 hover:bg-white group transition-all"
                   >
                     <div className="flex flex-col">
                       <span className="text-[10px] font-black uppercase text-blue-800 tracking-tight">Project Repository</span>
                       <span className="text-[8px] font-bold uppercase text-blue-400 tracking-widest truncate max-w-[180px]">{activeVersion.assetSourceUrl}</span>
                     </div>
                     <Globe size={12} className="text-blue-300 group-hover:text-blue-500 transition-colors" />
                   </a>
                 )}
                 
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
               <p className="mt-4 text-[8px] font-medium italic text-slate-400 leading-relaxed uppercase tracking-tighter">
                 Forge assets are compiled from open public repositories to ensure transparency and security.
               </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AestheticsTab;
