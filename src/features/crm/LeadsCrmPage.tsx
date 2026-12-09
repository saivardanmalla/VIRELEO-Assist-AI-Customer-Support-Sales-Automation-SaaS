import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  createColumnHelper,
  createSortedRowModel,
  flexRender,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
  type SortingState,
} from '@tanstack/react-table';
import {
  ArrowUpDown,
  Download,
  ExternalLink,
  GripVertical,
  Kanban,
  Mail,
  Phone,
  Plus,
  Search,
  Table2,
  Trash2,
} from 'lucide-react';
import {
  Button,
  Drawer,
  EmptyState,
  Input,
  Modal,
  Select,
  StatusText,
  Surface,
  Textarea,
} from '../../components/ui/Primitives';
import { useAppStore } from '../../stores/useAppStore';
import { useDerivedMetrics } from '../../hooks/useDerivedMetrics';
import { cn, downloadCsv, formatCurrency, formatRelativeTime } from '../../lib/utils';
import type { Lead, LeadStage } from '../../types';

const STAGES: LeadStage[] = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];

const createLeadSchema = z.object({
  name: z.string().min(2, 'Enter contact name.'),
  company: z.string().min(2, 'Enter company name.'),
  email: z.string().email('Enter a valid email address.'),
  phone: z.string().min(5, 'Enter a phone number.'),
  estimatedValue: z.coerce.number().min(0, 'Value must be 0 or greater.'),
  stage: z.enum(['New', 'Contacted', 'Qualified', 'Converted', 'Lost']),
  inquirySummary: z.string().min(6, 'Provide a brief inquiry summary.'),
});

const leadTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
});

const columnHelper = createColumnHelper<typeof leadTableFeatures, Lead>();

export function LeadsCrmPage() {
  const leads = useAppStore((s) => s.leads);
  const teamMembers = useAppStore((s) => s.teamMembers);
  const createLead = useAppStore((s) => s.createLead);
  const updateLeadStage = useAppStore((s) => s.updateLeadStage);
  const updateLeadOwner = useAppStore((s) => s.updateLeadOwner);
  const addLeadNote = useAppStore((s) => s.addLeadNote);
  const deleteLead = useAppStore((s) => s.deleteLead);
  const pushToast = useAppStore((s) => s.pushToast);

  const metrics = useDerivedMetrics();

  const [view, setView] = useState<'kanban' | 'table'>('kanban');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<'all' | LeadStage>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<LeadStage | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);

  const selectedLead = leads.find((l) => l.id === selectedLeadId) ?? null;

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (stageFilter !== 'all' && l.stage !== stageFilter) return false;
      if (sourceFilter !== 'all' && l.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.inquirySummary.toLowerCase().includes(q)
      );
    });
  }, [leads, search, stageFilter, sourceFilter]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createLeadSchema),
    defaultValues: {
      name: '',
      company: '',
      email: '',
      phone: '',
      estimatedValue: 5000,
      stage: 'New' as LeadStage,
      inquirySummary: '',
    },
  });

  const onCreateSubmit = (values: z.infer<typeof createLeadSchema>) => {
    createLead({
      name: values.name,
      company: values.company,
      email: values.email,
      phone: values.phone,
      estimatedValue: values.estimatedValue,
      stage: values.stage,
      inquirySummary: values.inquirySummary,
      source: 'Manual Entry',
    });
    pushToast({
      type: 'success',
      title: 'Lead added to pipeline',
      description: `${values.name} · ${formatCurrency(values.estimatedValue)}`,
    });
    reset();
    setCreateOpen(false);
  };

  const handleExportCsv = () => {
    downloadCsv(
      `vireleo-leads-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Name', 'Company', 'Email', 'Phone', 'Stage', 'Estimated Value', 'Source', 'Inquiry'],
      filteredLeads.map((l) => [
        l.name,
        l.company,
        l.email,
        l.phone,
        l.stage,
        l.estimatedValue,
        l.source,
        l.inquirySummary,
      ])
    );
    pushToast({
      type: 'success',
      title: `Exported ${filteredLeads.length} leads to CSV`,
    });
  };

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor('name', {
          header: 'Contact',
          cell: (info) => (
            <div>
              <p className="font-medium text-[#123047] dark:text-[#EDF2F7]">{info.getValue()}</p>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{info.row.original.company}</p>
            </div>
          ),
        }),
        columnHelper.accessor('stage', {
          header: 'Stage',
          cell: (info) => {
            const st = info.getValue();
            const tone =
              st === 'Converted' ? 'success' : st === 'Lost' ? 'error' : st === 'Qualified' ? 'teal' : 'neutral';
            return <StatusText tone={tone} label={st} />;
          },
        }),
        columnHelper.accessor('estimatedValue', {
          header: 'Est. Value',
          cell: (info) => (
            <span className="font-mono tabular-nums font-medium">{formatCurrency(info.getValue())}</span>
          ),
        }),
        columnHelper.accessor('source', {
          header: 'Source',
          cell: (info) => <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">{info.getValue()}</span>,
        }),
        columnHelper.accessor('updatedAt', {
          header: 'Updated',
          cell: (info) => (
            <span className="font-mono text-xs tabular-nums text-[#64748B]">
              {formatRelativeTime(info.getValue())}
            </span>
          ),
        }),
      ]),
    []
  );

  const table = useTable<typeof leadTableFeatures, Lead>({
    features: leadTableFeatures,
    data: filteredLeads,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
  });

  const handleDropOnStage = (stage: LeadStage) => {
    if (draggedLeadId) {
      updateLeadStage(draggedLeadId, stage);
      pushToast({ type: 'info', title: `Lead moved to ${stage}` });
    }
    setDraggedLeadId(null);
    setDragOverStage(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Sales Pipeline CRM · Synced Live With Dashboard Analytics
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
            Lead Management
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-0.5 rounded-md bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40]">
            <button
              type="button"
              onClick={() => setView('kanban')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded cursor-pointer',
                view === 'kanban'
                  ? 'bg-[#123047] text-white dark:bg-[#0D9AA9] dark:text-[#07131B]'
                  : 'text-[#64748B] dark:text-[#94A3B8]'
              )}
            >
              <Kanban className="w-3.5 h-3.5" />
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setView('table')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded cursor-pointer',
                view === 'table'
                  ? 'bg-[#123047] text-white dark:bg-[#0D9AA9] dark:text-[#07131B]'
                  : 'text-[#64748B] dark:text-[#94A3B8]'
              )}
            >
              <Table2 className="w-3.5 h-3.5" />
              Table
            </button>
          </div>

          <Button variant="secondary" size="sm" onClick={handleExportCsv}>
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            New Lead
          </Button>
        </div>
      </div>

      {/* Conversion Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Surface className="p-4">
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Total Leads</p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#123047] dark:text-[#EDF2F7]">
            {metrics.totalLeads}
          </p>
        </Surface>
        <Surface className="p-4">
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Active Pipeline Value</p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#123047] dark:text-[#EDF2F7]">
            {formatCurrency(metrics.totalPipelineValue)}
          </p>
        </Surface>
        <Surface className="p-4">
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Converted Revenue</p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#16A34A] dark:text-[#22C55E]">
            {formatCurrency(metrics.convertedValue)}
          </p>
        </Surface>
        <Surface className="p-4">
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Conversion Rate</p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#087E8B] dark:text-[#0D9AA9]">
            {metrics.conversionRate}%
          </p>
        </Surface>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads by contact, company, or inquiry..."
            className="w-full h-9 pl-9 pr-3 text-xs rounded-md bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] focus:border-[#087E8B] focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as 'all' | LeadStage)}
            className="h-9 text-xs w-36"
            aria-label="Filter by stage"
          >
            <option value="all">All Stages</option>
            {STAGES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </Select>
          <Select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="h-9 text-xs w-44"
            aria-label="Filter by source"
          >
            <option value="all">All Sources</option>
            <option value="Chatbot Widget">Chatbot Widget</option>
            <option value="Storefront Inquiry">Storefront Inquiry</option>
            <option value="Demo Request">Demo Request</option>
            <option value="Manual Entry">Manual Entry</option>
          </Select>
        </div>
      </div>

      {/* KANBAN VIEW */}
      {view === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-start">
          {STAGES.map((stage) => {
            const stageLeads = filteredLeads.filter((l) => l.stage === stage);
            const stageSum = stageLeads.reduce((a, b) => a + b.estimatedValue, 0);
            const isOver = dragOverStage === stage;

            return (
              <div
                key={stage}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStage(stage);
                }}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={() => handleDropOnStage(stage)}
                className={cn(
                  'rounded-lg border p-3 min-h-[380px] transition-colors',
                  isOver
                    ? 'bg-[#087E8B]/8 border-[#087E8B] dark:border-[#0D9AA9]'
                    : 'bg-[#F8FAFC] dark:bg-[#0D1721] border-[#E2E8F0] dark:border-[#1E2F40]'
                )}
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E2E8F0] dark:border-[#1E2F40]">
                  <span className="font-display text-xs font-semibold text-[#123047] dark:text-[#EDF2F7]">
                    {stage} <span className="font-mono text-[#64748B] ml-1">{stageLeads.length}</span>
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[#64748B]">
                    {formatCurrency(stageSum)}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {stageLeads.length === 0 ? (
                    <p className="py-8 text-center text-xs text-[#94A3B8]">
                      Drop a lead here
                    </p>
                  ) : (
                    stageLeads.map((lead) => (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={() => setDraggedLeadId(lead.id)}
                        onDragEnd={() => {
                          setDraggedLeadId(null);
                          setDragOverStage(null);
                        }}
                        onClick={() => setSelectedLeadId(lead.id)}
                        className="p-3.5 rounded-md bg-white dark:bg-[#111C27] border border-[#E2E8F0] dark:border-[#1E2F40] hover:border-[#087E8B] dark:hover:border-[#0D9AA9] cursor-pointer transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7] truncate">
                              {lead.name}
                            </p>
                            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
                              {lead.company}
                            </p>
                          </div>
                          <GripVertical className="w-3.5 h-3.5 text-[#94A3B8] shrink-0 mt-0.5" />
                        </div>

                        <p className="mt-2 text-xs text-[#64748B] dark:text-[#94A3B8] line-clamp-2">
                          {lead.inquirySummary}
                        </p>

                        <div className="mt-3 pt-2.5 border-t border-[#E2E8F0] dark:border-[#1E2F40] flex items-center justify-between text-[11px]">
                          <span className="font-mono font-semibold tabular-nums text-[#123047] dark:text-[#EDF2F7]">
                            {formatCurrency(lead.estimatedValue)}
                          </span>
                          <span className="text-[#64748B]">{lead.source}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TANSTACK DATA TABLE VIEW */}
      {view === 'table' && (
        <Surface className="overflow-hidden">
          {filteredLeads.length === 0 ? (
            <EmptyState
              title="No matching leads"
              description="Adjust your search or create a new sales lead."
              actionLabel="Create Lead"
              onAction={() => setCreateOpen(true)}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <tr
                      key={headerGroup.id}
                      className="border-b border-[#E2E8F0] dark:border-[#1E2F40] bg-[#F8FAFC] dark:bg-[#0D1721] text-xs text-[#64748B] dark:text-[#94A3B8]"
                    >
                      {headerGroup.headers.map((header) => (
                        <th key={header.id} className="py-3 px-5 font-medium">
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="inline-flex items-center gap-1.5 hover:text-[#123047] dark:hover:text-white cursor-pointer"
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            <ArrowUpDown className="w-3 h-3 opacity-60" />
                          </button>
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E2F40]">
                  {table.getRowModel().rows.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedLeadId(row.original.id)}
                      className="hover:bg-[#F8FAFC] dark:hover:bg-[#162433] transition-colors cursor-pointer"
                    >
                      {row.getAllCells().map((cell) => (
                        <td key={cell.id} className="py-3 px-5">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Surface>
      )}

      {/* Lead Details Drawer */}
      <Drawer
        open={Boolean(selectedLead)}
        onClose={() => setSelectedLeadId(null)}
        title={selectedLead?.name ?? ''}
        subtitle={selectedLead?.company}
      >
        {selectedLead && (
          <div className="space-y-6 text-sm">
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] dark:border-[#1E2F40]">
              <div>
                <p className="text-xs text-[#64748B]">Estimated Deal Value</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#123047] dark:text-[#EDF2F7]">
                  {formatCurrency(selectedLead.estimatedValue)}
                </p>
              </div>
              <span className="text-xs text-[#64748B]">{selectedLead.source}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#64748B] mb-1">Pipeline Stage</label>
                <Select
                  value={selectedLead.stage}
                  onChange={(e) => {
                    updateLeadStage(selectedLead.id, e.target.value as LeadStage);
                    pushToast({ type: 'success', title: `Stage updated to ${e.target.value}` });
                  }}
                  className="h-9 text-xs"
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="block text-[11px] text-[#64748B] mb-1">Lead Owner</label>
                <Select
                  value={selectedLead.ownerId ?? ''}
                  onChange={(e) => updateLeadOwner(selectedLead.id, e.target.value || null)}
                  className="h-9 text-xs"
                >
                  <option value="">Unassigned</option>
                  {teamMembers.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-[#123047] dark:text-[#EDF2F7]">Contact Information</p>
              <p className="flex items-center gap-2 text-[#2D3741] dark:text-[#CBD5E1]">
                <Mail className="w-3.5 h-3.5 text-[#64748B]" />
                {selectedLead.email}
              </p>
              <p className="flex items-center gap-2 font-mono text-[#2D3741] dark:text-[#CBD5E1]">
                <Phone className="w-3.5 h-3.5 text-[#64748B]" />
                {selectedLead.phone}
              </p>
            </div>

            <div className="space-y-1.5 text-xs">
              <p className="font-semibold text-[#123047] dark:text-[#EDF2F7]">Inquiry Summary</p>
              <p className="p-3 rounded-md bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] text-[#2D3741] dark:text-[#CBD5E1] leading-relaxed">
                {selectedLead.inquirySummary}
              </p>
              {selectedLead.conversationId && (
                <Link
                  to={`/dashboard/inbox?id=${selectedLead.conversationId}`}
                  className="inline-flex items-center gap-1.5 pt-1 font-medium text-[#087E8B] dark:text-[#0D9AA9] hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Inspect originating conversation
                </Link>
              )}
            </div>

            {/* Lead Notes */}
            <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#1E2F40] space-y-3">
              <p className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7]">Notes</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteInput.trim()) return;
                  addLeadNote(selectedLead.id, noteInput);
                  setNoteInput('');
                  pushToast({ type: 'success', title: 'Note saved to lead' });
                }}
                className="flex gap-2"
              >
                <Input
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add a call note or follow-up item..."
                  className="h-9 text-xs"
                />
                <Button type="submit" size="sm" variant="secondary">
                  Add
                </Button>
              </form>

              <div className="space-y-2">
                {selectedLead.notes.length === 0 ? (
                  <p className="text-xs text-[#64748B]">No notes recorded yet.</p>
                ) : (
                  selectedLead.notes.map((n) => (
                    <div
                      key={n.id}
                      className="p-3 rounded-md bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] text-xs"
                    >
                      <p className="text-[#2D3741] dark:text-[#CBD5E1]">{n.text}</p>
                      <p className="mt-1 text-[11px] text-[#64748B]">
                        {n.author} · {formatRelativeTime(n.createdAt)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#1E2F40]">
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  deleteLead(selectedLead.id);
                  setSelectedLeadId(null);
                  pushToast({ type: 'info', title: 'Lead removed from pipeline' });
                }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove Lead
              </Button>
            </div>
          </div>
        )}
      </Drawer>

      {/* Create Lead Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Sales Lead"
        description="New leads immediately update dashboard conversion funnel and revenue metrics."
      >
        <form onSubmit={handleSubmit(onCreateSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Contact name</label>
              <Input {...register('name')} placeholder="Avery Morgan" />
              {errors.name && <p className="mt-1 text-xs text-[#DC2626]">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Company</label>
              <Input {...register('company')} placeholder="Harbor Hospitality" />
              {errors.company && <p className="mt-1 text-xs text-[#DC2626]">{errors.company.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Work email</label>
              <Input type="email" {...register('email')} placeholder="avery@harbor.example" />
              {errors.email && <p className="mt-1 text-xs text-[#DC2626]">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Phone</label>
              <Input {...register('phone')} placeholder="+1 (212) 555-0190" />
              {errors.phone && <p className="mt-1 text-xs text-[#DC2626]">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Estimated value (USD)</label>
              <Input type="number" {...register('estimatedValue')} />
              {errors.estimatedValue && (
                <p className="mt-1 text-xs text-[#DC2626]">{errors.estimatedValue.message}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Initial stage</label>
              <Select {...register('stage')}>
                {STAGES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Inquiry details</label>
            <Textarea
              rows={3}
              {...register('inquirySummary')}
              placeholder="Summarize garment quantities, timeline, or B2B requirements..."
            />
            {errors.inquirySummary && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.inquirySummary.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Create Lead
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
