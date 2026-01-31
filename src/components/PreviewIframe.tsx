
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
        <link rel="stylesheet" href="/assets/themes/base.css">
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
          }
          /* Ensure code blocks look good */
          pre code.hljs {
            padding: 1.5rem;
            border-radius: 0.75rem;
            font-size: 0.9em;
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
             // Explicitly clear styles for 'none' theme
             themeStyleEl.textContent = '';
             return;
         }

         if (themeCache.current[theme]) {
            if (themeStyleEl.textContent !== themeCache.current[theme]) {
               themeStyleEl.textContent = themeCache.current[theme];
            }
         } else {
           try {
             // Don't fetch for none, but we handled it above.
             const response = await fetch(`/assets/themes/${theme}.css`);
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
      
      if (pageSize === 'custom') {
        previewRoot.style.width = `${customDimensions.width}mm`;
        previewRoot.style.minHeight = `${customDimensions.height}mm`;
      } else {
        previewRoot.style.width = '';
        previewRoot.style.minHeight = '';
      }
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
