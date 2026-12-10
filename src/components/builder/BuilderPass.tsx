'use client';

import { Check, Copy, Download, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { BRAND_HEX, BRAND_TONES, PIXEL_MARK_ROWS } from '@/lib/brand';
import { ACCENT_CLASSES } from '@/lib/platform/customise';

export type BuilderPassProps = {
  displayName: string;
  handle: string;
  programme?: string | null;
  levelOfStudy?: string | null;
  bannerKey?: string;
  accentKey?: string;
  frameKey?: string;
  titleLabel?: string | null;
  level: number;
  xp: number;
  sessionsCount: number;
  projectsCount: number;
  qrDataUrl?: string | null;
  shareUrl?: string;
  openToCollaborate?: boolean;
  collabFocus?: string | null;
  showActions?: boolean;
  compact?: boolean;
};

// The dark values of the accent role tokens (globals.css); the canvas cannot read CSS variables.
const ACCENT_HEX: Record<string, string> = {
  lime: '#6ee750',
  cyan: '#2388ff',
  sky: '#82b8ff',
  lavender: '#cfa3ff',
};
const MUTED = '#a1a4ab';

export function BuilderPass({
  displayName,
  handle,
  programme,
  levelOfStudy,
  bannerKey = 'grid',
  accentKey = 'lime',
  frameKey = 'none',
  titleLabel,
  level,
  xp,
  sessionsCount,
  projectsCount,
  qrDataUrl,
  shareUrl,
  openToCollaborate,
  collabFocus,
  showActions = false,
  compact = false,
}: BuilderPassProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const accent = ACCENT_CLASSES[accentKey] ?? ACCENT_CLASSES.lime;

  async function copyShare() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  async function downloadPng() {
    setDownloading(true);
    try {
      const width = 1200;
      const height = 680;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // The kit's black, its cell grid in the rule colour, and the five brights along the top
      ctx.fillStyle = BRAND_HEX.black;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(101,104,113,0.3)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const stripeW = width / BRAND_TONES.length;
      BRAND_TONES.forEach((tone, i) => {
        ctx.fillStyle = BRAND_HEX[tone];
        ctx.fillRect(i * stripeW, 0, stripeW + 1, 10);
      });

      // The standalone pixel mark, top right
      const cell = 12;
      for (let row = 0; row < 5; row++) {
        PIXEL_MARK_ROWS[row % 2].forEach((fill, col) => {
          ctx.fillStyle = BRAND_HEX[fill as keyof typeof BRAND_HEX];
          ctx.fillRect(width - 56 - 5 * cell + col * cell, 40 + row * cell, cell, cell);
        });
      }

      const accentHex = ACCENT_HEX[accentKey] ?? ACCENT_HEX.lime;

      // Top metadata
      ctx.fillStyle = MUTED;
      ctx.font = '600 18px monospace';
      ctx.fillText('AWS STUDENT BUILDER GROUP · UNIVERSITY OF CAPE COAST', 56, 68);

      // Level pill
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fillRect(56, 102, 164, 42);
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 2;
      ctx.strokeRect(56, 102, 164, 42);
      ctx.fillStyle = accentHex;
      ctx.font = '700 18px monospace';
      ctx.fillText(`LEVEL ${level} · ${xp} XP`, 72, 129);

      // Display name & handle
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 56px system-ui, -apple-system, sans-serif';
      ctx.fillText(displayName.slice(0, 26), 56, 232);

      ctx.fillStyle = accentHex;
      ctx.font = '500 24px monospace';
      ctx.fillText(`@${handle}`, 56, 276);

      if (titleLabel) {
        ctx.fillStyle = '#e7e8ea';
        ctx.font = '600 20px monospace';
        ctx.fillText(titleLabel.toUpperCase(), 56, 326);
      }

      const subLine = [programme, levelOfStudy].filter(Boolean).join(' · ') || 'Campus Member';
      ctx.fillStyle = MUTED;
      ctx.font = '400 24px system-ui, -apple-system, sans-serif';
      ctx.fillText(subLine.slice(0, 48), 56, titleLabel ? 372 : 334);

      // Stats strip
      ctx.strokeStyle = BRAND_HEX.rule;
      ctx.beginPath();
      ctx.moveTo(56, 488);
      ctx.lineTo(820, 488);
      ctx.stroke();

      const stats = [
        ['SESSIONS', String(sessionsCount)],
        ['PROJECTS', String(projectsCount)],
        ['BUILDER XP', String(xp)],
      ];
      stats.forEach(([label, val], idx) => {
        const bx = 56 + idx * 240;
        ctx.fillStyle = MUTED;
        ctx.font = '500 16px monospace';
        ctx.fillText(label, bx, 534);
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 40px monospace';
        ctx.fillText(val, bx, 586);
      });

      // QR frame on right
      if (qrDataUrl) {
        const img = new window.Image();
        img.src = qrDataUrl;
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        });
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(884, 150, 256, 256);
        ctx.drawImage(img, 898, 164, 228, 228);
        ctx.fillStyle = MUTED;
        ctx.font = '500 15px monospace';
        ctx.fillText('SCAN BUILDER PROFILE', 908, 438);
      }

      const link = document.createElement('a');
      link.download = `sbg-ucc-pass-${handle}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } finally {
      setDownloading(false);
    }
  }

  const subMeta = [programme, levelOfStudy].filter(Boolean).join(', ');

  return (
    <div className="builder-pass">
      <div className="portal-step-strip" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className={`banner-${bannerKey} builder-pass-sheen ${compact ? 'h-20' : 'h-24'} border-b border-border px-4 pt-3`} aria-hidden="true">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-sm bg-bg/85 px-2 py-0.5 font-display text-[10px] tracking-wider text-text-muted uppercase">AWS SBG UCC</span>
          <span className={`rounded-sm bg-bg/90 px-2 py-0.5 font-display text-[11px] font-medium ${accent.text}`}>Lv {level}</span>
        </div>
      </div>

      <div className={`${compact ? 'px-4 pb-4' : 'px-5 pb-5 sm:px-6'}`}>
        <div className="-mt-9 flex items-end justify-between gap-4">
          <Avatar name={displayName} accent={accentKey} frame={frameKey} size="lg" />
          {qrDataUrl && (
            <div className="shrink-0 rounded-sm border border-border-strong bg-white p-1.5 shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element -- server-generated QR data URI */}
              <img src={qrDataUrl} alt={`QR code for ${displayName}'s profile`} className={compact ? 'size-14' : 'size-16'} />
            </div>
          )}
        </div>

        <div className="mt-3">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-lg font-semibold text-text-strong sm:text-xl">{displayName}</p>
            {titleLabel && <span className={`border px-2.5 py-0.5 font-display text-[11px] font-medium ${accent.border} ${accent.text}`}>{titleLabel}</span>}
          </div>
          <p className="mt-0.5 font-display text-xs text-text-muted">@{handle}</p>
          {subMeta && <p className="mt-1.5 text-sm text-text-muted">{subMeta}</p>}
          {openToCollaborate && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 border border-lime/40 bg-lime/10 px-2.5 py-0.5 text-xs font-medium text-lime">
              <Sparkles size={12} aria-hidden />
              <span>Open to collaborate{collabFocus ? `: ${collabFocus}` : ''}</span>
            </div>
          )}
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-3 text-center">
          <div>
            <dt className="type-label text-[10px] text-text-muted">XP</dt>
            <dd className="font-display text-base font-medium text-text-strong">{xp}</dd>
          </div>
          <div>
            <dt className="type-label text-[10px] text-text-muted">Sessions</dt>
            <dd className="font-display text-base font-medium text-text-strong">{sessionsCount}</dd>
          </div>
          <div>
            <dt className="type-label text-[10px] text-text-muted">Projects</dt>
            <dd className="font-display text-base font-medium text-text-strong">{projectsCount}</dd>
          </div>
        </dl>

        {showActions && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
            <button
              type="button"
              onClick={downloadPng}
              disabled={downloading}
              className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-sm border border-border-strong bg-bg px-3 text-xs font-medium text-text-strong transition-colors hover:border-text-muted disabled:opacity-60"
            >
              <Download size={14} aria-hidden />
              <span>{downloading ? 'Preparing' : 'Save pass PNG'}</span>
            </button>
            {shareUrl && (
              <button
                type="button"
                onClick={copyShare}
                className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-sm border border-border-strong bg-bg px-3 text-xs font-medium text-text-strong transition-colors hover:border-text-muted"
              >
                {copied ? <Check size={14} aria-hidden className="text-lime" /> : <Copy size={14} aria-hidden />}
                <span>{copied ? 'Copied' : 'Copy link'}</span>
              </button>
            )}
            <Link
              href="/builder/profile#customise"
              className="inline-flex min-h-9 items-center justify-center rounded-sm px-2.5 text-xs font-medium text-text-muted underline-offset-4 hover:text-text-strong hover:underline"
            >
              Style
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
