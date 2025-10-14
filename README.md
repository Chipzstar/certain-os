# certain-os

**certain-os** is the web platform for [certain.ai](https://certain-ai.framer.website/) - an AI-powered Sales Manager that protects your pipeline, starting from meeting reliability.

## Overview

Sales teams spend hours booking meetings, only to see prospects ghost, forecasts slip, and pipeline leak away. Managers waste time chasing confirmations, checking calendars, and reminding reps. **certain.ai** fixes this by synthesizing signals from calendar, CRM, and communications tools so no meeting—and no pipeline—slips through the cracks.

### The Problem

- **Prospects don't show up** - Industry show-up rates hover around 60-70%
- **Forecasts get distorted** - Deals look healthy on paper but disappear before they even start
- **Managers become babysitters** - Instead of coaching reps, they're stuck chasing meetings and policing calendars

### The Solution

certain.ai integrates with your calendar, CRM, and sales communication tools to:

- **Predict** who is at risk of no-showing with AI reliability scores
- **Prevent** missed meetings with smart nudges, agenda confirmations, and personalized reminders
- **Recover** no-shows with automated reschedules and follow-up cadences
- **Measure** show-up rates as a KPI across reps and teams, enabling data-driven coaching

### Target Users

- **Sales Managers & BDMs** → Protect pipeline, improve forecasting, and coach reps with real data
- **BDRs & AEs** → Get more meetings to actually happen
- **RevOps Leaders** → Gain visibility and control over no-shows, pipeline leakage, and recovery

## Features & Dashboards

certain-os includes comprehensive dashboards for sales visibility and management:

### 🏠 Home Dashboard
Central command center with key KPIs, activity charts, and CRM hygiene overview

### 📊 Pipeline Health
- Pipeline funnel visualization
- AI-powered health insights
- Risk breakdown and analysis
- Pipeline quality tracking

### 🔮 Forecasts
- AI forecast insights and predictions
- Forecast timeline visualization
- Breakdown by stage and rep
- Confidence scoring

### 🚨 Recovery Alerts
- Stalled deal risk alerts
- Alert feed with actionable recovery steps
- Recovery impact tracking
- One-click recovery workflows

### 🧹 CRM Hygiene
- Dormant account identification
- Hygiene score tracking and trends
- Bulk cleanup with rollback capabilities
- Automated data quality monitoring

### 📅 Meetings
- Upcoming meeting tracking
- Discovery meeting feedback
- No-show detection and auto-follow-up
- Meeting KPIs and trends

### 💰 Revenue
- Revenue KPI tracking
- Revenue heatmap by segment (industry/company size)
- Revenue charts and analytics
- Segment filtering and detail views
- Comparative revenue analysis

### 👥 Teams
- Team member management
- Invite system for BDRs/SDRs
- Active member tracking
- Pending invitation management
- Team roster and status overview

### 📞 Calls
- Rep performance KPIs
- Rep performance tracking table
- AI-powered call insights
- Call analytics and trends

### 📈 Analytics
- Activity outcomes tracking
- Rep performance proficiency
- Call and email style analysis
- Engagement scoring

### 🔗 Integrations
- **Gmail** - Email monitoring, intent detection, and automated follow-ups
- **HubSpot** - Real-time CRM data sync and updates
- **Google Calendar** - Meeting detection, no-show tracking, and scheduling

### 🤖 AI Agents & Workflows
- AI workflow builder with visual editor
- Workflow template library
- Active workflow monitoring
- Calendar→Gmail automation
- Reply→Reschedule flows
- Autonomous workflow execution
- Recent actions monitoring
- Agent performance KPIs

### 🔐 Permissions
- User permission management
- Audit log tracking
- Role-based access control

## Tech Stack

Built with the [T3 Stack](https://create.t3.gg/) and modern web technologies:

### Core Framework
- **[Next.js 15](https://nextjs.org)** - React framework with App Router
- **[TypeScript](https://www.typescriptlang.org/)** - Type-safe JavaScript
- **[React 19](https://react.dev)** - UI library

### Backend & Data
- **[tRPC](https://trpc.io)** - End-to-end typesafe APIs
- **[Drizzle ORM](https://orm.drizzle.team)** - TypeScript SQL ORM
- **[PostgreSQL](https://www.postgresql.org/)** - Database (via [Vercel Postgres](https://vercel.com/storage/postgres))

### UI & Styling
- **[Tailwind CSS 4](https://tailwindcss.com)** - Utility-first CSS framework
- **[Shadcn UI](https://ui.shadcn.com/)** - Re-usable component library
- **[Radix UI](https://www.radix-ui.com/)** - Unstyled, accessible components
- **[Lucide React](https://lucide.dev/)** - Icon library
- **[Recharts](https://recharts.org/)** - Data visualization

### State & Data Fetching
- **[TanStack Query](https://tanstack.com/query)** - Async state management
- **[Zod](https://zod.dev/)** - TypeScript-first schema validation

### DevOps & Tooling
- **[Vercel](https://vercel.com)** - Hosting and deployment
- **[ESLint](https://eslint.org/)** - Linting
- **[Prettier](https://prettier.io/)** - Code formatting
- **[pnpm](https://pnpm.io/)** - Package manager

## Getting Started

### Prerequisites

- Node.js 20.x or higher
- pnpm (recommended package manager)
- PostgreSQL database

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd certain-os
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Configure your `.env` file with:
- Database connection string
- API keys for integrations (Gmail, HubSpot, Google Calendar)
- Any other required environment variables

4. Set up the database:
```bash
pnpm db:push
```

### Development

Start the development server:
```bash
pnpm dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

### Other Commands

```bash
# Build for production
pnpm build

# Start production server
pnpm start

# Run type checking
pnpm typecheck

# Run linting
pnpm lint

# Fix linting issues
pnpm lint:fix

# Format code
pnpm format:write

# Check formatting
pnpm format:check

# Database operations
pnpm db:generate  # Generate migrations
pnpm db:migrate   # Run migrations
pnpm db:studio    # Open Drizzle Studio
```

## Project Structure

```
certain-os/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── _components/              # Dashboard components
│   │   │   ├── agents/              # AI agents & workflows dashboard
│   │   │   ├── analytics/           # Analytics dashboard
│   │   │   ├── calls/               # Rep performance & call insights
│   │   │   ├── crm-hygiene/         # CRM hygiene management
│   │   │   ├── dashboards/          # Dashboard layouts
│   │   │   ├── forecasts/           # Forecast predictions
│   │   │   ├── home/                # Main dashboard
│   │   │   ├── integrations/        # Integration management
│   │   │   ├── meetings/            # Meeting tracking
│   │   │   ├── permissions/         # User permissions
│   │   │   ├── pipeline-health/     # Pipeline analytics
│   │   │   ├── recovery-alerts/     # Alert management
│   │   │   ├── revenue/             # Revenue analytics
│   │   │   ├── teams/               # Team management
│   │   │   └── workflows/           # Workflow components (used in agents)
│   │   ├── [feature]/               # Feature pages
│   │   └── layout.tsx               # Root layout
│   ├── components/                   # Shared UI components
│   │   └── ui/                      # Shadcn UI components
│   ├── server/                       # Backend code
│   │   ├── api/                     # tRPC routes
│   │   └── db/                      # Database config
│   ├── styles/                       # Global styles
│   └── trpc/                         # tRPC client setup
├── public/                           # Static assets
├── drizzle.config.ts                 # Drizzle ORM config
└── package.json                      # Dependencies
```

## Deployment

### Vercel (Recommended)

This project is optimized for deployment on [Vercel](https://vercel.com):

1. Push your code to GitHub/GitLab/Bitbucket
2. Import your repository in Vercel
3. Configure environment variables
4. Deploy

Vercel will automatically:
- Install dependencies
- Run build command
- Deploy to production
- Provide preview deployments for PRs

For more details, see the [Vercel deployment guide](https://create.t3.gg/en/deployment/vercel).

### Other Platforms

For deployment on other platforms, refer to:
- [Netlify deployment guide](https://create.t3.gg/en/deployment/netlify)
- [Docker deployment guide](https://create.t3.gg/en/deployment/docker)

## Development Guidelines

### Code Style

- Use TypeScript for all code
- Follow functional and declarative programming patterns
- Use descriptive variable names with auxiliary verbs (e.g., `isLoading`, `hasError`)
- Prefer named exports for components
- Use kebab-case for component file names

### UI Development

- Use Shadcn UI components wherever possible
- Store Shadcn components in `src/components/ui`
- Implement responsive design with Tailwind CSS (mobile-first approach)
- Minimize use of `'use client'` - favor React Server Components

### Performance

- Minimize `useEffect` and `setState`
- Wrap client components in `Suspense` with fallback
- Use dynamic loading for non-critical components
- Optimize images with WebP format and lazy loading

## Vision & Roadmap

### Today (Next 3 months) 🟢
Own the no-show problem with comprehensive meeting reliability features

### Next 🟠
Become the AI assistant for sales managers - meeting reliability, follow-ups, and smart nudges

### Future 🔴
Evolve into the complete **AI Sales Manager platform** - managing pipeline hygiene, forecast accuracy, and team performance

## Resources

- [T3 Stack Documentation](https://create.t3.gg/)
- [Next.js Documentation](https://nextjs.org/docs)
- [tRPC Documentation](https://trpc.io/docs)
- [Drizzle ORM Documentation](https://orm.drizzle.team/docs/overview)
- [Shadcn UI Documentation](https://ui.shadcn.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## Support

For questions, issues, or contributions, please contact the certain.ai team.

---

Built with ❤️ by the certain.ai team
