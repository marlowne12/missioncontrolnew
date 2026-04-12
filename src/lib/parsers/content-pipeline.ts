import { ContentItem } from '../types';
import * as fs from 'fs';
import * as path from 'path';

const CONTENT_DIR = path.join('C:', 'Users', 'marlo', 'clawd', 'memory', 'content');

/**
 * Parse content pipeline.json and load blog content from memory/content/
 */
export function parseContentPipeline(pipelineContent: string): ContentItem[] {
  try {
    const data = JSON.parse(pipelineContent);
    const items = data.items || [];

    return items
      .filter((item: any) => item.stage === 'review')
      .map((item: any) => enrichWithContent(item));
  } catch (error) {
    console.error('Error parsing content pipeline:', error);
    return [];
  }
}

/**
 * Load full blog content from memory/content/ directory
 */
function enrichWithContent(item: any): ContentItem {
  let content = '';

  // Try to find matching content file
  if (item.type === 'blog' || item.type === 'guide') {
    try {
      if (fs.existsSync(CONTENT_DIR)) {
        const files = fs.readdirSync(CONTENT_DIR);
        
        // Match by title (slugified in filename)
        const titleSlug = slugify(item.title);
        const matchingFile = files.find(file => 
          file.toLowerCase().includes(titleSlug.toLowerCase()) ||
          file.toLowerCase().replace(/-/g, ' ').includes(item.title.toLowerCase())
        );

        if (matchingFile) {
          const filePath = path.join(CONTENT_DIR, matchingFile);
          content = fs.readFileSync(filePath, 'utf-8');
        }
      }
    } catch (error) {
      console.warn(`Could not load content for "${item.title}":`, error);
    }
  }

  return {
    id: item.id,
    title: item.title,
    type: item.type,
    stage: item.stage,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    assets: item.assets || [],
    notes: item.notes || '',
    content: content,
  };
}

/**
 * Simple slugify function
 */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}
