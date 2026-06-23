import { useState, useEffect } from 'react';
import { api } from '../lib/axios';
import { DataTable } from '../components/DataTable';
import type { ColumnDef } from '@tanstack/react-table';
import { Activity, User, Globe } from 'lucide-react';
import AppLayout from '../components/AppLayout';

interface LogEntry {
  id: string;
  action: string;
  description: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  user: {
    email: string;
    firstName: string | null;
    lastName: string | null;
  } | null;
}

export default function AuditLogs() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const response = await api.get('/audit');
      setLogs(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const columns: ColumnDef<LogEntry>[] = [
    {
      accessorKey: 'createdAt',
      header: 'Timestamp',
      cell: (info) => (
        <span className="font-mono text-xs text-zinc-500">
          {new Date(info.getValue() as string).toLocaleString()}
        </span>
      ),
    },
    {
      accessorKey: 'action',
      header: 'Action Event',
      cell: (info) => {
        const val = info.getValue() as string;
        const color = val.startsWith('auth.') 
          ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
          : val.startsWith('tenant.') 
          ? 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
          : 'text-violet-400 bg-violet-500/10 border-violet-500/20';

        return (
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border font-mono ${color}`}>
            {val}
          </span>
        );
      },
    },
    {
      accessorKey: 'description',
      header: 'Description',
      cell: (info) => (
        <span className="text-sm font-medium text-white">{info.getValue() as string}</span>
      ),
    },
    {
      accessorKey: 'user.email',
      header: 'Triggered By',
      cell: (info) => {
        const email = info.getValue() as string;
        return email ? (
          <div className="flex items-center space-x-2">
            <User className="w-3.5 h-3.5 text-zinc-500" />
            <span className="text-xs text-zinc-400 font-semibold">{email}</span>
          </div>
        ) : (
          <span className="text-zinc-600 text-xs italic">System</span>
        );
      },
    },
    {
      accessorKey: 'ipAddress',
      header: 'IP Address',
      cell: (info) => (
        <div className="flex items-center space-x-1.5 text-xs text-zinc-500 font-mono">
          <Globe className="w-3.5 h-3.5" />
          <span>{info.getValue() as string || '0.0.0.0'}</span>
        </div>
      ),
    },
  ];

  return (
    <AppLayout
      title="Audit Trail"
      headerIcon={<Activity className="w-5 h-5 text-violet-400" />}
      headerRight={
        <span className="text-xs text-zinc-500 font-medium hidden sm:block">
          Tracks logins, configs &amp; API requests
        </span>
      }
    >
      <div className="p-4 md:p-8 space-y-6 max-w-7xl w-full mx-auto pb-24 md:pb-8">
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">
            {error}
          </div>
        )}

        {loading ? (
          <div className="h-64 bg-[#0c0c0e] border border-[#18181b] rounded-2xl flex items-center justify-center">
            <div className="flex flex-col items-center space-y-3">
              <Activity className="w-8 h-8 animate-pulse text-violet-500" />
              <span className="text-xs text-zinc-500 font-medium">Querying audit logs...</span>
            </div>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={logs}
            searchPlaceholder="Search audit logs..."
            exportFileName="audit_logs"
          />
        )}
      </div>
    </AppLayout>
  );
}
