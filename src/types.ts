
export type PageSize = 'a4' | 'letter' | 'legal' | 'tabloid' | 'a3' | 'a5' | 'custom';

export interface CustomDimensions {
  width: number;
  height: number;
}

export interface ThemeOptions {
  fontSize?: 'small' | 'medium' | 'large';
  accentColor?: 'blue' | 'red' | 'green' | 'slate' | 'orange';
  spacing?: 'compact' | 'relaxed';
  showLineNumbers?: boolean;
  headingStyle?: 'uppercase' | 'normal';
  justifyText?: boolean;
  codeTheme?: 'dark' | 'light';
  textEffects?: 'shadow' | 'none';
  sectionNumbering?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  tertiaryColor?: string;
}

export interface UserTier {
  id: 'anonymous' | 'free' | 'pro';
  dailyLimit: number;
  charLimit: number;
  maxDocs: number;
  maxVersionsPerDoc: number;
  maxNotes: number;
  availableThemes: ThemeType[];
  hasAds: boolean;
}

export interface PDFGenerator {
  generate(elementId: string, filename: string, pageSize: PageSize, customDimensions?: CustomDimensions): Promise<void>;
  estimateTime(contentLength: number): number;
}

export interface UsageRecord {
  count: number;
  lastReset: string;
}

export type NoteColor = 'gray' | 'blue' | 'red' | 'green' | 'yellow' | 'purple';

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  color: NoteColor;
  createdAt: number;
}

export interface HistoryItem {
  id: string;
  sessionId: string;
  version: number;
  title: string; // Project Title
  projectDescription?: string; // Project Description
  versionName?: string; // Version Title
  description?: string; // Version Description / Change Notes
  assetSourceUrl?: string;
  markdown: string;
  notes: NoteItem[];
  theme: ThemeType;
  themeOptions: ThemeOptions;
  pageSize: PageSize;
  customDimensions: CustomDimensions;
  customCSS?: string; // User-defined stylesheet extension
  customConfig?: string; // User-defined aesthetic configuration JSON
  createdAt: number;
}


export type ThemeType = 'modern' | 'formal' | 'mono' | 'creative' | 'academic' | 'none';

export type ViewState = 'home' | 'docs' | 'editor';
export type TabState = 'edit' | 'toc' | 'draft' | 'history' | 'library' | 'customize';

