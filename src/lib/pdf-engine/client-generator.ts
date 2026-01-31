
import { PDFGenerator, PageSize, CustomDimensions } from '../../types';
// import html2pdf from 'html2pdf.js'; // Removed for SSR safety

export class ClientHTML2PDFGenerator implements PDFGenerator {
    async generate(elementId: string, filename: string, pageSize: PageSize, customDimensions?: CustomDimensions): Promise<void> {
        const container = document.getElementById(elementId);
        if (!container) throw new Error("Preview container not found");

        const iframe = container.querySelector('iframe');
        if (!iframe) throw new Error("Preview iframe not found");

        const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
        if (!iframeDoc) throw new Error("Preview document not accessible");

        const element = iframeDoc.getElementById('preview-root');
        if (!element) throw new Error("Preview root element not found");

        // Wait for all fonts to be ready in both contexts
        await Promise.all([
            document.fonts.ready,
            iframeDoc.fonts.ready
        ]);

        // Create a temporary rendering container in the main document context
        const tempDiv = document.createElement('div');
        tempDiv.style.position = 'absolute';
        tempDiv.style.left = '-9999px';
        tempDiv.style.top = '-9999px';
        tempDiv.style.width = element.style.width || '210mm';
        tempDiv.id = 'temp-pdf-render-context';

        // Clone the content
        const contentClone = element.cloneNode(true) as HTMLElement;
        tempDiv.appendChild(contentClone);

        // Import styles from the iframe to the main document context
        const iframeStyles = iframeDoc.querySelectorAll('style, link[rel="stylesheet"]');
        iframeStyles.forEach(s => {
            const clonedStyle = s.cloneNode(true);
            tempDiv.appendChild(clonedStyle);
        });

        // Also include main document fonts and basic styles
        const mainStyles = document.querySelectorAll('link[href*="fonts.googleapis.com"]');
        mainStyles.forEach(s => tempDiv.appendChild(s.cloneNode(true)));

        document.body.appendChild(tempDiv);

        const formatMap: Record<PageSize, string | [number, number]> = {
            'a4': 'a4',
            'letter': 'letter',
            'legal': 'legal',
            'tabloid': 'tabloid',
            'a3': 'a3',
            'a5': 'a5',
            'custom': customDimensions ? [customDimensions.width, customDimensions.height] as [number, number] : 'a4'
        };

        const opt = {
            margin: 10,
            filename: `${filename.replace(/[^a-z0-9]/gi, '_')}.pdf`,
            image: { type: 'jpeg' as const, quality: 0.98 },
            html2canvas: {
                scale: 2,
                useCORS: true,
                letterRendering: true,
                logging: false,
                allowTaint: true
            },
            jsPDF: { unit: 'mm', format: formatMap[pageSize], orientation: 'portrait' as const },
            pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
        };

        try {
            // Small delay to ensure styles are applied to the cloned DOM
            await new Promise(resolve => setTimeout(resolve, 500));

            // Dynamic import to avoid SSR issues
            const html2pdf = (await import('html2pdf.js')).default;
            await html2pdf().set(opt).from(contentClone).save();
        } catch (error: unknown) {
            console.error("PDF Generation Error:", error);
            const message = error instanceof Error ? error.message : String(error);
            const isCanvasError = message.toLowerCase().includes('canvas');
            throw new Error(isCanvasError ? "Document is too complex for browser memory. Try reducing images or code blocks." : "PDF Generation failed.");
        } finally {
            // Clean up the temporary DOM
            if (document.body.contains(tempDiv)) {
                document.body.removeChild(tempDiv);
            }
        }
    }

    estimateTime(contentLength: number): number {
        return Math.max(2000, Math.min(10000, contentLength * 1.2));
    }
}
