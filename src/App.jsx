import React, { lazy, Suspense, useState } from 'react';
import { useApp } from './context/AppContext.jsx';
import Navbar from './components/layout/Navbar.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import MobileNav from './components/layout/MobileNav.jsx';
import SetupWizardModal from './components/common/SetupWizardModal.jsx';
import { useAuth } from './context/AuthContext.jsx';

const LandingPage = lazy(() => import('./pages/LandingPage.jsx'));
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'));
const AppliancesPage = lazy(() => import('./pages/AppliancesPage.jsx'));
const CalculatorPage = lazy(() => import('./pages/CalculatorPage.jsx'));
const BillPredictorPage = lazy(() => import('./pages/BillPredictorPage.jsx'));
const RoommatesPage = lazy(() => import('./pages/RoommatesPage.jsx'));
const BudgetPage = lazy(() => import('./pages/BudgetPage.jsx'));
const ReportsPage = lazy(() => import('./pages/ReportsPage.jsx'));
const HistoryPage = lazy(() => import('./pages/HistoryPage.jsx'));
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));

function PageLoading() {
  return (
    <div className="min-h-40 flex items-center justify-center" role="status" aria-live="polite">
      <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  const { currentPage, showSetupWizard, setShowSetupWizard, loading, loadError, refreshData } = useApp();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const privatePages = new Set([
    'dashboard', 'appliances', 'calculator', 'predictor', 'roommates',
    'budget', 'reports', 'history', 'settings'
  ]);
  const visiblePage = privatePages.has(currentPage) && !isAuthenticated ? 'login' : currentPage;

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Initializing Smart PG...
          </p>
        </div>
      </div>
    );
  }

  if (loadError && isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
        <div className="max-w-md text-center">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Could not load your room data</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{loadError}</p>
          <button
            type="button"
            onClick={refreshData}
            className="mt-5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Render Page Content
  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'appliances':
        return <AppliancesPage />;
      case 'calculator':
        return <CalculatorPage />;
      case 'predictor':
        return <BillPredictorPage />;
      case 'roommates':
        return <RoommatesPage />;
      case 'budget':
        return <BudgetPage />;
      case 'reports':
        return <ReportsPage />;
      case 'history':
        return <HistoryPage />;
      case 'settings':
        return <SettingsPage />;
      case 'login':
        return <LoginPage />;
      default:
        return <DashboardPage />;
    }
  };

  // If landing page, render full width without sidebar
  if (visiblePage === 'landing') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar onToggleMobileNav={() => setMobileNavOpen(!mobileNavOpen)} />
        <main className="flex-1">
          <Suspense fallback={<PageLoading />}>
            <LandingPage />
          </Suspense>
        </main>
        <SetupWizardModal
          isOpen={showSetupWizard}
          onClose={() => setShowSetupWizard(false)}
        />
        <MobileNav
          isOpen={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* Top Navigation */}
      <Navbar onToggleMobileNav={() => setMobileNavOpen(!mobileNavOpen)} />

      {/* Main Workspace Body with Fixed Sidebar + Scrollable View */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Desktop Sidebar (hidden on mobile) */}
        <div className="hidden lg:block shrink-0 sticky top-16 h-[calc(100vh-4rem)]">
          <Sidebar />
        </div>

        {/* Dynamic Page Viewport */}
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 pb-20 lg:pb-8">
          <Suspense fallback={<PageLoading />}>
            {visiblePage === 'login' ? <LoginPage /> : renderCurrentPage()}
          </Suspense>
        </main>
      </div>

      {/* Mobile Nav Drawer & Floating Tabs */}
      <MobileNav
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />

      {/* Onboarding Wizard Modal */}
      <SetupWizardModal
        isOpen={showSetupWizard}
        onClose={() => setShowSetupWizard(false)}
      />
    </div>
  );
}
