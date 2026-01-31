
'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  Zap, Home, Library, FileText, X, Plus, Circle, User as UserIcon 
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { parseMarkdown } from '../lib/markdown/parser';
import { getPDFGenerator } from '../lib/pdf-engine/factory';
import { DocumentExporter } from '../lib/export-engine/exporter';
import Sidebar from '../components/Sidebar';
import EditorPanel from '../components/EditorPanel';
import PreviewCanvas from '../components/PreviewCanvas';
import HomeView from '../components/HomeView';
import AdBanner from '../components/AdBanner';
import StatusBar from '../components/StatusBar';
import Interstitial from '../components/Interstitial';

import ThemeStyles from '../components/ThemeStyles';
import AuthModal from '../components/auth/AuthModal';
import { ViewState, TabState, ThemeType, CustomDimensions, PDFGenerator } from '../types';
import { INITIAL_MARKDOWN, GUIDE_MARKDOWN as INITIAL_GUIDE_MARKDOWN } from '../constants';

const PANEL_MIN_WIDTH = 320;
const PANEL_MAX_WIDTH = 800;

import { createClient } from '../lib/supabase/client'; // Add verify import

// ... imports

export default function App() {
  const { 
    markdown, theme, themeOptions, pageSize, viewMode, customDimensions,
    setMarkdown, createVersion, user, history, activeHistoryId, notes,
    loadFromHistory, newDocument, createGuide, importDocument, incrementUsage, 
    setUser, updateNote, removeNote, addNote, removeFromHistory, currentSessionId,
    setTheme, setThemeOptions, setPageSize, setCustomDimensions, updateActiveMetadata
  } = useStore();

  const [parsedHtml, setParsedHtml] = useState('');
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [activeTab, setActiveTab] = useState<TabState>('edit');
  const [panelWidth, setPanelWidth] = useState(450);
  const [isResizing, setIsResizing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [openTabIds, setOpenTabIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false); 

  // Auth Persistence
  useEffect(() => {
    const supabase = createClient();
    
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user?.email) {
        setUser(session.user.email);
      }
    });

    // Listen for changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user?.email);
    });

    return () => subscription.unsubscribe();
  }, [setUser]);

  // Header Logic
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
        // We'd need loadFromHistory here but it's not destructured yet
        // Let's add loadFromHistory to destructuring first
      } else {
        setCurrentView('home');
      }
    }
  };
  
  const activeVersion = useMemo(() => 
    history.find(h => h.id === activeHistoryId), 
    [history, activeHistoryId]
  );
  
  // Create refs for components that don't need re-renders on change
  const resizeRef = useRef<{ startX: number, startWidth: number } | null>(null);
  const generatorRef = useRef<PDFGenerator | null>(null);

  // --- Effects ---

  // 1. Initial Setup & URL Check (if needed)
  useEffect(() => {
    // Initialize PDF generator
    generatorRef.current = getPDFGenerator();
    
    // Check local storage or URL for initial view state
    // (Optional: Implement deep linking / routing logic here if needed)
  }, []);

  // 2. Parse Markdown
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
    }, 150); // Debounce
    return () => clearTimeout(timer);
  }, [markdown]);

  // 3. Handle Resizing Logic
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing || !resizeRef.current) return;
      const delta = e.clientX - resizeRef.current.startX;
      const newWidth = Math.min(Math.max(resizeRef.current.startWidth + delta, PANEL_MIN_WIDTH), PANEL_MAX_WIDTH);
      setPanelWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      resizeRef.current = null;
    };

    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);


  // --- Handlers ---

  const handleStartResize = (e: React.MouseEvent) => {
    setIsResizing(true);
    resizeRef.current = { startX: e.clientX, startWidth: panelWidth };
  };

  const handleResizeReset = () => {
    setPanelWidth(450);
  };

  const handleExport = async (format: 'pdf' | 'docx' | 'html' | 'md' | 'txt') => {
    setIsExporting(true);
    
    try {
        if (format === 'pdf') {
             return; // Wait for Interstitial callback
        }

        const title = activeVersion?.title || "Document";

        if (format === 'html') {
             await DocumentExporter.toHtml(parsedHtml, theme, themeOptions, title);
        } else if (format === 'docx') {
             DocumentExporter.toDocx(parsedHtml, title);
        } else if (format === 'md') {
             DocumentExporter.toMarkdown(markdown, title);
        } else if (format === 'txt') {
             DocumentExporter.toText(markdown, title);
        }

        setIsExporting(false);

    } catch (err: unknown) {
        console.error("Export Failed:", err);
        const message = err instanceof Error ? err.message : String(err);
        setError(`Export failed: ${message}`);
        setIsExporting(false);
    }
  };

  const executePdfExport = async () => {
    try {
        if (!generatorRef.current) return;
        
        const title = activeVersion?.title || "Document";
        
        await generatorRef.current.generate(
            'preview-root', 
            title, 
            pageSize, 
            customDimensions
        );
    } catch (err: unknown) {
        console.error("PDF Generation Error:", err);
        setError("PDF Generation failed.");
    } finally {
        setIsExporting(false);
    }
  };

  const handleInterstitialComplete = () => {
    executePdfExport();
  };

  const handleStart = () => {
    setCurrentView('editor');
    if (!markdown) {
      setMarkdown(INITIAL_MARKDOWN);
    }
    setActiveTab('edit'); // Ensure editor tab is active
    createVersion(); // Initial snapshot
  };

  const handleGuide = () => {
    setMarkdown(INITIAL_GUIDE_MARKDOWN);
    setCurrentView('editor');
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
           setMarkdown(content);
           createVersion();
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };


  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-canvas text-foreground font-sans">
      <ThemeStyles />
        
      {/* Interstitial Overlay for Export */}
      <Interstitial 
        isOpen={isExporting} 
        onComplete={handleInterstitialComplete}
        onCancel={() => setIsExporting(false)} 
      />



      <AuthModal 
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      {/* HEADER NAVBAR */}
      <header className="h-14 shrink-0 bg-surface border-b border-slate-200 flex items-center px-4 z-30 shadow-sm">
        <div className="flex items-center h-full gap-1">
          <div 
            className="flex items-center gap-2 pr-4 md:mr-2 md:border-r border-slate-200 cursor-pointer group" 
            onClick={() => setCurrentView('home')}
          >
             <div className="w-8 h-8 bg-brand-orange rounded flex items-center justify-center text-white shadow-md">
               <Zap size={18} className="fill-current" />
             </div>
             <span className="font-black text-xs tracking-tighter uppercase text-slate-800 hidden md:inline-block">DEXTO</span>
          </div>

          <div className="hidden md:flex items-center h-full gap-2">
             {/* Home button removed */}
            <button 
              onClick={handleOpenLibrary}
              aria-label="Open Project Library"
              className={`h-9 px-4 flex items-center gap-2 rounded-xl transition-all text-xs font-bold ${currentView === 'editor' && activeTab === 'library' ? 'bg-white text-slate-800 border border-slate-200 shadow-sm' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'}`}
            >
              <Library size={14} /> Library
            </button>
            
            {openTabIds.map(tabId => {
              const tabDoc = history.find(h => h.id === tabId);
              if (!tabDoc) return null;
              const isActive = activeHistoryId === tabId && currentView === 'editor' && activeTab !== 'library';
              
              return (
                <div 
                  key={tabId}
                  className={`relative h-9 min-w-[140px] max-w-[200px] px-4 flex items-center justify-between gap-3 rounded-xl transition-all text-xs font-bold cursor-pointer group/tab ${isActive ? 'bg-white text-slate-800 border border-slate-200 shadow-sm' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'}`}
                  onClick={() => { 
                    loadFromHistory(tabId);  
                    setCurrentView('editor'); 
                    if (activeTab === 'library') setActiveTab('edit'); 
                  }}
                >
                  <div className="flex items-center gap-2 truncate flex-1">
                    <FileText size={14} className={isActive ? 'text-brand-orange' : 'text-slate-400'} />
                    <span className="truncate uppercase tracking-wider text-[10px]">{tabDoc.title || 'Untitled'}</span>
                  </div>

                   {/* Hover Metadata Tooltip */}
                   <div className="absolute top-full left-0 mt-3 w-64 bg-slate-900/95 backdrop-blur-md text-white p-4 rounded-xl shadow-2xl z-[100] hidden group-hover/tab:block animate-in fade-in zoom-in-95 duration-200 border border-slate-700/50 pointer-events-none">
                    <div className="space-y-2">
                       <div>
                         <p className="font-bold text-xs text-white leading-tight">{tabDoc.title || 'Untitled Project'}</p>
                         {tabDoc.projectDescription && <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">{tabDoc.projectDescription}</p>}
                       </div>
                       
                       {(tabDoc.versionName || tabDoc.description) && (
                         <div className="pt-2 border-t border-slate-800">
                           {tabDoc.versionName && <p className="font-bold text-[10px] text-brand-orange uppercase tracking-wide">{tabDoc.versionName}</p>}
                           {tabDoc.description && <p className="text-[10px] text-slate-500 mt-0.5 italic">{tabDoc.description}</p>}
                         </div>
                       )}

                       <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[9px] font-medium text-slate-500 uppercase tracking-widest">
                          <span>Last Edited</span>
                          <span>{new Date(tabDoc.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                       </div>
                    </div>
                    {/* Arrow */}
                    <div className="absolute -top-1 left-6 w-2 h-2 bg-slate-900/95 transform rotate-45 border-t border-l border-slate-700/50" />
                  </div>

                  <div className="flex items-center gap-1.5 pl-1 opacity-0 group-hover/tab:opacity-100 transition-opacity">
                    <button onClick={(e) => closeTab(tabId, e)} className="p-0.5 hover:bg-slate-200 rounded-full transition-colors">
                      <X size={12} />
                    </button>
                  </div>
                  {isActive && (
                    <div className="flex items-center gap-1.5 pl-1">
                      <div className={`w-1.5 h-1.5 rounded-full ${isSaving ? 'bg-brand-orange animate-pulse' : 'bg-emerald-500'}`} />
                    </div>
                  )}
                </div>
              );
            })}

            <button 
              onClick={handleNewDocument} 
              className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-400 hover:bg-brand-orange/10 hover:text-brand-orange transition-all ml-1"
              title="Create New"
            >
              <Plus size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-3">
          {/* Exporting Indicator can go here if needed */}


            {user.tier.id === 'anonymous' ? (
              <button onClick={() => setIsAuthOpen(true)} className="h-9 px-4 flex items-center justify-center bg-slate-900 text-white hover:bg-slate-800 rounded-lg transition-all text-xs font-bold uppercase tracking-wider gap-2 shadow-sm">
                <UserIcon size={14} /> Sign In
              </button>
            ) : (
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-700 text-[10px] font-black shadow-sm cursor-pointer hover:ring-2 ring-brand-orange transition-all" onClick={() => setIsAuthOpen(true)}>
                {user.tier.id[0].toUpperCase()}
              </div>
            )}

        </div>
      </header>

      {currentView === 'editor' ? (
        <div className="flex-1 flex flex-col overflow-hidden relative">
          <div className="flex-1 flex overflow-hidden relative">
            {activeTab !== 'library' && (
              <Sidebar 
                activeTab={activeTab} 
                setActiveTab={setActiveTab} 
                onCreateGuide={handleGuide}
                handleExport={handleExport}
                onImport={handleImport}
              />
            )}
            
            {(viewMode === 'editor' || viewMode === 'mixed') && (
              <div 
                className={`relative h-full flex flex-col transition-all duration-300 ease-out z-[30] shadow-2xl mr-[-1px] ${viewMode === 'editor' ? 'w-full' : ''}`}
                style={{ width: viewMode === 'mixed' ? panelWidth : '100%' }}
              >
                 <EditorPanel 
                   activeTab={activeTab} 
                   setActiveTab={setActiveTab}
                   panelWidth={viewMode === 'mixed' ? panelWidth : '100%'}
                   onImport={handleImport}
                   onNewDoc={handleNewDocument}
                   onCreateGuide={handleGuide}
                   onOpenEditor={() => setActiveTab('edit')}
                 />
              </div>
            )}

            {viewMode === 'mixed' && (
               <div 
                 className={`w-1 hover:w-1.5 bg-slate-200 hover:bg-blue-400 cursor-col-resize z-20 flex items-center justify-center transition-all ${isResizing ? 'w-1.5 bg-blue-500' : ''}`}
                 onMouseDown={handleStartResize}
                 onDoubleClick={handleResizeReset}
                 title="Drag to resize / Double-click to reset"
               />
             )}

            {(viewMode === 'preview' || viewMode === 'mixed') && (
              <PreviewCanvas 
                parsedHtml={parsedHtml}
                theme={theme}
                themeOptions={themeOptions}
                pageSize={pageSize}
                customDimensions={{ width: 210, height: 297 }}
                customCSS={activeVersion?.customCSS}
                error={error}
                setError={setError}
                isResizing={isResizing}
              />
            )}
          </div>
          <StatusBar activeTab={activeTab} />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto bg-white">
          <HomeView onStart={handleStart} onGuide={handleGuide} />
        </div>
      )}
      
      {/* {currentView === 'editor' && <AdBanner />} Removed AdBanner for clean look */}
    </div>
  );
}
