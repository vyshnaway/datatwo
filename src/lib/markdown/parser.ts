
import DOMPurify from 'dompurify';
import hljs from 'highlight.js';
import { marked } from 'marked';

/**
 * Normalizes markdown and implements custom page break syntax.
 * Double horizontal rules (--- followed by ---) trigger a page break.
 */
export function normalizeMarkdown(input: string): string {
    if (!input) return "";

    let processed = input;

    // Looks for two HRs separated by optional whitespace/newlines
    // Looks for two HRs separated by optional whitespace/newlines
    // Improved regex to handle various newline formats and whitespace
    processed = processed.replace(/(?:^|\n)(?: {0,3}-{3,} *[\r\n]+ *){1,3}-{3,}(?:\n|$)/g, '\n<div class="html2pdf__page-break"></div>\n');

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

        // Configure modern marked with Highlight.js integration via custom renderer
        const renderer = new marked.Renderer();
        renderer.code = ({ text, lang }: { text: string; lang?: string }) => {
            const validLang = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
            const highlighted = hljs.highlight(text, { language: validLang }).value;
            return `<pre><code class="hljs language-${validLang}">${highlighted}</code></pre>`;
        };

        // Fix for marked 12+ API changes: renderer is passed in options but type signature might differ.
        // However, simplest way using Marked options:

        marked.setOptions({
            renderer: renderer,
            gfm: true,
            breaks: true,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any);

        // Synchronous parsing
        const rawHtml = marked.parse(normalized, { async: false }) as string;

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
