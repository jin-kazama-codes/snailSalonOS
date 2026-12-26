import React, { useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  Users,
  UserRound,
  Scissors,
  Package,
  Wallet,
  Sparkles,
  Settings,
  Bell,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Clock,
  RefreshCw,
  CheckCheck,
  Plus,
  Globe,
  Bot,
  TrendingUp,
  Layers,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { DEMO_USERS } from '../../data/mockData';
import { NavRoute } from '../../types';
import { Avatar } from '../common/UI';

const ADMIN_NAV: Array<{ id: NavRoute; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'bookings', icon: ClipboardList },
  { id: 'calendar', icon: CalendarDays },
  { id: 'professionals', icon: Users },
  { id: 'customers', icon: UserRound },
  { id: 'services', icon: Scissors },
  { id: 'inventory', icon: Package },
  { id: 'cashflow', icon: Wallet },
  { id: 'automations', icon: Bot },
  { id: 'growth', icon: TrendingUp },
  { id: 'assistant', icon: Sparkles },
  { id: 'settings', icon: Settings },
];

const PRO_NAV: Array<{ id: NavRoute; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'my_dashboard', icon: LayoutDashboard },
  { id: 'my_calendar', icon: CalendarDays },
  { id: 'my_appointments', icon: ClipboardList },
  { id: 'my_customers', icon: UserRound },
  { id: 'my_availability', icon: Clock },
  { id: 'my_profile', icon: Settings },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    login,
    logout,
    activeRoute,
    setActiveRoute,
    t,
    language,
    setLanguage,
    theme,
    toggleTheme,
    data,
    markNotificationRead,
    markAllNotificationsRead,
    setAssistantOpen,
    assistantOpen,
    openNewBookingWithDefaults,
    setPreviewHome,
    setAppSurface,
    toast,
  } = useSalon();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!user) return null;

  const isAdmin = user.role === 'admin';
  const navItems = isAdmin ? ADMIN_NAV : PRO_NAV;
  const unreadCount = data.notifications.filter((n) => !n.read).length;

  const handleNavClick = (route: NavRoute) => {
    setActiveRoute(route);
    setMobileMenuOpen(false);
  };

  const handleSwitchRole = () => {
    const next = isAdmin ? DEMO_USERS[2] : DEMO_USERS[0];
    login(next, true);
    setProfileOpen(false);
  };

  const renderRelativeTime = (iso: string) => {
    const mins = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    return `${Math.floor(hrs / 24)}d`;
  };

  const sidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full">
      {/* Brand Lockup */}
      <div
        className={`flex items-center justify-between gap-2 px-4 h-16 border-b border-[#786a5e]/12 dark:border-white/8 shrink-0 ${
          !isMobile && collapsed ? 'justify-center px-2' : ''
        }`}
      >
        <button
          onClick={() => handleNavClick(isAdmin ? 'dashboard' : 'my_dashboard')}
          className="flex items-center gap-2.5 min-w-0 text-left"
        >
          <div className="w-8 h-8 rounded-xl bg-[#2d2622] dark:bg-[#d3b88f] flex items-center justify-center shrink-0">
            <span className="font-display text-lg font-semibold text-[#faf6f0] dark:text-[#1d1917] leading-none">
              A
            </span>
          </div>
          {(isMobile || !collapsed) && (
            <span className="font-display text-[22px] font-semibold tracking-tight text-[#231f1d] dark:text-[#f3eee8] whitespace-nowrap truncate">
              {data.settings.salonName || t.brand}
            </span>
          )}
        </button>
        {isMobile && (
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 rounded-xl text-[#786f67] hover:bg-black/5 dark:hover:bg-white/10"
            aria-label={t.common.close}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              title={!isMobile && collapsed ? t.nav[item.id] : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#2d2622] text-[#f9f6f1] dark:bg-[#d3b88f] dark:text-[#1b1715]'
                  : 'text-[#5c534c] dark:text-[#bfb5ab] hover:bg-[#ebe4d9]/70 dark:hover:bg-white/8 hover:text-[#231f1d] dark:hover:text-[#f3eee8]'
              } ${!isMobile && collapsed ? 'justify-center px-0' : ''}`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              {(isMobile || !collapsed) && <span className="truncate">{t.nav[item.id]}</span>}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Bottom Controls */}
      <div className="p-3 border-t border-[#786a5e]/12 dark:border-white/8 space-y-2 shrink-0">
        {!isMobile && (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#786f67] dark:text-[#9b9187] hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${
              collapsed ? 'justify-center px-0' : ''
            }`}
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <>
                <PanelLeftClose className="w-4 h-4" />
                <span>{language === 'de' ? 'Einklappen' : 'Collapse'}</span>
              </>
            )}
          </button>
        )}

        <div
          className={`flex items-center gap-2.5 p-2 rounded-xl glass-subtle ${
            !isMobile && collapsed ? 'justify-center' : ''
          }`}
        >
          <Avatar name={user.name} src={user.avatar} color={user.avatarColor} size="sm" />
          {(isMobile || !collapsed) && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#231f1d] dark:text-[#f3eee8] truncate">
                {user.name}
              </p>
              <p className="text-[11px] text-[#786f67] dark:text-[#9b9187] truncate">
                {isAdmin ? t.settings.adminRole : t.settings.proRole}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col sticky top-0 h-screen glass-panel border-y-0 border-l-0 transition-[width] duration-200 z-30 shrink-0 ${
          collapsed ? 'w-[76px]' : 'w-[248px]'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-[#1a1614]/40 dark:bg-black/60 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-[264px] max-w-[82vw] h-full glass-panel-strong animate-fade-in">
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-40 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 glass-panel border-x-0 border-t-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#5c534c] dark:text-[#c9bfb5] hover:bg-black/5 dark:hover:bg-white/10"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0 flex items-center gap-2 text-sm">
              <span className="text-[#786f67] dark:text-[#9b9187] hidden sm:inline truncate">
                {data.settings.salonName}
              </span>
              <span className="text-[#b8aea3] dark:text-white/20 hidden sm:inline">/</span>
              <span className="font-medium text-[#231f1d] dark:text-[#f3eee8] whitespace-nowrap truncate">
                {t.nav[activeRoute]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAppSurface('salonos')}
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium glass-subtle text-[#231f1d] dark:text-[#f3eee8] hover:bg-white/90 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 text-[#6e5c7e] dark:text-[#d3b88f]" />
              SalonOS
            </button>
            <button
              type="button"
              onClick={() => setPreviewHome(true)}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium glass-subtle text-[#231f1d] dark:text-[#f3eee8] hover:bg-white/90 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#6e5c7e] dark:text-[#d3b88f]" />
              {language === 'de' ? 'Website' : 'Salon Website'}
            </button>
            {isAdmin && (
              <button
                onClick={() => openNewBookingWithDefaults()}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#2d2622] text-[#faf6f0] hover:bg-[#3e352f] dark:bg-[#d3b88f] dark:text-[#1c1816] dark:hover:bg-[#e0c8a4] transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                {t.booking.newBooking}
              </button>
            )}

            {/* Language Selector */}
            <div className="flex items-center p-0.5 rounded-xl glass-subtle">
              <button
                onClick={() => setLanguage('de')}
                className={`px-2 py-1 text-xs font-medium rounded-lg transition-colors ${
                  language === 'de'
                    ? 'bg-white dark:bg-[#3c3531] text-[#231f1d] dark:text-[#f3eee8] shadow-xs'
                    : 'text-[#786f67] dark:text-[#9b9187]'
                }`}
              >
                DE
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 text-xs font-medium rounded-lg transition-colors ${
                  language === 'en'
                    ? 'bg-white dark:bg-[#3c3531] text-[#231f1d] dark:text-[#f3eee8] shadow-xs'
                    : 'text-[#786f67] dark:text-[#9b9187]'
                }`}
              >
                EN
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label={theme === 'light' ? t.common.themeDark : t.common.themeLight}
              className="p-2 rounded-xl glass-subtle text-[#5c534c] dark:text-[#c9bfb5] hover:bg-white/90 dark:hover:bg-white/10 transition-colors"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* Notifications Dropdown */}
            <div ref={notifRef} className="relative">
              <button
                onClick={() => {
                  setProfileOpen(false);
                  setNotifOpen((v) => !v);
                }}
                aria-label={t.common.notifications}
                className="relative p-2 rounded-xl glass-subtle text-[#5c534c] dark:text-[#c9bfb5] hover:bg-white/90 dark:hover:bg-white/10 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#b8848c] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-[320px] sm:w-[360px] glass-panel-strong rounded-[18px] overflow-hidden z-40 animate-fade-in">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[#786a5e]/12 dark:border-white/10">
                    <span className="text-sm font-semibold text-[#231f1d] dark:text-[#f3eee8]">
                      {t.common.notifications}
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-xs text-[#6e5c7e] dark:text-[#c7b6d6] hover:underline"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        {t.common.markAllRead}
                      </button>
                    )}
                  </div>
                  <div className="max-h-[340px] overflow-y-auto divide-y divide-[#786a5e]/10 dark:divide-white/8">
                    {data.notifications.length === 0 ? (
                      <p className="py-8 text-center text-xs text-[#786f67] dark:text-[#9b9187]">
                        {t.common.noNotifications}
                      </p>
                    ) : (
                      data.notifications.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            markNotificationRead(n.id);
                            if (n.linkRoute && isAdmin) {
                              setActiveRoute(n.linkRoute);
                            }
                            setNotifOpen(false);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors ${
                            !n.read ? 'bg-[#f4eef8]/60 dark:bg-[#342a3d]/30' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-[#231f1d] dark:text-[#f3eee8]">
                              {language === 'de' ? n.titleDe : n.titleEn}
                            </p>
                            <span className="text-[11px] text-[#786f67] dark:text-[#9b9187] tabular-nums shrink-0">
                              {renderRelativeTime(n.timestamp)}
                            </span>
                          </div>
                          <p className="text-xs text-[#5c534c] dark:text-[#bfb5ab] mt-0.5 leading-relaxed">
                            {language === 'de' ? n.messageDe : n.messageEn}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile & Role Switch Menu */}
            <div ref={profileRef} className="relative">
              <button
                onClick={() => {
                  setNotifOpen(false);
                  setProfileOpen((v) => !v);
                }}
                className="flex items-center gap-2 p-1 pr-2 rounded-full glass-subtle hover:bg-white/90 dark:hover:bg-white/10 transition-colors"
              >
                <Avatar name={user.name} src={user.avatar} color={user.avatarColor} size="xs" />
                <span className="hidden md:inline text-xs font-medium text-[#231f1d] dark:text-[#f3eee8] whitespace-nowrap">
                  {user.name.split(' ')[0]}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 glass-panel-strong rounded-[16px] overflow-hidden z-40 animate-fade-in p-1.5">
                  <div className="px-3 py-2.5 border-b border-[#786a5e]/12 dark:border-white/10 mb-1">
                    <p className="text-xs font-semibold text-[#231f1d] dark:text-[#f3eee8] truncate">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-[#786f67] dark:text-[#9b9187] truncate">
                      {language === 'de' ? user.titleDe : user.titleEn}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      setPreviewHome(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#231f1d] dark:text-[#f3eee8] hover:bg-black/5 dark:hover:bg-white/8 transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#6e5c7e] dark:text-[#d3b88f]" />
                    <span>{language === 'de' ? 'Kunden-Homepage ansehen' : 'View Salon Website'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      setAppSurface('salonos');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#231f1d] dark:text-[#f3eee8] hover:bg-black/5 dark:hover:bg-white/8 transition-colors"
                  >
                    <Layers className="w-3.5 h-3.5 text-[#6e5c7e] dark:text-[#d3b88f]" />
                    <span>{language === 'de' ? 'SalonOS Preise & Produkt' : 'SalonOS Pricing & Product'}</span>
                  </button>
                  <button
                    onClick={handleSwitchRole}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#231f1d] dark:text-[#f3eee8] hover:bg-black/5 dark:hover:bg-white/8 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#6e5c7e] dark:text-[#c7b6d6]" />
                    <span>
                      {t.common.switchRole} ({isAdmin ? 'Stylist' : 'Admin'})
                    </span>
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#a94d4d] dark:text-[#e59898] hover:bg-[#a94d4d]/10 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t.common.logout}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1520px] w-full mx-auto pb-24">
          {children}
        </main>
      </div>

      {/* Floating AI Assistant Trigger (Admin Exclusive) */}
      {isAdmin && activeRoute !== 'assistant' && !assistantOpen && (
        <button
          onClick={() => setAssistantOpen(true)}
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 pl-4 pr-5 py-3 rounded-full bg-[#2d2622] text-[#faf6f0] dark:bg-[#d3b88f] dark:text-[#1c1816] shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-transform"
          aria-label={t.assistant.openAssistant}
        >
          <Sparkles className="w-4 h-4 text-[#d3b88f] dark:text-[#1c1816]" />
          <span className="text-sm font-medium whitespace-nowrap">
            {language === 'de' ? 'KI-Assistent' : 'AI Assistant'}
          </span>
        </button>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 animate-fade-in">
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
    </div>
  );
};
