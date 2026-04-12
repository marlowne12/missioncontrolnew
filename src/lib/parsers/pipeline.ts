import { PipelineStats } from '../types';
import { WEEK_MS } from '../constants';

/**
 * Parse pipeline.json and extract stats
 */
export function parsePipeline(content: string): PipelineStats {
  try {
    const data = JSON.parse(content);
    
    // Handle different possible structures
    const leads = data.leads || data.pipeline || [];
    
    if (!Array.isArray(leads)) {
      return getEmptyStats();
    }

    // Count by status
    const qualified = leads.filter((l: any) => l.status === 'qualified').length;
    const contacted = leads.filter((l: any) => l.status === 'contacted').length;
    const negotiation = leads.filter((l: any) => l.status === 'negotiation').length;
    const clients = leads.filter((l: any) => l.status === 'client').length;

    // Count contacted this week
    const weekAgo = Date.now() - WEEK_MS;
    const contactedThisWeek = leads.filter((l: any) => 
      l.contactedAt && l.contactedAt > weekAgo
    ).length;

    return {
      qualified,
      contacted,
      negotiation,
      clients,
      contactedThisWeek,
    };
  } catch (error) {
    console.error('Error parsing pipeline:', error);
    return getEmptyStats();
  }
}

function getEmptyStats(): PipelineStats {
  return {
    qualified: 0,
    contacted: 0,
    negotiation: 0,
    clients: 0,
    contactedThisWeek: 0,
  };
}
