/**
 * Future Backend Integration Service Contracts
 *
 * Phase 1 (Current): Implemented against in-memory / Zustand synthetic demo state.
 * Phase 2 (Planned): Swap adapters to connect directly to:
 *  - Supabase Auth (JWT sessions, RBAC claims, email verification)
 *  - Supabase PostgreSQL (Row-Level Security per workspace_id)
 *  - AI RAG Service (pgvector embeddings + LLM completion pipeline)
 */

import type {
  ChatbotConfig,
  Conversation,
  ConversationStatus,
  DateRangeKey,
  KnowledgeSource,
  Lead,
  LeadStage,
  Message,
  UserProfile,
  Workspace,
} from '../types';

export interface AuthServiceContract {
  signIn(email: string, password: string): Promise<{ user: UserProfile; simulated: boolean }>;
  signUp(payload: { name: string; email: string; password: string }): Promise<{ user: UserProfile; simulated: boolean }>;
  requestPasswordReset(email: string): Promise<{ sent: boolean }>;
  resetPassword(token: string, newPassword: string): Promise<{ updated: boolean }>;
  verifyEmail(code: string): Promise<{ verified: boolean }>;
  signOut(): Promise<void>;
}

export interface WorkspaceServiceContract {
  listWorkspaces(): Promise<Workspace[]>;
  updateWorkspace(workspaceId: string, patch: Partial<Workspace>): Promise<Workspace>;
}

export interface KnowledgeServiceContract {
  listSources(workspaceId: string): Promise<KnowledgeSource[]>;
  createSource(workspaceId: string, source: Omit<KnowledgeSource, 'id' | 'updatedAt'>): Promise<KnowledgeSource>;
  updateSource(sourceId: string, patch: Partial<KnowledgeSource>): Promise<KnowledgeSource>;
  deleteSource(sourceId: string): Promise<void>;
}

export interface ConversationServiceContract {
  listConversations(workspaceId: string): Promise<Conversation[]>;
  sendMessage(conversationId: string, message: Omit<Message, 'id' | 'timestamp'>): Promise<Message>;
  updateStatus(conversationId: string, status: ConversationStatus): Promise<void>;
  assignAgent(conversationId: string, agentId: string | null): Promise<void>;
}

export interface LeadServiceContract {
  listLeads(workspaceId: string): Promise<Lead[]>;
  createLead(workspaceId: string, lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>): Promise<Lead>;
  updateStage(leadId: string, stage: LeadStage): Promise<void>;
  addNote(leadId: string, text: string, author: string): Promise<void>;
}

export interface ChatbotServiceContract {
  getConfig(workspaceId: string): Promise<ChatbotConfig>;
  saveConfig(workspaceId: string, config: Partial<ChatbotConfig>): Promise<ChatbotConfig>;
  generateReply(workspaceId: string, query: string): Promise<{ reply: string; isFallback: boolean; simulated: true }>;
}

export interface AnalyticsSnapshot {
  dateRange: DateRangeKey;
  totalConversations: number;
  resolvedConversations: number;
  aiResolvedCount: number;
  humanResolvedCount: number;
  fallbackRate: number;
  totalLeads: number;
  convertedLeads: number;
  conversionRate: number;
  pipelineValue: number;
}

export interface AnalyticsServiceContract {
  getSnapshot(workspaceId: string, range: DateRangeKey): Promise<AnalyticsSnapshot>;
}

export const BACKEND_INTEGRATION_STATUS = {
  mode: 'express-api' as const,
  targetDatabase: 'Express JSON Store (data/db.json)',
  targetAuth: 'Session Token Auth (RBAC)',
  targetAiPipeline: 'Gemini 2.5 Flash RAG (@google/genai)',
};

const TOKEN_KEY = 'vireleo_auth_token';

export function getAuthToken(): string | null {
  return typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
}

export function setAuthToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(path, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const apiClient = {
  health: () => request<{ ok: boolean; aiConfigured: boolean; timestamp: string }>('/api/health'),
  signIn: async (email: string, password: string) => {
    const data = await request<{ token: string; user: UserProfile; simulated: boolean }>(
      '/api/auth/signin',
      { method: 'POST', body: JSON.stringify({ email, password }) }
    );
    setAuthToken(data.token);
    return data;
  },
  signUp: async (payload: { name: string; email: string; password: string }) => {
    const data = await request<{ token: string; user: UserProfile; simulated: boolean }>(
      '/api/auth/signup',
      { method: 'POST', body: JSON.stringify(payload) }
    );
    setAuthToken(data.token);
    return data;
  },
  signOut: async () => {
    await request('/api/auth/signout', { method: 'POST' }).catch(() => undefined);
    setAuthToken(null);
  },
  me: () => request<{ user: UserProfile }>('/api/auth/me'),
  getState: () => request<Record<string, unknown>>('/api/state'),
  generateAiReply: (workspaceId: string, query: string) =>
    request<{ reply: string; isFallback: boolean; sources: string[]; model: string; simulated: boolean }>(
      '/api/ai/reply',
      { method: 'POST', body: JSON.stringify({ workspaceId, query }) }
    ),
  sendMessage: (conversationId: string, message: Omit<Message, 'id' | 'timestamp'>) =>
    request<Message>(`/api/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify(message),
    }),
  updateConversation: (conversationId: string, patch: { status?: ConversationStatus; assignedAgentId?: string | null }) =>
    request<Conversation>(`/api/conversations/${conversationId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  createLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) =>
    request<Lead>('/api/leads', { method: 'POST', body: JSON.stringify(lead) }),
  updateLead: (leadId: string, patch: Partial<Lead>) =>
    request<Lead>(`/api/leads/${leadId}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  createKnowledge: (source: Omit<KnowledgeSource, 'id' | 'updatedAt'>) =>
    request<KnowledgeSource>('/api/knowledge', { method: 'POST', body: JSON.stringify(source) }),
  updateKnowledge: (sourceId: string, patch: Partial<KnowledgeSource>) =>
    request<KnowledgeSource>(`/api/knowledge/${sourceId}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  deleteKnowledge: (sourceId: string) =>
    request<void>(`/api/knowledge/${sourceId}`, { method: 'DELETE' }),
  saveChatbotConfig: (workspaceId: string, config: Partial<ChatbotConfig>) =>
    request<ChatbotConfig>(`/api/chatbot/${workspaceId}`, {
      method: 'PUT',
      body: JSON.stringify(config),
    }),
  saveWebhook: (workspaceId: string, url: string, enabled: boolean) =>
    request<{ workspaceId: string; url: string; enabled: boolean }>(`/api/webhooks/${workspaceId}`, {
      method: 'PUT',
      body: JSON.stringify({ url, enabled }),
    }),
};
