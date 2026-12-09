import React, { useMemo, useState } from 'react';
import {
  Activity,
  Building2,
  Plus,
  Search,
  Shield,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  Button,
  Drawer,
  EmptyState,
  Input,
  Modal,
  Select,
  StatusText,
  Surface,
} from '../../components/ui/Primitives';
import { useAppStore } from '../../stores/useAppStore';
import { formatNumber, formatRelativeTime } from '../../lib/utils';
import type { UserProfile, UserRole } from '../../types';

const ROLE_PERMISSIONS: { role: UserRole; scope: string; access: string }[] = [
  {
    role: 'Workspace Owner',
    scope: 'Full workspace control',
    access: 'Settings, Team invites, Chatbot studio, Knowledge base, Inbox, CRM, Billing',
  },
  {
    role: 'Support Agent',
    scope: 'Day-to-day operations',
    access: 'Conversation inbox replies, Internal notes, Lead pipeline updates, Knowledge read/edit',
  },
  {
    role: 'Platform Admin',
    scope: 'Cross-workspace oversight',
    access: 'Platform directory, Workspace quotas, System health monitoring, Security audit logs',
  },
  {
    role: 'Visitor',
    scope: 'Public storefront only',
    access: 'Website chatbot widget & public landing pages only — dashboard access blocked',
  },
];

export function TeamPage() {
  const teamMembers = useAppStore((s) => s.teamMembers);
  const currentUser = useAppStore((s) => s.currentUser);
  const inviteTeamMember = useAppStore((s) => s.inviteTeamMember);
  const updateTeamMemberRole = useAppStore((s) => s.updateTeamMemberRole);
  const removeTeamMember = useAppStore((s) => s.removeTeamMember);
  const pushToast = useAppStore((s) => s.pushToast);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<UserProfile | null>(null);
  const [removeTarget, setRemoveTarget] = useState<UserProfile | null>(null);

  // Invite form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('Support Specialist');
  const [role, setRole] = useState<UserRole>('Support Agent');
  const [formErr, setFormErr] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teamMembers.filter((m) => {
      if (roleFilter !== 'all' && m.role !== roleFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q)
      );
    });
  }, [teamMembers, search, roleFilter]);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@')) {
      setFormErr('Enter a full name and valid email address.');
      return;
    }
    inviteTeamMember({ name: name.trim(), email: email.trim(), role, title: title.trim() });
    pushToast({
      type: 'success',
      title: `Invitation queued for ${email.trim()}`,
      description: `Role assigned: ${role} (Simulated)`,
    });
    setName('');
    setEmail('');
    setFormErr(null);
    setInviteOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Access Control · Frontend Role Simulation (Enforcement Deferred to Supabase RLS)
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
            Team Members
          </h1>
        </div>
        <Button size="sm" onClick={() => setInviteOpen(true)}>
          <Plus className="w-3.5 h-3.5" />
          Invite Member
        </Button>
      </div>

      {/* Directory Table */}
      <Surface className="overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] dark:border-[#1E2F40] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search team by name, email, or title..."
              className="w-full h-9 pl-9 pr-3 text-xs rounded-md bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] focus:border-[#087E8B] focus:outline-none"
            />
          </div>
          <Select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
            className="h-9 text-xs w-44"
          >
            <option value="all">All Roles</option>
            <option value="Workspace Owner">Workspace Owner</option>
            <option value="Support Agent">Support Agent</option>
            <option value="Platform Admin">Platform Admin</option>
          </Select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No matching team members"
            description="Adjust your search or role filter."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-[#1E2F40] bg-[#F8FAFC] dark:bg-[#0D1721] text-xs text-[#64748B] dark:text-[#94A3B8]">
                  <th className="py-3 px-5 font-medium">Member</th>
                  <th className="py-3 px-4 font-medium">Role</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Assigned Threads</th>
                  <th className="py-3 px-4 font-medium text-right">Last Active</th>
                  <th className="py-3 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E2F40]">
                {filtered.map((member) => (
                  <tr
                    key={member.id}
                    className="hover:bg-[#F8FAFC] dark:hover:bg-[#162433] transition-colors"
                  >
                    <td className="py-3 px-5">
                      <button
                        type="button"
                        onClick={() => setSelectedMember(member)}
                        className="flex items-center gap-3 text-left cursor-pointer"
                      >
                        <span className="w-8 h-8 rounded bg-[#123047] dark:bg-[#0D9AA9]/20 text-white dark:text-[#0D9AA9] text-xs font-semibold flex items-center justify-center shrink-0">
                          {member.avatarInitials}
                        </span>
                        <div>
                          <p className="font-medium text-[#123047] dark:text-[#EDF2F7]">
                            {member.name}
                            {member.id === currentUser.id && (
                              <span className="ml-2 text-xs text-[#087E8B]">(You)</span>
                            )}
                          </p>
                          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{member.email}</p>
                        </div>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#2D3741] dark:text-[#CBD5E1]">
                      {member.role}
                    </td>
                    <td className="py-3 px-4">
                      <StatusText
                        tone={member.status === 'Active' ? 'success' : 'warning'}
                        label={member.status}
                      />
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {member.assignedConversations}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#64748B]">
                      {formatRelativeTime(member.lastActive)}
                    </td>
                    <td className="py-3 px-5 text-right">
                      {member.id !== currentUser.id && (
                        <button
                          type="button"
                          onClick={() => setRemoveTarget(member)}
                          aria-label={`Remove ${member.name}`}
                          className="p-1.5 rounded text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Surface>

      {/* Role Permission Reference Matrix */}
      <Surface className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-4 h-4 text-[#087E8B]" />
          <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
            Role Permission Matrix (Reference Architecture)
          </h2>
        </div>
        <div className="divide-y divide-[#E2E8F0] dark:divide-[#1E2F40] text-xs">
          {ROLE_PERMISSIONS.map((rp) => (
            <div key={rp.role} className="py-3 grid grid-cols-1 md:grid-cols-12 gap-2">
              <div className="md:col-span-3 font-semibold text-[#123047] dark:text-[#EDF2F7]">
                {rp.role}
              </div>
              <div className="md:col-span-3 text-[#087E8B] dark:text-[#0D9AA9]">{rp.scope}</div>
              <div className="md:col-span-6 text-[#64748B] dark:text-[#94A3B8]">{rp.access}</div>
            </div>
          ))}
        </div>
      </Surface>

      {/* Member Drawer */}
      <Drawer
        open={Boolean(selectedMember)}
        onClose={() => setSelectedMember(null)}
        title={selectedMember?.name ?? ''}
        subtitle={selectedMember?.title}
      >
        {selectedMember && (
          <div className="space-y-5 text-sm">
            <div className="space-y-1 text-xs">
              <p className="text-[#64748B]">Email</p>
              <p className="font-medium text-[#123047] dark:text-[#EDF2F7]">{selectedMember.email}</p>
            </div>
            <div>
              <label className="block text-xs text-[#64748B] mb-1">Workspace Role</label>
              <Select
                value={selectedMember.role}
                onChange={(e) => {
                  const nextRole = e.target.value as UserRole;
                  updateTeamMemberRole(selectedMember.id, nextRole);
                  setSelectedMember({ ...selectedMember, role: nextRole });
                  pushToast({ type: 'success', title: `Updated ${selectedMember.name} to ${nextRole}` });
                }}
              >
                <option value="Workspace Owner">Workspace Owner</option>
                <option value="Support Agent">Support Agent</option>
                <option value="Platform Admin">Platform Admin</option>
              </Select>
            </div>
            <div className="p-4 rounded-md bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] text-xs text-[#64748B] dark:text-[#94A3B8]">
              Role updates modify browser state for demonstration. Use the top-right Profile menu to test how the UI responds to the Visitor role restriction.
            </div>
          </div>
        )}
      </Drawer>

      {/* Invite Modal */}
      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Team Member"
        description="Send a simulated workspace invitation with assigned operational role."
      >
        <form onSubmit={handleInvite} className="space-y-4">
          {formErr && <p className="text-xs text-[#DC2626]">{formErr}</p>}
          <div>
            <label className="block text-xs font-medium mb-1">Full name</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Maya Chen" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Work email</label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="maya@kestrelapparel.example" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Job title</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Role</label>
              <Select value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
                <option value="Support Agent">Support Agent</option>
                <option value="Workspace Owner">Workspace Owner</option>
                <option value="Platform Admin">Platform Admin</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Send Invite
            </Button>
          </div>
        </form>
      </Modal>

      {/* Remove Member Confirmation */}
      <Modal
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        title="Remove Team Member"
        description="Assigned conversations will be returned to the Unassigned queue."
        maxWidthClass="max-w-sm"
      >
        <p className="text-sm text-[#2D3741] dark:text-[#CBD5E1]">
          Remove <span className="font-semibold">{removeTarget?.name}</span> from this workspace?
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setRemoveTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              if (removeTarget) {
                removeTeamMember(removeTarget.id);
                pushToast({ type: 'info', title: `${removeTarget.name} removed` });
                setRemoveTarget(null);
              }
            }}
          >
            Remove
          </Button>
        </div>
      </Modal>
    </div>
  );
}

/* ---------------- Platform Administration (MVP Scope) ---------------- */
export function PlatformAdminPage() {
  const workspaces = useAppStore((s) => s.workspaces);
  const auditLogs = useAppStore((s) => s.auditLogs);
  const setActiveWorkspace = useAppStore((s) => s.setActiveWorkspace);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);

  const totalAiRequests = workspaces.reduce((acc, w) => acc + w.monthlyAiRequests, 0);
  const totalAiLimit = workspaces.reduce((acc, w) => acc + w.monthlyAiLimit, 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
          Platform Administration · Multi-Workspace MVP Oversight
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
          Platform Overview
        </h1>
      </div>

      {/* Platform Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Surface className="p-5">
          <p className="text-xs text-[#64748B]">Total Workspaces</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#123047] dark:text-[#EDF2F7]">
            {workspaces.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            {workspaces.filter((w) => w.status === 'Active').length} active ·{' '}
            {workspaces.filter((w) => w.status === 'Trial').length} trial
          </p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs text-[#64748B]">Aggregate AI Requests</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#087E8B] dark:text-[#0D9AA9]">
            {formatNumber(totalAiRequests)}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            of {formatNumber(totalAiLimit)} combined quota
          </p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs text-[#64748B]">Widget CDN Health (Simulated)</p>
          <div className="mt-2">
            <StatusText tone="success" label="Nominal · Demo Mode" />
          </div>
          <p className="mt-2 text-xs text-[#64748B]">No external backend connected</p>
        </Surface>
        <Surface className="p-5">
          <p className="text-xs text-[#64748B]">Knowledge Indexing Queue</p>
          <div className="mt-2">
            <StatusText tone="success" label="Idle · 0 failures" />
          </div>
          <p className="mt-2 text-xs text-[#64748B]">Simulated browser embeddings</p>
        </Surface>
      </div>

      {/* Workspace Directory */}
      <Surface className="overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] dark:border-[#1E2F40] flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#087E8B]" />
          <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
            Workspace Directory
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] dark:border-[#1E2F40] bg-[#F8FAFC] dark:bg-[#0D1721] text-xs text-[#64748B]">
                <th className="py-3 px-6 font-medium">Workspace</th>
                <th className="py-3 px-4 font-medium">Plan</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">AI Usage</th>
                <th className="py-3 px-6 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E2F40]">
              {workspaces.map((ws) => {
                const pct = Math.round((ws.monthlyAiRequests / ws.monthlyAiLimit) * 100);
                return (
                  <tr key={ws.id} className="hover:bg-[#F8FAFC] dark:hover:bg-[#162433]">
                    <td className="py-3 px-6">
                      <p className="font-medium text-[#123047] dark:text-[#EDF2F7]">{ws.name}</p>
                      <p className="text-xs text-[#64748B]">{ws.industry} · {ws.timezone}</p>
                    </td>
                    <td className="py-3 px-4 text-xs">{ws.plan}</td>
                    <td className="py-3 px-4">
                      <StatusText
                        tone={ws.status === 'Active' ? 'success' : 'warning'}
                        label={ws.status}
                      />
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {formatNumber(ws.monthlyAiRequests)} / {formatNumber(ws.monthlyAiLimit)} ({pct}%)
                    </td>
                    <td className="py-3 px-6 text-right">
                      <Button
                        size="sm"
                        variant={ws.id === activeWorkspaceId ? 'secondary' : 'ghost'}
                        onClick={() => setActiveWorkspace(ws.id)}
                      >
                        {ws.id === activeWorkspaceId ? (
                          <>
                            <UserCheck className="w-3.5 h-3.5" />
                            Active
                          </>
                        ) : (
                          'Switch Context'
                        )}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Surface>

      {/* Recent Platform Activity */}
      <Surface className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-4 h-4 text-[#087E8B]" />
          <h2 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
            Recent Platform Activity
          </h2>
        </div>
        <div className="divide-y divide-[#E2E8F0] dark:divide-[#1E2F40] text-xs">
          {auditLogs.slice(0, 6).map((log) => (
            <div key={log.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-medium text-[#123047] dark:text-[#EDF2F7]">{log.action}</span>
                <span className="mx-1.5 text-[#CBD5E1]">·</span>
                <span className="text-[#64748B]">{log.actorName} ({log.actorRole})</span>
              </div>
              <span className="font-mono text-[#64748B]">{formatRelativeTime(log.timestamp)}</span>
            </div>
          ))}
        </div>
      </Surface>
    </div>
  );
}
