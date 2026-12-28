import React, { useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  Users,
  Briefcase,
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
  Tag,
  BarChart3,
  Building2,
  ChevronDown,
  Check,
  CreditCard,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { DEMO_USERS } from '../../data/mockData';
import { NavRoute } from '../../types';
import { getPlanLabel } from '../../utils/branches';
import {
  localizeAddress,
  localizeBranchName,
  localizeSalonName,
} from '../../utils/format';
import { Avatar } from '../common/UI';

interface NavItemDef {
  id: NavRoute;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroupDef {
  id: string;
  labelDe: string;
  labelEn: string;
  items: NavItemDef[];
}

const ADMIN_NAV_GROUPS: NavGroupDef[] = [
  {
    id: 'overview',
    labelDe: 'Übersicht',
    labelEn: 'Overview',
    items: [
      { id: 'dashboard', icon: LayoutDashboard },
      { id: 'insights', icon: BarChart3 },
    ],
  },
  {
    id: 'schedule',
    labelDe: 'Termine & Kunden',
    labelEn: 'Bookings & Clients',
    items: [
      { id: 'bookings', icon: ClipboardList },
      { id: 'calendar', icon: CalendarDays },
      { id: 'customers', icon: UserRound },
    ],
  },
  {
    id: 'commerce',
    labelDe: 'Angebot & Verkauf',
    labelEn: 'Catalog & Sales',
    items: [
      { id: 'services', icon: Scissors },
      { id: 'offers', icon: Tag },
      { id: 'pos', icon: CreditCard },
      { id: 'inventory', icon: Package },
    ],
  },
  {
    id: 'team_finance',
    labelDe: 'Team & Finanzen',
    labelEn: 'Team & Finance',
    items: [
      { id: 'professionals', icon: Users },
      { id: 'vacancies', icon: Briefcase },
      { id: 'cashflow', icon: Wallet },
    ],
  },
  {
    id: 'growth_ai',
    labelDe: 'Wachstum & KI',
    labelEn: 'Growth & AI',
    items: [
      { id: 'automations', icon: Bot },
      { id: 'growth', icon: TrendingUp },
      { id: 'assistant', icon: Sparkles },
    ],
  },
  {
    id: 'system',
    labelDe: 'System',
    labelEn: 'System',
    items: [{ id: 'settings', icon: Settings }],
  },
];

const PRO_NAV_GROUPS: NavGroupDef[] = [
  {
    id: 'pro_today',
    labelDe: 'Mein Tag',
    labelEn: 'My Day',
    items: [
      { id: 'my_dashboard', icon: LayoutDashboard },
      { id: 'my_calendar', icon: CalendarDays },
      { id: 'my_appointments', icon: ClipboardList },
    ],
  },
  {
    id: 'pro_clients',
    labelDe: 'Kunden & Zeiten',
    labelEn: 'Clients & Hours',
    items: [
      { id: 'my_customers', icon: UserRound },
      { id: 'my_availability', icon: Clock },
    ],
  },
  {
    id: 'pro_account',
    labelDe: 'Konto',
    labelEn: 'Account',
    items: [{ id: 'my_profile', icon: Settings }],
  },
];

const STORAGE_NAV_GROUPS_KEY = 'salonos_collapsed_nav_groups_v1';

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
    selectedBranchId,
    setSelectedBranchId,
    activePlan,
    maxBranches,
  } = useSalon();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [branchMenuOpen, setBranchMenuOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_NAV_GROUPS_KEY);
      if (raw) return JSON.parse(raw) as Record<string, boolean>;
    } catch {
      // ignore storage errors
    }
    return {};
  });

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const branchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (branchRef.current && !branchRef.current.contains(e.target as Node)) setBranchMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Automatically reveal the group containing the active route
  useEffect(() => {
    const groups = user?.role === 'admin' ? ADMIN_NAV_GROUPS : PRO_NAV_GROUPS;
    const ownerGroup = groups.find((g) => g.items.some((it) => it.id === activeRoute));
    if (ownerGroup && collapsedGroups[ownerGroup.id]) {
      setCollapsedGroups((prev) => {
        const next = { ...prev, [ownerGroup.id]: false };
        try {
          localStorage.setItem(STORAGE_NAV_GROUPS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }
  }, [activeRoute, user?.role]);

  if (!user) return null;

  const isAdmin = user.role === 'admin';
  const isDe = language === 'de';
  const navGroups = isAdmin ? ADMIN_NAV_GROUPS : PRO_NAV_GROUPS;
  const unreadCount = data.notifications.filter((n) => !n.read).length;
  const activeBranch =
    selectedBranchId === 'all'
      ? null
      : data.branches.find((b) => b.id === selectedBranchId) || null;
  const quotaPct = Math.min(100, Math.round((data.branches.length / Math.max(1, maxBranches)) * 100));

  const toggleGroup = (groupId: string) => {
    setCollapsedGroups((prev) => {
      const next = { ...prev, [groupId]: !prev[groupId] };
      try {
        localStorage.setItem(STORAGE_NAV_GROUPS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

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
        className={`flex items-center justify-between gap-2 px-4 h-16 border-b border-[#294438]/12 dark:border-white/8 shrink-0 ${
          !isMobile && collapsed ? 'justify-center px-2' : ''
        }`}
      >
        <button
          onClick={() => handleNavClick(isAdmin ? 'dashboard' : 'my_dashboard')}
          className="flex items-center gap-2.5 min-w-0 text-left"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#087D57] via-[#101B16] to-[#D99A18] dark:from-[#20D995] dark:via-[#101B16] dark:to-[#FFB020] flex items-center justify-center shrink-0 border border-[#20D995]/30">
            <span className="font-display text-lg font-bold text-[#F4F7F3] leading-none">
              {localizeSalonName(data.settings.salonName || t.brand, language).charAt(0).toUpperCase()}
            </span>
          </div>
          {(isMobile || !collapsed) && (
            <span className="font-display text-[20px] font-bold tracking-tight text-[#17251D] dark:text-[#F4F7F3] whitespace-nowrap truncate">
              {localizeSalonName(data.settings.salonName || t.brand, language)}
            </span>
          )}
        </button>
        {isMobile && (
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 rounded-xl text-[#718078] dark:text-[#9BAFA2] hover:bg-black/5 dark:hover:bg-white/10"
            aria-label={t.common.close}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Grouped Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
        {navGroups.map((group, groupIndex) => {
          const isIconOnly = !isMobile && collapsed;
          const isGroupCollapsed = !isIconOnly && Boolean(collapsedGroups[group.id]);
          const hasActiveChild = group.items.some((it) => it.id === activeRoute);

          return (
            <div key={group.id}>
              {isIconOnly ? (
                groupIndex > 0 && (
                  <div className="my-2 mx-2 border-t border-[#294438]/12 dark:border-white/8" />
                )
              ) : (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="w-full flex items-center justify-between px-2.5 py-1 mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#718078] dark:text-[#9BAFA2]/80 hover:text-[#17251D] dark:hover:text-[#F4F7F3] transition-colors cursor-pointer"
                >
                  <span className={hasActiveChild ? 'text-[#087D57] dark:text-[#20D995]' : ''}>
                    {isDe ? group.labelDe : group.labelEn}
                  </span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-150 ${
                      isGroupCollapsed ? '-rotate-90' : ''
                    }`}
                  />
                </button>
              )}

              {!isGroupCollapsed && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeRoute === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNavClick(item.id)}
                        title={isIconOnly ? t.nav[item.id] : undefined}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-medium transition-all whitespace-nowrap cursor-pointer border ${
                          active
                            ? 'bg-[#FFF6E0] text-[#9A6B0A] border-[#D99A18]/35 dark:bg-[#FFB020]/14 dark:text-[#FFB020] dark:border-[#FFB020]/35 dark:shadow-[0_0_20px_-8px_rgba(255,176,32,0.6)] font-semibold'
                            : 'border-transparent text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-[#EAF0E6] dark:hover:bg-[#17271F] hover:text-[#17251D] dark:hover:text-[#F4F7F3]'
                        } ${isIconOnly ? 'justify-center px-0' : ''}`}
                      >
                        <Icon className="w-[17px] h-[17px] shrink-0" />
                        {!isIconOnly && <span className="truncate">{t.nav[item.id]}</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Sidebar Bottom Controls */}
      <div className="p-3 border-t border-[#294438]/12 dark:border-white/8 space-y-2 shrink-0">
        {!isMobile && (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#718078] dark:text-[#9BAFA2] hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${
              collapsed ? 'justify-center px-0' : ''
            }`}
            aria-label={language === 'de' ? 'Seitenleiste umschalten' : 'Toggle sidebar'}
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
              <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                {user.name}
              </p>
              <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] truncate">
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
            className="absolute inset-0 bg-[#080D0B]/40 dark:bg-black/60 backdrop-blur-[2px]"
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
              className="lg:hidden p-2 rounded-xl text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-black/5 dark:hover:bg-white/10"
              aria-label={language === 'de' ? 'Menü öffnen' : 'Open menu'}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0 flex items-center gap-2 text-sm">
              <span className="text-[#718078] dark:text-[#9BAFA2] hidden sm:inline truncate">
                {localizeSalonName(data.settings.salonName, language)}
              </span>
              <span className="text-[#9BAFA2]/60 dark:text-white/20 hidden sm:inline">/</span>
              <span className="font-medium text-[#17251D] dark:text-[#F4F7F3] whitespace-nowrap truncate">
                {t.nav[activeRoute]}
              </span>
            </div>

            {/* Admin Branch Switcher Dropdown */}
            {isAdmin && (
              <div ref={branchRef} className="relative ml-1 sm:ml-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    setProfileOpen(false);
                    setBranchMenuOpen((v) => !v);
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={branchMenuOpen}
                  className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium glass-subtle text-[#17251D] dark:text-[#F4F7F3] hover:bg-white/90 dark:hover:bg-white/10 transition-colors cursor-pointer max-w-[175px] sm:max-w-[220px]"
                >
                  {activeBranch ? (
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: activeBranch.accentColor || '#087D57' }}
                    />
                  ) : (
                    <Building2 className="w-3.5 h-3.5 text-[#087D57] dark:text-[#FFB020] shrink-0" />
                  )}
                  <span className="truncate">
                    {activeBranch
                      ? localizeBranchName(activeBranch.name, language)
                      : isDe
                      ? `Alle Filialen (${data.branches.length})`
                      : `All Branches (${data.branches.length})`}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#718078] dark:text-[#9BAFA2] shrink-0 transition-transform ${
                      branchMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {branchMenuOpen && (
                  <div className="absolute left-0 mt-2 w-[276px] sm:w-[300px] bg-white/98 dark:bg-[#101B16]/98 backdrop-blur-lg border border-[#DFE8DF] dark:border-[#294438] shadow-2xl rounded-[18px] overflow-hidden z-50 animate-fade-in">
                    <div className="px-3.5 py-2.5 border-b border-[#DFE8DF] dark:border-[#294438] flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#718078] dark:text-[#9BAFA2]">
                        {isDe ? 'Filiale wählen' : 'Switch Branch'}
                      </span>
                      <span className="text-[11px] font-mono-num text-[#087D57] dark:text-[#20D995] font-medium">
                        {data.branches.length}/{maxBranches}
                      </span>
                    </div>

                    <div className="p-1.5 max-h-[290px] overflow-y-auto space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBranchId('all');
                          setBranchMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                          selectedBranchId === 'all'
                            ? 'bg-[#E6F7F0] text-[#087D57] dark:bg-[#20D995]/14 dark:text-[#20D995]'
                            : 'text-[#17251D] dark:text-[#F4F7F3] hover:bg-black/[0.03] dark:hover:bg-white/[0.05]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Building2 className="w-4 h-4 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate">
                              {isDe ? 'Alle Filialen' : 'All Branches'}
                            </p>
                            <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] truncate">
                              {isDe
                                ? `Gesamtansicht · ${data.professionals.length} Teammitglieder`
                                : `Combined view · ${data.professionals.length} team members`}
                            </p>
                          </div>
                        </div>
                        {selectedBranchId === 'all' && <Check className="w-4 h-4 shrink-0" />}
                      </button>

                      <div className="my-1 border-t border-[#DFE8DF]/70 dark:border-[#294438]/70" />

                      {data.branches.map((branch) => {
                        const isSelected = selectedBranchId === branch.id;
                        const staffCount = data.professionals.filter((p) => p.branchId === branch.id).length;
                        return (
                          <button
                            key={branch.id}
                            type="button"
                            onClick={() => {
                              setSelectedBranchId(branch.id);
                              setBranchMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#FFF6E0] text-[#9A6B0A] dark:bg-[#FFB020]/14 dark:text-[#FFB020]'
                                : 'text-[#17251D] dark:text-[#F4F7F3] hover:bg-black/[0.03] dark:hover:bg-white/[0.05]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: branch.accentColor || '#087D57' }}
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <p className="text-xs font-semibold truncate">
                                    {localizeBranchName(branch.name, language)}
                                  </p>
                                  {branch.isMain && (
                                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-[#087D57]/10 text-[#087D57] dark:bg-[#20D995]/15 dark:text-[#20D995] shrink-0">
                                      {isDe ? 'Haupt' : 'Main'}
                                    </span>
                                  )}
                                  {!branch.active && (
                                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-[#B4434B]/10 text-[#B4434B] dark:text-[#F09299] shrink-0">
                                      {isDe ? 'Pausiert' : 'Paused'}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] truncate">
                                  {localizeAddress(branch.address, language)} · {staffCount} {isDe ? 'Team' : 'staff'}
                                </p>
                              </div>
                            </div>
                            {isSelected && <Check className="w-4 h-4 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    <div className="px-3.5 py-2.5 border-t border-[#DFE8DF] dark:border-[#294438] bg-[#F4F7F1]/70 dark:bg-white/[0.02] space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#718078] dark:text-[#9BAFA2]">
                          {getPlanLabel(activePlan)} {isDe ? 'Paket' : 'Plan'}
                        </span>
                        <span className="font-mono-num text-[#17251D] dark:text-[#F4F7F3] font-medium">
                          {data.branches.length} / {maxBranches}{' '}
                          {isDe
                            ? maxBranches === 1
                              ? 'Filiale'
                              : 'Filialen'
                            : maxBranches === 1
                            ? 'branch'
                            : 'branches'}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#DFE8DF] dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#087D57] to-[#D99A18] dark:from-[#20D995] dark:to-[#FFB020] transition-all"
                          style={{ width: `${quotaPct}%` }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setBranchMenuOpen(false);
                          setActiveRoute('settings');
                        }}
                        className="w-full text-center text-[11px] font-semibold text-[#087D57] dark:text-[#FFB020] hover:underline pt-0.5 cursor-pointer"
                      >
                        {isDe ? 'Filialen & Paket verwalten →' : 'Manage Branches & Plan →'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAppSurface('salonos')}
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium glass-subtle text-[#17251D] dark:text-[#F4F7F3] hover:bg-white/90 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 text-[#087D57] dark:text-[#FFB020]" />
              SalonOS
            </button>
            <button
              type="button"
              onClick={() => setPreviewHome(true)}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium glass-subtle text-[#17251D] dark:text-[#F4F7F3] hover:bg-white/90 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#087D57] dark:text-[#FFB020]" />
              {language === 'de' ? 'Website' : 'Salon Website'}
            </button>
            {isAdmin && (
              <button
                onClick={() => openNewBookingWithDefaults()}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold btn-amber-glow transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {t.booking.newBooking}
              </button>
            )}

            {/* Language Selector */}
            <div className="flex items-center p-0.5 rounded-xl glass-subtle">
              <button
                onClick={() => setLanguage('de')}
                className={`px-2 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  language === 'de'
                    ? 'bg-white dark:bg-[#20D995]/20 text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                    : 'text-[#718078] dark:text-[#9BAFA2]'
                }`}
              >
                DE
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  language === 'en'
                    ? 'bg-white dark:bg-[#20D995]/20 text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                    : 'text-[#718078] dark:text-[#9BAFA2]'
                }`}
              >
                EN
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label={theme === 'light' ? t.common.themeDark : t.common.themeLight}
              className="p-2 rounded-xl glass-subtle text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-white/90 dark:hover:bg-white/10 transition-colors"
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
                className="relative p-2 rounded-xl glass-subtle text-[#4A5A51] dark:text-[#9BAFA2] hover:bg-white/90 dark:hover:bg-white/10 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#0F766E] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-[320px] sm:w-[360px] bg-white/98 dark:bg-[#101B16]/98 backdrop-blur-lg border border-[#DFE8DF] dark:border-[#294438] shadow-2xl rounded-[18px] overflow-hidden z-50 animate-fade-in">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[#DFE8DF] dark:border-[#294438]">
                    <span className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                      {t.common.notifications}
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-xs text-[#087D57] dark:text-[#20D995] hover:underline"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        {t.common.markAllRead}
                      </button>
                    )}
                  </div>
                  <div className="max-h-[340px] overflow-y-auto divide-y divide-[#294438]/10 dark:divide-white/8">
                    {data.notifications.length === 0 ? (
                      <p className="py-8 text-center text-xs text-[#718078] dark:text-[#9BAFA2]">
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
                            !n.read ? 'bg-[#E6F7F0]/75 dark:bg-[#20D995]/10' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                              {language === 'de' ? n.titleDe : n.titleEn}
                            </p>
                            <span className="text-[11px] text-[#718078] dark:text-[#9BAFA2] tabular-nums shrink-0">
                              {renderRelativeTime(n.timestamp)}
                            </span>
                          </div>
                          <p className="text-xs text-[#4A5A51] dark:text-[#9BAFA2] mt-0.5 leading-relaxed">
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
                <span className="hidden md:inline text-xs font-medium text-[#17251D] dark:text-[#F4F7F3] whitespace-nowrap">
                  {user.name.split(' ')[0]}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white/98 dark:bg-[#101B16]/98 backdrop-blur-lg border border-[#DFE8DF] dark:border-[#294438] shadow-2xl rounded-[16px] overflow-hidden z-50 animate-fade-in p-1.5">
                  <div className="px-3 py-2.5 border-b border-[#DFE8DF] dark:border-[#294438] mb-1">
                    <p className="text-xs font-semibold text-[#17251D] dark:text-[#F4F7F3] truncate">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] truncate">
                      {language === 'de' ? user.titleDe : user.titleEn}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      setPreviewHome(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#17251D] dark:text-[#F4F7F3] hover:bg-black/5 dark:hover:bg-white/8 transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#087D57] dark:text-[#FFB020]" />
                    <span>{language === 'de' ? 'Kunden-Homepage ansehen' : 'View Salon Website'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      setAppSurface('salonos');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#17251D] dark:text-[#F4F7F3] hover:bg-black/5 dark:hover:bg-white/8 transition-colors"
                  >
                    <Layers className="w-3.5 h-3.5 text-[#087D57] dark:text-[#FFB020]" />
                    <span>{language === 'de' ? 'SalonOS Preise & Produkt' : 'SalonOS Pricing & Product'}</span>
                  </button>
                  <button
                    onClick={handleSwitchRole}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#17251D] dark:text-[#F4F7F3] hover:bg-black/5 dark:hover:bg-white/8 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#087D57] dark:text-[#20D995]" />
                    <span>
                      {t.common.switchRole} ({isAdmin ? 'Stylist' : 'Admin'})
                    </span>
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#B4434B] dark:text-[#E06C75] hover:bg-[#B4434B]/10 transition-colors"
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
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 pl-3.5 pr-5 py-2.5 rounded-full bg-[#101B16] dark:bg-[#101B16] text-[#F4F7F3] border border-[#20D995]/45 animate-ai-pulse hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer"
          aria-label={t.assistant.openAssistant}
        >
          <span className="w-7 h-7 rounded-full ai-gradient-badge flex items-center justify-center shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-[#080D0B]" />
          </span>
          <span className="text-sm font-semibold whitespace-nowrap">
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
                ? 'bg-[#FFF6E0]/95 text-[#9A6B0A] border-[#D99A18]/40 dark:bg-[#2A2310]/95 dark:text-[#FFB020]'
                : toast.tone === 'error'
                ? 'bg-[#FCECEE]/95 text-[#B4434B] border-[#B4434B]/40 dark:bg-[#2C181A]/95 dark:text-[#F09299]'
                : 'bg-[#101B16]/95 text-[#F4F7F3] border-white/15 dark:bg-[#E7EFE4]/95 dark:text-[#101B16]'
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
};
