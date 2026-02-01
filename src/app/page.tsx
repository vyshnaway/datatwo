
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { parseMarkdown } from '../lib/markdown/parser';
import Sidebar from '../components/Sidebar';
import EditorPanel from '../components/EditorPanel';
import PreviewCanvas from '../components/PreviewCanvas';
import HomeView from '../components/HomeView';
import StatusBar from '../components/StatusBar';
import Interstitial from '../components/Interstitial';
import Header from '../components/Header';
import ThemeStyles from '../components/ThemeStyles';
import AuthModal from '../components/auth/AuthModal';
import { ViewState, TabState } from '../types';
import { INITIAL_MARKDOWN, GUIDE_MARKDOWN as INITIAL_GUIDE_MARKDOWN } from '../constants';

// Hooks
import { useResize } from '../hooks/useResize';
import { useExport } from '../hooks/useExport';
import { useAuth } from '../hooks/useAuth';
import { useScrollSync } from '../hooks/useScrollSync';

export default function App() {
  const { 
    markdown, theme, themeOptions, pageSize, viewMode, customDimensions,
    setMarkdown, createVersion, history, activeHistoryId,
    loadFromHistory, newDocument, createGuide, importDocument
  } = useStore();

  const [parsedHtml, setParsedHtml] = useState('');
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [activeTab, setActiveTab] = useState<TabState>('edit');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [openTabIds, setOpenTabIds] = useState<string[]>([]);
  const [isSaving] = useState(false); 
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Custom Hooks
  useAuth();
  const { scrollSync } = useStore();
  useScrollSync(viewMode === 'mixed' && activeTab === 'edit' && scrollSync);
  const { panelWidth, isResizing, handleStartResize, handleResizeReset } = useResize();
  
  const activeVersion = useMemo(() => 
    history.find(h => h.id === activeHistoryId), 
    [history, activeHistoryId]
  );

  const { isExporting, setIsExporting, error, setError, handleExport, executePdfExport } = useExport();

  // Tab Logic
  useEffect(() => {
    if (activeHistoryId && !openTabIds.includes(activeHistoryId)) {
      setOpenTabIds(prev => [...prev, activeHistoryId]);
    }
  }, [activeHistoryId]);

  useEffect(() => {
    if (globalError) {
      const t = setTimeout(() => setGlobalError(null), 4000);
      return () => clearTimeout(t);
    }
  }, [globalError]);

  const closeTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const nextTabs = openTabIds.filter(tid => tid !== id);
    setOpenTabIds(nextTabs);
    
    if (activeHistoryId === id) {
      if (nextTabs.length > 0) {
        // Just let store handle history, but we might want to switch to previous tab logic here if store doesn't auto-switch
      } else {
        setCurrentView('home');
      }
    }
  };

  // Parse Markdown Effect
  useEffect(() => {
    const timer = setTimeout(async () => {
       try {
         const html = await parseMarkdown(markdown);
         setParsedHtml(html);
         setError(null);
       } catch (e) {
         console.error("Parse Error:", e);
         setError("Failed to parse markdown content.");
       }
    }, 150);
    return () => clearTimeout(timer);
  }, [markdown, setError]);

  // Handlers
  const handleStart = () => {
    setCurrentView('editor');
    if (!markdown) {
      setMarkdown(INITIAL_MARKDOWN);
    }
    setActiveTab('edit');
    createVersion();
  };

  const handleGuide = () => {
    const success = createGuide();
    if (success) {
        setCurrentView('editor');
        setActiveTab('edit');
    } else {
        // Using existing global error mechanism
        const { user } = useStore.getState();
        setGlobalError(`Document limit reached (${user.tier.maxDocs}). Upgrade for more.`);
    }
  };

  const handleNewDocument = () => {
    const success = newDocument();
    if (success) {
      createVersion();
      setActiveTab('edit');
      setCurrentView('editor');
    } else {
       const { user } = useStore.getState();
       setGlobalError(`Document limit reached (${user.tier.maxDocs}). Upgrade for more.`);
    }
  };
  
  const handleOpenLibrary = () => { setActiveTab('library'); setCurrentView('editor'); };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.md,.txt';
    input.onchange = (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
           const content = ev.target?.result as string;
           const success = importDocument(content);
           if (success) {
               createVersion();
               setCurrentView('editor');
               setActiveTab('edit');
           } else {
               const { user } = useStore.getState();
               setGlobalError(`Document limit reached (${user.tier.maxDocs}). Upgrade for more.`);
           }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const onExportRequest = (format: 'pdf' | 'docx' | 'html' | 'md' | 'txt') => {
      if (format === 'pdf') {
          // Direct native print trigger
          executePdfExport(activeVersion?.title || "Document", pageSize, customDimensions);
          return;
      }
      handleExport(format, {
          markdown,
          parsedHtml,
          theme,
          themeOptions,
          pageSize,
          customDimensions,
          title: activeVersion?.title || "Document"
      });
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-background text-foreground font-sans selection:bg-brand/20 relative">

        
      <AuthModal 
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      <Header 
        currentView={currentView}
        setCurrentView={setCurrentView}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openTabIds={openTabIds}
        onCloseTab={closeTab}
        isSaving={isSaving}
        onNewDocument={handleNewDocument}
        onOpenLibrary={handleOpenLibrary}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {globalError && (
        <div className="absolute top-14 left-0 w-full bg-brand text-white px-4 py-2 flex items-center justify-center gap-3 animate-in slide-in-from-top duration-300 z-[60] shadow-md">
           <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wide">{globalError}</span>
           </div>
        </div>
      )}

      {currentView === 'editor' ? (
        <div className="flex-1 flex flex-col overflow-hidden relative">
          <div className="flex-1 flex overflow-hidden relative border-y border-border">
              <Sidebar 
                activeTab={activeTab} 
                setActiveTab={setActiveTab} 
                onCreateGuide={handleGuide}
                handleExport={onExportRequest}
                onImport={handleImport}
              />
            
            {(viewMode === 'editor' || viewMode === 'mixed') && (
              <div 
                className={`relative h-full flex flex-col ${isResizing ? 'transition-none' : 'transition-all duration-300 ease-out'} ${viewMode === 'editor' ? 'w-full' : ''}`}
                style={{ width: viewMode === 'mixed' ? panelWidth : '100%' }}
              >
                 <EditorPanel 
                   activeTab={activeTab} 
                   setActiveTab={setActiveTab}
                   panelWidth="100%"
                   onImport={handleImport}
                   onNewDoc={() => { handleNewDocument(); return true; }}
                   onCreateGuide={handleGuide}
                   onOpenEditor={() => setActiveTab('edit')}
                 />
              </div>
            )}

            {viewMode === 'mixed' && (
               <div 
                 className={`w-1 hover:w-1.5 bg-border hover:bg-brand/50 cursor-col-resize z-20 flex items-center justify-center transition-all ${isResizing ? 'w-1.5 bg-brand' : ''}`}
                 onMouseDown={handleStartResize}
                 onDoubleClick={handleResizeReset}
                 title="Drag to resize / Double-click to reset"
               />
             )}

            {/* Always mount PreviewCanvas for export availability, hide when not needed */}
            <div style={{ display: viewMode === 'mixed' ? 'contents' : 'none' }}>
              <PreviewCanvas 
                parsedHtml={parsedHtml}
                theme={theme}
                themeOptions={themeOptions}
                pageSize={pageSize}
                customDimensions={customDimensions}
                customCSS={activeVersion?.customCSS}
                error={error}
                setError={setError}
                isResizing={isResizing}
                isVisible={viewMode === 'mixed'}
              />
            </div>
          </div>
          <StatusBar activeTab={activeTab} />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto bg-background scroll-smooth">
        <div className="flex-1 overflow-y-auto bg-background scroll-smooth">
          <HomeView onLibrary={handleOpenLibrary} onGuide={handleGuide} onImport={handleImport} />
        </div>
        </div>
      )}
    </div>
  );
}
