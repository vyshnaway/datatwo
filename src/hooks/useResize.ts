import { useState, useRef, useEffect } from 'react';

const MIN_PERCENT = 20;
const MAX_PERCENT = 80;

export const useResize = (initialPercent: number = 50) => {
    // State stores percentage (0-100)
    const [widthPercentage, setWidthPercentage] = useState(initialPercent);
    const [isResizing, setIsResizing] = useState(false);

    // We store the starting mouse X and the starting percentage
    const resizeRef = useRef<{ startX: number, startPercent: number } | null>(null);

    // Initial width logic removed as we default to 50%

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isResizing || !resizeRef.current) return;

            const currentWindowWidth = window.innerWidth;
            const sidebarWidth = 60; // Approx logic
            const availableSpace = currentWindowWidth - sidebarWidth;

            const deltaPx = e.clientX - resizeRef.current.startX;
            const deltaPercent = (deltaPx / availableSpace) * 100;

            const newPercent = resizeRef.current.startPercent + deltaPercent;

            const constrained = Math.min(Math.max(newPercent, MIN_PERCENT), MAX_PERCENT);

            setWidthPercentage(constrained);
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
        resizeRef.current = { startX: e.clientX, startPercent: widthPercentage };
    };

    const handleResizeReset = () => {
        setWidthPercentage(50);
    };

    return {
        panelWidth: `${widthPercentage}%`, // Return CSS string
        isResizing,
        handleStartResize,
        handleResizeReset,
        setPanelWidth: (w: number | string) => setWidthPercentage(typeof w === 'number' ? w : parseFloat(w))
    };
};
