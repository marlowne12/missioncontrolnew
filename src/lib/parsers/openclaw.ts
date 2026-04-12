import { safeReadFile } from '@/lib/utils/file';
import { OPENCLAW_CONFIG_PATH } from '@/lib/constants';
import {
  InfrastructureData,
  LLMProvider,
  LLMModel,
  Agent,
  Channel,
  Skill,
  Plugin,
  ToolsOverview,
} from '@/lib/types';

interface OpenClawConfig {
  models?: {
    providers?: Record<string, any>;
  };
  agents?: {
    defaults?: {
      model?: {
        primary?: string;
        fallbacks?: string[];
      };
    };
    list?: any[];
  };
  channels?: Record<string, any>;
  tools?: {
    web?: {
      search?: { enabled?: boolean; provider?: string };
      fetch?: { enabled?: boolean };
    };
    agentToAgent?: { enabled?: boolean };
  };
  commands?: {
    bash?: boolean;
  };
  skills?: {
    entries?: Record<string, any>;
  };
  plugins?: {
    entries?: Record<string, any>;
    slots?: Record<string, string>;
  };
  gateway?: {
    mode?: string;
    controlUi?: {
      allowedOrigins?: string[];
    };
  };
}

function parseProviders(providers: Record<string, any>): LLMProvider[] {
  return Object.entries(providers).map(([id, config]) => {
    const models: LLMModel[] = (config.models || []).map((m: any) => ({
      id: m.id,
      name: m.name || m.id,
      reasoning: m.reasoning || false,
      contextWindow: m.contextWindow || 0,
      maxTokens: m.maxTokens || 0,
      cost: {
        input: m.cost?.input || 0,
        output: m.cost?.output || 0,
      },
    }));

    const isFree = models.every(m => m.cost.input === 0 && m.cost.output === 0);

    return {
      id,
      baseUrl: config.baseUrl || '',
      api: config.api || 'unknown',
      models,
      modelCount: models.length,
      isFree,
    };
  });
}

function parseAgents(agentsList: any[], defaultModel?: string): Agent[] {
  return agentsList.map(agent => {
    const modelStr = agent.model || defaultModel || 'unknown';
    // Extract short model name: take the last segment after '/'
    const parts = modelStr.split('/');
    const lastPart = parts[parts.length - 1];
    // Clean up: remove ":free" suffix, truncate
    const modelShort = lastPart.replace(/:free$/, '').replace(/\+preview$/, '');

    return {
      id: agent.id,
      name: agent.identity?.name || agent.id,
      emoji: agent.identity?.emoji || '🤖',
      theme: agent.identity?.theme || '',
      model: modelStr,
      modelShort,
      workspace: agent.workspace || '',
      isDefault: agent.id === 'main',
    };
  });
}

function parseChannels(channels: Record<string, any>): Channel[] {
  return Object.entries(channels).map(([id, config]) => {
    const features: string[] = [];

    if (id === 'slack') {
      if (config.actions?.reactions) features.push('Reactions');
      if (config.actions?.search) features.push('Search');
      if (config.actions?.messages) features.push('Messages');
      if (config.dm?.enabled) features.push('DMs');
      if (config.commands?.native) features.push('Commands');
    }
    if (id === 'telegram') {
      features.push('DMs');
      if (config.streaming) features.push('Streaming');
    }

    return {
      id,
      enabled: config.enabled || false,
      mode: config.mode,
      streaming: config.streaming,
      dmPolicy: config.dmPolicy,
      features,
    };
  });
}

function parseSkills(entries: Record<string, any>): Skill[] {
  return Object.entries(entries).map(([id, config]) => ({
    id,
    enabled: config.enabled || false,
    hasApiKey: !!(config.apiKey || config.env),
  }));
}

function parsePlugins(entries: Record<string, any>, slots: Record<string, string>): Plugin[] {
  return Object.entries(entries).map(([id, config]) => {
    const slot = Object.entries(slots).find(([_, pluginId]) => pluginId === id)?.[0];
    return {
      id,
      enabled: config.enabled || false,
      slot,
    };
  });
}

export function parseOpenClawConfig(): InfrastructureData | null {
  const content = safeReadFile(OPENCLAW_CONFIG_PATH);
  if (!content) return null;

  try {
    const config: OpenClawConfig = JSON.parse(content);

    const providers = config.models?.providers
      ? parseProviders(config.models.providers)
      : [];

    const defaultModel = config.agents?.defaults?.model?.primary || '';

    const agents = config.agents?.list
      ? parseAgents(config.agents.list, defaultModel)
      : [];

    const channels = config.channels
      ? parseChannels(config.channels)
      : [];

    const skills = config.skills?.entries
      ? parseSkills(config.skills.entries)
      : [];

    const plugins = config.plugins?.entries
      ? parsePlugins(config.plugins.entries, config.plugins?.slots || {})
      : [];

    const tools: ToolsOverview = {
      webSearch: {
        enabled: config.tools?.web?.search?.enabled || false,
        provider: config.tools?.web?.search?.provider || 'none',
      },
      webFetch: {
        enabled: config.tools?.web?.fetch?.enabled || false,
      },
      agentToAgent: {
        enabled: config.tools?.agentToAgent?.enabled || false,
      },
      bash: config.commands?.bash || false,
      skills,
      plugins,
    };

    return {
      providers,
      agents,
      channels,
      tools,
      gateway: {
        mode: config.gateway?.mode || 'unknown',
        controlUiOrigin: config.gateway?.controlUi?.allowedOrigins?.[0] || '',
      },
      defaultModel,
      fallbackModels: config.agents?.defaults?.model?.fallbacks || [],
    };
  } catch (error) {
    console.error('Error parsing OpenClaw config:', error);
    return null;
  }
}
