import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ToastContainer } from './components/ui/Primitives';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { LandingPage } from './features/marketing/LandingPage';
import {
  ForgotPasswordPage,
  ResetPasswordPage,
  SignInPage,
  SignUpPage,
  VerifyEmailPage,
} from './features/auth/AuthPages';
import { OnboardingPage } from './features/onboarding/OnboardingPage';
import { OverviewPage } from './features/overview/OverviewPage';
import { InboxPage } from './features/inbox/InboxPage';
import { ChatbotBuilderPage } from './features/chatbot/ChatbotBuilderPage';
import { KnowledgeBasePage } from './features/knowledge/KnowledgeBasePage';
import { LeadsCrmPage } from './features/crm/LeadsCrmPage';
import { AnalyticsPage } from './features/analytics/AnalyticsPage';
import { PlatformAdminPage, TeamPage } from './features/admin/TeamAndPlatformPages';
import {
  AuditLogsPage,
  BillingPage,
  DocumentationPage,
  HelpCenterPage,
  SettingsPage,
} from './features/settings/SettingsAndSupportPages';
import { StorefrontDemoPage } from './features/demo-store/StorefrontDemoPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Marketing Website */}
          <Route path="/" element={<LandingPage />} />

          {/* Simulated Authentication Suite */}
          <Route path="/auth/sign-in" element={<SignInPage />} />
          <Route path="/auth/sign-up" element={<SignUpPage />} />
          <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
          <Route path="/auth/verify-email" element={<VerifyEmailPage />} />

          {/* Four-Step Workspace Onboarding */}
          <Route path="/onboarding" element={<OnboardingPage />} />

          {/* Fictional Clothing Storefront Widget Sandbox */}
          <Route path="/demo-store" element={<StorefrontDemoPage />} />

          {/* Enterprise Dashboard Application Shell */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="inbox" element={<InboxPage />} />
            <Route path="chatbot" element={<ChatbotBuilderPage />} />
            <Route path="knowledge" element={<KnowledgeBasePage />} />
            <Route path="leads" element={<LeadsCrmPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="team" element={<TeamPage />} />
            <Route path="billing" element={<BillingPage />} />
            <Route path="audit-logs" element={<AuditLogsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="platform" element={<PlatformAdminPage />} />
            <Route path="help" element={<HelpCenterPage />} />
            <Route path="docs" element={<DocumentationPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </MotionConfig>
  );
}
