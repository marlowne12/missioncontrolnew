import { ActionItem } from '../types';

/**
 * Parse HEARTBEAT.md and extract "Waiting on Marlon" items
 */
export function parseHeartbeat(content: string): ActionItem[] {
  // Extract "Waiting on Marlon" section
  const sectionMatch = content.match(/^## Waiting on Marlon\s*\n([\s\S]*?)(?=^## |\z)/m);
  
  if (!sectionMatch) {
    return [];
  }

  const section = sectionMatch[1];
  const items: ActionItem[] = [];

  // Extract bullet points (single or multi-line)
  const bulletRegex = /^[\s]*[-*]\s+(.+?)(?=^[\s]*[-*]|\z)/gms;
  const matches = [...section.matchAll(bulletRegex)];

  for (const match of matches) {
    const rawText = match[1].trim();
    
    // Detect priority emoji
    const priorityMatch = rawText.match(/(🔴|🟡|⚪)/);
    const priority = priorityMatch
      ? (priorityMatch[1] === '🔴' ? 'urgent' : priorityMatch[1] === '🟡' ? 'medium' : 'low')
      : 'low';

    // Remove emoji from display text
    const cleanText = rawText.replace(/(🔴|🟡|⚪)\s*/g, '').trim();

    // Split into title (first line) and description (rest)
    const lines = cleanText.split('\n').map(l => l.trim()).filter(Boolean);
    const title = lines[0] || cleanText;
    const description = lines.slice(1).join('\n') || undefined;

    items.push({
      id: generateItemId(title),
      source: 'heartbeat',
      title,
      description,
      priority,
      timeBlockedMs: 0, // Will be calculated from file mtime in API route
    });
  }

  return items;
}

/**
 * Generate a unique ID from item title
 */
function generateItemId(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 50);
}
