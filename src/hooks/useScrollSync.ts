
import { useEffect, useRef } from 'react';

export const useScrollSync = (enabled: boolean) => {
    const isScrolling = useRef(false);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (!enabled) return;

        const textarea = document.getElementById('editor-textarea') as HTMLTextAreaElement;
        // Search for iframe - might load later, so we might need a retry or observer
        // But for now, we assume it's mounted if 'mixed' mode is active
        const getIframe = () => document.querySelector('#preview-iframe-container iframe') as HTMLIFrameElement;

        if (!textarea) return;

        const syncPreview = () => {
            const iframe = getIframe();
            if (!iframe || !iframe.contentDocument || !iframe.contentWindow) return;

            if (isScrolling.current) return;
            isScrolling.current = true;

            const percentage = textarea.scrollTop / (textarea.scrollHeight - textarea.clientHeight);

            const iframeDoc = iframe.contentDocument;
            // Try to scroll the document element or body
            const height = Math.max(
                iframeDoc.body.scrollHeight, iframeDoc.body.offsetHeight,
                iframeDoc.documentElement.clientHeight, iframeDoc.documentElement.scrollHeight, iframeDoc.documentElement.offsetHeight
            ) - iframe.clientHeight; // Wait, we scroll the window

            // Scroll iframe window
            // Approximate max scroll
            const maxScroll = iframeDoc.documentElement.scrollHeight - iframe.contentWindow.innerHeight;
            iframe.contentWindow.scrollTo(0, maxScroll * percentage);

            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            timeoutRef.current = setTimeout(() => { isScrolling.current = false; }, 50);
        };

        const syncEditor = () => {
            const iframe = getIframe();
            if (!iframe || !iframe.contentWindow) return;

            if (isScrolling.current) return;
            isScrolling.current = true;

            const win = iframe.contentWindow;
            const maxScroll = win.document.documentElement.scrollHeight - win.innerHeight;
            if (maxScroll <= 0) return;

            const percentage = win.scrollY / maxScroll;

            const targetScroll = percentage * (textarea.scrollHeight - textarea.clientHeight);
            textarea.scrollTo(0, targetScroll);

            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            timeoutRef.current = setTimeout(() => { isScrolling.current = false; }, 50);
        };

        // Attach listeners
        textarea.addEventListener('scroll', syncPreview);

        // Attaching to iframe is tricky because 'load' might happen later
        // Use an interval or load listener if not ready
        let iframeCleanup: (() => void) | undefined;

        const attachIframe = () => {
            const iframe = getIframe();
            if (iframe) {
                if (iframe.contentWindow) {
                    iframe.contentWindow.addEventListener('scroll', syncEditor);
                    iframeCleanup = () => iframe.contentWindow?.removeEventListener('scroll', syncEditor);
                } else {
                    iframe.addEventListener('load', () => {
                        iframe.contentWindow?.addEventListener('scroll', syncEditor);
                        iframeCleanup = () => iframe.contentWindow?.removeEventListener('scroll', syncEditor);
                    });
                }
            }
        };

        // Try attaching
        attachIframe();
        // Retry shortly in case iframe creates logic async
        const retryTimer = setTimeout(attachIframe, 500);

        return () => {
            textarea.removeEventListener('scroll', syncPreview);
            if (iframeCleanup) iframeCleanup();
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            clearTimeout(retryTimer);
        };
    }, [enabled]);
};
