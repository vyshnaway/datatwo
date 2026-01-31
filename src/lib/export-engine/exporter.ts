
import { ThemeType, ThemeOptions } from '../../types';

/**
 * Handles the generation and download of various file formats.
 */
export class DocumentExporter {
    private static async getThemeStyles(theme: ThemeType): Promise<{ base: string; theme: string }> {
        try {
            // In Next.js, assets are in public folder.
            // We assume /assets/themes/... exists in public.
            const [baseRes, themeRes] = await Promise.all([
                fetch('/assets/themes/base.css'),
                fetch(`/assets/themes/${theme}.css`)
            ]);

            const base = baseRes.ok ? await baseRes.text() : '';
            const themeCss = themeRes.ok ? await themeRes.text() : '';

            return { base, theme: themeCss };
        } catch (error) {
            console.error("Failed to fetch theme styles for export:", error);
            return { base: '', theme: '' };
        }
    }

    static async toHtml(content: string, theme: ThemeType, options: ThemeOptions, title: string) {
        const { base, theme: themeCss } = await this.getThemeStyles(theme);

        // Construct data attributes for theme options
        const dataAttrs = Object.entries(options)
            .map(([k, v]) => `data-${k.replace(/[A-Z]/g, m => "-" + m.toLowerCase())}="${v}"`)
            .join(' ');

        const fullHtml = `<!DOCTYPE html>
<html lang="en" ${dataAttrs}>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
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
        ${base}
        ${themeCss}
        body { 
            margin: 0; 
            padding: 40px; 
            background: #f8fafc; 
            display: flex; 
            justify-content: center;
        }
        .pdf-container {
            max-width: 210mm;
            padding: 20mm;
            background: white;
            box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1);
            min-height: 297mm;
        }
        @media print {
            body { background: white; padding: 0; }
            .pdf-container { box-shadow: none; max-width: none; width: 100%; }
        }
    </style>
</head>
<body>
    <div class="pdf-container theme-${theme}">
        ${content}
    </div>
</body>
</html>`;

        this.download(fullHtml, `${title}.html`, 'text/html');
    }

    static toDocx(content: string, title: string) {
        // Standard trick for HTML to Word: Wrap in Word-recognized HTML namespace
        const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head><meta charset='utf-8'><title>${title}</title>
<style>
  body { font-family: 'Arial', sans-serif; line-height: 1.6; }
  h1 { border-bottom: 2px solid #ccc; padding-bottom: 10px; }
  pre { background: #f4f4f4; padding: 15px; border-radius: 5px; font-family: 'Courier New', monospace; }
</style>
</head><body>`;
        const footer = "</body></html>";
        const source = header + content + footer;

        // Use .doc as it is more compatible with the HTML-injection method
        this.download(source, `${title}.doc`, 'application/msword');
    }

    static toMarkdown(markdown: string, title: string) {
        this.download(markdown, `${title}.md`, 'text/markdown');
    }

    static toText(markdown: string, title: string) {
        // Basic stripping of markdown symbols for a "clean" text export
        const cleanText = markdown
            .replace(/[#*`_]/g, '')
            .replace(/\[(.*?)\]\(.*?\)/g, '$1');
        this.download(cleanText, `${title}.txt`, 'text/plain');
    }

    private static download(content: string, filename: string, mimeType: string) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename.replace(/[^a-z0-9.]/gi, '_').toLowerCase();
        a.click();
        URL.revokeObjectURL(url);
    }
}
