import React from 'react';
import { Palette } from 'lucide-react';
import { useStore } from '../../../store/useStore';
import { THEME_CONFIGS } from '../../../constants';

// Preset Map
const PRESET_COLORS: Record<string, string> = {
  orange: '#ea580c',
  blue: '#2563eb',
  green: '#059669',
  slate: '#475569',
  red: '#dc2626'
};

const AestheticSettings: React.FC = () => {
  const { theme, themeOptions, setThemeOptions } = useStore();

  const configs = THEME_CONFIGS[theme].options;

  // Sync Accent Preset -> Primary Color
  const handleThemeUpdate = (updates: any) => {
     if (updates.accentColor && PRESET_COLORS[String(updates.accentColor)]) {
        updates.primaryColor = PRESET_COLORS[String(updates.accentColor)];
     }
     setThemeOptions(updates);
  };

  // Grouping Logic
  const groups = {
      typography: configs.filter(o => o.id.toLowerCase().includes('font') || o.label.toLowerCase().includes('text')),
      layout: configs.filter(o => o.id.toLowerCase().includes('spacing') || o.id.toLowerCase().includes('line')),
      style: configs.filter(o => !o.id.toLowerCase().includes('font') && !o.label.toLowerCase().includes('text') && !o.id.toLowerCase().includes('spacing') && !o.id.toLowerCase().includes('line') && !o.id.toLowerCase().includes('accent')),
      presets: configs.filter(o => o.id.toLowerCase().includes('accent'))
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-10">
      <label className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
        <Palette size={14} /> STYLE REFINEMENT
      </label>
      
      {/* 1. Color Palette Section (Moved to Top) */}
      <div className="space-y-4">
          <h5 className="text-[10px] font-black uppercase text-slate-300">Color Palette</h5>
          
          {/* Preset Select */}
          {groups.presets.map(opt => <OptionControl key={opt.id} opt={opt} themeOptions={themeOptions} setThemeOptions={handleThemeUpdate} />)}

          {/* Custom Pickers */}
          <div className="grid grid-cols-3 gap-3 pt-2">
              <ColorPicker 
                label="Primary" 
                value={themeOptions.primaryColor} 
                onChange={c => setThemeOptions({ primaryColor: c })} 
                defaultColor={PRESET_COLORS[String(themeOptions.accentColor)] || '#2563eb'} 
              />
              <ColorPicker label="Secondary" value={themeOptions.secondaryColor} onChange={c => setThemeOptions({ secondaryColor: c })} defaultColor="#64748b" />
              <ColorPicker label="Tertiary" value={themeOptions.tertiaryColor} onChange={c => setThemeOptions({ tertiaryColor: c })} defaultColor="#e2e8f0" />
          </div>
          <p className="text-[10px] text-slate-400 italic">Custom colors override preset accents.</p>
      </div>

      {/* 2. Typography Section */}
      {groups.typography.length > 0 && (
          <div className="space-y-3">
              <h5 className="text-[10px] font-black uppercase text-slate-300">Typography</h5>
              {groups.typography.map(opt => <OptionControl key={opt.id} opt={opt} themeOptions={themeOptions} setThemeOptions={handleThemeUpdate} />)}
          </div>
      )}

      {/* 3. Layout Section */}
      {groups.layout.length > 0 && (
          <div className="space-y-3">
              <h5 className="text-[10px] font-black uppercase text-slate-300">Layout & Spacing</h5>
              {groups.layout.map(opt => <OptionControl key={opt.id} opt={opt} themeOptions={themeOptions} setThemeOptions={handleThemeUpdate} />)}
          </div>
      )}

      {/* 4. Style/Misc Section */}
      {groups.style.length > 0 && (
          <div className="space-y-3">
              <h5 className="text-[10px] font-black uppercase text-slate-300">Features</h5>
              {groups.style.map(opt => <OptionControl key={opt.id} opt={opt} themeOptions={themeOptions} setThemeOptions={handleThemeUpdate} />)}
          </div>
      )}
    </div>
  );
};

// Helper Components
const OptionControl: React.FC<{ opt: any, themeOptions: any, setThemeOptions: any }> = ({ opt, themeOptions, setThemeOptions }) => (
    <div className="space-y-1">
        <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wide ml-1">{opt.label}</label>
        {opt.type === 'select' ? (
            <div className="relative">
                <select 
                    value={String(themeOptions[opt.id] || '')} 
                    onChange={e => setThemeOptions({ [opt.id]: e.target.value })} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold appearance-none outline-none focus:border-brand-scd focus:bg-white transition-all"
                >
                    {opt.values?.map((v: any) => <option key={v.id} value={v.id}>{v.label}</option>)}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
            </div>
        ) : (
            <button 
                onClick={() => setThemeOptions({ [opt.id]: !themeOptions[opt.id] })} 
                className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${themeOptions[opt.id] ? 'bg-brand-scd/5 border-brand-scd/30' : 'bg-slate-50 border-slate-200 hover:border-slate-300'}`}
            >
                <span className={`text-xs font-bold ${themeOptions[opt.id] ? 'text-brand-scd' : 'text-slate-600'}`}>{opt.label}</span>
                <div className={`w-8 h-4 rounded-full relative transition-colors ${themeOptions[opt.id] ? 'bg-brand-scd' : 'bg-slate-300'}`}>
                    <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all shadow-sm ${themeOptions[opt.id] ? 'right-0.5' : 'left-0.5'}`} />
                </div>
            </button>
        )}
    </div>
);

const ColorPicker: React.FC<{ label: string, value?: string, onChange: (c: string) => void, defaultColor: string }> = ({ label, value, onChange, defaultColor }) => (
    <div className="space-y-1">
        <label className="text-[9px] font-bold uppercase text-slate-400 ml-1">{label}</label>
        <div className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center relative group cursor-pointer">
            <input 
                type="color" 
                value={value || defaultColor} 
                onChange={e => onChange(e.target.value)}
                className="absolute inset-0 w-[150%] h-[150%] -top-[25%] -left-[25%] p-0 m-0 border-none cursor-pointer outline-none opacity-0"
            />
            <div 
                className="w-full h-full" 
                style={{ backgroundColor: value || defaultColor }} 
            />
        </div>
    </div>
);

export default AestheticSettings;
