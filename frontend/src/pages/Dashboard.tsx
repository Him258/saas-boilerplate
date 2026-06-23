import { useAuthStore } from '../store/authStore';
import {
  Shield,
  Key,
  LayoutDashboard,
  Settings,
  Activity,
  Layers,
  Sparkles,
  Terminal,
  Building,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useTheme } from '../contexts/ThemeContext';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { theme } = useTheme();

  const isDark = theme === 'dark';
  const permissions = user?.roles.flatMap((r: any) => r.permissions) || [];
  const roleNames = user?.roles.map((r: any) => r.name).join(', ') || 'No Role';

  const cls = {
    card: isDark ? 'bg-[#0c0c0e] border-[#18181b]' : 'bg-white border-[#e4e4e7]',
    subtext: isDark ? 'text-zinc-400' : 'text-zinc-500',
    divider: isDark ? 'border-[#18181b]' : 'border-[#e4e4e7]',
    mono: isDark ? 'text-zinc-300' : 'text-zinc-600',
  };

  return (
    <AppLayout
      title="Dashboard"
      headerIcon={<LayoutDashboard className="w-5 h-5 text-violet-400" />}
      headerRight={
        <div className="text-right hidden sm:block">
          <span className={`text-xs block ${cls.subtext}`}>Workspace</span>
          <span className="text-xs font-bold text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">
            {user?.tenant?.name || 'System'}
          </span>
        </div>
      }
    >
      <div className="p-4 md:p-8 space-y-6 max-w-7xl w-full mx-auto">
        {/* Hero Card */}
        <div className={`p-6 md:p-8 rounded-3xl bg-gradient-to-r from-violet-600/15 via-indigo-600/15 to-transparent border border-violet-500/20 relative overflow-hidden`}>
          <div className="absolute right-0 top-0 w-64 md:w-80 h-64 md:h-80 bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />
          <div className="max-w-xl space-y-4 relative z-10">
            <div className="inline-flex items-center space-x-2 bg-violet-500/10 text-violet-400 px-3 py-1 rounded-full text-xs font-medium border border-violet-500/25">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Kiaan Core active</span>
            </div>
            <h2 className={`text-2xl md:text-3xl font-extrabold ${isDark ? 'text-white' : 'text-[#09090b]'}`}>
              Hello, {user?.firstName || 'User'}!
            </h2>
            <p className={`text-sm leading-relaxed ${cls.subtext}`}>
              Welcome to your unified administration platform. Everything from multi-tenant isolated databases to dynamic roles and audits is running right out of the box.
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          <div className={`${cls.card} border p-5 md:p-6 rounded-2xl space-y-3 shadow-lg shadow-black/20`}>
            <div className="flex justify-between items-center">
              <span className={`text-xs font-medium uppercase tracking-wider ${cls.subtext}`}>Tenant Scope</span>
              <Layers className="w-5 h-5 text-indigo-400" />
            </div>
            <p className={`text-xl md:text-2xl font-bold ${isDark ? 'text-white' : 'text-[#09090b]'}`}>
              {user?.tenant?.name || 'Super Admin'}
            </p>
            <p className={`text-xs ${cls.subtext}`}>Subdomain: {user?.tenant?.id ? 'active.kiaan.com' : 'system_admin'}</p>
          </div>

          <div className={`${cls.card} border p-5 md:p-6 rounded-2xl space-y-3 shadow-lg shadow-black/20`}>
            <div className="flex justify-between items-center">
              <span className={`text-xs font-medium uppercase tracking-wider ${cls.subtext}`}>Session Security</span>
              <Activity className="w-5 h-5 text-emerald-400" />
            </div>
            <p className={`text-xl md:text-2xl font-bold ${isDark ? 'text-white' : 'text-[#09090b]'}`}>Active (JWT)</p>
            <p className={`text-xs ${cls.subtext}`}>Session Cookie: Revocable & HttpOnly</p>
          </div>

          <div className={`${cls.card} border p-5 md:p-6 rounded-2xl space-y-3 shadow-lg shadow-black/20 sm:col-span-2 lg:col-span-1`}>
            <div className="flex justify-between items-center">
              <span className={`text-xs font-medium uppercase tracking-wider ${cls.subtext}`}>Dynamic RBAC Roles</span>
              <Key className="w-5 h-5 text-violet-400" />
            </div>
            <p className={`text-xl md:text-2xl font-bold ${isDark ? 'text-white' : 'text-[#09090b]'}`}>
              {permissions.length} Permissions
            </p>
            <p className={`text-xs ${cls.subtext}`}>Assigned across {user?.roles.length || 0} active roles</p>
          </div>
        </div>

        {/* Bottom Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          {/* Permissions */}
          <div className={`lg:col-span-2 ${cls.card} border p-5 md:p-6 rounded-2xl space-y-4 shadow-lg`}>
            <div className={`flex items-center space-x-2 pb-2 border-b ${cls.divider}`}>
              <Shield className="w-5 h-5 text-violet-400" />
              <h3 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-[#09090b]'}`}>Your Workspace Permissions</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {permissions.map((action: string, i: number) => (
                <span key={i} className={`text-xs font-semibold font-mono ${isDark ? 'bg-[#18181b] border-[#27272a] text-zinc-300' : 'bg-zinc-100 border-zinc-200 text-zinc-600'} border px-3 py-1.5 rounded-lg hover:border-violet-500/50 hover:text-white transition`}>
                  {action}
                </span>
              ))}
              {permissions.length === 0 && (
                <span className={`text-sm ${cls.subtext}`}>No permissions assigned.</span>
              )}
            </div>
          </div>

          {/* Infrastructure */}
          <div className={`${cls.card} border p-5 md:p-6 rounded-2xl space-y-4 shadow-lg`}>
            <div className={`flex items-center space-x-2 pb-2 border-b ${cls.divider}`}>
              <Terminal className="w-5 h-5 text-cyan-400" />
              <h3 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-[#09090b]'}`}>Infrastructure Status</h3>
            </div>
            <div className={`space-y-3 font-mono text-xs`}>
              {[
                { label: 'Backend:', value: 'Online (:5000)', color: 'text-emerald-400' },
                { label: 'Database:', value: 'Prisma / SQLite', color: 'text-cyan-400' },
                { label: 'Session Store:', value: 'Redis Active', color: 'text-violet-400' },
                { label: 'File Storage:', value: 'ImageKit/S3', color: 'text-indigo-400' },
              ].map(({ label, value, color }) => (
                <div key={label} className={`flex justify-between py-1 border-b ${cls.divider} last:border-0`}>
                  <span className={cls.subtext}>{label}</span>
                  <span className={color}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
