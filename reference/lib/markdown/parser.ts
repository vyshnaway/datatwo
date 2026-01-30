
import DOMPurify from 'dompurify';
import hljs from 'highlight.js';

/**
 * Normalizes markdown and implements custom page break syntax.
 * Double horizontal rules (--- followed by ---) trigger a page break.
 */
export function normalizeMarkdown(input: string): string {
  if (!input) return "";
  
  let processed = input;

  // 1. Implementation of custom page break: 
  // Looks for two HRs separated by optional whitespace/newlines
  processed = processed.replace(/^\s*---\s*\n\s*---\s*$/gm, '<div class="html2pdf__page-break"></div>');

  // 2. Standard normalization - ensure lists and bold/italic are clean
  processed = processed
    .replace(/(?<!\*)\*([^\*\s][^\*]*[^\*\s])\*(?!\*)/g, '**$1**')
    .replace(/(?<![a-zA-Z0-9])_([^_]+)_(?![a-zA-Z0-9])/g, '*$1*')
    .replace(/^[\s]*[-\*][\s]+/gm, '* ');

  return processed;
}

export function parseMarkdown(markdown: string): string {
  try {
    const normalized = normalizeMarkdown(markdown);
    
    // Access global marked from CDN script
    const m = (window as any).marked;
    if (!m) {
      console.error("Marked library not found on window object.");
      return `<div class="text-red-500 p-4">Markdown engine unavailable.</div>`;
    }

    // Configure modern marked with Highlight.js integration via custom renderer
    const renderer = new m.Renderer();
    renderer.code = (code: string, language: string) => {
      const validLang = language && hljs.getLanguage(language) ? language : 'plaintext';
      const highlighted = hljs.highlight(code, { language: validLang }).value;
      return `<pre><code class="hljs language-${validLang}">${highlighted}</code></pre>`;
    };

    const parseOptions = {
      gfm: true,
      breaks: true,
      renderer: renderer
    };

    const rawHtml = m.parse(normalized, parseOptions);
    
    return DOMPurify.sanitize(rawHtml, {
      USE_PROFILES: { html: true },
      ADD_TAGS: ['iframe', 'div'],
      ADD_ATTR: ['class', 'id'],
      FORBID_TAGS: ['script', 'style'],
      FORBID_ATTR: ['onerror', 'onclick']
    });
  } catch (error) {
    console.error("Markdown parsing failed:", error);
    return `<div class="text-red-500 font-bold p-4 bg-red-50 rounded">Error rendering content</div>`;
  }
}
