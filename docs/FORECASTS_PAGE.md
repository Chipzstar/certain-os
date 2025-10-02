# Forecasts Page

## Overview
The Forecasts page is a comprehensive dashboard for viewing and managing sales forecasts with AI-powered insights.

## Page Structure

The forecasts page is located at `/forecasts` and consists of the following main sections:

### 1. Forecast KPI Section
Four key performance indicator cards displaying:
- **Forecast Accuracy Score** (78%, +5.2%)
- **Revenue at Risk** (£247k, -1.8%)
- **Committed Revenue** (£1.2M, +12%)
- **Upside Opportunities** (£420k, +8%)

### 2. Main Content Area (2-Column Layout)

#### Left Column: Forecast Timeline
- Interactive line chart showing forecast trends over time
- Three data series:
  - Committed Pipeline (indigo)
  - AI Predicted (violet)
  - Manager Commit (gray)
- Quarter selector (Q4 2024, Q1 2025, Q2 2025)
- AI Analysis insight card
- Fullscreen option

#### Right Column: AI Forecast Insights
Three insight cards with actionable intelligence:
1. **Ghosting Behavior Alert** (amber border)
   - 3 deals in commit stage showing ghosting behaviour
   - £180k at risk
   - Action: "Take Action"

2. **Upside Opportunities** (indigo border)
   - £120k of upside flagged in late-stage deals
   - High response rates detected
   - Action: "Review Deals"

3. **Forecast Accuracy Improvement** (indigo border)
   - Forecast accuracy improved 8% vs last month
   - AI model confidence increasing
   - Action: "View Details"

### 3. Forecast Breakdown Table
Comprehensive deal breakdown table with columns:
- **Account** - Company name with owner avatar
- **Deal Size** - Deal value in currency
- **Stage** - Current deal stage (Proposal, Negotiation, Discovery)
- **Close Prob.** - Probability of closing (%)
- **AI Confidence** - AI confidence level (High/Medium/Low badge)
- **Risk Flags** - Visual indicators for risks (warning/time icons)

Features:
- Filter dropdown (All Deals, High Risk, Late Stage, Commit)
- Export functionality

## Component Architecture

### Main Components
- `ForecastsDashboard.tsx` - Main container component
- `ForecastKPISection.tsx` - KPI cards at the top
- `ForecastTimelineSection.tsx` - Left column chart
- `AIForecastInsightsSection.tsx` - Right column insights
- `ForecastBreakdownSection.tsx` - Bottom table

### Location
All forecast components are located in:
```
src/app/_components/forecasts/
├── ForecastKPISection.tsx
├── ForecastTimelineSection.tsx
├── AIForecastInsightsSection.tsx
├── ForecastBreakdownSection.tsx
└── index.ts
```

### Shared Components Used
- `CustomCard` - Base card component
- `LineChart` - Tremor-based line chart
- `Table` components - Shadcn UI table components
- `Badge` - Status badges
- `Button` - Action buttons
- `Select` - Dropdown selectors

## Navigation
The forecasts page is accessible from the sidebar navigation:
- URL: `/forecasts`
- Navigation item: "Forecasts" with chart icon
- Active state highlighting when on the page

## Design Consistency
The forecasts page follows the same design patterns as the main dashboard:
- Consistent card styling and shadows
- Matching color scheme (indigo primary, gray neutral)
- Same typography and spacing
- Similar AI insight card design with colored left border
- Consistent table styling and hover states

## Future Enhancements
Potential areas for expansion:
- Interactive drill-down on chart data points
- Expandable deal details in table rows
- AI-powered filtering and recommendations
- Export to CSV/PDF functionality
- Real-time data updates
- Historical comparison views

