
import React, { useState, useRef, useEffect } from 'react';
import { RefreshCw, AlertCircle, Minus, Plus, Maximize } from 'lucide-react';
import PreviewIframe from './PreviewIframe';
import { ThemeType, ThemeOptions, PageSize, CustomDimensions } from '../types';

interface PreviewCanvasProps {
  parsedHtml: string;
  theme: ThemeType;
  themeOptions: ThemeOptions;
  pageSize: PageSize;
  customDimensions: CustomDimensions;
  customCSS?: string;
  error: string | null;
  setError: (err: string | null) => void;
  isResizing: boolean;
  isVisible: boolean; // Added
}

import { useStore } from '../store/useStore';

const PreviewCanvas: React.FC<PreviewCanvasProps> = ({ 
  parsedHtml, theme, themeOptions, pageSize, customDimensions, customCSS, error, setError, isResizing, isVisible
}) => {
  const { previewZoom, setPreviewZoom } = useStore();
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  const calculateFitZoom = () => {
    const containerW = canvasContainerRef.current?.clientWidth || 0;
    if (containerW === 0) return 0.85;

    let contentWidthMm = 210; 
    if (pageSize === 'custom') {
        contentWidthMm = customDimensions.width;
    } else {
        const sizeMap: Record<string, number> = {
            'a4': 210, 'letter': 215.9, 'legal': 215.9,
            'tabloid': 279.4, 'a3': 297, 'a5': 148
        };
        contentWidthMm = sizeMap[pageSize] || 210;
    }
    
    // Add 80px for margins/shadows
    const baseContentWidthPx = (contentWidthMm * 3.7795) + 80;
    
    // Fit Width with 5% buffer
    return (containerW / baseContentWidthPx) * 0.95;
  };

  const fitToWidth = () => {
       const z = calculateFitZoom();
       setPreviewZoom(Math.max(0.1, z));
       setPanOffset({ x: 0, y: 0 });
  };

  const resetCanvas = () => {
    fitToWidth();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.code === 'Space' && target.tagName !== 'TEXTAREA' && target.tagName !== 'INPUT') {
        e.preventDefault();
        setIsSpacePressed(true);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
        setIsDraggingCanvas(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Auto-fit on Visibility Change or Page Size Change
  useEffect(() => {
    if (isVisible) {
         // Allow layout paint
         requestAnimationFrame(() => {
             fitToWidth();
         });
    }
  }, [isVisible, pageSize, customDimensions]);
  
  // Optional: Auto-fit on window resize if desired, but user might confuse it with manual zoom.
  // User only asked for "initially" and "reset".
  // The ResizeObserver was doing Shrink-Only check.
  // I'll keep a ResizeObserver that only ensures we don't overflow if window shrinks drastically?
  // Or just rely on "Initially" per request. "while toggling open... initially".
  // "limit zoom scale to that size on reset zoom"
  // I will omit the continuous ResizeObserver for now to respect "Manual Control" unless specifically requested to keep auto-scaling.
  // The user complained about previous scaling issues.
  // I'll stick to: Open -> Fit. Reset -> Fit. Keep manual otherwise.

  const handleCanvasWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey || isSpacePressed) {
      e.preventDefault();
      const delta = e.deltaY * -0.001;
      const newZoom = Math.min(Math.max(0.1, previewZoom + delta), 3);
      setPreviewZoom(newZoom);
    }
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (isSpacePressed) {
      setIsDraggingCanvas(true);
      lastMousePos.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (isDraggingCanvas) {
      const dx = e.clientX - lastMousePos.current.x;
      const dy = e.clientY - lastMousePos.current.y;
      setPanOffset(prev => ({ x: prev.x + dx, y: prev.y + dy }));
      lastMousePos.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleCanvasMouseUp = () => {
    setIsDraggingCanvas(false);
  };

  return (
    <div 
      id="preview-iframe-container" 
      ref={canvasContainerRef}
      className={`flex-1 bg-slate-100 overflow-hidden relative ${isSpacePressed ? 'cursor-grab' : ''} ${isDraggingCanvas ? 'cursor-grabbing' : ''}`}
      onWheel={handleCanvasWheel}
      onMouseDown={handleCanvasMouseDown}
      onMouseMove={handleCanvasMouseMove}
      onMouseUp={handleCanvasMouseUp}
      onMouseLeave={handleCanvasMouseUp}
    >
      {(isSpacePressed || isResizing) && <div className="absolute inset-0 z-30 bg-transparent" />}
      
      {error && (
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-40 bg-red-600 text-white px-6 py-2 rounded-full text-xs font-bold shadow-2xl flex items-center gap-2">
          <AlertCircle size={14} /> {error}
          <button onClick={() => setError(null)} className="ml-2 hover:text-white/80">×</button>
        </div>
      )}
      
      <div 
        className="transition-transform duration-75 ease-out origin-top-left"
        style={{ 
          width: `${100 / previewZoom}%`, 
          height: `${100 / previewZoom}%`,
          transform: `scale(${previewZoom})` 
        }}
      >
        <PreviewIframe html={parsedHtml} theme={theme} themeOptions={themeOptions} pageSize={pageSize} customDimensions={customDimensions} customCSS={customCSS} />
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 p-1.5 rounded-2xl bg-white border border-border shadow-soft-xl animate-in slide-in-from-bottom-4 duration-500">
        <button 
           onClick={() => setPreviewZoom(Math.max(0.2, previewZoom - 0.1))} 
           className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-black/5 text-slate-500 hover:text-foreground transition-colors"
           title="Zoom Out"
        >
          <Minus size={16} />
        </button>
        
        <div className="px-3 min-w-[3rem] text-center text-xs font-bold text-slate-600 cursor-default select-none source-code-pro">
           {Math.round(previewZoom * 100)}%
        </div>

        <button 
           onClick={() => setPreviewZoom(Math.min(3, previewZoom + 0.1))} 
           className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-black/5 text-slate-500 hover:text-foreground transition-colors"
           title="Zoom In"
        >
          <Plus size={16} />
        </button>

        <div className="w-px h-4 bg-border mx-1" />

        <button 
           onClick={resetCanvas} 
           className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-black/5 text-slate-500 hover:text-brand transition-colors"
           title="Reset View"
        >
          <Maximize size={16} />
        </button>
      </div>
    </div>
  );
};

export default PreviewCanvas;
