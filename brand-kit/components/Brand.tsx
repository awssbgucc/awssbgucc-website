// Brand building blocks recreated from the Brand Asset Generator exports.
// Requires tokens.css. Put the logo files from brand-kit/logos in /public/brand.
import type { ReactNode } from "react";

const PIXEL_ROWS = [
  ["orange-dark", "green", "blue-dark", "purple", "pink-dark"],
  ["orange", "green-dark", "blue", "purple-dark", "pink"],
];

/**
 * Standalone Student Builder Group logo (the 5x5 pixel mark, as used on profile pictures).
 * Exact, not interim: matches the generator export pixel for pixel.
 */
export function PixelMark({ size = 64 }: { size?: number | string }) {
  return (
    <svg
      viewBox="0 0 5 5"
      style={{ width: size, height: size, display: "block", flexShrink: 0 }}
      shapeRendering="crispEdges"
      aria-hidden
    >
      {[0, 1, 2, 3, 4].flatMap((r) =>
        PIXEL_ROWS[r % 2].map((c, i) => (
          <rect key={`${r}-${i}`} x={i} y={r} width="1" height="1" fill={`var(--sbg-${c})`} />
        )),
      )}
    </svg>
  );
}

/**
 * Main logo: aws + pixel mark + "Builder Groups" wordmark. White text, so dark backgrounds only.
 * Interim raster from the generator exports; swap src for the official SVG when it arrives.
 */
export function SbgLogo({
  height = 40,
  singular = false,
}: {
  height?: number;
  singular?: boolean;
}) {
  const file = singular ? "sbg-logo-builder-group" : "sbg-logo-builder-groups";
  const ratio = singular ? 693 / 130 : 718 / 130;
  return (
    <img
      src={`/brand/${file}-transparent-dark-bg-only.png`}
      alt={singular ? "AWS Builder Group" : "AWS Builder Groups"}
      width={Math.round(height * ratio)}
      height={height}
      style={{ display: "block" }}
    />
  );
}

type ChipTone ="white" | "green" | "purple";

/** Solid label chip, e.g. "Student Builder Group" (white) or "University of Cape Coast" (green). */
export function Chip({ tone = "green", children }: { tone?: ChipTone; children: ReactNode }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        height: "var(--sbg-cell)",
        padding: "0 calc(var(--sbg-cell) * 0.35)",
        background: `var(--sbg-${tone})`,
        color: "var(--sbg-text-on-accent)",
        fontFamily: "var(--sbg-font-label)",
        fontSize: "calc(var(--sbg-cell) * 0.24)",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

/**
 * Footer-style lockup from the exports: [aws][pixel mark][white chip][green chip],
 * each one cell tall. Interim: swap aws-logo-transparent.png for the official SVG.
 */
export function BrandLockup({
  group = "Student Builder Group",
  campus = "University of Cape Coast",
}: {
  group?: string;
  campus?: string;
}) {
  return (
    <div style={{ display: "flex", alignItems: "stretch", height: "var(--sbg-cell)" }}>
      <span
        style={{
          width: "var(--sbg-cell)",
          display: "grid",
          placeItems: "center",
          background: "var(--sbg-black)",
        }}
      >
        <img src="/brand/aws-logo-transparent.png" alt="AWS" style={{ width: "68%" }} />
      </span>
      <PixelMark size="var(--sbg-cell)" />
      <Chip tone="white">{group}</Chip>
      {campus ? <Chip tone="green">{campus}</Chip> : null}
    </div>
  );
}
