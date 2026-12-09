import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import { Button, Surface } from '../../components/ui/Primitives';
import { useAppStore } from '../../stores/useAppStore';
import { useDerivedMetrics } from '../../hooks/useDerivedMetrics';
import { cn, downloadCsv, formatCurrency, formatNumber } from '../../lib/utils';
import type { DateRangeKey } from '../../types';

const RANGES: { id: DateRangeKey; label: string }[] = [
  { id: '7d', label: 'Last 7 days' },
  { id: '14d', label: 'Last 14 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
];

export function AnalyticsPage() {
  const dateRange = useAppStore((s) => s.dateRange);
  const setDateRange = useAppStore((s) => s.setDateRange);
  const theme = useAppStore((s) => s.theme);
  const pushToast = useAppStore((s) => s.pushToast);

  const metrics = useDerivedMetrics();

  const gridStroke = theme === 'dark' ? '#1E2F40' : '#E2E8F0';
  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#162433' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#24384D' : '#E2E8F0',
    borderRadius: '6px',
    fontSize: '12px',
    color: theme === 'dark' ? '#EDF2F7' : '#2D3741',
  };

  const handleExportReport = () => {
    downloadCsv(
      `vireleo-analytics-${dateRange}.csv`,
      ['Period', 'Total Conversations', 'AI Resolved', 'Human Handled', 'Fallbacks', 'Captured Leads'],
      metrics.activitySeries.map((row) => [
        row.label,
        row.total,
        row.aiResolved,
        row.humanHandled,
        row.fallbacks,
        row.leads,
      ])
    );
    pushToast({
      type: 'success',
      title: 'Analytics report exported',
      description: `Saved CSV summary for ${dateRange.toUpperCase()} range.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Reporting & Telemetry · Derived From Synthetic Workspace Dataset
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
            Analytics
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-0.5 rounded-md bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40]">
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setDateRange(r.id)}
                className={cn(
                  'px-2.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap',
                  dateRange === r.id
                    ? 'bg-[#123047] text-white dark:bg-[#0D9AA9] dark:text-[#07131B]'
                    : 'text-[#64748B] dark:text-[#94A3B8]'
                )}
              >
                {r.label}
              </button>
            ))}
          </div>

          <Button variant="secondary" size="sm" onClick={handleExportReport}>
            <Download className="w-3.5 h-3.5" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Top Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Surface className="p-5">
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Resolution Rate</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#123047] dark:text-[#EDF2F7]">
            {metrics.resolutionRate}%
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            {metrics.resolvedCount} of {metrics.totalConversations} resolved
          </p>
        </Surface>

        <Surface className="p-5">
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">AI vs Human Split</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#087E8B] dark:text-[#0D9AA9]">
            {metrics.aiResolvedCount} / {metrics.humanResolvedCount}
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            Simulated AI vs specialist resolutions
          </p>
        </Surface>

        <Surface className="p-5">
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Fallback Escalation Rate</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#D97706] dark:text-[#F59E0B]">
            {metrics.fallbackRate}%
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            {metrics.fallbackCount} threads routed to humans
          </p>
        </Surface>

        <Surface className="p-5">
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Lead Conversion Value</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#16A34A] dark:text-[#22C55E]">
            {formatCurrency(metrics.convertedValue)}
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            {metrics.conversionRate}% conversion across {metrics.totalLeads} leads
          </p>
        </Surface>
      </div>

      {/* AI Usage & Request Limit Indicator */}
      <Surface className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
              Workspace AI Request Allocation ({metrics.activeWorkspace.plan})
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Simulated request counter increments when testing AI replies in Inbox
            </p>
          </div>
          <span className="font-mono text-sm font-semibold tabular-nums text-[#123047] dark:text-[#EDF2F7]">
            {formatNumber(metrics.activeWorkspace.monthlyAiRequests)} /{' '}
            {formatNumber(metrics.activeWorkspace.monthlyAiLimit)} requests ({metrics.aiUsagePercent}%)
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-[#E2E8F0] dark:bg-[#1E2F40] overflow-hidden">
          <div
            className="h-full bg-[#087E8B] dark:bg-[#0D9AA9] transition-all duration-300"
            style={{ width: `${metrics.aiUsagePercent}%` }}
          />
        </div>
      </Surface>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conversation Trends */}
        <Surface className="p-6">
          <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
            Conversation & Fallback Trends
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mb-5">
            Total conversation load alongside fallback escalations
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.activitySeries} margin={{ top: 4, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="total" name="Total Threads" stroke="#123047" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="aiResolved" name="AI Resolved" stroke="#087E8B" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="fallbacks" name="Fallbacks" stroke="#D97706" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Surface>

        {/* AI vs Human Resolutions */}
        <Surface className="p-6">
          <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
            AI vs. Human Handling Distribution
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mb-5">
            Side-by-side breakdown per reporting interval
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.activitySeries} margin={{ top: 4, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="aiResolved" name="AI Resolved" fill="#087E8B" radius={[3, 3, 0, 0]} />
                <Bar dataKey="humanHandled" name="Human Handled" fill={theme === 'dark' ? '#64748B' : '#123047'} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Surface>

        {/* Lead Status Breakdown */}
        <Surface className="p-6">
          <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
            Lead Status Breakdown
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mb-5">
            Updates immediately when cards move across CRM pipeline stages
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.leadStatusChart} margin={{ top: 4, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Leads" radius={[3, 3, 0, 0]}>
                  {metrics.leadStatusChart.map((entry) => (
                    <Cell
                      key={entry.stage}
                      fill={
                        entry.stage === 'Converted'
                          ? '#16A34A'
                          : entry.stage === 'Lost'
                            ? '#DC2626'
                            : entry.stage === 'Qualified'
                              ? '#087E8B'
                              : '#123047'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Surface>

        {/* Lead Conversion Funnel Table */}
        <Surface className="p-6">
          <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
            Conversion Funnel Summary
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mb-5">
            Cumulative progression from initial capture to closed revenue
          </p>
          <div className="space-y-4">
            {metrics.leadFunnel.map((row) => {
              const pct =
                metrics.totalLeads > 0 ? Math.round((row.count / metrics.totalLeads) * 100) : 0;
              return (
                <div key={row.stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#123047] dark:text-[#EDF2F7]">{row.stage}</span>
                    <span className="font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                      {row.count} leads ({pct}%) · {formatCurrency(row.value)}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#E2E8F0] dark:bg-[#1E2F40] overflow-hidden">
                    <div
                      className="h-full bg-[#087E8B] dark:bg-[#0D9AA9]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Surface>
      </div>
    </div>
  );
}
