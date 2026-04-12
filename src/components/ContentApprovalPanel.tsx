'use client';

import { useState } from 'react';
import { ContentItem } from '@/lib/types';

interface ContentApprovalPanelProps {
  items: ContentItem[];
  onApprovalComplete?: () => void;
}

export default function ContentApprovalPanel({ items, onApprovalComplete }: ContentApprovalPanelProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const handleApproval = async (
    itemId: string,
    action: 'approve' | 'reject',
    platforms: ('facebook' | 'gbp' | 'linkedin')[]
  ) => {
    setLoading(itemId);
    try {
      const response = await fetch('/api/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId, action, platforms }),
      });

      const result = await response.json();

      if (result.success) {
        const platformText = platforms.length > 0 ? ` for ${platforms.join(', ')}` : '';
        setToast({
          message: action === 'approve' 
            ? `✅ Approved${platformText}!` 
            : '❌ Rejected - moved back to drafts',
          type: 'success',
        });
        
        // Auto-hide toast after 3 seconds
        setTimeout(() => setToast(null), 3000);

        // Refresh dashboard
        if (onApprovalComplete) {
          setTimeout(() => onApprovalComplete(), 500);
        }
      } else {
        setToast({
          message: `Error: ${result.error?.message || 'Unknown error'}`,
          type: 'error',
        });
      }
    } catch (error) {
      setToast({
        message: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        type: 'error',
      });
    } finally {
      setLoading(null);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (items.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 md:col-span-2">
        <h2 className="text-xl font-semibold text-white mb-4">📝 Content Approval</h2>
        <p className="text-slate-400 text-center py-8">No content awaiting approval</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 md:col-span-2">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">📝 Content Approval</h2>
        <span className="text-sm text-slate-400">{items.length} item{items.length !== 1 ? 's' : ''} in review</span>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className={`mb-4 p-4 rounded-lg ${
          toast.type === 'success' ? 'bg-green-900/30 border border-green-700' : 'bg-red-900/30 border border-red-700'
        }`}>
          <p className={toast.type === 'success' ? 'text-green-300' : 'text-red-300'}>
            {toast.message}
          </p>
        </div>
      )}

      {/* Content Items */}
      <div className="space-y-3">
        {items.map((item) => (
          <ContentCard
            key={item.id}
            item={item}
            isExpanded={expandedId === item.id}
            isLoading={loading === item.id}
            onToggle={() => toggleExpand(item.id)}
            onApprove={(platforms) => handleApproval(item.id, 'approve', platforms)}
            onReject={() => handleApproval(item.id, 'reject', [])}
          />
        ))}
      </div>
    </div>
  );
}

interface ContentCardProps {
  item: ContentItem;
  isExpanded: boolean;
  isLoading: boolean;
  onToggle: () => void;
  onApprove: (platforms: ('facebook' | 'gbp' | 'linkedin')[]) => void;
  onReject: () => void;
}

function ContentCard({ item, isExpanded, isLoading, onToggle, onApprove, onReject }: ContentCardProps) {
  const [selectedPlatforms, setSelectedPlatforms] = useState<('facebook' | 'gbp' | 'linkedin')[]>([
    'facebook',
    'gbp',
    'linkedin',
  ]);

  const togglePlatform = (platform: 'facebook' | 'gbp' | 'linkedin') => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  };

  const preview = item.content 
    ? item.content.substring(0, 200) 
    : 'No content available';

  const contentLength = item.content ? item.content.length : 0;

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg overflow-hidden">
      {/* Card Header */}
      <div className="p-4 cursor-pointer hover:bg-slate-800/70 transition-colors" onClick={onToggle}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-medium mb-1 truncate">{item.title}</h3>
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <span className="capitalize">{item.type}</span>
              <span className="text-slate-600">•</span>
              <span>{contentLength} chars</span>
            </div>
          </div>
          <button className="text-slate-400 hover:text-white transition-colors">
            {isExpanded ? '▼' : '▶'}
          </button>
        </div>

        {/* Preview (when collapsed) */}
        {!isExpanded && (
          <p className="mt-2 text-sm text-slate-400 line-clamp-2">{preview}...</p>
        )}
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="p-4 pt-0 space-y-4">
          {/* Full Content */}
          <div className="bg-slate-900 rounded-lg p-4 max-h-64 overflow-y-auto">
            <pre className="text-sm text-slate-300 whitespace-pre-wrap font-sans">{item.content || 'No content available'}</pre>
          </div>

          {/* Platform Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Publish to:</label>
            <div className="flex flex-wrap gap-2">
              {(['facebook', 'gbp', 'linkedin'] as const).map((platform) => (
                <label
                  key={platform}
                  className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 cursor-pointer hover:border-slate-600 transition-colors min-w-[120px]"
                >
                  <input
                    type="checkbox"
                    checked={selectedPlatforms.includes(platform)}
                    onChange={() => togglePlatform(platform)}
                    className="w-5 h-5 rounded border-slate-600 text-blue-600 focus:ring-blue-500 focus:ring-offset-slate-800"
                  />
                  <span className="text-slate-300 capitalize">{platform === 'gbp' ? 'GBP' : platform}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={() => onApprove(selectedPlatforms)}
              disabled={isLoading || selectedPlatforms.length === 0}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-slate-700 text-white font-medium py-3 px-6 rounded-lg transition-colors min-h-[48px] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? 'Processing...' : '✅ Approve'}
            </button>
            <button
              onClick={onReject}
              disabled={isLoading}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-slate-700 text-white font-medium py-3 px-6 rounded-lg transition-colors min-h-[48px] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? 'Processing...' : '❌ Reject'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
