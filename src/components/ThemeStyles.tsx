
import React from 'react';

const ThemeStyles: React.FC = () => {
  return (
    <style dangerouslySetInnerHTML={{ __html: `
      /* Customization via :root[data-*] attributes */
      :root[data-font-size="small"] .pdf-container { font-size: 9pt; }
      :root[data-font-size="medium"] .pdf-container { font-size: 11pt; }
      :root[data-font-size="large"] .pdf-container { font-size: 14pt; }

      :root[data-spacing="compact"] .pdf-container p { margin-bottom: 0.4em; }
      :root[data-spacing="relaxed"] .pdf-container p { margin-bottom: 1.4em; }

      :root[data-accent-color="blue"] .pdf-container h1 { border-color: #2563eb; color: #1e40af; }
      :root[data-accent-color="orange"] .pdf-container h1 { border-color: #FF9F43; color: #D6893A; } /* Darker orange for text */
      :root[data-accent-color="green"] .pdf-container h1 { border-color: #059669; color: #064e3b; }
      :root[data-accent-color="red"] .pdf-container h1 { border-color: #dc2626; color: #7f1d1d; }
      :root[data-accent-color="slate"] .pdf-container h1 { border-color: #475569; color: #0f172a; }

      .pdf-container {
        font-family: system-ui, -apple-system, sans-serif;
        line-height: 1.5;
        color: #1e293b;
        background: white;
        transition: all 0.2s ease;
      }

      .pdf-container h1 { font-size: 2.5em; border-bottom: 3px solid #cbd5e1; padding-bottom: 0.2em; }
      .pdf-container h2 { font-size: 1.8em; }
      .pdf-container h3 { font-size: 1.3em; }

      /* Page Break Styling */
      .html2pdf__page-break {
        page-break-after: always;
        height: 0;
        margin: 0;
        border: none;
      }

      @media screen {
        .html2pdf__page-break {
          height: 30px;
          margin: 40px -20mm;
          background: #f8fafc;
          position: relative;
          border-top: 2px dashed #e2e8f0;
          border-bottom: 2px dashed #e2e8f0;
        }
        .html2pdf__page-break::after {
          content: '✂️ PAGE BREAK';
          position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
          font-size: 11px; font-weight: 900; color: #94a3b8; background: #f8fafc; padding: 0 15px;
        }
      }

      /* Specific Theme Overrides */
      .theme-formal { font-family: Georgia, Cambria, "Times New Roman", Times, serif; }
      .theme-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      
      :root[data-show-line-numbers="true"] .pdf-container pre {
        border-left: 6px solid #10b981;
        padding-left: 2rem;
      }

      /* Fixed Sizing Classes */
      .size-a4 { width: 210mm; min-height: 297mm; }
      .size-letter { width: 215.9mm; min-height: 279.4mm; }
      .size-legal { width: 215.9mm; min-height: 355.6mm; }
      .size-tabloid { width: 279.4mm; min-height: 431.8mm; }
      .size-a3 { width: 297mm; min-height: 420mm; }
      .size-a5 { width: 148mm; min-height: 210mm; }

      #pdf-preview-content {
        background: white;
        margin: 0 auto;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
        padding: 20mm;
        box-sizing: border-box;
      }

      @media print {
        #pdf-preview-content {
          margin: 0 !important;
          box-shadow: none !important;
          width: 100% !important;
        }
      }
    `}} />
  );
};

export default ThemeStyles;
