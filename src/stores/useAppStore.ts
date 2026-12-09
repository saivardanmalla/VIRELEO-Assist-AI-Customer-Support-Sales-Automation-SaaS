import { create } from 'zustand';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_CHATBOT_CONFIG,
  INITIAL_CHECKLIST,
  INITIAL_CONVERSATIONS,
  INITIAL_KNOWLEDGE_SOURCES,
  INITIAL_LEADS,
  INITIAL_NOTIFICATION_SETTINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SECURITY_SETTINGS,
  INITIAL_TEAM,
  INITIAL_WORKSPACES,
} from '../data/mockDataset';
import type {
  AppNotification,
  AuditLogEntry,
  ChatbotConfig,
  Conversation,
  ConversationStatus,
  DateRangeKey,
  KnowledgeSource,
  Lead,
  LeadStage,
  MessageSender,
  NotificationSettings,
  SecuritySettings,
  SetupChecklistItem,
  ThemeMode,
  ToastMessage,
  UserProfile,
  UserRole,
  Workspace,
} from '../types';
import { matchSimulatedKnowledge } from '../lib/utils';

interface AppState {
  // Theme & UI Shell
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  commandPaletteOpen: boolean;
  dateRange: DateRangeKey;
  toasts: ToastMessage[];

  // Simulated Auth & Role
  isAuthenticated: boolean;
  currentUser: UserProfile;
  onboardingCompleted: boolean;

  // Domain Data
  workspaces: Workspace[];
  activeWorkspaceId: string;
  teamMembers: UserProfile[];
  conversations: Conversation[];
  leads: Lead[];
  knowledgeSources: KnowledgeSource[];
  chatbotConfig: ChatbotConfig;
  auditLogs: AuditLogEntry[];
  notifications: AppNotification[];
  checklist: SetupChecklistItem[];
  securitySettings: SecuritySettings;
  notificationSettings: NotificationSettings;

  // Actions
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setDateRange: (range: DateRangeKey) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Auth & Workspace Actions
  signInDemo: (email?: string, name?: string) => void;
  signOutDemo: () => void;
  switchSimulatedRole: (role: UserRole) => void;
  setActiveWorkspace: (workspaceId: string) => void;
  updateActiveWorkspace: (patch: Partial<Workspace>) => void;
  completeOnboarding: (payload: {
    businessName: string;
    industry: string;
    websiteUrl: string;
    timezone: string;
    supportEmail: string;
    botName: string;
    primaryColor: string;
    welcomeMessage: string;
    initialFaqQuestion?: string;
    initialFaqAnswer?: string;
  }) => void;

  // Conversation Actions
  sendConversationMessage: (conversationId: string, sender: MessageSender, content: string) => void;
  triggerSimulatedAiReply: (conversationId: string, customerPrompt: string) => void;
  updateConversationStatus: (conversationId: string, status: ConversationStatus) => void;
  assignConversationAgent: (conversationId: string, agentId: string | null) => void;
  markConversationRead: (conversationId: string) => void;
  createWidgetConversation: (payload: {
    customerName: string;
    customerEmail: string;
    subject: string;
    initialMessages: { sender: 'customer' | 'ai'; content: string; isFallback?: boolean }[];
    createLead?: boolean;
  }) => string;

  // Lead CRM Actions
  createLead: (payload: {
    name: string;
    email: string;
    phone: string;
    company: string;
    estimatedValue: number;
    stage: LeadStage;
    inquirySummary: string;
    source?: Lead['source'];
    conversationId?: string;
  }) => Lead;
  updateLeadStage: (leadId: string, stage: LeadStage) => void;
  updateLeadOwner: (leadId: string, ownerId: string | null) => void;
  addLeadNote: (leadId: string, text: string) => void;
  deleteLead: (leadId: string) => void;

  // Knowledge Base Actions
  addKnowledgeSource: (
    payload: Omit<KnowledgeSource, 'id' | 'workspaceId' | 'updatedAt' | 'hitCount' | 'processingState'>
  ) => void;
  updateKnowledgeSource: (id: string, patch: Partial<KnowledgeSource>) => void;
  toggleKnowledgeSourceActive: (id: string) => void;
  deleteKnowledgeSource: (id: string) => void;

  // Chatbot Studio Actions
  updateChatbotConfig: (patch: Partial<ChatbotConfig>) => void;

  // Team Actions
  inviteTeamMember: (payload: { name: string; email: string; role: UserRole; title: string }) => void;
  updateTeamMemberRole: (id: string, role: UserRole) => void;
  removeTeamMember: (id: string) => void;

  // Notifications & Settings
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  toggleChecklistItem: (id: string) => void;
  updateSecuritySettings: (patch: Partial<SecuritySettings>) => void;
  updateNotificationSettings: (patch: Partial<NotificationSettings>) => void;
  addAuditLog: (action: string, target: string, category: AuditLogEntry['category']) => void;
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('vireleo_theme');
  if (stored === 'dark' || stored === 'light') return stored;
  return 'light';
}

function applyThemeToDom(theme: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  window.localStorage.setItem('vireleo_theme', theme);
}

const initialTheme = getInitialTheme();
applyThemeToDom(initialTheme);

export const useAppStore = create<AppState>((set, get) => ({
  theme: initialTheme,
  sidebarCollapsed: false,
  commandPaletteOpen: false,
  dateRange: '30d',
  toasts: [],

  isAuthenticated: true,
  currentUser: INITIAL_TEAM[0],
  onboardingCompleted: true,

  workspaces: INITIAL_WORKSPACES,
  activeWorkspaceId: INITIAL_WORKSPACES[0].id,
  teamMembers: INITIAL_TEAM,
  conversations: INITIAL_CONVERSATIONS,
  leads: INITIAL_LEADS,
  knowledgeSources: INITIAL_KNOWLEDGE_SOURCES,
  chatbotConfig: INITIAL_CHATBOT_CONFIG,
  auditLogs: INITIAL_AUDIT_LOGS,
  notifications: INITIAL_NOTIFICATIONS,
  checklist: INITIAL_CHECKLIST,
  securitySettings: INITIAL_SECURITY_SETTINGS,
  notificationSettings: INITIAL_NOTIFICATION_SETTINGS,

  setTheme: (theme) => {
    applyThemeToDom(theme);
    set({ theme });
  },

  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'light' ? 'dark' : 'light';
    applyThemeToDom(next);
    set({ theme: next });
  },

  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  setDateRange: (range) => set({ dateRange: range }),

  pushToast: (toast) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 4000);
  },

  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  signInDemo: (email, name) => {
    const existing = get().teamMembers.find(
      (m) => email && m.email.toLowerCase() === email.toLowerCase()
    );
    const user: UserProfile = existing ?? {
      ...get().teamMembers[0],
      name: name || get().teamMembers[0].name,
      email: email || get().teamMembers[0].email,
    };
    set({ isAuthenticated: true, currentUser: user });
  },

  signOutDemo: () => {
    set({ isAuthenticated: false });
  },

  switchSimulatedRole: (role) => {
    set((s) => ({
      currentUser: { ...s.currentUser, role },
    }));
    get().addAuditLog(`Switched simulated view role to ${role}`, get().currentUser.name, 'Security');
  },

  setActiveWorkspace: (workspaceId) => {
    set({ activeWorkspaceId: workspaceId });
    const ws = get().workspaces.find((w) => w.id === workspaceId);
    if (ws) {
      get().pushToast({
        type: 'info',
        title: `Switched workspace to ${ws.name}`,
        description: `${ws.industry} · ${ws.plan}`,
      });
    }
  },

  updateActiveWorkspace: (patch) => {
    const id = get().activeWorkspaceId;
    set((s) => ({
      workspaces: s.workspaces.map((w) => (w.id === id ? { ...w, ...patch } : w)),
    }));
    get().addAuditLog('Updated workspace configuration', patch.name || 'Workspace settings', 'Workspace');
  },

  completeOnboarding: (payload) => {
    const wsId = get().activeWorkspaceId;
    set((s) => ({
      onboardingCompleted: true,
      isAuthenticated: true,
      workspaces: s.workspaces.map((w) =>
        w.id === wsId
          ? {
              ...w,
              name: payload.businessName || w.name,
              industry: payload.industry || w.industry,
              websiteUrl: payload.websiteUrl || w.websiteUrl,
              timezone: payload.timezone || w.timezone,
              supportEmail: payload.supportEmail || w.supportEmail,
            }
          : w
      ),
      chatbotConfig: {
        ...s.chatbotConfig,
        botName: payload.botName || s.chatbotConfig.botName,
        primaryColor: payload.primaryColor || s.chatbotConfig.primaryColor,
        welcomeMessage: payload.welcomeMessage || s.chatbotConfig.welcomeMessage,
      },
    }));

    if (payload.initialFaqQuestion && payload.initialFaqAnswer) {
      get().addKnowledgeSource({
        type: 'faq',
        title: payload.initialFaqQuestion,
        question: payload.initialFaqQuestion,
        content: payload.initialFaqAnswer,
        category: 'General',
        active: true,
        chunkCount: 3,
      });
    }

    get().addAuditLog('Completed workspace onboarding', payload.businessName, 'Workspace');
  },

  sendConversationMessage: (conversationId, sender, content) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    const nowIso = new Date().toISOString();
    const user = get().currentUser;

    set((s) => ({
      conversations: s.conversations.map((conv) => {
        if (conv.id !== conversationId) return conv;
        const senderName =
          sender === 'customer'
            ? conv.customerName
            : sender === 'ai'
              ? s.chatbotConfig.botName
              : user.name;
        const newMessage = {
          id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          conversationId,
          sender,
          senderName,
          content: trimmed,
          timestamp: nowIso,
        };
        const nextStatus: ConversationStatus =
          sender === 'agent' && conv.status === 'waiting' ? 'open' : conv.status;
        return {
          ...conv,
          status: nextStatus,
          updatedAt: nowIso,
          unreadCount: 0,
          messages: [...conv.messages, newMessage],
          activityLog: [
            ...conv.activityLog,
            {
              id: `act_${Date.now()}`,
              text:
                sender === 'note'
                  ? `${user.name} added an internal note`
                  : sender === 'agent'
                    ? `${user.name} sent a reply`
                    : `${senderName} sent a message`,
              timestamp: nowIso,
            },
          ],
        };
      }),
    }));
  },

  triggerSimulatedAiReply: (conversationId, customerPrompt) => {
    const { knowledgeSources, chatbotConfig } = get();
    const match = matchSimulatedKnowledge(
      customerPrompt,
      knowledgeSources,
      chatbotConfig.fallbackMessage
    );
    const nowIso = new Date().toISOString();

    set((s) => ({
      workspaces: s.workspaces.map((w) =>
        w.id === s.activeWorkspaceId
          ? { ...w, monthlyAiRequests: w.monthlyAiRequests + 1 }
          : w
      ),
      conversations: s.conversations.map((conv) => {
        if (conv.id !== conversationId) return conv;
        return {
          ...conv,
          hasFallback: conv.hasFallback || match.isFallback,
          updatedAt: nowIso,
          messages: [
            ...conv.messages,
            {
              id: `msg_ai_${Date.now()}`,
              conversationId,
              sender: 'ai',
              senderName: chatbotConfig.botName,
              content: match.reply,
              citations: match.citations,
              isFallback: match.isFallback,
              timestamp: nowIso,
            },
          ],
          activityLog: [
            ...conv.activityLog,
            {
              id: `act_ai_${Date.now()}`,
              text: match.isFallback
                ? 'Simulated AI fallback triggered — human review recommended'
                : `Simulated AI drafted reply citing ${match.citations[0]?.title ?? 'Knowledge Base'}`,
              timestamp: nowIso,
            },
          ],
        };
      }),
    }));
  },

  updateConversationStatus: (conversationId, status) => {
    const nowIso = new Date().toISOString();
    const user = get().currentUser;
    set((s) => ({
      conversations: s.conversations.map((conv) => {
        if (conv.id !== conversationId) return conv;
        return {
          ...conv,
          status,
          resolvedBy: status === 'resolved' ? (conv.resolvedBy ?? 'human') : null,
          updatedAt: nowIso,
          activityLog: [
            ...conv.activityLog,
            {
              id: `act_st_${Date.now()}`,
              text: `Status changed to ${status} by ${user.name}`,
              timestamp: nowIso,
            },
          ],
        };
      }),
    }));
    get().pushToast({
      type: 'success',
      title: `Conversation marked ${status}`,
    });
  },

  assignConversationAgent: (conversationId, agentId) => {
    const nowIso = new Date().toISOString();
    const agent = get().teamMembers.find((m) => m.id === agentId);
    set((s) => ({
      conversations: s.conversations.map((conv) =>
        conv.id === conversationId
          ? {
              ...conv,
              assignedAgentId: agentId,
              updatedAt: nowIso,
              activityLog: [
                ...conv.activityLog,
                {
                  id: `act_asg_${Date.now()}`,
                  text: agent ? `Assigned to ${agent.name}` : 'Conversation unassigned',
                  timestamp: nowIso,
                },
              ],
            }
          : conv
      ),
    }));
    get().pushToast({
      type: 'info',
      title: agent ? `Assigned to ${agent.name}` : 'Unassigned conversation',
    });
  },

  markConversationRead: (conversationId) => {
    set((s) => ({
      conversations: s.conversations.map((c) =>
        c.id === conversationId ? { ...c, unreadCount: 0 } : c
      ),
    }));
  },

  createWidgetConversation: (payload) => {
    const nowIso = new Date().toISOString();
    const convId = `conv_${Date.now()}`;
    let leadId: string | undefined;

    if (payload.createLead) {
      const lead = get().createLead({
        name: payload.customerName,
        email: payload.customerEmail,
        phone: 'Not provided',
        company: 'Storefront Visitor',
        estimatedValue: 1200,
        stage: 'New',
        inquirySummary: payload.subject,
        source: 'Storefront Inquiry',
        conversationId: convId,
      });
      leadId = lead.id;
    }

    const newConv: Conversation = {
      id: convId,
      workspaceId: get().activeWorkspaceId,
      customerName: payload.customerName,
      customerEmail: payload.customerEmail,
      customerCompany: 'Storefront Visitor',
      customerLocation: 'Online Storefront',
      subject: payload.subject,
      status: 'waiting',
      assignedAgentId: null,
      channel: 'Storefront Demo',
      resolvedBy: null,
      hasFallback: payload.initialMessages.some((m) => m.isFallback),
      leadId,
      createdAt: nowIso,
      updatedAt: nowIso,
      unreadCount: 1,
      messages: payload.initialMessages.map((m, idx) => ({
        id: `msg_w_${Date.now()}_${idx}`,
        conversationId: convId,
        sender: m.sender,
        senderName: m.sender === 'customer' ? payload.customerName : get().chatbotConfig.botName,
        content: m.content,
        isFallback: m.isFallback,
        timestamp: nowIso,
      })),
      activityLog: [
        { id: `act_w_${Date.now()}`, text: 'Escalated from Storefront Widget Demo', timestamp: nowIso },
      ],
    };

    set((s) => ({
      conversations: [newConv, ...s.conversations],
      checklist: s.checklist.map((item) =>
        item.id === 'chk_4' ? { ...item, completed: true } : item
      ),
      notifications: [
        {
          id: `notif_${Date.now()}`,
          title: 'Storefront handoff received',
          description: `${payload.customerName} requested human support from the demo widget.`,
          timestamp: nowIso,
          read: false,
          route: '/dashboard/inbox',
        },
        ...s.notifications,
      ],
    }));

    return convId;
  },

  createLead: (payload) => {
    const nowIso = new Date().toISOString();
    const newLead: Lead = {
      id: `lead_${Date.now()}`,
      workspaceId: get().activeWorkspaceId,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      company: payload.company,
      estimatedValue: payload.estimatedValue,
      stage: payload.stage,
      source: payload.source ?? 'Manual Entry',
      inquirySummary: payload.inquirySummary,
      conversationId: payload.conversationId,
      ownerId: get().currentUser.id,
      notes: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    set((s) => ({ leads: [newLead, ...s.leads] }));
    get().addAuditLog('Created sales lead', `${newLead.name} (${newLead.company})`, 'CRM');
    return newLead;
  },

  updateLeadStage: (leadId, stage) => {
    const nowIso = new Date().toISOString();
    const targetLead = get().leads.find((l) => l.id === leadId);
    set((s) => ({
      leads: s.leads.map((l) => (l.id === leadId ? { ...l, stage, updatedAt: nowIso } : l)),
    }));
    if (targetLead) {
      get().addAuditLog(`Moved lead to ${stage}`, targetLead.name, 'CRM');
    }
  },

  updateLeadOwner: (leadId, ownerId) => {
    set((s) => ({
      leads: s.leads.map((l) =>
        l.id === leadId ? { ...l, ownerId, updatedAt: new Date().toISOString() } : l
      ),
    }));
  },

  addLeadNote: (leadId, text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const nowIso = new Date().toISOString();
    const author = get().currentUser.name;
    set((s) => ({
      leads: s.leads.map((l) =>
        l.id === leadId
          ? {
              ...l,
              updatedAt: nowIso,
              notes: [
                { id: `ln_${Date.now()}`, author, text: trimmed, createdAt: nowIso },
                ...l.notes,
              ],
            }
          : l
      ),
    }));
  },

  deleteLead: (leadId) => {
    const target = get().leads.find((l) => l.id === leadId);
    set((s) => ({ leads: s.leads.filter((l) => l.id !== leadId) }));
    if (target) {
      get().addAuditLog('Removed lead record', target.name, 'CRM');
    }
  },

  addKnowledgeSource: (payload) => {
    const id = `kb_${Date.now()}`;
    const nowIso = new Date().toISOString();
    const newSource: KnowledgeSource = {
      ...payload,
      id,
      workspaceId: get().activeWorkspaceId,
      processingState: 'Processing (Simulated)',
      hitCount: 0,
      updatedAt: nowIso,
    };

    set((s) => ({ knowledgeSources: [newSource, ...s.knowledgeSources] }));
    get().addAuditLog(`Added ${payload.type.toUpperCase()} knowledge source`, payload.title, 'Knowledge');

    // Simulate document chunking & embedding transition
    setTimeout(() => {
      set((s) => ({
        knowledgeSources: s.knowledgeSources.map((src) =>
          src.id === id ? { ...src, processingState: 'Indexed (Simulated)' } : src
        ),
      }));
    }, 1600);
  },

  updateKnowledgeSource: (id, patch) => {
    set((s) => ({
      knowledgeSources: s.knowledgeSources.map((src) =>
        src.id === id ? { ...src, ...patch, updatedAt: new Date().toISOString() } : src
      ),
    }));
    get().addAuditLog('Updated knowledge source', patch.title || id, 'Knowledge');
  },

  toggleKnowledgeSourceActive: (id) => {
    set((s) => ({
      knowledgeSources: s.knowledgeSources.map((src) =>
        src.id === id ? { ...src, active: !src.active, updatedAt: new Date().toISOString() } : src
      ),
    }));
  },

  deleteKnowledgeSource: (id) => {
    const target = get().knowledgeSources.find((k) => k.id === id);
    set((s) => ({ knowledgeSources: s.knowledgeSources.filter((src) => src.id !== id) }));
    if (target) {
      get().addAuditLog('Deleted knowledge source', target.title, 'Knowledge');
    }
  },

  updateChatbotConfig: (patch) => {
    set((s) => ({ chatbotConfig: { ...s.chatbotConfig, ...patch } }));
  },

  inviteTeamMember: (payload) => {
    const initials = payload.name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    const member: UserProfile = {
      id: `usr_${Date.now()}`,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      title: payload.title,
      avatarInitials: initials || 'TM',
      status: 'Invited',
      lastActive: new Date().toISOString(),
      assignedConversations: 0,
    };
    set((s) => ({ teamMembers: [...s.teamMembers, member] }));
    get().addAuditLog(`Invited ${payload.role}`, payload.email, 'Team');
  },

  updateTeamMemberRole: (id, role) => {
    const target = get().teamMembers.find((m) => m.id === id);
    set((s) => ({
      teamMembers: s.teamMembers.map((m) => (m.id === id ? { ...m, role } : m)),
    }));
    if (target) {
      get().addAuditLog(`Changed role to ${role}`, target.name, 'Team');
    }
  },

  removeTeamMember: (id) => {
    const target = get().teamMembers.find((m) => m.id === id);
    set((s) => ({
      teamMembers: s.teamMembers.filter((m) => m.id !== id),
      conversations: s.conversations.map((c) =>
        c.assignedAgentId === id ? { ...c, assignedAgentId: null } : c
      ),
    }));
    if (target) {
      get().addAuditLog('Removed team member', target.email, 'Team');
    }
  },

  markAllNotificationsRead: () => {
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    }));
  },

  markNotificationRead: (id) => {
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  },

  toggleChecklistItem: (id) => {
    set((s) => ({
      checklist: s.checklist.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      ),
    }));
  },

  updateSecuritySettings: (patch) => {
    set((s) => ({ securitySettings: { ...s.securitySettings, ...patch } }));
    get().addAuditLog('Updated workspace security preferences', 'Security policy', 'Security');
  },

  updateNotificationSettings: (patch) => {
    set((s) => ({ notificationSettings: { ...s.notificationSettings, ...patch } }));
  },

  addAuditLog: (action, target, category) => {
    const user = get().currentUser;
    const entry: AuditLogEntry = {
      id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      actorName: user.name,
      actorRole: user.role,
      action,
      target,
      category,
      timestamp: new Date().toISOString(),
      ipAddress: '198.51.100.14',
    };
    set((s) => ({ auditLogs: [entry, ...s.auditLogs] }));
  },
}));
