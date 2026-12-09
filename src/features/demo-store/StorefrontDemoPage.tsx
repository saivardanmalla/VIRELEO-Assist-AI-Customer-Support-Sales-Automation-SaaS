import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  Bot,
  Compass,
  Headphones,
  MessageSquare,
  Send,
  ShieldCheck,
  ShoppingBag,
  UserCheck,
  X,
} from 'lucide-react';
import { Button, Input } from '../../components/ui/Primitives';
import { DEMO_STORE_HERO_IMAGE, DEMO_STORE_PRODUCTS } from '../../data/mockDataset';
import { useAppStore } from '../../stores/useAppStore';
import { cn, formatCurrency, matchSimulatedKnowledge } from '../../lib/utils';

interface WidgetMsg {
  id: string;
  sender: 'customer' | 'ai';
  content: string;
  citation?: string;
  isFallback?: boolean;
}

export function StorefrontDemoPage() {
  const config = useAppStore((s) => s.chatbotConfig);
  const knowledgeSources = useAppStore((s) => s.knowledgeSources);
  const createWidgetConversation = useAppStore((s) => s.createWidgetConversation);
  const pushToast = useAppStore((s) => s.pushToast);

  const [bagCount, setBagCount] = useState(0);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({
    prod_1: 'M',
    prod_2: 'M',
    prod_3: 'S',
  });
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  // Standalone Floating Widget State
  const [widgetOpen, setWidgetOpen] = useState(true);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [showHandoffForm, setShowHandoffForm] = useState(false);
  const [handoffSubmitted, setHandoffSubmitted] = useState(false);
  const [visitorName, setVisitorName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [messages, setMessages] = useState<WidgetMsg[]>([
    {
      id: 'w_welcome',
      sender: 'ai',
      content: config.welcomeMessage,
    },
  ]);

  const sendVisitorQuery = (text: string) => {
    const clean = text.trim();
    if (!clean || typing) return;

    const userMsg: WidgetMsg = {
      id: `u_${Date.now()}`,
      sender: 'customer',
      content: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    const wantsHuman = clean
      .toLowerCase()
      .includes(config.handoffTriggerKeyword.toLowerCase());

    setTimeout(() => {
      if (wantsHuman) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            sender: 'ai',
            content:
              'I can connect you with a human support specialist right away. Please share your name and email below so our team can follow up with your full chat history.',
            isFallback: true,
          },
        ]);
        setShowHandoffForm(true);
      } else {
        const res = matchSimulatedKnowledge(clean, knowledgeSources, config.fallbackMessage);
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            sender: 'ai',
            content: res.reply,
            citation: res.citations[0]?.title,
            isFallback: res.isFallback,
          },
        ]);
      }
      setTyping(false);
    }, 620);
  };

  const handleHandoffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !visitorEmail.includes('@')) {
      pushToast({ type: 'error', title: 'Enter your name and a valid email address' });
      return;
    }

    const firstCustomerMsg =
      messages.find((m) => m.sender === 'customer')?.content ||
      'Storefront assistance request';

    createWidgetConversation({
      customerName: visitorName.trim(),
      customerEmail: visitorEmail.trim(),
      subject: firstCustomerMsg.slice(0, 72),
      initialMessages: messages.map((m) => ({
        sender: m.sender,
        content: m.content,
        isFallback: m.isFallback,
      })),
      createLead: config.leadCaptureEnabled,
    });

    setHandoffSubmitted(true);
    setShowHandoffForm(false);
    setMessages((prev) => [
      ...prev,
      {
        id: `a_hand_${Date.now()}`,
        sender: 'ai',
        content: `Thank you, ${visitorName.trim()}. Your conversation has been escalated to our support inbox and logged in the VIRELEO Assist CRM.`,
      },
    ]);
    pushToast({
      type: 'success',
      title: 'Handoff synced to VIRELEO Inbox',
      description: 'Return to the dashboard to inspect the live escalated thread and captured lead.',
    });
  };

  const renderLauncherIcon = () => {
    if (config.launcherIcon === 'headset') return <Headphones className="w-5 h-5" />;
    if (config.launcherIcon === 'compass') return <Compass className="w-5 h-5" />;
    if (config.launcherIcon === 'assistant') return <Bot className="w-5 h-5" />;
    return <MessageSquare className="w-5 h-5" />;
  };

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#1C242B]">
      {/* Demo Store Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <span className="font-display text-base font-bold tracking-[0.14em] text-[#123047] whitespace-nowrap">
              KESTREL APPAREL
            </span>
            <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#64748B]">
              <a href="#collection" className="hover:text-[#123047]">Collection</a>
              <a href="#policies" className="hover:text-[#123047]">Delivery & Sizing</a>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/dashboard/chatbot"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#087E8B] hover:underline whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to VIRELEO Dashboard
            </Link>
            <button
              type="button"
              onClick={() =>
                pushToast({
                  type: 'info',
                  title: `Demo shopping bag (${bagCount} items)`,
                  description: 'Fictional storefront built to test the VIRELEO Assist widget.',
                })
              }
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-md border border-[#E5E7EB] text-xs font-medium text-[#123047] hover:bg-[#F8FAFC] cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="font-mono tabular-nums">Bag ({bagCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Editorial Hero */}
      <section className="max-w-[1200px] mx-auto px-6 pt-10 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#087E8B] mb-3">
              Fictional Storefront · VIRELEO Widget Live Sandbox
            </p>
            <h1
              className="font-display font-bold tracking-tight text-[#123047] leading-[1.1]"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', textWrap: 'balance' }}
            >
              Architectural Outerwear & Natural Fibers
            </h1>
            <p className="mt-4 text-sm text-[#64748B] leading-relaxed">
              Test the embedded VIRELEO Assist widget in the corner of this page. Ask about delivery timelines, exchange policies, showroom hours, or garment sizing — or ask an unlisted question to test transparent human handoff.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={() => setWidgetOpen(true)}>
                Open Store Assistant
              </Button>
              <a href="#collection">
                <Button variant="secondary">Browse Garments</Button>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-lg overflow-hidden border border-[#E5E7EB] bg-[#ECEAE4] min-h-[280px]">
            {!imgErrors.hero ? (
              <img
                src={DEMO_STORE_HERO_IMAGE}
                alt="Kestrel Apparel minimalist showroom with tailored wool and linen coats"
                referrerPolicy="no-referrer"
                onError={() => setImgErrors((e) => ({ ...e, hero: true }))}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full min-h-[300px] flex items-center justify-center text-sm text-[#64748B]">
                Kestrel Apparel Showroom Collection
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured Collection */}
      <section id="collection" className="max-w-[1200px] mx-auto px-6 pb-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-xl font-bold text-[#123047]">Autumn / Winter Essentials</h2>
            <p className="text-xs text-[#64748B] mt-1">
              Click “Ask about sizing” on any piece to query the embedded assistant directly.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEMO_STORE_PRODUCTS.map((product) => (
            <article
              key={product.id}
              className="bg-white rounded-lg border border-[#E5E7EB] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] bg-[#F3F2EE] overflow-hidden">
                  {!imgErrors[product.id] ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      onError={() => setImgErrors((e) => ({ ...e, [product.id]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-[#64748B]">
                      {product.name}
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-[#64748B]">{product.category}</p>
                      <h3 className="font-display text-base font-semibold text-[#123047] mt-0.5">
                        {product.name}
                      </h3>
                    </div>
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#123047]">
                      {formatCurrency(product.price)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#64748B] leading-relaxed">
                    {product.description}
                  </p>

                  <div className="mt-4 flex items-center gap-1.5">
                    {product.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() =>
                          setSelectedSizes((prev) => ({ ...prev, [product.id]: sz }))
                        }
                        className={cn(
                          'w-8 h-7 text-[11px] font-mono rounded border cursor-pointer transition-colors',
                          selectedSizes[product.id] === sz
                            ? 'bg-[#123047] text-white border-[#123047]'
                            : 'border-[#E5E7EB] text-[#64748B] hover:border-[#123047]'
                        )}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 flex items-center gap-2">
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    setBagCount((c) => c + 1);
                    pushToast({
                      type: 'success',
                      title: `Added ${product.name} (${selectedSizes[product.id]})`,
                    });
                  }}
                >
                  Add to Bag
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setWidgetOpen(true);
                    sendVisitorQuery(`How do your sizes fit for the ${product.name}?`);
                  }}
                >
                  Ask Sizing
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Store Policy Strip */}
      <section id="policies" className="bg-white border-t border-[#E5E7EB] py-12">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-[#64748B]">
          <div>
            <p className="font-semibold text-[#123047] mb-1">Complimentary Delivery</p>
            <p>3–5 business day standard domestic shipping on orders over $150; 2-day courier available.</p>
          </div>
          <div>
            <p className="font-semibold text-[#123047] mb-1">30-Day Size Exchanges</p>
            <p>Free US size exchanges with prepaid return labels on unworn items with original tags.</p>
          </div>
          <div>
            <p className="font-semibold text-[#123047] mb-1">Corporate & Wholesale Orders</p>
            <p>Volume tiers starting at 25 units. Ask the widget to connect with our partnerships desk.</p>
          </div>
        </div>
      </section>

      {/* FLOATING STANDALONE CHATBOT WIDGET */}
      {config.enabled && (
        <div
          className={cn(
            'fixed bottom-5 z-50 flex flex-col gap-3',
            config.position === 'bottom-left' ? 'left-4 sm:left-6 items-start' : 'right-4 sm:right-6 items-end'
          )}
        >
          <AnimatePresence>
            {widgetOpen && (
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="w-[calc(100vw-2rem)] sm:w-[385px] max-h-[78vh] bg-white rounded-lg border border-[#E2E8F0] shadow-2xl overflow-hidden flex flex-col"
                role="dialog"
                aria-label={`${config.botName} chat widget`}
              >
                {/* Widget Header */}
                <div
                  className="px-4 py-3.5 text-white flex items-center justify-between gap-3"
                  style={{ backgroundColor: config.primaryColor }}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{config.botName}</p>
                    <p className="text-[11px] text-white/80 truncate">
                      Simulated FAQ Assistant · Human handoff available
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setWidgetOpen(false)}
                    aria-label="Close chat widget"
                    className="p-1.5 rounded hover:bg-white/15 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Conversation History */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC] min-h-[260px] max-h-[380px]">
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.15 }}
                      className={cn(
                        'p-3 rounded-md text-xs leading-relaxed max-w-[88%]',
                        msg.sender === 'customer'
                          ? 'ml-auto text-white'
                          : 'bg-white border border-[#E2E8F0] text-[#2D3741]'
                      )}
                      style={
                        msg.sender === 'customer'
                          ? { backgroundColor: config.primaryColor }
                          : undefined
                      }
                    >
                      {msg.sender === 'ai' && (
                        <p className="text-[10px] font-medium text-[#087E8B] mb-1 inline-flex items-center gap-1">
                          <Bot className="w-3 h-3" />
                          Simulated AI Response
                        </p>
                      )}
                      <p>{msg.content}</p>
                      {msg.citation && (
                        <p className="mt-2 pt-1.5 border-t border-[#E2E8F0] text-[10px] text-[#64748B] flex items-center gap-1">
                          <BookOpen className="w-3 h-3 text-[#087E8B]" />
                          Source: {msg.citation}
                        </p>
                      )}
                      {msg.isFallback && config.humanHandoffEnabled && !handoffSubmitted && (
                        <div className="mt-2.5 pt-2 border-t border-[#E2E8F0]">
                          <button
                            type="button"
                            onClick={() => setShowHandoffForm(true)}
                            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#087E8B] hover:underline cursor-pointer"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            Request human support specialist →
                          </button>
                        </div>
                      )}
                    </motion.div>
                  ))}

                  {typing && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-white border border-[#E2E8F0] text-xs text-[#64748B]">
                      <span>Looking up store policies</span>
                      <span className="animate-pulse">...</span>
                    </div>
                  )}

                  {/* Optional Lead Capture & Human Handoff Form */}
                  {showHandoffForm && !handoffSubmitted && (
                    <form
                      onSubmit={handleHandoffSubmit}
                      className="p-3.5 rounded-md bg-white border border-[#087E8B]/40 space-y-2.5"
                    >
                      <p className="text-xs font-semibold text-[#123047]">
                        Connect with a human specialist
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        Your transcript will transfer directly to the VIRELEO Assist Inbox.
                      </p>
                      <Input
                        value={visitorName}
                        onChange={(e) => setVisitorName(e.target.value)}
                        placeholder="Your name"
                        className="h-8 text-xs"
                      />
                      <Input
                        type="email"
                        value={visitorEmail}
                        onChange={(e) => setVisitorEmail(e.target.value)}
                        placeholder="Email address"
                        className="h-8 text-xs"
                      />
                      <div className="flex items-center gap-2">
                        <Button type="submit" size="sm" variant="teal" className="flex-1 h-8">
                          Transfer to Agent
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="h-8"
                          onClick={() => setShowHandoffForm(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  )}

                  {/* Starter Suggested Questions */}
                  {messages.length <= 1 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {config.suggestedQuestions.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => sendVisitorQuery(q)}
                          className="px-2.5 py-1.5 rounded bg-white border border-[#E2E8F0] text-[11px] text-[#2D3741] hover:border-[#087E8B] transition-colors text-left cursor-pointer"
                        >
                          {q}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => sendVisitorQuery('Can I order bespoke dyed jackets for a film crew?')}
                        className="px-2.5 py-1.5 rounded bg-white border border-dashed border-[#CBD5E1] text-[11px] text-[#64748B] hover:border-[#D97706] text-left cursor-pointer"
                      >
                        Test unknown question (Fallback)
                      </button>
                    </div>
                  )}
                </div>

                {/* Input + Privacy Notice */}
                <div className="p-3 bg-white border-t border-[#E2E8F0] space-y-2">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendVisitorQuery(input);
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask about delivery, returns, sizing..."
                      className="flex-1 h-9 px-3 text-xs rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[#2D3741] focus:border-[#087E8B] focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Send message"
                      className="h-9 w-9 rounded-md text-white flex items-center justify-center shrink-0 cursor-pointer"
                      style={{ backgroundColor: config.primaryColor }}
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                  <div className="flex items-center justify-between text-[10px] text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-[#087E8B]" />
                      Demo privacy notice: Data stays in local session
                    </span>
                    {config.humanHandoffEnabled && !handoffSubmitted && (
                      <button
                        type="button"
                        onClick={() => setShowHandoffForm(true)}
                        className="font-medium text-[#087E8B] hover:underline cursor-pointer"
                      >
                        Human support
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Floating Launcher */}
          <button
            type="button"
            onClick={() => setWidgetOpen((v) => !v)}
            aria-label={widgetOpen ? 'Minimize chat widget' : 'Open chat widget'}
            className="w-13 h-13 rounded-full text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
            style={{ backgroundColor: config.primaryColor }}
          >
            {widgetOpen ? <X className="w-5 h-5" /> : renderLauncherIcon()}
          </button>
        </div>
      )}
    </div>
  );
}
