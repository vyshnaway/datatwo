import React, { useMemo } from 'react';
import { Settings, Info, Link2, LayoutTemplate } from 'lucide-react';
import { useStore } from '../../../store/useStore';
import { PAGE_SIZES } from '../../../constants';
import { PageSize } from '../../../types';

const UNIT_CONVERTERS: Record<string, number> = {
  mm: 1,
  cm: 10,
  in: 25.4,
  px: 0.2645833333 // 25.4 / 96
};

const ConfigSettings: React.FC = () => {
  const { 
    history, activeHistoryId, updateProjectMetadata, updateActiveMetadata, 
    pageSize, setPageSize, customDimensions, setCustomDimensions 
  } = useStore();

  const [unit, setUnit] = React.useState<'mm' | 'cm' | 'in' | 'px'>('mm');

  const activeVersion = useMemo(() => 
    history.find(h => h.id === activeHistoryId), 
    [history, activeHistoryId]
  );

  const handleDimensionChange = (key: 'width' | 'height', value: string) => {
    const num = parseFloat(value);
    if (isNaN(num)) return;
    
    // Convert current unit to mm for storage
    const mmValue = num * UNIT_CONVERTERS[unit];
    setCustomDimensions({ [key]: mmValue });
  };

  const getDisplayValue = (mmValue: number) => {
    const val = mmValue / UNIT_CONVERTERS[unit];
    return Number.isInteger(val) ? val.toString() : val.toFixed(2);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="space-y-6">
        <label className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-2">
          <Settings size={14} /> PROJECT IDENTITY
        </label>
        
        <div className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wide block ml-1">Document Title</label>
            <input 
              type="text" 
              value={activeVersion?.title || ''} 
              onChange={(e) => updateProjectMetadata({ title: e.target.value })}
              placeholder="e.g. Q4 Growth Specification"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 outline-none focus:border-brand-scd focus:bg-white transition-all"
            />
          </div>

          <div className="space-y-1.5">
             <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wide block ml-1">Document Description</label>
             <textarea 
               value={activeVersion?.projectDescription || ''} 
               onChange={(e) => updateProjectMetadata({ projectDescription: e.target.value })}
               placeholder="Broad project goals..."
               rows={2}
               className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium italic text-slate-600 outline-none focus:border-brand-scd focus:bg-white transition-all resize-none"
             />
          </div>

          <div className="pt-4 border-t border-slate-100">
            <label className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-2 mb-4">
              <Info size={14} /> VERSION METADATA
            </label>
            <div className="space-y-5">
              <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wide block ml-1">Version Title</label>
                  <input 
                    type="text" 
                    value={activeVersion?.versionName || ''} 
                    onChange={(e) => updateActiveMetadata({ versionName: e.target.value })}
                    placeholder="e.g. Final Draft"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-brand-scd outline-none focus:border-brand-scd focus:bg-white transition-all"
                  />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wide block ml-1">Version Description</label>
                <textarea 
                  value={activeVersion?.description || ''} 
                  onChange={(e) => updateActiveMetadata({ description: e.target.value })}
                  placeholder="Snapshot specific notes..."
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium italic text-slate-600 outline-none focus:border-brand-scd focus:bg-white transition-all resize-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Page Layout Section */}
      <div className="pt-8 border-t border-slate-100 space-y-4">
        <label className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-2">
           <LayoutTemplate size={14} /> PAGE LAYOUT
        </label>
        <div className="space-y-4">
            <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wide block ml-1">Page Format</label>
                <select 
                    value={pageSize} 
                    onChange={e => setPageSize(e.target.value as PageSize)} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:border-brand-scd transition-all"
                >
                    {Object.entries(PAGE_SIZES).map(([id, p]) => (<option key={id} value={id}>{p.label}</option>))}
                </select>
            </div>

            {pageSize === 'custom' && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Dimensions</span>
                        <div className="flex bg-white rounded-lg border border-slate-200 p-0.5">
                            {(['mm', 'cm', 'in', 'px'] as const).map(u => (
                                <button 
                                    key={u}
                                    onClick={() => setUnit(u)}
                                    className={`px-2 py-0.5 text-[9px] font-bold rounded-md transition-all ${unit === u ? 'bg-brand-scd text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    {u}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <label className="text-[9px] font-bold text-slate-400 ml-1">Width ({unit})</label>
                            <input 
                                type="number" 
                                value={getDisplayValue(customDimensions.width)} 
                                onChange={e => handleDimensionChange('width', e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold outline-none focus:border-brand-scd"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[9px] font-bold text-slate-400 ml-1">Height ({unit})</label>
                            <input 
                                type="number" 
                                value={getDisplayValue(customDimensions.height)} 
                                onChange={e => handleDimensionChange('height', e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold outline-none focus:border-brand-scd"
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
      </div>

      <div className="pt-8 border-t border-slate-100 space-y-4">
        <label className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-2">
          <Link2 size={14} /> RESOURCE REPOSITORY
        </label>
        <div className="space-y-2">
          <input 
            type="text" 
            value={activeVersion?.assetSourceUrl || ''} 
            onChange={(e) => updateActiveMetadata({ assetSourceUrl: e.target.value })}
            placeholder="e.g. https://github.com/user/assets"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:border-brand-scd focus:bg-white transition-all"
          />
          <p className="text-[10px] font-medium italic text-slate-400 leading-relaxed ml-1">
            Link external image or font assets for absolute path persistence.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ConfigSettings;
