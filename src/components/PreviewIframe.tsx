
import React, { useEffect, useRef, useState } from 'react';
import { ThemeType, ThemeOptions, PageSize, CustomDimensions } from '../types';

interface PreviewIframeProps {
  html: string;
  theme: ThemeType;
  themeOptions: ThemeOptions;
  pageSize: PageSize;
  customDimensions: CustomDimensions;
  customCSS?: string;
}

const PreviewIframe: React.FC<PreviewIframeProps> = ({ html, theme, themeOptions, pageSize, customDimensions, customCSS }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isReady, setIsReady] = useState(false);
  const themeCache = useRef<Record<string, string>>({});

  // Initial setup of the iframe content structure
  const initialHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <script src="https://unpkg.com/pagedjs/dist/paged.polyfill.min.js"></script>
        <style>
          /* System Fonts & Basic Code Styling */
          :root {
            --font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
            --font-serif: Georgia, Cambria, "Times New Roman", Times, serif;
            --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
          }
          /* Basic Code Block Styling (Offline Fallback) */
          pre code {
            display: block;
            padding: 1em;
            background: #1e1e1e;
            color: #d4d4d4;
            border-radius: 4px;
            overflow-x: auto;
          }
          ::-webkit-scrollbar { display: none; }
          html { scrollbar-width: none; }
          body { 
            margin: 0; 
            background: #f1f5f9; 
            display: flex;
            flex-direction: column; 
            align-items: center;
            min-height: 100vh;
            font-family: 'Inter', sans-serif;
            -webkit-print-color-adjust: exact;
          }
          
          /* PagedJS specific overrides */
          .pagedjs_pages {
             display: flex;
             flex-direction: column;
             align-items: center;
             padding: 40px 0;
             width: 100%;
          }
          .pagedjs_page {
             background: white;
             box-shadow: 0 10px 30px -10px rgba(0,0,0,0.15);
             margin-bottom: 40px;
             flex: none;
          }
          
          /* Hide the default interface of PagedJS if any */
          .pagedjs_interface { display: none; }

          /* Loading State */
          #loading-overlay {
            position: fixed; top: 0; left: 0; right: 0; bottom: 0;
            background: #f1f5f9; z-index: 100;
            display: flex; align-items: center; justify-content: center;
            color: #94a3b8; font-weight: bold; font-size: 12px;
            transition: opacity 0.3s;
          }
          body.loaded #loading-overlay { opacity: 0; pointer-events: none; }
        </style>
        <script>
          window.renderPagedContent = async (html, css) => {
             const loading = document.getElementById('loading-overlay');
             if(loading) loading.style.opacity = '1';
             
             // Wait for PagedJS to load
             if (!window.Paged) {
                // If script hasn't loaded (offline/very fast render), fallback? 
                // We'll retry once or just inject simple content
                console.warn("PagedJS not ready");
             }
             
             // Allow UI update
             await new Promise(r => setTimeout(r, 10));

             // Clear current instance if needed? 
             // PagedJS polyfill runs on document ready. To re-run:
             // We need to use Previewer API.
             
             document.body.innerHTML = '<div id="loading-overlay">Rendering...</div>';
             
             // Create temporary content div
             const contentDiv = document.createElement('div');
             contentDiv.innerHTML = html;
             
             // Inject styles into content to ensure PagedJS sees them
             const styleEl = document.createElement('style');
             styleEl.innerHTML = css;
             contentDiv.appendChild(styleEl);

             if (window.Paged && window.Paged.Previewer) {
                const previewer = new window.Paged.Previewer();
                // Render to body
                await previewer.preview(contentDiv, [], document.body);
                document.body.classList.add('loaded');
             } else {
                 document.body.innerHTML = html; // Fallback
                 const s = document.createElement('style');
                 s.innerHTML = css;
                 document.head.appendChild(s);
             }
          }
        </script>
      </head>
      <body>
        <div id="loading-overlay">Initializing Preview...</div>
      </body>
    </html>
  `;

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || !isReady) return;

    // Debounce slightly to avoid aggressive re-pagination
    const timer = setTimeout(async () => {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!doc) return;

      // Construct CSS
      let pageWidth = '210mm';
      let pageHeight = '297mm';
      
      if (pageSize === 'custom') {
          pageWidth = `${customDimensions.width}mm`;
          pageHeight = `${customDimensions.height}mm`;
      } else {
          const sizeMap: Record<string, [string, string]> = {
            'a4': ['210mm', '297mm'],
            'letter': ['215.9mm', '279.4mm'],
            'legal': ['215.9mm', '355.6mm'],
            'tabloid': ['279.4mm', '431.8mm'],
            'a3': ['297mm', '420mm'],
            'a5': ['148mm', '210mm']
          };
          if (sizeMap[pageSize]) {
              [pageWidth, pageHeight] = sizeMap[pageSize];
          }
      }

      // Base Styles
      let themeCss = '';
      if (theme !== 'none') {
          try {
             // We can't fetch easily here async inside the loop without delay.
             // Best to use themeCache or inline simple styles. 
             // To properly support styles, we need to fetch them.
             
             // Simplified: Fetch Base
             const baseRes = await fetch(`/assets/themes/base.css`);
             if (baseRes.ok) themeCss += await baseRes.text();
             
             // Theme
             const themeRes = await fetch(`/assets/themes/${theme}.css`);
             if (themeRes.ok) themeCss += await themeRes.text();

          } catch (e) { console.error("CSS Fetch Error", e); }
      }

      const fullCss = `
         ${themeCss}
         ${customCSS || ''}
         
         @page {
            size: ${pageWidth} ${pageHeight};
            margin: 15mm 20mm; /* Default margins */
         }
         
         /* Ensure breaks work */
         .html2pdf__page-break {
            break-after: page;
            page-break-after: always;
            height: 0; margin: 0; visibility: hidden;
         }
         
         /* Apply Theme Options variables */
         :root {
            ${themeOptions.primaryColor ? `--color-primary: ${themeOptions.primaryColor};` : ''}
            ${themeOptions.secondaryColor ? `--color-secondary: ${themeOptions.secondaryColor};` : ''}
            ${themeOptions.tertiaryColor ? `--color-tertiary: ${themeOptions.tertiaryColor};` : ''}
             --font-size-base: ${themeOptions.fontSize === 'small' ? '14px' : themeOptions.fontSize === 'large' ? '18px' : '16px'};
         }
      `;

      // Call Render
      // @ts-ignore
      if (iframe.contentWindow && iframe.contentWindow.renderPagedContent) {
          // @ts-ignore
          iframe.contentWindow.renderPagedContent(html, fullCss);
      }

    }, 100);

    return () => clearTimeout(timer);
  }, [html, theme, themeOptions, pageSize, customDimensions, customCSS, isReady]);

  return (
    <iframe 
      ref={iframeRef} 
      srcDoc={initialHtml}
      onLoad={() => setIsReady(true)}
      title="PDF Preview"
      className="w-full h-full border-none transition-opacity duration-500 opacity-100"
    />
  );
};

export default PreviewIframe;
