export type UserRole = 'Workspace Owner' | 'Support Agent' | 'Platform Admin' | 'Visitor';

export type ThemeMode = 'light' | 'dark';

export type DateRangeKey = '7d' | '14d' | '30d' | '90d';

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  industry: string;
  websiteUrl: string;
  timezone: string;
  supportEmail: string;
  plan: 'Starter Demo' | 'Growth Demo' | 'Enterprise Demo';
  status: 'Active' | 'Trial' | 'Paused';
  monthlyAiRequests: number;
  monthlyAiLimit: number;
  createdAt: string;
  businessSummary: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  avatarInitials: string;
  status: 'Active' | 'Invited' | 'Suspended';
  lastActive: string;
  assignedConversations: number;
}

export type ConversationStatus = 'open' | 'waiting' | 'resolved';

export type MessageSender = 'customer' | 'ai' | 'agent' | 'note';

export interface SourceCitation {
  sourceId: string;
  title: string;
  snippet: string;
}

export interface Message {
  id: string;
  conversationId: string;
  sender: MessageSender;
  senderName: string;
  content: string;
  timestamp: string;
  citations?: SourceCitation[];
  isFallback?: boolean;
}

export interface Conversation {
  id: string;
  workspaceId: string;
  customerName: string;
  customerEmail: string;
  customerCompany: string;
  customerPhone?: string;
  customerLocation: string;
  subject: string;
  status: ConversationStatus;
  assignedAgentId: string | null;
  channel: 'Web Widget' | 'Help Portal' | 'Storefront Demo';
  resolvedBy: 'ai' | 'human' | null;
  hasFallback: boolean;
  leadId?: string;
  createdAt: string;
  updatedAt: string;
  unreadCount: number;
  messages: Message[];
  activityLog: { id: string; text: string; timestamp: string }[];
}

export type LeadStage = 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost';

export interface Lead {
  id: string;
  workspaceId: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  estimatedValue: number;
  stage: LeadStage;
  source: 'Chatbot Widget' | 'Demo Request' | 'Manual Entry' | 'Storefront Inquiry';
  inquirySummary: string;
  conversationId?: string;
  ownerId: string | null;
  notes: { id: string; author: string; text: string; createdAt: string }[];
  createdAt: string;
  updatedAt: string;
}

export type KnowledgeSourceType = 'faq' | 'article' | 'pdf' | 'txt' | 'url';

export type KnowledgeProcessingState = 'Indexed (Simulated)' | 'Processing (Simulated)' | 'Error';

export interface KnowledgeSource {
  id: string;
  workspaceId: string;
  type: KnowledgeSourceType;
  title: string;
  question?: string;
  content: string;
  url?: string;
  fileName?: string;
  fileSizeKb?: number;
  category: string;
  active: boolean;
  processingState: KnowledgeProcessingState;
  chunkCount: number;
  hitCount: number;
  updatedAt: string;
}

export type ChatbotAvatarStyle = 'geometric' | 'monogram' | 'concierge' | 'beacon';
export type LauncherIconStyle = 'message' | 'headset' | 'compass' | 'assistant';

export interface ChatbotConfig {
  enabled: boolean;
  botName: string;
  avatarStyle: ChatbotAvatarStyle;
  welcomeMessage: string;
  suggestedQuestions: string[];
  primaryColor: string;
  position: 'bottom-right' | 'bottom-left';
  launcherIcon: LauncherIconStyle;
  fallbackMessage: string;
  humanHandoffEnabled: boolean;
  handoffEmail: string;
  handoffTriggerKeyword: string;
  leadCaptureEnabled: boolean;
  allowedOrigins: string[];
}

export interface AuditLogEntry {
  id: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  target: string;
  category: 'Workspace' | 'Chatbot' | 'Knowledge' | 'Team' | 'CRM' | 'Security';
  timestamp: string;
  ipAddress: string;
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  route: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}

export interface SetupChecklistItem {
  id: string;
  label: string;
  description: string;
  completed: boolean;
  route: string;
}

export interface SecuritySettings {
  enforceTwoFactor: boolean;
  sessionTimeoutHours: number;
  allowPublicWidgetTranscriptExport: boolean;
  dataRetentionDays: number;
}

export interface NotificationSettings {
  emailOnHandoff: boolean;
  emailOnNewLead: boolean;
  dailyDigest: boolean;
  fallbackAlertThreshold: number;
}
