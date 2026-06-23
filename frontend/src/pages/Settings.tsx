import { useState } from 'react';
import {
  Settings,
  Sun,
  Moon,
  Monitor,
  Shield,
  Bell,
  User,
  Palette,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuthStore } from '../store/authStore';
import AppLayout from '../components/AppLayout';

type ThemeOption = 'dark' | 'light' | 'system';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user } = useAuthStore();

  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    auditNotifications: true,
    weeklyDigest: false,
    securityAlerts: true,
  });

  const [selectedTheme, setSelectedTheme] = useState<ThemeOption>(
    theme === 'dark' ? 'dark' : 'light'
  );

  const handleThemeChange = (t: ThemeOption) => {
    setSelectedTheme(t);
    if (t === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark ? 'dark' : 'light');
    } else {
      setTheme(t);
    }
  };

  const isDark = theme === 'dark';
  const roleNames = user?.roles.map((r: any) => r.name).join(', ') || 'No Role';

  const cls = {
    card: isDark ? 'bg-[#0c0c0e] border-[#18181b]' : 'bg-white border-[#e4e4e7]',
    subtext: isDark ? 'text-zinc-400' : 'text-zinc-500',
    divider: isDark ? 'border-[#18181b]' : 'border-[#e4e4e7]',
    input: isDark ? 'bg-[#18181b] border-[#27272a] text-white' : 'bg-zinc-50 border-[#d4d4d8] text-[#09090b]',
    heading: isDark ? 'text-white' : 'text-[#09090b]',
  };

  return (
    <AppLayout
      title="Settings"
      headerIcon={<Settings className="w-5 h-5 text-violet-400" />}
      headerRight={
        <div className="text-right hidden sm:block">
          <span className={`text-xs block ${cls.subtext}`}>Role Assigned</span>
          <span className="text-xs font-bold text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">
            {roleNames}
          </span>
        </div>
      }
    >
      <div className="p-4 md:p-8 space-y-6 max-w-4xl w-full mx-auto pb-24 md:pb-8">
        {/* Hero Banner */}
        <div className="p-5 md:p-6 rounded-3xl bg-gradient-to-r from-violet-600/15 via-indigo-600/15 to-transparent border border-violet-500/20 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-48 h-48 bg-violet-600/10 rounded-full blur-[80px] pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="p-3 rounded-2xl bg-violet-600/20 border border-violet-500/30 flex-shrink-0">
              <Settings className="w-6 h-6 text-violet-400" />
            </div>
            <div>
              <div className="inline-flex items-center space-x-2 bg-violet-500/10 text-violet-400 px-3 py-0.5 rounded-full text-xs font-medium border border-violet-500/25 mb-1">
                <Sparkles className="w-3 h-3" />
                <span>Workspace Configuration</span>
              </div>
              <h2 className={`text-xl font-extrabold ${cls.heading}`}>System Settings</h2>
              <p className={`text-sm ${cls.subtext}`}>
                Customize appearance, notifications, and account preferences.
              </p>
            </div>
          </div>
        </div>

        {/* APPEARANCE */}
        <div className={`${cls.card} border rounded-2xl shadow-lg overflow-hidden`}>
          <div className={`px-5 py-4 border-b ${cls.divider} flex items-center space-x-3`}>
            <Palette className="w-5 h-5 text-violet-400" />
            <h3 className={`font-bold text-base ${cls.heading}`}>Appearance</h3>
          </div>
          <div className="p-5">
            {/* One-line compact theme toggle */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className={`text-sm font-semibold ${cls.heading}`}>Theme Mode</p>
                <p className={`text-xs ${cls.subtext}`}>Controls the app color scheme</p>
              </div>
              <div className={`flex items-center gap-1 p-1 rounded-xl border ${isDark ? 'bg-[#18181b] border-[#27272a]' : 'bg-zinc-100 border-zinc-200'}`}>
                {([
                  { key: 'dark' as ThemeOption, Icon: Moon, label: 'Dark' },
                  { key: 'light' as ThemeOption, Icon: Sun, label: 'Light' },
                  { key: 'system' as ThemeOption, Icon: Monitor, label: 'Auto' },
                ]).map(({ key, Icon, label }) => (
                  <button
                    key={key}
                    onClick={() => handleThemeChange(key)}
                    title={label}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                      selectedTheme === key
                        ? 'bg-violet-600 text-white shadow-md shadow-violet-600/30'
                        : `${cls.subtext} hover:text-violet-400`
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* NOTIFICATIONS */}
        <div className={`${cls.card} border rounded-2xl shadow-lg overflow-hidden`}>
          <div className={`px-5 py-4 border-b ${cls.divider} flex items-center space-x-3`}>
            <Bell className="w-5 h-5 text-cyan-400" />
            <h3 className={`font-bold text-base ${cls.heading}`}>Notifications</h3>
          </div>
          <div className="p-5 space-y-1">
            {(Object.keys(notifications) as (keyof typeof notifications)[]).map((key) => {
              const labels: Record<string, { title: string; desc: string }> = {
                emailAlerts: { title: 'Email Alerts', desc: 'Important account notifications via email.' },
                auditNotifications: { title: 'Audit Notifications', desc: 'Notified of new audit log entries.' },
                weeklyDigest: { title: 'Weekly Digest', desc: 'Activity summary sent every Monday.' },
                securityAlerts: { title: 'Security Alerts', desc: 'Immediate alerts for suspicious logins.' },
              };
              const item = labels[key];
              return (
                <div key={key} className={`flex items-center justify-between py-3.5 border-b last:border-b-0 ${cls.divider}`}>
                  <div className="pr-4">
                    <p className={`text-sm font-semibold ${cls.heading}`}>{item.title}</p>
                    <p className={`text-xs mt-0.5 ${cls.subtext}`}>{item.desc}</p>
                  </div>
                  <button
                    onClick={() => setNotifications(prev => ({ ...prev, [key]: !prev[key] }))}
                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                      notifications[key] ? 'bg-violet-600' : isDark ? 'bg-[#27272a]' : 'bg-zinc-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
                        notifications[key] ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* ACCOUNT */}
        <div className={`${cls.card} border rounded-2xl shadow-lg overflow-hidden`}>
          <div className={`px-5 py-4 border-b ${cls.divider} flex items-center space-x-3`}>
            <User className="w-5 h-5 text-emerald-400" />
            <h3 className={`font-bold text-base ${cls.heading}`}>Account</h3>
          </div>
          <div className="p-5 space-y-4">
            {/* Name fields — responsive: 2 cols on sm+, 1 on xs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={`text-xs font-medium uppercase tracking-wider mb-1.5 block ${cls.subtext}`}>First Name</label>
                <input
                  type="text"
                  readOnly
                  defaultValue={user?.firstName || ''}
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm ${cls.input} outline-none cursor-not-allowed opacity-70`}
                />
              </div>
              <div>
                <label className={`text-xs font-medium uppercase tracking-wider mb-1.5 block ${cls.subtext}`}>Last Name</label>
                <input
                  type="text"
                  readOnly
                  defaultValue={user?.lastName || ''}
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm ${cls.input} outline-none cursor-not-allowed opacity-70`}
                />
              </div>
            </div>
            <div>
              <label className={`text-xs font-medium uppercase tracking-wider mb-1.5 block ${cls.subtext}`}>Email Address</label>
              <input
                type="email"
                readOnly
                defaultValue={user?.email || ''}
                className={`w-full px-3 py-2.5 rounded-xl border text-sm ${cls.input} outline-none cursor-not-allowed opacity-70`}
              />
            </div>
            <div>
              <label className={`text-xs font-medium uppercase tracking-wider mb-1.5 block ${cls.subtext}`}>Assigned Roles</label>
              <div className="flex flex-wrap gap-2">
                {user?.roles?.map((r: any) => (
                  <span key={r.id} className="text-xs font-semibold bg-violet-600/15 text-violet-400 border border-violet-500/25 px-3 py-1 rounded-lg">
                    {r.name}
                  </span>
                )) || <span className={`text-xs ${cls.subtext}`}>No roles assigned</span>}
              </div>
            </div>
          </div>
        </div>

        {/* SECURITY */}
        <div className={`${cls.card} border rounded-2xl shadow-lg overflow-hidden`}>
          <div className={`px-5 py-4 border-b ${cls.divider} flex items-center space-x-3`}>
            <Shield className="w-5 h-5 text-rose-400" />
            <h3 className={`font-bold text-base ${cls.heading}`}>Security</h3>
          </div>
          <div className="p-5 space-y-3">
            {[
              { label: 'Change Password', desc: 'Update your account password', color: 'text-violet-400', border: 'border-violet-500/20 hover:border-violet-500/50' },
              { label: 'Enable Two-Factor Auth', desc: 'Add an extra layer of security via OTP', color: 'text-cyan-400', border: 'border-cyan-500/20 hover:border-cyan-500/50' },
              { label: 'Active Sessions', desc: 'View and revoke active login sessions', color: 'text-emerald-400', border: 'border-emerald-500/20 hover:border-emerald-500/50' },
            ].map(({ label, desc, color, border }) => (
              <button
                key={label}
                className={`w-full flex items-center justify-between p-4 rounded-xl border ${border} ${isDark ? 'bg-[#18181b]' : 'bg-zinc-50'} transition cursor-pointer group`}
              >
                <div className="text-left">
                  <p className={`text-sm font-semibold ${color}`}>{label}</p>
                  <p className={`text-xs mt-0.5 ${cls.subtext}`}>{desc}</p>
                </div>
                <ChevronRight className={`w-4 h-4 flex-shrink-0 ${color} group-hover:translate-x-1 transition-transform`} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
