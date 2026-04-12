import { Task, Activity } from '@/lib/types';
import ActivityTimeline from './ActivityTimeline';

interface Props {
  currentFocus?: string | null;
  activeTasks: Task[];
  recentActivity: Activity[];
}

export default function CurrentWorkPanel({ currentFocus, activeTasks, recentActivity }: Props) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">Max&apos;s Current Work</h2>

      {/* Current Focus */}
      {currentFocus && (
        <div className="mb-6 p-4 bg-blue-950/30 border border-blue-900/50 rounded-md">
          <div className="text-sm font-semibold text-blue-400 mb-2">🎯 Current Focus</div>
          <p className="text-slate-300 text-sm whitespace-pre-wrap">{currentFocus}</p>
        </div>
      )}

      {/* Active Tasks */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">
          Now Playing
        </h3>
        {activeTasks.length === 0 ? (
          <p className="text-slate-500 text-sm italic">Max is idle — ready for new work</p>
        ) : (
          <div className="space-y-2">
            {activeTasks.slice(0, 3).map(task => (
              <div
                key={task.id}
                className="p-3 bg-slate-950/50 border border-slate-800 rounded-md"
              >
                <div className="font-medium text-white text-sm mb-1">{task.title}</div>
                {task.progress && (
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                      <span>Progress</span>
                      <span>{task.progress.current}/{task.progress.total}</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-1.5">
                      <div
                        className="bg-blue-500 h-1.5 rounded-full"
                        style={{ width: `${(task.progress.current / task.progress.total) * 100}%` }}
                      />
                    </div>
                  </div>
                )}
                {task.owner && (
                  <div className="text-xs text-slate-500 mt-2">Owner: {task.owner}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div>
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">
          Recent Activity
        </h3>
        <ActivityTimeline activities={recentActivity} />
      </div>
    </div>
  );
}
