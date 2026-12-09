import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  FileUp,
  Send,
} from 'lucide-react';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { Button, Input, Select, Surface, Textarea } from '../../components/ui/Primitives';
import { useAppStore } from '../../stores/useAppStore';
import { cn } from '../../lib/utils';

const STEPS = [
  { id: 1, label: 'Business Info' },
  { id: 2, label: 'Knowledge Setup' },
  { id: 3, label: 'Chatbot Style' },
  { id: 4, label: 'Preview & Install' },
];

const COLOR_SWATCHES = ['#087E8B', '#123047', '#0F766E', '#1D4ED8', '#334155'];

export function OnboardingPage() {
  const navigate = useNavigate();
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const pushToast = useAppStore((s) => s.pushToast);

  const [step, setStep] = useState(1);

  // Step 1 state
  const [businessName, setBusinessName] = useState('Kestrel Apparel Co.');
  const [industry, setIndustry] = useState('E-Commerce & Apparel');
  const [websiteUrl, setWebsiteUrl] = useState('https://kestrelapparel.example');
  const [timezone, setTimezone] = useState('America/New_York');
  const [supportEmail, setSupportEmail] = useState('support@kestrelapparel.example');

  // Step 2 state
  const [faqQuestion, setFaqQuestion] = useState('What is your international delivery timeline?');
  const [faqAnswer, setFaqAnswer] = useState(
    'International orders to Canada, the UK, and the EU arrive in 5 to 8 business days with duties calculated transparently at checkout.'
  );
  const [businessInfo, setBusinessInfo] = useState(
    'Direct-to-consumer minimalist outerwear and knitwear studio with flagship showroom and B2B wholesale gifting program.'
  );
  const [uploadedFileName, setUploadedFileName] = useState<string | null>('store-policies-2026.pdf');

  // Step 3 state
  const [botName, setBotName] = useState('Kestrel Concierge');
  const [primaryColor, setPrimaryColor] = useState('#087E8B');
  const [avatarStyle, setAvatarStyle] = useState<'geometric' | 'monogram' | 'concierge' | 'beacon'>('geometric');
  const [welcomeMessage, setWelcomeMessage] = useState(
    'Hello! Ask me about delivery times, returns, garment sizing, or wholesale orders.'
  );

  // Step 4 preview state
  const [testInput, setTestInput] = useState('');
  const [previewChat, setPreviewChat] = useState<{ sender: 'ai' | 'user'; text: string }[]>([]);
  const [copied, setCopied] = useState(false);

  const embedSnippet = `<script
  src="https://cdn.vireleo.example/widget/v1/loader.js"
  data-workspace="${businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}"
  data-color="${primaryColor}"
  async
></script>`;

  const handleCopySnippet = () => {
    navigator.clipboard?.writeText(embedSnippet);
    setCopied(true);
    pushToast({ type: 'success', title: 'Installation script copied to clipboard' });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTestSend = (e: React.FormEvent) => {
    e.preventDefault();
    const q = testInput.trim();
    if (!q) return;
    const isFaqMatch =
      q.toLowerCase().includes('international') ||
      q.toLowerCase().includes('delivery') ||
      q.toLowerCase().includes('shipping');
    setPreviewChat((prev) => [
      ...prev,
      { sender: 'user', text: q },
      {
        sender: 'ai',
        text: isFaqMatch
          ? faqAnswer
          : 'Simulated preview reply: This question is not covered by your Step 2 FAQ yet. In live operation, VIRELEO offers human handoff to ' +
            supportEmail +
            '.',
      },
    ]);
    setTestInput('');
  };

  const handleFinish = () => {
    completeOnboarding({
      businessName,
      industry,
      websiteUrl,
      timezone,
      supportEmail,
      botName,
      primaryColor,
      welcomeMessage,
      initialFaqQuestion: faqQuestion,
      initialFaqAnswer: faqAnswer,
    });
    pushToast({
      type: 'success',
      title: 'Workspace configured',
      description: `${businessName} is ready in your dashboard.`,
    });
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F1F6F8] dark:bg-[#0B131B] text-[#2D3741] dark:text-[#EDF2F7] flex flex-col">
      {/* Top Header */}
      <header className="h-16 px-6 bg-white dark:bg-[#111C27] border-b border-[#E2E8F0] dark:border-[#1E2F40] flex items-center justify-between">
        <Link to="/">
          <BrandLogo showProduct />
        </Link>
        <div className="flex items-center gap-4 text-xs">
          <span className="text-[#64748B] dark:text-[#94A3B8] font-mono tabular-nums">
            Step {step} of {STEPS.length}
          </span>
          <Link to="/dashboard" className="font-medium text-[#087E8B] dark:text-[#0D9AA9] hover:underline">
            Skip to Dashboard
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-10">
        {/* Progress Stepper */}
        <nav aria-label="Onboarding progress" className="mb-8">
          <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STEPS.map((s) => {
              const completed = step > s.id;
              const current = step === s.id;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setStep(s.id)}
                    className={cn(
                      'w-full text-left p-3 rounded-md border transition-colors cursor-pointer',
                      current
                        ? 'bg-white dark:bg-[#111C27] border-[#087E8B] dark:border-[#0D9AA9]'
                        : completed
                          ? 'bg-white/70 dark:bg-[#111C27]/60 border-[#E2E8F0] dark:border-[#1E2F40]'
                          : 'bg-transparent border-[#E2E8F0] dark:border-[#1E2F40] opacity-70'
                    )}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-[#64748B] dark:text-[#94A3B8]">0{s.id}</span>
                      {completed && <Check className="w-3.5 h-3.5 text-[#16A34A]" />}
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#123047] dark:text-[#EDF2F7] truncate">
                      {s.label}
                    </p>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <Surface className="p-6 sm:p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-xl font-bold text-[#123047] dark:text-[#EDF2F7]">
                  Business information
                </h1>
                <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                  Define your workspace identity, default operating timezone, and escalation email.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5">Business name</label>
                  <Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Industry</label>
                  <Select value={industry} onChange={(e) => setIndustry(e.target.value)}>
                    <option>E-Commerce & Apparel</option>
                    <option>B2B SaaS</option>
                    <option>Healthcare Operations</option>
                    <option>Financial & Advisory Services</option>
                    <option>Logistics & Supply Chain</option>
                  </Select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Website URL</label>
                  <Input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Timezone</label>
                  <Select value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                    <option value="America/New_York">America/New_York (EST)</option>
                    <option value="America/Chicago">America/Chicago (CST)</option>
                    <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
                    <option value="Europe/London">Europe/London (GMT)</option>
                    <option value="Europe/Berlin">Europe/Berlin (CET)</option>
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium mb-1.5">Support escalation email</label>
                  <Input type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-xl font-bold text-[#123047] dark:text-[#EDF2F7]">
                  Knowledge setup
                </h1>
                <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                  Seed your workspace with an initial FAQ, business context, or simulated document upload.
                </p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5">First FAQ question</label>
                  <Input value={faqQuestion} onChange={(e) => setFaqQuestion(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Verified FAQ answer</label>
                  <Textarea rows={3} value={faqAnswer} onChange={(e) => setFaqAnswer(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Business overview</label>
                  <Textarea rows={2} value={businessInfo} onChange={(e) => setBusinessInfo(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Upload policy document (PDF / TXT — simulated)</label>
                  <label className="flex items-center justify-between gap-4 p-4 rounded-md border border-dashed border-[#CBD5E1] dark:border-[#24384D] bg-[#F8FAFC] dark:bg-[#0D1721] cursor-pointer hover:border-[#087E8B]">
                    <div className="flex items-center gap-3">
                      <FileUp className="w-5 h-5 text-[#087E8B]" />
                      <div className="text-xs">
                        <p className="font-medium text-[#123047] dark:text-[#EDF2F7]">
                          {uploadedFileName ? `Selected: ${uploadedFileName}` : 'Choose a PDF or TXT document'}
                        </p>
                        <p className="text-[#64748B] dark:text-[#94A3B8]">
                          Simulated indexing only · No external file storage in frontend demo
                        </p>
                      </div>
                    </div>
                    <input
                      type="file"
                      accept=".pdf,.txt"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setUploadedFileName(file.name);
                      }}
                    />
                    <span className="text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9]">Browse</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-xl font-bold text-[#123047] dark:text-[#EDF2F7]">
                  Chatbot customization
                </h1>
                <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                  Configure assistant naming, brand color, avatar emblem, and visitor greeting.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium mb-1.5">Assistant display name</label>
                    <Input value={botName} onChange={(e) => setBotName(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">Primary theme color</label>
                    <div className="flex items-center gap-2.5">
                      {COLOR_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setPrimaryColor(hex)}
                          aria-label={`Select color ${hex}`}
                          className={cn(
                            'w-8 h-8 rounded-md cursor-pointer transition-transform',
                            primaryColor === hex ? 'ring-2 ring-offset-2 ring-[#087E8B] scale-105' : ''
                          )}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">Avatar style</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['geometric', 'monogram', 'concierge', 'beacon'] as const).map((style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() => setAvatarStyle(style)}
                          className={cn(
                            'px-3 py-2 text-xs font-medium rounded-md border capitalize cursor-pointer text-left',
                            avatarStyle === style
                              ? 'border-[#087E8B] bg-[#087E8B]/10 text-[#123047] dark:text-white'
                              : 'border-[#E2E8F0] dark:border-[#1E2F40] text-[#64748B]'
                          )}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">Welcome message</label>
                    <Textarea rows={3} value={welcomeMessage} onChange={(e) => setWelcomeMessage(e.target.value)} />
                  </div>
                </div>

                {/* Mini Live Card Preview */}
                <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E2F40] overflow-hidden flex flex-col">
                  <div className="px-4 py-3 text-white flex items-center justify-between" style={{ backgroundColor: primaryColor }}>
                    <div>
                      <p className="text-sm font-semibold">{botName || 'Assistant'}</p>
                      <p className="text-[11px] text-white/80 capitalize">{avatarStyle} emblem · {businessName}</p>
                    </div>
                  </div>
                  <div className="p-4 flex-1 bg-[#F8FAFC] dark:bg-[#0D1721]">
                    <div className="p-3 rounded-md bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] text-xs leading-relaxed">
                      {welcomeMessage}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-xl font-bold text-[#123047] dark:text-[#EDF2F7]">
                  Preview & installation
                </h1>
                <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                  Test your configured assistant and copy the demo installation snippet.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Interactive preview */}
                <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E2F40] overflow-hidden flex flex-col">
                  <div className="px-4 py-3 text-white" style={{ backgroundColor: primaryColor }}>
                    <p className="text-sm font-semibold">{botName}</p>
                    <p className="text-[11px] text-white/80">Interactive preview · Simulated FAQ lookup</p>
                  </div>
                  <div className="p-4 h-56 overflow-y-auto space-y-2.5 bg-[#F8FAFC] dark:bg-[#0D1721] text-xs">
                    <div className="p-3 rounded-md bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40]">
                      {welcomeMessage}
                    </div>
                    {previewChat.map((m, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          'p-2.5 rounded-md max-w-[88%]',
                          m.sender === 'user'
                            ? 'ml-auto text-white'
                            : 'bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40]'
                        )}
                        style={m.sender === 'user' ? { backgroundColor: primaryColor } : undefined}
                      >
                        {m.text}
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleTestSend} className="p-3 border-t border-[#E2E8F0] dark:border-[#1E2F40] flex gap-2">
                    <Input
                      value={testInput}
                      onChange={(e) => setTestInput(e.target.value)}
                      placeholder="Ask about international delivery..."
                      className="h-9 text-xs"
                    />
                    <Button type="submit" size="sm" aria-label="Send test prompt">
                      <Send className="w-3.5 h-3.5" />
                    </Button>
                  </form>
                </div>

                {/* Installation snippet & checklist */}
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7]">
                        Demo Installation Script
                      </p>
                      <Button variant="secondary" size="sm" onClick={handleCopySnippet}>
                        {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? 'Copied' : 'Copy snippet'}
                      </Button>
                    </div>
                    <pre className="p-3.5 rounded-md bg-[#0B131B] text-[#E2E8F0] text-[11px] font-mono overflow-x-auto leading-relaxed">
                      {embedSnippet}
                    </pre>
                  </div>

                  <div className="p-4 rounded-md bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] space-y-2 text-xs">
                    <p className="font-semibold text-[#123047] dark:text-[#EDF2F7]">Setup summary</p>
                    <p className="flex items-center gap-2 text-[#2D3741] dark:text-[#CBD5E1]">
                      <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                      Workspace: {businessName} ({timezone})
                    </p>
                    <p className="flex items-center gap-2 text-[#2D3741] dark:text-[#CBD5E1]">
                      <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                      Seeded FAQ + {uploadedFileName || 'business summary'}
                    </p>
                    <p className="flex items-center gap-2 text-[#2D3741] dark:text-[#CBD5E1]">
                      <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                      Assistant branding configured ({botName})
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-8 pt-5 border-t border-[#E2E8F0] dark:border-[#1E2F40] flex items-center justify-between">
            <Button
              variant="secondary"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>

            {step < 4 ? (
              <Button onClick={() => setStep((s) => Math.min(4, s + 1))}>
                Continue
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button variant="teal" onClick={handleFinish}>
                Launch Workspace
                <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </Surface>
      </main>
    </div>
  );
}
