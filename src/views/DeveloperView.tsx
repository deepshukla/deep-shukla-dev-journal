import { useState } from 'react';
import { BookOpen, Check, Code2, Copy, Mail, User } from 'lucide-react';
import type { CursorPosition, IdeTheme, WorkspaceFileId } from '../types/workspace';
import { CodeEditorView } from '../components/CodeEditorView';

const DEVELOPER_AVATAR = '/src/assets/images/deep_shukla_avatar_1796726443611.jpg';

export const DEVELOPER_KT_SOURCE = `package dev.deepshukla

/**
 * Deep Shukla — Senior Android & Kotlin Engineer
 *
 * Building resilient mobile architectures, smooth Jetpack Compose interfaces,
 * and fast multi-module Gradle developer workflows.
 */
object Developer {

    const val fullName = "Deep Shukla"
    const val role = "Senior Android & Kotlin Engineer"
    const val email = "shukla.deep86@gmail.com"
    const val location = "India · Remote Friendly"

    val coreStack = listOf(
        "Kotlin & Coroutines / Flow",
        "Jetpack Compose & Material 3",
        "Android Runtime & Baseline Profiles",
        "Room, SQLite & Offline-First Sync",
        "Gradle Convention Plugins & Multi-Module Builds"
    )

    val focusAreas = mapOf(
        "UI Performance" to "Zero-jank 120Hz scrolling, recomposition stability, custom Layout modifiers",
        "Architecture" to "Unidirectional Data Flow, modular feature boundaries, testable domain layers",
        "Tooling" to "Macrobenchmark CI pipelines, static analysis, reproducible builds"
    )

    data class Milestone(
        val period: String,
        val title: String,
        val highlight: String
    )

    val experience = listOf(
        Milestone(
            period = "2024 — Present",
            title = "Lead Android Engineer",
            highlight = "Architected offline-first sync & reduced cold startup time by 38% across 1M+ devices."
        ),
        Milestone(
            period = "2021 — 2024",
            title = "Senior Android Developer",
            highlight = "Migrated legacy XML surfaces to Jetpack Compose with modular Gradle build-logic."
        ),
        Milestone(
            period = "2019 — 2021",
            title = "Android Engineer",
            highlight = "Built real-time financial feeds, background WorkManager pipelines, and automated UI tests."
        )
    )

    fun sayHello(topic: String = "Android architecture"): String {
        return "Write to $email about $topic — always happy to exchange notes."
    }
}
`;

interface DeveloperViewProps {
  theme: IdeTheme;
  onCursorChange: (pos: CursorPosition) => void;
  onOpenFile: (id: WorkspaceFileId) => void;
  onNotify: (msg: string) => void;
}

export function DeveloperView({
  theme,
  onCursorChange,
  onOpenFile,
  onNotify,
}: DeveloperViewProps) {
  const [viewMode, setViewMode] = useState<'source' | 'profile'>('source');
  const [emailCopied, setEmailCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('shukla.deep86@gmail.com');
      setEmailCopied(true);
      onNotify('Copied shukla.deep86@gmail.com');
      window.setTimeout(() => setEmailCopied(false), 1800);
    } catch {
      onNotify('Clipboard unavailable');
    }
  };

  return (
    <div className="flex min-h-full flex-col">
      {/* Sub-Toolbar */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#ebecf0] bg-white/95 px-5 py-2 backdrop-blur-sm sm:px-8 dark:border-[#2a2c31] dark:bg-[#1e1f22]/95">
        <div className="flex items-center gap-3">
          {!imgError ? (
            <img
              src={DEVELOPER_AVATAR}
              alt="Deep Shukla portrait"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-7 w-7 rounded-full object-cover border border-[#dfe1e5] dark:border-[#3e4047]"
            />
          ) : (
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#3574f0] font-mono text-[11px] font-semibold text-white">
              DS
            </div>
          )}
          <div className="flex items-center gap-2 text-[12.5px]">
            <span className="font-semibold text-[#111318] dark:text-[#f2f4f8]">
              Deep Shukla
            </span>
            <span aria-hidden="true" className="text-[#9aa0a6]">
              ·
            </span>
            <span className="hidden text-[#5a5d66] sm:inline dark:text-[#9da0a8]">
              Senior Android &amp; Kotlin Engineer
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center rounded-md bg-[#f0f2f5] p-0.5 dark:bg-[#2b2d30]">
            <button
              type="button"
              onClick={() => setViewMode('source')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'source'
                  ? 'bg-white text-[#111318] shadow-xs dark:bg-[#393b40] dark:text-[#f2f4f8]'
                  : 'text-[#5a5d66] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:text-[#dfe1e5]'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Source</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('profile')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'profile'
                  ? 'bg-white text-[#111318] shadow-xs dark:bg-[#393b40] dark:text-[#f2f4f8]'
                  : 'text-[#5a5d66] hover:text-[#1f2328] dark:text-[#9da0a8] dark:hover:text-[#dfe1e5]'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>Readable Bio</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#dfe1e5] px-2.5 text-[12px] font-medium text-[#4a4d55] transition-colors hover:bg-[#f4f6f9] hover:text-[#1f2328] dark:border-[#393b40] dark:text-[#b4b7bf] dark:hover:bg-[#2b2d30] dark:hover:text-[#f2f4f8] whitespace-nowrap shrink-0"
          >
            {emailCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#16a34a] dark:text-[#4ade80]" />
                <span>Email Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Copy Email</span>
              </>
            )}
          </button>
        </div>
      </div>

      {viewMode === 'source' ? (
        <div className="ide-scroll flex-1 overflow-x-auto bg-white dark:bg-[#1e1f22]">
          <CodeEditorView
            code={DEVELOPER_KT_SOURCE}
            language="kotlin"
            theme={theme}
            activeLine={9}
            onCursorChange={onCursorChange}
          />
        </div>
      ) : (
        <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-8 sm:py-10">
          <div className="flex flex-col gap-6 pb-8 border-b border-[#ebecf0] sm:flex-row sm:items-center dark:border-[#2e3035]">
            {!imgError ? (
              <img
                src={DEVELOPER_AVATAR}
                alt="Deep Shukla studio headshot"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-24 w-24 shrink-0 rounded-xl object-cover border border-[#dfe1e5] dark:border-[#3e4047]"
              />
            ) : (
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-[#3574f0] font-mono text-2xl font-bold text-white">
                DS
              </div>
            )}

            <div>
              <h1 className="text-[28px] font-bold tracking-tight text-[#111318] dark:text-[#f2f4f8]">
                Deep Shukla
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[12.5px] text-[#5a5d66] dark:text-[#9da0a8]">
                <span>Senior Android &amp; Kotlin Engineer</span>
                <span aria-hidden="true">·</span>
                <span>India · Remote Friendly</span>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-[#343942] dark:text-[#c7cad1]">
                I build resilient Android applications with Kotlin, Jetpack Compose, and clean
                modular architectures. This workspace is my personal notebook for performance
                investigations, coroutine patterns, and practical build tooling.
              </p>
            </div>
          </div>

          {/* Core Focus Areas */}
          <section className="py-7 border-b border-[#ebecf0] dark:border-[#2e3035]">
            <h2 className="text-[16px] font-semibold text-[#111318] dark:text-[#f2f4f8]">
              Technical Focus
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <h3 className="font-mono text-[13px] font-semibold text-[#3574f0] dark:text-[#6b9bfa]">
                  UI Performance
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4a4d55] dark:text-[#b4b7bf]">
                  Zero-jank 120Hz scrolling, Compose stability auditing, and custom layout modifiers.
                </p>
              </div>
              <div>
                <h3 className="font-mono text-[13px] font-semibold text-[#3574f0] dark:text-[#6b9bfa]">
                  Mobile Architecture
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4a4d55] dark:text-[#b4b7bf]">
                  Offline-first Room &amp; Flow pipelines, strict feature boundaries, and deterministic tests.
                </p>
              </div>
              <div>
                <h3 className="font-mono text-[13px] font-semibold text-[#3574f0] dark:text-[#6b9bfa]">
                  Build Systems
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4a4d55] dark:text-[#b4b7bf]">
                  Gradle convention plugins, Macrobenchmark CI runs, and automated Baseline Profiles.
                </p>
              </div>
            </div>
          </section>

          {/* Experience Timeline */}
          <section className="py-7 border-b border-[#ebecf0] dark:border-[#2e3035]">
            <h2 className="text-[16px] font-semibold text-[#111318] dark:text-[#f2f4f8]">
              Experience
            </h2>
            <div className="mt-4 space-y-5">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                <span className="w-36 shrink-0 font-mono text-[12px] text-[#6e7480] tabular-nums dark:text-[#868a91]">
                  2024 — Present
                </span>
                <div>
                  <div className="text-[14.5px] font-semibold text-[#1f2328] dark:text-[#eef0f4]">
                    Lead Android Engineer
                  </div>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-[#4a4d55] dark:text-[#b4b7bf]">
                    Architected offline-first sync pipelines and cut median cold startup latency by 38% across 1M+ devices using Baseline Profiles.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                <span className="w-36 shrink-0 font-mono text-[12px] text-[#6e7480] tabular-nums dark:text-[#868a91]">
                  2021 — 2024
                </span>
                <div>
                  <div className="text-[14.5px] font-semibold text-[#1f2328] dark:text-[#eef0f4]">
                    Senior Android Developer
                  </div>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-[#4a4d55] dark:text-[#b4b7bf]">
                    Led incremental migration from legacy XML layouts to Jetpack Compose and unified 25+ modules under Gradle build-logic conventions.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                <span className="w-36 shrink-0 font-mono text-[12px] text-[#6e7480] tabular-nums dark:text-[#868a91]">
                  2019 — 2021
                </span>
                <div>
                  <div className="text-[14.5px] font-semibold text-[#1f2328] dark:text-[#eef0f4]">
                    Android Engineer
                  </div>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-[#4a4d55] dark:text-[#b4b7bf]">
                    Engineered real-time Kotlin Coroutines data streams, WorkManager background sync, and high-coverage unit testing suites.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Direct Contact Actions */}
          <section className="pt-7 flex flex-wrap items-center gap-3">
            <a
              href="mailto:shukla.deep86@gmail.com"
              className="inline-flex items-center gap-2 rounded-md bg-[#3574f0] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#2b63d4] dark:bg-[#4e86f5] dark:hover:bg-[#3d76e8] whitespace-nowrap shrink-0"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>shukla.deep86@gmail.com</span>
            </a>

            <button
              type="button"
              onClick={() => onOpenFile('journal-index')}
              className="inline-flex items-center gap-2 rounded-md border border-[#d6d9e0] px-4 py-2 text-[13px] font-medium text-[#2c3038] transition-colors hover:bg-[#f4f6f9] dark:border-[#3e4047] dark:text-[#dfe1e5] dark:hover:bg-[#2b2d30] whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Browse Journal.md</span>
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
