import { useState, useEffect } from 'react';
import { api } from '../lib/axios';
import { DataTable } from '../components/DataTable';
import { FormBuilder } from '../components/FormBuilder';
import type { FormFieldDescriptor } from '../components/FormBuilder';
import type { ColumnDef } from '@tanstack/react-table';
import { Users as UsersIcon, Building, Plus, CheckCircle2, XCircle } from 'lucide-react';
import { z } from 'zod';
import AppLayout from '../components/AppLayout';
import { useTheme } from '../contexts/ThemeContext';

interface UserData {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  isActive: boolean;
  branch: { name: string } | null;
  department: { name: string } | null;
  team: { name: string } | null;
  roles: { id: string; name: string }[];
}

interface DepartmentData {
  id: string;
  name: string;
  _count: { users: number; teams: number };
}

interface TeamData {
  id: string;
  name: string;
  department: { name: string };
  _count: { users: number };
}

export default function Users() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [users, setUsers] = useState<UserData[]>([]);
  const [departments, setDepartments] = useState<DepartmentData[]>([]);
  const [teams, setTeams] = useState<TeamData[]>([]);
  const [roles, setRoles] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddDept, setShowAddDept] = useState(false);

  const cls = {
    card: isDark ? 'bg-[#0c0c0e] border-[#18181b]' : 'bg-white border-[#e4e4e7]',
    divider: isDark ? 'border-[#18181b]' : 'border-[#e4e4e7]',
    subtext: isDark ? 'text-zinc-400' : 'text-zinc-500',
    heading: isDark ? 'text-white' : 'text-[#09090b]',
    itemRow: isDark ? 'bg-white/[0.03] border-[#1c1c1e]' : 'bg-zinc-50 border-[#e4e4e7]',
    badge: isDark ? 'bg-[#18181b] border-[#27272a] text-zinc-500' : 'bg-zinc-100 border-zinc-200 text-zinc-500',
  };

  const fetchWorkspaceData = async () => {
    try {
      setLoading(true);
      const [uRes, dRes, tRes, rRes] = await Promise.all([
        api.get('/users'),
        api.get('/users/departments'),
        api.get('/users/teams'),
        api.get('/users/roles'),
      ]);
      setUsers(uRes.data.data);
      setDepartments(dRes.data.data);
      setTeams(tRes.data.data);
      setRoles(rRes.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch workspace data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWorkspaceData(); }, []);

  const handleAddUser = async (data: any) => {
    setSubmitting(true);
    setError(null);
    try {
      const payload = { ...data };
      if (!payload.departmentId) delete payload.departmentId;
      await api.post('/users', payload);
      setShowAddUser(false);
      fetchWorkspaceData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create user');
    } finally { setSubmitting(false); }
  };

  const handleAddDept = async (data: any) => {
    setSubmitting(true);
    setError(null);
    try {
      await api.post('/users/departments', data);
      setShowAddDept(false);
      fetchWorkspaceData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create department');
    } finally { setSubmitting(false); }
  };

  const columns: ColumnDef<UserData>[] = [
    {
      header: 'Name',
      cell: (info) => {
        const u = info.row.original;
        return (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 font-bold uppercase text-xs flex-shrink-0">
              {u.firstName?.[0] || 'U'}
            </div>
            <div className="min-w-0">
              <span className={`font-semibold block text-sm truncate ${cls.heading}`}>{u.firstName} {u.lastName}</span>
              <span className="text-xs text-zinc-500 font-mono truncate block">{u.email}</span>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'roles',
      header: 'Role',
      cell: (info) => {
        const r = (info.getValue() as { name: string }[])?.[0]?.name || 'Staff';
        return <span className="text-xs font-semibold px-2 py-0.5 bg-violet-500/10 border border-violet-500/25 text-violet-400 rounded">{r}</span>;
      },
    },
    {
      accessorKey: 'department.name',
      header: 'Dept',
      cell: (info) => <span className={`text-sm ${cls.subtext}`}>{(info.getValue() as string) || '—'}</span>,
    },
    {
      accessorKey: 'isActive',
      header: 'Status',
      cell: (info) => {
        const active = info.getValue() as boolean;
        return active
          ? <span className="flex items-center gap-1 text-emerald-400 text-xs font-semibold"><CheckCircle2 className="w-3.5 h-3.5" />Active</span>
          : <span className="flex items-center gap-1 text-zinc-500 text-xs font-semibold"><XCircle className="w-3.5 h-3.5" />Suspended</span>;
      },
    },
  ];

  const userFormSchema = z.object({
    firstName: z.string().min(1, 'First Name is required'),
    lastName: z.string().min(1, 'Last Name is required'),
    email: z.string().email('Invalid email'),
    password: z.string().min(6, 'Minimum 6 characters'),
    departmentId: z.string().optional(),
    roleId: z.string().min(1, 'Role required'),
  });

  const userFields: FormFieldDescriptor<z.infer<typeof userFormSchema>>[] = [
    { name: 'firstName', label: 'First Name', type: 'text', placeholder: 'Jane' },
    { name: 'lastName', label: 'Last Name', type: 'text', placeholder: 'Smith' },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'jane@company.com' },
    { name: 'password', label: 'Password', type: 'password', placeholder: '••••••••' },
    { name: 'departmentId', label: 'Department', type: 'select', options: departments.map(d => ({ label: d.name, value: d.id })) },
    { name: 'roleId', label: 'Role', type: 'select', options: roles.map(r => ({ label: r.name, value: r.id })) },
  ];

  const deptFormSchema = z.object({ name: z.string().min(2, 'Min 2 characters') });
  const deptFields: FormFieldDescriptor<z.infer<typeof deptFormSchema>>[] = [
    { name: 'name', label: 'Department Name', type: 'text', placeholder: 'e.g. Sales, Marketing' },
  ];

  return (
    <AppLayout
      title="User Management"
      headerIcon={<UsersIcon className="w-5 h-5 text-violet-400" />}
      headerRight={
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddDept(true)}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition cursor-pointer ${isDark ? 'bg-[#0c0c0e] text-zinc-300 border-[#27272a] hover:bg-[#18181b]' : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50'}`}
          >
            <Building className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add Dept</span>
          </button>
          <button
            onClick={() => setShowAddUser(true)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-3 py-2 text-xs font-semibold rounded-xl transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Employee</span>
          </button>
        </div>
      }
    >
      <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">{error}</div>
        )}

        {/* Main grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Users table */}
          <div className="xl:col-span-2">
            {loading ? (
              <div className={`h-64 ${cls.card} border rounded-2xl flex items-center justify-center`}>
                <UsersIcon className="w-6 h-6 animate-pulse text-violet-500" />
              </div>
            ) : (
              <DataTable columns={columns} data={users} searchPlaceholder="Search employees..." exportFileName="users_list" />
            )}
          </div>

          {/* Org structure panel */}
          <div className={`${cls.card} border p-5 rounded-2xl space-y-5 shadow-lg self-start`}>
            <div className={`pb-3 border-b ${cls.divider} flex items-center gap-2`}>
              <Building className="w-5 h-5 text-indigo-400" />
              <h3 className={`font-bold text-base ${cls.heading}`}>Org Structure</h3>
            </div>

            <div className="space-y-3">
              <h4 className={`text-[10px] font-bold uppercase tracking-widest ${cls.subtext}`}>Departments ({departments.length})</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {departments.map((d) => (
                  <div key={d.id} className={`flex justify-between items-center ${cls.itemRow} border px-3 py-2 rounded-xl text-sm`}>
                    <span className={`font-semibold truncate ${cls.heading}`}>{d.name}</span>
                    <span className={`text-xs ${cls.badge} border px-2 py-0.5 rounded ml-2 flex-shrink-0`}>{d._count.users}</span>
                  </div>
                ))}
                {!departments.length && <p className={`text-xs italic ${cls.subtext}`}>No departments yet.</p>}
              </div>
            </div>

            <div className="space-y-3">
              <h4 className={`text-[10px] font-bold uppercase tracking-widest ${cls.subtext}`}>Teams ({teams.length})</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {teams.map((t) => (
                  <div key={t.id} className={`flex justify-between items-center ${cls.itemRow} border px-3 py-2 rounded-xl text-sm`}>
                    <div className="min-w-0">
                      <span className={`font-semibold block truncate ${cls.heading}`}>{t.name}</span>
                      <span className={`text-[10px] ${cls.subtext}`}>{t.department.name}</span>
                    </div>
                    <span className={`text-xs ${cls.badge} border px-2 py-0.5 rounded ml-2 flex-shrink-0`}>{t._count.users}</span>
                  </div>
                ))}
                {!teams.length && <p className={`text-xs italic ${cls.subtext}`}>No teams yet.</p>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showAddUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div className={`w-full sm:max-w-md ${isDark ? 'bg-[#09090b] border-[#18181b]' : 'bg-white border-[#e4e4e7]'} border p-6 sm:p-8 rounded-t-3xl sm:rounded-3xl space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto`}>
            <div className="flex items-center justify-between">
              <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-[#09090b]'}`}>Create Employee</h3>
              <button onClick={() => setShowAddUser(false)} className={`p-1.5 rounded-lg text-xs font-semibold ${isDark ? 'bg-[#18181b] border-[#27272a] text-zinc-400' : 'bg-zinc-100 border-zinc-200 text-zinc-500'} border`}>✕</button>
            </div>
            <FormBuilder schema={userFormSchema} fields={userFields} onSubmit={handleAddUser} submitText="Create User" isLoading={submitting} />
          </div>
        </div>
      )}

      {showAddDept && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div className={`w-full sm:max-w-md ${isDark ? 'bg-[#09090b] border-[#18181b]' : 'bg-white border-[#e4e4e7]'} border p-6 sm:p-8 rounded-t-3xl sm:rounded-3xl space-y-5 shadow-2xl relative`}>
            <div className="flex items-center justify-between">
              <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-[#09090b]'}`}>Create Department</h3>
              <button onClick={() => setShowAddDept(false)} className={`p-1.5 rounded-lg text-xs font-semibold ${isDark ? 'bg-[#18181b] border-[#27272a] text-zinc-400' : 'bg-zinc-100 border-zinc-200 text-zinc-500'} border`}>✕</button>
            </div>
            <FormBuilder schema={deptFormSchema} fields={deptFields} onSubmit={handleAddDept} submitText="Create Department" isLoading={submitting} />
          </div>
        </div>
      )}
    </AppLayout>
  );
}
