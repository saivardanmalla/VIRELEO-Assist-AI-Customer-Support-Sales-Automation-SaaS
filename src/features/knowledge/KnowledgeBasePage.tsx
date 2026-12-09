import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Edit3,
  FileText,
  FileUp,
  Globe,
  HelpCircle,
  Plus,
  Search,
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
import { cn, formatNumber, formatRelativeTime } from '../../lib/utils';
import type { KnowledgeSource, KnowledgeSourceType } from '../../types';

export function KnowledgeBasePage() {
  const sources = useAppStore((s) => s.knowledgeSources);
  const addKnowledgeSource = useAppStore((s) => s.addKnowledgeSource);
  const updateKnowledgeSource = useAppStore((s) => s.updateKnowledgeSource);
  const toggleKnowledgeSourceActive = useAppStore((s) => s.toggleKnowledgeSourceActive);
  const deleteKnowledgeSource = useAppStore((s) => s.deleteKnowledgeSource);
  const pushToast = useAppStore((s) => s.pushToast);

  const [typeFilter, setTypeFilter] = useState<'all' | KnowledgeSourceType>('all');
  const [search, setSearch] = useState('');
  const [selectedSource, setSelectedSource] = useState<KnowledgeSource | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'upload' | 'url' | 'edit' | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<KnowledgeSource | null>(null);
  const [simulatedErrorBanner, setSimulatedErrorBanner] = useState(false);

  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formType, setFormType] = useState<'faq' | 'article'>('faq');
  const [title, setTitle] = useState('');
  const [question, setQuestion] = useState('');
  const [category, setCategory] = useState('Delivery');
  const [content, setContent] = useState('');
  const [importUrl, setImportUrl] = useState('');
  const [uploadFile, setUploadFile] = useState<{ name: string; sizeKb: number; ext: 'pdf' | 'txt' } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const filteredSources = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sources.filter((src) => {
      if (typeFilter !== 'all' && src.type !== typeFilter) return false;
      if (!q) return true;
      return (
        src.title.toLowerCase().includes(q) ||
        src.category.toLowerCase().includes(q) ||
        src.content.toLowerCase().includes(q)
      );
    });
  }, [sources, typeFilter, search]);

  const activeCount = sources.filter((s) => s.active).length;
  const totalHits = sources.reduce((acc, s) => acc + s.hitCount, 0);
  const totalChunks = sources.reduce((acc, s) => acc + s.chunkCount, 0);

  const openCreateModal = () => {
    setFormError(null);
    setEditingId(null);
    setFormType('faq');
    setTitle('');
    setQuestion('');
    setCategory('General');
    setContent('');
    setModalMode('create');
  };

  const openEditModal = (src: KnowledgeSource) => {
    setFormError(null);
    setEditingId(src.id);
    setFormType(src.type === 'article' ? 'article' : 'faq');
    setTitle(src.title);
    setQuestion(src.question ?? '');
    setCategory(src.category);
    setContent(src.content);
    setModalMode('edit');
  };

  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setFormError('Title and content are required.');
      return;
    }
    if (modalMode === 'edit' && editingId) {
      updateKnowledgeSource(editingId, {
        title: title.trim(),
        question: question.trim() || undefined,
        category,
        content: content.trim(),
      });
      pushToast({ type: 'success', title: 'Knowledge source updated' });
    } else {
      addKnowledgeSource({
        type: formType,
        title: title.trim(),
        question: formType === 'faq' ? (question.trim() || title.trim()) : undefined,
        category,
        content: content.trim(),
        active: true,
        chunkCount: Math.max(2, Math.ceil(content.length / 95)),
      });
      pushToast({
        type: 'success',
        title: 'Knowledge source added',
        description: 'Simulating chunking and vector indexing...',
      });
    }
    setModalMode(null);
  };

  const handleSimulatedUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      setFormError('Select a PDF or TXT file to simulate upload.');
      return;
    }
    addKnowledgeSource({
      type: uploadFile.ext,
      title: uploadFile.name.replace(/\.(pdf|txt)$/i, ''),
      fileName: uploadFile.name,
      fileSizeKb: uploadFile.sizeKb,
      category: category || 'Documentation',
      content:
        content.trim() ||
        `Extracted policy summary from ${uploadFile.name}. Simulated document text available for demo matching.`,
      active: true,
      chunkCount: Math.max(4, Math.min(24, Math.round(uploadFile.sizeKb / 40) + 3)),
    });
    pushToast({
      type: 'info',
      title: `Uploading ${uploadFile.name} (Simulated)`,
      description: 'Embedding generation is simulated during frontend phase.',
    });
    setUploadFile(null);
    setContent('');
    setModalMode(null);
  };

  const handleUrlImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importUrl.trim().startsWith('http')) {
      setFormError('Enter a valid http:// or https:// website URL.');
      return;
    }
    const hostPath = importUrl.replace(/^https?:\/\//, '');
    addKnowledgeSource({
      type: 'url',
      title: title.trim() || `Web Import: ${hostPath}`,
      url: importUrl.trim(),
      category: category || 'Website',
      content:
        content.trim() ||
        `Simulated extracted web content from ${importUrl.trim()} covering product specifications, policies, and support details.`,
      active: true,
      chunkCount: 6,
    });
    pushToast({
      type: 'info',
      title: 'Website URL queued for simulated indexing',
    });
    setImportUrl('');
    setTitle('');
    setContent('');
    setModalMode(null);
  };

  const typeIcon = (t: KnowledgeSourceType) => {
    if (t === 'faq') return <HelpCircle className="w-3.5 h-3.5 text-[#087E8B]" />;
    if (t === 'url') return <Globe className="w-3.5 h-3.5 text-[#087E8B]" />;
    if (t === 'pdf' || t === 'txt') return <FileText className="w-3.5 h-3.5 text-[#087E8B]" />;
    return <BookOpen className="w-3.5 h-3.5 text-[#087E8B]" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Knowledge Grounding · Simulated Document Chunking & Indexing
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#123047] dark:text-[#EDF2F7]">
            Knowledge Base
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => { setFormError(null); setModalMode('url'); }}>
            <Globe className="w-3.5 h-3.5" />
            Import URL
          </Button>
          <Button variant="secondary" size="sm" onClick={() => { setFormError(null); setModalMode('upload'); }}>
            <FileUp className="w-3.5 h-3.5" />
            Upload PDF / TXT
          </Button>
          <Button size="sm" onClick={openCreateModal}>
            <Plus className="w-3.5 h-3.5" />
            Add FAQ / Article
          </Button>
        </div>
      </div>

      {/* Overview Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Sources', value: formatNumber(sources.length) },
          { label: 'Active in Assistant', value: `${activeCount} / ${sources.length}` },
          { label: 'Simulated Chunks', value: formatNumber(totalChunks) },
          { label: 'Matched Citations', value: formatNumber(totalHits) },
        ].map((stat) => (
          <Surface key={stat.label} className="p-4">
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{stat.label}</p>
            <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-[#123047] dark:text-[#EDF2F7]">
              {stat.value}
            </p>
          </Surface>
        ))}
      </div>

      {/* Optional Error State Demo Banner */}
      {simulatedErrorBanner && (
        <div className="p-4 rounded-lg bg-[#DC2626]/8 border border-[#DC2626]/25 flex items-center justify-between gap-4 text-xs text-[#DC2626] dark:text-[#EF4444]">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              Simulated indexing warning: Remote URL crawler timed out while refreshing an external sitemap. Retry when backend worker is online.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSimulatedErrorBanner(false)}
            className="font-medium underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <Surface className="overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] dark:border-[#1E2F40] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search titles, categories, or content..."
              className="w-full h-9 pl-9 pr-3 text-xs rounded-md bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] focus:border-[#087E8B] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-0.5 rounded-md bg-[#F1F6F8] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40]">
              {(['all', 'faq', 'article', 'pdf', 'txt', 'url'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={cn(
                    'px-2.5 py-1 text-xs font-medium rounded uppercase transition-colors cursor-pointer',
                    typeFilter === t
                      ? 'bg-white dark:bg-[#162433] text-[#123047] dark:text-white shadow-xs'
                      : 'text-[#64748B] dark:text-[#94A3B8]'
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSimulatedErrorBanner((v) => !v)}
              className="text-xs text-[#64748B] hover:text-[#123047] dark:hover:text-white underline cursor-pointer"
            >
              {simulatedErrorBanner ? 'Hide error demo' : 'Preview error state'}
            </button>
          </div>
        </div>

        {/* Sources Table */}
        {filteredSources.length === 0 ? (
          <EmptyState
            title="No knowledge sources match your filter"
            description="Add a new FAQ, upload a policy file, or clear your current search filter."
            actionLabel="Clear filters"
            onAction={() => {
              setTypeFilter('all');
              setSearch('');
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-[#1E2F40] bg-[#F8FAFC] dark:bg-[#0D1721] text-xs text-[#64748B] dark:text-[#94A3B8]">
                  <th className="py-3 px-5 font-medium">Source</th>
                  <th className="py-3 px-4 font-medium">Category</th>
                  <th className="py-3 px-4 font-medium">Processing</th>
                  <th className="py-3 px-4 font-medium text-right">Chunks</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Updated</th>
                  <th className="py-3 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E2F40]">
                {filteredSources.map((src) => (
                  <tr
                    key={src.id}
                    className="hover:bg-[#F8FAFC] dark:hover:bg-[#162433] transition-colors"
                  >
                    <td className="py-3 px-5">
                      <button
                        type="button"
                        onClick={() => setSelectedSource(src)}
                        className="text-left group cursor-pointer"
                      >
                        <p className="font-medium text-[#123047] dark:text-[#EDF2F7] group-hover:text-[#087E8B] flex items-center gap-2">
                          {typeIcon(src.type)}
                          <span>{src.title}</span>
                        </p>
                        <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8] line-clamp-1 max-w-md">
                          {src.url || src.fileName || src.content}
                        </p>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {src.category}
                    </td>
                    <td className="py-3 px-4">
                      <StatusText
                        tone={
                          src.processingState === 'Indexed (Simulated)'
                            ? 'success'
                            : src.processingState === 'Processing (Simulated)'
                              ? 'warning'
                              : 'error'
                        }
                        label={src.processingState}
                      />
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {src.chunkCount}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => toggleKnowledgeSourceActive(src.id)}
                        className={cn(
                          'text-xs font-medium cursor-pointer hover:underline',
                          src.active
                            ? 'text-[#087E8B] dark:text-[#0D9AA9]'
                            : 'text-[#64748B] dark:text-[#94A3B8]'
                        )}
                      >
                        {src.active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#64748B]">
                      {formatRelativeTime(src.updatedAt)}
                    </td>
                    <td className="py-3 px-5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(src)}
                          aria-label={`Edit ${src.title}`}
                          className="p-1.5 rounded text-[#64748B] hover:text-[#123047] dark:hover:text-white cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(src)}
                          aria-label={`Delete ${src.title}`}
                          className="p-1.5 rounded text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Surface>

      {/* Source Details & Preview Drawer */}
      <Drawer
        open={Boolean(selectedSource)}
        onClose={() => setSelectedSource(null)}
        title={selectedSource?.title ?? ''}
        subtitle={
          selectedSource
            ? `${selectedSource.type.toUpperCase()} · ${selectedSource.category} · ${selectedSource.chunkCount} chunks`
            : undefined
        }
      >
        {selectedSource && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between py-2.5 border-b border-[#E2E8F0] dark:border-[#1E2F40] text-xs">
              <span className="text-[#64748B]">Processing Status</span>
              <StatusText
                tone={selectedSource.processingState === 'Indexed (Simulated)' ? 'success' : 'warning'}
                label={selectedSource.processingState}
              />
            </div>
            <div className="flex items-center justify-between py-2.5 border-b border-[#E2E8F0] dark:border-[#1E2F40] text-xs">
              <span className="text-[#64748B]">Simulated Citations</span>
              <span className="font-mono tabular-nums font-medium">{selectedSource.hitCount} matches</span>
            </div>
            {selectedSource.question && (
              <div>
                <p className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7] mb-1">
                  Target Question
                </p>
                <p className="text-sm text-[#2D3741] dark:text-[#CBD5E1]">{selectedSource.question}</p>
              </div>
            )}
            <div>
              <p className="text-xs font-semibold text-[#123047] dark:text-[#EDF2F7] mb-1.5">
                Indexed Content Preview
              </p>
              <div className="p-4 rounded-md bg-[#F8FAFC] dark:bg-[#0D1721] border border-[#E2E8F0] dark:border-[#1E2F40] text-sm leading-relaxed text-[#2D3741] dark:text-[#CBD5E1]">
                {selectedSource.content}
              </div>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  const target = selectedSource;
                  setSelectedSource(null);
                  openEditModal(target);
                }}
              >
                Edit Source
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  toggleKnowledgeSourceActive(selectedSource.id);
                  setSelectedSource({ ...selectedSource, active: !selectedSource.active });
                }}
              >
                {selectedSource.active ? 'Deactivate' : 'Activate'}
              </Button>
            </div>
          </div>
        )}
      </Drawer>

      {/* Create / Edit FAQ or Article Modal */}
      <Modal
        open={modalMode === 'create' || modalMode === 'edit'}
        onClose={() => setModalMode(null)}
        title={modalMode === 'edit' ? 'Edit Knowledge Source' : 'Add FAQ or Help Article'}
        description="Published active sources are immediately searchable in simulated chatbot previews."
      >
        <form onSubmit={handleSaveManual} className="space-y-4">
          {formError && <p className="text-xs text-[#DC2626]">{formError}</p>}
          {modalMode === 'create' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Source type</label>
                <Select value={formType} onChange={(e) => setFormType(e.target.value as 'faq' | 'article')}>
                  <option value="faq">FAQ Entry</option>
                  <option value="article">Help Article</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Category</label>
                <Input value={category} onChange={(e) => setCategory(e.target.value)} />
              </div>
            </div>
          )}
          <div>
            <label className="block text-xs font-medium mb-1">Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Expedited Courier Options"
            />
          </div>
          {formType === 'faq' && (
            <div>
              <label className="block text-xs font-medium mb-1">Customer question phrasing</label>
              <Input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. Do you offer overnight shipping?"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium mb-1">Verified answer / content</label>
            <Textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Enter accurate policy text..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setModalMode(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              {modalMode === 'edit' ? 'Save Changes' : 'Publish Source'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Upload PDF / TXT Modal */}
      <Modal
        open={modalMode === 'upload'}
        onClose={() => setModalMode(null)}
        title="Upload Document (Simulated)"
        description="PDF and TXT parsing and embedding generation are simulated during the frontend phase."
      >
        <form onSubmit={handleSimulatedUpload} className="space-y-4">
          {formError && <p className="text-xs text-[#DC2626]">{formError}</p>}
          <label className="block p-6 rounded-md border border-dashed border-[#CBD5E1] dark:border-[#24384D] bg-[#F8FAFC] dark:bg-[#0D1721] text-center cursor-pointer hover:border-[#087E8B]">
            <FileUp className="w-6 h-6 text-[#087E8B] mx-auto mb-2" />
            <p className="text-xs font-medium text-[#123047] dark:text-[#EDF2F7]">
              {uploadFile ? `${uploadFile.name} (${uploadFile.sizeKb} KB)` : 'Select a .PDF or .TXT file'}
            </p>
            <p className="text-[11px] text-[#64748B] mt-1">Simulated browser-only parsing</p>
            <input
              type="file"
              accept=".pdf,.txt"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setUploadFile({
                    name: f.name,
                    sizeKb: Math.max(1, Math.round(f.size / 1024)),
                    ext: f.name.toLowerCase().endsWith('.txt') ? 'txt' : 'pdf',
                  });
                }
              }}
            />
          </label>
          <div>
            <label className="block text-xs font-medium mb-1">Category</label>
            <Input value={category} onChange={(e) => setCategory(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Summary snippet for demo matching</label>
            <Textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Optional summary text used for simulated keyword matching..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setModalMode(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Simulate Upload & Index
            </Button>
          </div>
        </form>
      </Modal>

      {/* URL Import Modal */}
      <Modal
        open={modalMode === 'url'}
        onClose={() => setModalMode(null)}
        title="Import Website URL (Simulated)"
        description="Simulate crawling a help center or policy URL into your workspace knowledge base."
      >
        <form onSubmit={handleUrlImport} className="space-y-4">
          {formError && <p className="text-xs text-[#DC2626]">{formError}</p>}
          <div>
            <label className="block text-xs font-medium mb-1">Page URL</label>
            <Input
              value={importUrl}
              onChange={(e) => setImportUrl(e.target.value)}
              placeholder="https://kestrelapparel.example/warranty"
              className="font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Display title</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Garment Warranty Policy" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Extracted content preview (optional)</label>
            <Textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Summary content..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setModalMode(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Import URL
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove Knowledge Source"
        description="This immediately removes the entry from simulated assistant matching."
        maxWidthClass="max-w-sm"
      >
        <p className="text-sm text-[#2D3741] dark:text-[#CBD5E1]">
          Are you sure you want to delete <span className="font-semibold">{deleteTarget?.title}</span>?
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              if (deleteTarget) {
                deleteKnowledgeSource(deleteTarget.id);
                pushToast({ type: 'info', title: 'Knowledge source removed' });
                setDeleteTarget(null);
              }
            }}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
