import { NextResponse } from 'next/server';
import { safeReadFile, getFileMtime } from '@/lib/utils/file';
import { parseTasks, getActionTasks } from '@/lib/parsers/tasks';
import { parseHeartbeat } from '@/lib/parsers/heartbeat';
import { parseContext } from '@/lib/parsers/context';
import { parseCronJobs, parseCronRuns, calculateCronHealth, cronRunsToActivities } from '@/lib/parsers/cron';
import { parsePipeline } from '@/lib/parsers/pipeline';
import { parseContentPipeline } from '@/lib/parsers/content-pipeline';
import {
  TASKS_PATH,
  HEARTBEAT_PATH,
  CONTEXT_PATH,
  CRON_JOBS_PATH,
  CRON_RUNS_DIR,
  PIPELINE_PATH,
  CONTENT_PIPELINE_PATH,
} from '@/lib/constants';
import { parseOpenClawConfig } from '@/lib/parsers/openclaw';
import { DashboardData, ActionItem, Activity, InfrastructureData } from '@/lib/types';

export async function GET() {
  try {
    // Read all files
    const tasksContent = safeReadFile(TASKS_PATH);
    const heartbeatContent = safeReadFile(HEARTBEAT_PATH);
    const contextContent = safeReadFile(CONTEXT_PATH);
    const cronJobsContent = safeReadFile(CRON_JOBS_PATH);
    const pipelineContent = safeReadFile(PIPELINE_PATH);
    const contentPipelineContent = safeReadFile(CONTENT_PIPELINE_PATH);

    // Parse tasks
    const tasksData = tasksContent ? parseTasks(tasksContent) : {
      queue: [],
      active: [],
      done: [],
      stats: { active: 0, queued: 0, completedToday: 0 },
    };

    // Parse heartbeat action items
    const heartbeatItems = heartbeatContent ? parseHeartbeat(heartbeatContent) : [];

    // Get heartbeat file mtime to calculate time blocked
    const heartbeatMtime = getFileMtime(HEARTBEAT_PATH);
    if (heartbeatMtime) {
      const now = Date.now();
      heartbeatItems.forEach(item => {
        item.timeBlockedMs = now - heartbeatMtime;
      });
    }

    // Get action tasks from queue (Marlon-owned or blocked)
    const actionTasks = getActionTasks(tasksData.queue);

    // Convert action tasks to ActionItem format
    const taskActionItems: ActionItem[] = actionTasks.map(task => ({
      id: task.id,
      source: 'tasks' as const,
      title: task.title,
      description: task.blockerReason,
      priority: 'medium' as const, // Default priority for task blockers
      timeBlockedMs: 0, // Could calculate from task metadata if available
      blockerReason: task.blockerReason,
      owner: task.owner,
    }));

    // Combine and sort action items
    const allActionItems = [...heartbeatItems, ...taskActionItems];
    allActionItems.sort((a, b) => {
      // Sort by priority first
      const priorityOrder = { urgent: 3, medium: 2, low: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      
      // Then by time blocked
      return b.timeBlockedMs - a.timeBlockedMs;
    });

    // Parse current focus
    const currentFocus = contextContent ? parseContext(contextContent) : null;

    // Parse cron jobs and runs
    const cronJobs = cronJobsContent ? parseCronJobs(cronJobsContent) : [];
    const cronRuns = parseCronRuns(CRON_RUNS_DIR);
    const cronHealth = calculateCronHealth(cronRuns);

    // Create jobs map for activity conversion
    const jobsMap = new Map(cronJobs.map(job => [job.id, job]));

    // Convert cron runs to activities
    const cronActivities = cronRunsToActivities(cronRuns, jobsMap);

    // Convert done tasks to activities
    const taskActivities: Activity[] = tasksData.done.slice(0, 5).map(task => ({
      id: `task-${task.id}`,
      timestamp: task.completedAt?.getTime() || Date.now(),
      type: 'task',
      title: task.title,
      status: 'success',
      icon: '✅',
    }));

    // Merge and sort activities
    const allActivities = [...cronActivities, ...taskActivities]
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 10);

    // Parse pipeline
    const pipelineStats = pipelineContent ? parsePipeline(pipelineContent) : {
      qualified: 0,
      contacted: 0,
      negotiation: 0,
      clients: 0,
      contactedThisWeek: 0,
    };

    // Parse content pipeline (items in review stage)
    const contentItems = contentPipelineContent ? parseContentPipeline(contentPipelineContent) : [];

    // Parse OpenClaw infrastructure config
    const infrastructure = parseOpenClawConfig();

    // Assemble dashboard data
    const dashboardData: DashboardData & { contentReview?: any[] } = {
      actionItems: allActionItems,
      currentWork: {
        currentFocus: currentFocus || undefined,
        activeTasks: tasksData.active,
        recentActivity: allActivities,
      },
      calendar: {
        upcomingJobs: cronJobs.slice(0, 8),
        upcomingTasks: [], // Sprint 2
      },
      stats: {
        pipeline: pipelineStats,
        tasks: tasksData.stats,
        cronHealth,
      },
      infrastructure: infrastructure || {
        providers: [],
        agents: [],
        channels: [],
        tools: {
          webSearch: { enabled: false, provider: 'none' },
          webFetch: { enabled: false },
          agentToAgent: { enabled: false },
          bash: false,
          skills: [],
          plugins: [],
        },
        gateway: { mode: 'unknown', controlUiOrigin: '' },
        defaultModel: '',
        fallbackModels: [],
      },
      lastUpdated: Date.now(),
      contentReview: contentItems,
    };

    return NextResponse.json({
      success: true,
      data: dashboardData,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Error in dashboard API:', error);
    return NextResponse.json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'DASHBOARD_ERROR',
      },
      timestamp: Date.now(),
    }, { status: 500 });
  }
}
