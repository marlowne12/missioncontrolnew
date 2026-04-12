import { DashboardData } from '@/lib/types';
import StatCard from './StatCard';
import {
  TASK_HEALTH_THRESHOLDS,
  CRON_HEALTH_THRESHOLDS,
  PIPELINE_HEALTH_THRESHOLDS,
} from '@/lib/constants';

interface Props {
  stats: DashboardData['stats'];
}

export default function QuickStatsPanel({ stats }: Props) {
  // Calculate health colors
  const taskHealth = 
    stats.tasks.active <= TASK_HEALTH_THRESHOLDS.active.green &&
    stats.tasks.queued <= TASK_HEALTH_THRESHOLDS.queue.green
      ? 'green'
      : stats.tasks.active <= TASK_HEALTH_THRESHOLDS.active.yellow &&
        stats.tasks.queued <= TASK_HEALTH_THRESHOLDS.queue.yellow
      ? 'yellow'
      : 'red';

  const cronHealth =
    stats.cronHealth.successRate >= CRON_HEALTH_THRESHOLDS.green
      ? 'green'
      : stats.cronHealth.successRate >= CRON_HEALTH_THRESHOLDS.yellow
      ? 'yellow'
      : 'red';

  const pipelineHealth =
    stats.pipeline.contactedThisWeek >= PIPELINE_HEALTH_THRESHOLDS.green
      ? 'green'
      : stats.pipeline.contactedThisWeek >= PIPELINE_HEALTH_THRESHOLDS.yellow
      ? 'yellow'
      : 'red';

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">Quick Stats</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Pipeline Stats */}
        <StatCard
          title="Pipeline"
          value={`${stats.pipeline.qualified} leads`}
          subtitle={`${stats.pipeline.contactedThisWeek} contacted this week`}
          health={pipelineHealth}
          icon="📊"
        />

        {/* Task Stats */}
        <StatCard
          title="Tasks"
          value={`${stats.tasks.active} active`}
          subtitle={`${stats.tasks.queued} queued, ${stats.tasks.completedToday} done today`}
          health={taskHealth}
          icon="✅"
        />

        {/* Cron Health */}
        <StatCard
          title="Cron Health"
          value={`${stats.cronHealth.successRate.toFixed(1)}%`}
          subtitle={`${stats.cronHealth.successfulRuns}/${stats.cronHealth.totalRuns} successful (24h)`}
          health={cronHealth}
          icon="⚙️"
        />

        {/* Additional Info */}
        <StatCard
          title="Business"
          value={`${stats.pipeline.clients} clients`}
          subtitle={`${stats.pipeline.negotiation} in negotiation`}
          health="green"
          icon="💼"
        />
      </div>

      {/* Last Failed Job (if any) */}
      {stats.cronHealth.lastFailedJob && (
        <div className="mt-4 p-3 bg-red-950/20 border border-red-900/50 rounded-md">
          <div className="text-sm font-semibold text-red-400 mb-1">
            ⚠️ Last Failed Job
          </div>
          <div className="text-xs text-slate-400">
            {stats.cronHealth.lastFailedJob.jobId} •{' '}
            {new Date(stats.cronHealth.lastFailedJob.timestamp).toLocaleTimeString()}
          </div>
          {stats.cronHealth.lastFailedJob.error && (
            <div className="text-xs text-slate-500 mt-1 line-clamp-2">
              {stats.cronHealth.lastFailedJob.error}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
