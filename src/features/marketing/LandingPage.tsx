import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Inbox,
  Kanban,
  Menu,
  MessageSquare,
  Moon,
  Send,
  ShieldCheck,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { Button, Surface } from '../../components/ui/Primitives';
import { useAppStore } from '../../stores/useAppStore';
import { cn, matchSimulatedKnowledge } from '../../lib/utils';

const HERO_QUICK_PROMPTS = [
  'How long does shipping take?',
  'What is your exchange policy?',
  'Can I arrange Net-30 corporate billing?',
];

const FAQ_ITEMS = [
  {
    q: 'How does VIRELEO Assist answer customer questions?',
    a: 'VIRELEO Assist grounds automated replies strictly in the FAQs, help articles, PDFs, and web pages published to your workspace Knowledge Base. When a query falls outside published sources, the assistant displays a transparent fallback and escalates the thread to a human agent.',
  },
  {
    q: 'How does human handoff work during live conversations?',
    a: 'Whenever a visitor requests a specialist or triggers a fallback threshold, the conversation routes to your unified three-panel inbox with complete transcript context, source citations, and optional captured lead details.',
  },
  {
    q: 'Are the chatbot answers and billing plans live in this demo?',
    a: 'This frontend workspace uses realistic synthetic datasets and deterministic knowledge matching to demonstrate the complete VIRELEO Assist interface. Authentication, document indexing, and billing plans are clearly marked as simulated ahead of backend integration.',
  },
  {
    q: 'Can we manage multiple workspaces and team roles?',
    a: 'Yes. VIRELEO Assist supports workspace switching, Workspace Owner and Support Agent views, Platform Administrator oversight, and structured audit logs for operational accountability.',
  },
  {
    q: 'How is the website widget installed on a storefront or web app?',
    a: 'Inside the AI Chatbot Studio, configure branding, allowed origins, and handoff rules, then copy the lightweight asynchronous script snippet into your site header.',
  },
];

const DEMO_PLANS = [
  {
    name: 'Starter',
    audience: 'For early-stage teams',
    priceMonthly: 49,
    priceAnnual: 39,
    description: 'Essential knowledge automation and shared inbox for small support desks.',
    limits: [
      '1,000 automated replies / month',
      '1 workspace · up to 3 team seats',
      '25 knowledge sources (FAQ, PDF, URL)',
      'Standard web widget customization',
      'Basic lead capture & CSV export',
    ],
    featured: false,
  },
  {
    name: 'Growth',
    audience: 'For scaling operations',
    priceMonthly: 149,
    priceAnnual: 119,
    description: 'Full support automation, CRM sales pipeline, and analytics reporting.',
    limits: [
      '5,000 automated replies / month',
      '3 workspaces · up to 15 team seats',
      '250 knowledge sources with citations',
      'Kanban & table CRM lead pipeline',
      'Human handoff routing & analytics exports',
    ],
    featured: true,
  },
  {
    name: 'Enterprise',
    audience: 'For multi-workspace organizations',
    priceMonthly: 399,
    priceAnnual: 329,
    description: 'Dedicated governance, role controls, and custom platform administration.',
    limits: [
      '15,000+ automated replies / month',
      'Unlimited workspaces & custom seats',
      'Unlimited knowledge documents & domains',
      'Audit log retention & security controls',
      'Platform administrator directory',
    ],
    featured: false,
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const knowledgeSources = useAppStore((s) => s.knowledgeSources);
  const chatbotConfig = useAppStore((s) => s.chatbotConfig);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState<'inbox' | 'crm' | 'knowledge'>('inbox');
  const [handoffStage, setHandoffStage] = useState<'ai' | 'fallback' | 'human'>('ai');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Interactive hero chatbot demonstration
  const [demoInput, setDemoInput] = useState('');
  const [demoTyping, setDemoTyping] = useState(false);
  const [demoMessages, setDemoMessages] = useState<
    { id: string; sender: 'customer' | 'ai'; text: string; citation?: string; isFallback?: boolean }[]
  >([
    {
      id: 'd1',
      sender: 'ai',
      text: 'Welcome to VIRELEO Assist. Ask a sample question about delivery timelines, returns, sizing, or corporate billing to see simulated knowledge grounding in action.',
    },
  ]);

  const sendDemoPrompt = (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || demoTyping) return;
    setDemoMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, sender: 'customer', text: clean },
    ]);
    setDemoInput('');
    setDemoTyping(true);

    setTimeout(() => {
      const result = matchSimulatedKnowledge(clean, knowledgeSources, chatbotConfig.fallbackMessage);
      setDemoMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          sender: 'ai',
          text: result.reply,
          citation: result.citations[0]?.title,
          isFallback: result.isFallback,
        },
      ]);
      setDemoTyping(false);
    }, 550);
  };

  return (
    <div className="min-h-screen bg-[#F1F6F8] dark:bg-[#0B131B] text-[#2D3741] dark:text-[#EDF2F7]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0B131B]/95 backdrop-blur-sm border-b border-[#E2E8F0] dark:border-[#1E2F40]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <Link to="/" aria-label="VIRELEO Assist home">
            <BrandLogo />
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">
            <a href="#product" className="hover:text-[#123047] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Product
            </a>
            <a href="#features" className="hover:text-[#123047] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#solutions" className="hover:text-[#123047] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Solutions
            </a>
            <a href="#pricing" className="hover:text-[#123047] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Pricing
            </a>
            <a href="#faq" className="hover:text-[#123047] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              FAQ
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-5 shrink-0">
            <Link
              to="/auth/sign-in"
              className="text-sm font-medium text-[#2D3741] dark:text-[#CBD5E1] hover:text-[#087E8B] dark:hover:text-[#0D9AA9] transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </Link>
            <Button size="sm" onClick={() => navigate('/onboarding')}>
              Get Started
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-md text-[#123047] dark:text-[#EDF2F7] hover:bg-[#F1F6F8] dark:hover:bg-[#162433]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="md:hidden bg-white dark:bg-[#111C27] border-b border-[#E2E8F0] dark:border-[#1E2F40] px-6 py-4 space-y-3"
            >
              <div className="flex flex-col gap-2.5 text-sm font-medium">
                <a href="#product" onClick={() => setMobileMenuOpen(false)} className="py-1">Product</a>
                <a href="#features" onClick={() => setMobileMenuOpen(false)} className="py-1">Features</a>
                <a href="#solutions" onClick={() => setMobileMenuOpen(false)} className="py-1">Solutions</a>
                <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="py-1">Pricing</a>
                <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="py-1">FAQ</a>
              </div>
              <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E2F40] flex items-center gap-3">
                <Button variant="secondary" size="sm" className="flex-1" onClick={() => navigate('/auth/sign-in')}>
                  Sign In
                </Button>
                <Button size="sm" className="flex-1" onClick={() => navigate('/onboarding')}>
                  Get Started
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main>
        {/* Hero Section */}
        <section id="product" className="pt-16 pb-20 lg:pt-24 lg:pb-28">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-3xl">
              <p className="text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9] tracking-wide mb-4">
                VIRELEO Assist · Intelligent Support. Smarter Sales.
              </p>
              <h1
                className="font-display font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7] leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.5rem)', textWrap: 'balance' }}
              >
                Transform Every Conversation Into an Opportunity
              </h1>
              <p className="mt-5 text-base lg:text-lg text-[#64748B] dark:text-[#94A3B8] max-w-2xl leading-relaxed">
                Unify automated knowledge-base support, seamless human agent handoff, and structured sales lead capture in a single operational workspace.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button size="lg" onClick={() => navigate('/dashboard')}>
                  Open Interactive Workspace
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button variant="secondary" size="lg" onClick={() => navigate('/demo-store')}>
                  Test Storefront Widget
                </Button>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-2 px-3 h-11 text-xs font-medium text-[#64748B] dark:text-[#94A3B8] hover:text-[#123047] dark:hover:text-white transition-colors cursor-pointer"
                >
                  {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  {theme === 'light' ? 'Dark appearance' : 'Light appearance'}
                </button>
              </div>
            </div>

            {/* Dominant Visual Anchor: Interactive Dashboard + Animated Chatbot Demo */}
            <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Interactive Workspace Preview */}
              <Surface className="lg:col-span-7 flex flex-col overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#E2E8F0] dark:border-[#1E2F40] flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC] dark:bg-[#0F1924]">
                  <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    <span className="font-semibold text-[#123047] dark:text-[#EDF2F7]">Kestrel Apparel Co.</span>
                    <span aria-hidden="true">·</span>
                    <span>Interactive Workspace Preview</span>
                  </div>
                  <div className="flex items-center gap-1 p-0.5 bg-[#E2E8F0]/60 dark:bg-[#162433] rounded-md">
                    {([
                      { id: 'inbox', label: 'Inbox', icon: Inbox },
                      { id: 'crm', label: 'Pipeline', icon: Kanban },
                      { id: 'knowledge', label: 'Knowledge', icon: BookOpen },
                    ] as const).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setPreviewTab(tab.id)}
                        className={cn(
                          'inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap',
                          previewTab === tab.id
                            ? 'bg-white dark:bg-[#111C27] text-[#123047] dark:text-white shadow-xs'
                            : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#123047] dark:hover:text-white'
                        )}
                      >
                        <tab.icon className="w-3.5 h-3.5" />
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  {previewTab === 'inbox' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] dark:border-[#1E2F40]">
                        <div>
                          <p className="text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
                            Hannah Lindholm · Nordic Hospitality Group
                          </p>
                          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                            Wholesale order inquiry for 60 wool coats · Assigned to Elena Rostova
                          </p>
                        </div>
                        <span className="text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9] font-mono tabular-nums">
                          $18,500 est.
                        </span>
                      </div>

                      <div className="space-y-3 text-sm">
                        <div className="p-3.5 rounded-md bg-[#F8FAFC] dark:bg-[#162433] border border-[#E2E8F0] dark:border-[#1E2F40]">
                          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mb-1">Customer · 10:14 AM</p>
                          <p>Do you offer tiered wholesale pricing and Net-30 invoicing for 60 wool coats?</p>
                        </div>
                        <div className="p-3.5 rounded-md bg-[#087E8B]/8 dark:bg-[#0D9AA9]/10 border border-[#087E8B]/20 dark:border-[#0D9AA9]/25">
                          <p className="text-xs text-[#087E8B] dark:text-[#0D9AA9] font-medium mb-1">
                            AI Assistant (Simulated) · Cited: Wholesale Catalog 2026
                          </p>
                          <p>
                            Wholesale accounts start at 25 units per style with 15%–30% volume tiers. Because Net-30 terms require trade review, I have routed this conversation to our partnerships desk.
                          </p>
                        </div>
                        <div className="p-3.5 rounded-md bg-[#123047] text-white dark:bg-[#1A354E]">
                          <p className="text-xs text-white/70 mb-1">Elena Rostova · Human Specialist · 10:16 AM</p>
                          <p>
                            Hi Hannah — confirmed we support split deliveries and Net-30 billing for hospitality groups. Sending the sizing run now.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {previewTab === 'crm' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
                          Active Sales Pipeline (Synthetic Demo Data)
                        </p>
                        <span className="text-xs font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                          7 leads · $88,500 open
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { stage: 'New', company: 'Meridian Architecture', contact: 'Daniel Okafor', amount: '$7,400' },
                          { stage: 'Qualified', company: 'Nordic Hospitality', contact: 'Hannah Lindholm', amount: '$18,500' },
                          { stage: 'Converted', company: 'Sora Executive', contact: 'Kenji Takahashi', amount: '$12,200' },
                        ].map((card) => (
                          <div
                            key={card.company}
                            className="p-3.5 rounded-md bg-[#F8FAFC] dark:bg-[#162433] border border-[#E2E8F0] dark:border-[#1E2F40]"
                          >
                            <p className="text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9]">{card.stage}</p>
                            <p className="mt-1.5 text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">{card.company}</p>
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{card.contact}</p>
                            <p className="mt-3 text-sm font-mono tabular-nums font-medium text-[#2D3741] dark:text-[#CBD5E1]">
                              {card.amount}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {previewTab === 'knowledge' && (
                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-[#123047] dark:text-[#EDF2F7]">
                        Indexed Knowledge Sources
                      </p>
                      <div className="divide-y divide-[#E2E8F0] dark:divide-[#1E2F40] border-t border-b border-[#E2E8F0] dark:border-[#1E2F40]">
                        {knowledgeSources.slice(0, 4).map((src) => (
                          <div key={src.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                            <div className="min-w-0">
                              <p className="font-medium text-[#123047] dark:text-[#EDF2F7] truncate">{src.title}</p>
                              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                                {src.type.toUpperCase()} · {src.category} · {src.chunkCount} chunks
                              </p>
                            </div>
                            <span className="text-xs font-mono tabular-nums text-[#16A34A] dark:text-[#22C55E] shrink-0">
                              Active
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-6 pt-4 border-t border-[#E2E8F0] dark:border-[#1E2F40] flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
                    <span>All views share synchronized client state in this frontend demo.</span>
                    <Link
                      to="/dashboard"
                      className="font-medium text-[#087E8B] dark:text-[#0D9AA9] hover:underline whitespace-nowrap"
                    >
                      Launch full workspace →
                    </Link>
                  </div>
                </div>
              </Surface>

              {/* Animated Interactive Chatbot Demo */}
              <Surface className="lg:col-span-5 flex flex-col overflow-hidden">
                <div className="px-5 py-3.5 bg-[#123047] dark:bg-[#162433] text-white flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">Live Assistant Preview</p>
                    <p className="text-xs text-white/70">Simulated FAQ matching · Transparent fallback</p>
                  </div>
                  <MessageSquare className="w-4 h-4 text-[#0D9AA9]" aria-hidden="true" />
                </div>

                <div className="p-4 flex-1 max-h-[300px] overflow-y-auto space-y-3 bg-[#F8FAFC] dark:bg-[#0D1721]">
                  {demoMessages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.16 }}
                      className={cn(
                        'max-w-[90%] p-3 rounded-md text-xs leading-relaxed',
                        msg.sender === 'customer'
                          ? 'ml-auto bg-[#123047] text-white dark:bg-[#0D9AA9] dark:text-[#07131B]'
                          : 'bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] text-[#2D3741] dark:text-[#EDF2F7]'
                      )}
                    >
                      <p>{msg.text}</p>
                      {msg.citation && (
                        <p className="mt-2 pt-1.5 border-t border-[#E2E8F0] dark:border-[#1E2F40] text-[11px] text-[#087E8B] dark:text-[#0D9AA9]">
                          Source: {msg.citation}
                        </p>
                      )}
                      {msg.isFallback && (
                        <p className="mt-2 pt-1.5 border-t border-[#E2E8F0] dark:border-[#1E2F40] text-[11px] text-[#D97706] dark:text-[#F59E0B]">
                          Transparent fallback · Escalation ready
                        </p>
                      )}
                    </motion.div>
                  ))}
                  {demoTyping && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] text-xs text-[#64748B]">
                      <span>Searching published FAQs</span>
                      <span className="animate-pulse">...</span>
                    </div>
                  )}
                </div>

                <div className="p-4 border-t border-[#E2E8F0] dark:border-[#1E2F40] bg-white dark:bg-[#111C27] space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {HERO_QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendDemoPrompt(q)}
                        className="text-[11px] px-2.5 py-1 rounded border border-[#E2E8F0] dark:border-[#1E2F40] text-[#2D3741] dark:text-[#CBD5E1] hover:border-[#087E8B] dark:hover:border-[#0D9AA9] transition-colors cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendDemoPrompt(demoInput);
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      value={demoInput}
                      onChange={(e) => setDemoInput(e.target.value)}
                      placeholder="Try asking about shipping, sizing, or returns..."
                      className="flex-1 h-9 px-3 text-xs rounded-md bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] text-[#2D3741] dark:text-[#EDF2F7] focus:border-[#087E8B] focus:outline-none"
                    />
                    <Button type="submit" size="sm" aria-label="Send demo message">
                      <Send className="w-3.5 h-3.5" />
                    </Button>
                  </form>
                </div>
              </Surface>
            </div>
          </div>
        </section>

        {/* Core Platform Capabilities — Asymmetric Bento Grid */}
        <section id="features" className="py-20 bg-white dark:bg-[#0E1822] border-y border-[#E2E8F0] dark:border-[#1E2F40]">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
                One operational architecture for support resolution and revenue capture
              </h2>
              <p className="mt-3 text-sm lg:text-base text-[#64748B] dark:text-[#94A3B8]">
                Built for teams that require cited automated answers, verifiable human escalation, and structured CRM accountability.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Feature 1: Support Automation + Interactive Handoff */}
              <div className="lg:col-span-7 p-6 lg:p-8 rounded-lg bg-[#F8FAFC] dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9]">
                    01. Customer Support Automation & Human Handoff
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[#123047] dark:text-[#EDF2F7]">
                    Clear boundaries between automated answers and human judgment
                  </h3>
                  <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                    Every reply indicates whether it was drafted from indexed knowledge or written by a specialist. Step through the handoff lifecycle below.
                  </p>
                </div>

                <div className="mt-6">
                  <div className="inline-flex items-center gap-1 p-1 bg-white dark:bg-[#0B131B] border border-[#E2E8F0] dark:border-[#1E2F40] rounded-md mb-4">
                    {([
                      { id: 'ai', label: '1. Cited Answer' },
                      { id: 'fallback', label: '2. Fallback Detected' },
                      { id: 'human', label: '3. Agent Takeover' },
                    ] as const).map((step) => (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => setHandoffStage(step.id)}
                        className={cn(
                          'px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap',
                          handoffStage === step.id
                            ? 'bg-[#123047] text-white dark:bg-[#0D9AA9] dark:text-[#07131B]'
                            : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#123047] dark:hover:text-white'
                        )}
                      >
                        {step.label}
                      </button>
                    ))}
                  </div>

                  <div className="p-4 rounded-md bg-white dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] text-sm">
                    {handoffStage === 'ai' && (
                      <div>
                        <p className="text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9]">
                          Automated Response · Grounded in Returns & Exchange Policy
                        </p>
                        <p className="mt-1.5 text-[#2D3741] dark:text-[#CBD5E1]">
                          Unworn garments can be exchanged within 30 days using a complimentary prepaid return label. Source citation is attached directly below the reply.
                        </p>
                      </div>
                    )}
                    {handoffStage === 'fallback' && (
                      <div>
                        <p className="text-xs font-medium text-[#D97706] dark:text-[#F59E0B]">
                          Transparent Fallback · Unverified Policy Question
                        </p>
                        <p className="mt-1.5 text-[#2D3741] dark:text-[#CBD5E1]">
                          Visitor asked for custom split-shipment Net-30 terms not present in the knowledge base. VIRELEO avoids guessing, flags the thread as Waiting, and notifies the desk.
                        </p>
                      </div>
                    )}
                    {handoffStage === 'human' && (
                      <div>
                        <p className="text-xs font-medium text-[#16A34A] dark:text-[#22C55E]">
                          Human Takeover · Full Transcript & Internal Notes
                        </p>
                        <p className="mt-1.5 text-[#2D3741] dark:text-[#CBD5E1]">
                          Elena Rostova opens the thread in the three-panel inbox, reviews the attached wholesale lead record, adds a private internal note, and sends an approved response.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Feature 2: Knowledge Base */}
              <div className="lg:col-span-5 p-6 lg:p-8 rounded-lg bg-[#F8FAFC] dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9]">
                    02. Knowledge Base Management
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[#123047] dark:text-[#EDF2F7]">
                    Govern every source the assistant references
                  </h3>
                  <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                    Maintain FAQs, structured policy articles, uploaded PDF/TXT documents, and website URLs with active/inactive controls and chunk inspection.
                  </p>
                </div>
                <div className="mt-6 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between py-2 border-b border-[#E2E8F0] dark:border-[#1E2F40]">
                    <span className="font-medium text-[#123047] dark:text-[#EDF2F7]">Shipping & Delivery Timelines</span>
                    <span className="font-mono text-[#64748B] dark:text-[#94A3B8]">FAQ · 4 chunks</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[#E2E8F0] dark:border-[#1E2F40]">
                    <span className="font-medium text-[#123047] dark:text-[#EDF2F7]">Wholesale Catalog 2026</span>
                    <span className="font-mono text-[#64748B] dark:text-[#94A3B8]">PDF · 18 chunks</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="font-medium text-[#123047] dark:text-[#EDF2F7]">Garment Care Guide</span>
                    <span className="font-mono text-[#64748B] dark:text-[#94A3B8]">URL · 7 chunks</span>
                  </div>
                </div>
              </div>

              {/* Feature 3: Lead Management CRM */}
              <div className="lg:col-span-5 p-6 lg:p-8 rounded-lg bg-[#F8FAFC] dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40]">
                <p className="text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9]">
                  03. Lead Management CRM
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#123047] dark:text-[#EDF2F7]">
                  Convert high-intent chat inquiries into pipeline
                </h3>
                <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                  Capture buyer details inside the widget and manage prospects across Kanban stages and sortable data tables with direct links back to the originating conversation.
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded bg-white dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40]">
                    <p className="text-[#64748B] dark:text-[#94A3B8]">Pipeline Views</p>
                    <p className="mt-1 font-semibold text-[#123047] dark:text-[#EDF2F7]">Drag-and-Drop Kanban + Table</p>
                  </div>
                  <div className="p-3 rounded bg-white dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40]">
                    <p className="text-[#64748B] dark:text-[#94A3B8]">Data Portability</p>
                    <p className="mt-1 font-semibold text-[#123047] dark:text-[#EDF2F7]">One-Click CSV Export</p>
                  </div>
                </div>
              </div>

              {/* Feature 4: How It Works */}
              <div className="lg:col-span-7 p-6 lg:p-8 rounded-lg bg-[#123047] text-white dark:bg-[#111C27] dark:border dark:border-[#1E2F40]">
                <p className="text-xs font-medium text-[#0D9AA9]">How VIRELEO Assist Works</p>
                <h3 className="mt-2 font-display text-xl font-semibold">
                  From workspace setup to live storefront deployment in four steps
                </h3>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {[
                    {
                      num: '01',
                      title: 'Structure Knowledge',
                      body: 'Publish FAQs, policy guides, and product catalogs into your workspace.',
                    },
                    {
                      num: '02',
                      title: 'Configure Assistant',
                      body: 'Set greeting copy, brand color, allowed domains, and human handoff triggers.',
                    },
                    {
                      num: '03',
                      title: 'Resolve & Convert',
                      body: 'Monitor automated resolutions, take over escalations, and track CRM stages.',
                    },
                  ].map((step) => (
                    <div key={step.num}>
                      <span className="font-mono text-xs text-[#0D9AA9]">{step.num}</span>
                      <h4 className="mt-1.5 text-sm font-semibold text-white">{step.title}</h4>
                      <p className="mt-1 text-xs text-white/75 leading-relaxed">{step.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Business Use Cases */}
        <section id="solutions" className="py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
                  Designed for operational teams across industries
                </h2>
                <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8]">
                  Adapt knowledge sources, escalation triggers, and lead qualification fields to match your commercial workflow.
                </p>
              </div>
              <Link
                to="/demo-store"
                className="text-sm font-medium text-[#087E8B] dark:text-[#0D9AA9] hover:underline whitespace-nowrap"
              >
                Inspect live retail storefront demo →
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  title: 'Direct-to-Consumer Retail',
                  desc: 'Answer delivery, sizing, and exchange inquiries instantly while capturing wholesale and corporate gifting leads.',
                },
                {
                  title: 'B2B SaaS Operations',
                  desc: 'Deflect repetitive onboarding questions using technical documentation and route enterprise pricing requests to sales.',
                },
                {
                  title: 'Professional Services',
                  desc: 'Qualify inbound project inquiries after hours, collect contact details, and schedule consultations with context.',
                },
                {
                  title: 'Multi-Location Clinics',
                  desc: 'Provide verified office hours, intake preparation instructions, and structured handoffs for patient coordinators.',
                },
              ].map((item, i) => (
                <Surface key={item.title} className="p-6">
                  <span className="font-mono text-xs text-[#087E8B] dark:text-[#0D9AA9]">0{i + 1}</span>
                  <h3 className="mt-3 font-display text-base font-semibold text-[#123047] dark:text-[#EDF2F7]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                    {item.desc}
                  </p>
                </Surface>
              ))}
            </div>
          </div>
        </section>

        {/* Demo Pricing Plans */}
        <section id="pricing" className="py-20 bg-white dark:bg-[#0E1822] border-y border-[#E2E8F0] dark:border-[#1E2F40]">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <p className="text-xs font-medium text-[#087E8B] dark:text-[#0D9AA9]">
                  Demo Pricing Plans · Simulated Billing Interface
                </p>
                <h2 className="mt-2 font-display text-2xl lg:text-3xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
                  Predictable workspace tiers with clear usage limits
                </h2>
              </div>

              <div className="inline-flex items-center p-1 rounded-md bg-[#F1F6F8] dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] self-start">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={cn(
                    'px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap',
                    billingCycle === 'monthly'
                      ? 'bg-white dark:bg-[#162433] text-[#123047] dark:text-white shadow-xs'
                      : 'text-[#64748B] dark:text-[#94A3B8]'
                  )}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={cn(
                    'px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap',
                    billingCycle === 'annual'
                      ? 'bg-white dark:bg-[#162433] text-[#123047] dark:text-white shadow-xs'
                      : 'text-[#64748B] dark:text-[#94A3B8]'
                  )}
                >
                  Annual (Save 20%)
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
              {DEMO_PLANS.map((plan) => {
                const price = billingCycle === 'monthly' ? plan.priceMonthly : plan.priceAnnual;
                return (
                  <div
                    key={plan.name}
                    className={cn(
                      'p-7 rounded-lg border flex flex-col justify-between',
                      plan.featured
                        ? 'bg-[#123047] text-white border-[#123047] dark:bg-[#142536] dark:border-[#0D9AA9]/50'
                        : 'bg-[#F8FAFC] dark:bg-[#111C27] border-[#E2E8F0] dark:border-[#1E2F40]'
                    )}
                  >
                    <div>
                      <p
                        className={cn(
                          'text-xs font-medium',
                          plan.featured ? 'text-[#0D9AA9]' : 'text-[#087E8B] dark:text-[#0D9AA9]'
                        )}
                      >
                        {plan.audience}
                      </p>
                      <h3
                        className={cn(
                          'mt-1 font-display text-xl font-bold',
                          plan.featured ? 'text-white' : 'text-[#123047] dark:text-[#EDF2F7]'
                        )}
                      >
                        {plan.name}
                      </h3>
                      <div className="mt-4 flex items-baseline gap-1.5">
                        <span className="font-mono text-3xl font-bold tabular-nums">${price}</span>
                        <span className={cn('text-xs', plan.featured ? 'text-white/70' : 'text-[#64748B] dark:text-[#94A3B8]')}>
                          / workspace / month (demo)
                        </span>
                      </div>
                      <p
                        className={cn(
                          'mt-3 text-sm leading-relaxed',
                          plan.featured ? 'text-white/80' : 'text-[#64748B] dark:text-[#94A3B8]'
                        )}
                      >
                        {plan.description}
                      </p>

                      <ul className="mt-6 space-y-2.5 text-sm">
                        {plan.limits.map((limit) => (
                          <li key={limit} className="flex items-start gap-2.5">
                            <Check
                              className={cn(
                                'w-4 h-4 mt-0.5 shrink-0',
                                plan.featured ? 'text-[#0D9AA9]' : 'text-[#087E8B] dark:text-[#0D9AA9]'
                              )}
                            />
                            <span className={plan.featured ? 'text-white/90' : 'text-[#2D3741] dark:text-[#CBD5E1]'}>
                              {limit}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8">
                      <Button
                        variant={plan.featured ? 'teal' : 'secondary'}
                        className="w-full"
                        onClick={() => navigate('/onboarding')}
                      >
                        Start {plan.name} Demo
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-20">
          <div className="max-w-3xl mx-auto px-6">
            <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
              Frequently asked questions
            </h2>
            <div className="mt-8 divide-y divide-[#E2E8F0] dark:divide-[#1E2F40] border-y border-[#E2E8F0] dark:border-[#1E2F40]">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.q} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left py-1 cursor-pointer"
                    >
                      <span className="font-display text-sm lg:text-base font-semibold text-[#123047] dark:text-[#EDF2F7]">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={cn(
                          'w-4 h-4 text-[#64748B] shrink-0 transition-transform duration-150',
                          isOpen && 'rotate-180'
                        )}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.16 }}
                          className="overflow-hidden"
                        >
                          <p className="pt-2.5 pb-1 text-sm text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="pb-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="p-8 lg:p-12 rounded-lg bg-[#123047] dark:bg-[#111C27] border border-[#123047] dark:border-[#1E2F40] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight">
                  Inspect the complete VIRELEO Assist platform
                </h2>
                <p className="mt-2.5 text-sm lg:text-base text-white/75">
                  Walk through four-step onboarding, manage live conversations in the inbox, customize the widget, or test the customer storefront.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button variant="teal" size="lg" onClick={() => navigate('/onboarding')}>
                  Configure Workspace
                </Button>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="h-11 px-5 rounded-md text-sm font-medium border border-white/25 text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Jump to Dashboard
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Professional Footer */}
      <footer className="border-t border-[#E2E8F0] dark:border-[#1E2F40] bg-white dark:bg-[#0B131B] py-12">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
          <div className="space-y-3">
            <BrandLogo showProduct />
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
              Intelligent Support. Smarter Sales. Enterprise frontend demonstration built for future Supabase and RAG integration.
            </p>
          </div>
          <div>
            <p className="font-display text-xs font-semibold text-[#123047] dark:text-[#EDF2F7] mb-3">Platform</p>
            <ul className="space-y-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
              <li><Link to="/dashboard" className="hover:text-[#087E8B]">Workspace Overview</Link></li>
              <li><Link to="/dashboard/inbox" className="hover:text-[#087E8B]">Conversation Inbox</Link></li>
              <li><Link to="/dashboard/chatbot" className="hover:text-[#087E8B]">AI Chatbot Studio</Link></li>
              <li><Link to="/dashboard/leads" className="hover:text-[#087E8B]">Lead Management CRM</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-display text-xs font-semibold text-[#123047] dark:text-[#EDF2F7] mb-3">Interactive Flows</p>
            <ul className="space-y-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
              <li><Link to="/onboarding" className="hover:text-[#087E8B]">4-Step Workspace Onboarding</Link></li>
              <li><Link to="/demo-store" className="hover:text-[#087E8B]">Kestrel Storefront Widget Demo</Link></li>
              <li><Link to="/dashboard/platform" className="hover:text-[#087E8B]">Platform Administration</Link></li>
              <li><Link to="/dashboard/docs" className="hover:text-[#087E8B]">Documentation & Architecture</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-display text-xs font-semibold text-[#123047] dark:text-[#EDF2F7] mb-3">Account (Simulated)</p>
            <ul className="space-y-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
              <li><Link to="/auth/sign-in" className="hover:text-[#087E8B]">Sign In</Link></li>
              <li><Link to="/auth/sign-up" className="hover:text-[#087E8B]">Create Account</Link></li>
              <li><Link to="/auth/forgot-password" className="hover:text-[#087E8B]">Forgot Password</Link></li>
              <li><Link to="/auth/verify-email" className="hover:text-[#087E8B]">Email Verification</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-[1200px] mx-auto px-6 mt-10 pt-6 border-t border-[#E2E8F0] dark:border-[#1E2F40] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B] dark:text-[#94A3B8]">
          <p>© {new Date().getFullYear()} VIRELEO Assist. Synthetic frontend demonstration workspace.</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#087E8B]" />
              WCAG 2.2 AA Contrast
            </span>
            <span className="inline-flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-[#087E8B]" />
              Simulated Auth Mode
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
