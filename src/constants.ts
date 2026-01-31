
import { UserTier, ThemeType, ThemeOptions } from './types';

export const TIERS: Record<string, UserTier> = {
    anonymous: {
        id: 'anonymous',
        dailyLimit: 3,
        charLimit: 100000,
        maxDocs: 3,
        maxVersionsPerDoc: 3,
        maxNotes: 10,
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
            { id: 'fontSize', label: 'Font Size', type: 'select', values: [{ id: 'small', label: 'Small' }, { id: 'medium', label: 'Medium' }, { id: 'large', label: 'Large' }] },
            { id: 'accentColor', label: 'Accent Color', type: 'select', values: [{ id: 'orange', label: 'Dexto Orange' }, { id: 'blue', label: 'Corporate Blue' }, { id: 'green', label: 'Nature Green' }, { id: 'slate', label: 'Slate Gray' }] },
            { id: 'spacing', label: 'Text Density', type: 'select', values: [{ id: 'compact', label: 'Compact' }, { id: 'relaxed', label: 'Relaxed' }] }
        ]
    },
    formal: {
        options: [
            { id: 'fontSize', label: 'Body Size', type: 'select', values: [{ id: 'small', label: '9pt' }, { id: 'medium', label: '11pt' }] },
            { id: 'accentColor', label: 'Ink Variant', type: 'select', values: [{ id: 'slate', label: 'Deep Black' }, { id: 'blue', label: 'Oxford Blue' }] }
        ]
    },
    mono: {
        options: [
            { id: 'showLineNumbers', label: 'Line Markers', type: 'toggle' },
            { id: 'accentColor', label: 'Terminal Hue', type: 'select', values: [{ id: 'green', label: 'Classic Terminal' }, { id: 'slate', label: 'System Console' }] }
        ]
    },
    none: {
        options: []
    }
};

export const INITIAL_MARKDOWN = `# Getting Started
## Create Professional Documents Locally

---
---

### Core Features
- Full Markdown Support
- Multiple Design Themes
- Precise Page Sizing

### Page Breaks
Add two horizontal rules (---) on consecutive lines to create a clean page break.

---
---

### Code Support
\`\`\`javascript
const greeting = "Welcome to Dexto";
console.log(greeting);
\`\`\`
`;

export const GUIDE_MARKDOWN = `# 🚀 Interactive Dexto Tutorial

Welcome! This guide is designed to help you master **Dexto** efficiently.

## 🛠 Core Workflow

### 1. Real-time Preview
As you write on the left, your document updates instantly on the right. This allows for immediate visual confirmation of your layout.

### 2. Precise Page Breaks
Standard Markdown doesn't natively handle page breaks. Dexto implements a simple custom syntax: type three dashes twice on separate lines like this:

---
---

*The line above creates a clean break for a new page in your PDF output.*

### 3. Versions & Snapshots
Use the **Snapshots** feature in the sidebar to save points in time. You can safely experiment and revert to previous versions if needed.

## 🎨 Professional Styling
Access the **Settings** icon to switch visual engines:
- **Modern**: Professional and clean sans-serif.
- **Formal**: Academic serif for reports and letters.
- **Mono**: High-contrast layout for technical documentation.

## ✍️ Organization Tools
- **Notes**: A space for brainstorming and temporary notes that won't appear in your PDF.
- **Archive**: Manage all your active and saved documents.

---
---

## 📄 Finalizing
When your document is ready:
1. Select **Export PDF** from the top menu for high-quality production.
2. Use the **Download** menu to save your work as raw **Markdown**, **HTML**, or a **Word** compatible document.

---

*Ready to start your first project? Click "New Document" in the sidebar!*
`;

export const THEMES: Record<ThemeType, { label: string; description: string }> = {
    modern: { label: 'Modern', description: 'Clean and contemporary sans-serif design.' },
    formal: { label: 'Formal', description: 'Classic serif-based academic and professional layout.' },
    mono: { label: 'Mono', description: 'Code-centric layout for technical specifications.' },
    none: { label: 'None', description: 'Raw unstyled HTML structure.' }
};
