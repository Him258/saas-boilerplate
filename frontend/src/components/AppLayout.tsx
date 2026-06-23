import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Shield,
  LogOut,
  LayoutDashboard,
  Building,
  Database,
  FolderKanban,
  Activity,
  Bot,
  Settings,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useTheme } from '../contexts/ThemeContext';

const NAV_LINKS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/users', icon: Building, label: 'Users & Org' },
  { to: '/master', icon: Database, label: 'Master Data' },
  { to: '/crm', icon: FolderKanban, label: 'CRM Pipeline' },
  { to: '/ai', icon: Bot, label: 'AI Modules' },
  { to: '/audit', icon: Activity, label: 'Audit Trail' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

// Bottom nav shows only 5 key links
const BOTTOM_NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Home' },
  { to: '/users', icon: Building, label: 'Users' },
  { to: '/crm', icon: FolderKanban, label: 'CRM' },
  { to: '/ai', icon: Bot, label: 'AI' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

interface AppLayoutProps {
  children: ReactNode;
  headerRight?: ReactNode;
  title?: string;
  headerIcon?: ReactNode;
}

export default function AppLayout({ children, headerRight, title, headerIcon }: AppLayoutProps) {
  const { user, logout } = useAuthStore();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDark = theme === 'dark';

  const cls = {
    bg: isDark ? 'bg-[#09090b]' : 'bg-[#f4f4f5]',
    sidebar: isDark ? 'bg-[#0a0a0c] border-[#1c1c1e]' : 'bg-white border-[#e4e4e7]',
    subtext: isDark ? 'text-zinc-500' : 'text-zinc-500',
    linkInactive: isDark
      ? 'text-zinc-400 hover:bg-white/5 hover:text-white'
      : 'text-zinc-500 hover:bg-zinc-100 hover:text-[#09090b]',
    linkActive: isDark
      ? 'bg-violet-600/12 text-violet-400 border-l-2 border-violet-500'
      : 'bg-violet-50 text-violet-600 border-l-2 border-violet-500',
    divider: isDark ? 'border-[#1c1c1e]' : 'border-[#e4e4e7]',
    header: isDark ? 'bg-[#0a0a0c]/90 border-[#1c1c1e]' : 'bg-white/90 border-[#e4e4e7]',
    logoutBtn: isDark
      ? 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border-[#1c1c1e]'
      : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-500 hover:text-zinc-700 border-[#e4e4e7]',
    mobileMenu: isDark ? 'bg-[#0a0a0c] border-[#1c1c1e]' : 'bg-white border-[#e4e4e7]',
    mobileNav: isDark ? 'bg-[#0a0a0c]/95 border-[#1c1c1e]' : 'bg-white/95 border-[#e4e4e7]',
    heading: isDark ? 'text-white' : 'text-[#09090b]',
    userCard: isDark ? 'bg-white/[0.03] border-[#1c1c1e]' : 'bg-zinc-50 border-[#e4e4e7]',
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* ── Logo ── */}
      <div className="px-5 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-tr from-violet-600 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-violet-600/30">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className={`font-bold text-base tracking-tight ${cls.heading}`}>
            Kiaan <span className="text-violet-400">Core</span>
          </span>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className={`md:hidden p-1.5 rounded-lg ${cls.linkInactive} transition`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* ── Nav label ── */}
      <div className="px-5 mb-2">
        <span className={`text-[10px] font-bold uppercase tracking-widest ${cls.subtext}`}>
          Navigation
        </span>
      </div>

      {/* ── Nav links ── */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {NAV_LINKS.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                active ? cls.linkActive : cls.linkInactive
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-violet-400' : ''}`} />
              <span className="flex-1 truncate">{label}</span>
              {active && <ChevronRight className="w-3.5 h-3.5 text-violet-400 opacity-60" />}
            </Link>
          );
        })}
      </nav>

      {/* ── User card + Sign Out (moved up, compact) ── */}
      <div className="px-3 py-4 mt-auto">
        <div className={`rounded-2xl border ${cls.userCard} p-3 space-y-3`}>
          {/* User info row */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/25 flex items-center justify-center text-violet-400 font-bold uppercase text-sm flex-shrink-0">
              {user?.firstName?.[0] || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-semibold truncate leading-tight ${cls.heading}`}>
                {user?.firstName} {user?.lastName}
              </p>
              <p className={`text-[11px] truncate ${cls.subtext}`}>{user?.email}</p>
            </div>
          </div>
          {/* Role badge */}
          <div className="flex items-center gap-2">
            {user?.roles?.slice(0, 1).map((r: any) => (
              <span key={r.id} className="text-[10px] font-bold text-violet-400 bg-violet-500/10 border border-violet-500/20 px-2 py-0.5 rounded-full truncate max-w-full">
                {r.name}
              </span>
            ))}
          </div>
          {/* Sign out */}
          <button
            onClick={handleLogout}
            className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${cls.logoutBtn}`}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen ${cls.bg} font-sans antialiased flex transition-colors duration-300`}>
      {/* ── Desktop Sidebar ── */}
      <aside className={`w-60 border-r ${cls.sidebar} hidden md:flex flex-col flex-shrink-0 h-screen sticky top-0`}>
        <SidebarContent />
      </aside>

      {/* ── Mobile overlay ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Mobile drawer ── */}
      <div
        className={`fixed top-0 left-0 h-full w-64 z-50 border-r ${cls.mobileMenu} transform transition-transform duration-300 ease-out md:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent />
      </div>

      {/* ── Main area ── */}
      <main className={`flex-1 flex flex-col min-w-0 ${isDark ? 'text-[#f4f4f5]' : 'text-[#09090b]'}`}>
        {/* ── Top header ── */}
        <header
          className={`h-14 md:h-16 border-b ${cls.header} flex items-center justify-between px-4 md:px-6 backdrop-blur-md sticky top-0 z-30`}
        >
          <div className="flex items-center gap-2.5">
            {/* Mobile burger */}
            <button
              onClick={() => setMobileOpen(true)}
              className={`md:hidden p-2 rounded-xl ${cls.linkInactive} transition`}
            >
              <Menu className="w-5 h-5" />
            </button>
            {headerIcon && <span className="hidden sm:flex items-center">{headerIcon}</span>}
            {title && (
              <h1 className={`text-base md:text-lg font-bold ${cls.heading}`}>{title}</h1>
            )}
          </div>
          {headerRight && (
            <div className="flex items-center gap-2">{headerRight}</div>
          )}
        </header>

        {/* ── Page content ── */}
        <div className="flex-1 overflow-y-auto pb-16 md:pb-0">
          {children}
        </div>

        {/* ── Mobile bottom nav ── */}
        <nav
          className={`md:hidden border-t ${cls.mobileNav} backdrop-blur-md fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around px-1 py-1.5 safe-area-inset-bottom`}
        >
          {BOTTOM_NAV.map(({ to, icon: Icon, label }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all ${
                  active
                    ? 'text-violet-400'
                    : cls.subtext
                }`}
              >
                <div className={`relative p-1 rounded-lg transition-all ${active ? 'bg-violet-500/15' : ''}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[9px] font-bold">{label}</span>
              </Link>
            );
          })}
        </nav>
      </main>
    </div>
  );
}
