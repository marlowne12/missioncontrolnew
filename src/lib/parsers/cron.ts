import fs from 'fs';
import path from 'path';
import { formatDistanceToNow } from 'date-fns';
import cronstrue from 'cronstrue';
import { CronJob, CronRun, CronHealth, Activity } from '../types';
import { HOURS_24_MS } from '../constants';

/**
 * Parse jobs.json and return upcoming cron jobs
 */
export function parseCronJobs(jobsContent: string): CronJob[] {
  try {
    const jobs = JSON.parse(jobsContent);
    
    if (!Array.isArray(jobs)) {
      return [];
    }

    return jobs.map((job: any) => ({
      id: job.id || '',
      label: job.label || job.id || 'Unknown Job',
      schedule: job.schedule || '',
      scheduleHuman: parseSchedule(job.schedule),
      nextRunAtMs: job.nextRunAtMs || Date.now(),
      nextRunRelative: job.nextRunAtMs ? formatDistanceToNow(job.nextRunAtMs, { addSuffix: true }) : 'unknown',
      lastRunAtMs: job.lastRunAtMs,
      lastStatus: job.lastStatus || null,
      command: job.command || '',
    }));
  } catch (error) {
    console.error('Error parsing cron jobs:', error);
    return [];
  }
}

/**
 * Parse cron expression to human-readable string
 */
function parseSchedule(schedule: string): string {
  try {
    return cronstrue.toString(schedule);
  } catch {
    return schedule; // Return raw cron if parsing fails
  }
}

/**
 * Read and parse all cron run logs from runs/*.jsonl
 */
export function parseCronRuns(runsDir: string): CronRun[] {
  try {
    if (!fs.existsSync(runsDir)) {
      return [];
    }

    const files = fs.readdirSync(runsDir).filter(f => f.endsWith('.jsonl'));
    const allRuns: CronRun[] = [];

    for (const file of files) {
      const filePath = path.join(runsDir, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n').filter(Boolean);

      for (const line of lines) {
        try {
          const run = JSON.parse(line);
          allRuns.push({
            timestamp: run.timestamp || Date.now(),
            jobId: run.jobId || '',
            status: run.status || 'error',
            duration: run.duration || 0,
            output: run.output,
          });
        } catch {
          // Skip malformed lines
        }
      }
    }

    // Sort by timestamp descending
    return allRuns.sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error('Error parsing cron runs:', error);
    return [];
  }
}

/**
 * Calculate cron health metrics from runs
 */
export function calculateCronHealth(runs: CronRun[]): CronHealth {
  const now = Date.now();
  const last24h = runs.filter(run => (now - run.timestamp) < HOURS_24_MS);

  const totalRuns = last24h.length;
  const successfulRuns = last24h.filter(run => run.status === 'success').length;
  const failedRuns = totalRuns - successfulRuns;
  const successRate = totalRuns > 0 ? (successfulRuns / totalRuns) * 100 : 100;

  // Find last failed job
  const lastFailed = last24h.find(run => run.status !== 'success');

  return {
    totalRuns,
    successfulRuns,
    failedRuns,
    successRate,
    lastFailedJob: lastFailed ? {
      jobId: lastFailed.jobId,
      timestamp: lastFailed.timestamp,
      error: lastFailed.output || 'Unknown error',
    } : undefined,
  };
}

/**
 * Convert recent cron runs to Activity items for timeline
 */
export function cronRunsToActivities(runs: CronRun[], jobsMap: Map<string, CronJob>): Activity[] {
  return runs.slice(0, 10).map(run => {
    const job = jobsMap.get(run.jobId);
    const title = job?.label || run.jobId;
    
    return {
      id: `cron-${run.timestamp}-${run.jobId}`,
      timestamp: run.timestamp,
      type: 'cron',
      title,
      description: `Ran in ${(run.duration / 1000).toFixed(1)}s`,
      status: run.status === 'success' ? 'success' : 'error',
      duration: run.duration,
      icon: run.status === 'success' ? '✅' : '❌',
    };
  });
}
