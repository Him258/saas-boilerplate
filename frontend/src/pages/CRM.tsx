import { useState, useEffect } from 'react';
import { api } from '../lib/axios';
import { FormBuilder } from '../components/FormBuilder';
import type { FormFieldDescriptor } from '../components/FormBuilder';
import { z } from 'zod';
import {
  FolderKanban,
  Plus,
  Phone,
  Mail,
  MoveRight,
  Trash2,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useTheme } from '../contexts/ThemeContext';

interface LeadData {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  status: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'LOST' | 'WON';
  source: string | null;
}

const STAGES = [
  { key: 'NEW', label: 'New', shortLabel: 'New', color: 'text-zinc-300', bg: 'bg-zinc-800/50', border: 'border-zinc-700/50', dot: 'bg-zinc-400' },
  { key: 'CONTACTED', label: 'Contacted', shortLabel: 'Contact', color: 'text-indigo-400', bg: 'bg-indigo-900/20', border: 'border-indigo-500/20', dot: 'bg-indigo-400' },
  { key: 'QUALIFIED', label: 'Qualified', shortLabel: 'Qualified', color: 'text-violet-400', bg: 'bg-violet-900/20', border: 'border-violet-500/20', dot: 'bg-violet-400' },
  { key: 'WON', label: 'Won', shortLabel: 'Won', color: 'text-emerald-400', bg: 'bg-emerald-950/20', border: 'border-emerald-500/20', dot: 'bg-emerald-400' },
  { key: 'LOST', label: 'Lost', shortLabel: 'Lost', color: 'text-rose-400', bg: 'bg-rose-950/20', border: 'border-rose-500/20', dot: 'bg-rose-400' },
];

export default function CRM() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [leads, setLeads] = useState<LeadData[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddLead, setShowAddLead] = useState(false);
  const [activeStage, setActiveStage] = useState('NEW');

  const cls = {
    card: isDark ? 'bg-[#0c0c0e] border-[#18181b]' : 'bg-white border-[#e4e4e7]',
    subtext: isDark ? 'text-zinc-400' : 'text-zinc-500',
    heading: isDark ? 'text-white' : 'text-[#09090b]',
    divider: isDark ? 'border-[#18181b]' : 'border-[#e4e4e7]',
    stageCol: isDark ? 'bg-[#0c0c0e]/40 border-[#18181b]' : 'bg-zinc-50 border-[#e4e4e7]',
    leadCard: isDark
      ? 'bg-[#0c0c0e] border-[#18181b] hover:border-violet-500/40'
      : 'bg-white border-[#e4e4e7] hover:border-violet-400/50',
  };

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const res = await api.get('/crm/leads');
      setLeads(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch leads');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchLeads(); }, []);

  const handleCreate = async (data: any) => {
    setSubmitting(true);
    setError(null);
    try {
      await api.post('/crm/leads', data);
      setShowAddLead(false);
      fetchLeads();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create lead');
    } finally { setSubmitting(false); }
  };

  const handleMove = async (id: string, current: string) => {
    const statuses: LeadData['status'][] = ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'];
    const next = statuses[(statuses.indexOf(current as any) + 1) % statuses.length];
    try {
      await api.put(`/crm/leads/${id}`, { status: next });
      fetchLeads();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to move lead');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this lead?')) return;
    try {
      await api.delete(`/crm/leads/${id}`);
      fetchLeads();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete lead');
    }
  };

  const formSchema = z.object({
    name: z.string().min(2),
    email: z.string().email().optional().or(z.literal('')),
    phone: z.string().optional(),
    source: z.string().optional(),
    status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'LOST', 'WON']).default('NEW'),
  });

  const formFields: FormFieldDescriptor<z.infer<typeof formSchema>>[] = [
    { name: 'name', label: 'Contact Name', type: 'text', placeholder: 'Acme Corp / Mark' },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'contact@acme.com' },
    { name: 'phone', label: 'Phone', type: 'text', placeholder: '+91 98765 43210' },
    { name: 'source', label: 'Source', type: 'text', placeholder: 'Website, Referral…' },
    { name: 'status', label: 'Initial Stage', type: 'select', options: [
      { label: 'New', value: 'NEW' },
      { label: 'Contacted', value: 'CONTACTED' },
      { label: 'Qualified', value: 'QUALIFIED' },
    ]},
  ];

  // LeadCard component used in both desktop columns and mobile view
  const LeadCard = ({ lead }: { lead: LeadData }) => (
    <div className={`${cls.leadCard} border p-4 rounded-xl space-y-3 shadow-sm group transition-all duration-150`}>
      <div className="flex justify-between items-start gap-2">
        <h4 className={`font-semibold text-sm truncate ${cls.heading}`}>{lead.name}</h4>
        <button
          onClick={() => handleDelete(lead.id)}
          className="text-zinc-600 hover:text-rose-400 p-0.5 opacity-0 group-hover:opacity-100 transition flex-shrink-0"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className={`space-y-1 text-xs ${cls.subtext} font-medium`}>
        {lead.email && (
          <div className="flex items-center gap-1.5 min-w-0">
            <Mail className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{lead.email}</span>
          </div>
        )}
        {lead.phone && (
          <div className="flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{lead.phone}</span>
          </div>
        )}
      </div>
      <div className="flex justify-between items-center pt-2 border-t border-dashed border-zinc-700/30">
        {lead.source ? (
          <span className={`text-[9px] font-bold ${isDark ? 'bg-[#18181b] border-[#27272a] text-zinc-500' : 'bg-zinc-100 border-zinc-200 text-zinc-500'} border px-2 py-0.5 rounded uppercase tracking-wider`}>
            {lead.source}
          </span>
        ) : <div />}
        <button
          onClick={() => handleMove(lead.id, lead.status)}
          className="flex items-center gap-1 text-[10px] font-bold text-violet-400 hover:text-violet-300 transition cursor-pointer"
        >
          <span>Move</span>
          <MoveRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );

  return (
    <AppLayout
      title="CRM Pipeline"
      headerIcon={<FolderKanban className="w-5 h-5 text-violet-400" />}
      headerRight={
        <button
          onClick={() => setShowAddLead(true)}
          className="flex items-center gap-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-3 py-2 text-xs font-semibold rounded-xl transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Lead</span>
        </button>
      }
    >
      <div className="p-4 md:p-6 space-y-4">
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">{error}</div>
        )}

        {loading ? (
          <div className={`h-64 ${cls.card} border rounded-2xl flex items-center justify-center`}>
            <FolderKanban className="w-7 h-7 animate-pulse text-violet-500" />
          </div>
        ) : (
          <>
            {/* ── Mobile: stage tabs + single-column view ── */}
            <div className="md:hidden space-y-4">
              {/* Stage tab bar — horizontal scroll */}
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4">
                {STAGES.map((s) => {
                  const count = leads.filter(l => l.status === s.key).length;
                  const isActive = activeStage === s.key;
                  return (
                    <button
                      key={s.key}
                      onClick={() => setActiveStage(s.key)}
                      className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        isActive
                          ? `bg-violet-600 text-white border-violet-500`
                          : `${isDark ? 'bg-[#0c0c0e] border-[#18181b]' : 'bg-white border-zinc-200'} ${s.color}`
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-white' : s.dot}`} />
                      {s.label}
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${isActive ? 'bg-white/20' : isDark ? 'bg-[#18181b]' : 'bg-zinc-100'}`}>{count}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active stage cards */}
              <div className="space-y-3">
                {leads.filter(l => l.status === activeStage).map(lead => (
                  <LeadCard key={lead.id} lead={lead} />
                ))}
                {leads.filter(l => l.status === activeStage).length === 0 && (
                  <div className={`h-32 border border-dashed ${cls.divider} rounded-2xl flex items-center justify-center text-sm ${cls.subtext} italic`}>
                    No leads in this stage
                  </div>
                )}
              </div>
            </div>

            {/* ── Desktop: 5-column Kanban ── */}
            <div className="hidden md:grid grid-cols-5 gap-4 min-h-[500px]">
              {STAGES.map((stage) => {
                const stageLeads = leads.filter(l => l.status === stage.key);
                return (
                  <div key={stage.key} className={`flex flex-col gap-3 ${cls.stageCol} border p-4 rounded-2xl`}>
                    <div className={`flex justify-between items-center pb-2 border-b ${cls.divider}`}>
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${stage.dot}`} />
                        <span className={`text-xs font-bold uppercase tracking-widest ${stage.color}`}>{stage.label}</span>
                      </div>
                      <span className={`text-[10px] font-mono ${isDark ? 'bg-[#18181b] border-[#27272a] text-zinc-500' : 'bg-zinc-100 border-zinc-200 text-zinc-500'} border px-1.5 py-0.5 rounded`}>
                        {stageLeads.length}
                      </span>
                    </div>
                    <div className="flex-1 space-y-3 overflow-y-auto">
                      {stageLeads.map(lead => <LeadCard key={lead.id} lead={lead} />)}
                      {!stageLeads.length && (
                        <div className={`h-28 border border-dashed ${cls.divider} rounded-xl flex items-center justify-center text-xs ${cls.subtext} italic`}>
                          Empty
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Lead modal */}
      {showAddLead && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div className={`w-full sm:max-w-md ${isDark ? 'bg-[#09090b] border-[#18181b]' : 'bg-white border-[#e4e4e7]'} border p-6 sm:p-8 rounded-t-3xl sm:rounded-3xl space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto`}>
            <div className="flex items-center justify-between">
              <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-[#09090b]'}`}>Add Lead</h3>
              <button onClick={() => setShowAddLead(false)} className={`p-1.5 rounded-lg text-xs font-semibold ${isDark ? 'bg-[#18181b] border-[#27272a] text-zinc-400' : 'bg-zinc-100 border-zinc-200 text-zinc-500'} border`}>✕</button>
            </div>
            <FormBuilder schema={formSchema} fields={formFields} onSubmit={handleCreate} submitText="Create Lead" isLoading={submitting} />
          </div>
        </div>
      )}
    </AppLayout>
  );
}
