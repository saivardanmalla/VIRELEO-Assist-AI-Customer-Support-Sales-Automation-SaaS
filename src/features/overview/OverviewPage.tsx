import { Link, useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Bot,
  Check,
  ExternalLink,
  Inbox,
  Plus,
} from 'lucide-react';
import { Button, StatusText, Surface } from '../../components/ui/Primitives';
import { useAppStore } from '../../stores/useAppStore';
import { useDerivedMetrics } from '../../hooks/useDerivedMetrics';
import { cn, formatCurrency, formatNumber, formatRelativeTime } from '../../lib/utils';
import type { DateRangeKey } from '../../types';

const DATE_RANGES: { id: DateRangeKey; label: string }[] = [
  { id: '7d', label: '7D' },
  { id: '14d', label: '14D' },
  { id: '30d', label: '30D' },
  { id: '90d', label: '90D' },
];

export function OverviewPage() {
  const navigate = useNavigate();
  const currentUser = useAppStore((s) => s.currentUser);
  const dateRange = useAppStore((s) => s.dateRange);
  const setDateRange = useAppStore((s) => s.setDateRange);
  const conversations = useAppStore((s) => s.conversations);
  const chatbotConfig = useAppStore((s) => s.chatbotConfig);
  const checklist = useAppStore((s) => s.checklist);
  const toggleChecklistItem = useAppStore((s) => s.toggleChecklistItem);
  const auditLogs = useAppStore((s) => s.auditLogs);
  const theme = useAppStore((s) => s.theme);

  const metrics = useDerivedMetrics();
  const completedSteps = checklist.filter((c) => c.completed).length;

  const gridStroke = theme === 'dark' ? '#1E2F40' : '#E2E8F0';
  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#162433' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#24384D' : '#E2E8F0',
    borderRadius: '6px',
    fontSize: '12px',
    color: theme === 'dark' ? '#EDF2F7' : '#2D3741',
  };

  return (
    <div className="space-y-6">
      {/* Page Header & Date Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            {metrics.activeWorkspace.name} · {metrics.activeWorkspace.status} · Synthetic Demo Dataset
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
            Welcome back, {currentUser.name.split(' ')[0]}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-0.5 rounded-md bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40]">
            {DATE_RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setDateRange(r.id)}
                className={cn(
                  'px-2.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer font-mono',
                  dateRange === r.id
                    ? 'bg-[#123047] text-white dark:bg-[#0D9AA9] dark:text-[#07131B]'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#123047] dark:hover:text-white'
                )}
              >
                {r.label}
              </button>
            ))}
          </div>

          <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard/knowledge')}>
            <Plus className="w-3.5 h-3.5" />
            Add Knowledge
          </Button>
          <Button size="sm" onClick={() => navigate('/dashboard/inbox')}>
            <Inbox className="w-3.5 h-3.5" />
            Open Inbox
          </Button>
        </div>
      </div>

      {/* Derived KPI Strip — 5 Columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {[
          {
            label: 'Total Conversations',
            value: formatNumber(metrics.totalConversations),
            sub: `${metrics.openCount} open · ${metrics.waitingCount} waiting`,
            to: '/dashboard/inbox',
          },
          {
            label: 'Total Leads',
            value: formatNumber(metrics.totalLeads),
            sub: `${formatCurrency(metrics.totalPipelineValue)} active pipeline`,
            to: '/dashboard/leads',
          },
          {
            label: 'Resolved Conversations',
            value: `${metrics.resolvedCount} (${metrics.resolutionRate}%)`,
            sub: `${metrics.aiResolvedCount} AI · ${metrics.humanResolvedCount} Human`,
            to: '/dashboard/analytics',
          },
          {
            label: 'AI Fallback Rate',
            value: `${metrics.fallbackRate}%`,
            sub: `${metrics.fallbackCount} threads escalated`,
            to: '/dashboard/analytics',
          },
          {
            label: 'Monthly AI Usage',
            value: `${metrics.aiUsagePercent}%`,
            sub: `${formatNumber(metrics.activeWorkspace.monthlyAiRequests)} / ${formatNumber(metrics.activeWorkspace.monthlyAiLimit)} req`,
            to: '/dashboard/billing',
          },
        ].map((kpi) => (
          <Link
            key={kpi.label}
            to={kpi.to}
            className="block p-5 rounded-lg bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] hover:border-[#087E8B] dark:hover:border-[#0D9AA9] transition-colors"
          >
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{kpi.label}</p>
            <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#123047] dark:text-[#EDF2F7]">
              {kpi.value}
            </p>
            <p className="mt-1.5 text-xs text-[#64748B] dark:text-[#94A3B8] truncate">{kpi.sub}</p>
          </Link>
        ))}
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Conversation Activity Chart */}
        <Surface className="lg:col-span-8 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
                Conversation Activity ({dateRange.toUpperCase()})
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Simulated automated vs. human-handled thread volume derived from workspace activity
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#64748B] dark:text-[#94A3B8]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#087E8B]" />
                AI Resolved
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#123047] dark:bg-[#64748B]" />
                Human Handled
              </span>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.activitySeries} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="aiResolved"
                  name="AI Resolved"
                  stroke="#087E8B"
                  fill="#087E8B"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="humanHandled"
                  name="Human Handled"
                  stroke={theme === 'dark' ? '#94A3B8' : '#123047'}
                  fill={theme === 'dark' ? '#94A3B8' : '#123047'}
                  fillOpacity={0.08}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Surface>

        {/* Resolution Breakdown Chart */}
        <Surface className="lg:col-span-4 p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
              Resolution Breakdown
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Live distribution across {metrics.totalConversations} inbox conversations
            </p>
          </div>
          <div className="h-44 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.resolutionBreakdown}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={2}
                >
                  {metrics.resolutionBreakdown.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 text-xs">
            {metrics.resolutionBreakdown.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#64748B] dark:text-[#94A3B8]">
                  <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <span className="font-mono tabular-nums font-medium text-[#123047] dark:text-[#EDF2F7]">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </Surface>
      </div>

      {/* Funnel + Setup Checklist + Chatbot Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Lead Conversion Funnel */}
        <Surface className="lg:col-span-5 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
                Lead Conversion Funnel
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                {metrics.conversionRate}% conversion · {formatCurrency(metrics.convertedValue)} closed
              </p>
            </div>
            <Link to="/dashboard/leads" className="text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9] hover:underline">
              View CRM
            </Link>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.leadFunnel} layout="vertical" margin={{ top: 0, right: 16, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="stage" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} width={74} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Leads" fill="#087E8B" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Surface>

        {/* Workspace Setup Checklist */}
        <Surface className="lg:col-span-4 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
              Workspace Setup
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#087E8B] dark:text-[#0D9AA9]">
              {completedSteps}/{checklist.length} done
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#1E2F40] overflow-hidden mb-4">
            <div
              className="h-full bg-[#087E8B] dark:bg-[#0D9AA9] transition-all duration-200"
              style={{ width: `${Math.round((completedSteps / checklist.length) * 100)}%` }}
            />
          </div>
          <ul className="space-y-2.5">
            {checklist.map((item) => (
              <li key={item.id} className="flex items-start gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => toggleChecklistItem(item.id)}
                  aria-label={`Toggle ${item.label}`}
                  className={cn(
                    'mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 cursor-pointer',
                    item.completed
                      ? 'bg-[#087E8B] border-[#087E8B] text-white'
                      : 'border-[#CBD5E1] dark:border-[#334155]'
                  )}
                >
                  {item.completed && <Check className="w-3 h-3" />}
                </button>
                <div className="min-w-0 flex-1">
                  <Link
                    to={item.route}
                    className={cn(
                      'font-medium hover:text-[#087E8B] transition-colors',
                      item.completed
                        ? 'line-through text-[#64748B] dark:text-[#94A3B8]'
                        : 'text-[#123047] dark:text-[#EDF2F7]'
                    )}
                  >
                    {item.label}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Surface>

        {/* Chatbot Status & Quick Actions */}
        <Surface className="lg:col-span-3 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
                Assistant Status
              </h2>
              <Bot className="w-4 h-4 text-[#087E8B]" />
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-[#E2E8F0] dark:border-[#1E2F40]">
                <span className="text-[#64748B] dark:text-[#94A3B8]">Widget state</span>
                <StatusText
                  tone={chatbotConfig.enabled ? 'success' : 'warning'}
                  label={chatbotConfig.enabled ? 'Enabled' : 'Paused'}
                />
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#E2E8F0] dark:border-[#1E2F40]">
                <span className="text-[#64748B] dark:text-[#94A3B8]">Display name</span>
                <span className="font-medium text-[#123047] dark:text-[#EDF2F7]">{chatbotConfig.botName}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#E2E8F0] dark:border-[#1E2F40]">
                <span className="text-[#64748B] dark:text-[#94A3B8]">Active sources</span>
                <span className="font-mono tabular-nums font-medium">{metrics.activeKnowledgeCount}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-[#64748B] dark:text-[#94A3B8]">Human handoff</span>
                <span className="font-medium">
                  {chatbotConfig.humanHandoffEnabled ? 'Configured' : 'Disabled'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <Button variant="secondary" size="sm" className="w-full" onClick={() => navigate('/dashboard/chatbot')}>
              Customize Studio
            </Button>
            <Button variant="teal" size="sm" className="w-full" onClick={() => navigate('/demo-store')}>
              <ExternalLink className="w-3.5 h-3.5" />
              Test Live Widget
            </Button>
          </div>
        </Surface>
      </div>

      {/* Recent Conversations Table + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Surface className="lg:col-span-8 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E8F0] dark:border-[#1E2F40] flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
              Recent Conversations
            </h2>
            <Link
              to="/dashboard/inbox"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9] hover:underline"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-[#1E2F40] text-xs text-[#64748B] dark:text-[#94A3B8] bg-[#F8FAFC] dark:bg-[#0D1721]">
                  <th className="py-2.5 px-6 font-medium">Customer</th>
                  <th className="py-2.5 px-4 font-medium">Subject</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-6 font-medium text-right">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E2F40]">
                {conversations.slice(0, 5).map((conv) => (
                  <tr
                    key={conv.id}
                    onClick={() => navigate(`/dashboard/inbox?id=${conv.id}`)}
                    className="hover:bg-[#F8FAFC] dark:hover:bg-[#162433] transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-6">
                      <p className="font-medium text-[#123047] dark:text-[#EDF2F7]">{conv.customerName}</p>
                      <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{conv.customerCompany}</p>
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-xs text-[#2D3741] dark:text-[#CBD5E1]">
                      {conv.subject}
                    </td>
                    <td className="py-3 px-4">
                      <StatusText
                        tone={
                          conv.status === 'resolved'
                            ? 'success'
                            : conv.status === 'waiting'
                              ? 'warning'
                              : 'teal'
                        }
                        label={conv.status === 'resolved' ? 'Resolved' : conv.status === 'waiting' ? 'Waiting' : 'Open'}
                      />
                    </td>
                    <td className="py-3 px-6 text-right font-mono text-xs tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                      {formatRelativeTime(conv.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Surface>

        <Surface className="lg:col-span-4 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
              Recent Activity
            </h2>
            <Link to="/dashboard/audit-logs" className="text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9] hover:underline">
              Audit log
            </Link>
          </div>
          <ol className="space-y-4">
            {auditLogs.slice(0, 5).map((log) => (
              <li key={log.id} className="text-xs border-b border-[#E2E8F0] dark:border-[#1E2F40] pb-3 last:border-0 last:pb-0">
                <p className="font-medium text-[#123047] dark:text-[#EDF2F7]">{log.action}</p>
                <p className="mt-0.5 text-[#64748B] dark:text-[#94A3B8]">
                  {log.actorName} · {log.target}
                </p>
                <p className="mt-1 font-mono text-[11px] text-[#94A3B8]">
                  {formatRelativeTime(log.timestamp)}
                </p>
              </li>
            ))}
          </ol>
        </Surface>
      </div>
    </div>
  );
}
