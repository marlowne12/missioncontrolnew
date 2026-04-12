import { Agent } from '@/lib/types';

interface Props {
  agents: Agent[];
}

export default function AgentsPanel({ agents }: Props) {
  if (agents.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-4">🤖 Agent Team</h2>
        <p className="text-slate-400">No agents configured</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">🤖 Agent Team</h2>
      <div className="text-xs text-slate-500 mb-4">{agents.length} agents configured</div>

      <div className="space-y-2">
        {agents.map(agent => (
          <div
            key={agent.id}
            className={`p-3 rounded-md border ${
              agent.isDefault
                ? 'bg-blue-950/20 border-blue-900/50'
                : 'bg-slate-950/50 border-slate-800'
            }`}
          >
            <div className="flex items-start justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="text-lg">{agent.emoji}</span>
                <div>
                  <span className="text-sm font-semibold text-white">{agent.name}</span>
                  <span className="text-xs text-slate-500 ml-2">({agent.id})</span>
                </div>
              </div>
              {agent.isDefault && (
                <span className="text-xs px-1.5 py-0.5 bg-blue-950/30 border border-blue-800/50 text-blue-400 rounded">
                  PRIMARY
                </span>
              )}
            </div>
            <div className="text-xs text-slate-400 mb-2 line-clamp-2">{agent.theme}</div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-mono">{agent.modelShort}</span>
              <span className="text-slate-600 truncate max-w-[140px]" title={agent.workspace}>
                {agent.workspace.split('\\').slice(-2).join('/')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
