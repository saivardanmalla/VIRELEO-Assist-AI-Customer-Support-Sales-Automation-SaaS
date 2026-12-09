import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import {
  INITIAL_WORKSPACES,
  INITIAL_KNOWLEDGE_SOURCES,
  INITIAL_CONVERSATIONS,
  INITIAL_LEADS,
  INITIAL_CHATBOT_CONFIG,
  INITIAL_NOTIFICATIONS,
  INITIAL_AUDIT_LOGS,
} from './src/data/mockDataset';
import type { ChatbotConfig, UserProfile } from './src/types';
import { matchSimulatedKnowledge } from './src/lib/utils';

const app = express();
const PORT = Number(process.env.PORT || 3001);
const DB_PATH = path.resolve(process.cwd(), 'data', 'db.json');

app.use(express.json({ limit: '2mb' }));

interface DbSchema {
  workspaces: typeof INITIAL_WORKSPACES;
  users: Array<UserProfile & { passwordHash?: string }>;
  sessions: Record<string, { userId: string; createdAt: string }>;
  knowledgeSources: typeof INITIAL_KNOWLEDGE_SOURCES;
  conversations: typeof INITIAL_CONVERSATIONS;
  leads: typeof INITIAL_LEADS;
  chatbotConfigs: Record<string, ChatbotConfig>;
  notifications: typeof INITIAL_NOTIFICATIONS;
  auditLogs: typeof INITIAL_AUDIT_LOGS;
  webhooks: Record<string, { url: string; enabled: boolean }>;
}

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function loadDb(): DbSchema {
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      return JSON.parse(raw) as DbSchema;
    } catch {
      // Fall through to seed
    }
  }
  const seeded: DbSchema = {
    workspaces: INITIAL_WORKSPACES,
    users: [
      {
        id: 'user-owner',
        name: 'Elena Vance',
        email: 'elena@vireleo.ai',
        role: 'Workspace Owner',
        avatarInitials: 'EV',
        status: 'Active',
        title: 'Founder & Owner',
        lastActive: 'Just now',
        assignedConversations: 0,
        passwordHash: hashPassword('password123'),
      },
    ],
    sessions: {},
    knowledgeSources: INITIAL_KNOWLEDGE_SOURCES,
    conversations: INITIAL_CONVERSATIONS,
    leads: INITIAL_LEADS,
    chatbotConfigs: { 'ws-kestrel': INITIAL_CHATBOT_CONFIG },
    notifications: INITIAL_NOTIFICATIONS,
    auditLogs: INITIAL_AUDIT_LOGS,
    webhooks: {},
  };
  saveDb(seeded);
  return seeded;
}

function saveDb(data: DbSchema): void {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

let db = loadDb();

// --- Real-time SSE Clients ---
const sseClients = new Set<express.Response>();

function broadcastEvent(event: string, payload: unknown): void {
  const data = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of sseClients) {
    client.write(data);
  }
}

app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, timestamp: new Date().toISOString() })}\n\n`);
  sseClients.add(res);
  req.on('close', () => {
    sseClients.delete(res);
  });
});

// --- Health Check ---
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    timestamp: new Date().toISOString(),
  });
});

// --- Auth Endpoints ---
app.post('/api/auth/signin', (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email) {
    res.status(400).json({ error: 'Email is required' });
    return;
  }
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }
  if (password && user.passwordHash && user.passwordHash !== hashPassword(password)) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }
  const token = crypto.randomBytes(24).toString('hex');
  db.sessions[token] = { userId: user.id, createdAt: new Date().toISOString() };
  saveDb(db);
  const { passwordHash: _ph, ...safeUser } = user;
  res.json({ token, user: safeUser, simulated: false });
});

app.post('/api/auth/signup', (req, res) => {
  const { name, email, password } = req.body as { name?: string; email?: string; password?: string };
  if (!name || !email || !password) {
    res.status(400).json({ error: 'Name, email, and password are required' });
    return;
  }
  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }
  const newUser = {
    id: `user-${Date.now()}`,
    name,
    email,
    role: 'Workspace Owner' as const,
    avatarInitials: name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase(),
    status: 'Active' as const,
    title: 'Workspace Owner',
    lastActive: 'Just now',
    assignedConversations: 0,
    passwordHash: hashPassword(password),
  };
  db.users.push(newUser);
  const token = crypto.randomBytes(24).toString('hex');
  db.sessions[token] = { userId: newUser.id, createdAt: new Date().toISOString() };
  saveDb(db);
  const { passwordHash: _ph, ...safeUser } = newUser;
  res.status(201).json({ token, user: safeUser, simulated: false });
});

app.post('/api/auth/signout', (req, res) => {
  const auth = req.headers.authorization;
  if (auth?.startsWith('Bearer ')) {
    const token = auth.slice(7);
    delete db.sessions[token];
    saveDb(db);
  }
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const token = auth.slice(7);
  const session = db.sessions[token];
  if (!session) {
    res.status(401).json({ error: 'Session expired' });
    return;
  }
  const user = db.users.find((u) => u.id === session.userId);
  if (!user) {
    res.status(401).json({ error: 'User not found' });
    return;
  }
  const { passwordHash: _ph, ...safeUser } = user;
  res.json({ user: safeUser });
});

// --- Full State Sync ---
app.get('/api/state', (_req, res) => {
  const safeUsers = db.users.map(({ passwordHash: _ph, ...u }) => u);
  res.json({
    workspaces: db.workspaces,
    teamMembers: safeUsers,
    knowledgeSources: db.knowledgeSources,
    conversations: db.conversations,
    leads: db.leads,
    chatbotConfigs: db.chatbotConfigs,
    notifications: db.notifications,
    auditLogs: db.auditLogs,
  });
});

// --- Conversations & Messages ---
app.post('/api/conversations/:id/messages', (req, res) => {
  const { id } = req.params;
  const msg = req.body;
  const conv = db.conversations.find((c) => c.id === id);
  if (!conv) {
    res.status(404).json({ error: 'Conversation not found' });
    return;
  }
  const newMessage = {
    ...msg,
    id: msg.id || `msg-${Date.now()}`,
    timestamp: msg.timestamp || new Date().toISOString(),
  };
  conv.messages.push(newMessage);
  conv.updatedAt = newMessage.timestamp;
  saveDb(db);
  broadcastEvent('message:created', { conversationId: id, message: newMessage });
  res.status(201).json(newMessage);
});

app.patch('/api/conversations/:id', async (req, res) => {
  const { id } = req.params;
  const patch = req.body as { status?: string; assignedAgentId?: string | null };
  const conv = db.conversations.find((c) => c.id === id);
  if (!conv) {
    res.status(404).json({ error: 'Conversation not found' });
    return;
  }
  const prevStatus = conv.status;
  if (patch.status !== undefined) conv.status = patch.status as typeof conv.status;
  if (patch.assignedAgentId !== undefined) conv.assignedAgentId = patch.assignedAgentId;
  conv.updatedAt = new Date().toISOString();

  // Trigger webhook & notification on human handoff
  if (patch.status === 'Escalated' && prevStatus !== 'Escalated') {
    const notif = {
      id: `notif-${Date.now()}`,
      workspaceId: conv.workspaceId,
      title: 'Human Handoff Requested',
      description: `${conv.customerName} requested human assistance.`,
      timestamp: new Date().toISOString(),
      read: false,
      type: 'escalation' as const,
      route: '/dashboard/inbox',
    };
    db.notifications.unshift(notif);
    broadcastEvent('notification:created', notif);

    const webhook = db.webhooks[conv.workspaceId];
    if (webhook?.enabled && webhook.url) {
      try {
        await fetch(webhook.url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event: 'conversation.escalated',
            workspaceId: conv.workspaceId,
            conversationId: conv.id,
            customerName: conv.customerName,
            timestamp: new Date().toISOString(),
          }),
        });
      } catch {
        // Non-blocking webhook delivery
      }
    }
  }

  saveDb(db);
  broadcastEvent('conversation:updated', conv);
  res.json(conv);
});

// --- Leads ---
app.post('/api/leads', (req, res) => {
  const lead = {
    ...req.body,
    id: req.body.id || `lead-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.leads.unshift(lead);
  saveDb(db);
  broadcastEvent('lead:created', lead);
  res.status(201).json(lead);
});

app.patch('/api/leads/:id', (req, res) => {
  const { id } = req.params;
  const lead = db.leads.find((l) => l.id === id);
  if (!lead) {
    res.status(404).json({ error: 'Lead not found' });
    return;
  }
  Object.assign(lead, req.body, { updatedAt: new Date().toISOString() });
  saveDb(db);
  broadcastEvent('lead:updated', lead);
  res.json(lead);
});

// --- Knowledge Base ---
app.post('/api/knowledge', (req, res) => {
  const source = {
    ...req.body,
    id: req.body.id || `kb-${Date.now()}`,
    updatedAt: new Date().toISOString(),
  };
  db.knowledgeSources.unshift(source);
  saveDb(db);
  res.status(201).json(source);
});

app.patch('/api/knowledge/:id', (req, res) => {
  const { id } = req.params;
  const source = db.knowledgeSources.find((k) => k.id === id);
  if (!source) {
    res.status(404).json({ error: 'Knowledge source not found' });
    return;
  }
  Object.assign(source, req.body, { updatedAt: new Date().toISOString() });
  saveDb(db);
  res.json(source);
});

app.delete('/api/knowledge/:id', (req, res) => {
  const { id } = req.params;
  db.knowledgeSources = db.knowledgeSources.filter((k) => k.id !== id);
  saveDb(db);
  res.status(204).send();
});

// --- Chatbot Config ---
app.put('/api/chatbot/:workspaceId', (req, res) => {
  const { workspaceId } = req.params;
  const existing = db.chatbotConfigs[workspaceId] || INITIAL_CHATBOT_CONFIG;
  const updated = { ...existing, ...req.body };
  db.chatbotConfigs[workspaceId] = updated;
  saveDb(db);
  res.json(updated);
});

// --- Webhooks ---
app.put('/api/webhooks/:workspaceId', (req, res) => {
  const { workspaceId } = req.params;
  const { url, enabled } = req.body as { url: string; enabled: boolean };
  db.webhooks[workspaceId] = { url, enabled };
  saveDb(db);
  res.json({ workspaceId, url, enabled });
});

// --- Gemini AI RAG Reply ---
app.post('/api/ai/reply', async (req, res) => {
  const { workspaceId, query } = req.body as { workspaceId: string; query: string };
  if (!workspaceId || !query) {
    res.status(400).json({ error: 'workspaceId and query are required' });
    return;
  }

  const config = db.chatbotConfigs[workspaceId] || INITIAL_CHATBOT_CONFIG;
  const sources = db.knowledgeSources.filter(
    (s) => s.workspaceId === workspaceId && s.active
  );

  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const contextBlock = sources
        .map((s) => `[Source: ${s.title}]\n${s.content}`)
        .join('\n\n');

      const systemInstruction = `You are ${config?.botName || 'VIRELEO Assist'}, an AI customer support and sales assistant.
Tone: Friendly & Concise.
Answer the user's question using ONLY the provided knowledge base context below.
If the answer is not in the context, respond with: "${config?.fallbackMessage || 'I am not completely sure about that. Let me connect you with a human specialist.'}"
Cite the source title(s) when relevant.

Knowledge Base Context:
${contextBlock || 'No knowledge sources available.'}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: query,
        config: { systemInstruction },
      });

      const replyText = response.text || config?.fallbackMessage || 'How can I help you today?';
      const isFallback = Boolean(
        config?.fallbackMessage && replyText.includes(config.fallbackMessage)
      );

      res.json({
        reply: replyText,
        isFallback,
        sources: sources.slice(0, 2).map((s) => s.title),
        model: 'gemini-2.5-flash',
        simulated: false,
      });
      return;
    } catch (err) {
      console.error('Gemini API error, falling back to local matcher:', err);
    }
  }

  // Fallback to local knowledge matcher when GEMINI_API_KEY is not set
  const matched = matchSimulatedKnowledge(
    query,
    sources,
    config?.fallbackMessage || 'Let me connect you with a human agent.'
  );
  res.json({
    reply: matched.reply,
    isFallback: matched.isFallback,
    sources: matched.citations.map((c) => c.title),
    model: 'local-rag-fallback',
    simulated: true,
  });
});

// --- Serve built frontend (dist/) in production ---
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`VIRELEO Assist API server running on http://localhost:${PORT}`);
});
