import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  CreditCard,
  ExternalLink,
  FileText,
  HelpCircle,
  Inbox,
  Kanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import { Button, Modal } from '../ui/Primitives';
import { useAppStore } from '../../stores/useAppStore';
import { cn, formatRelativeTime } from '../../lib/utils';
import type { UserRole } from '../../types';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

const BREADCRUMB_MAP: Record<string, string> = {
  '/dashboard': 'Overview',
  '/dashboard/inbox': 'Conversations',
  '/dashboard/chatbot': 'AI Chatbot',
  '/dashboard/knowledge': 'Knowledge Base',
  '/dashboard/leads': 'Leads',
  '/dashboard/analytics': 'Analytics',
  '/dashboard/team': 'Team Members',
  '/dashboard/billing': 'Usage & Plans',
  '/dashboard/audit-logs': 'Audit Logs',
  '/dashboard/settings': 'Settings',
  '/dashboard/platform': 'Platform Admin',
  '/dashboard/help': 'Help Center',
  '/dashboard/docs': 'Documentation',
};

export function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useAppStore((s) => s.setSidebarCollapsed);
  const commandPaletteOpen = useAppStore((s) => s.commandPaletteOpen);
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);

  const workspaces = useAppStore((s) => s.workspaces);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const setActiveWorkspace = useAppStore((s) => s.setActiveWorkspace);
  const currentUser = useAppStore((s) => s.currentUser);
  const switchSimulatedRole = useAppStore((s) => s.switchSimulatedRole);
  const signOutDemo = useAppStore((s) => s.signOutDemo);

  const conversations = useAppStore((s) => s.conversations);
  const leads = useAppStore((s) => s.leads);
  const knowledgeSources = useAppStore((s) => s.knowledgeSources);
  const notifications = useAppStore((s) => s.notifications);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [wsMenuOpen, setWsMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const cmdInputRef = useRef<HTMLInputElement>(null);

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];
  const openThreadsCount = conversations.filter((c) => c.status !== 'resolved').length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  useEffect(() => {
    if (commandPaletteOpen) {
      setTimeout(() => cmdInputRef.current?.focus(), 40);
    } else {
      setCmdQuery('');
    }
  }, [commandPaletteOpen]);

  // Close menus on route change
  useEffect(() => {
    setMobileNavOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
    setWsMenuOpen(false);
  }, [location.pathname]);

  const navGroups: { title: string; items: NavItem[] }[] = [
    {
      title: 'Workspace',
      items: [
        { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
        { label: 'Conversations', to: '/dashboard/inbox', icon: Inbox, badge: openThreadsCount },
        { label: 'AI Chatbot', to: '/dashboard/chatbot', icon: Bot },
        { label: 'Knowledge Base', to: '/dashboard/knowledge', icon: BookOpen },
        { label: 'Leads', to: '/dashboard/leads', icon: Kanban },
        { label: 'Analytics', to: '/dashboard/analytics', icon: BarChart3 },
      ],
    },
    {
      title: 'Management',
      items: [
        { label: 'Team Members', to: '/dashboard/team', icon: Users },
        { label: 'Usage & Plans', to: '/dashboard/billing', icon: CreditCard },
        { label: 'Audit Logs', to: '/dashboard/audit-logs', icon: ClipboardList },
        { label: 'Settings', to: '/dashboard/settings', icon: Settings },
        { label: 'Platform Admin', to: '/dashboard/platform', icon: ShieldCheck },
      ],
    },
    {
      title: 'Support',
      items: [
        { label: 'Help Center', to: '/dashboard/help', icon: HelpCircle },
        { label: 'Documentation', to: '/dashboard/docs', icon: FileText },
      ],
    },
  ];

  // Command palette results
  const commandResults = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    const pages = navGroups.flatMap((g) => g.items).map((i) => ({
      type: 'Page',
      title: i.label,
      subtitle: i.to,
      to: i.to,
    }));
    pages.push({
      type: 'Demo',
      title: 'Storefront Widget Demo (Kestrel Apparel)',
      subtitle: '/demo-store',
      to: '/demo-store',
    });

    if (!q) return pages.slice(0, 8);

    const matchedPages = pages.filter((p) => p.title.toLowerCase().includes(q));
    const matchedConvs = conversations
      .filter(
        (c) =>
          c.customerName.toLowerCase().includes(q) ||
          c.subject.toLowerCase().includes(q) ||
          c.customerCompany.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((c) => ({
        type: 'Conversation',
        title: `${c.customerName} — ${c.subject}`,
        subtitle: `${c.status} · ${c.channel}`,
        to: `/dashboard/inbox?id=${c.id}`,
      }));
    const matchedLeads = leads
      .filter((l) => l.name.toLowerCase().includes(q) || l.company.toLowerCase().includes(q))
      .slice(0, 4)
      .map((l) => ({
        type: 'Lead',
        title: `${l.name} (${l.company})`,
        subtitle: `${l.stage} · $${l.estimatedValue.toLocaleString()}`,
        to: `/dashboard/leads`,
      }));
    const matchedKb = knowledgeSources
      .filter((k) => k.title.toLowerCase().includes(q) || k.category.toLowerCase().includes(q))
      .slice(0, 3)
      .map((k) => ({
        type: 'Knowledge',
        title: k.title,
        subtitle: `${k.type.toUpperCase()} · ${k.category}`,
        to: `/dashboard/knowledge`,
      }));

    return [...matchedPages, ...matchedConvs, ...matchedLeads, ...matchedKb];
  }, [cmdQuery, conversations, leads, knowledgeSources]);

  const currentBreadcrumb = BREADCRUMB_MAP[location.pathname] ?? 'Workspace';

  // Enforce Visitor restriction rule from Section 16
  if (currentUser.role === 'Visitor') {
    return (
      <div className="min-h-screen bg-[#F1F6F8] dark:bg-[#0B131B] flex items-center justify-center p-6">
        <div className="max-w-md w-full p-8 rounded-lg bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] text-center space-y-4">
          <ShieldAlert className="w-8 h-8 text-[#D97706] mx-auto" />
          <h1 className="font-display text-lg font-bold text-[#123047] dark:text-[#EDF2F7]">
            Dashboard access restricted for Visitor role
          </h1>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
            Visitors and storefront customers cannot access internal workspace administration. This is a frontend role simulation; real enforcement requires backend RBAC policies.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button onClick={() => switchSimulatedRole('Workspace Owner')}>
              Return as Workspace Owner
            </Button>
            <Button variant="secondary" onClick={() => navigate('/demo-store')}>
              Open Storefront Widget
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const renderSidebarContent = (isMobile = false) => {
    const collapsed = !isMobile && sidebarCollapsed;
    return (
      <div className="flex flex-col h-full">
        {/* Brand + Collapse Control */}
        <div className={cn('h-16 px-4 flex items-center border-b border-[#E2E8F0] dark:border-[#1E2F40]', collapsed ? 'justify-center' : 'justify-between')}>
          <Link to="/" aria-label="VIRELEO Assist home">
            <BrandLogo compact={collapsed} showProduct={!collapsed} />
          </Link>
          {!isMobile && !collapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              aria-label="Collapse sidebar"
              className="p-1.5 rounded-md text-[#64748B] hover:text-[#123047] dark:hover:text-white hover:bg-[#F1F6F8] dark:hover:bg-[#162433] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="p-1.5 rounded-md text-[#64748B]"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Workspace Switcher */}
        <div className="p-3 border-b border-[#E2E8F0] dark:border-[#1E2F40] relative">
          <button
            type="button"
            onClick={() => setWsMenuOpen((v) => !v)}
            className={cn(
              'w-full flex items-center gap-2.5 p-2 rounded-md border border-[#E2E8F0] dark:border-[#1E2F40] bg-[#F8FAFC] dark:bg-[#0D1721] hover:border-[#087E8B] transition-colors text-left cursor-pointer',
              collapsed && 'justify-center px-0'
            )}
            title={activeWorkspace.name}
          >
            <span className="w-7 h-7 rounded bg-[#123047] dark:bg-[#0D9AA9]/20 text-white dark:text-[#0D9AA9] font-display text-xs font-bold flex items-center justify-center shrink-0">
              {activeWorkspace.name.slice(0, 2).toUpperCase()}
            </span>
            {!collapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7] truncate">
                    {activeWorkspace.name}
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
                    {activeWorkspace.plan}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
              </>
            )}
          </button>

          <AnimatePresence>
            {wsMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.14 }}
                className="absolute left-3 right-3 top-[calc(100%-4px)] z-30 bg-white dark:bg-[#162433] border border-[#E2E8F0] dark:border-[#24384D] rounded-md shadow-lg py-1.5 min-w-[215px]"
              >
                <p className="px-3 py-1 text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                  Switch Workspace
                </p>
                {workspaces.map((ws) => (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => {
                      setActiveWorkspace(ws.id);
                      setWsMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left text-xs hover:bg-[#F1F6F8] dark:hover:bg-[#111C27] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#123047] dark:text-[#EDF2F7] truncate">{ws.name}</p>
                      <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">{ws.industry}</p>
                    </div>
                    {ws.id === activeWorkspaceId && <Check className="w-3.5 h-3.5 text-[#087E8B] shrink-0" />}
                  </button>
                ))}
                <div className="mt-1 pt-1 border-t border-[#E2E8F0] dark:border-[#24384D] px-2">
                  <Link
                    to="/onboarding"
                    className="flex items-center gap-2 px-2 py-1.5 text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9] hover:bg-[#F1F6F8] dark:hover:bg-[#111C27] rounded"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    Configure new workspace
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Workspace navigation">
          {navGroups.map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <p className="px-2.5 mb-1.5 text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8] tracking-wide">
                  {group.title}
                </p>
              )}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === '/dashboard'}
                        title={collapsed ? item.label : undefined}
                        className={({ isActive }) =>
                          cn(
                            'group flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium transition-colors duration-150',
                            collapsed && 'justify-center px-0',
                            isActive
                              ? 'bg-[#123047] text-white dark:bg-[#0D9AA9]/18 dark:text-[#0D9AA9]'
                              : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#123047] dark:hover:text-white hover:bg-[#F1F6F8] dark:hover:bg-[#162433]'
                          )
                        }
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                        {!collapsed && typeof item.badge === 'number' && item.badge > 0 && (
                          <span className="font-mono text-[11px] tabular-nums opacity-80">
                            {item.badge}
                          </span>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom Storefront Demo Link + Expand Button */}
        <div className="p-3 border-t border-[#E2E8F0] dark:border-[#1E2F40] space-y-2">
          <Link
            to="/demo-store"
            title="Live Storefront Widget Demo"
            className={cn(
              'flex items-center gap-2 px-2.5 py-2 rounded-md text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9] bg-[#087E8B]/8 dark:bg-[#0D9AA9]/10 hover:bg-[#087E8B]/14 transition-colors',
              collapsed && 'justify-center px-0'
            )}
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            {!collapsed && <span className="truncate">Storefront Widget Demo</span>}
          </Link>

          {!isMobile && collapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-label="Expand sidebar"
              className="w-full py-1.5 flex justify-center rounded-md text-[#64748B] hover:text-[#123047] dark:hover:text-white hover:bg-[#F1F6F8] dark:hover:bg-[#162433] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-[#F1F6F8] dark:bg-[#0B131B] text-[#2D3741] dark:text-[#EDF2F7]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 bg-white dark:bg-[#111C27] border-r border-[#E2E8F0] dark:border-[#1E2F40] transition-[width] duration-200 sticky top-0 h-screen',
          sidebarCollapsed ? 'w-[68px]' : 'w-[248px]'
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 bg-[#0B131B]/50"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-[264px] max-w-[85vw] bg-white dark:bg-[#111C27] h-full shadow-xl"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-white/95 dark:bg-[#111C27]/95 backdrop-blur-sm border-b border-[#E2E8F0] dark:border-[#1E2F40] flex items-center justify-between gap-4">
          {/* Left: Mobile Trigger + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-md text-[#64748B] hover:text-[#123047] dark:hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#64748B] dark:text-[#94A3B8] truncate max-w-[160px]">
                {activeWorkspace.name}
              </span>
              <span className="hidden sm:inline text-[#CBD5E1] dark:text-[#334155]">/</span>
              <span className="font-display font-semibold text-[#123047] dark:text-[#EDF2F7] truncate">
                {currentBreadcrumb}
              </span>
            </nav>
          </div>

          {/* Right: Search/CmdK, Notifications, Theme, Profile */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              className="h-9 px-3 rounded-md border border-[#E2E8F0] dark:border-[#1E2F40] bg-[#F8FAFC] dark:bg-[#0D1721] text-xs text-[#64748B] dark:text-[#94A3B8] hover:border-[#087E8B] flex items-center gap-2 transition-colors cursor-pointer"
              aria-label="Open global search and command palette"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Search workspace...</span>
              <kbd className="hidden sm:inline font-mono text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-[#162433] border border-[#E2E8F0] dark:border-[#24384D]">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              className="h-9 w-9 rounded-md border border-[#E2E8F0] dark:border-[#1E2F40] flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#123047] dark:hover:text-white hover:bg-[#F8FAFC] dark:hover:bg-[#162433] transition-colors cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="h-9 w-9 rounded-md border border-[#E2E8F0] dark:border-[#1E2F40] flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#123047] dark:hover:text-white hover:bg-[#F8FAFC] dark:hover:bg-[#162433] transition-colors relative cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded bg-[#087E8B] text-white font-mono text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {unreadNotifs}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#162433] border border-[#E2E8F0] dark:border-[#24384D] rounded-lg shadow-xl overflow-hidden z-40"
                  >
                    <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-[#24384D] flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7]">
                        Notifications
                      </span>
                      {unreadNotifs > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-[11px] font-medium text-[#087E8B] dark:text-[#0D9AA9] hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="divide-y divide-[#E2E8F0] dark:divide-[#24384D] max-h-72 overflow-y-auto">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            navigate(n.route);
                          }}
                          className={cn(
                            'w-full text-left px-4 py-3 hover:bg-[#F8FAFC] dark:hover:bg-[#111C27] transition-colors cursor-pointer',
                            !n.read && 'bg-[#087E8B]/5 dark:bg-[#0D9AA9]/8'
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7]">
                              {n.title}
                            </p>
                            <span className="text-[11px] text-[#64748B] font-mono">
                              {formatRelativeTime(n.timestamp)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8] line-clamp-2">
                            {n.description}
                          </p>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile & Simulated Role Switcher Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="h-9 pl-2 pr-2.5 rounded-md border border-[#E2E8F0] dark:border-[#1E2F40] flex items-center gap-2 hover:bg-[#F8FAFC] dark:hover:bg-[#162433] transition-colors cursor-pointer"
              >
                <span className="w-6 h-6 rounded bg-[#123047] dark:bg-[#0D9AA9] text-white dark:text-[#07131B] text-[11px] font-semibold flex items-center justify-center">
                  {currentUser.avatarInitials}
                </span>
                <span className="hidden md:inline text-xs font-medium text-[#123047] dark:text-[#EDF2F7] max-w-[110px] truncate">
                  {currentUser.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#162433] border border-[#E2E8F0] dark:border-[#24384D] rounded-lg shadow-xl py-2 z-40"
                  >
                    <div className="px-4 py-2 border-b border-[#E2E8F0] dark:border-[#24384D]">
                      <p className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7]">
                        {currentUser.name}
                      </p>
                      <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
                        {currentUser.email}
                      </p>
                    </div>

                    <div className="px-4 py-2 border-b border-[#E2E8F0] dark:border-[#24384D]">
                      <p className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
                        Simulate Role View
                      </p>
                      <div className="space-y-1">
                        {(['Workspace Owner', 'Support Agent', 'Platform Admin', 'Visitor'] as UserRole[]).map(
                          (role) => (
                            <button
                              key={role}
                              type="button"
                              onClick={() => {
                                switchSimulatedRole(role);
                                setProfileOpen(false);
                              }}
                              className="w-full flex items-center justify-between px-2 py-1 rounded text-xs hover:bg-[#F1F6F8] dark:hover:bg-[#111C27] cursor-pointer"
                            >
                              <span>{role}</span>
                              {currentUser.role === role && (
                                <Check className="w-3.5 h-3.5 text-[#087E8B]" />
                              )}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div className="px-2 pt-1.5 space-y-0.5">
                      <Link
                        to="/dashboard/settings"
                        className="flex items-center gap-2 px-2.5 py-1.5 text-xs rounded hover:bg-[#F1F6F8] dark:hover:bg-[#111C27]"
                      >
                        <Settings className="w-3.5 h-3.5 text-[#64748B]" />
                        Workspace Settings
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          signOutDemo();
                          navigate('/auth/sign-in');
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs rounded text-[#DC2626] hover:bg-[#DC2626]/8 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out (Demo)
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Global Command Palette (Ctrl+K) */}
      <Modal
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        title="Command Palette"
        description="Jump to workspace modules, conversations, leads, or knowledge sources."
        maxWidthClass="max-w-xl"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              ref={cmdInputRef}
              value={cmdQuery}
              onChange={(e) => setCmdQuery(e.target.value)}
              placeholder="Search pages, customers, leads, or FAQs..."
              className="w-full h-10 pl-9 pr-3 text-sm rounded-md bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] focus:border-[#087E8B] focus:outline-none"
            />
          </div>

          <div className="divide-y divide-[#E2E8F0] dark:divide-[#1E2F40] border border-[#E2E8F0] dark:border-[#1E2F40] rounded-md max-h-72 overflow-y-auto">
            {commandResults.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#64748B]">No matching workspace records found.</p>
            ) : (
              commandResults.map((res, idx) => (
                <button
                  key={`${res.to}-${idx}`}
                  type="button"
                  onClick={() => {
                    setCommandPaletteOpen(false);
                    navigate(res.to);
                  }}
                  className="w-full px-4 py-2.5 flex items-center justify-between gap-4 text-left hover:bg-[#F8FAFC] dark:hover:bg-[#162433] transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#123047] dark:text-[#EDF2F7] truncate">
                      {res.title}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">{res.subtitle}</p>
                  </div>
                  <span className="text-[11px] font-mono text-[#087E8B] dark:text-[#0D9AA9] shrink-0">
                    {res.type}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
