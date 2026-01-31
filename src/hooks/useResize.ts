
import { useState, useRef, useEffect } from 'react';

const PANEL_MIN_WIDTH = 320;
const PANEL_MAX_WIDTH = 1600;

export const useResize = (initialWidth: number = 450) => {
    // Start with a safe default, then sync to window on mount
    const [panelWidth, setPanelWidth] = useState(initialWidth);
    const [isResizing, setIsResizing] = useState(false);
    const resizeRef = useRef<{ startX: number, startWidth: number } | null>(null);

    // Initial 50% width
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const halfScreen = window.innerWidth / 2;
            setPanelWidth(Math.min(Math.max(halfScreen, PANEL_MIN_WIDTH), PANEL_MAX_WIDTH));
        }
    }, []);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isResizing || !resizeRef.current) return;
            const delta = e.clientX - resizeRef.current.startX;
            const newWidth = Math.min(Math.max(resizeRef.current.startWidth + delta, PANEL_MIN_WIDTH), PANEL_MAX_WIDTH);
            setPanelWidth(newWidth);
        };

        const handleMouseUp = () => {
            setIsResizing(false);
            resizeRef.current = null;
        };

        if (isResizing) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isResizing]);

    const handleStartResize = (e: React.MouseEvent) => {
        setIsResizing(true);
        resizeRef.current = { startX: e.clientX, startWidth: panelWidth };
    };

    const handleResizeReset = () => {
        setPanelWidth(450);
    };

    return {
        panelWidth,
        isResizing,
        handleStartResize,
        handleResizeReset,
        setPanelWidth
    };
};
