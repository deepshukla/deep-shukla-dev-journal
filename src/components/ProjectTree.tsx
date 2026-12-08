import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Columns2,
  X,
} from 'lucide-react';
import { JOURNAL_POSTS } from '../content/journalLoader';
import type { FileIconKind, WorkspaceFileId } from '../types/workspace';
import { FileTypeIcon } from './FileTypeIcon';

interface ProjectTreeProps {
  activeFileId: WorkspaceFileId | null;
  onOpenFile: (id: WorkspaceFileId) => void;
  onOpenInSplitRight: (id: WorkspaceFileId) => void;
  onCloseMobile?: () => void;
  isMobileDrawer?: boolean;
}

type FolderKey = 'root' | 'src' | 'main' | 'kotlin' | 'journal';

export function ProjectTree({
  activeFileId,
  onOpenFile,
  onOpenInSplitRight,
  onCloseMobile,
  isMobileDrawer = false,
}: ProjectTreeProps) {
  const [expanded, setExpanded] = useState<Record<FolderKey, boolean>>({
    root: true,
    src: true,
    main: true,
    kotlin: true,
    journal: true,
  });

  const toggleFolder = (key: FolderKey) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const expandAll = () =>
    setExpanded({
      root: true,
      src: true,
      main: true,
      kotlin: true,
      journal: true,
    });

  const collapseAll = () =>
    setExpanded({
      root: true,
      src: false,
      main: false,
      kotlin: false,
      journal: false,
    });

  const handleSelectFile = (id: WorkspaceFileId) => {
    onOpenFile(id);
    onCloseMobile?.();
  };

  const renderFileItem = (
    id: WorkspaceFileId,
    label: string,
    icon: FileIconKind,
    depth: number,
    titleAttr?: string
  ) => {
    const isActive = activeFileId === id;
    return (
      <div
        key={id}
        className={`group flex w-full items-center pr-1.5 transition-colors ${
          isActive
            ? 'bg-[#d4e2ff] font-medium text-[#111318] dark:bg-[#2e436e] dark:text-[#f2f4f8]'
            : 'text-[#343942] hover:bg-[#ebedf2] dark:text-[#c7cad1] dark:hover:bg-[#32343a]'
        }`}
      >
        <button
          type="button"
          onClick={() => handleSelectFile(id)}
          title={titleAttr ?? label}
          style={{ paddingLeft: `${depth * 14 + 12}px` }}
          className="flex min-w-0 flex-1 items-center gap-2 py-[5px] pr-1 text-left font-mono text-[12.5px] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3574f0]"
        >
          <FileTypeIcon kind={icon} className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{label}</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenInSplitRight(id);
            onCloseMobile?.();
          }}
          title={`Open ${label} in Split Right`}
          aria-label={`Open ${label} in right split pane`}
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-[#6e7480] opacity-0 transition-opacity hover:bg-[#dce0e8] hover:text-[#111318] focus-visible:opacity-100 group-hover:opacity-100 dark:text-[#9da0a8] dark:hover:bg-[#3e4047] dark:hover:text-[#f2f4f8]"
        >
          <Columns2 className="h-3 w-3" />
        </button>
      </div>
    );
  };

  const renderFolderRow = (
    key: FolderKey,
    label: string,
    depth: number,
    subtitle?: string
  ) => {
    const isOpen = expanded[key];
    return (
      <button
        type="button"
        onClick={() => toggleFolder(key)}
        style={{ paddingLeft: `${depth * 14 + 6}px` }}
        className="flex w-full items-center gap-1.5 py-[5px] pr-3 text-left font-mono text-[12.5px] text-[#2c3038] transition-colors hover:bg-[#ebedf2] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3574f0] dark:text-[#d0d3da] dark:hover:bg-[#32343a]"
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#6e7480] dark:text-[#868a91]" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#6e7480] dark:text-[#868a91]" />
        )}
        <FileTypeIcon kind="folder" className="h-3.5 w-3.5 shrink-0" />
        <span className={`truncate ${key === 'root' ? 'font-semibold' : ''}`}>
          {label}
        </span>
        {subtitle && (
          <span className="ml-auto shrink-0 text-[11px] text-[#868a91] tabular-nums dark:text-[#767a82]">
            {subtitle}
          </span>
        )}
      </button>
    );
  };

  return (
    <aside
      aria-label="Project file explorer"
      className="flex h-full w-full flex-col select-none bg-[#f7f8fa] dark:bg-[#2b2d30]"
    >
      {/* Tool Window Header */}
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#ebecf0] px-3 dark:border-[#32343a]">
        <span className="text-[12px] font-semibold tracking-tight text-[#343942] dark:text-[#ced0d6]">
          Project
        </span>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={expandAll}
            className="inline-flex h-6 w-6 items-center justify-center rounded text-[#5a5d66] transition-colors hover:bg-[#e5e8ee] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5]"
            title="Expand all folders"
            aria-label="Expand all folders"
          >
            <ChevronsUpDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="inline-flex h-6 w-6 items-center justify-center rounded text-[#5a5d66] transition-colors hover:bg-[#e5e8ee] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5]"
            title="Collapse all folders"
            aria-label="Collapse all folders"
          >
            <ChevronsDownUp className="h-3.5 w-3.5" />
          </button>
          {isMobileDrawer && onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="ml-1 inline-flex h-7 w-7 items-center justify-center rounded text-[#5a5d66] hover:bg-[#e5e8ee] dark:text-[#9da0a8] dark:hover:bg-[#393b40]"
              aria-label="Close project drawer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Directory Tree */}
      <nav className="ide-scroll flex-1 overflow-y-auto py-1.5">
        {renderFolderRow('root', 'deep-shukla', 0)}

        {expanded.root && (
          <div>
            {/* src/main/kotlin */}
            {renderFolderRow('src', 'src', 1)}
            {expanded.src && (
              <div>
                {renderFolderRow('main', 'main', 2)}
                {expanded.main && (
                  <div>
                    {renderFolderRow('kotlin', 'kotlin', 3)}
                    {expanded.kotlin && (
                      <div>
                        {renderFileItem(
                          'developer-kt',
                          'Developer.kt',
                          'kotlin',
                          4,
                          'src/main/kotlin/Developer.kt'
                        )}
                        {renderFileItem(
                          'find-in-files',
                          'FindInFiles.kts',
                          'kts',
                          4,
                          'src/main/kotlin/FindInFiles.kts'
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* journal/ */}
            {renderFolderRow('journal', 'journal', 1, String(JOURNAL_POSTS.length))}
            {expanded.journal && (
              <div>
                {JOURNAL_POSTS.map((post) =>
                  renderFileItem(
                    `post:${post.slug}`,
                    post.fileName,
                    'markdown',
                    2,
                    `${post.title} (${post.formattedDate})`
                  )
                )}
              </div>
            )}

            {/* Root Files */}
            {renderFileItem('journal-index', 'Journal.md', 'markdown', 1, 'Journal.md')}
            {renderFileItem('readme-md', 'README.md', 'markdown', 1, 'README.md')}
            {renderFileItem('rss-xml', 'rss.xml', 'xml', 1, 'rss.xml')}
          </div>
        )}
      </nav>
    </aside>
  );
}
