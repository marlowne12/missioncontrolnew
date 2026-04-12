import { Channel, ToolsOverview } from '@/lib/types';

interface Props {
  channels: Channel[];
  tools: ToolsOverview;
  gateway: {
    mode: string;
    controlUiOrigin: string;
  };
}

export default function ChannelsToolsPanel({ channels, tools, gateway }: Props) {
  const enabledSkills = tools.skills.filter(s => s.enabled);
  const enabledPlugins = tools.plugins.filter(p => p.enabled);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">🔌 Channels & Tools</h2>

      {/* Gateway Status */}
      <div className="mb-4 p-3 bg-slate-950/50 border border-slate-800 rounded-md">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-white">Gateway</div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-mono">{gateway.mode}</span>
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          </div>
        </div>
      </div>

      {/* Channels */}
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">Channels</h3>
        <div className="space-y-2">
          {channels.map(channel => (
            <div key={channel.id} className="flex items-center justify-between p-2 bg-slate-950/30 rounded-md">
              <div className="flex items-center gap-2">
                <span className="text-base">
                  {channel.id === 'telegram' ? '📱' : channel.id === 'slack' ? '💬' : '📡'}
                </span>
                <span className="text-sm text-white capitalize">{channel.id}</span>
              </div>
              <div className="flex items-center gap-2">
                {channel.features.slice(0, 3).map(feat => (
                  <span key={feat} className="text-[10px] px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded">
                    {feat}
                  </span>
                ))}
                <span className={`w-2 h-2 rounded-full ${channel.enabled ? 'bg-green-500' : 'bg-red-500'}`}></span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Core Tools */}
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">Core Tools</h3>
        <div className="grid grid-cols-2 gap-2">
          {[
            { name: 'Web Search', enabled: tools.webSearch.enabled, detail: tools.webSearch.provider },
            { name: 'Web Fetch', enabled: tools.webFetch.enabled },
            { name: 'Agent↔Agent', enabled: tools.agentToAgent.enabled },
            { name: 'Bash', enabled: tools.bash },
          ].map(tool => (
            <div key={tool.name} className="flex items-center justify-between p-2 bg-slate-950/30 rounded-md">
              <span className="text-xs text-slate-300">{tool.name}</span>
              <div className="flex items-center gap-1.5">
                {tool.detail && <span className="text-[10px] text-slate-500">{tool.detail}</span>}
                <span className={`w-2 h-2 rounded-full ${tool.enabled ? 'bg-green-500' : 'bg-red-500'}`}></span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Skills */}
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">
          Skills <span className="text-slate-600">({enabledSkills.length} active)</span>
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {enabledSkills.map(skill => (
            <span
              key={skill.id}
              className="text-xs px-2 py-1 bg-slate-800 text-slate-300 rounded-md border border-slate-700"
              title={skill.hasApiKey ? 'Has API key configured' : 'No API key'}
            >
              {skill.id}
              {skill.hasApiKey && <span className="ml-1 text-green-500">🔑</span>}
            </span>
          ))}
        </div>
      </div>

      {/* Plugins */}
      <div>
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">
          Plugins <span className="text-slate-600">({enabledPlugins.length} active)</span>
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {enabledPlugins.map(plugin => (
            <span
              key={plugin.id}
              className="text-xs px-2 py-1 bg-slate-800 text-slate-300 rounded-md border border-slate-700"
            >
              {plugin.id}
              {plugin.slot && (
                <span className="ml-1 text-xs text-amber-400">({plugin.slot})</span>
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
