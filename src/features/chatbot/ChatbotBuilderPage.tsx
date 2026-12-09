import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Check,
  Compass,
  Copy,
  ExternalLink,
  Headphones,
  MessageSquare,
  Monitor,
  Moon,
  Plus,
  RotateCcw,
  Send,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import { Button, Input, Select, Surface, Textarea } from '../../components/ui/Primitives';
import { useAppStore } from '../../stores/useAppStore';
import { cn, matchSimulatedKnowledge } from '../../lib/utils';
import type { ChatbotAvatarStyle, LauncherIconStyle } from '../../types';

const PRESET_COLORS = ['#087E8B', '#123047', '#0F766E', '#1E40AF', '#334155', '#0D9488'];

function LauncherIcon({ type, className }: { type: LauncherIconStyle; className?: string }) {
  if (type === 'headset') return <Headphones className={className} />;
  if (type === 'compass') return <Compass className={className} />;
  if (type === 'assistant') return <Bot className={className} />;
  return <MessageSquare className={className} />;
}

export function ChatbotBuilderPage() {
  const config = useAppStore((s) => s.chatbotConfig);
  const updateChatbotConfig = useAppStore((s) => s.updateChatbotConfig);
  const knowledgeSources = useAppStore((s) => s.knowledgeSources);
  const workspaces = useAppStore((s) => s.workspaces);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const addAuditLog = useAppStore((s) => s.addAuditLog);
  const pushToast = useAppStore((s) => s.pushToast);

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];

  const [configTab, setConfigTab] = useState<'appearance' | 'behavior' | 'install'>('appearance');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [previewTheme, setPreviewTheme] = useState<'light' | 'dark'>('light');
  const [newQuestion, setNewQuestion] = useState('');
  const [newOrigin, setNewOrigin] = useState('');
  const [copied, setCopied] = useState(false);

  // Live preview test chat
  const [testInput, setTestInput] = useState('');
  const [testMessages, setTestMessages] = useState<
    { id: string; sender: 'user' | 'bot'; text: string; citation?: string; isFallback?: boolean }[]
  >([]);

  const installSnippet = `<script
  src="https://cdn.vireleo.example/widget/v1/assist.js"
  data-workspace="${activeWorkspace.slug}"
  data-position="${config.position}"
  data-color="${config.primaryColor}"
  async
></script>`;

  const handleSaveSnapshot = () => {
    addAuditLog('Published chatbot studio configuration', config.botName, 'Chatbot');
    pushToast({
      type: 'success',
      title: 'Chatbot settings saved',
      description: 'Live storefront demo widget reflects your latest changes immediately.',
    });
  };

  const handleAddQuestion = () => {
    const clean = newQuestion.trim();
    if (!clean) return;
    updateChatbotConfig({ suggestedQuestions: [...config.suggestedQuestions, clean] });
    setNewQuestion('');
  };

  const handleRemoveQuestion = (idx: number) => {
    updateChatbotConfig({
      suggestedQuestions: config.suggestedQuestions.filter((_, i) => i !== idx),
    });
  };

  const handleAddOrigin = () => {
    const clean = newOrigin.trim();
    if (!clean) return;
    updateChatbotConfig({ allowedOrigins: [...config.allowedOrigins, clean] });
    setNewOrigin('');
  };

  const handleRemoveOrigin = (idx: number) => {
    updateChatbotConfig({
      allowedOrigins: config.allowedOrigins.filter((_, i) => i !== idx),
    });
  };

  const runPreviewPrompt = (prompt: string) => {
    const clean = prompt.trim();
    if (!clean) return;
    const result = matchSimulatedKnowledge(clean, knowledgeSources, config.fallbackMessage);
    setTestMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, sender: 'user', text: clean },
      {
        id: `b_${Date.now() + 1}`,
        sender: 'bot',
        text: result.reply,
        citation: result.citations[0]?.title,
        isFallback: result.isFallback,
      },
    ]);
    setTestInput('');
  };

  const handleCopySnippet = () => {
    navigator.clipboard?.writeText(installSnippet);
    setCopied(true);
    pushToast({ type: 'success', title: 'Widget snippet copied' });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Chatbot Customization Studio · Real-Time Preview
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
            AI Chatbot Builder
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/demo-store">
            <Button variant="secondary" size="sm">
              <ExternalLink className="w-3.5 h-3.5" />
              Open Storefront Demo
            </Button>
          </Link>
          <Button size="sm" onClick={handleSaveSnapshot}>
            Save Configuration
          </Button>
        </div>
      </div>

      {/* Split Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: Configuration Controls */}
        <Surface className="xl:col-span-6 p-6 space-y-6">
          {/* Enable/Disable Row */}
          <div className="flex items-center justify-between pb-5 border-b border-[#E2E8F0] dark:border-[#1E2F40]">
            <div>
              <p className="text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
                Enable Website Chatbot Widget
              </p>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Controls visibility across your installed storefront and demo pages.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={config.enabled}
              onClick={() => updateChatbotConfig({ enabled: !config.enabled })}
              className={cn(
                'w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0',
                config.enabled ? 'bg-[#087E8B]' : 'bg-[#CBD5E1] dark:bg-[#334155]'
              )}
            >
              <span
                className={cn(
                  'block w-5 h-5 rounded-full bg-white transition-transform',
                  config.enabled ? 'translate-x-5' : 'translate-x-0'
                )}
              />
            </button>
          </div>

          {/* Section Tabs */}
          <div className="flex items-center gap-1 p-1 bg-[#F1F6F8] dark:bg-[#0D1721] rounded-md border border-[#E2E8F0] dark:border-[#1E2F40]">
            {([
              { id: 'appearance', label: 'Appearance & Prompts' },
              { id: 'behavior', label: 'Fallback & Handoff' },
              { id: 'install', label: 'Install & Origins' },
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setConfigTab(t.id)}
                className={cn(
                  'flex-1 px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap',
                  configTab === t.id
                    ? 'bg-white dark:bg-[#162433] text-[#123047] dark:text-white shadow-xs'
                    : 'text-[#64748B] dark:text-[#94A3B8]'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: Appearance */}
          {configTab === 'appearance' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5">Chatbot name</label>
                  <Input
                    value={config.botName}
                    onChange={(e) => updateChatbotConfig({ botName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Widget position</label>
                  <Select
                    value={config.position}
                    onChange={(e) =>
                      updateChatbotConfig({
                        position: e.target.value as 'bottom-right' | 'bottom-left',
                      })
                    }
                  >
                    <option value="bottom-right">Bottom Right</option>
                    <option value="bottom-left">Bottom Left</option>
                  </Select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">Primary theme color</label>
                <div className="flex flex-wrap items-center gap-2.5">
                  {PRESET_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => updateChatbotConfig({ primaryColor: hex })}
                      aria-label={`Color ${hex}`}
                      className={cn(
                        'w-8 h-8 rounded-md cursor-pointer transition-transform',
                        config.primaryColor === hex && 'ring-2 ring-offset-2 ring-[#087E8B] scale-105'
                      )}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <input
                    type="color"
                    value={config.primaryColor}
                    onChange={(e) => updateChatbotConfig({ primaryColor: e.target.value })}
                    aria-label="Custom color picker"
                    className="w-8 h-8 rounded border border-[#E2E8F0] dark:border-[#1E2F40] cursor-pointer bg-transparent"
                  />
                  <span className="font-mono text-xs text-[#64748B]">{config.primaryColor}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5">Avatar style</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['geometric', 'monogram', 'concierge', 'beacon'] as ChatbotAvatarStyle[]).map(
                      (style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() => updateChatbotConfig({ avatarStyle: style })}
                          className={cn(
                            'px-3 py-2 text-xs font-medium rounded-md border capitalize cursor-pointer text-left',
                            config.avatarStyle === style
                              ? 'border-[#087E8B] bg-[#087E8B]/10 text-[#123047] dark:text-white'
                              : 'border-[#E2E8F0] dark:border-[#1E2F40] text-[#64748B]'
                          )}
                        >
                          {style}
                        </button>
                      )
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Launcher icon</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['message', 'headset', 'compass', 'assistant'] as LauncherIconStyle[]).map(
                      (iconType) => (
                        <button
                          key={iconType}
                          type="button"
                          onClick={() => updateChatbotConfig({ launcherIcon: iconType })}
                          className={cn(
                            'px-3 py-2 text-xs font-medium rounded-md border capitalize cursor-pointer inline-flex items-center gap-2',
                            config.launcherIcon === iconType
                              ? 'border-[#087E8B] bg-[#087E8B]/10 text-[#123047] dark:text-white'
                              : 'border-[#E2E8F0] dark:border-[#1E2F40] text-[#64748B]'
                          )}
                        >
                          <LauncherIcon type={iconType} className="w-3.5 h-3.5" />
                          {iconType}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">Welcome message</label>
                <Textarea
                  rows={3}
                  value={config.welcomeMessage}
                  onChange={(e) => updateChatbotConfig({ welcomeMessage: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">Suggested starter questions</label>
                <div className="space-y-2 mb-2.5">
                  {config.suggestedQuestions.map((q, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] text-xs"
                    >
                      <span className="truncate">{q}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveQuestion(idx)}
                        aria-label="Remove suggested question"
                        className="text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    placeholder="Add a suggested customer question..."
                    className="h-9 text-xs"
                  />
                  <Button variant="secondary" size="sm" onClick={handleAddQuestion}>
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Fallback & Handoff */}
          {configTab === 'behavior' && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-medium mb-1.5">
                  Transparent fallback message
                </label>
                <Textarea
                  rows={3}
                  value={config.fallbackMessage}
                  onChange={(e) => updateChatbotConfig({ fallbackMessage: e.target.value })}
                />
                <p className="mt-1 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                  Displayed whenever a customer query does not match active published knowledge sources.
                </p>
              </div>

              <div className="flex items-center justify-between py-3 border-y border-[#E2E8F0] dark:border-[#1E2F40]">
                <div>
                  <p className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7]">
                    Human Handoff Escalation
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    Allow visitors to transfer conversation history to your support desk.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={config.humanHandoffEnabled}
                  onChange={(e) => updateChatbotConfig({ humanHandoffEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[#087E8B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5">Escalation inbox email</label>
                  <Input
                    type="email"
                    value={config.handoffEmail}
                    onChange={(e) => updateChatbotConfig({ handoffEmail: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Escalation trigger phrase</label>
                  <Input
                    value={config.handoffTriggerKeyword}
                    onChange={(e) => updateChatbotConfig({ handoffTriggerKeyword: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between py-3 border-t border-[#E2E8F0] dark:border-[#1E2F40]">
                <div>
                  <p className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7]">
                    Pre-handoff Lead Capture Form
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    Prompt visitors for name and email before creating an escalated ticket or lead.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={config.leadCaptureEnabled}
                  onChange={(e) => updateChatbotConfig({ leadCaptureEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[#087E8B]"
                />
              </div>
            </div>
          )}

          {/* TAB 3: Install & Origins */}
          {configTab === 'install' && (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7]">
                    Demo Embed Snippet
                  </p>
                  <Button variant="secondary" size="sm" onClick={handleCopySnippet}>
                    {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy snippet'}
                  </Button>
                </div>
                <pre className="p-4 rounded-md bg-[#0B131B] text-[#E2E8F0] font-mono text-xs overflow-x-auto leading-relaxed">
                  {installSnippet}
                </pre>
                <p className="mt-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Paste inside the &lt;head&gt; tag of your website. In Phase 2, this script connects to your Supabase workspace ID and RAG endpoint.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#123047] dark:text-[#EDF2F7] mb-2">
                  Allowed Website Origins
                </label>
                <div className="space-y-2 mb-2.5">
                  {config.allowedOrigins.map((origin, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] text-xs font-mono"
                    >
                      <span className="truncate">{origin}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveOrigin(idx)}
                        aria-label="Remove origin"
                        className="text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newOrigin}
                    onChange={(e) => setNewOrigin(e.target.value)}
                    placeholder="https://store.yourdomain.com"
                    className="h-9 text-xs font-mono"
                  />
                  <Button variant="secondary" size="sm" onClick={handleAddOrigin}>
                    Add Origin
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Surface>

        {/* RIGHT PANEL: Real-Time Interactive Preview */}
        <Surface className="xl:col-span-6 overflow-hidden flex flex-col">
          {/* Preview Toolbar */}
          <div className="px-5 py-3.5 border-b border-[#E2E8F0] dark:border-[#1E2F40] bg-[#F8FAFC] dark:bg-[#0D1721] flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs">
              <span className="font-semibold text-[#123047] dark:text-[#EDF2F7]">Live Widget Preview</span>
              <span className="mx-1.5 text-[#CBD5E1]">·</span>
              <span className="text-[#64748B] dark:text-[#94A3B8]">Simulated FAQ responses</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex p-0.5 rounded bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40]">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  aria-label="Desktop preview"
                  className={cn(
                    'p-1.5 rounded cursor-pointer',
                    previewDevice === 'desktop' ? 'bg-[#123047] text-white' : 'text-[#64748B]'
                  )}
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  aria-label="Mobile preview"
                  className={cn(
                    'p-1.5 rounded cursor-pointer',
                    previewDevice === 'mobile' ? 'bg-[#123047] text-white' : 'text-[#64748B]'
                  )}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="inline-flex p-0.5 rounded bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40]">
                <button
                  type="button"
                  onClick={() => setPreviewTheme('light')}
                  aria-label="Light preview"
                  className={cn(
                    'p-1.5 rounded cursor-pointer',
                    previewTheme === 'light' ? 'bg-[#123047] text-white' : 'text-[#64748B]'
                  )}
                >
                  <Sun className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTheme('dark')}
                  aria-label="Dark preview"
                  className={cn(
                    'p-1.5 rounded cursor-pointer',
                    previewTheme === 'dark' ? 'bg-[#123047] text-white' : 'text-[#64748B]'
                  )}
                >
                  <Moon className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setTestMessages([])}
                title="Reset test conversation"
                className="p-1.5 rounded border border-[#E2E8F0] dark:border-[#1E2F40] text-[#64748B] hover:text-[#123047] dark:hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Preview Stage */}
          <div
            className={cn(
              'p-6 min-h-[540px] flex flex-col justify-end transition-colors',
              previewTheme === 'dark' ? 'bg-[#0B131B]' : 'bg-[#EEF3F6]',
              config.position === 'bottom-left' ? 'items-start' : 'items-end'
            )}
          >
            {!config.enabled ? (
              <div className="m-auto text-center max-w-xs space-y-2">
                <p className={cn('text-sm font-semibold', previewTheme === 'dark' ? 'text-white' : 'text-[#123047]')}>
                  Widget is currently disabled
                </p>
                <p className="text-xs text-[#64748B]">
                  Toggle “Enable Website Chatbot Widget” on the left to preview and test visitor interactions.
                </p>
              </div>
            ) : (
              <div
                className={cn(
                  'w-full flex flex-col gap-3 transition-all duration-200',
                  previewDevice === 'mobile' ? 'max-w-[320px] mx-auto' : 'max-w-[380px]'
                )}
              >
                {/* Simulated Chat Window */}
                <div
                  className={cn(
                    'rounded-lg border overflow-hidden shadow-lg flex flex-col',
                    previewTheme === 'dark'
                      ? 'bg-[#111C27] border-[#1E2F40] text-[#EDF2F7]'
                      : 'bg-white border-[#E2E8F0] text-[#2D3741]'
                  )}
                >
                  {/* Header */}
                  <div
                    className="px-4 py-3.5 text-white flex items-center justify-between"
                    style={{ backgroundColor: config.primaryColor }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-md bg-white/15 flex items-center justify-center text-xs font-bold shrink-0">
                        {config.avatarStyle === 'monogram'
                          ? config.botName.slice(0, 2).toUpperCase()
                          : config.avatarStyle === 'concierge'
                            ? 'CS'
                            : config.avatarStyle === 'beacon'
                              ? 'VA'
                              : <Sparkles className="w-4 h-4" />}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{config.botName}</p>
                        <p className="text-[11px] text-white/80 truncate">
                          Simulated FAQ Assistant · {activeWorkspace.name}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Body */}
                  <div
                    className={cn(
                      'p-4 h-72 overflow-y-auto space-y-3 text-xs',
                      previewTheme === 'dark' ? 'bg-[#0D1721]' : 'bg-[#F8FAFC]'
                    )}
                  >
                    <div
                      className={cn(
                        'p-3 rounded-md border leading-relaxed',
                        previewTheme === 'dark'
                          ? 'bg-[#111C27] border-[#1E2F40]'
                          : 'bg-white border-[#E2E8F0]'
                      )}
                    >
                      {config.welcomeMessage}
                    </div>

                    {testMessages.length === 0 && config.suggestedQuestions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {config.suggestedQuestions.map((q, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => runPreviewPrompt(q)}
                            className={cn(
                              'px-2.5 py-1.5 rounded text-left text-[11px] border transition-colors cursor-pointer',
                              previewTheme === 'dark'
                                ? 'bg-[#111C27] border-[#24384D] text-[#CBD5E1] hover:border-[#0D9AA9]'
                                : 'bg-white border-[#E2E8F0] text-[#2D3741] hover:border-[#087E8B]'
                            )}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    )}

                    {testMessages.map((m) => (
                      <div
                        key={m.id}
                        className={cn(
                          'p-3 rounded-md max-w-[88%] leading-relaxed',
                          m.sender === 'user'
                            ? 'ml-auto text-white'
                            : previewTheme === 'dark'
                              ? 'bg-[#111C27] border border-[#1E2F40]'
                              : 'bg-white border border-[#E2E8F0]'
                        )}
                        style={m.sender === 'user' ? { backgroundColor: config.primaryColor } : undefined}
                      >
                        <p>{m.text}</p>
                        {m.citation && (
                          <p className="mt-1.5 pt-1.5 border-t border-current/10 text-[10px] opacity-80">
                            Source: {m.citation}
                          </p>
                        )}
                        {m.isFallback && config.humanHandoffEnabled && (
                          <p className="mt-1.5 pt-1.5 border-t border-current/10 text-[10px] text-[#D97706]">
                            Human escalation available ({config.handoffEmail})
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Test Input */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runPreviewPrompt(testInput);
                    }}
                    className={cn(
                      'p-3 border-t flex items-center gap-2',
                      previewTheme === 'dark'
                        ? 'bg-[#111C27] border-[#1E2F40]'
                        : 'bg-white border-[#E2E8F0]'
                    )}
                  >
                    <input
                      value={testInput}
                      onChange={(e) => setTestInput(e.target.value)}
                      placeholder="Test a customer question..."
                      className={cn(
                        'flex-1 h-9 px-3 text-xs rounded-md border focus:outline-none',
                        previewTheme === 'dark'
                          ? 'bg-[#0D1721] border-[#1E2F40] text-white'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#2D3741]'
                      )}
                    />
                    <button
                      type="submit"
                      aria-label="Send test message"
                      className="h-9 w-9 rounded-md text-white flex items-center justify-center shrink-0 cursor-pointer"
                      style={{ backgroundColor: config.primaryColor }}
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>

                {/* Launcher Bubble Preview */}
                <div className={cn('flex', config.position === 'bottom-left' ? 'justify-start' : 'justify-end')}>
                  <div
                    className="w-12 h-12 rounded-full text-white shadow-md flex items-center justify-center"
                    style={{ backgroundColor: config.primaryColor }}
                    title={`Widget launcher (${config.position})`}
                  >
                    <LauncherIcon type={config.launcherIcon} className="w-5 h-5" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </Surface>
      </div>
    </div>
  );
}
