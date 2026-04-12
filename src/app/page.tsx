'use client';

import { useEffect, useState } from 'react';
import { DashboardData, ContentItem } from '@/lib/types';
import ActionItemsPanel from '@/components/ActionItemsPanel';
import CurrentWorkPanel from '@/components/CurrentWorkPanel';
import CalendarPanel from '@/components/CalendarPanel';
import QuickStatsPanel from '@/components/QuickStatsPanel';
import ContentApprovalPanel from '@/components/ContentApprovalPanel';
import RefreshButton from '@/components/RefreshButton';
import ProvidersPanel from '@/components/ProvidersPanel';
import AgentsPanel from '@/components/AgentsPanel';
import ChannelsToolsPanel from '@/components/ChannelsToolsPanel';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [contentReview, setContentReview] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchDashboard = async () => {
    try {
      setError(null);
      const response = await fetch('/api/dashboard');
      const result = await response.json();

      if (result.success) {
        setData(result.data);
        setContentReview(result.data.contentReview || []);
        setLastUpdated(new Date(result.timestamp));
      } else {
        setError(result.error?.message || 'Failed to load dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchDashboard();
  }, []);

  // Auto-refresh every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchDashboard();
    }, 60000); // 60s

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-slate-400 text-lg">Loading Mission Control...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-red-500 text-lg">Error: {error}</div>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const infra = data.infrastructure;

  return (
    <main className="min-h-screen bg-gray-950 text-slate-100 p-4 md:p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Mission Control</h1>
          <p className="text-slate-400 text-sm">
            Last updated: {lastUpdated?.toLocaleTimeString() || 'Never'}
          </p>
        </div>
        <RefreshButton onRefresh={fetchDashboard} />
      </div>

      {/* Operations Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-8">
        {/* Content Approval Panel (Sprint 2 - Priority Feature) */}
        {contentReview.length > 0 && (
          <ContentApprovalPanel
            items={contentReview}
            onApprovalComplete={fetchDashboard}
          />
        )}

        {/* Action Items Panel */}
        <ActionItemsPanel items={data.actionItems} />

        {/* Current Work Panel */}
        <CurrentWorkPanel
          currentFocus={data.currentWork.currentFocus}
          activeTasks={data.currentWork.activeTasks}
          recentActivity={data.currentWork.recentActivity}
        />

        {/* Calendar Panel */}
        <CalendarPanel upcomingJobs={data.calendar.upcomingJobs} />

        {/* Quick Stats Panel */}
        <QuickStatsPanel stats={data.stats} />
      </div>

      {/* Infrastructure Section */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-1">Infrastructure</h2>
        <p className="text-slate-500 text-sm mb-4">
          OpenClaw ecosystem — {infra.agents.length} agents, {infra.providers.length} providers, {infra.channels.length} channels
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Agents Panel */}
        <AgentsPanel agents={infra.agents} />

        {/* LLM Providers Panel */}
        <ProvidersPanel
          providers={infra.providers}
          defaultModel={infra.defaultModel}
          fallbackModels={infra.fallbackModels}
        />

        {/* Channels & Tools Panel */}
        <ChannelsToolsPanel
          channels={infra.channels}
          tools={infra.tools}
          gateway={infra.gateway}
        />
      </div>
    </main>
  );
}
