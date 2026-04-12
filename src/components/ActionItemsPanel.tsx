import { ActionItem } from '@/lib/types';
import ActionItemCard from './ActionItemCard';

interface Props {
  items: ActionItem[];
}

export default function ActionItemsPanel({ items }: Props) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">
        Action Items for Marlon
        {items.length > 0 && (
          <span className="ml-2 text-sm font-normal text-slate-400">
            ({items.length} {items.length === 1 ? 'item' : 'items'})
          </span>
        )}
      </h2>

      {items.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">✅</div>
          <p className="text-slate-400">No blockers — Max is running smoothly</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(item => (
            <ActionItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
