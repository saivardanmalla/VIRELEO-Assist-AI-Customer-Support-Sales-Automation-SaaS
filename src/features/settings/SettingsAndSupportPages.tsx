import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Database,
  Download,
  Search,
  Shield,
} from 'lucide-react';
import {
  Button,
  Input,
  Modal,
  Select,
  StatusText,
  Surface,
  Textarea,
} from '../../components/ui/Primitives';
import { useAppStore } from '../../stores/useAppStore';
import { BACKEND_INTEGRATION_STATUS } from '../../services/api';
import { cn, downloadCsv, downloadJson, formatNumber, formatRelativeTime } from '../../lib/utils';

/* ---------------- Workspace Settings ---------------- */
type SettingsTab = 'general' | 'profile' | 'security' | 'notifications' | 'data';

export function SettingsPage() {
  const workspaces = useAppStore((s) => s.workspaces);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const updateActiveWorkspace = useAppStore((s) => s.updateActiveWorkspace);
  const securitySettings = useAppStore((s) => s.securitySettings);
  const updateSecuritySettings = useAppStore((s) => s.updateSecuritySettings);
  const notificationSettings = useAppStore((s) => s.notificationSettings);
  const updateNotificationSettings = useAppStore((s) => s.updateNotificationSettings);
  const conversations = useAppStore((s) => s.conversations);
  const leads = useAppStore((s) => s.leads);
  const knowledgeSources = useAppStore((s) => s.knowledgeSources);
  const pushToast = useAppStore((s) => s.pushToast);

  const ws = workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];

  const [tab, setTab] = useState<SettingsTab>('general');
  const [name, setName] = useState(ws.name);
  const [websiteUrl, setWebsiteUrl] = useState(ws.websiteUrl);
  const [timezone, setTimezone] = useState(ws.timezone);
  const [supportEmail, setSupportEmail] = useState(ws.supportEmail);
  const [industry, setIndustry] = useState(ws.industry);
  const [summary, setSummary] = useState(ws.businessSummary);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    updateActiveWorkspace({ name, websiteUrl, timezone, supportEmail, industry, businessSummary: summary });
    pushToast({ type: 'success', title: 'Workspace settings saved' });
  };

  const handleExportWorkspace = () => {
    downloadJson(`vireleo-workspace-${ws.slug}-export.json`, {
      exportedAt: new Date().toISOString(),
      mode: 'frontend-demo',
      workspace: ws,
      conversationsCount: conversations.length,
      leadsCount: leads.length,
      knowledgeSourcesCount: knowledgeSources.length,
      conversations,
      leads,
      knowledgeSources,
    });
    pushToast({
      type: 'success',
      title: 'Workspace JSON archive downloaded',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
          Workspace Governance · {ws.name}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
          Settings
        </h1>
      </div>

      {/* Tabbed Navigation */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] w-fit">
        {([
          { id: 'general', label: 'General' },
          { id: 'profile', label: 'Business Profile' },
          { id: 'security', label: 'Security' },
          { id: 'notifications', label: 'Notifications' },
          { id: 'data', label: 'Data & Privacy' },
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              'px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap',
              tab === t.id
                ? 'bg-[#123047] text-white dark:bg-[#0D9AA9] dark:text-[#07131B]'
                : 'text-[#64748B] dark:text-[#94A3B8]'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'general' && (
        <Surface className="p-6 max-w-2xl">
          <form onSubmit={handleSaveGeneral} className="space-y-4">
            <h2 className="font-display text-base font-semibold text-[#123047] dark:text-[#EDF2F7]">
              General Workspace Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Workspace name</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Timezone</label>
                <Select value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                  <option value="America/New_York">America/New_York</option>
                  <option value="America/Chicago">America/Chicago</option>
                  <option value="America/Los_Angeles">America/Los_Angeles</option>
                  <option value="Europe/London">Europe/London</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Website URL</label>
                <Input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Support email</label>
                <Input type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} />
              </div>
            </div>
            <div className="pt-2 flex items-center justify-between">
              <Link to="/dashboard/chatbot" className="text-xs font-medium text-[#087E8B] hover:underline">
                Manage chatbot preferences →
              </Link>
              <Button type="submit" size="sm">Save Changes</Button>
            </div>
          </form>
        </Surface>
      )}

      {tab === 'profile' && (
        <Surface className="p-6 max-w-2xl">
          <form onSubmit={handleSaveGeneral} className="space-y-4">
            <h2 className="font-display text-base font-semibold text-[#123047] dark:text-[#EDF2F7]">
              Business Profile
            </h2>
            <div>
              <label className="block text-xs font-medium mb-1">Industry classification</label>
              <Input value={industry} onChange={(e) => setIndustry(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Organization summary</label>
              <Textarea rows={4} value={summary} onChange={(e) => setSummary(e.target.value)} />
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm">Update Profile</Button>
            </div>
          </form>
        </Surface>
      )}

      {tab === 'security' && (
        <Surface className="p-6 max-w-2xl space-y-5">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#087E8B]" />
            <h2 className="font-display text-base font-semibold text-[#123047] dark:text-[#EDF2F7]">
              Security Preferences (Demo Controls)
            </h2>
          </div>

          <div className="space-y-4 text-sm">
            <label className="flex items-center justify-between py-2 border-b border-[#E2E8F0] dark:border-[#1E2F40]">
              <div>
                <p className="font-medium">Require two-factor authentication</p>
                <p className="text-xs text-[#64748B]">Enforced upon Supabase Auth integration</p>
              </div>
              <input
                type="checkbox"
                checked={securitySettings.enforceTwoFactor}
                onChange={(e) => {
                  updateSecuritySettings({ enforceTwoFactor: e.target.checked });
                  pushToast({ type: 'info', title: 'Security preference updated' });
                }}
                className="w-4 h-4 accent-[#087E8B]"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Session timeout (hours)</label>
                <Input
                  type="number"
                  value={securitySettings.sessionTimeoutHours}
                  onChange={(e) =>
                    updateSecuritySettings({ sessionTimeoutHours: Number(e.target.value) || 24 })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Transcript retention (days)</label>
                <Input
                  type="number"
                  value={securitySettings.dataRetentionDays}
                  onChange={(e) =>
                    updateSecuritySettings({ dataRetentionDays: Number(e.target.value) || 365 })
                  }
                />
              </div>
            </div>
          </div>
        </Surface>
      )}

      {tab === 'notifications' && (
        <Surface className="p-6 max-w-2xl space-y-4 text-sm">
          <h2 className="font-display text-base font-semibold text-[#123047] dark:text-[#EDF2F7]">
            Notification Preferences
          </h2>
          {[
            {
              key: 'emailOnHandoff' as const,
              title: 'Human handoff alerts',
              desc: 'Email support desk when automated fallback triggers escalation.',
            },
            {
              key: 'emailOnNewLead' as const,
              title: 'New sales lead notifications',
              desc: 'Alert workspace owner when the storefront widget captures a lead.',
            },
            {
              key: 'dailyDigest' as const,
              title: 'Daily resolution summary',
              desc: 'Receive a morning overview of open threads and pipeline movement.',
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between py-3 border-b border-[#E2E8F0] dark:border-[#1E2F40] last:border-0"
            >
              <div>
                <p className="font-medium text-[#123047] dark:text-[#EDF2F7]">{item.title}</p>
                <p className="text-xs text-[#64748B]">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={notificationSettings[item.key]}
                onChange={(e) => {
                  updateNotificationSettings({ [item.key]: e.target.checked });
                  pushToast({ type: 'success', title: 'Notification preference saved' });
                }}
                className="w-4 h-4 accent-[#087E8B]"
              />
            </label>
          ))}
        </Surface>
      )}

      {tab === 'data' && (
        <div className="space-y-4 max-w-2xl">
          <Surface className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
                Export Workspace Data
              </h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Download conversations, leads, and knowledge base records as structured JSON.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={handleExportWorkspace}>
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </Button>
          </Surface>

          <Surface className="p-6 border-[#DC2626]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#DC2626] dark:text-[#EF4444]">
                Request Workspace Data Deletion
              </h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Submit a simulated compliance deletion request for this workspace.
              </p>
            </div>
            <Button variant="danger" size="sm" onClick={() => setDeleteDialogOpen(true)}>
              Request Deletion
            </Button>
          </Surface>
        </div>
      )}

      <Modal
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        title="Confirm Data Deletion Request (Simulated)"
        description="Type DELETE to submit a simulated deletion ticket. Demo data in browser memory remains intact."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <div className="p-3 rounded bg-[#DC2626]/8 text-xs text-[#DC2626] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>In production, this schedules permanent removal across PostgreSQL tables and vector indexes.</span>
          </div>
          <Input
            value={deleteConfirmText}
            onChange={(e) => setDeleteConfirmText(e.target.value)}
            placeholder="Type DELETE to confirm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={deleteConfirmText !== 'DELETE'}
              onClick={() => {
                setDeleteDialogOpen(false);
                setDeleteConfirmText('');
                pushToast({
                  type: 'warning',
                  title: 'Simulated deletion request recorded',
                  description: 'Logged to workspace audit history.',
                });
              }}
            >
              Submit Request
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ---------------- Usage & Demo Billing ---------------- */
export function BillingPage() {
  const workspaces = useAppStore((s) => s.workspaces);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const updateActiveWorkspace = useAppStore((s) => s.updateActiveWorkspace);
  const pushToast = useAppStore((s) => s.pushToast);

  const ws = workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];
  const usagePct = Math.round((ws.monthlyAiRequests / ws.monthlyAiLimit) * 100);

  const plans: {
    id: 'Starter Demo' | 'Growth Demo' | 'Enterprise Demo';
    price: string;
    limit: number;
    seats: string;
  }[] = [
    { id: 'Starter Demo', price: '$49 / mo', limit: 1000, seats: 'Up to 3 agents' },
    { id: 'Growth Demo', price: '$149 / mo', limit: 5000, seats: 'Up to 15 agents' },
    { id: 'Enterprise Demo', price: '$399 / mo', limit: 15000, seats: 'Unlimited agents' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-[#D97706] dark:text-[#F59E0B] font-medium">
          Demonstration Billing Interface · No Payment Method Required
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
          Usage & Plans
        </h1>
      </div>

      <Surface className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#64748B]">Current Plan (Simulated)</p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#123047] dark:text-[#EDF2F7]">
              {ws.plan}
            </h2>
          </div>
          <div className="text-right font-mono text-sm tabular-nums">
            {formatNumber(ws.monthlyAiRequests)} / {formatNumber(ws.monthlyAiLimit)} AI requests ({usagePct}%)
          </div>
        </div>
        <div className="mt-4 h-2.5 w-full rounded-full bg-[#E2E8F0] dark:bg-[#1E2F40] overflow-hidden">
          <div className="h-full bg-[#087E8B]" style={{ width: `${Math.min(100, usagePct)}%` }} />
        </div>
      </Surface>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {plans.map((p) => {
          const isCurrent = ws.plan === p.id;
          return (
            <Surface key={p.id} className="p-6 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-base font-semibold text-[#123047] dark:text-[#EDF2F7]">
                  {p.id}
                </h3>
                <p className="mt-2 font-mono text-2xl font-bold tabular-nums">{p.price}</p>
                <ul className="mt-4 space-y-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#087E8B]" />
                    {formatNumber(p.limit)} automated replies / month
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#087E8B]" />
                    {p.seats}
                  </li>
                </ul>
              </div>
              <div className="mt-6">
                <Button
                  size="sm"
                  variant={isCurrent ? 'secondary' : 'primary'}
                  disabled={isCurrent}
                  className="w-full"
                  onClick={() => {
                    updateActiveWorkspace({ plan: p.id, monthlyAiLimit: p.limit });
                    pushToast({
                      type: 'success',
                      title: `Switched demo plan to ${p.id}`,
                      description: `Monthly quota updated to ${formatNumber(p.limit)} requests.`,
                    });
                  }}
                >
                  {isCurrent ? 'Active Demo Plan' : `Switch to ${p.id}`}
                </Button>
              </div>
            </Surface>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Audit Logs ---------------- */
export function AuditLogsPage() {
  const auditLogs = useAppStore((s) => s.auditLogs);
  const pushToast = useAppStore((s) => s.pushToast);
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditLogs.filter((l) => {
      if (cat !== 'all' && l.category !== cat) return false;
      if (!q) return true;
      return (
        l.action.toLowerCase().includes(q) ||
        l.actorName.toLowerCase().includes(q) ||
        l.target.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, search, cat]);

  const handleExport = () => {
    downloadCsv(
      'vireleo-audit-logs.csv',
      ['Timestamp', 'Actor', 'Role', 'Category', 'Action', 'Target', 'IP'],
      filtered.map((l) => [l.timestamp, l.actorName, l.actorRole, l.category, l.action, l.target, l.ipAddress])
    );
    pushToast({ type: 'success', title: 'Audit logs exported to CSV' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#64748B]">Compliance Trail · Live Session Actions Recorded</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
            Audit Logs
          </h1>
        </div>
        <Button variant="secondary" size="sm" onClick={handleExport}>
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </Button>
      </div>

      <Surface className="overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] dark:border-[#1E2F40] flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter audit events..."
              className="w-full h-9 pl-9 pr-3 text-xs rounded-md bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] focus:border-[#087E8B] focus:outline-none"
            />
          </div>
          <Select value={cat} onChange={(e) => setCat(e.target.value)} className="h-9 text-xs w-40">
            <option value="all">All Categories</option>
            <option value="Workspace">Workspace</option>
            <option value="Chatbot">Chatbot</option>
            <option value="Knowledge">Knowledge</option>
            <option value="CRM">CRM</option>
            <option value="Team">Team</option>
            <option value="Security">Security</option>
          </Select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] dark:border-[#1E2F40] bg-[#F8FAFC] dark:bg-[#0D1721] text-xs text-[#64748B]">
                <th className="py-3 px-5 font-medium">Event</th>
                <th className="py-3 px-4 font-medium">Actor</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium">IP</th>
                <th className="py-3 px-5 font-medium text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E2F40]">
              {filtered.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#F8FAFC] dark:hover:bg-[#162433]">
                  <td className="py-3 px-5">
                    <p className="font-medium text-[#123047] dark:text-[#EDF2F7]">{entry.action}</p>
                    <p className="text-xs text-[#64748B]">{entry.target}</p>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <p className="font-medium">{entry.actorName}</p>
                    <p className="text-[#64748B]">{entry.actorRole}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#087E8B] dark:text-[#0D9AA9]">
                    {entry.category}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[#64748B]">{entry.ipAddress}</td>
                  <td className="py-3 px-5 text-right font-mono text-xs tabular-nums text-[#64748B]">
                    {formatRelativeTime(entry.timestamp)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>
    </div>
  );
}

/* ---------------- Help Center ---------------- */
export function HelpCenterPage() {
  const [query, setQuery] = useState('');
  const guides = [
    {
      title: 'Setting up your Knowledge Base for accurate citations',
      category: 'Knowledge Base',
      summary: 'Write concise, single-topic FAQs and keep outdated seasonal policies toggled inactive so simulated matching and future RAG retrieval stay precise.',
      to: '/dashboard/knowledge',
    },
    {
      title: 'Configuring transparent fallback and human handoff',
      category: 'Chatbot Studio',
      summary: 'Customize your fallback message, escalation email, and lead capture form before embedding the script on your website.',
      to: '/dashboard/chatbot',
    },
    {
      title: 'Managing three-panel inbox workflows and internal notes',
      category: 'Conversations',
      summary: 'Switch between Public Reply and Internal Note modes, assign specialists, and convert high-intent chats into CRM leads.',
      to: '/dashboard/inbox',
    },
    {
      title: 'Testing end-to-end visitor escalation on the demo storefront',
      category: 'Storefront Demo',
      summary: 'Ask an unknown question on Kestrel Apparel to trigger fallback, capture a lead, and watch the thread appear immediately in your Inbox.',
      to: '/demo-store',
    },
  ];

  const filtered = guides.filter(
    (g) =>
      g.title.toLowerCase().includes(query.toLowerCase()) ||
      g.summary.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <p className="text-xs text-[#64748B]">Support Resources</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
          Help Center
        </h1>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search operational guides..."
          className="w-full h-10 pl-9 pr-3 text-sm rounded-md bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] focus:border-[#087E8B] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((g) => (
          <Surface key={g.title} className="p-5 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9]">{g.category}</p>
              <h2 className="mt-1.5 font-display text-base font-semibold text-[#123047] dark:text-[#EDF2F7]">
                {g.title}
              </h2>
              <p className="mt-2 text-xs text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                {g.summary}
              </p>
            </div>
            <Link to={g.to} className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#087E8B] hover:underline">
              Open module →
            </Link>
          </Surface>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Documentation & Backend Integration Plan ---------------- */
export function DocumentationPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <p className="text-xs text-[#64748B]">Technical Reference · Phase 2 Architecture</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
          Documentation & Integration Plan
        </h1>
      </div>

      <Surface className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#087E8B]" />
            <h2 className="font-display text-base font-semibold text-[#123047] dark:text-[#EDF2F7]">
              Current Runtime Status
            </h2>
          </div>
          <StatusText tone="teal" label="Frontend Demo Phase" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40]">
            <p className="text-[#64748B]">Target Database</p>
            <p className="mt-1 font-semibold text-[#123047] dark:text-[#EDF2F7]">
              {BACKEND_INTEGRATION_STATUS.targetDatabase}
            </p>
          </div>
          <div className="p-3.5 rounded bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40]">
            <p className="text-[#64748B]">Target Auth</p>
            <p className="mt-1 font-semibold text-[#123047] dark:text-[#EDF2F7]">
              {BACKEND_INTEGRATION_STATUS.targetAuth}
            </p>
          </div>
          <div className="p-3.5 rounded bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40]">
            <p className="text-[#64748B]">Target AI Pipeline</p>
            <p className="mt-1 font-semibold text-[#123047] dark:text-[#EDF2F7]">
              {BACKEND_INTEGRATION_STATUS.targetAiPipeline}
            </p>
          </div>
        </div>
      </Surface>

      <Surface className="p-6 space-y-4 text-sm">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#087E8B]" />
          <h2 className="font-display text-base font-semibold text-[#123047] dark:text-[#EDF2F7]">
            Prepared Service Interfaces
          </h2>
        </div>
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
          All domain operations are typed in <code className="font-mono text-[#087E8B]">src/services/api.ts</code> and centralized inside <code className="font-mono text-[#087E8B]">src/stores/useAppStore.ts</code> so backend adapters can replace mock mutations without rewriting UI components.
        </p>
        <ul className="space-y-2 text-xs text-[#2D3741] dark:text-[#CBD5E1] list-disc pl-5">
          <li><strong>AuthServiceContract</strong>: Map to Supabase Auth signInWithPassword, signUp, resetPasswordForEmail, and JWT custom role claims.</li>
          <li><strong>KnowledgeServiceContract</strong>: Connect file uploads to Supabase Storage, chunk text via edge worker, and index embeddings into pgvector.</li>
          <li><strong>ConversationServiceContract</strong>: Subscribe to Postgres Realtime channels on conversations & messages tables with workspace_id RLS policies.</li>
          <li><strong>LeadServiceContract & AnalyticsServiceContract</strong>: Query materialized views for funnel stages, AI vs human resolution shares, and CSV exports.</li>
        </ul>
      </Surface>
    </div>
  );
}
