
import React, { useEffect, useRef, useState } from 'react';
import { ThemeType, ThemeOptions, PageSize, CustomDimensions } from '../types';

interface PreviewIframeProps {
  html: string;
  theme: ThemeType;
  themeOptions: ThemeOptions;
  pageSize: PageSize;
  customDimensions: CustomDimensions;
}

const PreviewIframe: React.FC<PreviewIframeProps> = ({ html, theme, themeOptions, pageSize, customDimensions }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isReady, setIsReady] = useState(false);
  const themeCache = useRef<Record<string, string>>({});

  // Initial setup of the iframe content structure
  const initialHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
        <link rel="stylesheet" href="./assets/themes/base.css">
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css">
        <style id="theme-style"></style>
        <style>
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
      if (!themeStyleEl) return;

      if (themeCache.current[theme]) {
        if (themeStyleEl.textContent !== themeCache.current[theme]) {
          themeStyleEl.textContent = themeCache.current[theme];
        }
      } else {
        try {
          const response = await fetch(`./assets/themes/${theme}.css`);
          if (response.ok) {
            const css = await response.text();
            themeCache.current[theme] = css;
            themeStyleEl.textContent = css;
          }
        } catch (err) {
          console.error("Theme CSS fetch failed:", err);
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
  }, [html, theme, themeOptions, pageSize, customDimensions, isReady]);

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
