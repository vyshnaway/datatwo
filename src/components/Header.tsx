
import React from 'react';
import { BookOpen, Library, FileText, X, Plus, User as UserIcon } from 'lucide-react';
import { useStore } from '../store/useStore';
import { TabState, ViewState } from '../types';

interface HeaderProps {
    currentView: ViewState;
    setCurrentView: (view: ViewState) => void;
    activeTab: TabState;
    setActiveTab: (tab: TabState) => void;
    openTabIds: string[];
    onCloseTab: (id: string, e: React.MouseEvent) => void;
    isSaving: boolean;
    onNewDocument: () => void;
    onOpenLibrary: () => void;
    onOpenAuth: () => void;
}

const Header: React.FC<HeaderProps> = ({
    currentView,
    setCurrentView,
    activeTab,
    setActiveTab,
    openTabIds,
    onCloseTab,
    isSaving,
    onNewDocument,
    onOpenLibrary,
    onOpenAuth
}) => {
    const { history, activeHistoryId, user, loadFromHistory } = useStore();

    return (
        <header className="h-14 shrink-0 bg-white/50 backdrop-blur-md border-b border-border flex items-center px-8 z-30 relative">
            <div className="flex items-center h-full gap-2">
                <div 
                    className="flex items-center gap-2 pr-4 cursor-pointer group " 
                    onClick={() => setCurrentView('home')}
                >
                    <span className="font-serif font-black text-white text-xl bg-brand hover:bg-black transition-opacity duration-200 rounded-sm px-2 py-0.5 tracking-tight">Dox2</span>
                </div>
                
                <div className="h-6 w-px bg-border mx-1 hidden md:block" />

                <div className="hidden md:flex items-center h-full gap-2 pl-1">
                    <button 
                        onClick={onOpenLibrary}
                        aria-label="Open Project Library"
                        className={`h-9 px-4 flex items-center gap-2 rounded-xl transition-all text-xs font-bold ${
                            currentView === 'editor' && activeTab === 'library' 
                            ? 'bg-white text-foreground shadow-sm ring-1 ring-black/5' 
                            : 'text-slate-500 border border-black/5 hover:bg-slate-200/50 hover:text-slate-700'
                        }`}
                    >
                        <Library size={16} /> Library
                    </button>
                    
                    {openTabIds.map(tabId => {
                        const tabDoc = history.find(h => h.id === tabId);
                        if (!tabDoc) return null;
                        const isActive = activeHistoryId === tabId && currentView === 'editor' && activeTab !== 'library';
                        
                        return (
                            <div 
                                key={tabId}
                                className={`relative h-9 min-w-[140px] max-w-[200px] px-4 flex items-center justify-between gap-3 rounded-xl transition-all text-xs font-bold cursor-pointer group/tab ${
                                    isActive 
                                    ? 'bg-white text-foreground shadow-sm ring-1 ring-black/5' 
                                    : 'text-slate-500 border border-black/5 hover:bg-slate-200/50 hover:text-slate-700'
                                }`}
                                onClick={() => { 
                                    loadFromHistory(tabId);  
                                    setCurrentView('editor'); 
                                    if (activeTab === 'library') setActiveTab('edit'); 
                                }}
                            >
                                <div className="flex items-center gap-2 truncate flex-1">
                                    <FileText size={14} className={isActive ? 'text-brand' : 'text-slate-400'} />
                                    <span className="truncate">{tabDoc.title || 'Untitled'}</span>
                                </div>

                                {/* Hover Metadata Tooltip */}
                                <div className="absolute top-full left-0 mt-3 w-64 bg-foreground text-background p-4 rounded-xl shadow-2xl z-100 hidden group-hover/tab:block animate-in fade-in zoom-in-95 duration-200 pointer-events-none">
                                    <div className="space-y-2">
                                        <div>
                                            <p className="font-bold text-xs text-white leading-tight">{tabDoc.title || 'Untitled Project'}</p>
                                            {tabDoc.projectDescription && <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">{tabDoc.projectDescription}</p>}
                                        </div>
                                        
                                        <div className="pt-2 border-t border-slate-700 flex items-center justify-between text-[9px] font-medium text-slate-500 uppercase tracking-widest">
                                            <span>Last Edited</span>
                                            <span>{new Date(tabDoc.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                    </div>
                                    {/* Arrow */}
                                    <div className="absolute -top-1 left-6 w-2 h-2 bg-foreground transform rotate-45" />
                                </div>

                                {/* Status / Close Slot */}
                                <div className="ml-auto pl-2 flex items-center justify-center w-6 h-6 shrink-0">
                                    <button 
                                        onClick={(e) => onCloseTab(tabId, e)} 
                                        className="hidden group-hover/tab:flex items-center justify-center w-5 h-5 rounded-full hover:bg-black/10 text-slate-500 transition-colors"
                                    >
                                        <X size={12} />
                                    </button>
                                    
                                    <div className="flex group-hover/tab:hidden items-center justify-center w-5 h-5">
                                         <div className={`w-1.5 h-1.5 rounded-full transition-colors ${
                                             isActive 
                                             ? (isSaving ? 'bg-brand animate-pulse' : 'bg-brand') 
                                             : 'bg-slate-300'
                                         }`} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    <button 
                        onClick={onNewDocument} 
                        className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-400 hover:bg-brand/10 hover:text-brand transition-all ml-1"
                        title="Create New"
                    >
                        <Plus size={18} />
                    </button>
                </div>
            </div>

            <div className="flex-1" />

            <div className="flex items-center gap-3">
                {user.tier.id === 'anonymous' ? (
                    <button 
                        onClick={onOpenAuth} 
                        className="h-9 px-4 flex items-center justify-center bg-brand text-white hover:bg-black rounded-xl transition-all text-xs font-bold gap-2 shadow-sm"
                    >
                        <UserIcon size={14} /> Sign In
                    </button>
                ) : (
                    <div 
                        className="w-8 h-8 rounded-full bg-sidebar border border-border flex items-center justify-center text-foreground text-xs font-bold shadow-sm cursor-pointer hover:ring-2 ring-brand/20 transition-all text-[10px]" 
                        onClick={onOpenAuth}
                    >
                        {(user.email||"!")[0].toUpperCase()}
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;
