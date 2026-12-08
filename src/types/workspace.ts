export type IdeTheme = 'light' | 'dark';

export type FileIconKind = 'kotlin' | 'kts' | 'markdown' | 'xml' | 'folder';

export type WorkspaceFileId =
  | 'journal-index'
  | 'developer-kt'
  | 'find-in-files'
  | 'readme-md'
  | 'rss-xml'
  | `post:${string}`;

export interface WorkspaceTab {
  id: WorkspaceFileId;
  name: string;
  path: string;
  breadcrumbs: string[];
  icon: FileIconKind;
  languageLabel: string;
  indentLabel: string;
}

export interface CursorPosition {
  line: number;
  column: number;
}
