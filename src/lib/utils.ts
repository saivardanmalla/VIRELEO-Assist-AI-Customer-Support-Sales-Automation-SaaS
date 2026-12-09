import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { KnowledgeSource, SourceCitation } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const diffMins = Math.max(1, Math.floor(diffMs / 60000));
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(isoDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatTimestamp(isoDate: string): string {
  return new Date(isoDate).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Simulated FAQ / Knowledge Base matcher.
 * Clearly transparent deterministic keyword-overlap matching used during frontend demo phase.
 * Designed to be replaced by a real Supabase pgvector + LLM RAG service in Phase 2.
 */
export function matchSimulatedKnowledge(
  query: string,
  sources: KnowledgeSource[],
  fallbackMessage: string
): {
  reply: string;
  citations: SourceCitation[];
  isFallback: boolean;
} {
  const normalized = query.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
  const tokens = normalized
    .split(/\s+/)
    .filter((t) => t.length > 2 && !['the', 'and', 'for', 'with', 'how', 'what', 'can', 'you', 'are', 'your', 'does', 'have', 'this', 'that'].includes(t));

  const activeSources = sources.filter((s) => s.active && s.processingState === 'Indexed (Simulated)');

  let bestSource: KnowledgeSource | null = null;
  let bestScore = 0;

  for (const src of activeSources) {
    const haystack = `${src.title} ${src.question ?? ''} ${src.category} ${src.content}`.toLowerCase();
    let score = 0;
    for (const token of tokens) {
      if (haystack.includes(token)) {
        score += (src.title.toLowerCase().includes(token) || (src.question?.toLowerCase().includes(token) ?? false)) ? 3 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestSource = src;
    }
  }

  if (bestSource && bestScore >= 2) {
    return {
      reply: bestSource.content,
      citations: [
        {
          sourceId: bestSource.id,
          title: bestSource.title,
          snippet: bestSource.content.slice(0, 115) + (bestSource.content.length > 115 ? '...' : ''),
        },
      ],
      isFallback: false,
    };
  }

  return {
    reply: fallbackMessage,
    citations: [],
    isFallback: true,
  };
}
