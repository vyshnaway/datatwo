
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
import Interstitial from '../components/Interstitial';

import ThemeStyles from '../components/ThemeStyles';
import AuthModal from '../components/auth/AuthModal';
import { ViewState, TabState, ThemeType, CustomDimensions } from '../types';
import { INITIAL_MARKDOWN, GUIDE_MARKDOWN as INITIAL_GUIDE_MARKDOWN } from '../constants';

const PANEL_MIN_WIDTH = 320;
const PANEL_MAX_WIDTH = 800;

import { createClient } from '../lib/supabase/client'; // Add verify import

// ... imports

export default function App() {
  const { 
    markdown, theme, themeOptions, pageSize, 
    setMarkdown, createVersion, user, history, activeHistoryId,
    loadFromHistory, newDocument, createGuide, importDocument, incrementUsage, 
    setUser // Add setUser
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
  const generatorRef = useRef<any>(null); // Type 'any' to avoid circular/complex type issues for now, or use PDFGenerator interface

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

    } catch (err: any) {
        console.error("Export Failed:", err);
        setError(`Export failed: ${err.message}`);
        setIsExporting(false);
    }
  };

  const executePdfExport = async () => {
    try {
        if (!generatorRef.current) return;
        
        await generatorRef.current.generate({
            elementId: 'preview-root', // Targeting the content inside the iframe... wait.
            // Complex issue: The content is inside the iframe. html2pdf running in parent can't easily access iframe content cross-origin or even same-origin without care.
            // In the reference implementation, 'client-generator.ts' likely cloned the preview content or expected it in DOM.
            // Reference 'PreviewIframe.tsx' rendered content into an iframe.
            // Reference 'client-generator.ts' logic:
            // "const element = document.getElementById(elementId) || document.body;"
            // If the element is inside iframe, we need to access it properly.
            // However, html2pdf usually runs on an element in the main document. 
            // The PreviewIframe puts content in an iframe.
            // WE NEED TO CLONE THE CONTENT OR RENDER IT HIDDEN IN MAIN DOC FOR EXPORT?
            // "client-generator.ts" in Step 76 refactor:
            // It clones the node.
            
            // Wait, does 'preview-root' exist in main document? No, it's in iframe.
            // We need a hidden div in main document that mirrors the content for PDF generation, 
            // OR we fetch the content from store (parsedHtml) and put it in a temporary div in main document.
            
            content: parsedHtml,
            theme: theme, // Pass theme to apply styles
            pageSize: pageSize,
            options: themeOptions
            // The generator needs to handle creating a temporary container with the HTML.
        });
    } catch (err: any) {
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
    input.onchange = (e: any) => {
      const file = e.target.files[0];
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
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-900 text-slate-900 font-sans">
      <ThemeStyles />
        
      {/* Interstitial Overlay for Export */}
      <Interstitial 
        isOpen={isExporting} 
        onComplete={handleInterstitialComplete}
        onCancel={() => setIsExporting(false)} 
      />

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
             {/* Home button removed */}
            <button 
              onClick={handleOpenLibrary} 
              className={`h-9 px-4 flex items-center gap-2 rounded-t-lg transition-all text-xs font-bold ${currentView === 'editor' && activeTab === 'library' ? 'bg-[#1a1f26] text-white border-b-2 border-blue-500' : 'text-slate-400 hover:text-white hover:bg-[#1a1f26]/50'}`}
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
          {/* Exporting Indicator can go here if needed */}


            {user.tier.id === 'anonymous' ? (
              <button onClick={() => setIsAuthOpen(true)} className="h-9 w-9 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
                <UserIcon size={18} />
              </button>
            ) : (
              <div className="w-8 h-8 rounded bg-slate-700 flex items-center justify-center text-white text-[10px] font-black shadow-md cursor-pointer hover:ring-2 ring-blue-500 transition-all" onClick={() => setIsAuthOpen(true)}>
                {user.tier.id[0].toUpperCase()}
              </div>
            )}

        </div>
      </header>

      {currentView === 'editor' ? (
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
          
          <EditorPanel 
            activeTab={activeTab} 
            setActiveTab={setActiveTab}
            panelWidth={panelWidth}
            onImport={handleImport}
            onNewDoc={handleNewDocument}
            onCreateGuide={handleGuide}
            onOpenEditor={() => setActiveTab('edit')}
          />
          
          {/* Resizer Handle */}
          <div 
             className={`w-1 hover:w-1.5 bg-slate-200 hover:bg-blue-400 cursor-col-resize z-20 flex items-center justify-center transition-all ${isResizing ? 'w-1.5 bg-blue-500' : ''}`}
             onMouseDown={handleStartResize}
             onDoubleClick={handleResizeReset}
             title="Drag to resize / Double-click to reset"
          />

          <PreviewCanvas 
             parsedHtml={parsedHtml}
             theme={theme}
             themeOptions={themeOptions}
             pageSize={pageSize}
             customDimensions={{ width: 210, height: 297 }} // Default A4 fallback, usually controlled by pageSize
             error={error}
             setError={setError}
             isResizing={isResizing}
          />
          
          {/* Ad Banner - Fixed at Bottom if Needed, or inside components */}
          {/* Reference App put AdBanner at bottom of root div logic if view=editor */}
          {/* Let's verify AdBanner placement */}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto bg-white">
          <HomeView onStart={handleStart} onGuide={handleGuide} />
        </div>
      )}
      
      {currentView === 'editor' && <AdBanner />}
    </div>
  );
}
