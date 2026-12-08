import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Columns2,
  FolderTree,
  GitBranch,
  Moon,
  PanelLeft,
  Search,
  Sun,
} from 'lucide-react';
import { JOURNAL_POSTS } from '../content/journalLoader';
import type { IdeTheme, WorkspaceFileId } from '../types/workspace';
import { FileTypeIcon } from './FileTypeIcon';

interface TopWindowBarProps {
  theme: IdeTheme;
  onToggleTheme: () => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  splitOpen: boolean;
  onToggleSplit: () => void;
  onOpenMobileDrawer: () => void;
  onOpenFile: (id: WorkspaceFileId) => void;
}

export function TopWindowBar({
  theme,
  onToggleTheme,
  sidebarOpen,
  onToggleSidebar,
  splitOpen,
  onToggleSplit,
  onOpenMobileDrawer,
  onOpenFile,
}: TopWindowBarProps) {
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [branchMenuOpen, setBranchMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setProjectMenuOpen(false);
        setBranchMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="relative z-30 flex h-11 shrink-0 select-none items-center justify-between border-b border-[#dfe1e5] bg-[#f7f8fa] px-3 text-[#1f2328] dark:border-[#32343a] dark:bg-[#2b2d30] dark:text-[#dfe1e5]">
      {/* Left Zone: Window Controls + Mobile Drawer Trigger + Project & Branch Dropdowns */}
      <div ref={menuContainerRef} className="flex min-w-0 items-center gap-2">
        {/* Authentic Desktop Window Chrome Dots */}
        <div className="hidden items-center gap-1.5 pr-1.5 md:flex" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57] opacity-85" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e] opacity-85" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840] opacity-85" />
        </div>

        {/* Mobile Folder Drawer Trigger (< 768px) */}
        <button
          type="button"
          onClick={onOpenMobileDrawer}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#4a4d55] transition-colors hover:bg-[#e8eaef] hover:text-[#1f2328] focus-visible:outline-2 focus-visible:outline-[#3574f0] md:hidden dark:text-[#b4b7bf] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5]"
          aria-label="Open project files"
          title="Project Files"
        >
          <FolderTree className="h-4 w-4" />
        </button>

        {/* Desktop Sidebar Collapse Toggle */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className={`hidden h-7 w-7 items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-[#3574f0] md:inline-flex ${
            sidebarOpen
              ? 'bg-[#e6eaf2] text-[#1f2328] dark:bg-[#393d47] dark:text-[#dfe1e5]'
              : 'text-[#5a5d66] hover:bg-[#e8eaef] dark:text-[#9da0a8] dark:hover:bg-[#393b40]'
          }`}
          aria-label={sidebarOpen ? 'Hide project tree' : 'Show project tree'}
          title="Toggle Project Tree (⌘B)"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        {/* Project Switcher Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProjectMenuOpen((prev) => !prev);
              setBranchMenuOpen(false);
            }}
            className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[13px] font-medium text-[#1f2328] transition-colors hover:bg-[#e8eaef] focus-visible:outline-2 focus-visible:outline-[#3574f0] dark:text-[#dfe1e5] dark:hover:bg-[#393b40] whitespace-nowrap shrink-0"
            aria-expanded={projectMenuOpen}
            aria-haspopup="menu"
          >
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-[4px] bg-[#3574f0] font-mono text-[10px] font-semibold text-white">
              DS
            </span>
            <span className="font-mono text-[12.5px] font-medium tracking-tight">
              deep-shukla
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[#6e7480] dark:text-[#9da0a8]" />
          </button>

          {projectMenuOpen && (
            <div
              role="menu"
              className="absolute left-0 top-9 z-50 w-60 rounded-lg border border-[#d6d9e0] bg-white py-1.5 shadow-lg dark:border-[#3e4047] dark:bg-[#2b2d30]"
            >
              <div className="px-3 py-1.5 text-[11px] font-medium text-[#6e7480] dark:text-[#868a91]">
                Quick Open Workspace File
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onOpenFile('journal-index');
                  setProjectMenuOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-3 py-1.5 text-left font-mono text-[12.5px] text-[#1f2328] hover:bg-[#edf3ff] dark:text-[#dfe1e5] dark:hover:bg-[#2e436e]/50"
              >
                <FileTypeIcon kind="markdown" className="h-3.5 w-3.5 shrink-0" />
                <span>Journal.md</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onOpenFile('developer-kt');
                  setProjectMenuOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-3 py-1.5 text-left font-mono text-[12.5px] text-[#1f2328] hover:bg-[#edf3ff] dark:text-[#dfe1e5] dark:hover:bg-[#2e436e]/50"
              >
                <FileTypeIcon kind="kotlin" className="h-3.5 w-3.5 shrink-0" />
                <span>Developer.kt</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onOpenFile('find-in-files');
                  setProjectMenuOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-3 py-1.5 text-left font-mono text-[12.5px] text-[#1f2328] hover:bg-[#edf3ff] dark:text-[#dfe1e5] dark:hover:bg-[#2e436e]/50"
              >
                <FileTypeIcon kind="kts" className="h-3.5 w-3.5 shrink-0" />
                <span>FindInFiles.kts</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onOpenFile('readme-md');
                  setProjectMenuOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-3 py-1.5 text-left font-mono text-[12.5px] text-[#1f2328] hover:bg-[#edf3ff] dark:text-[#dfe1e5] dark:hover:bg-[#2e436e]/50"
              >
                <FileTypeIcon kind="markdown" className="h-3.5 w-3.5 shrink-0" />
                <span>README.md</span>
              </button>
              <div className="my-1 border-t border-[#ebecf0] dark:border-[#393b40]" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onOpenFile('rss-xml');
                  setProjectMenuOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-3 py-1.5 text-left font-mono text-[12.5px] text-[#1f2328] hover:bg-[#edf3ff] dark:text-[#dfe1e5] dark:hover:bg-[#2e436e]/50"
              >
                <FileTypeIcon kind="xml" className="h-3.5 w-3.5 shrink-0" />
                <span>rss.xml</span>
              </button>
            </div>
          )}
        </div>

        {/* Git Branch Selector (main) */}
        <div className="relative hidden sm:block">
          <button
            type="button"
            onClick={() => {
              setBranchMenuOpen((prev) => !prev);
              setProjectMenuOpen(false);
            }}
            className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 font-mono text-[12px] text-[#5a5d66] transition-colors hover:bg-[#e8eaef] hover:text-[#1f2328] focus-visible:outline-2 focus-visible:outline-[#3574f0] dark:text-[#9da0a8] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5] whitespace-nowrap shrink-0"
            aria-expanded={branchMenuOpen}
            aria-haspopup="menu"
          >
            <GitBranch className="h-3.5 w-3.5" />
            <span>main</span>
            <ChevronDown className="h-3 w-3 opacity-75" />
          </button>

          {branchMenuOpen && (
            <div
              role="menu"
              className="absolute left-0 top-9 z-50 w-72 rounded-lg border border-[#d6d9e0] bg-white py-2 shadow-lg dark:border-[#3e4047] dark:bg-[#2b2d30]"
            >
              <div className="px-3 pb-1.5 text-[11px] font-medium text-[#6e7480] dark:text-[#868a91]">
                Recent Commits on main
              </div>
              <div className="divide-y divide-[#f0f2f5] dark:divide-[#35373d]">
                {JOURNAL_POSTS.slice(0, 4).map((post) => (
                  <button
                    key={post.slug}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onOpenFile(`post:${post.slug}`);
                      setBranchMenuOpen(false);
                    }}
                    className="block w-full px-3 py-2 text-left transition-colors hover:bg-[#edf3ff] dark:hover:bg-[#2e436e]/40"
                  >
                    <div className="truncate text-[12px] font-medium text-[#1f2328] dark:text-[#dfe1e5]">
                      {post.title}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-[#6e7480] tabular-nums dark:text-[#868a91]">
                      <span>{post.date}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{post.fileName}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Zone: Split Toggle + Find in Files Trigger + Theme Toggle */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleSplit}
          aria-pressed={splitOpen}
          title={splitOpen ? 'Close Split View (⌘\\)' : 'Split Editor Right (⌘\\)'}
          className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#3574f0] whitespace-nowrap shrink-0 ${
            splitOpen
              ? 'bg-[#d4e2ff] text-[#1f3f8a] dark:bg-[#2e436e] dark:text-[#eef3ff]'
              : 'text-[#4a4d55] hover:bg-[#e8eaef] hover:text-[#1f2328] dark:text-[#b4b7bf] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5]'
          }`}
        >
          <Columns2 className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden md:inline">Split</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenFile('find-in-files')}
          className="inline-flex h-7 items-center gap-2 rounded-md border border-[#d6d9e0] bg-white px-2.5 text-[12px] text-[#5a5d66] transition-colors hover:border-[#b5bac6] hover:text-[#1f2328] focus-visible:outline-2 focus-visible:outline-[#3574f0] dark:border-[#3e4047] dark:bg-[#1e1f22] dark:text-[#9da0a8] dark:hover:border-[#565963] dark:hover:text-[#dfe1e5] whitespace-nowrap shrink-0"
          title="Find in Files (⌘⇧F)"
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">Find in Files</span>
          <kbd className="hidden font-mono text-[10.5px] text-[#868a91] md:inline">
            ⌘⇧F
          </kbd>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium text-[#4a4d55] transition-colors hover:bg-[#e8eaef] hover:text-[#1f2328] focus-visible:outline-2 focus-visible:outline-[#3574f0] dark:text-[#b4b7bf] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5] whitespace-nowrap shrink-0"
          aria-label={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} theme`}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} theme`}
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-3.5 w-3.5 text-[#f0b449]" />
              <span className="hidden sm:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 text-[#5a5d66]" />
              <span className="hidden sm:inline">Dark</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
