// Shared PROPERTY status badge — single source of truth for status labels,
// colors, and the builder dropdown options. Extracted because the ternary
// color chain was copy-pasted in three renderers (public site, portal client,
// builder selects).

export const PROPERTY_STATUS_OPTIONS = [
  'Coming Soon',
  'Just Listed',
  'Open House',
  'Price Improvement',
  'Just Sold',
] as const;

const STATUS_COLOR_CLASSES: Record<string, string> = {
  'Just Sold': 'bg-red-500/10 text-red-600',
  'Coming Soon': 'bg-blue-500/10 text-blue-600',
  'Price Improvement': 'bg-orange-500/10 text-orange-600',
  'Open House': 'bg-purple-500/10 text-purple-600',
  'Just Listed': 'bg-green-500/10 text-green-600',
};

export function propertyStatusColor(status: string): string {
  return STATUS_COLOR_CLASSES[status] ?? 'bg-green-500/10 text-green-600';
}

/** Public-site badge (green palette on light surfaces). Renders nothing when status is empty. */
export function PropertyStatusBadge({ status }: { status?: string }) {
  if (!status) return null;
  return (
    <div
      className={`inline-block px-3 py-1 font-bold text-xs uppercase tracking-wider rounded-full ${propertyStatusColor(status)}`}
    >
      {status}
    </div>
  );
}

const PORTAL_STATUS_COLOR_CLASSES: Record<string, string> = {
  'Just Sold': 'bg-red-500/10 text-red-400 border-red-500/20',
  'Coming Soon': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'Price Improvement': 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  'Open House': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  'Just Listed': 'bg-green-500/10 text-green-400 border-green-500/20',
};

/** Portal-client badge (muted palette on dark card surfaces). Renders nothing when status is empty. */
export function PropertyStatusBadgeMuted({ status }: { status?: string }) {
  if (!status) return null;
  return (
    <span
      className={`text-[10px] border px-2 py-0.5 rounded font-bold uppercase tracking-wider ${PORTAL_STATUS_COLOR_CLASSES[status] ?? 'bg-green-500/10 text-green-400 border-green-500/20'}`}
    >
      {status}
    </span>
  );
}
