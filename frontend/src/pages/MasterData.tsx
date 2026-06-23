import { useState, useEffect } from 'react';
import { api } from '../lib/axios';
import { DataTable } from '../components/DataTable';
import { FormBuilder } from '../components/FormBuilder';
import type { FormFieldDescriptor } from '../components/FormBuilder';
import type { ColumnDef } from '@tanstack/react-table';
import { Database, Plus, Tags, MapPin, ListCollapse, Paintbrush } from 'lucide-react';
import { z } from 'zod';
import AppLayout from '../components/AppLayout';
import { useTheme } from '../contexts/ThemeContext';

interface CategoryData {
  id: string;
  name: string;
  type: string;
  createdAt: string;
}

interface TagData {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

interface LocationData {
  country: string;
  code: string;
  states: {
    name: string;
    cities: string[];
  }[];
}

export default function MasterData() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [tags, setTags] = useState<TagData[]>([]);
  const [locations, setLocations] = useState<LocationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [activeTab, setActiveTab] = useState<'categories' | 'tags' | 'locations'>('categories');
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showAddTag, setShowAddTag] = useState(false);

  const fetchMasterData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [catRes, tagRes, locRes] = await Promise.all([
        api.get('/master/categories'),
        api.get('/master/tags'),
        api.get('/master/locations'),
      ]);
      setCategories(catRes.data.data);
      setTags(tagRes.data.data);
      setLocations(locRes.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch master data metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMasterData();
  }, []);

  const handleCreateCategory = async (data: any) => {
    setSubmitting(true);
    setError(null);
    try {
      await api.post('/master/categories', data);
      setShowAddCategory(false);
      fetchMasterData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create category');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateTag = async (data: any) => {
    setSubmitting(true);
    setError(null);
    try {
      await api.post('/master/tags', data);
      setShowAddTag(false);
      fetchMasterData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create tag');
    } finally {
      setSubmitting(false);
    }
  };

  const categoryFormSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    type: z.string().min(2, 'Type selection is required'),
  });

  const categoryFields: FormFieldDescriptor<z.infer<typeof categoryFormSchema>>[] = [
    { name: 'name', label: 'Category Name', type: 'text', placeholder: 'e.g. Inbound Marketing, High Priority' },
    {
      name: 'type',
      label: 'Module / Context',
      type: 'select',
      options: [
        { label: 'CRM', value: 'crm' },
        { label: 'Expenses', value: 'expenses' },
        { label: 'Tasks', value: 'tasks' },
        { label: 'General', value: 'general' },
      ],
    },
  ];

  const tagFormSchema = z.object({
    name: z.string().min(1, 'Tag Name is required'),
    color: z.string().min(4, 'Valid color code required').default('#9333ea'),
  });

  const tagFields: FormFieldDescriptor<z.infer<typeof tagFormSchema>>[] = [
    { name: 'name', label: 'Tag Name', type: 'text', placeholder: 'e.g. VIP, HotLead, Retainer' },
    { name: 'color', label: 'HEX Color Code', type: 'text', placeholder: '#9333ea' },
  ];

  const categoryColumns: ColumnDef<CategoryData>[] = [
    {
      accessorKey: 'name',
      header: 'Category Name',
      cell: (info) => <span className="font-semibold text-white">{info.getValue() as string}</span>,
    },
    {
      accessorKey: 'type',
      header: 'Context / Module',
      cell: (info) => (
        <span className="text-xs font-bold uppercase tracking-wider bg-zinc-800 border border-zinc-700 text-zinc-300 px-2.5 py-1 rounded-lg">
          {info.getValue() as string}
        </span>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Created On',
      cell: (info) => <span className="text-xs font-mono text-zinc-500">{new Date(info.getValue() as string).toLocaleDateString()}</span>,
    },
  ];

  const tagColumns: ColumnDef<TagData>[] = [
    {
      accessorKey: 'name',
      header: 'Tag Label',
      cell: (info) => {
        const tag = info.row.original;
        return (
          <div className="flex items-center space-x-2.5">
            <span
              className="w-3.5 h-3.5 rounded-full border border-white/10 shrink-0"
              style={{ backgroundColor: tag.color || '#9333ea' }}
            />
            <span className="font-semibold text-white">{tag.name}</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'color',
      header: 'Color Value',
      cell: (info) => (
        <span className="text-xs font-mono text-zinc-400 bg-[#18181b] border border-[#27272a] px-2 py-0.5 rounded">
          {info.getValue() as string}
        </span>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Created On',
      cell: (info) => <span className="text-xs font-mono text-zinc-500">{new Date(info.getValue() as string).toLocaleDateString()}</span>,
    },
  ];

  return (
    <AppLayout
      title="Master Data"
      headerIcon={<Database className="w-5 h-5 text-violet-400" />}
      headerRight={
        <div className="flex gap-2">
          {activeTab === 'categories' && (
            <button
              onClick={() => setShowAddCategory(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-3 py-2 text-xs font-semibold rounded-xl transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Add Category</span>
              <span className="sm:hidden">Add</span>
            </button>
          )}
          {activeTab === 'tags' && (
            <button
              onClick={() => setShowAddTag(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-3 py-2 text-xs font-semibold rounded-xl transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Add Tag</span>
              <span className="sm:hidden">Add</span>
            </button>
          )}
        </div>
      }
    >
      <div className="p-4 md:p-6 space-y-5 max-w-7xl mx-auto">
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">{error}</div>
        )}

        {/* Tab bar — scrollable on mobile */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
          {([
            { key: 'categories', label: 'Categories', icon: ListCollapse },
            { key: 'tags', label: 'Tags', icon: Tags },
            { key: 'locations', label: 'Locations', icon: MapPin },
          ] as { key: typeof activeTab; label: string; icon: any }[]).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer border ${
                activeTab === key
                  ? 'bg-violet-600 text-white border-violet-500'
                  : isDark ? 'bg-[#0c0c0e] border-[#18181b] text-zinc-400 hover:text-white hover:bg-[#18181b]' : 'bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50 hover:text-zinc-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Main content */}
        {loading ? (
          <div className={`h-64 ${isDark ? 'bg-[#0c0c0e] border-[#18181b]' : 'bg-white border-[#e4e4e7]'} border rounded-2xl flex items-center justify-center`}>
            <Database className="w-6 h-6 animate-pulse text-violet-500" />
          </div>
        ) : (
          <div className="space-y-6">
            {activeTab === 'categories' && (
              <DataTable columns={categoryColumns} data={categories} searchPlaceholder="Search categories..." exportFileName="categories" />
            )}

            {activeTab === 'tags' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <DataTable columns={tagColumns} data={tags} searchPlaceholder="Search tags..." exportFileName="tags" />
                </div>
                <div className={`${isDark ? 'bg-[#0c0c0e]/60 border-[#18181b]' : 'bg-white border-[#e4e4e7]'} border p-5 rounded-2xl space-y-4 shadow-lg self-start`}>
                  <div className={`pb-3 border-b ${isDark ? 'border-[#18181b]' : 'border-[#e4e4e7]'} flex items-center gap-2`}>
                    <Paintbrush className="w-5 h-5 text-violet-400" />
                    <h3 className={`font-bold text-base ${isDark ? 'text-white' : 'text-[#09090b]'}`}>Tag Visualizer</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <span key={tag.id} className="text-xs font-semibold px-3 py-1.5 rounded-lg border flex items-center gap-2"
                        style={{ borderColor: `${tag.color}40`, backgroundColor: `${tag.color}15`, color: tag.color }}>
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: tag.color }} />
                        {tag.name}
                      </span>
                    ))}
                    {!tags.length && <span className={`text-xs italic ${isDark ? 'text-zinc-600' : 'text-zinc-400'}`}>No tags yet.</span>}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'locations' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {locations.map((loc) => (
                  <div key={loc.code} className={`${isDark ? 'bg-[#0c0c0e]/70 border-[#18181b]' : 'bg-white border-[#e4e4e7]'} border p-5 rounded-2xl space-y-4 shadow-lg`}>
                    <div className={`pb-3 border-b ${isDark ? 'border-[#18181b]' : 'border-[#e4e4e7]'} flex justify-between items-center`}>
                      <span className={`font-extrabold text-lg ${isDark ? 'text-white' : 'text-[#09090b]'}`}>{loc.country}</span>
                      <span className={`text-xs font-mono font-bold ${isDark ? 'bg-[#18181b] border-[#27272a] text-zinc-400' : 'bg-zinc-100 border-zinc-200 text-zinc-500'} border px-2 py-0.5 rounded`}>{loc.code}</span>
                    </div>
                    <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                      {loc.states.map((state) => (
                        <div key={state.name} className="space-y-2">
                          <span className={`text-[10px] font-bold uppercase tracking-widest block ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>{state.name}</span>
                          <div className="flex flex-wrap gap-1.5">
                            {state.cities.map((city) => (
                              <span key={city} className={`text-xs ${isDark ? 'bg-[#18181b] border-[#27272a] text-zinc-300' : 'bg-zinc-100 border-zinc-200 text-zinc-600'} border px-2.5 py-1 rounded-lg`}>{city}</span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      {showAddCategory && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div className={`w-full sm:max-w-md ${isDark ? 'bg-[#09090b] border-[#18181b]' : 'bg-white border-[#e4e4e7]'} border p-6 sm:p-8 rounded-t-3xl sm:rounded-3xl space-y-5 shadow-2xl`}>
            <div className="flex items-center justify-between">
              <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-[#09090b]'}`}>Add Category</h3>
              <button onClick={() => setShowAddCategory(false)} className={`p-1.5 rounded-lg border text-xs ${isDark ? 'bg-[#18181b] border-[#27272a] text-zinc-400' : 'bg-zinc-100 border-zinc-200 text-zinc-500'}`}>✕</button>
            </div>
            <FormBuilder schema={categoryFormSchema} fields={categoryFields} onSubmit={handleCreateCategory} submitText="Create Category" isLoading={submitting} />
          </div>
        </div>
      )}

      {showAddTag && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          <div className={`w-full sm:max-w-md ${isDark ? 'bg-[#09090b] border-[#18181b]' : 'bg-white border-[#e4e4e7]'} border p-6 sm:p-8 rounded-t-3xl sm:rounded-3xl space-y-5 shadow-2xl`}>
            <div className="flex items-center justify-between">
              <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-[#09090b]'}`}>Add Tag</h3>
              <button onClick={() => setShowAddTag(false)} className={`p-1.5 rounded-lg border text-xs ${isDark ? 'bg-[#18181b] border-[#27272a] text-zinc-400' : 'bg-zinc-100 border-zinc-200 text-zinc-500'}`}>✕</button>
            </div>
            <FormBuilder schema={tagFormSchema} fields={tagFields} onSubmit={handleCreateTag} submitText="Create Tag" isLoading={submitting} />
          </div>
        </div>
      )}
    </AppLayout>
  );
}
