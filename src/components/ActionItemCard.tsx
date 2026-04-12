import { ActionItem } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

interface Props {
  item: ActionItem;
}

export default function ActionItemCard({ item }: Props) {
  const priorityColors = {
    urgent: 'border-l-4 border-red-500 bg-red-950/20',
    medium: 'border-l-4 border-amber-500 bg-amber-950/20',
    low: 'border-l-4 border-slate-500 bg-slate-950/20',
  };

  const priorityIcons = {
    urgent: '🔴',
    medium: '🟡',
    low: '⚪',
  };

  const timeBlocked = item.timeBlockedMs > 0
    ? formatDistanceToNow(Date.now() - item.timeBlockedMs, { addSuffix: false })
    : null;

  return (
    <div className={`p-4 rounded-md ${priorityColors[item.priority]}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{priorityIcons[item.priority]}</span>
            <h3 className="font-semibold text-white text-base line-clamp-2">
              {item.title}
            </h3>
          </div>

          {item.description && (
            <p className="text-sm text-slate-400 mt-2 line-clamp-3">
              {item.description}
            </p>
          )}

          {item.blockerReason && (
            <p className="text-sm text-amber-400 mt-2">
              <span className="font-semibold">Blocked:</span> {item.blockerReason}
            </p>
          )}

          <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
            <span className="capitalize">Source: {item.source}</span>
            {item.owner && <span>Owner: {item.owner}</span>}
            {timeBlocked && <span>⏱️ {timeBlocked}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
