import React, { useState, useMemo } from 'react';
import { FileStack, Check, Palette, Cpu } from 'lucide-react';
import { useStore } from '../../../store/useStore';
import { THEMES } from '../../../constants';
import { ThemeType } from '../../../types';

const DesignSettings: React.FC = () => {
    const { 
        theme, setTheme, history, activeHistoryId, updateActiveMetadata 
    } = useStore();

    const activeVersion = useMemo(() => 
        history.find(h => h.id === activeHistoryId), 
        [history, activeHistoryId]
    );

    const [designSubTab, setDesignSubTab] = useState<'presets' | 'extend' | 'schema'>('presets');

    return (
        <div className="flex flex-col h-full space-y-6 animate-in fade-in duration-300">
        
        {/* Design Sub-navigation */}
        <div className="flex p-1 bg-slate-100 rounded-lg mb-6">
            {(['presets', 'extend', 'schema'] as const).map(tab => (
                <button
                    key={tab}
                    onClick={() => setDesignSubTab(tab)}
                    className={`flex-1 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-md transition-all ${designSubTab === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                >
                    {tab}
                </button>
            ))}
        </div>

        {designSubTab === 'presets' && (
            <>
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
                        className={`text-left p-6 rounded-[1.5rem] border transition-all relative overflow-hidden group ${isSelected ? 'border-brand-orange bg-brand-orange/10 ring-4 ring-brand-orange/5' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                        >
                        {isSelected && <Check size={16} className="absolute top-4 right-4 text-brand-orange" />}
                        <h4 className={`text-sm font-black uppercase tracking-tight mb-1 ${isSelected ? 'text-blue-900' : 'text-slate-900'}`}>{t.label}</h4>
                        <p className={`text-[10px] font-medium leading-relaxed ${isSelected ? 'text-brand-orange' : 'text-slate-500'}`}>{t.description}</p>
                        <div className={`mt-4 h-1.5 w-12 rounded-full transition-all ${isSelected ? 'bg-brand-orange' : 'bg-slate-100 group-hover:w-16 group-hover:bg-slate-200'}`} />
                        </button>
                    );
                    })}
                </div>
                <div className="pt-8 border-t border-slate-100">
                    <p className="text-[8px] font-bold uppercase text-slate-300 tracking-[0.2em] text-center">Engine v1.0.4-stable</p>
                </div>
            </>
        )}

        {designSubTab === 'extend' && (
            <div className="flex flex-col flex-1 min-h-0 space-y-4">
                <label className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] flex items-center gap-2">
                    <Palette size={12} /> EXTENDED STYLESHEET (CSS)
                </label>
                <div className="relative flex-1 min-h-0">
                    <textarea 
                        value={activeVersion?.customCSS || ''} 
                        onChange={(e) => updateActiveMetadata({ customCSS: e.target.value })}
                        placeholder="/* Add custom CSS extensions here */&#10;.pdf-container h1 {&#10;  color: #ff0000;&#10;}"
                        className="w-full h-full bg-slate-900 text-slate-300 font-mono text-[10px] p-4 rounded-xl outline-none focus:ring-2 ring-brand-orange/50 resize-none leading-relaxed custom-scrollbar"
                        spellCheck={false}
                    />
                    <div className="absolute top-2 right-2 px-2 py-1 bg-slate-800 rounded text-[8px] font-bold text-slate-500 uppercase">CSS</div>
                </div>
                <p className="text-[9px] text-slate-500 italic shrink-0">Styles defined here are scoped to the PDF container and override selected theme preset.</p>
            </div>
        )}

        {designSubTab === 'schema' && (
            <div className="flex flex-col flex-1 min-h-0 space-y-4">
                <label className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] flex items-center gap-2">
                    <Cpu size={12} /> AESTHETIC CONFIG SCHEMA (JSON)
                </label>
                <div className="relative flex-1 min-h-0">
                    <textarea 
                        value={activeVersion?.customConfig || ''} 
                        onChange={(e) => updateActiveMetadata({ customConfig: e.target.value })}
                        placeholder="{&#10;  &quot;extend&quot;: {&#10;    &quot;fonts&quot;: { ... }&#10;  }&#10;}"
                        className="w-full h-full bg-slate-900 text-slate-300 font-mono text-[10px] p-4 rounded-xl outline-none focus:ring-2 ring-brand-orange/50 resize-none leading-relaxed custom-scrollbar"
                        spellCheck={false}
                    />
                    <div className="absolute top-2 right-2 px-2 py-1 bg-slate-800 rounded text-[8px] font-bold text-slate-500 uppercase">JSON</div>
                </div>
                <p className="text-[9px] text-slate-500 italic shrink-0">Advanced definitions for aesthetic variables. Invalid JSON will be ignored.</p>
            </div>
        )}

        </div>
    );
};

export default DesignSettings;
