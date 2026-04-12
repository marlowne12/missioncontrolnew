import { Task, TaskStats } from '../types';
import { HOURS_24_MS } from '../constants';

/**
 * Parse tasks.md and extract sections (QUEUE, ACTIVE, DONE)
 */
export function parseTasks(content: string): {
  queue: Task[];
  active: Task[];
  done: Task[];
  stats: TaskStats;
} {
  // Extract sections
  const queueMatch = content.match(/^## QUEUE\s*\n([\s\S]*?)(?=^## |\z)/m);
  const activeMatch = content.match(/^## ACTIVE\s*\n([\s\S]*?)(?=^## |\z)/m);
  const doneMatch = content.match(/^## DONE\s*\n([\s\S]*?)(?=^## |\z)/m);

  const queue = queueMatch ? parseTaskSection(queueMatch[1], 'queue') : [];
  const active = activeMatch ? parseTaskSection(activeMatch[1], 'active') : [];
  const done = doneMatch ? parseTaskSection(doneMatch[1], 'done') : [];

  // Calculate stats
  const now = Date.now();
  const completedToday = done.filter(task => 
    task.completedAt && (now - task.completedAt.getTime()) < HOURS_24_MS
  ).length;

  return {
    queue,
    active,
    done,
    stats: {
      active: active.length,
      queued: queue.length,
      completedToday,
    },
  };
}

/**
 * Parse a task section and extract individual tasks
 */
function parseTaskSection(section: string, status: 'queue' | 'active' | 'done'): Task[] {
  const tasks: Task[] = [];
  
  // Split by task headers (## or ###)
  const taskBlocks = section.split(/(?=^###?\s+)/m).filter(Boolean);

  for (const block of taskBlocks) {
    const lines = block.trim().split('\n');
    if (lines.length === 0) continue;

    // First line is the title
    const titleMatch = lines[0].match(/^###?\s+(.+)$/);
    if (!titleMatch) continue;

    const title = titleMatch[1].trim();
    
    // Parse metadata from subsequent lines
    const metadata: Record<string, string> = {};
    let owner: 'Max' | 'Marlon' | undefined;
    let blockerReason: string | undefined;
    let deadline: Date | undefined;
    let progress: { current: number; total: number } | undefined;
    let startedAt: Date | undefined;
    let completedAt: Date | undefined;

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Parse owner
      const ownerMatch = line.match(/owner:\s*(Max|Marlon)/i);
      if (ownerMatch) {
        owner = ownerMatch[1] as 'Max' | 'Marlon';
        metadata.owner = owner;
      }

      // Parse blocker
      const blockerMatch = line.match(/(?:Blocked:|⏸️)\s*(.+)/);
      if (blockerMatch) {
        blockerReason = blockerMatch[1].trim();
        metadata.blocker = blockerReason;
      }

      // Parse deadline
      const deadlineMatch = line.match(/deadline:\s*(\d{4}-\d{2}-\d{2})/);
      if (deadlineMatch) {
        deadline = new Date(deadlineMatch[1]);
        metadata.deadline = deadlineMatch[1];
      }

      // Parse progress (X/Y format)
      const progressMatch = line.match(/(\d+)\/(\d+)/);
      if (progressMatch) {
        progress = {
          current: parseInt(progressMatch[1], 10),
          total: parseInt(progressMatch[2], 10),
        };
        metadata.progress = progressMatch[0];
      }

      // Parse timestamps
      const startedMatch = line.match(/started:\s*(\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2})?)/);
      if (startedMatch) {
        startedAt = new Date(startedMatch[1]);
        metadata.started = startedMatch[1];
      }

      const completedMatch = line.match(/completed:\s*(\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2})?)/);
      if (completedMatch) {
        completedAt = new Date(completedMatch[1]);
        metadata.completed = completedMatch[1];
      }

      // Store any other key: value pairs
      const kvMatch = line.match(/^(\w+):\s*(.+)$/);
      if (kvMatch && !metadata[kvMatch[1]]) {
        metadata[kvMatch[1]] = kvMatch[2].trim();
      }
    }

    tasks.push({
      id: generateTaskId(title),
      title,
      status,
      owner,
      blockerReason,
      deadline,
      progress,
      startedAt,
      completedAt,
      metadata,
    });
  }

  return tasks;
}

/**
 * Generate a unique ID from task title
 */
function generateTaskId(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 50);
}

/**
 * Filter tasks for action items (Marlon-owned or blocked)
 */
export function getActionTasks(tasks: Task[]): Task[] {
  return tasks.filter(task => 
    task.owner === 'Marlon' || task.blockerReason
  );
}
