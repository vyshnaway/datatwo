
import { PDFGenerator, PageSize, CustomDimensions } from '../../types';

export class ClientHTML2PDFGenerator implements PDFGenerator {
    async generate(elementId: string, filename: string, pageSize: PageSize, customDimensions?: CustomDimensions): Promise<void> {
        // 1. Find source content
        const container = document.getElementById(elementId);
        if (!container) throw new Error("Preview container not found");

        const sourceIframe = container.querySelector('iframe');
        if (!sourceIframe) throw new Error("Source iframe not found");

        const sourceDoc = sourceIframe.contentDocument || sourceIframe.contentWindow?.document;
        if (!sourceDoc) throw new Error("Source document not accessible");

        const sourceRoot = sourceDoc.getElementById('preview-root');
        if (!sourceRoot) throw new Error("Preview root element not found");

        // 2. Create Print Iframe
        const printIframe = document.createElement('iframe');
        printIframe.style.position = 'absolute';
        printIframe.style.width = '0px';
        printIframe.style.height = '0px';
        printIframe.style.border = 'none';
        document.body.appendChild(printIframe);

        const printDoc = printIframe.contentWindow?.document;
        if (!printDoc) {
            document.body.removeChild(printIframe);
            throw new Error("Could not create print document");
        }

        // 3. Construct Page Size CSS
        let sizeCss = '';
        if (pageSize === 'custom' && customDimensions) {
            sizeCss = `@page { size: ${customDimensions.width}mm ${customDimensions.height}mm; margin: 0mm; }`;
        } else {
            // Map standard sizes if needed, or rely on naming (browser support varies)
            // Chrome supports standard names in @page size usually.
            sizeCss = `@page { size: ${pageSize}; margin: 0mm; }`;
        }

        // Hide headers/footers if possible (browser dependent)
        sizeCss += `
            body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; } 
            @media print { 
               .no-print { display: none; } 
               /* Ensure background colors are printed */
               * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            }
        `;

        // 4. Copy Styles and Content
        // We need to copy styles from Source Iframe to Print Iframe
        const styles = Array.from(sourceDoc.querySelectorAll('style, link[rel="stylesheet"]'));
        const headHtml = styles.map(s => s.outerHTML).join('\n');

        // Copy Fonts from Main Doc (if any relevant)
        const mainFonts = Array.from(document.querySelectorAll('link[href*="fonts"]'));
        const fontsHtml = mainFonts.map(s => s.outerHTML).join('\n');

        printDoc.open();
        printDoc.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>${filename}</title>
                ${fontsHtml}
                ${headHtml}
                <style>${sizeCss}</style>
            </head>
            <body>
                ${sourceRoot.outerHTML}
                <script>
                    // Wait for resources then print
                    window.onload = () => {
                        // Some delay for fonts/images
                        setTimeout(() => {
                            window.print();
                            // Cleanup is handled by parent or by timeout, 
                            // but native print blocks JS execution in many browsers until closed.
                            // We can remove iframe after print returns.
                        }, 500);
                    };
                </script>
            </body>
            </html>
        `);
        printDoc.close();

        // 4b. Copy Attributes (Critical for CSS Variables on :root and data-theme selectors)
        try {
            const sourceHtml = sourceDoc.documentElement;
            const printHtml = printDoc.documentElement;
            if (sourceHtml && printHtml) {
                printHtml.className = sourceHtml.className;
                // Append styles to existing style if any, but usually printHtml is clean
                printHtml.style.cssText = sourceHtml.style.cssText;

                Array.from(sourceHtml.attributes).forEach(attr => {
                    if (attr.name !== 'class' && attr.name !== 'style') {
                        printHtml.setAttribute(attr.name, attr.value);
                    }
                });
            }

            const sourceBody = sourceDoc.body;
            const printBody = printDoc.body;
            if (sourceBody && printBody) {
                printBody.className = sourceBody.className;
                printBody.style.cssText = sourceBody.style.cssText; // e.g. padding/margin
                Array.from(sourceBody.attributes).forEach(attr => {
                    if (attr.name !== 'class' && attr.name !== 'style') {
                        printBody.setAttribute(attr.name, attr.value);
                    }
                });
            }
        } catch (e) {
            console.warn("Failed to copy attributes:", e);
        }

        // 5. Cleanup
        // We set a long timeout to ensure the print dialog has time to open.
        // Once opened, the iframe content is usually buffered by the browser print service.
        setTimeout(() => {
            if (document.body.contains(printIframe)) {
                document.body.removeChild(printIframe);
            }
        }, 60 * 1000); // 1 minute cleanup

        // Note: We return Promise<void> immediately as we can't reliably detect print completion/cancellation cross-browser
        return Promise.resolve();
    }

    estimateTime(contentLength: number): number {
        return 1000; // Native print is fast to trigger
    }
}
