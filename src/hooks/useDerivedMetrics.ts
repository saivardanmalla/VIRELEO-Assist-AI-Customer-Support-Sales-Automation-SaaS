import { useMemo } from 'react';
import { useAppStore } from '../stores/useAppStore';
import type { DateRangeKey, LeadStage } from '../types';

const RANGE_MULTIPLIER: Record<DateRangeKey, number> = {
  '7d': 1,
  '14d': 2,
  '30d': 4,
  '90d': 11,
};

export function useDerivedMetrics(customRange?: DateRangeKey) {
  const conversations = useAppStore((s) => s.conversations);
  const leads = useAppStore((s) => s.leads);
  const knowledgeSources = useAppStore((s) => s.knowledgeSources);
  const workspaces = useAppStore((s) => s.workspaces);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const storeRange = useAppStore((s) => s.dateRange);

  const range = customRange ?? storeRange;

  return useMemo(() => {
    const activeWorkspace =
      workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];

    const totalConversations = conversations.length;
    const openCount = conversations.filter((c) => c.status === 'open').length;
    const waitingCount = conversations.filter((c) => c.status === 'waiting').length;
    const resolvedCount = conversations.filter((c) => c.status === 'resolved').length;
    const unassignedCount = conversations.filter((c) => !c.assignedAgentId).length;

    const aiResolvedCount = conversations.filter(
      (c) => c.status === 'resolved' && c.resolvedBy === 'ai'
    ).length;
    const humanResolvedCount = conversations.filter(
      (c) => c.status === 'resolved' && c.resolvedBy === 'human'
    ).length;

    const fallbackCount = conversations.filter((c) => c.hasFallback).length;
    const fallbackRate =
      totalConversations > 0
        ? Math.round((fallbackCount / totalConversations) * 100)
        : 0;

    const resolutionRate =
      totalConversations > 0
        ? Math.round((resolvedCount / totalConversations) * 100)
        : 0;

    const totalLeads = leads.length;
    const stageCounts: Record<LeadStage, number> = {
      New: 0,
      Contacted: 0,
      Qualified: 0,
      Converted: 0,
      Lost: 0,
    };
    let totalPipelineValue = 0;
    let convertedValue = 0;

    for (const lead of leads) {
      stageCounts[lead.stage] += 1;
      if (lead.stage !== 'Lost') {
        totalPipelineValue += lead.estimatedValue;
      }
      if (lead.stage === 'Converted') {
        convertedValue += lead.estimatedValue;
      }
    }

    const conversionRate =
      totalLeads > 0 ? Math.round((stageCounts.Converted / totalLeads) * 100) : 0;

    const activeKnowledgeCount = knowledgeSources.filter((k) => k.active).length;
    const totalKnowledgeHits = knowledgeSources.reduce((acc, k) => acc + k.hitCount, 0);

    // Derive trend series anchored directly to current conversation & lead totals
    const mult = RANGE_MULTIPLIER[range];
    const labels =
      range === '7d'
        ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        : range === '14d'
          ? ['Day 1', 'Day 3', 'Day 5', 'Day 7', 'Day 9', 'Day 11', 'Day 14']
          : range === '30d'
            ? ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4']
            : ['Month 1', 'Month 2', 'Month 3'];

    const activitySeries = labels.map((label, idx) => {
      const weight = 0.72 + ((idx * 17) % 5) * 0.11;
      const ai = Math.max(1, Math.round((aiResolvedCount + 1) * mult * weight));
      const human = Math.max(1, Math.round((humanResolvedCount + openCount) * (mult * 0.45) * weight));
      const fallbacks = Math.max(0, Math.round((fallbackCount * mult * 0.25) * weight));
      const capturedLeads = Math.max(1, Math.round((totalLeads / labels.length) * (0.8 + idx * 0.12)));
      return {
        label,
        total: ai + human,
        aiResolved: ai,
        humanHandled: human,
        fallbacks,
        leads: capturedLeads,
      };
    });

    const resolutionBreakdown = [
      { name: 'AI Resolved', value: aiResolvedCount, color: '#087E8B' },
      { name: 'Human Resolved', value: humanResolvedCount, color: '#123047' },
      { name: 'Open / Active', value: openCount, color: '#64748B' },
      { name: 'Waiting Handoff', value: waitingCount, color: '#D97706' },
    ];

    const leadFunnel = [
      { stage: 'Captured', count: totalLeads, value: totalPipelineValue },
      {
        stage: 'Contacted+',
        count: stageCounts.Contacted + stageCounts.Qualified + stageCounts.Converted,
        value: leads
          .filter((l) => ['Contacted', 'Qualified', 'Converted'].includes(l.stage))
          .reduce((a, b) => a + b.estimatedValue, 0),
      },
      {
        stage: 'Qualified+',
        count: stageCounts.Qualified + stageCounts.Converted,
        value: leads
          .filter((l) => ['Qualified', 'Converted'].includes(l.stage))
          .reduce((a, b) => a + b.estimatedValue, 0),
      },
      { stage: 'Converted', count: stageCounts.Converted, value: convertedValue },
    ];

    const leadStatusChart = (['New', 'Contacted', 'Qualified', 'Converted', 'Lost'] as LeadStage[]).map(
      (stage) => ({
        stage,
        count: stageCounts[stage],
      })
    );

    const aiUsagePercent = Math.min(
      100,
      Math.round((activeWorkspace.monthlyAiRequests / activeWorkspace.monthlyAiLimit) * 100)
    );

    return {
      activeWorkspace,
      totalConversations,
      openCount,
      waitingCount,
      resolvedCount,
      unassignedCount,
      aiResolvedCount,
      humanResolvedCount,
      fallbackCount,
      fallbackRate,
      resolutionRate,
      totalLeads,
      stageCounts,
      totalPipelineValue,
      convertedValue,
      conversionRate,
      activeKnowledgeCount,
      totalKnowledgeHits,
      activitySeries,
      resolutionBreakdown,
      leadFunnel,
      leadStatusChart,
      aiUsagePercent,
    };
  }, [conversations, leads, knowledgeSources, workspaces, activeWorkspaceId, range]);
}
