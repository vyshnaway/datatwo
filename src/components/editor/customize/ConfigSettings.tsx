import React, { useMemo } from 'react';
import { Settings, Info, Link2 } from 'lucide-react';
import { useStore } from '../../../store/useStore';
import { PAGE_SIZES } from '../../../constants';
import { PageSize } from '../../../types';

const ConfigSettings: React.FC = () => {
  const { 
    history, activeHistoryId, updateProjectMetadata, updateActiveMetadata, 
    pageSize, setPageSize 
  } = useStore();

  const activeVersion = useMemo(() => 
    history.find(h => h.id === activeHistoryId), 
    [history, activeHistoryId]
  );

  return (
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
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 outline-none focus:border-brand-orange focus:bg-white transition-all"
            />
          </div>

          <div className="space-y-1.5">
             <label className="text-[8px] font-black uppercase text-slate-400 tracking-widest block ml-1">Document Description</label>
             <textarea 
               value={activeVersion?.projectDescription || ''} 
               onChange={(e) => updateProjectMetadata({ projectDescription: e.target.value })}
               placeholder="Broad project goals..."
               rows={2}
               className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium italic text-slate-600 outline-none focus:border-brand-orange focus:bg-white transition-all resize-none"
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
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-brand-orange outline-none focus:border-brand-orange focus:bg-white transition-all"
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[8px] font-black uppercase text-slate-400 tracking-widest block ml-1">Page Format</label>
                    <select 
                      value={pageSize} 
                      onChange={e => setPageSize(e.target.value as PageSize)} 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:border-brand-orange transition-all"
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
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium italic text-slate-600 outline-none focus:border-brand-orange focus:bg-white transition-all resize-none"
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
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:border-brand-orange focus:bg-white transition-all"
          />
          <p className="text-[8px] font-medium italic text-slate-400 leading-relaxed uppercase tracking-tighter ml-1">
            Link external image or font assets for absolute path persistence.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ConfigSettings;
