import { GitBranch } from 'lucide-react';
import type { CursorPosition, WorkspaceTab } from '../types/workspace';

interface StatusBarProps {
  activeTab: WorkspaceTab | null;
  cursor: CursorPosition;
  statusMessage: string | null;
  postCount: number;
  onBranchClick: () => void;
}

export function StatusBar({
  activeTab,
  cursor,
  statusMessage,
  postCount,
  onBranchClick,
}: StatusBarProps) {
  return (
    <footer className="flex h-7 shrink-0 select-none items-center justify-between border-t border-[#dfe1e5] bg-[#f7f8fa] px-3 font-mono text-[11.5px] text-[#5a5d66] dark:border-[#32343a] dark:bg-[#2b2d30] dark:text-[#9da0a8]">
      {/* Left: Active Git Branch & User Action Feedback */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onBranchClick}
          className="inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 transition-colors hover:bg-[#e8eaef] hover:text-[#1f2328] dark:hover:bg-[#393b40] dark:hover:text-[#dfe1e5] whitespace-nowrap shrink-0"
          title="Git branch: main"
        >
          <GitBranch className="h-3 w-3" />
          <span>main</span>
        </button>

        <span className="hidden truncate text-[#6e7480] sm:inline dark:text-[#868a91]">
          {statusMessage ?? `${postCount} journal entries`}
        </span>
      </div>

      {/* Right: Line/Column · Encoding · File Type */}
      <div className="flex items-center gap-2 tabular-nums whitespace-nowrap shrink-0">
        {activeTab ? (
          <>
            <span>
              Ln {cursor.line}, Col {cursor.column}
            </span>
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
            <span>UTF-8</span>
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
            <span>{activeTab.languageLabel}</span>
            <span aria-hidden="true" className="hidden opacity-50 sm:inline">
              ·
            </span>
            <span className="hidden sm:inline">{activeTab.indentLabel}</span>
          </>
        ) : (
          <span>UTF-8</span>
        )}
      </div>
    </footer>
  );
}
