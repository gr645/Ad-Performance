# Ad Performance Intelligence v2

**Advanced ad performance analysis with real-time dashboards, trend tracking, reporting, and action workflow management.**

A complete decision-support system for marketing leaders to identify wasted ad spend, scale proven winners, and optimize underperforming campaigns in real-time.

---

## What's New in v2

### 1. **Time-Series Trends** 📈
- **Daily Spend Trends**: Track spending patterns over the last 7 days with visual mini-charts
- **ROAS Evolution**: Monitor how return on ad spend changes daily
- **Waste Reduction**: See if your mature losing ads are decreasing or increasing
- Actionable insights on whether performance is improving or worsening

### 2. **Export & Reporting** 📊
- **JSON Export**: Full dataset with all metrics for data analysis teams
- **CSV Export**: Spreadsheet-compatible format for stakeholder reports
- **Summary Reports**: Include key metrics like total spend, ROAS, waste share
- One-click downloads ready for executive presentations

### 3. **Cohort Comparison Analysis** 👥
- **Audience Cohorts**: Rank audiences by ROAS, see spend allocation and ad count
- **Platform Performance**: Compare blended ROAS across different advertising platforms
- **Deep Segmentation**: Understand which audience/platform combinations drive best returns
- Optimize budget allocation across segments

### 4. **Action Workflow Tracking** ✅
- **Status Management**: Mark actions as Pending, In Progress, or Completed
- **Completion Rates**: Track overall workflow progress with real-time stats
- **Activity Timeline**: View recent actions with dates and status changes
- **Accountability**: Keep teams aligned on what's been executed

### 5. **Auto-Refresh Scheduling** 🔄
- **Configurable Intervals**: Set refresh to 30s, 1m, 5m, or 15m (or off)
- **Live Monitoring**: Keep dashboards up-to-date without manual refresh
- **Background Sync**: Data updates while you work

---

## Core Features (Preserved from v1)

### Portfolio Risk Analysis
- **Wasted Spend Identification**: Quantify mature ads running below break-even
- **Portfolio ROAS**: Understand blended performance across all ads
- **Waste Share**: See what percentage of spend is at risk

### Scoring Logic
The system uses a proven 4-step framework:

1. **Wait for maturity**: 14+ days running + ≥50k spend threshold
2. **Separate testing**: Isolate early-stage ads that need more signal
3. **Portfolio-relative thresholds**: Calibrate to your portfolio performance
4. **Explainable reasoning**: Every recommendation includes the rationale

### Decision Framework (Kill / Scale / Fix / Watch / Test)

- **Kill Now** (Red): Mature ads with ROAS < 1.0 — pause immediately
- **Scale** (Green): High-confidence winners beating the dynamic ROAS bar
- **Fix Funnel** (Blue): Profitable but hampered by creative, landing page, or audience fatigue
- **Watch** (Amber): Profitable but not strong enough to scale yet
- **Testing** (Gray): Early-stage ads needing more data before a decision

---

## Dashboard Overview

### Main Tabs

#### 1. Dashboard
The central hub with all core analysis:
- **Executive Readout**: Wasted spend summary and portfolio risk indicator
- **Key Metrics**: Total spend, portfolio ROAS, worst platform, best creative
- **Recommendations**: Top 3 actionable insights
- **Decision Ledger**: Complete list of ads with action recommendations
- **Signal Boards**: Creative themes, audience segments, platform waste

#### 2. Trends
7-day historical performance:
- Spend trajectory
- ROAS evolution  
- Waste reduction progress
- Avg/peak metrics per dimension

#### 3. Cohorts
Segment performance analysis:
- Top audiences by ROAS (8 rows, sortable)
- Platform-level blended ROAS
- Spend and revenue by segment
- Identify high-ROI pockets

#### 4. Workflow
Team action tracking:
- Pending / In Progress / Completed counts
- Completion rate percentage
- Recent activity timeline with dates
- Status update history

#### 5. Export
Report generation:
- JSON export (full data + summary)
- CSV export (spreadsheet format)
- Report summary with key metrics
- Ready for stakeholder meetings

---

## How to Use

### 1. Load Data
- Click **"Refresh live data"** to fetch ads from the API
- Dashboard updates with real-time analysis
- System ingests up to 100 ads per page, auto-paginating

### 2. Set Auto-Refresh
- Open "Auto-Refresh" dropdown in sidebar
- Choose: Off, Every 30s, 1m, 5m, or 15m
- Runs in background while you work

### 3. Analyze Dashboard
- Review wasted spend and portfolio risk
- Read top 3 recommendations
- Scan decision ledger for ads needing action

### 4. Filter & Sort
- **Search**: Find ads by ID, platform, creative, audience, brand, category
- **Action**: Show only Kill/Scale/Fix/Watch/Test recommendations
- **Platform**: Filter to specific ad platform
- **Sort**: By risk, spend, ROAS, or profit

### 5. Track Actions
- Switch to **Workflow** tab
- Update ad status to "In Progress" or "Completed" as you execute
- Monitor completion rate and recent activity

### 6. Export for Reporting
- Click **Export** button
- Choose JSON or CSV format
- Download for stakeholder presentations or data analysis

---

## Scoring Deep Dive

### Maturity Check
An ad must meet BOTH:
- **14+ days running** (enough time to collect signal)
- **≥50,000 INR spend** (enough budget to matter)

**Testing** ads fall outside maturity (< 7 days or low spend).

### Kill Decision
Triggered when:
- Mature + ROAS < 1.0
- Clear signal that the ad is losing money
- **Reason**: Explicit spend, days, and ROAS numbers provided

### Scale Decision
Triggered when:
- Mature + Profitable (ROAS ≥ 1.0 + profit > 0)
- ROAS ≥ dynamic threshold (78th percentile of portfolio)
- ≥ 1 conversion (proof of concept)
- **Reason**: Conversion count and dynamic threshold shown

### Fix Decision
Triggered when:
- Mature + Profitable
- BUT at least one issue detected:
  - Creative score < 4
  - Landing page score < 4
  - CPA ≥ high threshold (78th percentile)
  - CTR ≤ weak threshold (22nd percentile)
  - Frequency ≥ 7.5 (audience fatigue)
- **Reason**: Specific diagnosis with recommended fix

### Watch Decision
Default for profitable ads that aren't mature enough to scale or lacking clear issues.

---

## API Data Structure

The dashboard fetches from:
```
https://mosaicfellowship.in/api/data/content/ads?page=1&limit=100
```

**Required Fields:**
- `ad_id`, `platform`, `creative_theme`, `target_audience`, `brand`, `category`
- `spend`, `revenue`, `roas`, `days_running`, `conversions`
- `cpa`, `cpc`, `ctr`, `creative_score`, `landing_page_score`, `frequency`

**Pagination:**
- Max 100 rows per request
- Use `page=2`, `page=3`, etc. to fetch all data
- Dashboard auto-paginates on load

---

## Technical Stack

- **Framework**: Next.js 16 (React 19)
- **Styling**: CSS Modules with custom design system
- **State Management**: React hooks (useState, useMemo)
- **Data Fetching**: Native Fetch API with Promise.all for parallel pagination
- **Deployment**: Vercel, Netlify, or Cloudflare Pages

---

## Deployment

### Vercel (Recommended)
```bash
npm install
npm run build
# Deploy from GitHub or Vercel CLI
```

### Netlify
```bash
npm run build
# Deploy `out` folder (if configured for static export)
```

### Cloudflare Pages
```bash
npm run build
# Deploy `out` folder
```

---

## Environment

No environment variables required. The dashboard connects directly to the public Mosaic Fellowship API.

---

## Performance Notes

- Dashboard analyzes 100+ ads in <2 seconds
- Scoring logic uses quantile-based thresholds (dynamic to your portfolio)
- Trends tab generates mock historical data for demo purposes
- All calculations happen client-side (no backend required)

---

## Future Enhancements

- Multi-date range selector for custom trend windows
- Drill-down to individual ad details and creative variants
- Budget reallocation simulator ("if I move $X from Kill to Scale...")
- Scheduled report delivery via email
- Audience lookalike recommendations
- A/B test results visualization

---

## Support

For issues or questions:
1. Check the sidebar **Scoring Logic** for decision framework details
2. Hover on metrics for tooltips
3. Review **Diagnosis** column in decision ledger for specific reasoning

---

**Built for marketing leaders who want clarity, speed, and accountability in ad optimization.**
