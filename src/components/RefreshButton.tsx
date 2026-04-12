'use client';

import { useState } from 'react';

interface Props {
  onRefresh: () => Promise<void>;
}

export default function RefreshButton({ onRefresh }: Props) {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <button
      onClick={handleRefresh}
      disabled={refreshing}
      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 text-white rounded-md text-sm font-medium transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center gap-2"
    >
      <span className={refreshing ? 'animate-spin' : ''}>🔄</span>
      <span className="hidden sm:inline">{refreshing ? 'Refreshing...' : 'Refresh'}</span>
    </button>
  );
}
