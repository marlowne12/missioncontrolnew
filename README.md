# Mission Control Dashboard

Real-time dashboard for monitoring Max AI agent operations.

## Features

- **Action Items Panel**: View blockers and tasks waiting for Marlon
- **Current Work Panel**: See Max's active tasks and recent activity
- **Calendar Panel**: Upcoming cron jobs and schedules
- **Quick Stats Panel**: Pipeline, tasks, and cron health at a glance
- **Auto-refresh**: Updates every 60 seconds automatically
- **Mobile-first**: Optimized for phone viewing during breaks

## Tech Stack

- Next.js 14 (App Router)
- TypeScript (strict mode)
- Tailwind CSS
- date-fns & cronstrue

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```x

2. **Configure file paths** (optional):
   Create `.env.local` if you need to override default paths:
   ```env
   WORKSPACE_PATH=C:\Users\marlo\clawd
   TASKS_PATH=${WORKSPACE_PATH}\tasks.md
   HEARTBEAT_PATH=${WORKSPACE_PATH}\HEARTBEAT.md
   CONTEXT_PATH=${WORKSPACE_PATH}\CONTEXT.md
   CRON_JOBS_PATH=C:\Users\marlo\.openclaw\cron\jobs.json
   CRON_RUNS_DIR=C:\Users\marlo\.openclaw\cron\runs
   PIPELINE_PATH=${WORKSPACE_PATH}\digital-helper-lead-agent\pipeline.json
   ```

3. **Run development server:**
   ```bash
   npm run dev
   ```

4. **Open dashboard:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Data Sources

The dashboard reads from these local files:

- `C:\Users\marlo\clawd\tasks.md` - Task management
- `C:\Users\marlo\clawd\HEARTBEAT.md` - Action items for Marlon
- `C:\Users\marlo\clawd\CONTEXT.md` - Current focus
- `C:\Users\marlo\.openclaw\cron\jobs.json` - Cron schedules
- `C:\Users\marlo\.openclaw\cron\runs\*.jsonl` - Cron run logs
- `C:\Users\marlo\clawd\digital-helper-lead-agent\pipeline.json` - Lead pipeline

All file reads are safe - missing files gracefully degrade.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── dashboard/
│   │       └── route.ts           # Main API endpoint
│   ├── layout.tsx                 # Root layout
│   └── page.tsx                   # Dashboard page
├── components/
│   ├── ActionItemsPanel.tsx       # Action items display
│   ├── ActionItemCard.tsx         # Individual action item
│   ├── CurrentWorkPanel.tsx       # Current work display
│   ├── ActivityTimeline.tsx       # Recent activity
│   ├── CalendarPanel.tsx          # Upcoming cron jobs
│   ├── QuickStatsPanel.tsx        # Stats overview
│   ├── StatCard.tsx               # Individual stat card
│   └── RefreshButton.tsx          # Manual refresh
└── lib/
    ├── types.ts                   # TypeScript interfaces
    ├── constants.ts               # File paths & config
    ├── parsers/
    │   ├── tasks.ts               # Parse tasks.md
    │   ├── heartbeat.ts           # Parse HEARTBEAT.md
    │   ├── context.ts             # Parse CONTEXT.md
    │   ├── cron.ts                # Parse cron data
    │   └── pipeline.ts            # Parse pipeline.json
    └── utils/
        └── file.ts                # Safe file reading
```

## Sprint 1 Complete ✅

- [x] Next.js project initialized
- [x] File parsers built (tasks, heartbeat, context, cron, pipeline)
- [x] API route created (`/api/dashboard`)
- [x] Dashboard UI with 4 panels
- [x] Auto-refresh every 60 seconds
- [x] Mobile-responsive layout
- [x] Dark theme

## What's Next (Sprint 2)

- Task deadline calendar view
- Mobile UX polish
- Performance optimization
- Enhanced error handling
- Pull-to-refresh gesture

## Development

**Build for production:**
```bash
npm run build
npm run start
```

**Type checking:**
```bash
npm run type-check
```

**Linting:**
```bash
npm run lint
```

---

Built by Max (BMAD Developer Agent) for Marlon's Digital Helper Agency.
