import React, { useState } from 'react';
import { SalonProvider, useSalon } from './context/SalonContext';
import { LegalDocKey, Locale, PackageId } from './config/salonosConfig';
import { SalonOSNavbar } from './components/salonos/SalonOSNavbar';
import { HeroSection } from './components/salonos/HeroMockupComposition';
import { PromoVideoSection } from './components/salonos/PromoVideoSection';
import { ProductOverviewSection } from './components/salonos/ProductOverviewSection';
import { AIAgentEcosystemSection } from './components/salonos/AIAgentEcosystemSection';
import { PricingSection } from './components/salonos/PricingSection';
import { ComparisonTableSection } from './components/salonos/ComparisonTableSection';
import { ProcessAndWhySection } from './components/salonos/ProcessAndWhySection';
import { MonthlyServicesSection } from './components/salonos/MonthlyServicesSection';
import { FAQSection } from './components/salonos/FAQSection';
import { FinalCTASection } from './components/salonos/FinalCTASection';
import { SalonOSFooter } from './components/salonos/SalonOSFooter';
import { DemoRequestModal } from './components/salonos/DemoRequestModal';
import { LegalModal } from './components/salonos/LegalModal';
import { LoginScreen } from './components/auth/LoginScreen';
import { SalonHomepage } from './components/home/SalonHomepage';
import { AppShell } from './components/layout/AppShell';
import { AdminDashboard } from './components/dashboard/AdminDashboard';
import { ProDashboard } from './components/dashboard/ProDashboard';
import { BookingsModule } from './components/booking/BookingsModule';
import { BookingModal } from './components/booking/BookingModal';
import { ProfessionalsModule } from './components/professionals/ProfessionalsModule';
import { CustomersModule } from './components/customers/CustomersModule';
import { ServicesModule } from './components/services/ServicesModule';
import { InventoryModule } from './components/inventory/InventoryModule';
import { CashflowModule } from './components/cashflow/CashflowModule';
import { AutomationsModule } from './components/automations/AutomationsModule';
import { GrowthStudioModule } from './components/growth/GrowthStudioModule';
import { AIAssistantDrawer, AIAssistantPage } from './components/assistant/AIAssistant';
import {
  ProAvailabilityView,
  ProProfileView,
  SettingsModule,
} from './components/settings/SettingsModule';

const SalonOSMarketingView: React.FC = () => {
  const { language, setLanguage, enterCrmDemo } = useSalon();
  const locale: Locale = language === 'en' ? 'en' : 'de';
  const [packageModalOpen, setPackageModalOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<PackageId>('professional');
  const [legalDoc, setLegalDoc] = useState<LegalDocKey | null>(null);

  const openPackageInquiry = (pkg: PackageId) => {
    setSelectedPackage(pkg);
    setPackageModalOpen(true);
  };

  return (
    <div id="top" className="min-h-screen text-[#1f1b19] selection:bg-[#dfd5e8] selection:text-[#1f1b19]">
      <SalonOSNavbar
        locale={locale}
        onLocaleChange={(next) => setLanguage(next)}
        onBookDemo={() => enterCrmDemo('dashboard')}
      />

      <main>
        <HeroSection locale={locale} onBookDemo={() => enterCrmDemo('dashboard')} />
        <PromoVideoSection locale={locale} onExploreDemo={() => enterCrmDemo('dashboard')} />
        <ProductOverviewSection locale={locale} />
        <AIAgentEcosystemSection
          locale={locale}
          onSelectPackage={(pkg) => openPackageInquiry(pkg)}
        />
        <PricingSection locale={locale} onSelectPackage={(pkg) => openPackageInquiry(pkg)} />
        <ComparisonTableSection locale={locale} />
        <ProcessAndWhySection locale={locale} />
        <MonthlyServicesSection locale={locale} />
        <FAQSection locale={locale} />
        <FinalCTASection locale={locale} onBookDemo={() => enterCrmDemo('dashboard')} />
      </main>

      <SalonOSFooter locale={locale} onOpenLegal={setLegalDoc} />

      <DemoRequestModal
        open={packageModalOpen}
        locale={locale}
        initialPackage={selectedPackage}
        onClose={() => setPackageModalOpen(false)}
      />

      <LegalModal
        doc={legalDoc}
        locale={locale}
        onClose={() => setLegalDoc(null)}
      />
    </div>
  );
};

const AppRouter: React.FC = () => {
  const {
    appSurface,
    user,
    activeRoute,
    publicScreen,
    previewHome,
    toast,
  } = useSalon();

  // Surface 1: SalonOS Product Landing & Pricing Page (default)
  if (appSurface === 'salonos') {
    return <SalonOSMarketingView />;
  }

  // Surface 2: Public Salon Website (previewed from CRM or logged-out home)
  if (previewHome || (!user && publicScreen === 'home')) {
    return (
      <>
        <SalonHomepage />
        {toast && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] animate-fade-in">
            <div
              className={`px-4 py-2.5 rounded-xl text-xs font-medium shadow-lg border backdrop-blur-md ${
                toast.tone === 'warning'
                  ? 'bg-[#f6ede0]/95 text-[#7a5a2b] border-[#b8986b]/40 dark:bg-[#3a2f20]/95 dark:text-[#ecd1a7]'
                  : toast.tone === 'error'
                  ? 'bg-[#f7e8e8]/95 text-[#8c3d3d] border-[#b85c5c]/40 dark:bg-[#3a2222]/95 dark:text-[#eab0b0]'
                  : 'bg-[#2d2622]/95 text-[#faf6f0] border-white/15 dark:bg-[#efe9df]/95 dark:text-[#1e1a18]'
              }`}
            >
              {toast.message}
            </div>
          </div>
        )}
      </>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  // Surface 3: Full CRM Workspace
  const isAdmin = user.role === 'admin';
  const proId = user.professionalId || 'pro-1';

  const renderContent = () => {
    if (!isAdmin) {
      switch (activeRoute) {
        case 'my_calendar':
          return <BookingsModule key="my-cal" initialTab="calendar" restrictedProId={proId} />;
        case 'my_appointments':
          return <BookingsModule key="my-apt" initialTab="list" restrictedProId={proId} />;
        case 'my_customers':
          return <CustomersModule restrictedProId={proId} />;
        case 'my_availability':
          return <ProAvailabilityView />;
        case 'my_profile':
          return <ProProfileView />;
        default:
          return <ProDashboard />;
      }
    }

    switch (activeRoute) {
      case 'bookings':
        return <BookingsModule key="admin-board" initialTab="board" />;
      case 'calendar':
        return <BookingsModule key="admin-cal" initialTab="calendar" />;
      case 'professionals':
        return <ProfessionalsModule />;
      case 'customers':
        return <CustomersModule />;
      case 'services':
        return <ServicesModule />;
      case 'inventory':
        return <InventoryModule />;
      case 'cashflow':
        return <CashflowModule />;
      case 'automations':
        return <AutomationsModule />;
      case 'growth':
        return <GrowthStudioModule />;
      case 'assistant':
        return <AIAssistantPage />;
      case 'settings':
        return <SettingsModule />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <AppShell>
      {renderContent()}
      <BookingModal />
      {isAdmin && <AIAssistantDrawer />}
    </AppShell>
  );
};

export default function App() {
  return (
    <SalonProvider>
      <AppRouter />
    </SalonProvider>
  );
}
