'use client';

import { ShieldAlert, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ExamIntegrityEventKind } from '@/lib/exams/engine';

type IntegrityResponse = {
  ok: boolean;
  integrityFlagsCount?: number;
  majorStrikesCount?: number;
  maxIntegrityStrikes?: number | null;
  terminated?: boolean;
};

/**
 * Anti-copy and focus guard.
 * - Anti-copy, context menu, drag, print, and DevTools shortcut blocking run in both modes.
 * - Tab switching, window blur, and fullscreen exit tracking run only in Exam Mode.
 */
export function ExamSecurityShield({
  attemptId,
  mode,
  currentIndex,
  maxIntegrityStrikes,
  initialMajorStrikes,
  trackFocus = true,
  onTerminated,
}: {
  attemptId: string;
  mode: 'PRACTICE' | 'EXAM';
  currentIndex: number;
  maxIntegrityStrikes: number | null;
  initialMajorStrikes: number;
  trackFocus?: boolean;
  onTerminated?: () => void;
}) {
  const [warning, setWarning] = useState<string | null>(null);
  const [majorStrikes, setMajorStrikes] = useState(initialMajorStrikes);
  const lastFocusEventRef = useRef(0);
  const enteredFullscreenRef = useRef(false);
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  useEffect(() => {
    const logEvent = (type: ExamIntegrityEventKind, message: string, detail?: string) => {
      setWarning(message);
      if (!trackFocus) return;
      void fetch(`/api/builder/exams/attempts/${attemptId}/integrity`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          questionIndex: currentIndexRef.current,
          detail,
        }),
      })
        .then((res) => (res.ok ? (res.json() as Promise<IntegrityResponse>) : null))
        .then((data) => {
          if (!data) return;
          if (typeof data.majorStrikesCount === 'number') setMajorStrikes(data.majorStrikesCount);
          if (data.terminated && onTerminated) onTerminated();
        })
        .catch(() => {
          // Non-blocking: UI already alerted the candidate.
        });
    };

    const handleCopyOrCut = (e: ClipboardEvent) => {
      e.preventDefault();
      logEvent('COPY_ATTEMPT', 'Copying or cutting exam content is disabled.', e.type);
    };
    const handlePaste = (e: ClipboardEvent) => {
      e.preventDefault();
      logEvent('COPY_ATTEMPT', 'Pasting is disabled during the exam.', 'paste');
    };
    const handleDragStart = (e: DragEvent) => {
      e.preventDefault();
    };
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      logEvent('CONTEXT_MENU', 'Right-click menu is disabled on exam pages.');
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;

      if (e.key === 'PrintScreen') {
        e.preventDefault();
        logEvent('PRINT_ATTEMPT', 'Screen capture shortcut detected and logged.', 'PrintScreen');
        return;
      }
      if (e.key === 'F12') {
        e.preventDefault();
        logEvent('DEVTOOLS_SHORTCUT', 'Developer tools shortcut is disabled.', 'F12');
        return;
      }
      if (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) {
        e.preventDefault();
        logEvent('DEVTOOLS_SHORTCUT', 'Developer tools shortcut is disabled.', `mod+shift+${key}`);
        return;
      }
      if (mod && (key === 'c' || key === 'x' || key === 'a')) {
        e.preventDefault();
        logEvent('COPY_ATTEMPT', 'Copying and selecting exam content is disabled.', `mod+${key}`);
        return;
      }
      if (mod && (key === 'u' || key === 's')) {
        e.preventDefault();
        logEvent('DEVTOOLS_SHORTCUT', 'Saving or viewing page source is disabled.', `mod+${key}`);
        return;
      }
      if (mod && key === 'p') {
        e.preventDefault();
        logEvent('PRINT_ATTEMPT', 'Printing exam content is disabled.', 'mod+p');
      }
    };

    document.addEventListener('copy', handleCopyOrCut);
    document.addEventListener('cut', handleCopyOrCut);
    document.addEventListener('paste', handlePaste);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);

    const recordFocusStrike = (type: ExamIntegrityEventKind, baseMessage: string) => {
      const now = Date.now();
      // Debounce so switching tabs does not count both visibilitychange and blur twice.
      if (now - lastFocusEventRef.current < 1500) return;
      lastFocusEventRef.current = now;
      const limitNote =
        maxIntegrityStrikes !== null
          ? ` Repeated violations auto-submit your exam at ${maxIntegrityStrikes} strikes.`
          : ' This event has been recorded for review.';
      logEvent(type, `${baseMessage}${limitNote}`);
    };

    const handleVisibilityChange = () => {
      if (mode !== 'EXAM' || !trackFocus) return;
      if (document.hidden) {
        recordFocusStrike('TAB_SWITCH', 'Tab switch detected.');
      }
    };
    const handleBlur = () => {
      if (mode !== 'EXAM' || !trackFocus) return;
      recordFocusStrike('WINDOW_BLUR', 'Exam window lost focus.');
    };
    const handleFullscreenChange = () => {
      if (mode !== 'EXAM' || !trackFocus) return;
      if (document.fullscreenElement) {
        enteredFullscreenRef.current = true;
      } else if (enteredFullscreenRef.current) {
        recordFocusStrike('FULLSCREEN_EXIT', 'You exited fullscreen mode.');
      }
    };

    if (mode === 'EXAM' && trackFocus) {
      document.addEventListener('visibilitychange', handleVisibilityChange);
      window.addEventListener('blur', handleBlur);
      document.addEventListener('fullscreenchange', handleFullscreenChange);
    }

    return () => {
      document.removeEventListener('copy', handleCopyOrCut);
      document.removeEventListener('cut', handleCopyOrCut);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [attemptId, mode, maxIntegrityStrikes, trackFocus, onTerminated]);

  if (!warning && !(mode === 'EXAM' && trackFocus && majorStrikes > 0)) return null;

  return (
    <div className="exam-no-print mb-4 space-y-2">
      {warning && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 border border-warning/60 bg-warning/10 px-4 py-3 text-sm text-text-strong"
        >
          <div className="flex items-start gap-2.5">
            <ShieldAlert size={18} className="mt-0.5 shrink-0 text-warning" />
            <span>{warning}</span>
          </div>
          <button type="button" onClick={() => setWarning(null)} aria-label="Dismiss warning" className="shrink-0 text-text-muted hover:text-text-strong">
            <X size={16} />
          </button>
        </div>
      )}
      {mode === 'EXAM' && trackFocus && majorStrikes > 0 && (
        <p className="font-display text-xs text-warning">
          Focus warnings recorded: {majorStrikes}
          {maxIntegrityStrikes !== null ? ` / ${maxIntegrityStrikes} before auto-submit` : ''}
        </p>
      )}
    </div>
  );
}
