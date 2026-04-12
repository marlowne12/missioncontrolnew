import { NextRequest, NextResponse } from 'next/server';
import * as fs from 'fs';
import * as path from 'path';
import { ContentApprovalRequest } from '@/lib/types';

const PIPELINE_PATH = path.join('C:', 'Users', 'marlo', 'clawd', 'tools', 'content-pipeline', 'pipeline.json');

export async function POST(request: NextRequest) {
  try {
    const body: ContentApprovalRequest = await request.json();
    const { itemId, action, platforms } = body;

    // Validate request
    if (!itemId || !action) {
      return NextResponse.json(
        {
          success: false,
          error: { message: 'Missing itemId or action', code: 'INVALID_REQUEST' },
          timestamp: Date.now(),
        },
        { status: 400 }
      );
    }

    // Read pipeline.json
    if (!fs.existsSync(PIPELINE_PATH)) {
      return NextResponse.json(
        {
          success: false,
          error: { message: 'Pipeline file not found', code: 'FILE_NOT_FOUND' },
          timestamp: Date.now(),
        },
        { status: 404 }
      );
    }

    const pipelineContent = fs.readFileSync(PIPELINE_PATH, 'utf-8');
    const pipeline = JSON.parse(pipelineContent);

    // Find the item
    const itemIndex = pipeline.items.findIndex((item: any) => item.id === itemId);
    if (itemIndex === -1) {
      return NextResponse.json(
        {
          success: false,
          error: { message: 'Content item not found', code: 'ITEM_NOT_FOUND' },
          timestamp: Date.now(),
        },
        { status: 404 }
      );
    }

    const item = pipeline.items[itemIndex];

    // Update item based on action
    if (action === 'approve') {
      item.stage = 'approved';
      item.notes = `Approved for: ${platforms.join(', ')}`;
    } else if (action === 'reject') {
      item.stage = 'drafts'; // Move back to drafts
      item.notes = 'Rejected - needs revision';
    }

    item.updatedAt = new Date().toISOString();

    // Save updated pipeline
    pipeline.lastUpdated = new Date().toISOString();
    fs.writeFileSync(PIPELINE_PATH, JSON.stringify(pipeline, null, 2), 'utf-8');

    return NextResponse.json({
      success: true,
      data: {
        itemId,
        action,
        newStage: item.stage,
        platforms: action === 'approve' ? platforms : [],
      },
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Error processing approval:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Unknown error',
          code: 'SERVER_ERROR',
        },
        timestamp: Date.now(),
      },
      { status: 500 }
    );
  }
}
