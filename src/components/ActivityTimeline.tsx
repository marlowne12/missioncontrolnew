import { Activity } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

interface Props {
  activities: Activity[];
}

export default function ActivityTimeline({ activities }: Props) {
  if (activities.length === 0) {
    return (
      <p className="text-slate-500 text-sm italic">No recent activity</p>
    );
  }

  return (
    <div className="space-y-2">
      {activities.map(activity => (
        <div
          key={activity.id}
          className="flex items-start gap-3 p-2 rounded-md hover:bg-slate-950/50 transition-colors"
        >
          <div className="text-lg flex-shrink-0 mt-0.5">{activity.icon}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium text-white line-clamp-1">
                {activity.title}
              </p>
              <span className="text-xs text-slate-500 whitespace-nowrap">
                {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
              </span>
            </div>
            {activity.description && (
              <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                {activity.description}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
