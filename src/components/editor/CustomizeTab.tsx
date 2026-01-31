import React, { useState } from 'react';
import ConfigSettings from './customize/ConfigSettings';
import DesignSettings from './customize/DesignSettings';
import AestheticSettings from './customize/AestheticSettings';

type SubTab = 'configs' | 'template' | 'aesthetic';

const CustomizeTab: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('configs');

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="h-12 flex bg-slate-50 border-b border-slate-200 shrink-0 p-1">
        {(['configs', 'template', 'aesthetic'] as SubTab[]).map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveSubTab(tab)} 
            className={`flex-1 flex items-center justify-center rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${activeSubTab === tab ? 'bg-white text-brand-orange shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
          >
            {tab}
          </button>
        ))}
      </div>
      
      <div className="flex-1 overflow-y-auto p-6 pb-8 space-y-6">
        {activeSubTab === 'configs' && <ConfigSettings />}
        {activeSubTab === 'template' && <DesignSettings />}
        {activeSubTab === 'aesthetic' && <AestheticSettings />}
      </div>
    </div>
  );
};

export default CustomizeTab;
