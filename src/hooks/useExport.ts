
import { useState, useRef, useEffect } from 'react';
import { DocumentExporter } from '../lib/export-engine/exporter';
import { getPDFGenerator } from '../lib/pdf-engine/factory';
import { ThemeType, ThemeOptions, PageSize, CustomDimensions, PDFGenerator } from '../types';

interface UseExportProps {
    markdown: string;
    parsedHtml: string;
    theme: ThemeType;
    themeOptions: ThemeOptions;
    pageSize: PageSize;
    customDimensions: CustomDimensions;
    title: string;
}

export const useExport = () => {
    const [isExporting, setIsExporting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const generatorRef = useRef<PDFGenerator | null>(null);

    useEffect(() => {
        generatorRef.current = getPDFGenerator();
    }, []);

    const executePdfExport = async (title: string, pageSize: PageSize, customDimensions: CustomDimensions) => {
        try {
            if (!generatorRef.current) return;
            await generatorRef.current.generate('preview-iframe-container', title, pageSize, customDimensions);
        } catch (err: unknown) {
            console.error("PDF Generation Error:", err);
            setError("PDF Generation failed.");
        } finally {
            setIsExporting(false);
        }
    };

    const handleExport = async (
        format: 'pdf' | 'docx' | 'html' | 'md' | 'txt',
        props: UseExportProps
    ) => {
        setIsExporting(true);
        setError(null);

        try {
            if (format === 'pdf') {
                return; // Wait for Interstitial
            }

            if (format === 'html') {
                await DocumentExporter.toHtml(props.parsedHtml, props.theme, props.themeOptions, props.title);
            } else if (format === 'docx') {
                DocumentExporter.toDocx(props.parsedHtml, props.title);
            } else if (format === 'md') {
                DocumentExporter.toMarkdown(props.markdown, props.title);
            } else if (format === 'txt') {
                DocumentExporter.toText(props.markdown, props.title);
            }

            setIsExporting(false);

        } catch (err: unknown) {
            console.error("Export Failed:", err);
            const message = err instanceof Error ? err.message : String(err);
            setError(`Export failed: ${message}`);
            setIsExporting(false);
        }
    };

    return {
        isExporting,
        setIsExporting,
        error,
        setError,
        handleExport,
        executePdfExport
    };
};
