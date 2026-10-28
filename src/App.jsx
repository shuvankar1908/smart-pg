import React, { useState } from 'react';
import { useApp } from './context/AppContext.jsx';
import Navbar from './components/layout/Navbar.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import MobileNav from './components/layout/MobileNav.jsx';
import SetupWizardModal from './components/common/SetupWizardModal.jsx';

// Pages
import LandingPage from './pages/LandingPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import AppliancesPage from './pages/AppliancesPage.jsx';
import CalculatorPage from './pages/CalculatorPage.jsx';
import BillPredictorPage from './pages/BillPredictorPage.jsx';
import RoommatesPage from './pages/RoommatesPage.jsx';
import BudgetPage from './pages/BudgetPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';

export default function App() {
  const { currentPage, showSetupWizard, setShowSetupWizard, loading } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  if (loading) {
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
  if (currentPage === 'landing') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar onToggleMobileNav={() => setMobileNavOpen(!mobileNavOpen)} />
        <main className="flex-1">
          <LandingPage />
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
          {renderCurrentPage()}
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
