import React from 'react';
import { Palette } from 'lucide-react';
import { useStore } from '../../../store/useStore';
import { THEME_CONFIGS } from '../../../constants';

const AestheticSettings: React.FC = () => {
  const { theme, themeOptions, setThemeOptions } = useStore();

  return (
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
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold appearance-none outline-none focus:border-brand-orange"
              >
                {opt.values?.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}
              </select>
            ) : (
              <button 
                onClick={() => setThemeOptions({ [opt.id]: !themeOptions[opt.id] })} 
                className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${themeOptions[opt.id] ? 'bg-brand-orange/10 border-brand-orange/20' : 'bg-slate-50 border-slate-200'}`}
              >
                <span className="text-xs font-bold">{opt.label}</span>
                <div className={`w-10 h-5 rounded-full relative transition-colors ${themeOptions[opt.id] ? 'bg-brand-orange' : 'bg-slate-300'}`}>
                  <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all shadow-sm ${themeOptions[opt.id] ? 'right-1' : 'left-1'}`} />
                </div>
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AestheticSettings;
