import { LLMProvider } from '@/lib/types';

interface Props {
  providers: LLMProvider[];
  defaultModel: string;
  fallbackModels: string[];
}

export default function ProvidersPanel({ providers, defaultModel, fallbackModels }: Props) {
  if (providers.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-4">🧠 LLM Providers</h2>
        <p className="text-slate-400">No providers configured</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">🧠 LLM Providers</h2>

      {/* Default Model */}
      <div className="mb-4 p-3 bg-blue-950/20 border border-blue-900/50 rounded-md">
        <div className="text-xs font-semibold text-blue-400 uppercase tracking-wide mb-1">Default Model</div>
        <div className="text-sm text-white font-mono">{defaultModel || 'Not set'}</div>
        {fallbackModels.length > 0 && (
          <div className="text-xs text-slate-500 mt-1">
            Fallbacks: {fallbackModels.join(' → ')}
          </div>
        )}
      </div>

      {/* Provider Cards */}
      <div className="space-y-3">
        {providers.map(provider => (
          <div key={provider.id} className="p-3 bg-slate-950/50 border border-slate-800 rounded-md">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-white capitalize">{provider.id.replace(/-/g, ' ')}</span>
                {provider.isFree && (
                  <span className="text-xs px-1.5 py-0.5 bg-green-950/30 border border-green-800/50 text-green-400 rounded">
                    FREE
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-500 font-mono">{provider.api}</span>
            </div>

            {/* Models list */}
            <div className="space-y-1.5">
              {provider.models.map(model => (
                <div key={model.id} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-300">{model.name}</span>
                    {model.reasoning && (
                      <span className="px-1 py-0.5 bg-purple-950/30 border border-purple-800/50 text-purple-400 rounded text-[10px]">
                        REASONING
                      </span>
                    )}
                  </div>
                  <span className="text-slate-500">
                    {model.contextWindow >= 1000000
                      ? `${(model.contextWindow / 1000000).toFixed(0)}M ctx`
                      : `${(model.contextWindow / 1000).toFixed(0)}K ctx`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
