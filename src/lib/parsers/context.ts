/**
 * Parse CONTEXT.md and extract "Current Focus" section
 */
export function parseContext(content: string): string | null {
  // Extract "Current Focus" section
  const focusMatch = content.match(/^## Current Focus\s*\n([\s\S]*?)(?=^## |\z)/m);
  
  if (!focusMatch) {
    return null;
  }

  return focusMatch[1].trim() || null;
}
