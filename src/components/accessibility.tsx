'use client';

/**
 * Accessibility utilities and skip-to-content link for keyboard navigation.
 * Implements WCAG 2.1 AA essentials.
 *
 * Note: LiveRegion / AccessibleButton / AccessibleTable were removed 2026-12-28
 * as rg-verified dead exports (zero callers). The codebase labels controls
 * inline (see the JSX accessible-name scan) rather than through wrapper
 * components; SkipToContent is the only member this module needs.
 */

export function SkipToContent() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:bg-blue-600 focus:text-white focus:px-4 focus:py-2 focus:rounded focus:outline-none"
    >
      Skip to main content
    </a>
  );
}
