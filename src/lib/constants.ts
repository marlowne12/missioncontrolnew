// File paths
export const WORKSPACE_PATH = process.env.WORKSPACE_PATH || 'C:\\Users\\marlo\\clawd';
export const TASKS_PATH = process.env.TASKS_PATH || `${WORKSPACE_PATH}\\tasks.md`;
export const HEARTBEAT_PATH = process.env.HEARTBEAT_PATH || `${WORKSPACE_PATH}\\HEARTBEAT.md`;
export const CONTEXT_PATH = process.env.CONTEXT_PATH || `${WORKSPACE_PATH}\\CONTEXT.md`;
export const CRON_JOBS_PATH = process.env.CRON_JOBS_PATH || 'C:\\Users\\marlo\\.openclaw\\cron\\jobs.json';
export const CRON_RUNS_DIR = process.env.CRON_RUNS_DIR || 'C:\\Users\\marlo\\.openclaw\\cron\\runs';
export const PIPELINE_PATH = process.env.PIPELINE_PATH || `${WORKSPACE_PATH}\\digital-helper-lead-agent\\pipeline.json`;
export const CONTENT_PIPELINE_PATH = process.env.CONTENT_PIPELINE_PATH || `${WORKSPACE_PATH}\\tools\\content-pipeline\\pipeline.json`;
export const OPENCLAW_CONFIG_PATH = process.env.OPENCLAW_CONFIG_PATH || 'C:\\Users\\marlo\\.openclaw\\openclaw.json';

// Thresholds
export const PRIORITY_THRESHOLDS = {
  urgent: 3,
  medium: 2,
  low: 1,
};

export const TASK_HEALTH_THRESHOLDS = {
  active: { green: 3, yellow: 5 },
  queue: { green: 10, yellow: 20 },
};

export const CRON_HEALTH_THRESHOLDS = {
  green: 90, // 90%+ success rate
  yellow: 70, // 70-89% success rate
  // < 70% is red
};

export const PIPELINE_HEALTH_THRESHOLDS = {
  green: 3, // 3+ contacts this week
  yellow: 1, // 1-2 contacts this week
  // 0 is red
};

// Time windows
export const HOURS_24_MS = 24 * 60 * 60 * 1000;
export const HOURS_4_MS = 4 * 60 * 60 * 1000;
export const WEEK_MS = 7 * HOURS_24_MS;
