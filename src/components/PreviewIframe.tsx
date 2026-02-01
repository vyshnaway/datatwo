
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
        </style>
        <style id="theme-style"></style>
        <style id="custom-style"></style>
        <style>
          ::-webkit-scrollbar { display: none; }
          html { scrollbar-width: none; }
          body { 
            margin: 0; 
            background: #f1f5f9; 
            display: flex; 
            justify-content: center; 
            padding: 40px 0; 
            min-height: 100vh;
            font-family: 'Inter', sans-serif;
            -webkit-print-color-adjust: exact;
          }
          #preview-root { 
            background: white; 
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1); 
            padding: 20mm; 
            box-sizing: border-box; 
            transition: opacity 0.2s ease-in-out;
            width: 210mm; /* Default A4 */
            min-height: 297mm;
            overflow: hidden;
            position: relative;
          }
          
          /* Auto Page Break Visual Guide (Screen Only) */
          @media screen {
            #preview-root {
               /* Create a dashed line every --page-height */
               background-image: linear-gradient(to bottom, transparent calc(100% - 1px), #e2e8f0 calc(100% - 1px));
               background-size: 100% var(--page-height, 297mm);
               background-repeat: repeat-y;
            }
          }
          /* Ensure code blocks look good */
          pre code.hljs {
            padding: 1.5rem;
            border-radius: 0.75rem;
            font-size: 0.9em;
          }

          /* Page Break Styling */
          .html2pdf__page-break {
            page-break-after: always;
            break-after: page;
            height: 0;
            margin: 0;
            border: none;
          }

          @media screen {
            .html2pdf__page-break {
              height: 40px; 
              margin: 60px -20mm;
              background: #f1f5f9;
              border-top: 1px dashed #cbd5e1;
              border-bottom: 1px dashed #cbd5e1;
              display: flex;
              align-items: center;
              justify-content: center;
              position: relative;
            }
            .html2pdf__page-break::after {
              content: '✂️ PAGE BREAK';
              font-size: 11px; 
              font-weight: 900; 
              color: #94a3b8; 
              background: #f8fafc; 
              padding: 0 15px;
            }
          }
        </style>
      </head>
      <body>
        <div id="preview-root" class="pdf-container"></div>
      </body>
    </html>
  `;

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || !isReady) return;

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) return;

    const updateThemeStyles = async () => {
      const themeStyleEl = doc.getElementById('theme-style') as HTMLStyleElement;
      const customStyleEl = doc.getElementById('custom-style') as HTMLStyleElement;

      // Update Custom CSS
      if (customStyleEl) {
         if (customStyleEl.textContent !== (customCSS || '')) {
            customStyleEl.textContent = customCSS || '';
         }
      }

      if (themeStyleEl) {
         if (theme === 'none') {
             themeStyleEl.textContent = '';
         } else {
             // 1. Fetch Base CSS (Always needed)
             try {
                // Check if base style element exists, if not create it
                let baseStyleEl = doc.getElementById('base-style') as HTMLStyleElement;
                if (!baseStyleEl) {
                    baseStyleEl = doc.createElement('style');
                    baseStyleEl.id = 'base-style';
                    doc.head.insertBefore(baseStyleEl, themeStyleEl);
                }

                // Simple cache-First strategy or Network-First? For dev, network first (timestamp).
                // In prod, simple fetch.
                const ts = new Date().getTime();
                const baseRes = await fetch(`/assets/themes/base.css?v=${ts}`);
                if (baseRes.ok) {
                    baseStyleEl.textContent = await baseRes.text();
                }
             } catch (e) { console.error("Base CSS fetch error", e); }

             // 2. Fetch Theme CSS
             if (themeCache.current[theme]) {
                if (themeStyleEl.textContent !== themeCache.current[theme]) {
                   themeStyleEl.textContent = themeCache.current[theme];
                }
             } else {
               try {
                 const response = await fetch(`/assets/themes/${theme}.css?v=${Date.now()}`); // busting cache
                 if (response.ok) {
                   const css = await response.text();
                   themeCache.current[theme] = css;
                   themeStyleEl.textContent = css;
                 }
               } catch (err) {
                 console.error("Theme CSS fetch failed:", err);
               }
             }
         }
      }
    };

    // 1. Update Theme Styles
    updateThemeStyles();

    // 2. Update Theme Data Attributes on html element
    const root = doc.documentElement;
    Object.entries(themeOptions).forEach(([key, value]) => {
      const attr = `data-${key.replace(/[A-Z]/g, m => "-" + m.toLowerCase())}`;
      if (root.getAttribute(attr) !== String(value)) {
        root.setAttribute(attr, String(value));
      }
    });

    // Apply Custom Colors as CSS Variables
    if (themeOptions.primaryColor) root.style.setProperty('--color-accent', themeOptions.primaryColor);
    if (themeOptions.primaryColor) root.style.setProperty('--color-primary', themeOptions.primaryColor);
    if (themeOptions.secondaryColor) root.style.setProperty('--color-secondary', themeOptions.secondaryColor);
    if (themeOptions.tertiaryColor) root.style.setProperty('--color-tertiary', themeOptions.tertiaryColor);

    // 3. Update Content and Sizing
    const previewRoot = doc.getElementById('preview-root');
    if (previewRoot) {
      const nextClassName = `pdf-container theme-${theme} size-${pageSize}`;
      if (previewRoot.className !== nextClassName) {
        previewRoot.className = nextClassName;
      }
      
      if (previewRoot.innerHTML !== html) {
        previewRoot.innerHTML = html;
      }
      
      let heightVal = '297mm'; // Default A4
      if (pageSize === 'custom') {
        heightVal = `${customDimensions.height}mm`;
        previewRoot.style.width = `${customDimensions.width}mm`;
        previewRoot.style.minHeight = heightVal;
      } else {
        previewRoot.style.width = '';
        previewRoot.style.minHeight = '';
        
      // Map other sizes
        const sizeMap: Record<string, string> = {
            'a4': '297mm',
            'letter': '279.4mm',
            'legal': '355.6mm',
            'tabloid': '431.8mm',
            'a3': '420mm',
            'a5': '210mm'
        };
        if (sizeMap[pageSize]) heightVal = sizeMap[pageSize];
      }

      // Set CSS Variable for page height to drive the visual guide
      previewRoot.style.setProperty('--page-height', heightVal);

      // Create Dynamic SVG for Auto Page Break Widget
      // We need it to match the page height so it repeats correctly at the break
      const badgeSvg = `
        <svg width="100%" height="${heightVal}" xmlns="http://www.w3.org/2000/svg">
          <defs>
             <linearGradient id="line" x1="0" y1="0" x2="1" y2="0">
               <stop offset="0%" stop-color="#cbd5e1" stop-opacity="0.5" />
               <stop offset="100%" stop-color="#cbd5e1" stop-opacity="0.5" />
             </linearGradient>
          </defs>
          <!-- Dashed Line at Bottom -->
          <line x1="0" y1="100%" x2="100%" y2="100%" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="8 8" />
          
          <!-- Badge Centered at Bottom -->
          <g transform="translate(0, -12)"> <!-- Shift up by half badge height approx -->
             <svg x="50%" y="100%" overflow="visible">
               <g transform="translate(-60, -12)"> <!-- Center 120px wide badge -->
                  <rect width="120" height="24" rx="6" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1" />
                  <text x="60" y="16" font-family="system-ui, sans-serif" font-size="10" font-weight="900" fill="#94a3b8" text-anchor="middle">✂️ PAGE BREAK</text>
               </g>
             </svg>
          </g>
        </svg>
      `.replace(/\n/g, '').trim();
      
      const encodedSvg = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(badgeSvg)}`;
      previewRoot.style.backgroundImage = `url("${encodedSvg}")`;
      previewRoot.style.backgroundRepeat = 'repeat-y';
      // Background size is automatically handled if SVG has height, but explicit size matches tile
      previewRoot.style.backgroundSize = `100% ${heightVal}`;
    }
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
