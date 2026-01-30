
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { 
  Zap, GripVertical, Circle, Home, Library, Plus, X, FileText, User as UserIcon 
} from 'lucide-react';
import { useStore } from './store/useStore';
import { parseMarkdown } from './lib/markdown/parser';
import { getPDFGenerator } from './lib/pdf-engine/factory';
import { DocumentExporter } from './lib/export-engine/exporter';
import Interstitial from './components/Interstitial';
import Sidebar from './components/Sidebar';
import EditorPanel from './components/EditorPanel';
import PreviewCanvas from './components/PreviewCanvas';
import AdBanner from './components/AdBanner';
import HomeView from './components/HomeView';

export type ViewState = 'home' | 'docs' | 'editor';
export type TabState = 'edit' | 'draft' | 'history' | 'library' | 'customize';

const App: React.FC = () => {
  const { 
    markdown, theme, themeOptions, pageSize, customDimensions, history, loadFromHistory, 
    newDocument, createGuide, importDocument, activeHistoryId, user, incrementUsage, login,
    createVersion
  } = useStore();
  
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showInterstitial, setShowInterstitial] = useState(false);
  const [activeTab, setActiveTab] = useState<TabState>('edit');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [panelWidth, setPanelWidth] = useState(() => (window.innerWidth - 48) / 2);
  const [isResizing, setIsResizing] = useState(false);

  const [openTabIds, setOpenTabIds] = useState<string[]>([]);

  useEffect(() => {
    if (activeHistoryId && !openTabIds.includes(activeHistoryId)) {
      setOpenTabIds(prev => [...prev, activeHistoryId]);
    }
  }, [activeHistoryId]);

  const closeTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const nextTabs = openTabIds.filter(tid => tid !== id);
    setOpenTabIds(nextTabs);
    
    if (activeHistoryId === id) {
      if (nextTabs.length > 0) {
        loadFromHistory(nextTabs[nextTabs.length - 1]);
      } else {
        setCurrentView('home');
      }
    }
  };

  const [renderedMarkdown, setRenderedMarkdown] = useState(markdown);
  useEffect(() => {
    setIsSaving(true);
    const timer = setTimeout(() => {
      setRenderedMarkdown(markdown);
      setIsSaving(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [markdown]);

  const parsedHtml = useMemo(() => parseMarkdown(renderedMarkdown), [renderedMarkdown]);
  const isOverLimit = markdown.length > user.tier.charLimit;
  const isUsageExceeded = user.usage.count >= user.tier.dailyLimit;

  const activeVersion = useMemo(() => history.find(h => h.id === activeHistoryId), [history, activeHistoryId]);
  const documentTitle = activeVersion?.title || 'Untitled Document';

  const startResizing = useCallback(() => setIsResizing(true), []);
  const stopResizing = useCallback(() => setIsResizing(false), []);
  const resize = useCallback((e: MouseEvent) => {
    if (!isResizing) return;
    const newWidth = Math.max(300, Math.min(window.innerWidth - 150, e.clientX - 48));
    setPanelWidth(newWidth);
  }, [isResizing]);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stopResizing);
    } else {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    }
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing, resize, stopResizing]);

  const handleForge = () => {
    if (isUsageExceeded) { setError("Daily limit reached."); return; }
    if (isOverLimit) { setError(`Character limit exceeded (${markdown.length}/${user.tier.charLimit}).`); return; }
    user.tier.hasAds ? setShowInterstitial(true) : processGeneration();
  };

  const processGeneration = async () => {
    setShowInterstitial(false); setIsGenerating(true); setError(null);
    try {
      const gen = getPDFGenerator();
      await gen.generate('preview-iframe-container', documentTitle, pageSize, pageSize === 'custom' ? customDimensions : undefined);
      incrementUsage();
    } catch (e: any) { setError(e.message || "Forge failed."); } finally { setIsGenerating(false); }
  };

  const handleExport = async (format: 'pdf' | 'docx' | 'html' | 'md' | 'txt') => {
    if (format === 'pdf') { handleForge(); return; }
    try {
      switch(format) {
        case 'html': await DocumentExporter.toHtml(parsedHtml, theme, themeOptions, documentTitle); break;
        case 'docx': DocumentExporter.toDocx(parsedHtml, documentTitle); break;
        case 'md': DocumentExporter.toMarkdown(markdown, documentTitle); break;
        case 'txt': DocumentExporter.toText(markdown, documentTitle); break;
      }
    } catch (e) { setError("Export failed."); }
  };

  const handleNewDocument = () => { 
    const success = newDocument(); 
    if (success) {
      createVersion();
      setActiveTab('edit'); 
      setCurrentView('editor'); 
    }
    return success;
  };
  const handleOpenLibrary = () => { setActiveTab('library'); setCurrentView('editor'); };
  const handleCreateGuide = () => { createGuide(); setActiveTab('edit'); setCurrentView('editor'); };
  const handleTriggerImport = () => fileInputRef.current?.click();

  const isLibraryView = currentView === 'editor' && activeTab === 'library';
  const isEditorView = currentView === 'editor' && activeTab !== 'library';

  return (
    <div className={`h-screen flex flex-col bg-slate-50 overflow-hidden text-slate-700 ${isResizing ? 'cursor-col-resize select-none' : ''}`}>
      <Interstitial isOpen={showInterstitial} onComplete={processGeneration} onCancel={() => setShowInterstitial(false)} />
      <input type="file" ref={fileInputRef} onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (ev) => { importDocument(ev.target?.result as string); setActiveTab('edit'); };
          reader.readAsText(file);
        }
      }} className="hidden" accept=".md,.txt" />

      <header className="h-14 shrink-0 bg-[#0e1217] border-b border-slate-800 flex items-center px-4 z-30 shadow-2xl">
        <div className="flex items-center h-full gap-1">
          <div 
            className="flex items-center gap-2 pr-4 md:mr-2 md:border-r border-slate-700 cursor-pointer group" 
            onClick={() => setCurrentView('home')}
          >
             <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white shadow-lg">
               <Zap size={18} className="fill-current" />
             </div>
             <span className="font-black text-xs tracking-tighter uppercase text-white hidden md:inline-block">DEXTO<span className="text-blue-400">.PRESS</span></span>
          </div>

          <div className="hidden md:flex items-center h-full gap-0.5">
            <button 
              onClick={() => setCurrentView('home')} 
              className={`h-9 px-4 flex items-center gap-2 rounded-t-lg transition-all text-xs font-bold ${currentView === 'home' ? 'bg-[#1a1f26] text-white border-b-2 border-blue-500' : 'text-slate-400 hover:text-white hover:bg-[#1a1f26]/50'}`}
            >
              <Home size={14} /> Home
            </button>
            <button 
              onClick={handleOpenLibrary} 
              className={`h-9 px-4 flex items-center gap-2 rounded-t-lg transition-all text-xs font-bold ${isLibraryView ? 'bg-[#1a1f26] text-white border-b-2 border-blue-500' : 'text-slate-400 hover:text-white hover:bg-[#1a1f26]/50'}`}
            >
              <Library size={14} /> Archive
            </button>
            
            {openTabIds.map(tabId => {
              const tabDoc = history.find(h => h.id === tabId);
              if (!tabDoc) return null;
              const isActive = activeHistoryId === tabId && isEditorView;
              
              return (
                <div 
                  key={tabId}
                  className={`h-9 min-w-[140px] max-w-[200px] px-4 flex items-center justify-between gap-3 rounded-t-lg transition-all text-xs font-bold cursor-pointer group ${isActive ? 'bg-[#1a1f26] text-white border-b-2 border-blue-500' : 'text-slate-500 hover:text-slate-300 hover:bg-[#1a1f26]/30'}`}
                  onClick={() => { 
                    loadFromHistory(tabId); 
                    setCurrentView('editor'); 
                    if (activeTab === 'library') setActiveTab('edit'); 
                  }}
                >
                  <div className="flex items-center gap-2 truncate">
                    <FileText size={14} className={isActive ? 'text-blue-400' : ''} />
                    <span className="truncate uppercase tracking-wider text-[10px]">{tabDoc.title}</span>
                  </div>
                  <div className="flex items-center gap-1.5 pl-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={(e) => closeTab(tabId, e)} className="p-0.5 hover:bg-white/10 rounded-full transition-colors">
                      <X size={12} />
                    </button>
                  </div>
                  {isActive && (
                    <div className="flex items-center gap-1.5 pl-1">
                      <div className={`w-1.5 h-1.5 rounded-full ${isSaving ? 'bg-blue-500 animate-pulse' : 'bg-emerald-500'}`} />
                    </div>
                  )}
                </div>
              );
            })}

            <button 
              onClick={handleNewDocument} 
              className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-[#1a1f26] hover:text-white transition-all ml-1"
              title="Create New"
            >
              <Plus size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-3">
          {isGenerating && (
             <div className="flex items-center gap-2 px-3 py-1 text-blue-400 font-black text-[9px] uppercase tracking-widest bg-blue-500/10 rounded border border-blue-500/20 animate-pulse">
               <Circle className="animate-spin" size={12} /> Working
             </div>
          )}
          <div className="flex items-center gap-2">
            {user.tier.id === 'anonymous' ? (
              <button onClick={login} className="h-9 w-9 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
                <UserIcon size={18} />
              </button>
            ) : (
              <div className="w-8 h-8 rounded bg-slate-700 flex items-center justify-center text-white text-[10px] font-black shadow-md cursor-pointer hover:ring-2 ring-blue-500 transition-all" onClick={login}>
                {user.tier.id[0].toUpperCase()}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col min-h-0">
        {currentView === 'editor' ? (
          <>
            <div className="flex-1 flex min-h-0 relative">
              {!isLibraryView && (
                <Sidebar 
                  activeTab={activeTab} 
                  setActiveTab={setActiveTab} 
                  onCreateGuide={handleCreateGuide} 
                  handleExport={handleExport} 
                  onImport={handleTriggerImport}
                />
              )}
              <EditorPanel 
                activeTab={activeTab} 
                setActiveTab={setActiveTab} 
                panelWidth={isLibraryView ? panelWidth + 48 : panelWidth} 
                onImport={handleTriggerImport}
                onNewDoc={handleNewDocument}
                onCreateGuide={handleCreateGuide}
                onOpenEditor={() => { setCurrentView('editor'); setActiveTab('edit'); }}
              />
              <div 
                className={`w-1 h-full cursor-col-resize absolute top-0 bottom-0 z-40 transition-colors group flex items-center justify-center ${isResizing ? 'bg-blue-600' : 'bg-transparent hover:bg-blue-200'}`} 
                onMouseDown={startResizing} 
                style={{ left: `${(isLibraryView ? panelWidth + 48 : panelWidth) + (isLibraryView ? 0 : 48) - 1}px` }}
              >
                <div className={`w-4 h-12 rounded-full flex items-center justify-center transition-all ${isResizing ? 'bg-blue-600' : 'bg-white shadow-lg border border-slate-200 opacity-0 group-hover:opacity-100'}`}>
                  <GripVertical size={14} className={isResizing ? 'text-white' : 'text-slate-400'} />
                </div>
              </div>
              <PreviewCanvas parsedHtml={parsedHtml} theme={theme} themeOptions={themeOptions} pageSize={pageSize} customDimensions={customDimensions} error={error} setError={setError} isResizing={isResizing} />
            </div>
          </>
        ) 
        // <AdBanner />
        : (
          <div className="flex-1 overflow-y-auto bg-slate-50">
             {currentView === 'home' ? (
                <HomeView 
                  onStart={() => { setCurrentView('editor'); setActiveTab('edit'); }} 
                  onGuide={handleCreateGuide} 
                />
             ) : (
                <section className="max-w-3xl w-full px-6 py-16 mx-auto">
                  <h1 className="text-4xl font-black text-slate-900 tracking-tighter mb-4 uppercase">Archive</h1>
                  <p className="text-slate-500 mb-12">Your documents and snapshots.</p>
                </section>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
