
import { UserTier, ThemeType, ThemeOptions } from './types';

export const TIERS: Record<string, UserTier> = {
    anonymous: {
        id: 'anonymous',
        dailyLimit: 3,
        charLimit: 50000,
        maxDocs: 1,
        maxVersionsPerDoc: 1,
        maxNotes: 0,
        availableThemes: ['modern'],
        hasAds: true
    },
    free: {
        id: 'free',
        dailyLimit: 20,
        charLimit: 100000,
        maxDocs: 3,
        maxVersionsPerDoc: 5,
        maxNotes: 20,
        availableThemes: ['modern', 'formal', 'mono'],
        hasAds: false
    },
    pro: {
        id: 'pro',
        dailyLimit: 500,
        charLimit: 1000000,
        maxDocs: 1000,
        maxVersionsPerDoc: 100,
        maxNotes: 1000,
        availableThemes: ['modern', 'formal', 'mono'],
        hasAds: false
    }
};

export const PAGE_SIZES: Record<string, { label: string, w: number, h: number }> = {
    a4: { label: 'A4', w: 210, h: 297 },
    letter: { label: 'Letter', w: 215.9, h: 279.4 },
    legal: { label: 'Legal', w: 215.9, h: 355.6 },
    tabloid: { label: 'Tabloid', w: 279.4, h: 431.8 },
    a3: { label: 'A3', w: 297, h: 420 },
    a5: { label: 'A5', w: 148, h: 210 },
    custom: { label: 'Custom Dimensions', w: 210, h: 297 }
};

export const THEME_CONFIGS: Record<ThemeType, {
    options: {
        id: keyof ThemeOptions,
        label: string,
        type: 'select' | 'toggle',
        values?: { id: string, label: string }[]
    }[]
}> = {
    modern: {
        options: [
            { id: 'headingStyle', label: 'Heading Style', type: 'select', values: [{ id: 'uppercase', label: 'Uppercase' }, { id: 'normal', label: 'Normal' }] },
            { id: 'fontSize', label: 'Font Size', type: 'select', values: [{ id: 'small', label: 'Small' }, { id: 'medium', label: 'Medium' }, { id: 'large', label: 'Large' }] },
            { id: 'accentColor', label: 'Accent Color', type: 'select', values: [{ id: 'orange', label: 'Dox2 Orange' }, { id: 'blue', label: 'Corporate Blue' }, { id: 'green', label: 'Nature Green' }, { id: 'slate', label: 'Slate Gray' }] },
            { id: 'spacing', label: 'Text Density', type: 'select', values: [{ id: 'compact', label: 'Compact' }, { id: 'relaxed', label: 'Relaxed' }] }
        ]
    },
    formal: {
        options: [
            { id: 'justifyText', label: 'Justify Text', type: 'toggle' },
            { id: 'fontSize', label: 'Body Size', type: 'select', values: [{ id: 'small', label: '9pt' }, { id: 'medium', label: '11pt' }] },
            { id: 'accentColor', label: 'Ink Variant', type: 'select', values: [{ id: 'slate', label: 'Deep Black' }, { id: 'blue', label: 'Oxford Blue' }] }
        ]
    },
    mono: {
        options: [
            { id: 'codeTheme', label: 'Code Block Theme', type: 'select', values: [{ id: 'dark', label: 'Dark' }, { id: 'light', label: 'Light' }] },
            { id: 'showLineNumbers', label: 'Line Markers', type: 'toggle' },
            { id: 'accentColor', label: 'Terminal Hue', type: 'select', values: [{ id: 'green', label: 'Classic Terminal' }, { id: 'slate', label: 'System Console' }] }
        ]
    },
    creative: {
        options: [
            { id: 'textEffects', label: 'Heading Effects', type: 'select', values: [{ id: 'none', label: 'Flat' }, { id: 'shadow', label: '3D Shadow' }] },
            { id: 'fontSize', label: 'Typography Scale', type: 'select', values: [{ id: 'medium', label: 'Standard' }, { id: 'large', label: 'Bold' }] },
            { id: 'accentColor', label: 'Palette', type: 'select', values: [{ id: 'orange', label: 'Sunset' }, { id: 'blue', label: 'Electric' }, { id: 'green', label: 'Mint' }] }
        ]
    },
    academic: {
        options: [
            { id: 'sectionNumbering', label: 'Auto-Numbering', type: 'toggle' },
            { id: 'fontSize', label: 'Base Size', type: 'select', values: [{ id: 'small', label: '10pt' }, { id: 'medium', label: '12pt' }] },
            { id: 'spacing', label: 'Line Height', type: 'select', values: [{ id: 'compact', label: 'Single' }, { id: 'relaxed', label: '1.5' }] }
        ]
    },
    none: {
        options: []
    }
};

import INITIAL_MARKDOWN_CONTENT from './constants/initial.md';
import GUIDE_MARKDOWN_CONTENT from './constants/guide.md';

export const INITIAL_MARKDOWN = INITIAL_MARKDOWN_CONTENT;
export const GUIDE_MARKDOWN = GUIDE_MARKDOWN_CONTENT;

export const THEMES: Record<ThemeType, { label: string; description: string }> = {
    modern: { label: 'Modern', description: 'Clean and contemporary sans-serif design.' },
    formal: { label: 'Formal', description: 'Classic serif-based academic and professional layout.' },
    mono: { label: 'Mono', description: 'Code-centric layout for technical specifications.' },
    creative: { label: 'Creative', description: 'Expressive typography and bold layout choices.' },
    academic: { label: 'Academic', description: 'Rigorous layout optimized for research papers.' },
    none: { label: 'None', description: 'Raw unstyled HTML structure.' }
};
