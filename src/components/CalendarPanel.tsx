import { CronJob } from '@/lib/types';
import { format } from 'date-fns';

interface Props {
  upcomingJobs: CronJob[];
}

export default function CalendarPanel({ upcomingJobs }: Props) {
  if (upcomingJobs.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-4">Upcoming Schedule</h2>
        <div className="text-center py-8">
          <p className="text-slate-400">No scheduled jobs configured</p>
        </div>
      </div>
    );
  }

  // Group jobs by time blocks
  const now = Date.now();
  const next4h = upcomingJobs.filter(job => job.nextRunAtMs - now < 4 * 60 * 60 * 1000);
  const restOfToday = upcomingJobs.filter(job => {
    const diff = job.nextRunAtMs - now;
    return diff >= 4 * 60 * 60 * 1000 && diff < 24 * 60 * 60 * 1000;
  });
  const tomorrow = upcomingJobs.filter(job => {
    const diff = job.nextRunAtMs - now;
    return diff >= 24 * 60 * 60 * 1000 && diff < 48 * 60 * 60 * 1000;
  });

  const statusColors = {
    success: 'text-green-500',
    error: 'text-red-500',
    timeout: 'text-amber-500',
  };

  const renderJob = (job: CronJob) => {
    const statusIcon = job.lastStatus === 'success' ? '✅' : 
                      job.lastStatus === 'error' ? '❌' : 
                      job.lastStatus === 'timeout' ? '⏱️' : '⏸️';

    return (
      <div key={job.id} className="p-3 bg-slate-950/50 border border-slate-800 rounded-md">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <div className="font-medium text-white text-sm mb-1">{job.label}</div>
            <div className="text-xs text-slate-400">
              {format(job.nextRunAtMs, 'h:mm a')} • {job.nextRunRelative}
            </div>
          </div>
          <div className="text-lg flex-shrink-0">{statusIcon}</div>
        </div>
        <div className="text-xs text-slate-500 truncate">
          {job.scheduleHuman}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">Upcoming Schedule</h2>

      {/* Next 4 Hours */}
      {next4h.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">
            Next 4 Hours
          </h3>
          <div className="space-y-2">
            {next4h.map(renderJob)}
          </div>
        </div>
      )}

      {/* Rest of Today */}
      {restOfToday.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">
            Rest of Today
          </h3>
          <div className="space-y-2">
            {restOfToday.map(renderJob)}
          </div>
        </div>
      )}

      {/* Tomorrow */}
      {tomorrow.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">
            Tomorrow
          </h3>
          <div className="space-y-2">
            {tomorrow.map(renderJob)}
          </div>
        </div>
      )}

      {next4h.length === 0 && restOfToday.length === 0 && tomorrow.length === 0 && (
        <p className="text-slate-500 text-sm italic">No jobs scheduled in next 48 hours</p>
      )}
    </div>
  );
}
