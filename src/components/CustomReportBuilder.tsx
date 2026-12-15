'use client';

/**
 * Custom report builder (P2 parity gap vs HubSpot/BoomTown custom reports).
 * Aggregates the ReportData the reporting page already fetches - no new API for v1.
 * Saved reports persist per workspace in localStorage.
 */

import { useEffect, useMemo, useState } from 'react';
import { fmtMoney, fmtNum } from '@/lib/format-display';

export interface ReportData {
  leads: { total: number; byStatus: { status: string; _count: number }[] };
  deals: {
    total: number;
    byStage: { stage: string; _count: number; _sum: { value: number | null } }[];
    totalValue: number;
  };
  contacts: { total: number };
  listings: {
    total: number;
    byStatus: { status: string; _count: number; _sum: { listPrice: number | null } }[];
  };
  partners: { total: number; referralsByStatus: { status: string; _count: number }[] };
  recentActivity: {
    id: string;
    type: string;
    content: string;
    createdAt: string;
    user: { name: string | null } | null;
  }[];
}

type DataSourceId = 'leads' | 'deals' | 'listings' | 'partners';
type Metric = 'count' | 'sum';

interface SavedReport {
  id: string;
  name: string;
  dataSource: DataSourceId;
  metric: Metric;
}

interface Bucket {
  label: string;
  count: number;
  sum: number | null;
}

const DATA_SOURCES: { id: DataSourceId; label: string; supportsSum: boolean }[] = [
  { id: 'leads', label: 'Leads by status', supportsSum: false },
  { id: 'deals', label: 'Deals by stage', supportsSum: true },
  { id: 'listings', label: 'Listings by status', supportsSum: true },
  { id: 'partners', label: 'Partner referrals by status', supportsSum: false },
];

const CHART_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

function extractBuckets(data: ReportData, ds: DataSourceId): Bucket[] {
  switch (ds) {
    case 'leads':
      return data.leads.byStatus.map((r) => ({ label: r.status, count: r._count, sum: null }));
    case 'deals':
      return data.deals.byStage.map((r) => ({ label: r.stage, count: r._count, sum: r._sum.value }));
    case 'listings':
      return data.listings.byStatus.map((r) => ({ label: r.status, count: r._count, sum: r._sum.listPrice }));
    case 'partners':
      return data.partners.referralsByStatus.map((r) => ({ label: r.status, count: r._count, sum: null }));
    default:
      return [];
  }
}

function storageKey(workspaceSlug: string): string {
  return 'custom-reports:' + workspaceSlug;
}

export default function CustomReportBuilder({
  data,
  workspaceSlug,
}: {
  data: ReportData;
  workspaceSlug: string;
}) {
  const [dataSource, setDataSource] = useState<DataSourceId>('leads');
  const [metric, setMetric] = useState<Metric>('count');
  const [reportName, setReportName] = useState('');
  const [saved, setSaved] = useState<SavedReport[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey(workspaceSlug));
      if (raw) setSaved(JSON.parse(raw) as SavedReport[]);
    } catch {
      /* unreadable storage - start with an empty list */
    }
  }, [workspaceSlug]);

  const source = DATA_SOURCES.find((s) => s.id === dataSource) ?? DATA_SOURCES[0];
  const buckets = useMemo(() => extractBuckets(data, dataSource), [data, dataSource]);
  const activeMetric: Metric = source.supportsSum ? metric : 'count';
  const maxValue = Math.max(1, ...buckets.map((b) => (activeMetric === 'sum' ? (b.sum ?? 0) : b.count)));

  function valueOf(b: Bucket): number {
    return activeMetric === 'sum' ? (b.sum ?? 0) : b.count;
  }

  function persist(next: SavedReport[]): void {
    setSaved(next);
    try {
      window.localStorage.setItem(storageKey(workspaceSlug), JSON.stringify(next));
    } catch {
      /* storage full/unavailable - keep the in-memory list */
    }
  }

  function handleSave(): void {
    const name = reportName.trim();
    if (!name) return;
    persist([...saved, { id: Date.now().toString(36), name, dataSource, metric: activeMetric }]);
    setReportName('');
  }

  return (
    <div className="bg-card rounded-lg shadow border p-4">
      <h3 className="font-semibold text-foreground mb-1">Custom Report Builder</h3>
      <p className="text-xs text-muted-foreground mb-4">
        Choose a data source and metric to preview the breakdown, then save named reports for this
        workspace.
      </p>

      <div className="flex flex-wrap items-end gap-3 mb-5">
        <label className="text-xs text-muted-foreground">
          Data source
          <select
            className="mt-1 block w-52 rounded border border-border bg-background px-2 py-1.5 text-sm text-foreground"
            value={dataSource}
            onChange={(e) => setDataSource(e.target.value as DataSourceId)}
          >
            {DATA_SOURCES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-muted-foreground">
          Metric
          <select
            className="mt-1 block w-36 rounded border border-border bg-background px-2 py-1.5 text-sm text-foreground disabled:opacity-50"
            value={activeMetric}
            disabled={!source.supportsSum}
            onChange={(e) => setMetric(e.target.value as Metric)}
          >
            <option value="count">Count</option>
            <option value="sum">Sum</option>
          </select>
        </label>
        <label className="text-xs text-muted-foreground">
          Save as
          <input
            className="mt-1 block w-52 rounded border border-border bg-background px-2 py-1.5 text-sm text-foreground"
            placeholder="Report name"
            value={reportName}
            onChange={(e) => setReportName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
            }}
          />
        </label>
        <button
          type="button"
          onClick={handleSave}
          disabled={!reportName.trim()}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
        >
          Save report
        </button>
      </div>

      <div className="space-y-2 mb-6">
        {buckets.length === 0 && <p className="text-sm text-muted-foreground">No data yet.</p>}
        {buckets.map((b, i) => (
          <div key={b.label} className="flex items-center gap-3">
            <div className="w-44 shrink-0 truncate text-sm text-muted-foreground">{b.label}</div>
            <div className="flex-1 bg-muted rounded-full h-6">
              <div
                className="rounded-full h-6 flex items-center px-2 text-xs text-white"
                style={{
                  width: Math.max((valueOf(b) / maxValue) * 100, 4) + '%',
                  backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                }}
              >
                {activeMetric === 'sum' ? fmtMoney(valueOf(b)) : fmtNum(valueOf(b))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <h4 className="text-sm font-semibold text-foreground mb-2">Saved reports</h4>
      {saved.length === 0 ? (
        <p className="text-xs text-muted-foreground">No saved reports yet.</p>
      ) : (
        <ul className="space-y-1">
          {saved.map((r) => (
            <li key={r.id} className="flex items-center gap-2 text-sm">
              <span className="font-medium text-foreground">{r.name}</span>
              <span className="text-xs text-muted-foreground">
                {DATA_SOURCES.find((s) => s.id === r.dataSource)?.label ?? r.dataSource} / {r.metric}
              </span>
              <button
                type="button"
                onClick={() => {
                  setDataSource(r.dataSource);
                  setMetric(r.metric);
                }}
                className="rounded border border-border px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-muted/30"
              >
                Load
              </button>
              <button
                type="button"
                onClick={() => persist(saved.filter((x) => x.id !== r.id))}
                className="rounded border border-border px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-muted/30"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}