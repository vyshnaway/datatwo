
import React, { useMemo } from 'react';
import { useStore } from '../../store/useStore';
import { TabState } from '../../types';
import { Hash } from 'lucide-react';

interface TOCTabProps {
    setActiveTab: (tab: TabState) => void;
}

interface TOCItem {
    level: number;
    text: string;
    line: number;
    slug: string;
}

const TOCTab: React.FC<TOCTabProps> = ({ setActiveTab }) => {
    const { markdown } = useStore();

    const toc = useMemo(() => {
        const lines = markdown.split('\n');
        const items: TOCItem[] = [];
        
        lines.forEach((line, index) => {
            const match = line.match(/^(#{1,6})\s+(.*)/);
            if (match) {
                const text = match[2].trim();
                // Basic slug generation to match marked/github style semi-closely
                const slug = text
                    .toLowerCase()
                    .replace(/[^\w\s-]/g, '')
                    .replace(/\s+/g, '-');
                
                items.push({
                    level: match[1].length,
                    text: text,
                    line: index, // 0-indexed line number
                    slug: slug
                });
            }
        });
        return items;
    }, [markdown]);

    const handleNavigate = (item: TOCItem) => {
        // 1. Switch to Editor
        setActiveTab('edit');

        // 2. Wait for mount, then scrollTo
        setTimeout(() => {
            // Scroll Editor
            const textarea = document.getElementById('editor-textarea') as HTMLTextAreaElement;
            if (textarea) {
                const lineHeight = 24; // Approximation or getComputedStyle
                // Better approach: scroll to percentage based on line/totalLines
                // But simplified: line * lineHeight
                // Even better: use selectionStart/End to move cursor
                
                // Set cursor position
                // Calculate position in string up to that line
                const lines = markdown.split('\n');
                let charIndex = 0;
                for (let i = 0; i < item.line; i++) {
                    charIndex += lines[i].length + 1; // +1 for newline
                }
                
                textarea.focus();
                textarea.setSelectionRange(charIndex, charIndex + item.text.length + item.level + 1);
                
                // Scroll into view - rough calculation usually works for monospaced textarea
                // Using blur/focus trick often centers it, or scrollIntoView
                const blur = textarea.blur;
                // textarea.blur();
                // textarea.focus(); 
                // native implementations vary. 
                
                // Let's try explicit scroll calculation roughly
                // const totalLines = lines.length;
                // const percent = item.line / totalLines;
                // textarea.scrollTop = textarea.scrollHeight * percent;
                
                // More precise:
                 textarea.blur();
                 textarea.focus(); 
                 // This often jumps the browser to the cursor.
            }

            // Scroll Preview
            const iframe = document.querySelector('#preview-iframe-container iframe') as HTMLIFrameElement;
            if (iframe && iframe.contentDocument) {
                // Try finding by ID
                let target = iframe.contentDocument.getElementById(item.slug);
                if (!target) {
                    // Fallback: try finding header by text content if slug failed
                     const headers = Array.from(iframe.contentDocument.querySelectorAll(`h${item.level}`));
                     target = headers.find(h => h.textContent?.includes(item.text)) as HTMLElement;
                }

                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        }, 100);
    };

    if (toc.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center animate-in fade-in">
                <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                    <Hash size={32} className="opacity-50" />
                </div>
                <h3 className="font-bold text-foreground mb-2">No Headings Found</h3>
                <p className="text-xs max-w-[200px]">Add headings using Markdown syntax (# Title) to see the table of contents.</p>
            </div>
        );
    }

    const [activeSlug, setActiveSlug] = React.useState<string>('');

    React.useEffect(() => {
        const textarea = document.getElementById('editor-textarea') as HTMLTextAreaElement;
        if (!textarea) return;

        const handleScroll = () => {
             // Calculate current line based on scroll percentage or selection
             // Simpler approach: find line index by line-height estimation (assuming mostly uniform)
             // OR: iterate headings and see which one is just above the current lines shown?
             // Best for markdown editor:
             // 1. Get raw text. 2. Calculate offset from scroll. 3. Find heading before offset.
             
             // Rough estimation using line height (approx 24px)
             const lineHeight = 24; 
             const currentLine = Math.floor(textarea.scrollTop / lineHeight);
             
             // Find closest TOC item before this line
             let activeItem = toc[0];
             for (let i = 0; i < toc.length; i++) {
                 if (toc[i].line <= currentLine + 5) { // +5 to give some buffer
                     activeItem = toc[i];
                 } else {
                     break;
                 }
             }
             if (activeItem) setActiveSlug(activeItem.slug);
        };

        textarea.addEventListener('scroll', handleScroll);
        // Initial check
        handleScroll();

        return () => textarea.removeEventListener('scroll', handleScroll);
    }, [toc]);

    // ... (rest of render)
    
    return (
        <div className="h-full overflow-y-auto p-4 animate-in fade-in slide-in-from-left-4 duration-300">
             <div className="mb-6 flex items-center gap-2 pb-4 border-b border-border/50">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Table of Contents</span>
                <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full text-[10px] font-bold">{toc.length}</span>
            </div>
            
            <div className="space-y-1">
                {toc.map((item, i) => (
                    <button
                        key={i}
                        onClick={() => handleNavigate(item)}
                        className={`w-full text-left py-2 px-3 rounded-lg transition-colors group flex items-center gap-3 ${
                            activeSlug === item.slug 
                            ? 'bg-brand/5' 
                            : 'hover:bg-black/5'
                        }`}
                        style={{ paddingLeft: `${(item.level - 1) * 16 + 12}px` }}
                    >
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
                            activeSlug === item.slug ? 'bg-brand' : 
                            item.level === 1 ? 'bg-brand/50' : 'bg-slate-300 group-hover:bg-slate-400'
                        }`} />
                        <span className={`text-sm truncate transition-colors ${
                            activeSlug === item.slug ? 'font-bold text-brand' :
                            item.level === 1 ? 'font-bold text-foreground' : 'text-slate-600 font-medium'
                        }`}>
                            {item.text}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default TOCTab;
