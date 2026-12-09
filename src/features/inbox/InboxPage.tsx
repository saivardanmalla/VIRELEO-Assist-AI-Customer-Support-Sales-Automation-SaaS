import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Bot,
  CheckCircle2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Search,
  Send,
  UserPlus,
} from 'lucide-react';
import { Button, EmptyState, Select, StatusText } from '../../components/ui/Primitives';
import { useAppStore } from '../../stores/useAppStore';
import { cn, formatCurrency, formatRelativeTime, formatTimestamp } from '../../lib/utils';
import type { ConversationStatus } from '../../types';

type InboxFilter = 'all' | 'open' | 'waiting' | 'resolved' | 'unassigned';

export function InboxPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const conversations = useAppStore((s) => s.conversations);
  const teamMembers = useAppStore((s) => s.teamMembers);
  const leads = useAppStore((s) => s.leads);
  const sendConversationMessage = useAppStore((s) => s.sendConversationMessage);
  const triggerSimulatedAiReply = useAppStore((s) => s.triggerSimulatedAiReply);
  const updateConversationStatus = useAppStore((s) => s.updateConversationStatus);
  const assignConversationAgent = useAppStore((s) => s.assignConversationAgent);
  const markConversationRead = useAppStore((s) => s.markConversationRead);
  const createLead = useAppStore((s) => s.createLead);
  const pushToast = useAppStore((s) => s.pushToast);

  const [filter, setFilter] = useState<InboxFilter>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(
    searchParams.get('id') || conversations[0]?.id || null
  );
  const [mobileView, setMobileView] = useState<'list' | 'thread' | 'details'>('list');
  const [composerMode, setComposerMode] = useState<'agent' | 'note'>('agent');
  const [draft, setDraft] = useState('');
  const [simulatingTyping, setSimulatingTyping] = useState(false);

  useEffect(() => {
    const paramId = searchParams.get('id');
    if (paramId && conversations.some((c) => c.id === paramId)) {
      setSelectedId(paramId);
      setMobileView('thread');
    }
  }, [searchParams, conversations]);

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conversations.filter((c) => {
      if (filter === 'open' && c.status !== 'open') return false;
      if (filter === 'waiting' && c.status !== 'waiting') return false;
      if (filter === 'resolved' && c.status !== 'resolved') return false;
      if (filter === 'unassigned' && c.assignedAgentId !== null) return false;
      if (!q) return true;
      return (
        c.customerName.toLowerCase().includes(q) ||
        c.customerCompany.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        c.customerEmail.toLowerCase().includes(q)
      );
    });
  }, [conversations, filter, search]);

  const activeConv =
    conversations.find((c) => c.id === selectedId) ?? filteredConversations[0] ?? null;

  const linkedLead = activeConv?.leadId
    ? leads.find((l) => l.id === activeConv.leadId)
    : leads.find((l) => l.conversationId === activeConv?.id);

  const handleSelectConversation = (id: string) => {
    setSelectedId(id);
    setSearchParams({ id });
    markConversationRead(id);
    setMobileView('thread');
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !draft.trim()) return;
    sendConversationMessage(activeConv.id, composerMode, draft);
    setDraft('');
    pushToast({
      type: 'success',
      title: composerMode === 'note' ? 'Internal note added' : 'Reply sent to customer',
    });
  };

  const handleSimulateAiDraft = () => {
    if (!activeConv || simulatingTyping) return;
    const lastCustomerMsg = [...activeConv.messages]
      .reverse()
      .find((m) => m.sender === 'customer');
    const query = lastCustomerMsg?.content || activeConv.subject;
    setSimulatingTyping(true);
    setTimeout(() => {
      triggerSimulatedAiReply(activeConv.id, query);
      setSimulatingTyping(false);
      pushToast({
        type: 'info',
        title: 'Simulated AI reply posted',
        description: 'Matched against active workspace knowledge sources.',
      });
    }, 650);
  };

  const handleConvertToLead = () => {
    if (!activeConv) return;
    createLead({
      name: activeConv.customerName,
      email: activeConv.customerEmail,
      phone: activeConv.customerPhone || 'Not provided',
      company: activeConv.customerCompany,
      estimatedValue: 4500,
      stage: 'New',
      inquirySummary: activeConv.subject,
      source: 'Chatbot Widget',
      conversationId: activeConv.id,
    });
    pushToast({
      type: 'success',
      title: 'Lead created in CRM pipeline',
      description: `${activeConv.customerName} added to New stage.`,
    });
  };

  const filterCounts = {
    all: conversations.length,
    open: conversations.filter((c) => c.status === 'open').length,
    waiting: conversations.filter((c) => c.status === 'waiting').length,
    resolved: conversations.filter((c) => c.status === 'resolved').length,
    unassigned: conversations.filter((c) => !c.assignedAgentId).length,
  };

  return (
    <div className="h-[calc(100vh-8.5rem)] min-h-[580px] bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] rounded-lg overflow-hidden flex">
      {/* LEFT PANEL: Conversation Queue */}
      <section
        aria-label="Conversation queue"
        className={cn(
          'w-full lg:w-80 xl:w-[320px] shrink-0 border-r border-[#E2E8F0] dark:border-[#1E2F40] flex flex-col',
          mobileView !== 'list' && 'hidden lg:flex'
        )}
      >
        <div className="p-3.5 border-b border-[#E2E8F0] dark:border-[#1E2F40] space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations..."
              className="w-full h-9 pl-8 pr-3 text-xs rounded-md bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] focus:border-[#087E8B] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {([
              { id: 'all', label: 'All' },
              { id: 'open', label: 'Open' },
              { id: 'waiting', label: 'Waiting' },
              { id: 'unassigned', label: 'Unassigned' },
              { id: 'resolved', label: 'Resolved' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={cn(
                  'px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                  filter === tab.id
                    ? 'bg-[#123047] text-white dark:bg-[#0D9AA9] dark:text-[#07131B]'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F1F6F8] dark:hover:bg-[#162433]'
                )}
              >
                {tab.label} <span className="font-mono opacity-80">{filterCounts[tab.id]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0] dark:divide-[#1E2F40]">
          {filteredConversations.length === 0 ? (
            <EmptyState
              title="No matching conversations"
              description="Adjust your search query or status filter to inspect other threads."
              actionLabel="Reset filters"
              onAction={() => {
                setFilter('all');
                setSearch('');
              }}
            />
          ) : (
            filteredConversations.map((conv) => {
              const selected = activeConv?.id === conv.id;
              const lastMsg = conv.messages[conv.messages.length - 1];
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => handleSelectConversation(conv.id)}
                  className={cn(
                    'w-full text-left p-4 transition-colors cursor-pointer',
                    selected
                      ? 'bg-[#F1F6F8] dark:bg-[#162433]'
                      : 'hover:bg-[#F8FAFC] dark:hover:bg-[#0F1924]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#123047] dark:text-[#EDF2F7] truncate">
                      {conv.customerName}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-[#64748B] shrink-0">
                      {formatRelativeTime(conv.updatedAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-[#2D3741] dark:text-[#CBD5E1] truncate">
                    {conv.subject}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8] line-clamp-1">
                    {lastMsg?.content}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    <span>
                      {conv.channel} · {conv.status}
                    </span>
                    {conv.unreadCount > 0 && (
                      <span className="font-mono font-semibold text-[#087E8B] dark:text-[#0D9AA9]">
                        {conv.unreadCount} unread
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* MIDDLE PANEL: Active Chat Transcript & Composer */}
      <section
        aria-label="Conversation thread"
        className={cn(
          'flex-1 min-w-0 flex flex-col bg-[#F8FAFC] dark:bg-[#0D1721]',
          mobileView !== 'thread' && 'hidden lg:flex'
        )}
      >
        {activeConv ? (
          <>
            {/* Thread Header */}
            <div className="px-4 sm:px-6 py-3.5 bg-white dark:bg-[#111C27] border-b border-[#E2E8F0] dark:border-[#1E2F40] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileView('list')}
                  aria-label="Back to conversation list"
                  className="lg:hidden p-1.5 -ml-1.5 rounded-md text-[#64748B]"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <h1 className="font-display text-sm font-semibold text-[#123047] dark:text-[#EDF2F7] truncate">
                    {activeConv.customerName}
                  </h1>
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                    {activeConv.subject}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileView('details')}
                  className="xl:hidden px-2.5 h-8 text-xs font-medium rounded-md border border-[#E2E8F0] dark:border-[#1E2F40] text-[#2D3741] dark:text-[#CBD5E1]"
                >
                  Details
                </button>
                <Button
                  size="sm"
                  variant={activeConv.status === 'resolved' ? 'secondary' : 'teal'}
                  onClick={() =>
                    updateConversationStatus(
                      activeConv.id,
                      activeConv.status === 'resolved' ? 'open' : 'resolved'
                    )
                  }
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {activeConv.status === 'resolved' ? 'Reopen' : 'Resolve'}
                </Button>
              </div>
            </div>

            {/* Message History */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {activeConv.messages.map((msg) => {
                const isCustomer = msg.sender === 'customer';
                const isAi = msg.sender === 'ai';
                const isNote = msg.sender === 'note';

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.14 }}
                    className={cn('max-w-[85%]', !isCustomer && !isNote && 'ml-auto', isNote && 'mx-auto max-w-[92%] w-full')}
                  >
                    <div
                      className={cn(
                        'p-4 rounded-lg text-sm leading-relaxed border',
                        isCustomer &&
                          'bg-white dark:bg-[#111C27] border-[#E2E8F0] dark:border-[#1E2F40] text-[#2D3741] dark:text-[#EDF2F7]',
                        isAi &&
                          'bg-[#087E8B]/8 dark:bg-[#0D9AA9]/12 border-[#087E8B]/25 dark:border-[#0D9AA9]/30 text-[#123047] dark:text-[#EDF2F7]',
                        msg.sender === 'agent' &&
                          'bg-[#123047] dark:bg-[#1A354E] border-[#123047] dark:border-[#244766] text-white',
                        isNote &&
                          'bg-[#D97706]/8 dark:bg-[#F59E0B]/10 border-[#D97706]/30 text-[#2D3741] dark:text-[#EDF2F7]'
                      )}
                    >
                      <div className="flex items-center justify-between gap-3 mb-1.5 text-[11px]">
                        <span
                          className={cn(
                            'font-semibold inline-flex items-center gap-1.5',
                            msg.sender === 'agent'
                              ? 'text-white/85'
                              : isAi
                                ? 'text-[#087E8B] dark:text-[#0D9AA9]'
                                : isNote
                                  ? 'text-[#D97706] dark:text-[#F59E0B]'
                                  : 'text-[#64748B] dark:text-[#94A3B8]'
                          )}
                        >
                          {isAi && <Bot className="w-3.5 h-3.5" />}
                          {isNote && <Lock className="w-3 h-3" />}
                          {isAi
                            ? `${msg.senderName} · AI Generated (Simulated)`
                            : isNote
                              ? `${msg.senderName} · Internal Note`
                              : msg.sender === 'agent'
                                ? `${msg.senderName} · Human Agent`
                                : msg.senderName}
                        </span>
                        <span
                          className={cn(
                            'font-mono tabular-nums',
                            msg.sender === 'agent' ? 'text-white/65' : 'text-[#94A3B8]'
                          )}
                        >
                          {formatTimestamp(msg.timestamp)}
                        </span>
                      </div>

                      <p className="whitespace-pre-wrap">{msg.content}</p>

                      {msg.citations && msg.citations.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-[#087E8B]/15 dark:border-[#0D9AA9]/20 space-y-1">
                          <p className="text-[11px] font-medium text-[#087E8B] dark:text-[#0D9AA9] inline-flex items-center gap-1">
                            <BookOpen className="w-3 h-3" />
                            Referenced Knowledge Sources
                          </p>
                          {msg.citations.map((cit) => (
                            <p key={cit.sourceId} className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                              <span className="font-medium text-[#123047] dark:text-[#EDF2F7]">{cit.title}</span> — {cit.snippet}
                            </p>
                          ))}
                        </div>
                      )}

                      {msg.isFallback && (
                        <div className="mt-3 pt-2 border-t border-[#D97706]/25 flex items-center gap-1.5 text-[11px] font-medium text-[#D97706] dark:text-[#F59E0B]">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Fallback triggered — human specialist confirmation advised
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {simulatingTyping && (
                <div className="ml-auto max-w-xs p-3 rounded-lg bg-[#087E8B]/10 border border-[#087E8B]/20 text-xs text-[#087E8B] dark:text-[#0D9AA9]">
                  Assistant is matching workspace knowledge base...
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className="p-4 bg-white dark:bg-[#111C27] border-t border-[#E2E8F0] dark:border-[#1E2F40] space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 p-0.5 rounded-md bg-[#F1F6F8] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40]">
                  <button
                    type="button"
                    onClick={() => setComposerMode('agent')}
                    className={cn(
                      'px-2.5 py-1 text-xs font-medium rounded cursor-pointer transition-colors',
                      composerMode === 'agent'
                        ? 'bg-white dark:bg-[#162433] text-[#123047] dark:text-white shadow-xs'
                        : 'text-[#64748B]'
                    )}
                  >
                    Public Reply
                  </button>
                  <button
                    type="button"
                    onClick={() => setComposerMode('note')}
                    className={cn(
                      'px-2.5 py-1 text-xs font-medium rounded cursor-pointer transition-colors',
                      composerMode === 'note'
                        ? 'bg-[#D97706]/15 text-[#D97706] dark:text-[#F59E0B]'
                        : 'text-[#64748B]'
                    )}
                  >
                    Internal Note
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSimulateAiDraft}
                  disabled={simulatingTyping}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9] hover:underline cursor-pointer disabled:opacity-50"
                >
                  <Bot className="w-3.5 h-3.5" />
                  Generate Simulated AI Reply
                </button>
              </div>

              <div className="flex items-end gap-2">
                <textarea
                  rows={2}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend(e);
                    }
                  }}
                  placeholder={
                    composerMode === 'note'
                      ? 'Add a private internal note visible only to your team...'
                      : `Reply to ${activeConv.customerName}... (Enter to send)`
                  }
                  className="flex-1 p-3 text-sm rounded-md bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] focus:border-[#087E8B] focus:outline-none resize-none"
                />
                <Button type="submit" variant={composerMode === 'note' ? 'secondary' : 'primary'}>
                  <Send className="w-3.5 h-3.5" />
                  {composerMode === 'note' ? 'Add Note' : 'Send'}
                </Button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <EmptyState
              title="Select a conversation"
              description="Choose a thread from the left queue to inspect messages, citations, and customer details."
            />
          </div>
        )}
      </section>

      {/* RIGHT PANEL: Customer Context & Controls */}
      {activeConv && (
        <aside
          aria-label="Customer details"
          className={cn(
            'w-full xl:w-80 shrink-0 border-l border-[#E2E8F0] dark:border-[#1E2F40] bg-white dark:bg-[#111C27] overflow-y-auto p-5 space-y-6',
            mobileView === 'details' ? 'block xl:block' : 'hidden xl:block'
          )}
        >
          <div className="flex items-center justify-between xl:hidden">
            <button
              type="button"
              onClick={() => setMobileView('thread')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#087E8B]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to thread
            </button>
          </div>

          {/* Customer Profile */}
          <div>
            <p className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7] mb-3">
              Customer Profile
            </p>
            <div className="space-y-2 text-xs">
              <p className="text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
                {activeConv.customerName}
              </p>
              <p className="text-[#64748B] dark:text-[#94A3B8]">{activeConv.customerCompany}</p>
              <div className="pt-2 space-y-1.5 text-[#2D3741] dark:text-[#CBD5E1]">
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                  <span className="truncate">{activeConv.customerEmail}</span>
                </p>
                {activeConv.customerPhone && (
                  <p className="flex items-center gap-2 font-mono">
                    <Phone className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                    <span>{activeConv.customerPhone}</span>
                  </p>
                )}
                <p className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                  <span>{activeConv.customerLocation}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Status & Assignment */}
          <div className="pt-5 border-t border-[#E2E8F0] dark:border-[#1E2F40] space-y-3">
            <p className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7]">
              Conversation Routing
            </p>
            <div>
              <label className="block text-[11px] text-[#64748B] dark:text-[#94A3B8] mb-1">
                Status
              </label>
              <Select
                value={activeConv.status}
                onChange={(e) =>
                  updateConversationStatus(activeConv.id, e.target.value as ConversationStatus)
                }
                className="h-9 text-xs"
              >
                <option value="open">Open</option>
                <option value="waiting">Waiting for Handoff</option>
                <option value="resolved">Resolved</option>
              </Select>
            </div>
            <div>
              <label className="block text-[11px] text-[#64748B] dark:text-[#94A3B8] mb-1">
                Assigned Support Agent
              </label>
              <Select
                value={activeConv.assignedAgentId ?? ''}
                onChange={(e) =>
                  assignConversationAgent(activeConv.id, e.target.value || null)
                }
                className="h-9 text-xs"
              >
                <option value="">Unassigned</option>
                {teamMembers
                  .filter((m) => m.status === 'Active')
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.role})
                    </option>
                  ))}
              </Select>
            </div>
          </div>

          {/* Linked Lead Information */}
          <div className="pt-5 border-t border-[#E2E8F0] dark:border-[#1E2F40] space-y-2.5">
            <p className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7]">
              Sales Lead Context
            </p>
            {linkedLead ? (
              <div className="p-3.5 rounded-md bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <StatusText tone="teal" label={linkedLead.stage} />
                  <span className="font-mono font-semibold tabular-nums text-[#123047] dark:text-[#EDF2F7]">
                    {formatCurrency(linkedLead.estimatedValue)}
                  </span>
                </div>
                <p className="text-[#64748B] dark:text-[#94A3B8]">{linkedLead.inquirySummary}</p>
                <Link
                  to="/dashboard/leads"
                  className="inline-block pt-1 font-medium text-[#087E8B] dark:text-[#0D9AA9] hover:underline"
                >
                  Open in Lead CRM →
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  No CRM lead linked to this conversation yet.
                </p>
                <Button variant="secondary" size="sm" className="w-full" onClick={handleConvertToLead}>
                  <UserPlus className="w-3.5 h-3.5" />
                  Create Lead Record
                </Button>
              </div>
            )}
          </div>

          {/* Conversation Activity Timeline */}
          <div className="pt-5 border-t border-[#E2E8F0] dark:border-[#1E2F40]">
            <p className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7] mb-3">
              Conversation Activity
            </p>
            <ol className="space-y-2.5 text-xs">
              {activeConv.activityLog.map((ev) => (
                <li key={ev.id} className="text-[#64748B] dark:text-[#94A3B8]">
                  <p className="text-[#2D3741] dark:text-[#CBD5E1]">{ev.text}</p>
                  <p className="font-mono text-[10px] mt-0.5">{formatRelativeTime(ev.timestamp)}</p>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      )}
    </div>
  );
}
