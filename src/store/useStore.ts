
import { create } from 'zustand';
import { ThemeType, PageSize, UserTier, UsageRecord, ThemeOptions, CustomDimensions, HistoryItem, NoteItem, NoteColor } from '../types';
import { TIERS, INITIAL_MARKDOWN, GUIDE_MARKDOWN } from '../constants';

interface AppState {
    markdown: string;
    notes: NoteItem[];
    theme: ThemeType;
    themeOptions: ThemeOptions;
    pageSize: PageSize;
    customDimensions: CustomDimensions;
    customCSS?: string;
    customConfig?: string;
    viewMode: 'editor' | 'mixed';
    scrollSync: boolean;
    previewZoom: number;
    history: HistoryItem[];
    currentSessionId: string;
    activeHistoryId: string | null;
    user: {
        tier: UserTier;
        usage: UsageRecord;
        email?: string | null;
    };
    setMarkdown: (md: string) => void;
    addNote: (title: string, content: string, color: NoteColor) => boolean;
    updateNote: (id: string, updates: Partial<NoteItem>) => void;
    removeNote: (id: string) => void;
    setTheme: (theme: ThemeType) => void;
    setThemeOptions: (options: Partial<ThemeOptions>) => void;
    setPageSize: (size: PageSize) => void;
    setCustomDimensions: (dims: Partial<CustomDimensions>) => void;
    setViewMode: (mode: 'editor' | 'mixed') => void;
    setScrollSync: (enabled: boolean) => void;
    setPreviewZoom: (zoom: number) => void;
    incrementUsage: () => void;

    // History Actions
    saveVersion: () => void;
    createVersion: () => boolean;
    loadFromHistory: (id: string) => void;
    removeFromHistory: (id: string) => void;
    removeSessionFromHistory: (sessionId: string) => void;
    updateProjectMetadata: (updates: { title?: string; projectDescription?: string }) => void;
    updateActiveMetadata: (updates: { versionName?: string; description?: string; assetSourceUrl?: string; customCSS?: string; customConfig?: string }) => void;
    newDocument: () => boolean;
    createGuide: () => boolean;
    importDocument: (markdown: string) => boolean;
    saveSession: () => void;

    // Auth Actions
    login: (email: string) => void; // We'll handle the actual async Auth call in the component for now to keep store sync simple, or we can move it here. 
    // Actually, let's keep the store as a state holder and sync it.
    // Better pattern: Store holds the user object. Components call Supabase.
    // BUT user asked to "setup auth login", suggesting I should wire it up.
    // Let's add setUser to update state from Supabase session.
    setUser: (email: string | undefined) => void;
    logout: () => void;
}

const STORAGE_KEYS = {
    SESSION: 'dex_current_session_v7',
    HISTORY: 'dex_library_v7',
    USAGE: 'dex_usage_v7'
};

const generateId = () => {
    try {
        return crypto.randomUUID();
    } catch {
        return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
    }
};

const isClient = typeof window !== 'undefined';

const safeParse = <T>(key: string, fallback: T): T => {
    if (!isClient) return fallback;
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : fallback;
    } catch {
        return fallback;
    }
};

// Only access localStorage if client-side
const getStoredUsage = (): UsageRecord => {
    const parsed = safeParse<UsageRecord | null>(STORAGE_KEYS.USAGE, null);
    const today = new Date().toISOString().split('T')[0];
    if (parsed && parsed.lastReset === today) return parsed;
    return { count: 0, lastReset: today };
};

const getStoredHistory = (): HistoryItem[] => safeParse(STORAGE_KEYS.HISTORY, []);
const getStoredSession = () => safeParse<Partial<AppState> | null>(STORAGE_KEYS.SESSION, null);

// Initialize state (use null or defaults if server-side)
const persistedSession = isClient ? getStoredSession() : null;

export const useStore = create<AppState>((set, get) => ({
    markdown: persistedSession?.markdown ?? INITIAL_MARKDOWN,
    notes: persistedSession?.notes ?? [],
    theme: persistedSession?.theme ?? 'modern',
    themeOptions: persistedSession?.themeOptions ?? {
        fontSize: 'medium',
        accentColor: 'orange',
        spacing: 'compact',
        showLineNumbers: false
    },
    pageSize: persistedSession?.pageSize ?? 'a4',
    customDimensions: persistedSession?.customDimensions ?? { width: 210, height: 297 },
    customCSS: persistedSession?.customCSS ?? '',
    customConfig: persistedSession?.customConfig ?? '',
    viewMode: persistedSession?.viewMode ?? 'editor',
    scrollSync: persistedSession?.scrollSync ?? true,
    previewZoom: persistedSession?.previewZoom ?? 0.85,
    history: isClient ? getStoredHistory() : [],
    currentSessionId: persistedSession?.currentSessionId ?? generateId(),
    activeHistoryId: persistedSession?.activeHistoryId ?? null,
    user: {
        tier: TIERS.anonymous,
        usage: isClient ? getStoredUsage() : { count: 0, lastReset: new Date().toISOString().split('T')[0] },
        email: null,
    },

    setMarkdown: (md) => {
        set({ markdown: md });
        get().saveSession();
    },
    addNote: (title, content, color) => {
        const state = get();
        if (state.notes.length >= state.user.tier.maxNotes) {
            return false;
        }

        const newNote: NoteItem = {
            id: generateId(),
            title,
            content,
            color,
            createdAt: Date.now()
        };
        set((state) => ({ notes: [newNote, ...state.notes] }));
        get().saveSession();
        return true;
    },
    updateNote: (id, updates) => {
        set((state) => ({
            notes: state.notes.map(n => n.id === id ? { ...n, ...updates } : n)
        }));
        get().saveSession();
    },
    removeNote: (id) => {
        set((state) => ({ notes: state.notes.filter(n => n.id !== id) }));
        get().saveSession();
    },
    setTheme: (theme) => {
        set({ theme });
        get().saveSession();
    },
    setThemeOptions: (options) => {
        set((state) => ({ themeOptions: { ...state.themeOptions, ...options } }));
        get().saveSession();
    },
    setPageSize: (pageSize) => {
        set({ pageSize });
        get().saveSession();
    },
    setCustomDimensions: (customDimensions) => {
        set((state) => ({ customDimensions: { ...state.customDimensions, ...customDimensions } }));
        get().saveSession();
    },
    setViewMode: (viewMode) => {
        set({ viewMode });
        get().saveSession();
    },
    setScrollSync: (scrollSync) => {
        set({ scrollSync });
        get().saveSession();
    },
    setPreviewZoom: (previewZoom) => {
        set({ previewZoom });
        get().saveSession();
    },

    saveSession: () => {
        if (!isClient) return;
        const state = get();
        const session = {
            markdown: state.markdown,
            notes: state.notes,
            theme: state.theme,
            themeOptions: state.themeOptions,
            pageSize: state.pageSize,
            customDimensions: state.customDimensions,
            viewMode: state.viewMode,
            scrollSync: state.scrollSync,
            previewZoom: state.previewZoom,
            currentSessionId: state.currentSessionId,
            activeHistoryId: state.activeHistoryId
        };
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    },

    saveVersion: () => {
        if (!isClient) return;
        const state = get();
        if (!state.activeHistoryId) return;

        const newHistory = state.history.map(item => {
            if (item.id === state.activeHistoryId) {
                return {
                    ...item,
                    markdown: state.markdown,
                    notes: state.notes,
                    theme: state.theme,
                    themeOptions: state.themeOptions,
                    pageSize: state.pageSize,
                    customDimensions: state.customDimensions,
                };
            }
            return item;
        });
        set({ history: newHistory });
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(newHistory));
    },

    createVersion: () => {
        if (!isClient) return false;
        const state = get();

        // Check per-document version limit
        const sessionVersions = state.history.filter(item => item.sessionId === state.currentSessionId);
        if (sessionVersions.length >= state.user.tier.maxVersionsPerDoc) {
            return false;
        }

        const currentActive = state.history.find(h => h.id === state.activeHistoryId);
        const title = currentActive?.title || 'Untitled Document';
        const projectDescription = currentActive?.projectDescription || '';
        const assetSourceUrl = currentActive?.assetSourceUrl || '';

        const nextVersion = sessionVersions.length + 1;

        const newId = generateId();
        const newItem: HistoryItem = {
            id: newId,
            sessionId: state.currentSessionId,
            version: nextVersion,
            title,
            projectDescription,
            versionName: `Snapshot ${nextVersion}`,
            description: '',
            assetSourceUrl,
            markdown: state.markdown,
            notes: state.notes,
            theme: state.theme,
            themeOptions: state.themeOptions,
            pageSize: state.pageSize,
            customDimensions: state.customDimensions,
            createdAt: Date.now()
        };

        const newHistory = [newItem, ...state.history];
        set({ history: newHistory, activeHistoryId: newId });
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(newHistory));
        get().saveSession();
        return true;
    },

    loadFromHistory: (id) => {
        const state = get();
        if (state.activeHistoryId) {
            get().saveVersion();
        }

        const item = get().history.find(i => i.id === id);
        if (item) {
            set({
                markdown: item.markdown,
                notes: item.notes ?? [],
                theme: item.theme,
                themeOptions: item.themeOptions,
                pageSize: item.pageSize,
                customDimensions: item.customDimensions,
                currentSessionId: item.sessionId,
                activeHistoryId: item.id
            });
            get().saveSession();
        }
    },

    removeFromHistory: (id) => {
        if (!isClient) return;
        const newHistory = get().history.filter(i => i.id !== id);
        set({
            history: newHistory,
            activeHistoryId: get().activeHistoryId === id ? null : get().activeHistoryId
        });
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(newHistory));
        get().saveSession();
    },

    removeSessionFromHistory: (sessionId) => {
        if (!isClient) return;
        const newHistory = get().history.filter(i => i.sessionId !== sessionId);
        set({
            history: newHistory,
            activeHistoryId: get().history.find(h => h.id === get().activeHistoryId)?.sessionId === sessionId ? null : get().activeHistoryId
        });
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(newHistory));
        get().saveSession();
    },

    updateProjectMetadata: (updates) => {
        if (!isClient) return;
        const state = get();
        const newHistory = state.history.map(item => {
            if (item.sessionId === state.currentSessionId) {
                return { ...item, ...updates };
            }
            return item;
        });
        set({ history: newHistory });
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(newHistory));
    },

    updateActiveMetadata: (updates) => {
        if (!isClient) return;
        const state = get();
        if (!state.activeHistoryId) return;

        const newHistory = state.history.map(item => {
            if (item.id === state.activeHistoryId) {
                return { ...item, ...updates };
            }
            return item;
        });
        set({ history: newHistory });
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(newHistory));
    },

    newDocument: () => {
        if (!isClient) return false;
        const state = get();
        const uniqueSessions = new Set(state.history.map(h => h.sessionId));
        if (uniqueSessions.size >= state.user.tier.maxDocs) {
            return false;
        }

        const newSessId = generateId();
        set({
            markdown: INITIAL_MARKDOWN,
            notes: [],
            theme: 'modern',
            pageSize: 'a4',
            currentSessionId: newSessId,
            activeHistoryId: null,
            themeOptions: {
                fontSize: 'medium',
                accentColor: 'blue',
                spacing: 'compact',
                showLineNumbers: false
            }
        });
        get().saveSession();
        return true;
    },

    createGuide: () => {
        if (!isClient) return false;
        const state = get();
        const uniqueSessions = new Set(state.history.map(h => h.sessionId));
        if (uniqueSessions.size >= state.user.tier.maxDocs) {
            return false;
        }

        const newSessId = generateId();
        const guideId = generateId();
        const guideItem: HistoryItem = {
            id: guideId,
            sessionId: newSessId,
            version: 1,
            title: 'Dox2 Interactive Guide',
            projectDescription: 'Official onboarding documentation for Dox2.',
            versionName: 'Original',
            description: 'Master the Studio with this interactive walkthrough.',
            assetSourceUrl: 'https://github.com/user/repo/assets',
            markdown: GUIDE_MARKDOWN,
            notes: [
                { id: generateId(), title: 'Try changing the theme to Mono', content: 'See how the code-centric layout looks.', color: 'blue', createdAt: Date.now() },
                { id: generateId(), title: 'Take a version snapshot', content: 'Click the Git Branch icon to save progress.', color: 'purple', createdAt: Date.now() },
                { id: generateId(), title: 'Pro Tip', content: 'Export this guide as HTML to see how it looks as a standalone webpage.', color: 'yellow', createdAt: Date.now() }
            ],
            theme: 'modern',
            themeOptions: {
                fontSize: 'medium',
                accentColor: 'blue',
                spacing: 'compact',
                showLineNumbers: false
            },
            pageSize: 'a4',
            customDimensions: { width: 210, height: 297 },
            createdAt: Date.now()
        };

        set((state) => ({
            markdown: GUIDE_MARKDOWN,
            notes: guideItem.notes,
            theme: 'modern',
            pageSize: 'a4',
            currentSessionId: newSessId,
            activeHistoryId: guideId,
            history: [guideItem, ...state.history]
        }));

        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(get().history));
        get().saveSession();
        return true;
    },

    importDocument: (markdown: string) => {
        if (!isClient) return false;
        const state = get();
        const uniqueSessions = new Set(state.history.map(h => h.sessionId));
        if (uniqueSessions.size >= state.user.tier.maxDocs) {
            return false;
        }

        set({
            markdown,
            notes: [],
            theme: 'modern',
            pageSize: 'a4',
            currentSessionId: generateId(),
            activeHistoryId: null,
            themeOptions: {
                fontSize: 'medium',
                accentColor: 'blue',
                spacing: 'compact',
                showLineNumbers: false
            }
        });
        get().saveSession();
        return true;
    },

    incrementUsage: () => {
        if (!isClient) return;
        set((state) => {
            const newUsage = { ...state.user.usage, count: state.user.usage.count + 1 };
            localStorage.setItem(STORAGE_KEYS.USAGE, JSON.stringify(newUsage));
            return { user: { ...state.user, usage: newUsage } };
        });
    },

    setUser: (email) => { // Updates the user state based on auth
        if (!isClient) return;
        set((state) => ({
            user: {
                ...state.user,
                tier: email ? TIERS.free : TIERS.anonymous,

                email: email || null,
            }
        }));
    },

    login: () => {
        // Deprecated mock logic, now handled by AuthModal + setUser
        get().setUser('mock@user.com');
    },

    logout: async () => {
        if (!isClient) return;
        const { createClient } = await import('../lib/supabase/client');
        const supabase = createClient();
        await supabase.auth.signOut();

        // Clear Local Storage
        localStorage.removeItem(STORAGE_KEYS.SESSION);
        localStorage.removeItem(STORAGE_KEYS.HISTORY);
        localStorage.removeItem(STORAGE_KEYS.USAGE);

        // Reset Store State
        set({
            user: { tier: TIERS.anonymous, usage: { count: 0, lastReset: new Date().toISOString().split('T')[0] }, email: null },
            markdown: INITIAL_MARKDOWN,
            notes: [],
            history: [],
            activeHistoryId: null,
            currentSessionId: generateId(),
            theme: 'modern',
            themeOptions: {
                fontSize: 'medium',
                accentColor: 'orange',
                spacing: 'compact',
                showLineNumbers: false
            }
        });
    },
}));
