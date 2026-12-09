# VIRELEO Assist — Intelligent Support. Smarter Sales.

Frontend SaaS platform for AI-powered customer support automation, knowledge base grounding, unified agent inbox, and sales lead CRM.

## Scope (Phase 1 — Complete Frontend & UI/UX)
- **Public Marketing Site (`/`)**: Responsive navigation, interactive dashboard preview, animated FAQ chatbot demo, human handoff walkthrough, business use cases, demo pricing plans, FAQ accordion.
- **Simulated Auth Suite (`/auth/*`)**: Sign In, Create Account, Forgot Password, Reset Password, and Email Verification in a split-screen layout with `react-hook-form` + `zod` validation.
- **Workspace Onboarding (`/onboarding`)**: 4-step configuration stepper (Business Info, Knowledge Setup, Chatbot Styling, Live Preview & Embed Snippet).
- **Enterprise Workspace Shell (`/dashboard/*`)**:
  - Collapsible sidebar, workspace switcher, `Ctrl+K` command palette, notification center, Light/Dark mode switcher, and simulated role switcher (`Workspace Owner`, `Support Agent`, `Platform Admin`, `Visitor` restriction).
  - **Overview**: Derived KPIs, Recharts conversation activity, resolution breakdown, lead conversion funnel, recent threads, activity log, and workspace setup checklist.
  - **Conversation Inbox**: Intercom-inspired 3-panel inbox (responsive single-panel mobile flow) with AI vs. Human message distinction, source citations, private internal notes, status/agent routing, and lead conversion.
  - **AI Chatbot Studio**: Split-panel editor with real-time desktop/mobile & light/dark preview, simulated FAQ testing, fallback/handoff settings, allowed origins, and copyable script snippet.
  - **Knowledge Base**: FAQ, Article, simulated PDF/TXT upload, and URL import with active/inactive toggles, simulated chunking/indexing state, preview drawer, and error state preview.
  - **Lead Management CRM**: Drag-and-drop Kanban board + TanStack Table view, lead creation form, slide-over details drawer with notes and conversation links, and CSV export.
  - **Analytics**: Stripe-inspired date-filtered charts, AI request allocation bar, and CSV report export.
  - **Team, Platform Admin, Settings, Demo Billing, Audit Logs, Help Center & Documentation**.
- **Standalone Storefront Widget Demo (`/demo-store`)**: Fictional minimalist apparel retailer (*Kestrel Apparel*) embedding the live configured VIRELEO Assist widget with simulated FAQ lookup, transparent fallback, lead capture, and live escalation directly into the Dashboard Inbox & CRM.

## Running Locally
```bash
npm install
npm run dev      # Starts on http://localhost:3000
npm run lint     # TypeScript strict check
npm run build    # Production Vite build
npx tsx tests/knowledgeMatcher.test.ts
```

## Phase 2 Backend Integration Plan
Service contracts are defined in `src/services/api.ts`:
1. **Authentication**: Replace `signInDemo` / `signOutDemo` in `src/stores/useAppStore.ts` with Supabase Auth (`signInWithPassword`, `signUp`, `resetPasswordForEmail`) and JWT workspace role claims.
2. **Database & RLS**: Map `workspaces`, `conversations`, `messages`, `leads`, `knowledge_sources`, `chatbot_configs`, and `audit_logs` to Supabase PostgreSQL tables protected by Row-Level Security keyed on `workspace_id`.
3. **AI RAG Pipeline**: Replace `matchSimulatedKnowledge` (`src/lib/utils.ts`) with a server-side embedding + `pgvector` retrieval endpoint returning grounded completions and verified source chunk IDs.
