import { ArrowLeftRight, Columns2, PanelRightClose, X } from 'lucide-react';
import type { WorkspaceFileId, WorkspaceTab } from '../types/workspace';
import { FileTypeIcon } from './FileTypeIcon';

interface EditorTabBarProps {
  openTabs: WorkspaceTab[];
  activeTab: WorkspaceTab | null;
  isFocused?: boolean;
  isSplit?: boolean;
  paneId?: 'left' | 'right';
  onSelectTab: (id: WorkspaceFileId) => void;
  onCloseTab: (id: WorkspaceFileId) => void;
  onSplitRight?: () => void;
  onSwapPanes?: () => void;
  onCloseSplit?: () => void;
}

export function EditorTabBar({
  openTabs,
  activeTab,
  isFocused = true,
  isSplit = false,
  paneId = 'left',
  onSelectTab,
  onCloseTab,
  onSplitRight,
  onSwapPanes,
  onCloseSplit,
}: EditorTabBarProps) {
  if (openTabs.length === 0 && !isSplit) {
    return null;
  }

  return (
    <div className="flex h-9 shrink-0 select-none items-stretch border-b border-[#dfe1e5] bg-[#f7f8fa] dark:border-[#32343a] dark:bg-[#2b2d30]">
      {/* Scrollable Tabs Strip */}
      <div
        role="tablist"
        aria-label={paneId === 'right' ? 'Right editor tabs' : 'Editor tabs'}
        className="ide-scroll flex min-w-0 flex-1 items-stretch overflow-x-auto"
      >
        {openTabs.map((tab) => {
          const isActive = activeTab?.id === tab.id;
          return (
            <div
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectTab(tab.id)}
              onAuxClick={(e) => {
                if (e.button === 1) {
                  e.preventDefault();
                  onCloseTab(tab.id);
                }
              }}
              className={`group relative flex cursor-pointer items-center gap-2 border-r border-[#e6e8ec] px-3 font-mono text-[12.5px] transition-colors whitespace-nowrap shrink-0 dark:border-[#32343a] ${
                isActive
                  ? 'bg-white font-medium text-[#111318] dark:bg-[#1e1f22] dark:text-[#f2f4f8]'
                  : 'text-[#5a5d66] hover:bg-[#eff1f5] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:bg-[#32343a] dark:hover:text-[#dfe1e5]'
              }`}
            >
              <FileTypeIcon kind={tab.icon} className="h-3.5 w-3.5 shrink-0" />
              <span className="max-w-[180px] truncate">{tab.name}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(tab.id);
                }}
                aria-label={`Close ${tab.name}`}
                className={`ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded transition-colors hover:bg-[#dce0e8] dark:hover:bg-[#3e4047] ${
                  isActive
                    ? 'text-[#5a5d66] dark:text-[#9da0a8]'
                    : 'text-[#868a91] opacity-60 group-hover:opacity-100'
                }`}
              >
                <X className="h-3 w-3" />
              </button>
              {isActive && (
                <span
                  className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] ${
                    isFocused
                      ? 'bg-[#3574f0] dark:bg-[#4e86f5]'
                      : 'bg-[#b5bac6] dark:bg-[#565963]'
                  }`}
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Right-aligned IntelliJ Split Controls */}
      <div className="flex shrink-0 items-center gap-0.5 border-l border-[#e6e8ec] px-1.5 dark:border-[#32343a]">
        {paneId === 'left' && onSplitRight && (
          <button
            type="button"
            onClick={onSplitRight}
            title={
              isSplit
                ? 'Open active file in Right Split'
                : 'Split Right (⌘\\)'
            }
            aria-label={
              isSplit
                ? 'Open active file in right split pane'
                : 'Split editor right'
            }
            className="inline-flex h-6 w-6 items-center justify-center rounded text-[#5a5d66] transition-colors hover:bg-[#e5e8ee] hover:text-[#1f2328] focus-visible:outline-2 focus-visible:outline-[#3574f0] dark:text-[#9da0a8] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5]"
          >
            <Columns2 className="h-3.5 w-3.5" />
          </button>
        )}

        {paneId === 'right' && (
          <>
            {onSwapPanes && (
              <button
                type="button"
                onClick={onSwapPanes}
                title="Swap Left and Right Editors"
                aria-label="Swap left and right editor panes"
                className="inline-flex h-6 w-6 items-center justify-center rounded text-[#5a5d66] transition-colors hover:bg-[#e5e8ee] hover:text-[#1f2328] focus-visible:outline-2 focus-visible:outline-[#3574f0] dark:text-[#9da0a8] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
              </button>
            )}
            {onCloseSplit && (
              <button
                type="button"
                onClick={onCloseSplit}
                title="Close Split View (⌘\\)"
                aria-label="Close split view"
                className="inline-flex h-6 w-6 items-center justify-center rounded text-[#5a5d66] transition-colors hover:bg-[#e5e8ee] hover:text-[#1f2328] focus-visible:outline-2 focus-visible:outline-[#3574f0] dark:text-[#9da0a8] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5]"
              >
                <PanelRightClose className="h-3.5 w-3.5" />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
