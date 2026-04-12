// ============================================
// Action Items
// ============================================

export interface ActionItem {
  id: string; // Generated hash of content
  source: 'heartbeat' | 'tasks';
  title: string;
  description?: string;
  priority: 'urgent' | 'medium' | 'low'; // 🔴 🟡 ⚪
  timeBlockedMs: number; // Milliseconds since blocked
  blockerReason?: string;
  owner?: string; // For tasks
}

// ============================================
// Tasks
// ============================================

export interface Task {
  id: string; // Generated from title
  title: string;
  status: 'queue' | 'active' | 'done';
  owner?: 'Max' | 'Marlon';
  blockerReason?: string;
  deadline?: Date;
  progress?: { current: number; total: number }; // From "X/Y" format
  startedAt?: Date;
  completedAt?: Date;
  metadata: Record<string, string>; // Raw metadata key-value pairs
}

export interface TaskStats {
  active: number;
  queued: number;
  completedToday: number;
}

// ============================================
// Cron Jobs
// ============================================

export interface CronJob {
  id: string;
  label: string;
  schedule: string; // Cron expression
  scheduleHuman: string; // Human-readable via cronstrue
  nextRunAtMs: number;
  nextRunRelative: string; // "in 2 hours"
  lastRunAtMs?: number;
  lastStatus?: 'success' | 'error' | 'timeout' | null;
  command: string;
}

export interface CronRun {
  timestamp: number;
  jobId: string;
  status: 'success' | 'error' | 'timeout';
  duration: number; // Milliseconds
  output?: string;
}

export interface CronHealth {
  totalRuns: number; // Last 24h
  successfulRuns: number;
  failedRuns: number;
  successRate: number; // Percentage
  lastFailedJob?: {
    jobId: string;
    timestamp: number;
    error: string;
  };
}

// ============================================
// Activity Timeline
// ============================================

export interface Activity {
  id: string;
  timestamp: number;
  type: 'task' | 'cron' | 'outreach'; // Extensible
  title: string;
  description?: string;
  status: 'success' | 'warning' | 'error';
  duration?: number; // For cron jobs
  icon: string; // Emoji or icon name
}

// ============================================
// Pipeline
// ============================================

export interface Lead {
  id: string;
  status: 'qualified' | 'contacted' | 'negotiation' | 'client';
  contactedAt?: number;
  createdAt: number;
  // ... other fields TBD
}

export interface PipelineStats {
  qualified: number;
  contacted: number;
  negotiation: number;
  clients: number;
  contactedThisWeek: number;
}

// ============================================
// Dashboard State (Aggregated)
// ============================================

export interface DashboardData {
  actionItems: ActionItem[];
  currentWork: {
    currentFocus?: string; // From CONTEXT.md
    activeTasks: Task[];
    recentActivity: Activity[];
  };
  calendar: {
    upcomingJobs: CronJob[];
    upcomingTasks: Task[]; // With deadlines
  };
  stats: {
    pipeline: PipelineStats;
    tasks: TaskStats;
    cronHealth: CronHealth;
  };
  infrastructure: InfrastructureData;
  lastUpdated: number; // Timestamp of data fetch
}

// ============================================
// Content Pipeline (Sprint 2)
// ============================================

export interface ContentItem {
  id: string;
  title: string;
  type: 'blog' | 'video' | 'social' | 'email' | 'guide';
  stage: 'ideas' | 'outlines' | 'drafts' | 'review' | 'approved' | 'published';
  createdAt: string;
  updatedAt: string;
  assets: string[];
  notes: string;
  content: string; // Full blog content from memory/content/ directory
}

export interface ContentApprovalRequest {
  itemId: string;
  action: 'approve' | 'reject';
  platforms: ('facebook' | 'gbp' | 'linkedin')[];
}

// ============================================
// LLM Providers
// ============================================

export interface LLMModel {
  id: string;
  name: string;
  reasoning: boolean;
  contextWindow: number;
  maxTokens: number;
  cost: {
    input: number;
    output: number;
  };
}

export interface LLMProvider {
  id: string; // e.g. "openrouter", "minimax-portal"
  baseUrl: string;
  api: string; // "openai" or "anthropic-messages"
  models: LLMModel[];
  modelCount: number;
  isFree: boolean; // All models cost $0
}

// ============================================
// Agents
// ============================================

export interface Agent {
  id: string;
  name: string;
  emoji: string;
  theme: string;
  model: string; // Full model string like "openrouter/qwen/qwen3.6-plus-preview:free"
  modelShort: string; // Short display name like "Qwen 3.6"
  workspace: string;
  isDefault: boolean; // Is this the "main" agent?
}

// ============================================
// Channels
// ============================================

export interface Channel {
  id: string; // "telegram", "slack"
  enabled: boolean;
  mode?: string; // e.g. "socket" for Slack
  streaming?: string;
  dmPolicy?: string;
  features: string[]; // e.g. ["reactions", "search", "DMs"]
}

// ============================================
// Tools & Skills
// ============================================

export interface Skill {
  id: string;
  enabled: boolean;
  hasApiKey: boolean;
}

export interface Plugin {
  id: string;
  enabled: boolean;
  slot?: string; // e.g. "memory" for memory-lancedb
}

export interface ToolsOverview {
  webSearch: { enabled: boolean; provider: string };
  webFetch: { enabled: boolean };
  agentToAgent: { enabled: boolean };
  bash: boolean;
  skills: Skill[];
  plugins: Plugin[];
}

// ============================================
// Infrastructure
// ============================================

export interface InfrastructureData {
  providers: LLMProvider[];
  agents: Agent[];
  channels: Channel[];
  tools: ToolsOverview;
  gateway: {
    mode: string;
    controlUiOrigin: string;
  };
  defaultModel: string;
  fallbackModels: string[];
}

// ============================================
// API Response
// ============================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: string;
  };
  timestamp: number;
}
